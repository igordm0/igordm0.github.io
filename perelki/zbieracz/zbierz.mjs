// Pobiera ceny z CSFloat i Skinport, liczy ocenę i zapisuje dane strony.
// Użycie: node zbierz.mjs <folder ze starymi danymi> <folder na nowe dane>
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { crc32 } from 'node:zlib';
const [, , STARE, NOWE] = process.argv, TU = new URL('.', import.meta.url);
const czytaj = (p, d) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) { if (d === undefined) throw e; return d; } };
const spij = (ms) => new Promise((r) => setTimeout(r, ms));
async function pobierz(url, min) {
  for (let i = 0; ; i++) {
    try {
      if (process.env.ATRAPA) return czytaj(process.env.ATRAPA + '/' + new URL(url).hostname + '-' + new URL(url).pathname.split('/').pop() + '.json');
      const r = await fetch(url, { headers: { 'accept-encoding': 'br', accept: 'application/json', 'user-agent': 'perelki (igordm0.github.io)' }, signal: AbortSignal.timeout(60e3) });
      if (!r.ok) throw Error(`${r.status} ${(await r.text()).slice(0, 120)}`);
      const j = await r.json();
      if (min && !(j.length >= min)) throw Error(`za mało pozycji: ${j.length}`);
      return j;
    } catch (e) { console.log('błąd', url, String(e)); if (i >= 2) throw e; await spij(20e3 * (i + 1)); }
  }
}
export const mediana = (a) => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const g = (x, n = 4) => (x == null || !Number.isFinite(x) ? null : +x.toPrecision(n));
/** Miejsce w stawce 0–1 (najniższy = 0). */
export function rangi(lista, f) {
  const s = lista.map((x) => [f(x), x]).sort((a, b) => a[0] - b[0]), m = new Map();
  for (let i = 0; i < s.length;) { let j = i; while (j < s.length && s[j][0] === s[i][0]) j++; for (let k = i; k < j; k++) m.set(s[k][1], s.length > 1 ? (i + j - 1) / 2 / (s.length - 1) : 0.5); i = j; }
  return m;
}
export function policz(cf, hist, ofe, katalog, cechy) {
  const C = new Map(cf.map((x) => [x.market_hash_name, x])), O = new Map(ofe.map((x) => [x.market_hash_name, x])), W = [];
  for (const h of hist) {
    const n = h.market_hash_name, c = C.get(n);
    if (h.version || !c || !(c.min_price >= 50) || !(h.last_90_days.volume >= 12) || !(h.last_30_days.volume >= 3)) continue;
    const k = katalog[n] || [n.startsWith('Sticker |') ? 'Naklejki' : n.startsWith('Charm |') ? 'Breloki' : 'Inne', null, ''], o = O.get(n) || {}, t = cechy[n];
    const w = (x) => [g(x.median), x.volume];
    W.push({ n, k: k[0], r: k[1], i: k[2], cf: c.min_price / 100, q: c.quantity, d1: w(h.last_24_hours), d7: w(h.last_7_days), d30: w(h.last_30_days), d90: w(h.last_90_days),
      lo: g(h.last_90_days.min), hi: g(h.last_90_days.max), so: g(o.min_price), sq: o.quantity ?? null, su: h.item_page, ...(t ? { z: t.z, h: t.h, s: t.s, _t: t } : {}) });
  }
  // Typowy stosunek ceny na CSFloat do sprzedaży na Skinporcie, osobno dla rodzaju i przedziału ceny
  // Najniższa z trzech median: jedna seria zawyżonych sprzedaży nie udaje wtedy przeceny
  const baza = (x) => Math.min(x.d30[0], x.d90[0], x.d7[1] >= 4 ? x.d7[0] : Infinity);
  const klucz = (x) => (x.d30[0] < 5 ? 0 : x.d30[0] < 25 ? 1 : x.d30[0] < 100 ? 2 : 3), gr = {};
  for (const x of W) if (x.d30[1] >= 8 && x.q >= 5) for (const q of [x.k + klucz(x), 'x' + klucz(x)]) (gr[q] ||= []).push(x.cf / baza(x));
  for (const x of W) {
    const a = gr[x.k + klucz(x)], m = mediana(a?.length >= 25 ? a : gr['x' + klucz(x)] || [1]);
    x.f = g(baza(x) * m); x.o = g(1 - x.cf / x.f, 3); // o: o ile taniej niż zwykle
    x.v = g((x.d30[1] * 3) / x.d90[1] - 1, 3); x.m = g(x.d30[0] / x.d90[0] - 1, 3);
  }
  const E = W.filter((x) => x._t?.b && x._t?.w?.length >= 4 && x.d30[0] >= 4 && x.d30[1] >= 8 && x.d90[1] >= 24);
  // Historia ze Steama kończy się w czerwcu 2026. Lukę do dziś wypełniam linią od ceny z czerwca (przeliczonej na poziom Skinportu)
  // do mediany z 90 dni. Bez tego skin, który po czerwcu runął, wyglądałby na mocny.
  const kapa = mediana(E.map((x) => x._t.w.at(-1) / x.d90[0])) || 1;
  for (const x of E) {
    const j = x._t.w.at(-1) / kapa, k = x.d90[0];
    x._a = mediana([...x._t.w.map((y) => y / kapa), ...[1, 2, 3].map((i) => j + ((k - j) * i) / 4), k, k, x.d30[0]]);
    x.e = g(x.d30[0] / (Math.max(...x._t.w) / kapa) - 1, 3); // zmiana od szczytu z pierwszej połowy 2026, szacunek
  }
  const ra = rangi(E, (x) => x.d30[0] / x._a), rb = rangi(E, (x) => x.d30[0] / x._t.b), rv = rangi(E, (x) => x.v), sum = new Map();
  for (const x of E) sum.set(x, ra.get(x) + rb.get(x) + 2 * (1 - rv.get(x)));
  const rs = rangi(E, (x) => sum.get(x));
  for (const x of E) { x.p = Math.min(99, Math.max(1, Math.round(rs.get(x) * 100))); x.c = [ra, rb].map((r) => Math.round(r.get(x) * 100)).concat(Math.round((1 - rv.get(x)) * 100)); }
  for (const x of W) { delete x._t; delete x._a; }
  return W;
}
async function start() {
  const [cf, hist, ofe] = [await pobierz('https://csfloat.com/api/v1/listings/price-list', 10000), await pobierz('https://api.skinport.com/v1/sales/history?app_id=730&currency=USD', 10000), await pobierz('https://api.skinport.com/v1/items?app_id=730&currency=USD', 5000)];
  const stare = czytaj(STARE + '/rynek.json', {});
  let usd = stare.usd; try { usd = (await pobierz('https://api.nbp.pl/api/exchangerates/rates/a/usd/?format=json')).rates[0].mid; } catch { console.log('kurs: zostaje poprzedni', usd); }
  if (!(usd > 1)) throw Error('brak kursu dolara');
  const W = policz(cf, hist, ofe, czytaj(new URL('katalog.json', TU)), czytaj(new URL('cechy.json', TU)));
  if (W.length < 500) throw Error('za mało skinów po filtrach: ' + W.length);
  const kiedy = new Date(), dzien = kiedy.toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
  mkdirSync(NOWE + '/s', { recursive: true });
  // Własna historia: jeden wpis na dzień, ostatni pomiar dnia wygrywa
  const S = Array.from({ length: 64 }, (_, i) => czytaj(`${STARE}/s/${i}.json`, {}));
  const granica = new Date(kiedy - 800 * 864e5).toISOString().slice(0, 10);
  for (const x of W) { const s = S[crc32(x.n) % 64], l = (s[x.n] || []).filter((e) => e[0] !== dzien && e[0] > granica); l.push([dzien, x.cf, x.q, x.d7[0], x.d7[1]]); s[x.n] = l; }
  S.forEach((s, i) => writeFileSync(`${NOWE}/s/${i}.json`, JSON.stringify(s)));
  const obrazy = {}; for (const x of W) { if (x.i) obrazy[x.n] = x.i; delete x.i; }
  writeFileSync(NOWE + '/obrazy.json', JSON.stringify(obrazy));
  const od = stare.od || dzien;
  writeFileSync(NOWE + '/rynek.json', JSON.stringify({ t: kiedy.toISOString(), od, usd, cf: cf.length, sp: hist.length, w: W }));
  const oc = W.filter((x) => x.p), top = [...oc].sort((a, b) => b.p - a.p || b.o - a.o).slice(0, 12);
  console.log(`zapisano ${W.length}, z oceną ${oc.length}, kurs ${usd}`); console.log(top.map((x) => `${x.p} ${Math.round(x.o * 100)}% ${x.cf}$ ${x.d30[1]}/mc ${x.n}`).join('\n'));
}
if (process.argv[1]?.endsWith('zbierz.mjs')) await start();
