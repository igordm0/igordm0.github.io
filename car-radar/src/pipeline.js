// Jeden skan: portale -> deduplikacja -> szczegóły -> analiza -> ranking -> Discord.
import crypto from 'node:crypto';
import { AiConfigError, aiProviders, analyzeWithAi } from './ai.js';
import { classify, pickVariant } from './classify.js';
import { loadConfig, loadCosts, loadModels } from './config.js';
import { startCosts, typicalRepairs } from './costs.js';
import { db, now } from './db.js';
import { findCar } from './dedupe.js';
import { sendDigest, sendWarning } from './discord.js';
import { env } from './env.js';
import { cityKey, distanceKm, locate } from './geo.js';
import { analyzeText } from './heuristics.js';
import { scoreCar } from './scoring.js';
import { BlockedError } from './scrapers/http.js';
import * as autoplac from './scrapers/autoplac.js';
import * as olx from './scrapers/olx.js';
import * as otomoto from './scrapers/otomoto.js';

// OLX pierwszy: daje opis od razu, więc oszczędza wejścia na strony ogłoszeń. Włączone portale: scraping.sources w config.json.
const ALL_SOURCES = [olx, otomoto, autoplac];
const sourcesOf = (cfg) => ALL_SOURCES.filter((s) => (cfg.scraping.sources ?? ALL_SOURCES.map((x) => x.id)).includes(s.id));
export const progress = { running: false, step: '', startedAt: null };

const knownCity = (key) => {
  const r = db.prepare('SELECT lat, lon FROM cities WHERE key = ?').get(key);
  return r ? [r.lat, r.lon] : null;
};
const learnCity = db.prepare('INSERT OR IGNORE INTO cities VALUES (?, ?, ?)');
const getCar = db.prepare('SELECT * FROM cars WHERE id = ?');
const bit = (v) => (v === null || v === undefined ? null : v ? 1 : 0);

const CAR_FIELDS = ['title', 'description', 'mileage', 'cc', 'power', 'fuel', 'gearbox', 'body', 'color', 'country',
  'vin', 'has_vin', 'city', 'region', 'lat', 'lon', 'seller_type', 'image', 'photos'];

function toRow(o) {
  return {
    title: o.title, description: o.description, mileage: o.mileage, cc: o.cc, power: o.power, fuel: o.fuel,
    gearbox: o.gearbox, body: o.body, color: o.color, country: o.country, vin: o.vin, has_vin: bit(o.hasVin),
    city: o.city, region: o.region, lat: o.lat, lon: o.lon, seller_type: o.sellerType, image: o.image,
    photos: JSON.stringify(o.photos ?? []),
  };
}
const primary = db.prepare(`SELECT source, source_id FROM listings WHERE car_id = ? AND active = 1 ORDER BY source = 'olx' DESC, id LIMIT 1`);
const isPrimary = (carId, o) => {
  const p = primary.get(carId);
  return !p || (p.source === o.source && p.source_id === o.sourceId);
};
const empty = (v) => v === null || v === undefined || v === '' || v === '[]';

/** Zapisuje ofertę i zwraca {carId, isNew}. */
export const saveOffer = db.transaction((o, model, at) => {
  if (o.city && Number.isFinite(o.lat)) learnCity.run(cityKey(o.city, o.region), o.lat, o.lon);
  const row = toRow(o);
  const match = findCar(o, model.id);
  let carId = match?.carId;

  if (!carId) {
    const cols = { model_id: model.id, year: o.year, price: o.price, damaged: bit(o.damaged), detailed: bit(o.detailed), first_seen: at, last_seen: at, ...row };
    const keys = Object.keys(cols);
    carId = db.prepare(`INSERT INTO cars (${keys}) VALUES (${keys.map((k) => '@' + k)})`).run(cols).lastInsertRowid;
    db.prepare('INSERT INTO price_history VALUES (?, ?, ?)').run(carId, o.price, at);
  } else {
    // Bogatsze źródło (z opisem) wygrywa, uboższe tylko uzupełnia braki.
    const car = getCar.get(carId);
    const own = match.how === 'id' && o.detailed && isPrimary(carId, o); // dwa ogłoszenia tego samego auta nie nadpisują się na zmianę
    const patch = {};
    for (const k of CAR_FIELDS) if (!empty(row[k]) && (own || empty(car[k]) || (o.detailed && !car.detailed)) && row[k] !== car[k]) patch[k] = row[k];
    if (o.damaged && !car.damaged) patch.damaged = 1;
    if (o.detailed && !car.detailed) patch.detailed = 1;
    patch.last_seen = at;
    db.prepare(`UPDATE cars SET ${Object.keys(patch).map((k) => `${k} = @${k}`)}, active = 1 WHERE id = @id`).run({ ...patch, id: carId });
  }
  db.prepare(`INSERT INTO listings (car_id, source, source_id, url, url_key, cross_key, price, first_seen, last_seen)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(source, source_id) DO UPDATE SET url = excluded.url, price = excluded.price, last_seen = excluded.last_seen,
      cross_key = COALESCE(excluded.cross_key, cross_key), active = 1, misses = 0`)
    .run(carId, o.source, o.sourceId, o.url, o.urlKey, o.crossKey, o.price, at, at);
  return { carId: Number(carId), isNew: !match };
});

/** Cena auta = najniższa z aktywnych ogłoszeń. Historia rośnie tylko przy realnej zmianie. */
export const syncPrices = db.transaction((at) => {
  const rows = db.prepare(`SELECT c.id, c.price AS old, MIN(l.price) AS price FROM cars c
    JOIN listings l ON l.car_id = c.id AND l.active = 1 GROUP BY c.id HAVING MIN(l.price) <> c.price`).all();
  for (const r of rows) {
    db.prepare('UPDATE cars SET price = ?, prev_price = ?, price_changed_at = ? WHERE id = ?').run(r.price, r.old, at, r.id);
    db.prepare('INSERT INTO price_history VALUES (?, ?, ?)').run(r.id, r.price, at);
  }
  return rows.length;
});

/** Ogłoszenia, których nie było w kompletnym skanie modelu, po kilku razach uznajemy za zakończone. */
const markMissing = db.transaction((source, modelIds, at, limit) => {
  db.prepare(`UPDATE listings SET misses = misses + 1, active = CASE WHEN misses + 1 >= ? THEN 0 ELSE 1 END
    WHERE source = ? AND active = 1 AND last_seen < ?
      AND car_id IN (SELECT id FROM cars WHERE model_id IN (${modelIds.map(() => '?')}))`).run(limit, source, at, ...modelIds);
});
const syncActive = () => db.prepare(`UPDATE cars SET active = EXISTS(SELECT 1 FROM listings l WHERE l.car_id = cars.id AND l.active = 1)`).run();

/** Przelicza położenie, wersję, flagi z reguł, punkty i tier wszystkich aktywnych aut. */
export function rescoreAll(cfg = loadConfig()) {
  const models = new Map(loadModels({ all: true }).map((m) => [m.id, m]));
  const costs = loadCosts();
  const cars = db.prepare('SELECT * FROM cars WHERE active = 1').all().filter((c) => models.has(c.model_id));
  const since = new Date(Date.now() - 60 * 864e5).toISOString();
  const maxPrice = db.prepare('SELECT MAX(price) AS p FROM price_history WHERE car_id = ? AND at >= ?');
  const variants = new Map();
  for (const c of cars) {
    const v = pickVariant(c, models.get(c.model_id));
    variants.set(c.id, v);
    c.variant = v.name;
  }
  const byModel = Map.groupBy(cars, (c) => c.model_id);
  const save = db.prepare(`UPDATE cars SET variant = @variant, variant_uncertain = @uncertain, distance_km = @distance_km,
    flags = @flags, summary = @summary, analyzed_by = @analyzed_by, score = @score, tier = @tier, breakdown = @breakdown, over_budget = @over,
    start_cost = @start, total_cost = @total, costs = @costs WHERE id = @id`);
  db.transaction(() => {
    for (const c of cars) {
      const p = locate(c, knownCity);
      c.distance_km = distanceKm(p.lat, p.lon, cfg.distance.roadFactor);
      if (!c.analyzed_by || c.analyzed_by === 'reguły') {
        const { summary, ...flags } = analyzeText(c, cfg);
        Object.assign(c, { flags, summary, analyzed_by: 'reguły' });
      } else c.flags = JSON.parse(c.flags);
      const variant = variants.get(c.id);
      const r = scoreCar({ car: c, variant, peers: byModel.get(c.model_id), maxRecentPrice: maxPrice.get(c.id, since).p ?? c.price, cfg, budget: env.budget });
      const start = startCosts({ car: c, make: models.get(c.model_id).otomoto.split('/')[0], costs });
      save.run({
        start: start.start, total: start.total, costs: JSON.stringify(start),
        id: c.id, variant: variant.name, uncertain: bit(variant.uncertain), distance_km: c.distance_km, flags: JSON.stringify(c.flags),
        summary: c.summary, analyzed_by: c.analyzed_by, score: r.score, tier: r.tier, over: bit(r.overBudget),
        breakdown: JSON.stringify({ ...r.breakdown, note: variant.note, approxDistance: p.approx }),
      });
    }
  })();
  return cars.length;
}

async function collect(cfg, stats, warnings) {
  const models = loadModels();
  const ctx = { budgetMax: env.budgetMax, scraping: cfg.scraping };
  // Accord VII i VIII mają wspólny adres; klasyfikacja wybiera właściwy model.
  const siblings = (m) => models.filter((x) => x.otomoto === m.otomoto);

  for (const source of sourcesOf(cfg)) {
    const s = (stats[source.id] = { found: 0, kept: 0, new: 0, errors: 0 });
    let failures = 0;
    for (const model of models) {
      progress.step = `${source.id.toUpperCase()}: ${model.name}`;
      const at = now();
      let complete = true;
      try {
        for await (const page of source.search(model, ctx)) {
          if (page.truncated) { complete = false; warnings.push(`${source.id}, ${model.name}: za dużo stron, część ofert pominięta.`); }
          if (page.fallback) s.fallback = true;
          for (const o of page.offers) {
            s.found++;
            const target = classify(o, siblings(model));
            if (!target || !o.price || o.price < 1500 || o.price > env.budgetMax || o.currency !== 'PLN') continue;
            s.kept++;
            if (saveOffer(o, target, at).isNew) s.new++;
          }
        }
        failures = 0;
        if (complete) {
          // Rodzeństwo znika dopiero po własnym skanie, inaczej Accord VIII "znikałby" po skanie VII.
          markMissing(source.id, [model.id], at, cfg.scraping.missesBeforeInactive);
        }
      } catch (e) {
        s.errors++;
        console.error(`[${source.id}] ${model.name}: ${e.message}`);
        warnings.push(`${source.id}, ${model.name}: ${e.message}`);
        if (e instanceof BlockedError || ++failures >= 3) {
          warnings.push(`${source.id}: przerywam ten portal do następnego skanu.`);
          s.stopped = true;
          break;
        }
      }
    }
    if (s.fallback) warnings.push(`${source.id}: działa odczyt zapasowy z HTML, układ strony się zmienił.`);
    if (!s.stopped && !s.errors && s.found === 0) warnings.push(`${source.id}: zero ofert. Sprawdź scraper (npm run probe).`);
  }
}

/** Dociąga opisy ofert z OTOMOTO i Autoplaca, najlepsze najpierw (limit liczony osobno dla portalu). Reszta poczeka na kolejny dzień. */
async function fetchDetails(source, cfg, stats, warnings) {
  if (!stats[source.id] || stats[source.id].stopped) return;
  const queue = db.prepare(`SELECT c.id, l.id AS listing_id, l.url FROM cars c JOIN listings l ON l.car_id = c.id AND l.source = ? AND l.active = 1
    WHERE c.active = 1 AND c.detailed = 0 AND c.hidden = 0 GROUP BY c.id ORDER BY c.score DESC LIMIT ?`).all(source.id, cfg.scraping.maxDetailsPerRun);
  stats[source.id].details = 0;
  let failures = 0;
  for (const [i, q] of queue.entries()) {
    progress.step = `Opisy z ${source.id.toUpperCase()}: ${i + 1} z ${queue.length}`;
    try {
      const d = await source.details(q.url, { scraping: cfg.scraping });
      const c = getCar.get(q.id);
      const lat = d.lat ?? c.lat, lon = d.lon ?? c.lon;
      if (c.city && Number.isFinite(d.lat)) learnCity.run(cityKey(c.city, c.region), d.lat, d.lon);
      db.prepare(`UPDATE cars SET detailed = 1, description = ?, body = COALESCE(?, body), color = COALESCE(?, color), vin = COALESCE(vin, ?), has_vin = ?, damaged = MAX(damaged, ?),
        lat = ?, lon = ?, seller_type = COALESCE(?, seller_type), photos = ?, image = COALESCE(image, ?) WHERE id = ?`)
        .run([d.description, d.facts].filter(Boolean).join('\n\n'), d.body, d.color, d.vin ?? null, bit(d.hasVin), bit(d.damaged), lat, lon,
          d.sellerType, JSON.stringify(d.photos), d.photos[0] ? otomoto.sized(d.photos[0], '640x480') : null, q.id);
      if (d.crossKey) db.prepare('UPDATE listings SET cross_key = ? WHERE id = ?').run(d.crossKey, q.listing_id);
      stats[source.id].details++;
      failures = 0;
    } catch (e) {
      console.error(`[${source.id}] ${q.url}: ${e.message}`);
      if (e instanceof BlockedError || ++failures >= 5) {
        warnings.push(`${source.id}, opisy: ${e.message}. Reszta przy następnym skanie.`);
        break;
      }
    }
  }
}

const analysisKey = (c) => crypto.createHash('sha1').update(`${c.title}|${c.description}`).digest('hex').slice(0, 16);

async function runAi(cfg, stats, warnings) {
  const providers = aiProviders();
  stats.ai = { analyzed: 0, failed: 0, input: 0, output: 0, byModel: {} };
  if (!providers.length) return;
  const models = new Map(loadModels().map((m) => [m.id, m]));
  const costs = loadCosts();
  // Dobre auta ocenione przed dodaniem kosztów analizujemy jeszcze raz, żeby poznać naprawy z ogłoszenia
  const noRepairs = (c) => c.score >= cfg.tiers.A && !c.flags.includes('"repairs"');
  const queue = db.prepare(`SELECT * FROM cars WHERE active = 1 AND hidden = 0 AND detailed = 1 AND ai_failures < 3 ORDER BY score DESC`).all()
    .filter((c) => models.has(c.model_id) && (c.analyzed_by === 'reguły' || c.analysis_key !== analysisKey(c) || noRepairs(c)))
    .slice(0, cfg.ai.maxPerRun);
  let streak = 0;
  for (let i = 0; i < queue.length; i++) {
    const car = queue[i], provider = providers[0], name = provider.model;
    progress.step = `Analiza AI: ${i + 1} z ${queue.length} (${name})`;
    const model = models.get(car.model_id);
    try {
      const r = await analyzeWithAi(car, pickVariant(car, model), model, cfg, { withPhotos: car.score >= cfg.ai.photosMinScore, provider, repairNames: typicalRepairs(car, costs).map((r) => r[0]) });
      db.prepare('UPDATE cars SET flags = ?, summary = ?, analyzed_by = ?, analysis_key = ?, ai_failures = 0 WHERE id = ?')
        .run(JSON.stringify({ green: r.green, red: r.red, looks: r.looks, done: r.done, repairs: r.repairs }), r.summary, name, analysisKey(car), car.id);
      stats.ai.analyzed++;
      stats.ai.input += r.tokens.input;
      stats.ai.output += r.tokens.output;
      const m = (stats.ai.byModel[name] ??= { analyzed: 0, input: 0, output: 0 });
      m.analyzed++;
      m.input += r.tokens.input;
      m.output += r.tokens.output;
      streak = 0;
    } catch (e) {
      stats.ai.failed++;
      console.error(`[ai] auto ${car.id}: ${e.message}`);
      const giveUp = e instanceof AiConfigError || e.status === 429 || ++streak >= 4;
      if (giveUp && providers.length > 1) {
        // Limit albo zły klucz pierwszego dostawcy: to samo auto i resztę kolejki bierze drugi.
        warnings.push(`${name}: ${e.status === 429 ? 'wyczerpany limit' : e.message.slice(0, 160)}. Dalej: ${providers[1].model}.`);
        providers.shift();
        streak = 0;
        i--;
        continue;
      }
      if (giveUp) {
        warnings.push(`Analiza AI przerwana: ${e.message}`);
        break;
      }
      db.prepare('UPDATE cars SET ai_failures = ai_failures + 1 WHERE id = ?').run(car.id);
    }
  }
}

async function notify(cfg, warnings) {
  const names = new Map(loadModels().map((m) => [m.id, m.name]));
  // Auto trafia do wiadomości, gdy pierwszy raz wejdzie do A lub S (także po spadku ceny).
  const cars = db.prepare(`SELECT *, (SELECT url FROM listings l WHERE l.car_id = cars.id AND l.active = 1 ORDER BY price LIMIT 1) AS url
    FROM cars WHERE active = 1 AND hidden = 0 AND status <> 'odrzucone' AND over_budget = 0
      AND (tier = 'S' AND COALESCE(notified_tier, '') <> 'S' OR tier = 'A' AND notified_tier IS NULL) ORDER BY score DESC`).all()
    .filter((c) => names.has(c.model_id))
    .map((c) => ({ ...c, flags: JSON.parse(c.flags), modelName: names.get(c.model_id) }));
  if (await sendDigest(cars, cfg)) {
    const mark = db.prepare('UPDATE cars SET notified_tier = tier WHERE id = ?');
    db.transaction(() => cars.forEach((c) => mark.run(c.id)))();
  }
  await sendWarning(warnings);
}

function cleanup(cfg) {
  const limit = new Date(Date.now() - cfg.scraping.deleteInactiveAfterDays * 864e5).toISOString();
  // Ukryte i odrzucone zostają na zawsze, żeby nie wróciły jako nowe.
  db.prepare(`DELETE FROM cars WHERE active = 0 AND hidden = 0 AND status = 'nowe' AND note = '' AND last_seen < ?`).run(limit);
  db.prepare('DELETE FROM runs WHERE id NOT IN (SELECT id FROM runs ORDER BY id DESC LIMIT 200)').run();
  db.pragma('wal_checkpoint(TRUNCATE)');
}

/** Czy skan trwa w tym procesie albo w innym (np. uruchomiony z terminala)? Po 3 h uznajemy go za porzucony. */
export const scanRunning = () => progress.running || Boolean(db.prepare('SELECT 1 FROM runs WHERE finished_at IS NULL AND started_at > ?')
  .get(new Date(Date.now() - 3 * 36e5).toISOString()));

export async function runScan(trigger = 'ręczny') {
  if (scanRunning()) return null;
  Object.assign(progress, { running: true, step: 'Start', startedAt: now() });
  const stats = {}, warnings = [];
  const runId = db.prepare('INSERT INTO runs (trigger, started_at) VALUES (?, ?)').run(trigger, progress.startedAt).lastInsertRowid;
  let ok = true;
  try {
    const cfg = loadConfig();
    await collect(cfg, stats, warnings);
    stats.priceChanges = syncPrices(now());
    syncActive();
    rescoreAll(cfg); // wstępny ranking decyduje, co opisujemy i analizujemy najpierw
    for (const s of sourcesOf(cfg)) if (s.details) await fetchDetails(s, cfg, stats, warnings);
    rescoreAll(cfg);
    await runAi(cfg, stats, warnings);
    progress.step = 'Układanie rankingu';
    stats.ranked = rescoreAll(cfg);
    await notify(cfg, warnings).catch((e) => warnings.push(`Discord: ${e.message}`));
    cleanup(cfg);
    ok = sourcesOf(cfg).some((s) => stats[s.id]?.found > 0);
  } catch (e) {
    ok = false;
    console.error(e);
    warnings.push(`Skan przerwany: ${e.message}`);
    await sendWarning(warnings).catch(() => {});
  } finally {
    db.prepare('UPDATE runs SET finished_at = ?, ok = ?, stats = ?, warnings = ? WHERE id = ?')
      .run(now(), bit(ok), JSON.stringify(stats), JSON.stringify(warnings), runId);
    Object.assign(progress, { running: false, step: '' });
  }
  console.log(`[skan] ${ok ? 'ok' : 'błąd'} ${JSON.stringify(stats)}`);
  return { ok, stats, warnings };
}

