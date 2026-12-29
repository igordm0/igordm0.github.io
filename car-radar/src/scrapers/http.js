// Spokojny klient HTTP: jedno zapytanie naraz, losowe przerwy, a przy odmowie portalu kończymy, zamiast naciskać.
import { env } from '../env.js';

/** Portal powiedział "nie" (403, 429, captcha). Do końca skanu go nie ruszamy. */
export class BlockedError extends Error {}
/** Odpowiedź przyszła, ale nie wygląda tak, jak się spodziewamy (zmiana strony). */
export class ParseError extends Error {}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastRequest = 0;

async function politePause({ minDelayMs, maxDelayMs }) {
  const wait = minDelayMs + Math.random() * (maxDelayMs - minDelayMs) - (Date.now() - lastRequest);
  if (wait > 0) await sleep(wait);
  lastRequest = Date.now();
}

export async function getText(url, scraping, { accept = 'text/html,application/xhtml+xml' } = {}) {
  let error;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await sleep(attempt * 8000);
    await politePause(scraping);
    let res;
    try {
      res = await fetch(url, {
        headers: { 'user-agent': env.userAgent, accept, 'accept-language': 'pl-PL,pl;q=0.9' },
        signal: AbortSignal.timeout(scraping.timeoutMs),
      });
      if (res.ok) return await res.text();
    } catch (e) {
      error = new Error(`Błąd sieci: ${e.cause?.code ?? e.message}`);
      continue;
    }
    await res.body?.cancel();
    if (res.status === 403 || res.status === 429) throw new BlockedError(`Portal odmówił (HTTP ${res.status})`);
    error = new Error(`HTTP ${res.status}`);
    if (res.status < 500) break; // 404/410 nie ma sensu powtarzać
  }
  throw error;
}
