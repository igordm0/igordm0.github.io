// Miniatury prawdziwych odpowiedzi portali (układ pól z 29.12.2026, dane zmyślone).
export const olxOffer = (x = {}) => ({
  id: 1100000001, url: 'https://www.olx.pl/d/oferta/honda-accord-CID5-ID1cAAA1.html', title: 'Honda Accord VII 2.4 Type-S',
  description: 'Auto w rodzinie od 7 lat.<br />Wymieniony rozrząd i sprzęgło, faktury na wszystko.<br />Wady: rysy na zderzaku.',
  business: false, category: { id: 190 }, external_url: undefined, status: 'active',
  location: { city: { name: 'Siedlce' }, region: { name: 'Mazowieckie' } }, map: { lat: 52.168, lon: 22.29 },
  photos: [{ link: 'https://ireland.apollo.olxcdn.com:443/v1/files/abc-PL/image;s={width}x{height}' }],
  ...x,
  params: Object.entries({
    price: { value: 18500, currency: 'PLN', label: '18 500 zł' }, model: { key: 'accord', label: 'Accord' }, year: { key: '2006' },
    petrol: { key: 'petrol' }, car_body: { key: 'sedan' }, color: { key: 'czarny', label: 'Czarny' }, enginesize: { key: '2354' },
    enginepower: { key: '190' }, milage: { key: '232000' }, transmission: { key: 'manual' }, condition: { key: 'notdamaged' },
    vin: { key: 'JHMCL95600C200001' }, ...x.params,
  }).filter(([, v]) => v).map(([key, value]) => ({ key, value })),
});
export const olxPage = (offers, next) => JSON.stringify({
  data: offers, metadata: { visible_total_count: offers.length }, links: next ? { next: { href: `https://www.olx.pl/api/v1/offers?offset=${next}&limit=40` } } : {},
});

export const otoNode = (x = {}) => ({
  id: '6152000001', title: 'BMW Seria 3 330i', shortDescription: '330i E90 M-pakiet', url: 'https://www.otomoto.pl/osobowe/oferta/bmw-seria-3-ID6IAAA1.html', originAdId: null,
  location: { city: { name: 'Lublin' }, region: { name: 'Lubelskie' } },
  price: { amount: { units: 27900, currencyCode: 'PLN' } }, seller: { __typename: 'PrivateSeller' },
  thumbnail: { x1: 'https://ireland.apollo.olxcdn.com/v1/files/x-OTOMOTOPL/image;s=320x240', x2: 'https://ireland.apollo.olxcdn.com/v1/files/x-OTOMOTOPL/image;s=640x480' },
  ...x,
  parameters: Object.entries({ make: 'bmw', model: 'seria-3', fuel_type: 'petrol', gearbox: 'manual', mileage: '241000', engine_capacity: '2996', engine_power: '258', year: '2006', ...x.parameters })
    .map(([key, value]) => ({ key, value })),
});
const page = (pageProps) => `<html><head></head><body><script id="__NEXT_DATA__" type="application/json" nonce="x">${JSON.stringify({ props: { pageProps } })}</script></body></html>`;
export const otoSearch = (nodes, total = nodes.length) => page({
  urqlState: { 1: { data: JSON.stringify({ filters: {} }) }, 2: { data: JSON.stringify({ advertSearch: { totalCount: total, edges: nodes.map((node) => ({ node })) } }) } },
});
export const otoDetails = (x = {}) => page({ advert: {
  id: '6152000001', description: '<p>Sprzedaję 330i, mam auto 5 lat.</p><p>Do wymiany tuleje wahaczy.</p>', originAdId: null,
  details: [{ key: 'generation', label: 'Generacja', value: 'E90/E91/E92/E93 (2005-2012)' }], equipment: [{ values: [{ label: 'Lampy bi-ksenonowe' }] }],
  parametersDict: { has_vin: { values: [{ value: '1' }] }, body_type: { values: [{ value: 'sedan' }] }, color: { values: [{ value: 'black' }] } },
  images: { photos: [{ url: 'https://ireland.apollo.olxcdn.com/v1/files/x-OTOMOTOPL/image' }] },
  seller: { type: 'PRIVATE', location: { map: { latitude: 51.25, longitude: 22.57 } } }, ...x,
} });
export const otoHtmlOnly = `<main><article data-id="6152000009"><img src="https://ireland.apollo.olxcdn.com/v1/files/y/image;s=320x240">
<h2><style>.a{width:320px}</style><a href="https://www.otomoto.pl/osobowe/oferta/lexus-is-ID6IBBB1.html">Lexus IS 250</a></h2><p>2500 cm3 · 208 KM · Zadbany</p>
<dl><dd data-parameter="mileage">212 000 km</dd><dd data-parameter="fuel_type">Benzyna</dd><dd data-parameter="gearbox">Automatyczna</dd><dd data-parameter="year">2007</dd></dl>
<ul><li><p>Stęszew (Wielkopolskie)</p></li></ul><h3>27 900</h3><p>PLN</p></article></main>`;

export const autoplacItem = (x = {}) => ({
  offer: { id: 501, title: 'Honda Accord VII 2.4', hashedId: 'vii-2-4', webUrl: '/oferta/honda/accord/vii-2-4', bodyType: 'SEDAN', fuelType: 'GASOLINE', engineCapacity: 2400, enginePowerKW: 140,
    mileage: 232000, productionYear: 2006, city: 'Siedlce', locationCountry: 'POLAND', sellerType: 'PRIVATE', transmissionTypeText: 'Manualna', vehicleOrigin: 'DOMESTIC', vinAvailable: true,
    locationInfo: { voivodeshipDisplay: 'Mazowieckie', coordinates: { latitude: 52.168, longitude: 22.29 } }, priceInfo: { currency: 'PLN', primary: { brutto: true, price: 18200 } }, ...x },
  photoList: [{ miniatureUrl: 'https://euw2-cdn.autoplac.pl/v1/p/a?m=true&f=500:webp' }],
});
const ng = (o) => `<html><body><script id="ng-state" type="application/json">${JSON.stringify(o)}</script></body></html>`;
export const autoplacSearch = (list) => ng({ 'offer-response': { offerCount: list.length, offerList: list } });
export const autoplacDetails = () => ng({
  'https://api.autoplac.pl/offer/form?vehicleType=PASSENGER': { body: {} },
  'https://api.autoplac.pl/offer/vii-2-4': { body: {
    offer: { id: 502, description: 'Sprzedam, silnik 2\\.4 i\\-VTEC\\.', vin: 'JHMCM27704C200111', vinAvailable: true, damaged: false, bodyType: 'SEDAN', colorText: 'Granatowy', equipmentGroups: { autoplac: { groups: [{ elements: [{ displayName: 'Tempomat' }] }] } } },
    photoList: [{ webpMiniatureUrl: 'https://euw2-cdn.autoplac.pl/v1/p/a?m=true&f=500:webp' }], seller: { sellerType: 'PRIVATE' } } },
});
