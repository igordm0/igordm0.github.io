import { env } from './env.js';
import { norm } from './text.js';

// Stolice województw (awaryjny punkt, gdy miasta nie znamy) i miasta wschodniej Polski.
const REGIONS = {
  dolnoslaskie: [51.107, 17.038], 'kujawsko-pomorskie': [53.05, 18.3], lubelskie: [51.25, 22.57],
  lubuskie: [52.1, 15.3], lodzkie: [51.76, 19.46], malopolskie: [50.06, 19.94], mazowieckie: [52.23, 21.01],
  opolskie: [50.67, 17.92], podkarpackie: [50.04, 22.0], podlaskie: [53.13, 23.16], pomorskie: [54.35, 18.65],
  slaskie: [50.26, 19.02], swietokrzyskie: [50.87, 20.63], 'warminsko-mazurskie': [53.78, 20.48],
  wielkopolskie: [52.41, 16.93], zachodniopomorskie: [53.43, 14.55],
};
const CITIES = {
  'biala podlaska': [52.0325, 23.1165], 'miedzyrzec podlaski': [51.985, 22.782], 'radzyn podlaski': [51.783, 22.617],
  terespol: [52.075, 23.616], lukow: [51.927, 22.383], parczew: [51.64, 22.9], wlodawa: [51.55, 23.55],
  siedlce: [52.168, 22.29], lublin: [51.246, 22.568], chelm: [51.143, 23.472], zamosc: [50.723, 23.252],
  pulawy: [51.416, 21.969], bialystok: [53.132, 23.169], lomza: [53.178, 22.059], suwalki: [54.1, 22.93],
  'bielsk podlaski': [52.765, 23.186], siemiatycze: [52.427, 22.862], 'minsk mazowiecki': [52.179, 21.572],
  'sokolow podlaski': [52.407, 22.253], garwolin: [51.897, 21.615], warszawa: [52.23, 21.011], radom: [51.403, 21.147],
  ostroleka: [53.084, 21.575], plock: [52.547, 19.706], lodz: [51.759, 19.456], krakow: [50.065, 19.945],
  wroclaw: [51.108, 17.039], poznan: [52.406, 16.925], gdansk: [54.352, 18.647], gdynia: [54.519, 18.53],
  szczecin: [53.429, 14.553], katowice: [50.265, 19.024], rzeszow: [50.041, 21.999], kielce: [50.866, 20.629],
  bydgoszcz: [53.123, 18.008], torun: [53.014, 18.598], olsztyn: [53.778, 20.48], opole: [50.675, 17.921],
};

const rad = (d) => (d * Math.PI) / 180;
export function haversine(aLat, aLon, bLat, bLon) {
  const h =
    Math.sin(rad(bLat - aLat) / 2) ** 2 +
    Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLon - aLon) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export function basePoint() {
  if (env.baseLat !== null && env.baseLon !== null) return [env.baseLat, env.baseLon];
  const p = CITIES[norm(env.baseCity)];
  if (!p) throw new Error(`Nie znam współrzędnych miasta "${env.baseCity}". Ustaw BASE_LAT i BASE_LON w .env.`);
  return p;
}

export const cityKey = (city, region) => `${norm(city)}|${norm(region)}`;

/** Zwraca {lat, lon, approx}. `known` to funkcja szukająca miasta w bazie. */
export function locate({ lat, lon, city, region }, known = () => null) {
  if (Number.isFinite(lat) && Number.isFinite(lon)) return { lat, lon, approx: false };
  const hit = known(cityKey(city, region)) ?? CITIES[norm(city)];
  if (hit) return { lat: hit[0], lon: hit[1], approx: false };
  const r = REGIONS[norm(region)];
  return r ? { lat: r[0], lon: r[1], approx: true } : { lat: null, lon: null, approx: true };
}

export const distanceKm = (lat, lon, roadFactor) => {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const [bLat, bLon] = basePoint();
  return Math.round(haversine(bLat, bLon, lat, lon) * roadFactor);
};
