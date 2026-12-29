// Ile trzeba mieć na start: cena, formalności, OC dla kierowcy 18-25 lat, serwis i prawdopodobne naprawy.
const round = (v, to = 50) => Math.round(v / to) * to;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Lista typowych napraw dla auta. Przy niepewnym silniku tylko wspólne dla modelu. */
export function typicalRepairs(car, costs) {
  const model = costs.repairs[car.model_id] ?? {};
  const manualOnly = /^(Sprzęgło|Skrzynia: synchronizator)/;
  return [...(model[car.variant] ?? []), ...(model.all ?? []), ...costs.common]
    .filter(([name]) => car.gearbox !== 'automatic' || !manualOnly.test(name));
}

function insurance(car, make, c) {
  const cc = car.cc ?? 2000;
  const [, base] = c.byCapacity.find(([max]) => cc <= max);
  const mid = base * (c.byMake[make] ?? 1);
  return { label: 'OC na rok (kierowca 18-25 lat)', min: round(mid * c.low), max: round(mid * c.high), expected: round(mid), kind: 'oc' };
}

function mileageFactor(km, m) {
  if (!km) return 1;
  return km <= 250000
    ? m.at100k + (clamp(km - 100000, 0, 150000) / 150000) * (m.at250k - m.at100k)
    : m.at250k + (clamp(km - 250000, 0, 150000) / 150000) * (m.at400k - m.at250k);
}

export function startCosts({ car, make, costs }) {
  const items = [];
  const add = (label, min, max, expected, kind, chance) => items.push({ label, min: round(min, 10), max: round(max, 10), expected: round(expected, 10), kind, ...(chance ? { chance } : {}) });
  const f = costs.fees, s = costs.service;

  if (car.seller_type !== 'dealer' && car.price >= f.pccMinPrice) add('Podatek PCC 2%', car.price * f.pccRate, car.price * f.pccRate, car.price * f.pccRate, 'fee');
  add('Rejestracja', f.registration, f.registration, f.registration, 'fee');
  const check = car.fuel === 'lpg' ? f.inspectionLpg : f.inspection;
  add('Badanie techniczne (jeśli się kończy)', 0, check, check / 2, 'fee');
  items.push(insurance(car, make, costs.insurance));

  const cc = car.cc ?? 2000;
  const range = car.fuel === 'diesel' ? s.diesel : cc > 3700 ? s.petrol8 : cc > 2450 || (cc > 2100 && make === 'bmw') ? s.petrol6 : s.petrol4;
  add('Serwis startowy: olej, filtry, świece, płyny', range[0], range[1], (range[0] + range[1]) / 2, 'service');
  if (car.fuel === 'lpg') add('Serwis instalacji LPG', s.lpg[0], s.lpg[1], (s.lpg[0] + s.lpg[1]) / 2, 'service');

  // Naprawy typowe dla wersji, skorygowane o przebieg i to, co wiemy z ogłoszenia
  const has = (t) => [...car.flags.green, ...car.flags.red].some((x) => x.type === t);
  let factor = mileageFactor(car.mileage, costs.mileage);
  for (const [flag, k] of Object.entries(costs.flags.reduce)) if (has(flag)) factor *= k;
  const done = new Set(car.flags.done ?? []);
  const fromAd = car.flags.repairs ?? [];
  const named = new Set(fromAd.map((r) => r.name));
  for (const [name, min, max, chance] of typicalRepairs(car, costs)) {
    if (done.has(name) || named.has(name)) continue;
    const p = clamp(chance * factor, 0, 0.9);
    add(name, min, max, ((min + max) / 2) * p, 'likely', Math.round(p * 100));
  }
  for (const r of fromAd) add(r.name, r.min, r.max, (r.min + r.max) / 2, 'ad');
  if (!fromAd.length) for (const [flag, [name, min, max]] of Object.entries(costs.flags.add)) if (has(flag)) add(name, min, max, (min + max) / 2, 'ad');

  const start = round(items.reduce((a, i) => a + i.expected, 0), 100);
  const worst = round(items.reduce((a, i) => a + i.max, 0), 100);
  return { items, start, worst, total: car.price + start, done: [...done] };
}
