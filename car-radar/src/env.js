// Jedno miejsce, w którym czytamy zmienne środowiskowe.
import fs from 'node:fs';
import path from 'node:path';

const envFile = path.resolve('.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile); // uruchomienie bez Dockera

const str = (k, d = '') => (process.env[k] ?? '').trim() || d;
const num = (k, d) => {
  const n = Number(str(k));
  return str(k) !== '' && Number.isFinite(n) ? n : d;
};

export const env = {
  port: num('PORT', 3000),
  host: str('HOST', '0.0.0.0'),
  dataDir: path.resolve(str('DATA_DIR', './data')),
  configDir: path.resolve(str('CONFIG_DIR', './config')),

  baseCity: str('BASE_CITY', 'Biała Podlaska'),
  baseLat: num('BASE_LAT', null),
  baseLon: num('BASE_LON', null),
  budget: num('BUDGET', 30000),
  budgetMax: num('BUDGET_MAX', 33000),

  cron: str('CRON', '23 6 * * *'),
  tz: str('TZ', 'Europe/Warsaw'),
  jitterMin: num('CRON_JITTER_MIN', 15),

  aiProvider: str('AI_PROVIDER', 'anthropic').toLowerCase(), // anthropic | gemini | none
  anthropicKey: str('ANTHROPIC_API_KEY'),
  anthropicModel: str('ANTHROPIC_MODEL', 'claude-haiku-5-5'),
  geminiKey: str('GEMINI_API_KEY'),
  geminiModel: str('GEMINI_MODEL', 'gemini-3.1-flash-lite'),
  aiFallback: str('AI_FALLBACK', 'on').toLowerCase() !== 'off', // drugi dostawca, gdy pierwszy odmawia
  aiPhotos: str('AI_PHOTOS', 'on').toLowerCase() !== 'off',

  discordWebhook: str('DISCORD_WEBHOOK_URL'),
  panelUrl: str('PANEL_URL'),

  panelUser: str('PANEL_USER', 'igor'),
  panelPassword: str('PANEL_PASSWORD'), // puste = wygeneruj, "off" = bez hasła

  userAgent: str('USER_AGENT', 'Mozilla/5.0 (compatible; CarRadar/1.0; prywatny monitoring ogloszen)'),
};
