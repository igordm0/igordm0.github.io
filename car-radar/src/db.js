import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { env } from './env.js';

fs.mkdirSync(env.dataDir, { recursive: true });
export const db = new Database(path.join(env.dataDir, 'car-radar.db'));
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');
db.pragma('foreign_keys = ON');
db.pragma('cache_size = -4000'); // 4 MB, serwer jest mały

db.exec(`
-- jedno fizyczne auto (może mieć kilka ogłoszeń)
CREATE TABLE IF NOT EXISTS cars (
  id INTEGER PRIMARY KEY,
  model_id TEXT NOT NULL,
  variant TEXT, variant_uncertain INTEGER DEFAULT 0,
  title TEXT NOT NULL, description TEXT DEFAULT '',
  year INTEGER, mileage INTEGER, cc INTEGER, power INTEGER,
  fuel TEXT, gearbox TEXT, body TEXT, color TEXT, country TEXT,
  vin TEXT, has_vin INTEGER, damaged INTEGER DEFAULT 0,
  city TEXT, region TEXT, lat REAL, lon REAL, distance_km INTEGER,
  seller_type TEXT, image TEXT, photos TEXT DEFAULT '[]',
  price INTEGER NOT NULL, prev_price INTEGER, price_changed_at TEXT,
  first_seen TEXT NOT NULL, last_seen TEXT NOT NULL,
  active INTEGER DEFAULT 1, hidden INTEGER DEFAULT 0,
  status TEXT DEFAULT 'nowe', note TEXT DEFAULT '',
  detailed INTEGER DEFAULT 0,
  flags TEXT DEFAULT '{"green":[],"red":[]}', summary TEXT DEFAULT '',
  analyzed_by TEXT, analysis_key TEXT, ai_failures INTEGER DEFAULT 0,
  score REAL, tier TEXT, breakdown TEXT, over_budget INTEGER DEFAULT 0,
  notified_tier TEXT
);
CREATE INDEX IF NOT EXISTS cars_rank ON cars(active, hidden, tier, score);
CREATE INDEX IF NOT EXISTS cars_match ON cars(model_id, year);
CREATE INDEX IF NOT EXISTS cars_vin ON cars(vin);

-- pojedyncze ogłoszenie na portalu
CREATE TABLE IF NOT EXISTS listings (
  id INTEGER PRIMARY KEY,
  car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  source TEXT NOT NULL, source_id TEXT NOT NULL,
  url TEXT NOT NULL, url_key TEXT, cross_key TEXT,
  price INTEGER NOT NULL, active INTEGER DEFAULT 1, misses INTEGER DEFAULT 0,
  first_seen TEXT NOT NULL, last_seen TEXT NOT NULL,
  UNIQUE(source, source_id)
);
CREATE INDEX IF NOT EXISTS listings_car ON listings(car_id);
CREATE INDEX IF NOT EXISTS listings_url ON listings(source, url_key);
CREATE INDEX IF NOT EXISTS listings_cross ON listings(cross_key);

CREATE TABLE IF NOT EXISTS price_history (
  car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  price INTEGER NOT NULL, at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS price_car ON price_history(car_id, at);

-- miasta poznane z OLX (z współrzędnymi); przydają się ofertom z OTOMOTO, które mają samą nazwę
CREATE TABLE IF NOT EXISTS cities (key TEXT PRIMARY KEY, lat REAL, lon REAL);

CREATE TABLE IF NOT EXISTS runs (
  id INTEGER PRIMARY KEY, trigger TEXT, started_at TEXT, finished_at TEXT,
  ok INTEGER, stats TEXT, warnings TEXT
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
`);

// Kolumny dodane po pierwszym wydaniu
const columns = new Set(db.pragma('table_info(cars)').map((c) => c.name));
for (const [name, type] of [['start_cost', 'INTEGER'], ['total_cost', 'INTEGER'], ['costs', 'TEXT']]) {
  if (!columns.has(name)) db.exec(`ALTER TABLE cars ADD COLUMN ${name} ${type}`);
}

export const now = () => new Date().toISOString();

export const getSetting = (key) => {
  const r = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return r ? JSON.parse(r.value) : null;
};
export const setSetting = (key, value) =>
  value === null
    ? db.prepare('DELETE FROM settings WHERE key = ?').run(key)
    : db.prepare('INSERT INTO settings VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
        .run(key, JSON.stringify(value));
