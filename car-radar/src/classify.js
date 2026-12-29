// Dopasowanie oferty do modelu i wersji silnikowej z models.json.
import { norm } from './text.js';

const between = (v, [a, b]) => v >= a && v <= b;

function excluded(rule, o, title) {
  const checks = [
    [rule.title, () => new RegExp(rule.title).test(title)],
    [rule.yearMin, () => o.year >= rule.yearMin],
    [rule.yearMax, () => o.year <= rule.yearMax],
    [rule.ccMin, () => o.cc !== null && o.cc >= rule.ccMin],
    [rule.ccMax, () => o.cc !== null && o.cc <= rule.ccMax],
    [rule.powerMin, () => o.power !== null && o.power >= rule.powerMin],
    [rule.powerMax, () => o.power !== null && o.power <= rule.powerMax],
  ].filter(([v]) => v !== undefined);
  return checks.length > 0 && checks.every(([, test]) => test());
}

export function fitsModel(o, m) {
  if (!o.year || !between(o.year, m.years)) return false;
  if (o.fuel && !m.fuels.includes(o.fuel)) return false;
  if (o.cc && m.ccMin && o.cc < m.ccMin) return false;
  if (o.body && !m.bodies.includes(o.body)) return false;
  const title = norm(o.title);
  return !(m.exclude ?? []).some((r) => excluded(r, o, title));
}

/** Wersja silnikowa. Gdy brakuje mocy lub pojemności i pasuje kilka, bierzemy średnią i oznaczamy niepewność. */
export function pickVariant(o, m) {
  const fits = (v, usePower) => {
    const { cc, power, year, fuel } = v.match;
    if (o.cc && cc && !between(o.cc, cc)) return false;
    if (usePower && o.power && power && !between(o.power, power)) return false;
    if (year && !between(o.year, year)) return false;
    return !(o.fuel && fuel && !fuel.includes(o.fuel));
  };
  let hits = m.variants.filter((v) => fits(v, true));
  if (!hits.length) hits = m.variants.filter((v) => fits(v, false)); // moc bywa wpisana błędnie
  const exact = hits.length === 1 && Boolean(o.cc || m.variants.length === 1);
  if (exact) return { ...hits[0], uncertain: false };
  const pool = hits.length ? hits : m.variants;
  const avg = (k) => Math.round(pool.reduce((s, v) => s + v[k], 0) / pool.length);
  return {
    name: pool.length === 1 ? pool[0].name : 'silnik do ustalenia',
    costs: avg('costs'), reliability: avg('reliability'), looks: avg('looks'),
    directInjection: pool.every((v) => v.directInjection),
    note: pool.length === 1 ? pool[0].note : `Z ogłoszenia nie wynika, która to wersja: ${pool.map((v) => v.name).slice(0, 4).join(', ')}. Zapytaj sprzedającego.`,
    uncertain: true,
  };
}

/** `candidates` to modele o tym samym adresie na portalu (np. Accord VII i VIII). */
export const classify = (o, candidates) => candidates.find((m) => fitsModel(o, m)) ?? null;
