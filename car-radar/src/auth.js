// Basic Auth. Panel stoi na publicznym porcie, więc bez hasła nie startuje "po cichu".
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { env } from './env.js';

function password() {
  if (env.panelPassword.toLowerCase() === 'off') return null;
  if (env.panelPassword) return env.panelPassword;
  const file = path.join(env.dataDir, 'panel-password.txt');
  if (!fs.existsSync(file)) fs.writeFileSync(file, crypto.randomBytes(9).toString('base64url'), { mode: 0o600 });
  const generated = fs.readFileSync(file, 'utf8').trim();
  console.log(`[panel] PANEL_PASSWORD jest puste. Login: ${env.panelUser}, wygenerowane hasło: ${generated}`);
  return generated;
}

const hash = (s) => crypto.createHash('sha256').update(s).digest();

export function registerAuth(app) {
  const pass = password();
  if (pass === null) return console.warn('[panel] Uwaga: panel działa bez hasła (PANEL_PASSWORD=off).');
  const expected = hash(`${env.panelUser}:${pass}`);
  app.addHook('onRequest', async (req, reply) => {
    if (req.url === '/health') return;
    const got = Buffer.from((req.headers.authorization ?? '').replace(/^Basic /i, ''), 'base64').toString('utf8');
    if (crypto.timingSafeEqual(hash(got), expected)) return;
    return reply.code(401).header('www-authenticate', 'Basic realm="Car Radar", charset="UTF-8"').send('Potrzebne hasło');
  });
}
