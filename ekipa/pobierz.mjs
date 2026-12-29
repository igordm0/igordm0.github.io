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
    .map((m) => ({ n: m.label, wr: Number(m.stats['Win Rate %']), ile: Number(m.stats.Matches), img: m.img_regular || '' }))
    .sort((a, b) => b.wr - a.wr || b.ile - a.ile)[0] || null;
  const n = (k) => (l[k] == null || Number.isNaN(Number(l[k])) ? null : Number(l[k]));
  return { ok: teraz, id: g.player_id, avatar: g.avatar || '', elo: cs.faceit_elo, lvl: cs.skill_level, kd: n('Average K/D Ratio'), wr: n('Win Rate %'),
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
  return { ok: teraz, puuid: a.puuid, ikona: s?.profileIconId ?? null, poziom: s?.summonerLevel ?? null, mistrz: m.map((x) => ({ id: x.championId, pkt: x.championPoints })), solo: kolejka('RANKED_SOLO_5x5'), flex: kolejka('RANKED_FLEX_SR') };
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
  faceit: g.faceit ? { nick: g.faceit.nick, id: `faceit/${g.faceit.nick}` } : null,
  lol: (g.lol || []).map((k) => ({ nick: k.nick, serwer: k.serwer, id: `lol/${k.serwer}/${k.nick}` })),
}));
await zrodlo('faceit', process.env.FACEIT_API_KEY, osoby.filter((o) => o.faceit)
  .map(({ faceit: f }) => ({ id: f.id, co: (k) => faceit(f.nick, k), wartosc: (n) => n.elo })));
await zrodlo('lol', process.env.RIOT_API_KEY, osoby.flatMap((o) => o.lol)
  .map((a) => ({ id: a.id, co: (k) => lol(a, k), wartosc: (n) => pozycja(n.solo) })));

// ---------- wspólne mecze z ostatnich 90 dni ----------
const OD = Math.floor(teraz / 1000) - 90 * 86400;
const STRON = 3; // po 100 meczów na osobę

// mecze: listy [ksywa, wygrana] osób z ekipy grających w jednej drużynie.
function pary(mecze) {
  const m = new Map();
  for (const sklad of mecze) {
    for (let i = 0; i < sklad.length; i++) for (let j = i + 1; j < sklad.length; j++) {
      const [a, b] = [sklad[i][0], sklad[j][0]].sort();
      const k = JSON.stringify([a, b]), x = m.get(k) || [a, b, 0, 0];
      x[2]++; if (sklad[i][1]) x[3]++;
      m.set(k, x);
    }
  }
  return [...m.values()].sort((a, b) => b[2] - a[2]);
}

async function wspolneFaceit(klucz) {
  const h = { Authorization: `Bearer ${klucz}` };
  const kto = new Map(osoby.filter((o) => o.faceit && konta[o.faceit.id]?.id).map((o) => [konta[o.faceit.id].id, o.ksywa]));
  const mecze = new Map();
  for (const id of kto.keys()) {
    for (let s = 0; s < STRON; s++) {
      const x = (await pobierz(`${FACEIT}/players/${id}/history?game=cs2&from=${OD}&offset=${s * 100}&limit=100`, h))?.items || [];
      for (const m of x) if (/^finished$/i.test(m.status || '')) mecze.set(m.match_id, m);
      if (x.length < 100) break;
    }
  }
  const sklady = [];
  for (const m of mecze.values()) for (const f of ['faction1', 'faction2']) {
    const nasi = [...new Set((m.teams?.[f]?.players || []).map((p) => kto.get(p.player_id)).filter(Boolean))];
    if (nasi.length > 1) sklady.push(nasi.map((n) => [n, m.results?.winner === f]));
  }
  return { pary: pary(sklady), mecze: sklady.length };
}

const TRYBY = new Set(['CLASSIC', 'ARAM', 'SWIFTPLAY']);
async function wspolneLol(klucz, zapas) {
  const h = { 'X-Riot-Token': klucz }, B = RIOT || 'https://europe.api.riotgames.com';
  const kto = new Map(osoby.flatMap((o) => o.lol.map((a) => [konta[a.id]?.puuid, o.ksywa])).filter(([p]) => p));
  const kiedy = new Map(); // mecz -> kto w nim był
  for (const [puuid, ksywa] of kto) {
    for (let s = 0; s < STRON; s++) {
      const ids = (await pobierz(`${B}/lol/match/v5/matches/by-puuid/${puuid}/ids?startTime=${OD}&start=${s * 100}&count=100`, h)) || [];
      for (const id of ids) kiedy.set(id, (kiedy.get(id) || new Set()).add(ksywa));
      if (ids.length < 100) break;
    }
  }
  // Szczegóły pobieramy raz i tylko dla meczów, w których było przynajmniej dwoje z nas.
  const wspolne = [...kiedy].filter(([, k]) => k.size > 1).map(([id]) => id).sort().reverse();
  const nowe = {};
  let limit = 60;
  for (const id of wspolne) {
    if (zapas[id]) { nowe[id] = zapas[id]; continue; }
    if (limit-- <= 0) continue; // reszta przy następnym uruchomieniu
    let i;
    try { i = (await pobierz(`${B}/lol/match/v5/matches/${id}`, h))?.info; } catch (e) {
      if (e instanceof ZlyKlucz) throw e;
      console.log(`  ${id}: ${e.message}`); continue;
    }
    // Bez gier własnych (zasady Riota), botów, remake'ów i trybów bez dwóch drużyn.
    const ok = i && i.queueId > 0 && i.gameType !== 'CUSTOM_GAME' && TRYBY.has(i.gameMode) && !(i.queueId >= 800 && i.queueId < 900) && !i.participants.some((p) => p.gameEndedInEarlySurrender);
    nowe[id] = ok ? [100, 200].map((t) => i.participants.filter((p) => p.teamId === t && kto.has(p.puuid)).map((p) => [kto.get(p.puuid), p.win ? 1 : 0])).filter((x) => x.length > 1) : [];
  }
  const sklady = Object.values(nowe).flat();
  console.log(`  wspólne mecze LoL: ${wspolne.length}, w bazie: ${Object.keys(nowe).length}`);
  return { zapas: nowe, duety: { pary: pary(sklady), mecze: sklady.length } };
}

const duety = { ...(stare.duety || {}) };
let lolMecze = stare.lolMecze || {};
if (stan.faceit === 'ok') try { duety.faceit = await wspolneFaceit(process.env.FACEIT_API_KEY.replace(/^Bearer\s+/i, '').replace(/[\s"']/g, '')); } catch (e) { console.log(`Duety FACEIT: ${e.message}`); }
if (stan.lol === 'ok') try {
  const w = await wspolneLol(process.env.RIOT_API_KEY.replace(/[\s"']/g, ''), lolMecze);
  lolMecze = w.zapas; duety.lol = w.duety;
} catch (e) { console.log(`Duety LoL: ${e.message}`); }
for (const k of Object.values(konta)) delete k.puuid; // zbędny na stronie

// ---------- powiadomienia na Discordzie ----------
const TN = { IRON: 'Iron', BRONZE: 'Bronze', SILVER: 'Silver', GOLD: 'Gold', PLATINUM: 'Platinum', EMERALD: 'Emerald', DIAMOND: 'Diamond', MASTER: 'Master', GRANDMASTER: 'Grandmaster', CHALLENGER: 'Challenger' };
const rn = (r) => `${TN[r.tier] || r.tier}${TIERY.includes(r.tier) ? ` ${r.div}` : ''}`;
const prog = (r) => (TIERY.includes(r.tier) ? Math.floor(pozycja({ ...r, lp: 0 }) / 100) : 28 + ['MASTER', 'GRANDMASTER', 'CHALLENGER'].indexOf(r.tier));

function zdarzenia() {
  const z = [], st = stare.konta || {};
  for (const o of osoby) {
    const a = o.faceit && st[o.faceit.id], b = o.faceit && konta[o.faceit.id];
    if (a?.lvl && b?.lvl && a.lvl !== b.lvl) z.push(b.lvl > a.lvl ? `📈 **${o.ksywa}** wbija poziom ${b.lvl} na Faceicie (${b.elo} Elo)` : `📉 **${o.ksywa}** spada na poziom ${b.lvl} na Faceicie (${b.elo} Elo)`);
    for (const k of o.lol) {
      const x = st[k.id]?.solo, y = konta[k.id]?.solo;
      if (!x || !y || prog(x) === prog(y)) continue;
      z.push(prog(y) > prog(x) ? `📈 **${o.ksywa}** wbija ${rn(y)} w LoL-u` : `📉 **${o.ksywa}** spada do ${rn(y)} w LoL-u`);
    }
  }
  const lider = (k, f) => osoby.map((o) => [o.ksywa, f(o, k)]).filter((x) => x[1] != null).sort((p, q) => q[1] - p[1])[0]?.[0];
  const elo = (o, k) => o.faceit && k[o.faceit.id]?.elo;
  const lp = (o, k) => { const v = o.lol.map((a) => pozycja(k[a.id]?.solo)).filter((n) => n != null); return v.length ? Math.max(...v) : null; };
  for (const [n, f] of [['na Faceicie', elo], ['w LoL-u', lp]]) {
    const a = lider(st, f), b = lider(konta, f);
    if (a && b && a !== b) z.push(`👑 **${b}** jest nowym liderem ekipy ${n}`);
  }
  return z;
}
const nowosci = zdarzenia();
if (nowosci.length) console.log(nowosci.join('\n'));
if (nowosci.length && process.env.DISCORD_WEBHOOK) try {
  const o = await fetch(process.env.DISCORD_WEBHOOK.trim(), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(10000),
    body: JSON.stringify({ username: 'Ekipa', content: `${nowosci.join('\n').slice(0, 1800)}\n<https://igordm0.github.io/ekipa/>`, allowed_mentions: { parse: [] } }),
  });
  console.log(`Discord: ${o.status}`);
} catch (e) { console.log(`Discord: nie wysłano (${e.name})`); }

let ddragon = stare.ddragon || '16.24.1';
try { ddragon = (await pobierz('https://ddragon.leagueoflegends.com/api/versions.json'))[0] || ddragon; } catch { /* zostaje poprzednia */ }
let nazwy = stare.nazwy || {};
try {
  const c = await pobierz(`https://ddragon.leagueoflegends.com/cdn/${ddragon}/data/pl_PL/champion.json`);
  nazwy = Object.fromEntries(Object.values(c.data).map((x) => [x.key, x.name]));
} catch { /* zostają poprzednie */ }
const uzyte = new Set(Object.values(konta).flatMap((k) => (k.mistrz || []).map((m) => String(m.id))));
nazwy = Object.fromEntries(Object.entries(nazwy).filter(([k]) => uzyte.has(k)));
fs.writeFileSync(NOWE, JSON.stringify({ t: teraz, stan, ddragon, osoby, konta, historia, peaki, nazwy, duety, lolMecze }));
