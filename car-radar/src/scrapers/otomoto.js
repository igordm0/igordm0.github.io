// OTOMOTO: dane czytamy z JSON-a __NEXT_DATA__, a gdy go zabraknie, z kafelków HTML.
import * as cheerio from 'cheerio';
import { fixMileage, stripHtml, toInt } from '../text.js';
import { BlockedError, getText, ParseError } from './http.js';

export const id = 'otomoto';
const PAGE_SIZE = 32;
const FUEL = { petrol: 'petrol', 'petrol-lpg': 'lpg', diesel: 'diesel', hybrid: 'hybrid' };
const FUEL_QUERY = { petrol: 'petrol', lpg: 'petrol-lpg', diesel: 'diesel' };

/** ID z końcówki adresu, np. ...-ID6Hvgn6.html -> ID6Hvgn6 (tym samym kluczem linkuje OLX) */
export const urlKey = (url) => url?.match(/(ID\w+)\.html/)?.[1] ?? null;

export function searchUrl(model, budgetMax, page = 1) {
  const q = new URLSearchParams();
  const f = (name, value) => q.append(`search[${name}]`, value);
  f('filter_float_price:to', budgetMax);
  f('filter_float_year:from', model.years[0]);
  f('filter_float_year:to', model.years[1]);
  if (model.ccMin) f('filter_float_engine_capacity:from', model.ccMin);
  model.fuels.forEach((v, i) => f(`filter_enum_fuel_type][${i}`, FUEL_QUERY[v]));
  model.bodies.forEach((v, i) => f(`filter_enum_body_type][${i}`, v));
  f('order', 'created_at_first:desc');
  if (page > 1) q.append('page', page);
  return `https://www.otomoto.pl/osobowe/${model.otomoto}?${q}`;
}

/** Adresy ze strony ogłoszenia nie mają rozmiaru, więc prosimy CDN o konkretny (mniejsze pliki dla AI i panelu). */
export const sized = (url, size) => `${url.replace(/;s=\d+x\d+.*$/, '')};s=${size}`;

function nextData(html) {
  const tag = html.indexOf('id="__NEXT_DATA__"');
  if (tag < 0) return null;
  const from = html.indexOf('>', tag) + 1;
  try {
    return JSON.parse(html.slice(from, html.indexOf('</script>', from)));
  } catch {
    return null;
  }
}

/** Szuka klucza w dowolnym miejscu drzewa, także w JSON-ie zapisanym jako tekst. Dzięki temu przeniesienie danych nie psuje scrapera. */
export function deepFind(node, key, depth = 0) {
  if (depth > 12 || node === null) return undefined;
  if (typeof node === 'string') {
    if (node[0] !== '{' || !node.includes(`"${key}"`)) return undefined;
    try {
      return deepFind(JSON.parse(node), key, depth + 1);
    } catch {
      return undefined;
    }
  }
  if (typeof node !== 'object') return undefined;
  if (!Array.isArray(node) && node[key] && typeof node[key] === 'object') return node[key];
  for (const child of Object.values(node)) {
    const hit = deepFind(child, key, depth + 1);
    if (hit !== undefined) return hit;
  }
  return undefined;
}

function fromNode(n) {
  const p = Object.fromEntries((n.parameters ?? []).map((x) => [x.key, x.value]));
  const price = n.price?.amount;
  const year = toInt(p.year);
  const seller = n.seller?.__typename;
  return {
    source: id,
    sourceId: String(n.id),
    url: n.url,
    urlKey: urlKey(n.url),
    crossKey: n.originAdId ? `olx:${n.originAdId}` : null,
    title: [n.title, n.shortDescription].filter(Boolean).join(' · ').slice(0, 160),
    description: '',
    price: toInt(price?.units ?? price?.value),
    currency: price?.currencyCode ?? 'PLN',
    year,
    mileage: fixMileage(toInt(p.mileage), year),
    cc: toInt(p.engine_capacity),
    power: toInt(p.engine_power),
    fuel: FUEL[p.fuel_type] ?? p.fuel_type ?? null,
    gearbox: p.gearbox ?? null,
    country: p.country_origin ?? null,
    body: null, color: null, vin: null, hasVin: null, damaged: false,
    city: n.location?.city?.name ?? null,
    region: n.location?.region?.name ?? null,
    lat: null, lon: null,
    sellerType: seller === 'ProfessionalSeller' ? 'dealer' : seller === 'PrivateSeller' ? 'private' : null,
    image: n.thumbnail?.x2 ?? n.thumbnail?.x1 ?? null,
    photos: [],
    detailed: false,
  };
}

/** Plan B: kafelki w HTML. Mniej pól, ale ranking dalej działa. */
function fromHtml(html) {
  const $ = cheerio.load(html);
  const out = [];
  $('article[data-id]').each((_, el) => {
    const a = $(el);
    const link = a.find('a[href*="/oferta/"]').first();
    const url = link.attr('href');
    const param = (k) => a.find(`[data-parameter="${k}"]`).first().text();
    const text = a.clone().find('style,script').remove().end().text().replace(/[\s\u00a0]+/g, ' ');
    const price = text.match(/(\d{1,3}(?: \d{3})+|\d{4,6}) ?(?:PLN|zł)/);
    if (!url || !price) return;
    const year = toInt(param('year'));
    const lines = a.find('p').map((_, p) => $(p).text()).get();
    const spec = lines.find((t) => /cm3|KM\b/.test(t)) ?? '';
    const place = lines.find((t) => /^[^·]+ \([^)]+\)$/.test(t.trim()));
    const loc = place?.trim().match(/^(.+) \((.+)\)$/);
    const fuel = param('fuel_type').toLowerCase();
    out.push({
      ...fromNode({ id: a.attr('data-id'), url, title: link.text().trim(), thumbnail: { x2: a.find('img').attr('src') } }),
      price: toInt(price[1]),
      year,
      mileage: fixMileage(toInt(param('mileage')), year),
      cc: toInt(spec.match(/([\d ]{3,6}) ?cm3/)?.[1]),
      power: toInt(spec.match(/(\d{2,3}) ?KM/)?.[1]),
      fuel: fuel.includes('lpg') ? 'lpg' : fuel.includes('benz') ? 'petrol' : fuel.includes('diesel') ? 'diesel' : null,
      city: loc?.[1] ?? null,
      region: loc?.[2] ?? null,
    });
  });
  return out;
}

export function parseSearch(html) {
  const search = deepFind(nextData(html), 'advertSearch');
  if (Array.isArray(search?.edges)) {
    const offers = search.edges.map((e) => e.node).filter((n) => n?.id && n?.url).map(fromNode);
    return { total: search.totalCount ?? offers.length, offers, fallback: false };
  }
  const offers = fromHtml(html);
  if (offers.length) return { total: null, offers, fallback: true };
  if (/captcha|access denied|request blocked/i.test(html.slice(0, 20000))) throw new BlockedError('Strona weryfikacji zamiast wyników');
  throw new ParseError('Brak wyników w __NEXT_DATA__ i w HTML');
}

/** Pełne ogłoszenie: opis, zdjęcia, współrzędne, VIN tak/nie. */
export function parseDetails(html) {
  const ad = nextData(html)?.props?.pageProps?.advert ?? deepFind(nextData(html), 'advert');
  if (!ad?.id) throw new ParseError('Brak danych ogłoszenia');
  const p = (k) => ad.parametersDict?.[k]?.values?.[0]?.value ?? null;
  const loc = ad.seller?.location;
  const equipment = (ad.equipment ?? []).flatMap((g) => (g.values ?? []).map((v) => v.label));
  const facts = (ad.details ?? [])
    .filter((d) => ['version', 'generation'].includes(d.key) && d.value)
    .map((d) => `${d.label}: ${d.value}`);
  return {
    description: stripHtml(ad.description),
    facts: [...facts, equipment.length ? `Wyposażenie: ${equipment.join(', ')}` : ''].filter(Boolean).join('\n'),
    crossKey: ad.originAdId ? `olx:${ad.originAdId}` : null,
    body: p('body_type'),
    color: p('color'),
    hasVin: p('has_vin') === '1',
    damaged: p('damaged') === '1',
    lat: loc?.map?.latitude ?? null,
    lon: loc?.map?.longitude ?? null,
    sellerType: ad.seller?.type === 'PRIVATE' ? 'private' : ad.seller?.type ? 'dealer' : null,
    photos: (ad.images?.photos ?? []).map((x) => x.url).filter(Boolean).map((u) => sized(u, '1000x750')),
  };
}

export async function* search(model, { budgetMax, scraping }) {
  for (let page = 1; page <= scraping.maxPagesPerModel; page++) {
    const r = parseSearch(await getText(searchUrl(model, budgetMax, page), scraping));
    yield r;
    if (r.offers.length < PAGE_SIZE || (r.total !== null && page * PAGE_SIZE >= r.total)) return;
  }
  yield { offers: [], truncated: true };
}

export const details = async (url, { scraping }) => parseDetails(await getText(url, scraping));
