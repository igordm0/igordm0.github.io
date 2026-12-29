// Panel na zmyślonych danych, bez łączenia się z portalami: npm run demo, potem DATA_DIR=./data-demo npm start
import path from 'node:path';
process.env.DATA_DIR = path.resolve('data-demo');
const { db } = await import('../src/db.js');
const { loadModels } = await import('../src/config.js');
const { rescoreAll, saveOffer, syncPrices } = await import('../src/pipeline.js');

db.exec('DELETE FROM cars; DELETE FROM listings; DELETE FROM price_history; DELETE FROM runs');
const models = new Map(loadModels().map((m) => [m.id, m]));
const good = 'Mam auto od 6 lat. Faktury na wszystko: wymieniony rozrząd, sprzęgło i hamulce. Wady: rysy na zderzaku, odprysk na masce. Bez pośpiechu.';
const plain = 'Sprzedam samochód, więcej informacji przez telefon.';
const dealer = 'Igła, bez wkładu, świeżo sprowadzony z Niemiec. Zapraszamy, faktura marża, raty. Do małych poprawek.';
// [model, rok, cc, KM, km, cena, miasto, opis, tytuł, paliwo, skrzynia, VIN, poprzednia cena]
const rows = [
  ['accord7', 2006, 2354, 190, 232000, 14900, 'Siedlce', good, 'Honda Accord 2.4 Type-S, czarny metalik, xenon', 'petrol', 'manual', 1, 17500],
  ['accord7', 2005, 1998, 155, 268000, 13900, 'Lublin', good, 'Honda Accord VII 2.0', 'lpg', 'manual', 1],
  ['accord7', 2004, 1998, 155, 301000, 12500, 'Radom', plain, 'Honda Accord VII', 'petrol', 'manual', 0],
  ['accord7', 2007, 1998, 155, 96000, 19900, 'Poznań', dealer, 'Honda Accord igła', 'petrol', 'manual', 0],
  ['accord7', 2006, 1998, 155, 249000, 15500, 'Warszawa', plain, 'Honda Accord Executive', 'petrol', 'manual', 1],
  ['accord8', 2009, 2354, 201, 214000, 24500, 'Biała Podlaska', good, 'Honda Accord VIII 2.4, felgi 18 cali', 'petrol', 'manual', 1, 26900],
  ['accord8', 2010, 1997, 156, 189000, 27900, 'Białystok', plain, 'Honda Accord VIII 2.0', 'petrol', 'automatic', 1],
  ['accord8', 2008, 1997, 156, 243000, 22900, 'Kielce', plain, 'Honda Accord 2.0 Elegance', 'petrol', 'manual', 0],
  ['accord8', 2011, 1997, 156, 205000, 28900, 'Łódź', dealer, 'Honda Accord Zapraszamy', 'petrol', 'manual', 1],
  ['accord8', 2009, 2354, 201, 262000, 25900, 'Kraków', plain, 'Honda Accord 2.4', 'petrol', 'manual', 1],
  ['e90', 2006, 2996, 258, 248000, 27500, 'Mińsk Mazowiecki', good, 'BMW 330i E90 M-pakiet, xenon, sportowe fotele', 'petrol', 'manual', 1, 29900],
  ['e90', 2006, 2497, 218, 261000, 22900, 'Lublin', plain, 'BMW 325i', 'petrol', 'manual', 1],
  ['e90', 2008, 1995, 143, 219000, 18900, 'Warszawa', dealer, 'BMW 318i stan idealny', 'petrol', 'manual', 0],
  ['e90', 2009, 2996, 218, 201000, 28700, 'Gdańsk', plain, 'BMW 325i coupe', 'petrol', 'automatic', 1],
  ['e90', 2007, 1995, 150, 274000, 14900, 'Łomża', plain, 'BMW 320i', 'lpg', 'manual', 1],
  ['e60', 2005, 2979, 231, 289000, 24900, 'Zamość', good, 'BMW 530i E60, czarny lakier', 'lpg', 'automatic', 1],
  ['e60', 2006, 2497, 218, 305000, 21900, 'Radom', plain, 'BMW 525i', 'petrol', 'automatic', 0],
  ['is250', 2007, 2500, 208, 221000, 29900, 'Warszawa', good, 'Lexus IS250', 'petrol', 'automatic', 1],
  ['a159', 2008, 1910, 150, 254000, 14900, 'Puławy', good, 'Alfa Romeo 159 Ti 1.9 JTDm', 'diesel', 'manual', 1],
  ['a159', 2007, 2198, 185, 198000, 15900, 'Wrocław', plain, 'Alfa Romeo 159 2.2 JTS', 'petrol', 'manual', 1],
  ['a4', 2006, 1781, 163, 266000, 17900, 'Siedlce', good, 'Audi A4 B7 1.8T S-line', 'petrol', 'manual', 1],
  ['a4', 2010, 1984, 211, 231000, 29500, 'Katowice', dealer, 'Audi A4 B8 2.0 TFSI', 'petrol', 'automatic', 0],
  ['s60', 2011, 1984, 163, 243000, 27900, 'Lublin', plain, 'Volvo S60 D3 R-Design', 'diesel', 'manual', 1],
];
const hue = { accord7: 210, accord8: 200, e90: 225, e60: 240, is250: 190, a159: 350, a4: 215, s60: 180 };
const art = (id, i) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="hsl(${hue[id]} 14% ${20 + (i % 4) * 3}%)"/><rect y="290" width="640" height="110" fill="hsl(${hue[id]} 10% 14%)"/><path d="M70 285q4-50 60-58l92-10q58-54 122-56 82 0 138 58 74 8 88 36l4 30z" fill="hsl(${hue[id]} 22% 48%)"/><path d="M246 214q46-36 94-38l4 40zM360 176q58 2 100 42l-94-2z" fill="hsl(${hue[id]} 20% 16%)"/><g fill="#101216"><circle cx="170" cy="288" r="38"/><circle cx="470" cy="288" r="38"/></g><g fill="#7d8793"><circle cx="170" cy="288" r="20"/><circle cx="470" cy="288" r="20"/></g><text x="24" y="376" font-family="sans-serif" font-size="20" fill="#c4ccd4">Dane przykładowe</text></svg>`)}`;
const old = new Date(Date.now() - 6 * 864e5).toISOString(), at = new Date().toISOString();
rows.forEach(([id, year, cc, power, mileage, price, city, description, title, fuel, gearbox, vin, prev], i) => {
  const o = { source: i % 3 ? 'olx' : 'otomoto', sourceId: `demo${i}`, url: `https://www.${i % 3 ? 'olx' : 'otomoto'}.pl/demo-ID${i}.html`, urlKey: `ID${i}`, crossKey: null, title, description, price: prev ?? price, year, mileage, cc, power, fuel, gearbox,
    body: title.includes('coupe') ? 'coupe' : 'sedan', color: null, country: null, vin: null, hasVin: !!vin, damaged: false, city, region: null, lat: null, lon: null, sellerType: 'private', image: art(id, i), photos: [], detailed: true };
  saveOffer(o, models.get(id), i % 5 ? old : at);
  if (prev) saveOffer({ ...o, price }, models.get(id), at);
});
syncPrices(at);
rescoreAll();
// Dwa przykłady wyglądu po analizie AI
const ai = db.prepare(`UPDATE cars SET summary = ?, analyzed_by = 'przykład AI' WHERE title LIKE ?`);
ai.run('Mocny kandydat. Długi staż u jednego właściciela, faktury i uczciwie opisane rysy pasują do Twoich kryteriów. Na miejscu sprawdź progi, zużycie oleju i zimny start.', '%Type-S%');
ai.run('Najciekawsza wersja E90: N52 bez wtrysku bezpośredniego, z fakturami za rozrząd i sprzęgło. Przed wyjazdem zapytaj o pompę wody i wycieki spod obudowy filtra oleju.', '%330i%');
db.prepare(`UPDATE cars SET status = 'do_kontaktu', note = 'Dzwoniłem, właściciel konkretny. Oglądanie w sobotę.' WHERE title LIKE '%VIII 2.4, felgi%'`).run();
console.log(`Gotowe: ${rows.length} przykładowych aut. Uruchom: DATA_DIR=./data-demo npm start`);
