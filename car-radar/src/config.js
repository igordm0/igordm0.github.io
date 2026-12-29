// Konfiguracja z plików JSON. Pliki są czytane przy każdym skanie, więc edycja działa bez przebudowy obrazu.
import fs from 'node:fs';
import path from 'node:path';
import { env } from './env.js';
import { getSetting } from './db.js';

const read = (f) => JSON.parse(fs.readFileSync(path.join(env.configDir, f), 'utf8'));

export const CRITERIA = ['price', 'distance', 'costs', 'reliability', 'looks'];

export function loadConfig() {
  const cfg = read('config.json');
  const override = getSetting('weights'); // wagi zmienione suwakami w panelu
  cfg.defaultWeights = { ...cfg.weights };
  if (override) cfg.weights = { ...cfg.weights, ...override };
  return cfg;
}

export const loadCosts = () => read('costs.json');

export function loadModels({ all = false } = {}) {
  const models = read('models.json');
  return all ? models : models.filter((m) => m.enabled !== false);
}
