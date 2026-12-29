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
  const st = await pobierz(`${FACEIT}/players/${g.player_id}/stats/cs2`, h);
  const l = st?.lifetime || {};
  // Najlepsza mapa: od 10 meczów, żeby jedna wygrana nie dawała 100%.
  const mapa = (st?.segments || []).filter((m) => m.type === 'Map' && m.mode === '5v5' && Number(m.stats?.Matches) >= 10)
    .map((m) => ({ n: m.label, wr: Number(m.stats['Win Rate %']), ile: Number(m.stats.Matches) }))
    .sort((a, b) => b.wr - a.wr || b.ile - a.ile)[0] || null;
  const n = (k) => (l[k] == null || Number.isNaN(Number(l[k])) ? null : Number(l[k]));
  return { ok: teraz, avatar: g.avatar || '', elo: cs.faceit_elo, lvl: cs.skill_level, kd: n('Average K/D Ratio'), wr: n('Win Rate %'),
    mecze: n('Matches'), adr: n('ADR'), hs: n('Average Headshots %'), seria: n('Longest Win Streak'), mapa, forma: (l['Recent Results'] || []).map((x) => (String(x) === '1' ? 'W' : 'L')).join('') };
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
  const m = (await pobierz(`${P}/lol/champion-mastery/v4/champion-masteries/by-puuid/${a.puuid}/top?count=3`, h)) || [];
  const kolejka = (q) => {
    const x = r.find((y) => y.queueType === q);
    return x ? { tier: x.tier, div: x.rank, lp: x.leaguePoints, w: x.wins, l: x.losses, seria: x.hotStreak || undefined } : null;
  };
  return { ok: teraz, ikona: s?.profileIconId ?? null, poziom: s?.summonerLevel ?? null, mistrz: m.map((x) => ({ id: x.championId, pkt: x.championPoints })), solo: kolejka('RANKED_SOLO_5x5'), flex: kolejka('RANKED_FLEX_SR') };
}

// Pozycja na drabince Riota. Służy tylko do kolejności i zmiany LP.
export function pozycja(r) {
  if (!r) return null;
  const i = TIERY.indexOf(r.tier);
  return i < 0 ? TIERY.length * 400 + r.lp : i * 400 + DYWIZJE[r.div] * 100 + r.lp;
}

// Odwrotność pozycja(), dla historii zapisanej przed wprowadzeniem peaku (wszyscy byli wtedy poniżej Mastera).
const ranga = (v) => ({ tier: TIERY[Math.floor(v / 400)], div: Object.keys(DYWIZJE)[Math.floor((v % 400) / 100)], lp: v % 100 });

// Peak wpisany ręcznie, np. "Emerald II 40" albo "Master 120".
function zTekstu(t) {
  const [tier, ...r] = String(t).trim().toUpperCase().split(/[\s,]+/);
  const div = r[0] in DYWIZJE ? r.shift() : 'I';
  const x = { tier, div, lp: parseInt(r[0], 10) || 0 };
  if (TIERY.includes(tier) || ['MASTER', 'GRANDMASTER', 'CHALLENGER'].includes(tier)) return { v: pozycja(x), r: x };
  console.log(`Nie rozumiem peaku "${t}" w gracze.json`);
  return null;
}

const { gracze } = JSON.parse(fs.readFileSync(new URL('./gracze.json', import.meta.url), 'utf8'));
let stare = { konta: {}, historia: {} };
try { stare = JSON.parse(fs.readFileSync(STARE, 'utf8')); } catch { console.log('Bez poprzednich danych.'); }

const konta = {}, historia = {}, peaki = {}, stan = {};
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
    // API nie znają dawnych rekordów, więc peak liczymy od pierwszego pomiaru (od).
    let p = stare.peaki?.[id];
    if (!p && h.length) {
      const [t, w] = h.reduce((a, b) => (b[1] > a[1] ? b : a));
      p = { v: w, t, od: h[0][0], r: nazwa === 'lol' ? ranga(w) : undefined };
    }
    if (v != null && (!p || v > p.v || (v === p.v && n.solo && p.t === teraz))) p = { v, t: teraz, od: p?.od ?? teraz, r: n.solo || undefined };
    if (p) peaki[id] = p;
    // Zostaje jeden punkt sprzed okna, żeby było z czym porównać.
    while (h.length > 1 && h[1][0] < teraz - DNI * 864e5) h.shift();
    if (h.length) historia[id] = h;
  }
  if (lista.length && padlo === lista.length) stan[nazwa] = 'awaria';
  console.log(`${nazwa}: ${stan[nazwa]}, kont: ${lista.length}, chwilowych błędów: ${padlo}`);
}

const osoby = gracze.map((g) => ({
  ksywa: g.ksywa,
  peak: { faceit: Number(g.peak?.faceit) || null, lol: g.peak?.lol ? zTekstu(g.peak.lol) : null },
  faceit: g.faceit ? { nick: g.faceit.nick, recznie: g.faceit.recznie, id: `faceit/${g.faceit.nick}` } : null,
  lol: (g.lol || []).map((k) => ({ nick: k.nick, serwer: k.serwer, id: `lol/${k.serwer}/${k.nick}` })),
}));
await zrodlo('faceit', process.env.FACEIT_API_KEY, osoby.filter((o) => o.faceit)
  .map(({ faceit: f }) => ({ id: f.id, co: (k) => faceit(f.nick, k), wartosc: (n) => n.elo })));
await zrodlo('lol', process.env.RIOT_API_KEY, osoby.flatMap((o) => o.lol)
  .map((a) => ({ id: a.id, co: (k) => lol(a, k), wartosc: (n) => pozycja(n.solo) })));

let ddragon = stare.ddragon || '16.24.1';
try { ddragon = (await pobierz('https://ddragon.leagueoflegends.com/api/versions.json'))[0] || ddragon; } catch { /* zostaje poprzednia */ }
let nazwy = stare.nazwy || {};
try {
  const c = await pobierz(`https://ddragon.leagueoflegends.com/cdn/${ddragon}/data/pl_PL/champion.json`);
  nazwy = Object.fromEntries(Object.values(c.data).map((x) => [x.key, x.name]));
} catch { /* zostają poprzednie */ }
const uzyte = new Set(Object.values(konta).flatMap((k) => (k.mistrz || []).map((m) => String(m.id))));
nazwy = Object.fromEntries(Object.entries(nazwy).filter(([k]) => uzyte.has(k)));
fs.writeFileSync(NOWE, JSON.stringify({ t: teraz, stan, ddragon, osoby, konta, historia, peaki, nazwy }));
