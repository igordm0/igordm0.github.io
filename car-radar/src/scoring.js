// Ranking: 5 kryteriów w skali 0-100, potem średnia ważona wagami z config.json (lub z panelu).
import { CRITERIA } from './config.js';
import { norm } from './text.js';

const clamp = (v, a = 0, b = 100) => Math.min(b, Math.max(a, v));
const pct = (v) => Math.round(v * 100);
export const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b), h = s.length >> 1;
  return !s.length ? null : s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
};

/** Najwęższa grupa podobnych aut, która ma dość ofert, żeby mediana coś znaczyła. */
export function market(car, peers, min) {
  const pool = peers.filter((p) => p.model_id === car.model_id && !p.damaged);
  const near = (n) => (p) => Math.abs(p.year - car.year) <= n;
  const steps = [
    ['ten sam silnik, rocznik ±1', pool.filter((p) => p.variant === car.variant && near(1)(p))],
    ['ten sam silnik, rocznik ±3', pool.filter((p) => p.variant === car.variant && near(3)(p))],
    ['ten sam model, rocznik ±2', pool.filter(near(2))],
    ['cały model', pool],
  ];
  const [label, group] = steps.find(([, g]) => g.length >= min) ?? [];
  if (!group) return null;
  return { price: median(group.map((p) => p.price)), mileage: median(group.map((p) => p.mileage).filter(Boolean)), n: group.length, label };
}

export function distancePoints(km, curve) {
  if (km === null || km === undefined) return 50;
  if (km <= curve[0][0]) return curve[0][1];
  for (let i = 1; i < curve.length; i++) {
    const [x0, y0] = curve[i - 1], [x1, y1] = curve[i];
    if (km <= x1) return y0 + ((km - x0) / (x1 - x0)) * (y1 - y0);
  }
  return curve.at(-1)[1];
}

export function scoreCar({ car, variant, peers, maxRecentPrice, cfg, budget }) {
  const why = Object.fromEntries(CRITERIA.map((k) => [k, []]));
  const add = (k, label, points) => {
    const p = Math.round(points);
    if (p) why[k].push([label, p]);
    return points;
  };
  const flags = [
    ...car.flags.green.map((f) => ({ ...cfg.flags.green[f.type] })),
    ...car.flags.red.map((f) => ({ ...cfg.flags.red[f.type] })),
  ].filter((f) => f.label);
  const s = {};

  // 1. Cena
  const c = cfg.price;
  const m = market(car, peers, c.minComparables);
  s.price = c.atMedian;
  if (m) {
    const ratio = car.price / m.price;
    add('price', `Mediana ${Math.round(m.price).toLocaleString('pl-PL')} zł (${m.label}, ${m.n} ofert)`, s.price);
    s.price += add('price', `Cena ${pct(ratio)}% mediany`, ratio < 1 ? pct(1 - ratio) * c.perPercentBelow : -pct(ratio - 1) * c.perPercentAbove);
    if (m.mileage && car.mileage) {
      s.price += add('price', 'Przebieg na tle podobnych', clamp(((m.mileage - car.mileage) / 10000) * c.mileagePer10k, -c.mileageCap, c.mileageCap));
    }
    if (ratio < c.suspiciousRatio) {
      s.price = Math.min(s.price, c.suspiciousCap);
      why.price.push(['Podejrzanie tanio, wynik obcięty', 0]);
    }
  } else why.price.push(['Za mało ofert do porównania, wynik neutralny', c.atMedian]);
  if (maxRecentPrice > car.price) {
    const drop = ((maxRecentPrice - car.price) / maxRecentPrice) * 100;
    s.price += add('price', `Spadek ceny o ${Math.round(drop)}%`, Math.min(c.dropCap, drop * c.dropPerPercent));
  }

  // 2. Odległość
  s.distance = distancePoints(car.distance_km, cfg.distance.curve);
  why.distance.push([car.distance_km === null ? 'Lokalizacja nieznana' : `Ok. ${car.distance_km} km drogą`, Math.round(s.distance)]);

  // 3. Koszty części i serwisu
  s.costs = add('costs', `Baza: ${variant.name}`, variant.costs);
  if (car.fuel === 'lpg') s.costs += add('costs', 'Instalacja LPG', cfg.costs.lpgBonus);

  // 4. Awaryjność
  const r = cfg.reliability;
  s.reliability = add('reliability', `Baza: ${variant.name}`, variant.reliability);
  if (car.mileage) {
    const mid = Math.max(0, Math.min(car.mileage, r.mileageHigh) - r.mileageFree) / 10000;
    const high = Math.max(0, car.mileage - r.mileageHigh) / 10000;
    s.reliability += add('reliability', `Przebieg ${Math.round(car.mileage / 1000)} tys. km`,
      mid || high ? -Math.min(r.mileageCap, mid * r.per10kAbove + high * r.per10kAboveHigh)
        : car.flags.red.some((f) => f.type === 'podejrzany_przebieg') ? 0 : r.lowMileageBonus);
  }
  // Sam VIN to za mało: bez żadnego konkretu o stanie auto nie dostaje pełnej wiary.
  if (!car.flags.green.some((f) => f.type !== 'vin_podany')) s.reliability += add('reliability', 'Nic nie potwierdza stanu', r.noEvidence);
  if (car.fuel === 'lpg' && variant.directInjection) s.reliability += add('reliability', 'LPG przy wtrysku bezpośrednim', r.lpgOnDirectInjection);

  // Flagi z opisu działają na koszty i awaryjność, z limitem łącznej korekty
  for (const key of ['reliability', 'costs']) {
    let sum = 0;
    for (const f of flags) if (f[key]) sum += add(key, f.label, f[key]);
    s[key] += clamp(sum, -r.adjustCap, r.adjustCap);
  }

  // 5. Wygląd
  const l = cfg.looks;
  s.looks = add('looks', `Baza: ${variant.name}`, variant.looks);
  const text = norm(`${car.title} ${car.color ?? ''} ${car.description}`);
  const extras = l.extras.filter((x) => new RegExp(x.re).test(text) || car.flags.looks?.includes(x.label)); // z opisu albo ze zdjęć (AI)
  let bonus = car.body === 'coupe' ? add('looks', 'Coupe', l.coupe) : 0;
  for (const x of extras) bonus += add('looks', x.label, x.points);
  s.looks += Math.min(l.bonusCap, bonus);

  for (const k of CRITERIA) s[k] = Math.round(clamp(s[k]));
  const weightSum = CRITERIA.reduce((a, k) => a + cfg.weights[k], 0) || 1;
  let total = CRITERIA.reduce((a, k) => a + s[k] * cfg.weights[k], 0) / weightSum;

  const critical = flags.find((f) => f.critical);
  if (critical) total = Math.min(total, cfg.tiers.B - 1);
  total = Math.round(total * 10) / 10;
  const tier = ['S', 'A', 'B'].find((t) => total >= cfg.tiers[t]) ?? 'C';

  return {
    score: total,
    tier,
    // Ponad budżet tylko dla naprawdę dobrych: S i A przechodzą, reszta znika z domyślnego widoku.
    overBudget: car.price > budget && !['S', 'A'].includes(tier),
    breakdown: { scores: s, why, critical: critical?.label ?? null, market: m && { price: Math.round(m.price), n: m.n, label: m.label } },
  };
}
