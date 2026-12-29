// Autoplac: dane siedzą w JSON-ie <script id="ng-state">. Lista nie ma opisu ani VIN-u, te są na stronie ogłoszenia.
import { fixMileage, isVin, jsonScript, stripHtml, toInt } from '../text.js';
import { BlockedError, getText, ParseError } from './http.js';
import { deepFind } from './otomoto.js';

export const id = 'autoplac';
const PAGE_SIZE = 24;
const FUEL = { GASOLINE: 'petrol', LPG: 'lpg', DIESEL: 'diesel', HYBRID: 'hybrid' };
const FUEL_QUERY = { petrol: 'GASOLINE', lpg: 'LPG', diesel: 'DIESEL' };
const kwToKm = (kw) => (kw ? Math.round(kw * 1.35962) : null);
const gearbox = (t) => (/manual/i.test(t ?? '') ? 'manual' : /automat/i.test(t ?? '') ? 'automatic' : null);

export function searchUrl(model, budgetMax, page = 1) {
  const q = new URLSearchParams({
    priceTo: budgetMax, yearFrom: model.years[0], yearTo: model.years[1],
    ...(model.ccMin ? { engineCapacityFrom: model.ccMin } : {}),
    fuelTypes: model.fuels.map((f) => FUEL_QUERY[f]).join(','),
    bodyTypes: model.bodies.map((b) => b.toUpperCase()).join(','),
    ...(page > 1 ? { p: page } : {}),
  });
  return `https://autoplac.pl/oferty/samochody-osobowe/${model.autoplac ?? model.otomoto}?${q}`;
}

const priceOf = (p) => {
  const v = toInt(p?.primary?.price);
  return v && p.primary.brutto === false ? Math.round(v * 1.23) : v; // ceny netto liczymy z VAT-em
};

function fromItem({ offer: o, photoList }) {
  const loc = o.locationInfo ?? {};
  const photo = photoList?.[0];
  return {
    source: id,
    sourceId: String(o.id),
    url: `https://autoplac.pl${o.webUrl}`,
    urlKey: o.hashedId ?? null,
    crossKey: null,
    title: String(o.title ?? o.displayTitle ?? '').slice(0, 160),
    description: '',
    price: priceOf(o.priceInfo),
    currency: o.priceInfo?.currency ?? 'PLN',
    year: toInt(o.productionYear),
    mileage: fixMileage(toInt(o.mileage), o.productionYear),
    cc: toInt(o.engineCapacity),
    power: kwToKm(o.enginePowerKW),
    fuel: FUEL[o.fuelType] ?? null,
    gearbox: gearbox(o.transmissionTypeText),
    country: o.vehicleOrigin === 'DOMESTIC' ? 'pl' : null,
    body: o.bodyType?.toLowerCase() ?? null,
    color: null, vin: null, hasVin: o.vinAvailable ?? null, damaged: false,
    city: (o.city ?? loc.city)?.replace(/\s+/g, ' ').trim() ?? null,
    region: loc.voivodeshipDisplay ?? null,
    lat: loc.coordinates?.latitude ?? loc.latitude ?? null,
    lon: loc.coordinates?.longitude ?? loc.longitude ?? null,
    sellerType: o.sellerType === 'PRIVATE' ? 'private' : o.sellerType ? 'dealer' : null,
    image: photo?.miniatureUrl ?? photo?.webpMiniatureUrl ?? null,
    photos: [],
    detailed: false,
  };
}

const state = (html) => {
  const json = jsonScript(html, 'ng-state');
  if (json) return json;
  if (/cf-challenge|challenge-platform.{0,200}orchestrate|just a moment|access denied/i.test(html.slice(0, 20000))) throw new BlockedError('Strona weryfikacji zamiast wyników');
  throw new ParseError('Brak danych ng-state');
};

export function parseSearch(html) {
  const json = state(html);
  const res = json['offer-response'] ?? Object.values(json).map((v) => v?.body ?? v).find((v) => Array.isArray(v?.offerList));
  const list = res?.offerList ?? deepFind(json, 'offerList');
  if (!Array.isArray(list)) throw new ParseError('Brak listy ofert');
  return {
    total: res?.offerCount ?? null,
    count: list.length,
    offers: list.filter((x) => x?.offer?.id && x.offer.webUrl && (x.offer.locationCountry ?? 'POLAND') === 'POLAND').map(fromItem),
    fallback: false,
  };
}

export function parseDetails(html) {
  const json = state(html);
  const key = Object.keys(json).find((k) => /\/offer\/(?!form)/.test(k));
  const body = json[key]?.body;
  const o = body?.offer;
  if (!o?.id) throw new ParseError('Brak danych ogłoszenia');
  const names = (g) => (g?.elements ?? []).map((e) => (typeof e === 'string' ? e : e?.displayName ?? e?.name)).filter(Boolean);
  const eq = o.equipmentGroups ?? {};
  const equipment = [...(eq.autoplac?.groups ?? []).flatMap(names), ...names(eq.ie), ...names(eq.manual)];
  const vin = isVin(o.vin) ? o.vin.trim().toUpperCase() : null;
  return {
    description: stripHtml(o.description).replace(/\\([^\w\s])/g, '$1'), // Autoplac zapisuje "2\.4 i\-VTEC"
    facts: equipment.length ? `Wyposażenie: ${equipment.join(', ')}` : '',
    crossKey: null,
    body: o.bodyType?.toLowerCase() ?? null,
    color: o.colorText ?? null,
    vin,
    hasVin: Boolean(vin || o.vinAvailable),
    damaged: o.damaged === true,
    lat: o.locationInfo?.coordinates?.latitude ?? null,
    lon: o.locationInfo?.coordinates?.longitude ?? null,
    sellerType: body.seller?.sellerType === 'PRIVATE' ? 'private' : body.seller?.sellerType ? 'dealer' : null,
    photos: (body.photoList ?? []).map((p) => p.webpMiniatureUrl ?? p.miniatureUrl ?? p.webpUrl).filter(Boolean),
  };
}

export async function* search(model, { budgetMax, scraping }) {
  for (let page = 1; page <= scraping.maxPagesPerModel; page++) {
    const r = parseSearch(await getText(searchUrl(model, budgetMax, page), scraping));
    yield r;
    if (r.count < PAGE_SIZE || (r.total !== null && page * PAGE_SIZE >= r.total)) return;
  }
  yield { offers: [], truncated: true };
}

export const details = async (url, { scraping }) => parseDetails(await getText(url, scraping));
