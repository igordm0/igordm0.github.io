// OLX: publiczne API ofert (/api/v1/offers/, wprost dozwolone w robots.txt). Zwraca od razu pełny opis i współrzędne.
import { fixMileage, isVin, stripHtml, toInt } from '../text.js';
import { getText, ParseError } from './http.js';
import { urlKey as otomotoKey } from './otomoto.js';

export const id = 'olx';
const PAGE_SIZE = 40;
const GEARBOX = { manual: 'manual', automatic: 'automatic' };

export function searchUrl(model, budgetMax, offset = 0) {
  const q = new URLSearchParams({
    offset, limit: PAGE_SIZE, category_id: model.olx.category, sort_by: 'created_at:desc',
    'filter_float_price:to': budgetMax,
    'filter_float_year:from': model.years[0],
    'filter_float_year:to': model.years[1],
  });
  if (model.ccMin) q.append('filter_float_enginesize:from', model.ccMin);
  model.olx.models.forEach((v, i) => q.append(`filter_enum_model[${i}]`, v));
  model.fuels.forEach((v, i) => q.append(`filter_enum_petrol[${i}]`, v));
  model.bodies.forEach((v, i) => q.append(`filter_enum_car_body[${i}]`, v));
  return `https://www.olx.pl/api/v1/offers/?${q}`;
}

function fromOffer(o) {
  const params = Object.fromEntries((o.params ?? []).map((p) => [p.key, p.value]));
  const p = (k) => params[k]?.key ?? null;
  const year = toInt(p('year'));
  const photos = (o.photos ?? []).filter((x) => x.link)
    .map((x) => x.link.replace(':443', '').replace('{width}x{height}', '1000x750'));
  const cross = o.external_url?.includes('otomoto.pl') ? otomotoKey(o.external_url) : null;
  return {
    source: id,
    sourceId: String(o.id),
    url: o.url,
    urlKey: otomotoKey(o.url),
    crossKey: cross ? `otomoto:${cross}` : null,
    title: String(o.title ?? '').slice(0, 160),
    description: stripHtml(o.description),
    price: toInt(params.price?.value),
    currency: params.price?.currency ?? 'PLN',
    year,
    mileage: fixMileage(toInt(p('milage')), year),
    cc: toInt(p('enginesize')),
    power: toInt(p('enginepower')),
    fuel: p('petrol'),
    gearbox: GEARBOX[p('transmission')] ?? p('transmission'),
    country: p('country_origin'),
    body: p('car_body'),
    color: params.color?.label ?? null,
    vin: isVin(p('vin')) ? p('vin').trim().toUpperCase() : null,
    hasVin: isVin(p('vin')),
    damaged: p('condition') === 'damaged',
    city: o.location?.city?.name ?? null,
    region: o.location?.region?.name ?? null,
    lat: o.map?.lat ?? null,
    lon: o.map?.lon ?? null,
    sellerType: o.business ? 'dealer' : 'private',
    image: photos[0]?.replace('1000x750', '640x480') ?? null,
    photos,
    detailed: true,
  };
}

export function parseSearch(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ParseError('OLX nie zwrócił JSON-a');
  }
  if (!Array.isArray(json.data)) throw new ParseError('Brak pola "data" w odpowiedzi OLX');
  return {
    total: json.metadata?.visible_total_count ?? json.metadata?.total_elements ?? null,
    offers: json.data.filter((o) => o?.id && o?.url).map(fromOffer),
    nextOffset: toInt(json.links?.next?.href?.match(/[?&]offset=(\d+)/)?.[1]),
    fallback: false,
  };
}

export async function* search(model, { budgetMax, scraping }) {
  const seen = new Set();
  let offset = 0;
  for (let page = 0; page < scraping.maxPagesPerModel; page++) {
    const r = parseSearch(await getText(searchUrl(model, budgetMax, offset), scraping, { accept: 'application/json' }));
    const fresh = r.offers.filter((o) => !seen.has(o.sourceId)); // promowane powtarzają się na każdej stronie
    fresh.forEach((o) => seen.add(o.sourceId));
    yield { ...r, offers: fresh };
    if (!fresh.length || r.nextOffset === null || r.nextOffset <= offset) return;
    offset = r.nextOffset; // API samo podaje, skąd czytać dalej (promowane przesuwają licznik)
  }
  yield { offers: [], truncated: true };
}
