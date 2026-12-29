import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { classify, pickVariant } from '../src/classify.js';
import * as olx from '../src/scrapers/olx.js';
import * as oto from '../src/scrapers/otomoto.js';
import { fixMileage, stripHtml, toInt } from '../src/text.js';
import { olxOffer, olxPage, otoDetails, otoHtmlOnly, otoNode, otoSearch } from './fixtures.js';

const models = JSON.parse(fs.readFileSync('config/models.json'));
const by = (id) => models.find((m) => m.id === id);
const kind = (id, o) => {
  const m = by(id);
  const offer = { title: '', fuel: 'petrol', cc: null, power: null, body: null, ...o };
  const hit = classify(offer, models.filter((x) => x.otomoto === m.otomoto));
  return hit && `${hit.id}: ${pickVariant(offer, hit).name}`;
};

test('OLX: pełna oferta', () => {
  const { offers: [o], nextOffset } = olx.parseSearch(olxPage([olxOffer({ external_url: 'https://www.otomoto.pl/osobowe/oferta/honda-ID6Hvgn6.html' })], 38));
  assert.equal(nextOffset, 38);
  assert.deepEqual([o.price, o.year, o.mileage, o.cc, o.power, o.fuel, o.vin, o.crossKey], [18500, 2006, 232000, 2354, 190, 'petrol', 'JHMCL95600C200001', 'otomoto:ID6Hvgn6']);
  assert.match(o.description, /^Auto w rodzinie od 7 lat\.\nWymieniony/);
  assert.equal(o.image, 'https://ireland.apollo.olxcdn.com/v1/files/abc-PL/image;s=640x480');
});
test('OTOMOTO: wyniki, szczegóły i odczyt zapasowy', () => {
  const r = oto.parseSearch(otoSearch([otoNode()], 45));
  assert.equal(r.total, 45);
  assert.deepEqual([r.offers[0].price, r.offers[0].cc, r.offers[0].urlKey, r.offers[0].sellerType], [27900, 2996, 'ID6IAAA1', 'private']);
  const d = oto.parseDetails(otoDetails());
  assert.equal(d.hasVin, true);
  assert.equal(d.photos[0], 'https://ireland.apollo.olxcdn.com/v1/files/x-OTOMOTOPL/image;s=1000x750');
  const f = oto.parseSearch(otoHtmlOnly);
  assert.equal(f.fallback, true);
  const o = f.offers[0];
  assert.deepEqual([o.price, o.cc, o.power, o.mileage, o.year, o.city, o.region, o.fuel], [27900, 2500, 208, 212000, 2007, 'Stęszew', 'Wielkopolskie', 'petrol']);
  assert.throws(() => oto.parseSearch('<html>nic</html>'), /Brak wyników/);
  assert.throws(() => oto.parseSearch('<html><title>Access Denied</title></html>'), /weryfikacji/);
});
test('adres wyszukiwania OTOMOTO ma format sprawdzony na żywo', () => {
  const u = decodeURIComponent(oto.searchUrl(by('e90'), 33000, 2));
  for (const s of ['/osobowe/bmw/seria-3?', 'search[filter_float_price:to]=33000', 'search[filter_enum_fuel_type][1]=petrol-lpg', 'search[filter_enum_body_type][1]=coupe', '&page=2']) assert.ok(u.includes(s), s);
});
test('klasyfikacja wersji', () => {
  assert.equal(kind('e90', { year: 2006, cc: 2996, power: 258 }), 'e90: 330i 3.0 R6 (N52, 258 KM)');
  assert.equal(kind('e90', { year: 2008, cc: 2996, power: 272 }), 'e90: 330i 3.0 R6 (N53, 272 KM)');
  assert.equal(kind('e90', { year: 2008, cc: 1995, power: 143 }), 'e90: 318i (N43)');
  assert.equal(kind('e90', { year: 2005, cc: 1995, power: 143, title: 'BMW 318i' }), null, 'E46 odpada');
  assert.equal(kind('e90', { year: 2006, cc: 2996, power: 258, title: 'BMW E46 330' }), null);
  assert.equal(kind('e90', { year: 2012, cc: 1997, power: 184 }), null, 'F30 odpada');
  assert.equal(kind('e90', { year: 2008, cc: 2996 }), 'e90: silnik do ustalenia');
  assert.equal(kind('accord7', { year: 2008, cc: 1998, power: 155 }), 'accord7: 2.0 i-VTEC (K20)');
  assert.equal(kind('accord7', { year: 2008, cc: 1997, power: 156 }), 'accord8: 2.0 i-VTEC (R20)');
  assert.equal(kind('accord7', { year: 2008, cc: 2354, power: 201, title: 'Honda Accord VIII' }), 'accord8: 2.4 i-VTEC (K24)');
  assert.equal(kind('accord7', { year: 2006, cc: 2204, fuel: 'diesel' }), null);
  assert.equal(kind('e60', { year: 2005, cc: 2979, power: 231 }), 'e60: 530i 3.0 R6 (M54, 231 KM)');
  assert.equal(kind('a4', { year: 2006, cc: 1781, power: 163 }), 'a4: B7 1.8 T');
  assert.equal(kind('a4', { year: 2010, cc: 1984, power: 211 }), 'a4: B8 2.0 TFSI');
  assert.equal(kind('a159', { year: 2008, cc: 1910, power: 150, fuel: 'diesel' }), 'a159: 1.9 JTDm');
  assert.equal(kind('s60', { year: 2012, cc: 1984, power: 163, fuel: 'diesel' }), 's60: D3 / D4 2.0 (5 cyl.)');
});
test('drobne konwersje', () => {
  assert.equal(toInt('235 486 km'), 235486);
  assert.equal(fixMileage(312, 2002), 312000);
  assert.equal(stripHtml('a<br>b &amp; c &oacute;'), 'a\nb & c ó');
});
