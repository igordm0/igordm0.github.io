import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Cron } from 'croner';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { aiName } from './ai.js';
import { registerAuth } from './auth.js';
import { CRITERIA, loadConfig, loadCosts, loadModels } from './config.js';
import { db, now, setSetting } from './db.js';
import { env } from './env.js';
import { basePoint } from './geo.js';
import { progress, rescoreAll, runScan, scanRunning } from './pipeline.js';

export const STATUSES = ['nowe', 'obserwowane', 'do_kontaktu', 'odrzucone'];
const TIERS = ['S', 'A', 'B', 'C'];
const SORTS = {
  score: 'score DESC', price: 'price ASC', distance: 'distance_km IS NULL, distance_km ASC',
  total: 'total_cost ASC',
  newest: 'first_seen DESC, score DESC', drop: '(price - COALESCE(prev_price, price)) * 1.0 / price ASC, score DESC',
};

basePoint(); // od razu wykryj literówkę w BASE_CITY
loadConfig();
loadModels();
loadCosts();

const app = Fastify({ logger: false, bodyLimit: 32 * 1024, trustProxy: true });
app.addHook('onSend', async (req, reply) => {
  reply.header('x-content-type-options', 'nosniff').header('referrer-policy', 'no-referrer').header('x-frame-options', 'DENY')
    .header('content-security-policy', "default-src 'self'; img-src 'self' data: https://*.olxcdn.com https://*.autoplac.pl; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'");
});
registerAuth(app);
app.addHook('onRequest', async (req, reply) => {
  // Zapisy tylko z naszego panelu, nie z cudzej strony otwartej w tej samej przeglądarce
  if (!['GET', 'HEAD'].includes(req.method) && req.headers['x-car-radar'] !== '1') return reply.code(403).send({ error: 'Brak nagłówka x-car-radar' });
});
app.register(fastifyStatic, { root: path.join(path.dirname(fileURLToPath(import.meta.url)), '../public'), maxAge: '5m' });

const listingsOf = db.prepare('SELECT source, url, price, active FROM listings WHERE car_id = ? ORDER BY active DESC, price');
const present = (c, names) => ({
  id: c.id, model: names.get(c.model_id) ?? c.model_id, variant: c.variant, uncertain: !!c.variant_uncertain, title: c.title,
  year: c.year, mileage: c.mileage, power: c.power, fuel: c.fuel, gearbox: c.gearbox, body: c.body,
  price: c.price, prevPrice: c.prev_price, priceChangedAt: c.price_changed_at,
  city: c.city, region: c.region, distance: c.distance_km, sellerType: c.seller_type, image: c.image,
  startCost: c.start_cost, totalCost: c.total_cost, costs: c.costs ? JSON.parse(c.costs) : null,
  score: c.score, tier: c.tier, breakdown: JSON.parse(c.breakdown ?? '{}'), overBudget: !!c.over_budget,
  flags: JSON.parse(c.flags), summary: c.summary, analyzedBy: c.analyzed_by,
  status: c.status, note: c.note, hidden: !!c.hidden, active: !!c.active, firstSeen: c.first_seen, lastSeen: c.last_seen,
  listings: listingsOf.all(c.id),
});

function where(q) {
  const enabled = loadModels().map((m) => m.id);
  const sql = [`tier IS NOT NULL`, `model_id IN (${enabled.map(() => '?')})`], args = [...enabled];
  const and = (s, ...a) => { sql.push(s); args.push(...a); };
  const num = (v) => (v !== undefined && v !== '' && Number.isFinite(+v) ? +v : null);
  and('hidden = ?', q.hidden === '1' ? 1 : 0);
  if (q.gone !== '1') and('active = 1');
  if (q.over !== '1') and('over_budget = 0');
  if (STATUSES.includes(q.status)) and('status = ?', q.status);
  else if (q.hidden !== '1') and(`status <> 'odrzucone'`);
  if (q.model) and('model_id = ?', q.model);
  if (num(q.maxPrice) !== null) and('price <= ?', num(q.maxPrice));
  if (num(q.maxTotal) !== null) and('total_cost <= ?', num(q.maxTotal));
  if (num(q.maxDist) !== null) and('distance_km <= ?', num(q.maxDist));
  return { sql: sql.join(' AND '), args };
}

app.get('/health', async () => ({ ok: true }));

app.get('/api/cars', async (req) => {
  const q = req.query, w = where(q);
  const names = new Map(loadModels().map((m) => [m.id, m.name]));
  const tiers = TIERS.includes(q.tier) ? [q.tier] : TIERS;
  const limit = Math.min(60, Math.max(1, +q.limit || 12)), offset = Math.max(0, +q.offset || 0);
  const sort = Object.hasOwn(SORTS, q.sort) ? SORTS[q.sort] : SORTS.score;
  const counts = Object.fromEntries(db.prepare(`SELECT tier, COUNT(*) AS n FROM cars WHERE ${w.sql} GROUP BY tier`).all(...w.args).map((r) => [r.tier, r.n]));
  const page = db.prepare(`SELECT * FROM cars WHERE ${w.sql} AND tier = ? ORDER BY ${sort}, id LIMIT ? OFFSET ?`);
  return { tiers: tiers.map((t) => ({ tier: t, total: counts[t] ?? 0, cars: page.all(...w.args, t, limit, offset).map((c) => present(c, names)) })) };
});

app.get('/api/cars/:id', async (req, reply) => {
  const c = db.prepare('SELECT * FROM cars WHERE id = ?').get(req.params.id);
  if (!c) return reply.code(404).send({ error: 'Nie ma takiego auta' });
  const model = loadModels({ all: true }).find((m) => m.id === c.model_id);
  return {
    ...present(c, new Map([[c.model_id, model?.name]])),
    description: c.description, photos: JSON.parse(c.photos), vin: c.vin, hasVin: c.has_vin, color: c.color, country: c.country, issues: model?.issues ?? [],
    history: db.prepare('SELECT price, at FROM price_history WHERE car_id = ? ORDER BY at').all(c.id),
  };
});

app.patch('/api/cars/:id', {
  schema: { body: { type: 'object', additionalProperties: false, minProperties: 1, properties: {
    status: { enum: STATUSES }, note: { type: 'string', maxLength: 4000 }, hidden: { type: 'boolean' },
  } } },
}, async (req, reply) => {
  const b = { ...req.body };
  if ('hidden' in b) b.hidden = b.hidden ? 1 : 0;
  const r = db.prepare(`UPDATE cars SET ${Object.keys(b).map((k) => `${k} = @${k}`)} WHERE id = @id`).run({ ...b, id: req.params.id });
  return r.changes ? { ok: true } : reply.code(404).send({ error: 'Nie ma takiego auta' });
});

app.get('/api/state', async () => {
  const cfg = loadConfig();
  const last = db.prepare('SELECT * FROM runs WHERE finished_at IS NOT NULL ORDER BY id DESC LIMIT 1').get();
  return {
    progress: progress.running || !scanRunning() ? progress : { running: true, step: 'Skan trwa w tle' }, ai: aiName(), baseCity: env.baseCity, budget: env.budget, budgetMax: env.budgetMax,
    nextRun: job?.nextRun()?.toISOString() ?? null,
    lastRun: last && { ...last, ok: !!last.ok, stats: JSON.parse(last.stats), warnings: JSON.parse(last.warnings) },
    models: loadModels().map(({ id, name }) => ({ id, name })), weights: cfg.weights, defaultWeights: cfg.defaultWeights,
    flags: cfg.flags, tiers: cfg.tiers,
  };
});

app.post('/api/scan', async (req, reply) => {
  if (scanRunning()) return reply.code(409).send({ error: 'Skan już trwa' });
  runScan('ręczny');
  return reply.code(202).send({ ok: true });
});

app.put('/api/weights', {
  schema: { body: { type: 'object', additionalProperties: false, required: CRITERIA, properties:
    Object.fromEntries(CRITERIA.map((k) => [k, { type: 'number', minimum: 0, maximum: 100 }])) } },
}, async (req, reply) => {
  if (!CRITERIA.some((k) => req.body[k] > 0)) return reply.code(400).send({ error: 'Co najmniej jedna waga musi być większa od zera' });
  setSetting('weights', req.body);
  return { ok: true, ranked: rescoreAll() };
});
app.delete('/api/weights', async () => {
  setSetting('weights', null);
  return { ok: true, ranked: rescoreAll() };
});

// Skan przerwany restartem kontenera
db.prepare(`UPDATE runs SET finished_at = ?, ok = 0, stats = '{}', warnings = '["Skan przerwany restartem aplikacji."]' WHERE finished_at IS NULL`).run(now());

const job = env.cron.toLowerCase() === 'off' ? null : new Cron(env.cron, { timezone: env.tz, protect: true }, async () => {
  await new Promise((r) => setTimeout(r, Math.random() * env.jitterMin * 60000)); // nie co do sekundy o tej samej porze
  await runScan('cron');
});

rescoreAll(); // zmiany w config/*.json działają po restarcie, bez czekania na skan
await app.listen({ port: env.port, host: env.host });
console.log(`[panel] http://${env.host}:${env.port} · AI: ${aiName() ?? 'wyłączone (reguły)'} · następny skan: ${job?.nextRun()?.toISOString() ?? 'tylko ręcznie'}`);

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, async () => {
    job?.stop();
    await app.close();
    db.close();
    process.exit(0);
  });
}
