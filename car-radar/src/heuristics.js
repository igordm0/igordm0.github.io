// Analiza bez AI: proste reguły na tekście. Działa zawsze, także bez klucza API, a AI później ją zastępuje.
import { norm } from './text.js';

const GREEN = [
  ['dlugi_wlasciciel', /(od|przez) (ponad )?([5-9]|1\d) lat|(jeden|pierwszy|1) wlasciciel|od \d+ lat w (jednych rekach|rodzinie)|w rodzinie od/],
  ['salon_polska', /salon(u)? ?(pl\b|polsk)|polski salon|kupion\w+ w polsce jako now/],
  ['serwis_udokumentowany', /faktur\w* (za|na|z|serwis)|(udokumentowan|potwierdzon)\w+ (histori|serwis|przebieg)|ksiazk\w+ serwisow|serwisowan\w+ (w )?aso|historia serwisowa/],
  ['szczery_opis', /\b(wady|minusy|mankamenty|do zrobienia|do wymiany|do poprawy)\b ?[:\-]|(rysy|ryski|otarcia|odprysk\w*|wgniot\w*|ognisk\w* rdzy|rdza)\b.{0,60}(blot|zderzak|drzwi|nadkol|prog|mask|klap|lakier)/],
  ['swieze_naprawy', /(wymienion\w+|po wymianie|nowe|nowy|nowa|zregenerowan\w+)( \w+){0,3} (rozrzad|sprzegl|dwumas|zawieszen|wahacz|hamulc|tarcz|klock|akumulator|amortyzator|pomp|olej|lancuch|wtrysk|chlodnic)/],
  ['lpg_dobrej_firmy', /\b(brc|stag|lpgtech|lpg ?tech|landi ?renzo|prins|kme|zenit|vialle|ac stag|hana|barracuda)\b/],
];
const RED = [
  ['swiezo_sprowadzony', /(swiezo|dopiero|wlasnie|prosto) (sprowadz|z niemiec|z holandii|z belgii|z francji|ze szwajcarii)|sprowadzon\w+ (kilka dni|w tym (tygodniu|miesiacu))|do oplat|przygotowan\w+ do rejestracji|\boplacon\w+ gotow\w+ do rejestracji/],
  ['igla_bez_wkladu', /\bigla\b|igielk|bez wkladu|perelk|stan idealny|jak now[ye]\b/],
  ['poprawki_bez_konkretow', /(drobn|mal|niewielk|kosmetyczn)\w+ popraw(ki|ek)|do (lekkich|malych|drobnych) popraw/],
  ['korozja_konstrukcyjna', /(progi|podluznic\w*|podloga|podwozie|rama)( \w+){0,3} (do (spawania|zrobienia|wymiany)|zgnil|skorodowan|przerdzewia)/],
  ['powypadkowy', /\bpowypadkow|po (powaznym )?(wypadku|dachowaniu)|wystrzelon\w+ poduszk/],
  ['usterka_mechaniczna', /(stuka|puka|bierze olej|pali olej|kopci|przegrzewa|szarpie|wyje|haczy)\b|(silnik|skrzynia|sprzeglo|turbo|dwumasa|rozrzad|uszczelka pod glowica) do (wymiany|remontu|roboty|naprawy)/],
  ['nie_jezdzi', /nie (odpala|jezdzi|pali)\b|uszkodzon\w+ silnik|zatart|na czesci\b|silnik uszkodzon|calosc na czesci/],
  ['problem_z_dokumentami', /brak (dokumentow|dowodu|prawa do rejestracji)|bez (dokumentow|prawa rejestracji)|zastaw|wspolwlasnosc z bankiem/],
];
const DEALER = /faktura (vat|marza)|vat ?marza|zwolnion\w+ z (pcc|oplaty)|w naszej ofercie|nasz(a|ym) (firma|komis)|\bkomis\b|gwarancj\w+ (na )?\d+ mies|\braty\b|leasing|zapraszamy|skup aut|kredytowan/;
const NEGATED = /(nic nie|nie|bez|zadnych?|brak) $/;

function match(re, text) {
  const g = new RegExp(re.source, 'g');
  for (const m of text.matchAll(g)) {
    if (!NEGATED.test(text.slice(Math.max(0, m.index - 9), m.index))) return m;
  }
  return null;
}

export function analyzeText(car, cfg) {
  const original = `${car.title}. ${car.description}`.normalize('NFC').replace(/\s+/g, ' ').trim();
  const text = norm(original);
  // norm() zachowuje długość tekstu, więc cytat bierzemy z oryginału, z polskimi znakami
  const quote = (m) => `„${(text.length === original.length ? original : text).slice(m.index, m.index + m[0].length).trim()}”`;
  const green = [], red = [];
  const add = (list, type, note = '') => list.some((f) => f.type === type) || list.push({ type, note });

  for (const [type, re] of GREEN) { const m = match(re, text); if (m) add(green, type, quote(m)); }
  for (const [type, re] of RED) {
    const m = type === 'igla_bez_wkladu' || type === 'usterka_mechaniczna' || type === 'powypadkowy'
      ? match(re, text) : text.match(re);
    if (m) add(red, type, quote(m));
  }
  if (car.seller_type === 'private') {
    const m = text.match(DEALER);
    if (m) add(red, 'handlarz_udaje_prywatnego', `konto prywatne, a w opisie ${quote(m)}`);
  }
  applyFacts(car, cfg, green, red);

  const base = green.length + red.length
    ? `Wstępna ocena z reguł: ${green.length} na plus, ${red.length} na minus.`
    : 'Opis nie mówi nic konkretnego o stanie auta.';
  return { green, red, summary: `${base} Pełna analiza AI jeszcze nie powstała.` };
}

/** Flagi z twardych danych. Dokładamy je także do wyniku AI, żeby nie zależały od jego humoru. */
export function applyFacts(car, cfg, green, red) {
  const set = (list, other, type, note) => {
    const i = other.findIndex((f) => f.type === type);
    if (i >= 0) other.splice(i, 1);
    if (!list.some((f) => f.type === type)) list.push({ type, note });
  };
  if (car.has_vin === 1) {
    const i = red.findIndex((f) => f.type === 'brak_vin');
    if (i >= 0) red.splice(i, 1);
    set(green, [], 'vin_podany', car.vin ? '' : 'zaznaczony w ogłoszeniu');
  } else if (car.has_vin === 0) {
    const i = green.findIndex((f) => f.type === 'vin_podany');
    if (i >= 0) green.splice(i, 1);
    set(red, [], 'brak_vin', 'poproś o numer przed wyjazdem');
  }
  const age = new Date().getFullYear() - car.year;
  if (car.mileage && age >= 8 && car.mileage / age < cfg.suspiciousMileagePerYear) {
    set(red, [], 'podejrzany_przebieg', `${Math.round(car.mileage / age / 100) / 10} tys. km rocznie, sprawdź w CEPiK`);
  }
  if (car.damaged) set(red, [], 'nie_jezdzi', 'oznaczony na portalu jako uszkodzony');
}
