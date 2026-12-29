import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { autoplacDetails, autoplacItem, autoplacSearch, olxOffer, olxPage, otoDetails, otoNode, otoSearch } from './fixtures.js';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'radar-'));
fs.cpSync('config', path.join(dir, 'config'), { recursive: true });
const cfgFile = path.join(dir, 'config/config.json');
const cfg = JSON.parse(fs.readFileSync(cfgFile));
Object.assign(cfg.scraping, { minDelayMs: 0, maxDelayMs: 0, sources: ['olx', 'otomoto', 'autoplac'] });
fs.writeFileSync(cfgFile, JSON.stringify(cfg));
Object.assign(process.env, { DATA_DIR: path.join(dir, 'data'), CONFIG_DIR: path.join(dir, 'config'), AI_PROVIDER: 'anthropic', ANTHROPIC_API_KEY: 'test', DISCORD_WEBHOOK_URL: 'https://discord.test/hook' });

// Portale, AI i Discord udawane na poziomie fetch
let world;
const reset = () => { world = { olx: [], oto: [], olxStatus: 200, ai: [], discord: [], aiReply: null }; };
reset();
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, opt = {}) => {
  url = decodeURIComponent(String(url));
  if (url.includes('olx.pl/api')) {
    if (world.olxStatus !== 200) return new Response('nie', { status: world.olxStatus });
    const cat = +url.match(/category_id=(\d+)/)[1];
    const m = url.match(/filter_enum_model\[0\]=([\w-]+)/)[1];
    const [a, b] = [/year:from=(\d+)/, /year:to=(\d+)/].map((r) => +url.match(r)[1]);
    return new Response(olxPage(world.olx.filter((o) => o.category.id === cat && o.params.some((p) => p.key === 'model' && p.value.key === m) && o.params.some((p) => p.key === 'year' && p.value.key >= a && p.value.key <= b))));
  }
  if (url.includes('/osobowe/oferta/')) return new Response(otoDetails(world.details));
  if (url.includes('otomoto.pl/osobowe/')) return new Response(otoSearch(url.includes('bmw/seria-3') ? world.oto : url.includes('honda/accord') ? world.otoHonda ?? [] : []));
  if (url.includes('autoplac.pl/oferty/')) return new Response(autoplacSearch(url.includes('honda/accord') && +url.match(/yearFrom=(\d+)/)[1] === 2003 ? world.autoplac ?? [] : []));
  if (url.includes('autoplac.pl/oferta/')) return new Response(autoplacDetails());
  if (url.includes('olxcdn.com') || url.includes('cdn.autoplac.pl')) return new Response(Buffer.from('jpg'), { headers: { 'content-type': 'image/jpeg' } });
  if (url.includes('api.anthropic.com')) {
    const body = JSON.parse(opt.body);
    world.ai.push(body);
    return world.aiReply ? world.aiReply(body) : json({ content: [{ type: 'text', text: JSON.stringify({
      green: [{ type: 'serwis_udokumentowany', note: 'faktury' }, { type: 'zmyslona_flaga', note: 'x' }], red: [], looks: ['M-pakiet'], done: ['Pompa wody i termostat', 'zmyślone'], repairs: [{ name: 'Opony', min: 1000, max: 1600 }, { name: 'Zła cena', min: 9, max: 1 }], summary: 'Warto pojechać. Sprawdź pompę wody.' }) }], usage: { input_tokens: 1000, output_tokens: 200 } });
  }
  if (url.includes('discord.test')) { world.discord.push(JSON.parse(opt.body)); return new Response(null, { status: 204 }); }
  throw new Error(`Nieoczekiwany adres: ${url}`);
};

const { runScan } = await import('../src/pipeline.js');
const { db } = await import('../src/db.js');
const cars = () => db.prepare('SELECT * FROM cars ORDER BY id').all();
const wipe = () => { db.exec('DELETE FROM cars; DELETE FROM listings; DELETE FROM price_history; DELETE FROM runs'); reset(); };

test('pełny skan: opis, zdjęcia, AI, wynik, Discord', async () => {
  world.olx = [olxOffer()];
  world.oto = [otoNode()];
  world.autoplac = [autoplacItem()]; // to samo auto co na OLX
  const r = await runScan('test');
  assert.deepEqual(r.warnings, []);
  assert.equal(cars().length, 2);
  const bmw = cars().find((c) => c.model_id === 'e90');
  assert.equal(bmw.detailed, 1);
  assert.equal(bmw.analyzed_by, 'claude-haiku-5-5');
  assert.deepEqual(JSON.parse(bmw.flags).green.map((f) => f.type), ['serwis_udokumentowany', 'vin_podany'], 'nieznana flaga odrzucona, VIN z danych');
  assert.ok(bmw.score > 0 && bmw.distance_km > 50 && bmw.distance_km < 200);
  const costs = JSON.parse(bmw.costs);
  const item = (n) => costs.items.find((i) => i.label === n);
  assert.equal(item('Podatek PCC 2%').expected, 560);
  assert.equal(item('OC na rok (kierowca 18-25 lat)').expected, 2050);
  assert.equal(item('Pompa wody i termostat'), undefined, 'już zrobione');
  assert.deepEqual([item('Opony').kind, item('Opony').expected], ['ad', 1300]);
  assert.equal(bmw.total_cost, bmw.price + bmw.start_cost);
  assert.ok(costs.worst > costs.start && !item('Zła cena'));
  assert.equal(world.ai[0].output_config.format.type, 'json_schema');
  assert.ok(world.ai.some((b) => b.messages[0].content.some((c) => c.type === 'image')), 'zdjęcia dołączone');
  assert.ok(world.discord.length === 1 && world.discord[0].embeds.length >= 1);
  await runScan('test');
  assert.equal(world.ai.length, 2, 'drugi skan nie płaci za AI ponownie');
  assert.equal(world.discord.length, 1, 'i nie powtarza powiadomień');
});

test('deduplikacja: link krzyżowy, VIN i podobieństwo', async () => {
  wipe();
  const cross = otoNode({ id: '777', url: 'https://www.otomoto.pl/osobowe/oferta/honda-ID6Hvgn6.html', parameters: { fuel_type: 'petrol', year: '2006', engine_capacity: '2354', engine_power: '190', mileage: '232000' } });
  world.otoHonda = [cross];
  world.olx = [
    olxOffer({ external_url: 'https://www.otomoto.pl/osobowe/oferta/honda-ID6Hvgn6.html' }),
    olxOffer({ id: 2, url: 'https://www.olx.pl/d/oferta/b-ID1b.html', params: { milage: { key: '199000' } } }), // ten sam VIN
    olxOffer({ id: 3, url: 'https://www.olx.pl/d/oferta/c-ID1c.html', params: { vin: null, milage: { key: '232100' }, price: { value: 17900, currency: 'PLN' } } }), // ten sam przebieg i miasto
    olxOffer({ id: 4, url: 'https://www.olx.pl/d/oferta/d-ID1d.html', params: { vin: { key: 'JHMCL95600C299999' } } }), // inny VIN: inne auto
  ];
  await runScan('test');
  assert.equal(cars().length, 2);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM listings WHERE car_id = ?').get(cars()[0].id).n, 4);
  assert.equal(cars()[0].price, 17900, 'cena = najtańsze ogłoszenie');
});

test('spadek ceny podnosi wynik i zapisuje historię', async () => {
  wipe();
  world.olx = [olxOffer()];
  await runScan('test');
  const before = cars()[0].score;
  world.olx = [olxOffer({ params: { price: { value: 16500, currency: 'PLN' } } })];
  await runScan('test');
  const c = cars()[0];
  assert.deepEqual([c.price, c.prev_price], [16500, 18500]);
  assert.ok(c.score > before, `${c.score} > ${before}`);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM price_history').get().n, 2);
});

test('ukryte auto nie wraca, nawet wystawione od nowa', async () => {
  wipe();
  world.olx = [olxOffer()];
  await runScan('test');
  db.prepare('UPDATE cars SET hidden = 1').run();
  world.olx = [olxOffer({ id: 999, url: 'https://www.olx.pl/d/oferta/nowe-ID1new.html' })];
  await runScan('test');
  assert.equal(cars().length, 1);
  assert.equal(cars()[0].hidden, 1);
});

test('blokada portalu: jedno zapytanie, ostrzeżenie, oferty zostają aktywne', async () => {
  wipe();
  world.olx = [olxOffer()];
  await runScan('test');
  world.olxStatus = 403;
  for (let i = 0; i < 3; i++) {
    const r = await runScan('test');
    assert.equal(r.stats.olx.errors, 1);
    assert.match(r.warnings.join(), /odmówił/);
  }
  assert.equal(cars()[0].active, 1);
  world.olxStatus = 200;
  world.olx = [];
  await runScan('test');
  assert.equal(cars()[0].active, 1, 'jeden brak to za mało');
  await runScan('test');
  assert.equal(cars()[0].active, 0);
});

test('AI: zły klucz przerywa, ranking działa na regułach', async () => {
  wipe();
  world.olx = [olxOffer(), olxOffer({ id: 5, url: 'https://www.olx.pl/d/oferta/e-ID1e.html', params: { vin: { key: 'JHMCL95600C211111' }, milage: { key: '150000' } } })];
  world.aiReply = () => json({ error: { message: 'invalid x-api-key' } }, 401);
  const r = await runScan('test');
  assert.equal(world.ai.length, 1);
  assert.match(r.warnings.join(), /Analiza AI przerwana/);
  assert.ok(cars().every((c) => c.tier && c.analyzed_by === 'reguły'));
  const green = JSON.parse(cars()[0].flags).green.map((f) => f.type);
  for (const f of ['dlugi_wlasciciel', 'serwis_udokumentowany', 'szczery_opis', 'swieze_naprawy']) assert.ok(green.includes(f), f);
});

test('uszkodzone auto nie wyjdzie ponad C', async () => {
  wipe();
  world.olx = [olxOffer({ params: { condition: { key: 'damaged' }, price: { value: 9000, currency: 'PLN' } } })];
  await runScan('test');
  assert.equal(cars()[0].tier, 'C');
});

test('Autoplac: opis i VIN ze strony ogłoszenia, duplikat z OLX sklejony', async () => {
  wipe();
  world.olx = [olxOffer({ params: { vin: null } })];
  world.autoplac = [autoplacItem(), autoplacItem({ id: 502, mileage: 151000, hashedId: 'inny', webUrl: '/oferta/honda/accord/inny' }), autoplacItem({ id: 503, locationCountry: 'GERMANY' })];
  const r = await runScan('test');
  assert.equal(r.stats.autoplac.errors, 0);
  assert.equal(cars().length, 2, 'jedno wspólne z OLX, jedno nowe, zagraniczne pominięte');
  assert.equal(db.prepare('SELECT COUNT(*) n FROM listings WHERE car_id = ?').get(cars()[0].id).n, 2);
  const c = cars()[1];
  assert.deepEqual([c.vin, c.detailed, c.power], ['JHMCM27704C200111', 1, 190]);
  assert.match(c.description, /silnik 2\.4 i-VTEC/);
});

test('AI: najpierw Gemini, po wyczerpaniu limitu Claude', async () => {
  const { env } = await import('../src/env.js');
  wipe();
  Object.assign(env, { aiProvider: 'gemini', geminiKey: 'g' });
  const real = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async (url, opt) => {
    if (!String(url).includes('generativelanguage')) return real(url, opt);
    if (++calls > 1) return json({ error: { message: 'quota' } }, 403);
    const b = JSON.parse(opt.body);
    assert.equal(b.generationConfig.responseMimeType, 'application/json');
    return json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ green: [], red: [], looks: [], summary: 'Ocena Gemini.' }) }] } }], usageMetadata: { promptTokenCount: 900, candidatesTokenCount: 100 } });
  };
  world.olx = [olxOffer(), olxOffer({ id: 5, url: 'https://www.olx.pl/d/oferta/e-ID1e.html', params: { vin: { key: 'JHMCL95600C211111' }, milage: { key: '150000' } } })];
  const r = await runScan('test');
  globalThis.fetch = real;
  Object.assign(env, { aiProvider: 'anthropic', geminiKey: '' });
  assert.deepEqual(cars().map((c) => c.analyzed_by).sort(), ['claude-haiku-5-5', 'gemini-3.1-flash-lite']);
  assert.equal(r.stats.ai.byModel['gemini-3.1-flash-lite'].input, 900);
  assert.match(r.warnings.join(), /Dalej: claude-haiku-5-5/);
});
