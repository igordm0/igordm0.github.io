// Test scraperów bez zapisu do bazy: npm run probe [-- id_modelu]
import { classify, pickVariant } from '../src/classify.js';
import { loadConfig, loadModels } from '../src/config.js';
import { env } from '../src/env.js';
import * as autoplac from '../src/scrapers/autoplac.js';
import * as olx from '../src/scrapers/olx.js';
import * as otomoto from '../src/scrapers/otomoto.js';

const cfg = loadConfig();
const models = loadModels({ all: true });
const model = models.find((m) => m.id === (process.argv[2] ?? 'accord7'));
if (!model) {
  console.error(`Nie ma takiego modelu. Dostępne: ${models.map((m) => m.id).join(', ')}`);
  process.exit(1);
}
const siblings = models.filter((m) => m.otomoto === model.otomoto);
let failed = false;

for (const src of [olx, otomoto, autoplac]) {
  console.log(`\n== ${src.id.toUpperCase()}: ${model.name}`);
  try {
    for await (const page of src.search(model, { budgetMax: env.budgetMax, scraping: cfg.scraping })) {
      console.log(`Portal podaje ${page.total} ofert, na pierwszej stronie ${page.offers.length}${page.fallback ? ' (odczyt zapasowy z HTML!)' : ''}`);
      console.table(page.offers.slice(0, 8).map((o) => {
        const m = classify(o, siblings);
        return { rok: o.year, km: o.mileage, cena: o.price, miasto: o.city, wersja: m ? pickVariant(o, m).name : 'odrzucone filtrem', link: o.crossKey ?? '' };
      }));
      if (!page.offers.length) failed = true;
      if (src.details && page.offers[0]) {
        const d = await src.details(page.offers[0].url, { scraping: cfg.scraping });
        console.log(`Opis: ${d.description.length} znaków, zdjęć: ${d.photos.length}, VIN: ${d.hasVin ? 'jest' : 'brak'}, współrzędne: ${d.lat}, ${d.lon}`);
      }
      break; // jedna strona wystarczy
    }
  } catch (e) {
    failed = true;
    console.error(`BŁĄD: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
