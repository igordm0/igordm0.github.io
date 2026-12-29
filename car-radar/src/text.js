const MAP = { ł: 'l', Ł: 'l' };

/** małe litery, bez polskich znaków, pojedyncze spacje */
export const norm = (s) =>
  String(s ?? '')
    .replace(/[łŁ]/g, (c) => MAP[c])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', oacute: 'ó', Oacute: 'Ó' };

/** opis HTML -> zwykły tekst z zachowanymi akapitami */
export const stripHtml = (s) =>
  String(s ?? '')
    .replace(/<\s*(br|\/p|\/li|\/div|\/h\d)\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => (n <= 0x10ffff ? String.fromCodePoint(+n) : ''))
    .replace(/&(\w+);/g, (m, n) => ENT[n] ?? m)
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/** "235 486 km" -> 235486; brak cyfr -> null */
export const toInt = (v) => {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v) : null;
  const m = String(v).replace(/[\s\u00a0]/g, '').match(/\d+([.,]\d+)?/);
  return m ? Math.round(parseFloat(m[0].replace(',', '.'))) : null;
};

/** Sprzedający czasem wpisuje "312" zamiast 312 tys. km. */
export const fixMileage = (km, year, now = new Date().getFullYear()) => {
  if (!km) return null;
  if (km < 1000 && year && now - year >= 5) return km >= 50 ? km * 1000 : null;
  return km > 1_500_000 ? null : km;
};

/** JSON ze znacznika <script id="...">, bez parsowania całego (dużego) HTML-a */
export function jsonScript(html, id) {
  const tag = html.indexOf(`id="${id}"`);
  if (tag < 0) return null;
  const from = html.indexOf('>', tag) + 1;
  try {
    return JSON.parse(html.slice(from, html.indexOf('</script>', from)));
  } catch {
    return null;
  }
}

export const isVin = (v) => /^[A-HJ-NPR-Z0-9]{17}$/i.test(String(v ?? '').trim());
