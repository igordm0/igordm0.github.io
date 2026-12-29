// Perełki: pobiera ceny, liczy ocenę i zapisuje dane strony (wersja 2).
// Użycie: node zbierz.mjs <folder ze starymi danymi> <folder na nowe dane>
//
// rynek-v2.json = { v:2, meta:{ t, od, usd, usdData, zrodla:{nazwa:{ok,n,blad?}}, blad? }, skiny:[
//   { n nazwa, k rodzaj, r kolor rzadkości,
//     ask najtańsza oferta CSFloat, q liczba ofert, bid najwyższe zlecenie kupna Market.CSGO, bq liczba zleceń,
//     med [24h,7d,30d,90d] mediany sprzedaży Skinport, vol [24h,7d,30d,90d] liczba sprzedaży, lo/hi zakres 90 dni,
//     typ typowa najniższa oferta CSFloat, rt stosunek typ do mediany, disc o ile ask jest niższy od typ,
//     score 0–100, sub [trend, spadek wolumenu, dyskonto, płynność], fl [ostrzeżenia], sp wykres, spz 1 = z własnej historii,
//     sm najtańsza oferta Skinport, su adres na Skinporcie } ] }      wszystkie ceny w USD
// s/NN.json = { nazwa: [[dzień, ask, oferty, mediana7d, sprzedaż7d, bid, mediana24h, sprzedaż24h, otwarcie, maks, min], …] }
// rynek-dni.json = [[dzień, indeks (start 100), ile skinów w indeksie, % rosnących 30/90 dni, sprzedaż 24h w szt., wartość sprzedaży 24h, typowy bid/ask], …]
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync } from 'node:fs';
import { crc32 } from 'node:zlib';
import { pathToFileURL } from 'node:url';

const [, , STARE, NOWE] = process.argv, TU = new URL('.', import.meta.url);
const czytaj = (p, d) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) { if (d === undefined) throw e; return d; } };
const spij = (ms) => new Promise((r) => setTimeout(r, ms));
const g = (x, n = 4) => (x == null || !Number.isFinite(x) ? null : +x.toPrecision(n));

const ZRODLA = {
  csfloat: ['https://csfloat.com/api/v1/listings/price-list', (j) => j, 10000],
  skinport_sprzedaz: ['https://api.skinport.com/v1/sales/history?app_id=730&currency=USD', (j) => j, 10000],
  skinport_oferty: ['https://api.skinport.com/v1/items?app_id=730&currency=USD', (j) => j, 5000],
  marketcsgo_bid: ['https://market.csgo.com/api/v2/prices/orders/USD.json', (j) => j.items, 5000],
  marketcsgo_ask: ['https://market.csgo.com/api/v2/prices/USD.json', (j) => j.items, 5000],
  nbp: ['https://api.nbp.pl/api/exchangerates/rates/a/usd/?format=json', (j) => j.rates, 1],
};
const PLIK = 'rynek-v2.json';
const WYMAGANE = ['csfloat', 'skinport_sprzedaz'];

async function pobierz(nazwa) {
  const [url, wyjmij, min] = ZRODLA[nazwa];
  let blad;
  for (let i = 0; i < 3; i++) {
    try {
      let j;
      if (process.env.ATRAPA) j = czytaj(`${process.env.ATRAPA}/${nazwa}.json`);
      else {
        const r = await fetch(url, { headers: { 'accept-encoding': 'gzip, br', accept: 'application/json', 'user-agent': 'perelki (igordm0.github.io)' }, signal: AbortSignal.timeout(60e3) });
        if (!r.ok) throw Error(`HTTP ${r.status}`);
        j = await r.json();
      }
      const l = wyjmij(j);
      if (!(l?.length >= min)) throw Error(`za mało pozycji: ${l?.length ?? 0}`);
      return { dane: l, stan: { ok: true, n: l.length } };
    } catch (e) {
      blad = String(e.message || e).slice(0, 140); console.log('błąd', nazwa, blad);
      if (process.env.ATRAPA) break;
      if (i < 2) await spij(20e3 * (i + 1));
    }
  }
  return { dane: null, stan: { ok: false, n: 0, blad } };
}

export const mediana = (a) => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };

/** Miejsce w stawce 0–1 (najniższy = 0), remisy dostają średnią. */
export function rangi(lista, f) {
  const s = lista.map((x) => [f(x), x]).sort((a, b) => a[0] - b[0]), m = new Map();
  for (let i = 0; i < s.length;) {
    let j = i; while (j < s.length && s[j][0] === s[i][0]) j++;
    for (let k = i; k < j; k++) m.set(s[k][1], s.length > 1 ? (i + j - 1) / 2 / (s.length - 1) : 0.5);
    i = j;
  }
  return m;
}

// Wagi trzech sygnałów dobrane wyłącznie na danych do końca 2022 (patrz test.json). Dyskonta nie da się sprawdzić wstecz,
// bo nie ma historii ofert, więc dostaje stałe 25%.
export const WAGI = { trend: 4, wolumen: 5, plynnosc: 3 }, WAGA_DYSKONTA = 0.25;

export function policz({ csfloat, skinport_sprzedaz, skinport_oferty, marketcsgo_bid, marketcsgo_ask }, katalog, maHistorie) {
  const mapa = (l) => new Map((l || []).map((x) => [x.market_hash_name, x]));
  const C = mapa(csfloat), O = mapa(skinport_oferty), B = mapa(marketcsgo_bid), A = mapa(marketcsgo_ask), W = [];
  for (const h of skinport_sprzedaz) {
    const n = h.market_hash_name, c = C.get(n);
    if (h.version || !c || !(c.min_price >= 50) || !(h.last_90_days.volume >= 12) || !(h.last_30_days.volume >= 3)) continue;
    const k = katalog[n] || [/^Sticker \|/.test(n) ? 'Naklejki' : /^(Souvenir )?Charm \|/.test(n) ? 'Breloki' : 'Inne', null, ''];
    const okna = [h.last_24_hours, h.last_7_days, h.last_30_days, h.last_90_days], o = O.get(n) || {}, b = B.get(n), a = A.get(n);
    // Zlecenie kupna wyższe od najtańszej oferty na tym samym rynku to błąd albo stary wpis
    const bidOk = b && +b.price > 0 && (!a || +b.price <= +a.price * 1.03);
    W.push({ n, k: k[0], r: k[1], _i: k[2], ask: c.min_price / 100, q: c.quantity, bid: bidOk ? g(+b.price) : null, bq: bidOk ? b.volume : 0,
      med: okna.map((x) => g(x.median)), vol: okna.map((x) => x.volume || 0), lo: g(h.last_90_days.min), hi: g(h.last_90_days.max),
      sm: g(o.min_price), su: h.item_page });
  }
  // Typowa najniższa oferta na CSFloat: mediana sprzedaży × zwykły stosunek dla danego rodzaju i przedziału ceny.
  // Bierzemy najniższą z median, żeby seria zawyżonych sprzedaży nie udawała przeceny.
  const baza = (x) => Math.min(x.med[2], x.med[3], x.vol[1] >= 4 ? x.med[1] : Infinity);
  const prog = (x) => (x.med[2] < 5 ? 0 : x.med[2] < 25 ? 1 : x.med[2] < 100 ? 2 : 3), gr = {};
  for (const x of W) if (x.vol[2] >= 8 && x.q >= 5) for (const q of [x.k + prog(x), '*' + prog(x)]) (gr[q] ||= []).push(x.ask / baza(x));
  for (const x of W) {
    const a = gr[x.k + prog(x)], m = mediana(a?.length >= 25 ? a : gr['*' + prog(x)] || [1]);
    x.rt = g(m, 3); x.typ = g(baza(x) * m); x.disc = g(1 - x.ask / x.typ, 3);
  }
  const E = W.filter((x) => x.vol[2] >= 8 && x.vol[3] >= 24);
  const R = [rangi(E, (x) => x.med[2] / x.med[3]), rangi(E, (x) => -(x.vol[2] * 3) / x.vol[3]), rangi(E, (x) => x.disc), rangi(E, (x) => x.vol[2])];
  const suma = WAGI.trend + WAGI.wolumen + WAGI.plynnosc, w = new Map();
  for (const x of E) {
    const [t, v, d, p] = R.map((r) => r.get(x));
    w.set(x, (1 - WAGA_DYSKONTA) * (t * WAGI.trend + v * WAGI.wolumen + p * WAGI.plynnosc) / suma + WAGA_DYSKONTA * d);
    x.sub = [t, v, d, p].map((y) => Math.round(y * 100));
  }
  const rs = rangi(E, (x) => w.get(x));
  for (const x of E) x.score = Math.min(99, Math.max(1, Math.round(rs.get(x) * 100)));
  for (const x of W) {
    const skok = Math.max(x.med[2] / x.med[3], x.vol[1] ? x.med[1] / x.med[3] : 0) - 1, f = [];
    if (skok > 0.4 && x.vol[1] < 10) f.push('pump');
    if (x.vol[1] < 5) f.push('plynnosc');
    if (x.disc > 0.35) f.push('tanio');
    if (x.vol[2] * 3 > x.vol[3] * 1.6) f.push('wolumen');
    if (x.bid == null) f.push('bezbid');
    if (maHistorie.has(x.n)) f.push('luka'); else f.push('bezhistorii');
    x.fl = f;
  }
  return W;
}

/** Dopisuje dzisiejszy pomiar; w obrębie dnia pilnuje otwarcia, maksimum i minimum najniższej oferty. */
export function dopisz(lista, dzien, x, granica) {
  const l = (lista || []).filter((e) => e[0] > granica), st = l.at(-1)?.[0] === dzien ? l.pop() : null;
  const o = st ? st[8] ?? st[1] : x.ask, hi = Math.max(x.ask, st ? st[9] ?? st[1] : 0), lo = Math.min(x.ask, st ? st[10] ?? st[1] : Infinity);
  l.push([dzien, x.ask, x.q, x.med[1], x.vol[1], x.bid, x.med[0], x.vol[0], o, hi, lo]);
  return l;
}

/** Dzienny pomiar całego rynku. Indeks to łańcuch typowych (mediana) zmian najtańszej oferty wobec poprzedniego dnia pomiaru. */
export function dzienRynku(lista, dzien, W, poprzednie) {
  const l = (lista || []).filter((e) => e[0] !== dzien), zm = [];
  for (const x of W) { const p = poprzednie.get(x.n); if (p > 0 && x.vol[2] >= 8) zm.push(x.ask / p); }
  const E = W.filter((x) => x.vol[2] >= 8 && x.vol[3] >= 24), sp = mediana(W.filter((x) => x.bid).map((x) => x.bid / x.ask));
  l.push([dzien, g((l.at(-1)?.[1] ?? 100) * (zm.length >= 100 ? mediana(zm) : 1), 6), zm.length, g((100 * E.filter((x) => x.med[2] > x.med[3]).length) / (E.length || 1), 3),
    W.reduce((s, x) => s + x.vol[0], 0), Math.round(W.reduce((s, x) => s + x.vol[0] * (x.med[0] || 0), 0)), g(sp, 3)]);
  return l;
}

async function start() {
  const stare = czytaj(`${STARE}/${PLIK}`, {}), sm = stare.meta || czytaj(`${STARE}/rynek.json`, {}), teraz = new Date();
  const dane = {}, zrodla = {};
  for (const n of Object.keys(ZRODLA)) { const r = await pobierz(n); dane[n] = r.dane; zrodla[n] = r.stan; }
  const brak = WYMAGANE.filter((n) => !dane[n]);
  const usd = dane.nbp?.[0]?.mid ?? sm.usd, usdData = dane.nbp?.[0]?.effectiveDate ?? sm.usdData ?? null;
  let W = null, blad = brak.length ? `Nie odpowiada: ${brak.map((n) => `${n} (${zrodla[n].blad})`).join(', ')}` : !(usd > 1) ? 'Brak kursu dolara' : null;
  if (!blad) {
    W = policz(dane, czytaj(new URL('katalog.json', TU)), new Set(czytaj(new URL('nazwy.json', TU))));
    if (W.length < 500) blad = `Po filtrach zostało tylko ${W.length} skinów`;
  }
  if (blad) {
    // Zostawiamy stare ceny ze starą godziną i zapisujemy, co się zepsuło. Strona pokaże to wprost.
    if (stare.v !== 2) throw Error(blad);
    cpSync(STARE, NOWE, { recursive: true });
    stare.meta.blad = { t: teraz.toISOString(), opis: blad }; stare.meta.zrodla = zrodla;
    writeFileSync(`${NOWE}/${PLIK}`, JSON.stringify(stare)); console.log('BŁĄD, stare ceny zostają:', blad); return;
  }
  const dzien = teraz.toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' }), granica = new Date(teraz - 800 * 864e5).toISOString().slice(0, 10);
  mkdirSync(`${NOWE}/s`, { recursive: true });
  const S = Array.from({ length: 64 }, (_, i) => (existsSync(`${STARE}/s/${i}.json`) ? czytaj(`${STARE}/s/${i}.json`) : {})), obrazy = {}, poprz = new Map();
  for (const x of W) {
    const s = S[crc32(x.n) % 64]; s[x.n] = dopisz(s[x.n], dzien, x, granica);
    const wcz = s[x.n].at(-2); if (wcz) poprz.set(x.n, wcz[1]);
    const wl = s[x.n].slice(-30).map((e) => e[3]).filter((y) => y != null);
    if (wl.length >= 7) { x.sp = wl; x.spz = 1; } else x.sp = [x.med[3], x.med[2], x.med[1], x.med[0]].filter((y) => y != null);
    if (x._i) obrazy[x.n] = x._i; delete x._i;
  }
  S.forEach((s, i) => writeFileSync(`${NOWE}/s/${i}.json`, JSON.stringify(s)));
  writeFileSync(`${NOWE}/rynek-dni.json`, JSON.stringify(dzienRynku(czytaj(`${STARE}/rynek-dni.json`, []), dzien, W, poprz)));
  writeFileSync(`${NOWE}/obrazy.json`, JSON.stringify(obrazy));
  writeFileSync(`${NOWE}/${PLIK}`, JSON.stringify({ v: 2, meta: { t: teraz.toISOString(), od: sm.od || dzien, usd, usdData, zrodla }, skiny: W }));
  console.log(`zapisano ${W.length}, z oceną ${W.filter((x) => x.score).length}, z bidem ${W.filter((x) => x.bid).length}, kurs ${usd}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await start();
