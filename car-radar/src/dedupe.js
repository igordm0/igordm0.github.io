// Czy to ogłoszenie opisuje auto, które już mamy? Kolejno: to samo ID, link krzyżowy OLX<->OTOMOTO, VIN, odcisk palca.
import { db } from './db.js';
import { haversine } from './geo.js';
import { norm } from './text.js';

const q = {
  byId: db.prepare('SELECT car_id FROM listings WHERE source = ? AND source_id = ?'),
  byUrlKey: db.prepare('SELECT car_id FROM listings WHERE source = ? AND url_key = ?'),
  byCross: db.prepare('SELECT car_id FROM listings WHERE cross_key IN (?, ?)'),
  byVin: db.prepare('SELECT id AS car_id FROM cars WHERE vin = ? ORDER BY active DESC, id DESC'),
  similar: db.prepare(`SELECT * FROM cars WHERE model_id = ? AND year = ? AND mileage BETWEEN ? AND ?
                       AND price BETWEEN ? AND ? ORDER BY active DESC, id DESC`),
};

const conflict = (a, b, tolerance = 0) => a !== null && b !== null && a !== undefined && b !== undefined &&
  (typeof a === 'number' ? Math.abs(a - b) > tolerance : a !== b);

export function sameCar(o, c) {
  if (conflict(o.vin, c.vin) || conflict(o.fuel, c.fuel) || conflict(o.gearbox, c.gearbox)) return false;
  if (conflict(o.cc, c.cc, 60) || conflict(o.power, c.power, 6)) return false;
  const cityA = norm(o.city), cityB = norm(c.city);
  if (cityA && cityA === cityB) return true;
  return [o.lat, o.lon, c.lat, c.lon].every(Number.isFinite) && haversine(o.lat, o.lon, c.lat, c.lon) < 20;
}

export function findCar(o, modelId) {
  const byId = q.byId.get(o.source, o.sourceId);
  if (byId) return { carId: byId.car_id, how: 'id' };

  if (o.crossKey) {
    const [source, key] = o.crossKey.split(':');
    const hit = q.byUrlKey.get(source, key) ?? q.byId.get(source, key);
    if (hit) return { carId: hit.car_id, how: 'link' };
  }
  const back = q.byCross.get(`${o.source}:${o.urlKey}`, `${o.source}:${o.sourceId}`);
  if (back) return { carId: back.car_id, how: 'link' };

  if (o.vin) {
    const hit = q.byVin.get(o.vin);
    if (hit) return { carId: hit.car_id, how: 'vin' };
  }
  if (o.mileage) {
    // Ten sam model, rocznik, miejsce, prawie ten sam przebieg i zbliżona cena
    const hit = q.similar
      .all(modelId, o.year, o.mileage - 600, o.mileage + 600, o.price * 0.75, o.price * 1.3)
      .find((c) => sameCar(o, c));
    if (hit) return { carId: hit.id, how: 'podobieństwo' };
  }
  return null;
}
