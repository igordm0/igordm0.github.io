// Pobiera rangi osób z gracze.json i zapisuje dane.json. Node 22, bez zależności.
// Użycie: node ekipa/pobierz.mjs <poprzednie dane.json> <nowe dane.json>
import fs from 'node:fs';

const [, , STARE, NOWE] = process.argv;
const FACEIT = process.env.FACEIT_API || 'https://open.faceit.com/data/v4';
const RIOT = process.env.RIOT_API; // tylko do testów
const SERWERY = { EUW: 'euw1', EUNE: 'eun1' };
const DYWIZJE = { IV: 0, III: 1, II: 2, I: 3 };
const TIERY = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND'];
const DNI = 30, teraz = Date.now();
const spij = (ms) => new Promise((r) => setTimeout(r, ms));

class ZlyKlucz extends Error {}

async function pobierz(url, naglowki) {
  for (let proba = 0; ; proba++) {
    let o;
    try { o = await fetch(url, { headers: naglowki, signal: AbortSignal.timeout(15000) }); } catch (e) {
      if (proba >= 3) throw new Error(`brak odpowiedzi: ${e.cause?.code || e.name}`);
      await spij(1000 * 2 ** proba); continue;
    }
    if (o.ok) return o.json();
    if (o.status === 404) return null;
    if (o.status === 401 || o.status === 403) throw new ZlyKlucz();
    if (proba >= 3 || (o.status !== 429 && o.status < 500)) {
      const tresc = (await o.text()).slice(0, 300);
      if (tresc.includes('invalid_token')) throw new ZlyKlucz(); // FACEIT zgłasza zły klucz kodem 400
      throw new Error(`błąd ${o.status}: ${tresc}`);
    }
    await spij((Number(o.headers.get('retry-after')) || 2 ** proba) * 1000);
  }
}

async function faceit(nick, klucz) {
  const h = { Authorization: `Bearer ${klucz}` };
  const g = await pobierz(`${FACEIT}/players?nickname=${encodeURIComponent(nick)}`, h);
  if (!g) return { blad: 'nie ma takiego konta' };
  const cs = g.games?.cs2;
  if (!cs?.faceit_elo) return { blad: 'brak CS2 na koncie' };
  const l = (await pobierz(`${FACEIT}/players/${g.player_id}/stats/cs2`, h))?.lifetime || {};
  const n = (k) => (l[k] == null || Number.isNaN(Number(l[k])) ? null : Number(l[k]));
  return { ok: teraz, avatar: g.avatar || '', elo: cs.faceit_elo, lvl: cs.skill_level, kd: n('Average K/D Ratio'), wr: n('Win Rate %'),
    mecze: n('Matches'), forma: (l['Recent Results'] || []).map((x) => (String(x) === '1' ? 'W' : 'L')).join('') };
}

async function lol({ nick, serwer }, klucz) {
  const [nazwa, tag] = nick.split('#');
  if (!nazwa || !tag || !SERWERY[serwer]) return { blad: 'zły wpis w gracze.json' };
  const h = { 'X-Riot-Token': klucz };
  const P = RIOT || `https://${SERWERY[serwer]}.api.riotgames.com`;
  // PUUID jest inny dla każdego klucza, dlatego zawsze pytamy po nicku.
  const a = await pobierz(`${RIOT || 'https://europe.api.riotgames.com'}/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(nazwa)}/${encodeURIComponent(tag)}`, h);
  if (!a) return { blad: 'nie ma takiego konta' };
  const s = await pobierz(`${P}/lol/summoner/v4/summoners/by-puuid/${a.puuid}`, h);
  const r = (await pobierz(`${P}/lol/league/v4/entries/by-puuid/${a.puuid}`, h)) || [];
  const kolejka = (q) => {
    const x = r.find((y) => y.queueType === q);
    return x ? { tier: x.tier, div: x.rank, lp: x.leaguePoints, w: x.wins, l: x.losses } : null;
  };
  return { ok: teraz, ikona: s?.profileIconId ?? null, solo: kolejka('RANKED_SOLO_5x5'), flex: kolejka('RANKED_FLEX_SR') };
}

// Pozycja na drabince Riota. Służy tylko do kolejności i zmiany LP.
export function pozycja(r) {
  if (!r) return null;
  const i = TIERY.indexOf(r.tier);
  return i < 0 ? TIERY.length * 400 + r.lp : i * 400 + DYWIZJE[r.div] * 100 + r.lp;
}

const { gracze } = JSON.parse(fs.readFileSync(new URL('./gracze.json', import.meta.url), 'utf8'));
let stare = { konta: {}, historia: {} };
try { stare = JSON.parse(fs.readFileSync(STARE, 'utf8')); } catch { console.log('Bez poprzednich danych.'); }

const konta = {}, historia = {}, stan = {};
async function zrodlo(nazwa, sekret, lista) {
  const klucz = (sekret || '').replace(/^Bearer\s+/i, '').replace(/[\s"']/g, ''); // wklejone spacje i cudzysłowy psują nagłówek
  if (klucz !== (sekret || '')) console.log(`${nazwa}: klucz miał zbędne znaki, pominąłem je`);
  stan[nazwa] = klucz ? 'ok' : 'brak klucza';
  let padlo = 0;
  for (const { id, co, wartosc } of lista) {
    let n = {};
    if (stan[nazwa] === 'ok') {
      try { n = await co(klucz); } catch (e) {
        if (e instanceof ZlyKlucz) stan[nazwa] = 'zły klucz';
        else { n = { blad: 'chwilowy błąd' }; padlo++; console.log(`  ${id}: ${e.message}`); }
      }
    }
    // Awaria nie kasuje ostatnich dobrych danych.
    konta[id] = n.ok ? n : { ...stare.konta?.[id], blad: n.blad };
    const h = [...(stare.historia?.[id] || [])];
    const v = n.ok ? wartosc(n) : null;
    if (v != null && h.at(-1)?.[1] !== v) h.push([teraz, v]);
    // Zostaje jeden punkt sprzed okna, żeby było z czym porównać.
    while (h.length > 1 && h[1][0] < teraz - DNI * 864e5) h.shift();
    if (h.length) historia[id] = h;
  }
  if (lista.length && padlo === lista.length) stan[nazwa] = 'awaria';
  console.log(`${nazwa}: ${stan[nazwa]}, kont: ${lista.length}, chwilowych błędów: ${padlo}`);
}

const osoby = gracze.map((g) => ({
  ksywa: g.ksywa,
  faceit: g.faceit ? { nick: g.faceit.nick, recznie: g.faceit.recznie, id: `faceit/${g.faceit.nick}` } : null,
  lol: (g.lol || []).map((k) => ({ nick: k.nick, serwer: k.serwer, id: `lol/${k.serwer}/${k.nick}` })),
}));
await zrodlo('faceit', process.env.FACEIT_API_KEY, osoby.filter((o) => o.faceit)
  .map(({ faceit: f }) => ({ id: f.id, co: (k) => faceit(f.nick, k), wartosc: (n) => n.elo })));
await zrodlo('lol', process.env.RIOT_API_KEY, osoby.flatMap((o) => o.lol)
  .map((a) => ({ id: a.id, co: (k) => lol(a, k), wartosc: (n) => pozycja(n.solo) })));

let ddragon = stare.ddragon || '16.24.1';
try { ddragon = (await pobierz('https://ddragon.leagueoflegends.com/api/versions.json'))[0] || ddragon; } catch { /* zostaje poprzednia */ }
fs.writeFileSync(NOWE, JSON.stringify({ t: teraz, stan, ddragon, osoby, konta, historia }));
