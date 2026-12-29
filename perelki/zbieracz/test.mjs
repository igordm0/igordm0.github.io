import test from 'node:test'; import assert from 'node:assert/strict';
import { dzienRynku, dopisz, policz, rangi, mediana } from './zbierz.mjs';
const okno = (m, v) => ({ median: m, volume: v, min: m * 0.9, max: m * 1.1 });
const skin = (n, m1, m7, m30, m90, v = [1, 12, 40, 120]) => ({ market_hash_name: n, version: null, item_page: 'x', last_24_hours: okno(m1, v[0]), last_7_days: okno(m7, v[1]), last_30_days: okno(m30, v[2]), last_90_days: okno(m90, v[3]) });
const licz = (h, cf, bid, ask) => policz({ csfloat: cf.map(([n, p]) => ({ market_hash_name: n, min_price: p * 100, quantity: 20 })), skinport_sprzedaz: h, skinport_oferty: null, marketcsgo_bid: bid, marketcsgo_ask: ask }, {}, new Set(['A']));
test('dzień trzyma otwarcie, maksimum i minimum', () => {
  const x = (ask) => ({ ask, q: 1, med: [1, 1], vol: [1, 1], bid: null });
  let l = [['2026-01-01', 5, 1, 1, 1]]; for (const a of [10, 14, 8, 11]) l = dopisz(l, '2026-01-02', x(a), '2025-01-01');
  assert.equal(l.length, 2); assert.deepEqual([l[1][8], l[1][9], l[1][10], l[1][1]], [10, 14, 8, 11]);
});
test('stary wpis bez świecy nie psuje dnia', () => { const l = dopisz([['2026-01-02', 9, 1, 1, 1]], '2026-01-02', { ask: 12, q: 1, med: [1, 1], vol: [1, 1], bid: 2 }, '2025-01-01'); assert.deepEqual(l[0].slice(8), [9, 12, 9]); });
test('pump: skok ceny przy małym wolumenie', () => {
  const W = licz([skin('A', 20, 20, 20, 10, [0, 3, 12, 30]), skin('B', 20, 20, 20, 10, [5, 60, 200, 500])], [['A', 20], ['B', 20]]);
  assert.ok(W[0].fl.includes('pump')); assert.ok(!W[1].fl.includes('pump')); assert.ok(W[0].fl.includes('luka') && W[1].fl.includes('bezhistorii'));
});
test('bid wyższy od oferty na tym samym rynku jest odrzucany', () => {
  const W = licz([skin('A', 10, 10, 10, 10), skin('B', 10, 10, 10, 10)], [['A', 10], ['B', 10]], [{ market_hash_name: 'A', price: 9, volume: 3 }, { market_hash_name: 'B', price: 20, volume: 3 }], [{ market_hash_name: 'A', price: '10.5' }, { market_hash_name: 'B', price: '10.5' }]);
  assert.deepEqual(W.map((x) => x.bid), [9, null]);
});
test('brak bidów nie wywraca liczenia', () => assert.equal(licz([skin('A', 10, 10, 10, 10)], [['A', 10]], null, null)[0].bid, null));
test('rangi i mediana', () => { const l = [{ v: 1 }, { v: 3 }, { v: 3 }]; assert.deepEqual(l.map((x) => rangi(l, (y) => y.v).get(x)), [0, 0.75, 0.75]); assert.equal(mediana([1, 2, 3, 4]), 2.5); });
test('dzień rynku: łańcuch median, a powtórka tego samego dnia nadpisuje', () => {
  const W = Array.from({ length: 150 }, (_, i) => ({ n: 'x' + i, ask: 11, bid: 9.9, med: [10, 10, 10, i < 75 ? 9 : 11], vol: [1, 5, 20, 60] })), p = new Map(W.map((x) => [x.n, 10]));
  let l = dzienRynku([['2026-01-01', 100, 0, 50, 1, 1, 0.9]], '2026-01-02', W, p); l = dzienRynku(l, '2026-01-02', W, p);
  assert.equal(l.length, 2); assert.deepEqual(l[1], ['2026-01-02', 110, 150, 50, 150, 1500, 0.9]);
  assert.equal(dzienRynku([], '2026-01-02', W, new Map())[0][1], 100);
});
