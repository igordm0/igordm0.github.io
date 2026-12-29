const $ = (s, r = document) => r.querySelector(s);
const TIER_TEXT = {
  S: ['Jechać i oglądać', 'perełka pod Twoje kryteria'], A: ['Bardzo mocny kandydat', ''],
  B: ['Warte obserwowania', 'na przykład jak spadnie cena'], C: ['Raczej odpuścić', 'słaby stosunek jakości do ceny'],
};
const CRIT = { price: 'Cena', distance: 'Odległość', costs: 'Tani serwis', reliability: 'Niezawodność', looks: 'Wygląd' };
const STATUS = { nowe: 'Nowe', obserwowane: 'Obserwowane', do_kontaktu: 'Do kontaktu', odrzucone: 'Odrzucone' };
const FUEL = { petrol: 'benzyna', lpg: 'benzyna + LPG', diesel: 'diesel', hybrid: 'hybryda' };
const GEAR = { manual: 'manual', automatic: 'automat' };
const PORTAL = { olx: 'OLX', otomoto: 'OTOMOTO', autoplac: 'Autoplac' };
const PAGE = 12;
let state, wasRunning = false;

// Tekst z ogłoszeń trafia wyłącznie przez textContent, więc cudzy HTML się nie wykona.
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k === 'cls' ? 'class' : k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false && x !== ''));
  return el;
}
const zl = (n) => `${n.toLocaleString('pl-PL')}\u00a0zł`;
const day = (iso) => new Date(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
const when = (iso) => new Date(iso).toLocaleString('pl-PL', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
const barColor = (v) => (v >= 75 ? 'var(--good)' : v >= 50 ? 'var(--accent)' : 'var(--bad)');
const safeUrl = (u) => (/^https:\/\/(www\.)?(olx|otomoto|autoplac)\.pl\//.test(u) ? u : '#');

async function api(url, { method = 'GET', body } = {}) {
  const r = await fetch(url, {
    method, headers: { ...(method !== 'GET' && { 'x-car-radar': '1' }), ...(body && { 'content-type': 'application/json' }) },
    body: body && JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || data.message || `Błąd ${r.status}`);
  return data;
}
let toastTimer;
function toast(text) {
  const t = $('#toast');
  t.textContent = text; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 3500);
}
const guard = (fn) => async (...a) => { try { return await fn(...a); } catch (e) { toast(e.message); } };

// ---------- karta ----------
const priceDelta = (c) => {
  if (!c.prevPrice || c.prevPrice === c.price) return null;
  const d = c.price - c.prevPrice, down = d < 0;
  return h('span', { cls: `delta ${down ? 'down' : 'up'}`, title: `Zmiana ${day(c.priceChangedAt)}` }, `${down ? '↓' : '↑'} ${zl(Math.abs(d))}`);
};
const bars = (c) => h('div', { cls: 'bars' }, Object.entries(CRIT).map(([k, label]) => {
  const v = c.breakdown.scores[k];
  return h('div', { cls: 'bar' }, h('span', {}, label), h('i', { style: `--v:${v};--c:${barColor(v)}` }), h('b', {}, v));
}));
const KIND = { fee: 'Formalności', oc: 'Ubezpieczenie', service: 'Serwis', ad: 'Do zrobienia według ogłoszenia', likely: 'Typowe naprawy tej wersji' };
const startLine = (c, open) => c.costs && h('button', { cls: 'start', type: 'button', onclick: open, title: 'Cena, formalności, OC, serwis i prawdopodobne naprawy' },
  h('span', {}, `Na start ok. +${zl(c.startCost)}`), h('b', {}, `razem ${zl(c.totalCost)}`));
function costTable(c) {
  const range = (i) => (i.min === i.max ? zl(i.max) : `${i.min.toLocaleString('pl-PL')} do ${zl(i.max)}`);
  const row = (a, b, cls) => h('tr', { cls }, h('td', {}, a), h('td', {}, b));
  return h('table', { cls: 'costs' }, h('tbody', {}, row('Razem na start, najpewniej', zl(c.totalCost), 'sum'), row('Gdyby trzeba było zrobić wszystko', zl(c.price + c.costs.worst), 'sum'), row('w tym cena auta', zl(c.price)),
    Object.entries(KIND).flatMap(([kind, title]) => {
      const items = c.costs.items.filter((i) => i.kind === kind).sort((a, b) => (kind === 'likely' ? b.expected - a.expected : 0));
      return items.length ? [h('tr', { cls: 'head' }, h('td', { colspan: 2 }, title)), ...items.map((i) => row(
        [i.label, i.chance && h('small', {}, `szansa ok. ${i.chance}%, do sumy: ${zl(i.expected)}`)], range(i)))] : [];
    })));
}
function flagList(c, max = 99) {
  const all = [...c.flags.red.map((f) => ['r', f, state.flags.red]), ...c.flags.green.map((f) => ['g', f, state.flags.green])];
  if (!all.length) return null;
  // Na karcie obie strony mają być widoczne, więc bierzemy na zmianę
  const r = all.filter((x) => x[0] === 'r'), g = all.filter((x) => x[0] === 'g'), mix = [];
  while (r.length || g.length) mix.push(...g.splice(0, 1), ...r.splice(0, 1));
  const shown = (max < 99 ? mix.slice(0, max) : all).sort((a, b) => a[0].localeCompare(b[0]));
  return h('ul', { cls: 'flags' },
    shown.map(([side, f, dict]) => h('li', { cls: side }, dict[f.type]?.label ?? f.type, max === 99 && f.note ? h('span', {}, `: ${f.note}`) : null)),
    all.length > shown.length ? h('li', { cls: 'rest' }, `i ${all.length - shown.length} więcej`) : null);
}
const facts = (c) => [c.mileage ? `${Math.round(c.mileage / 1000).toLocaleString('pl-PL')} tys. km` : 'przebieg nieznany', c.power && `${c.power} KM`, FUEL[c.fuel] ?? c.fuel, GEAR[c.gearbox] ?? c.gearbox].filter(Boolean).join(', ');
const picture = (src, alt) => h('img', { src, alt, loading: 'lazy', referrerpolicy: 'no-referrer', onerror: (e) => e.target.remove() });

const patch = guard(async (c, body, msg) => {
  await api(`/api/cars/${c.id}`, { method: 'PATCH', body });
  if (msg) toast(msg);
  await loadBoard();
});
const statusSelect = (c) => h('select', { 'aria-label': 'Status', onchange: (e) => patch(c, { status: e.target.value }, `Status: ${STATUS[e.target.value]}`) },
  Object.entries(STATUS).map(([v, t]) => h('option', { value: v, selected: v === c.status }, t)));
const removeButton = (c, after) => h('button', { cls: 'btn danger', type: 'button', title: c.hidden ? 'Przywróć do rankingu' : 'Usuń na stałe, nie wróci przy kolejnym skanie',
  onclick: async () => { await patch(c, { hidden: !c.hidden }, c.hidden ? 'Przywrócone' : 'Usunięte. Znajdziesz je pod filtrem „Usunięte”.'); after?.(); } }, c.hidden ? 'Przywróć' : 'Usuń');

function card(c) {
  const open = () => showDetail(c.id);
  const fresh = Date.now() - new Date(c.firstSeen) < 36 * 36e5;
  const tag = !c.active ? 'Zakończone' : c.overBudget ? 'Ponad budżet' : fresh ? 'Nowe' : c.sellerType === 'dealer' ? 'Firma' : null;
  return h('article', { cls: `card${c.active ? '' : ' gone'}`, style: `--t:var(--${c.tier})` },
    h('button', { cls: 'shot', type: 'button', onclick: open, 'aria-label': `Szczegóły: ${c.model} ${c.year}` },
      h('span', { cls: 'empty' }, 'Brak zdjęcia'), c.image && picture(c.image, ''),
      h('span', { cls: 'score', title: 'Wynik 0-100' }, Math.round(c.score)), tag && h('span', { cls: 'tag' }, tag)),
    h('div', { cls: 'body' },
      h('div', {}, h('h3', { cls: 'name' }, h('button', { type: 'button', onclick: open }, `${c.model}, ${c.year}`)),
        h('p', { cls: 'sub' }, c.variant), h('p', { cls: 'sub' }, facts(c)),
        h('p', { cls: 'sub' }, [c.city, c.distance !== null && `${c.breakdown.approxDistance ? 'ok. ' : ''}${c.distance} km`].filter(Boolean).join(', '))),
      h('div', { cls: 'money' }, h('span', { cls: 'price' }, zl(c.price)), priceDelta(c)),
      startLine(c, open), bars(c), flagList(c, 4), h('p', { cls: 'summary' }, c.summary),
      c.note && h('p', { cls: 'note-line' }, c.note),
      h('div', { cls: 'actions' }, statusSelect(c), h('a', { cls: 'btn', href: safeUrl(c.listings[0]?.url ?? ''), target: '_blank', rel: 'noopener noreferrer' }, PORTAL[c.listings[0]?.source] ?? 'Oferta'), removeButton(c))));
}

// ---------- szczegóły ----------
const closeBtn = (d) => h('button', { cls: 'btn ghost', type: 'button', onclick: () => d.close() }, 'Zamknij');
const showDetail = guard(async (id) => {
  const c = await api(`/api/cars/${id}`), d = $('#detail');
  const note = h('textarea', { placeholder: 'Np. dzwoniłem, właściciel konkretny', 'aria-label': 'Notatka', maxlength: 4000 });
  note.value = c.note;
  const w = state.weights, sum = Object.values(w).reduce((a, b) => a + b, 0);
  const block = (title, ...kids) => h('section', { cls: 'block' }, h('h3', {}, title), ...kids);
  d.style.setProperty('--t', `var(--${c.tier})`);
  d.replaceChildren(
    h('div', { cls: 'sheet-head' }, h('div', {}, h('h2', {}, `${c.model}, ${c.year}`), h('p', { cls: 'sub' }, `${c.tier}, ${c.score.toLocaleString('pl-PL')} pkt. ${c.title}`)), closeBtn(d)),
    h('div', { cls: 'sheet-body' },
      c.photos.length ? h('div', { cls: 'gallery', tabindex: 0, 'aria-label': 'Zdjęcia' }, c.photos.map((p, i) => picture(p, `Zdjęcie ${i + 1}`))) : null,
      h('div', { cls: 'money' }, h('span', { cls: 'price' }, zl(c.price)), priceDelta(c), h('span', { cls: 'sub' }, `${facts(c)}. ${c.city ?? ''}${c.distance !== null ? `, ${c.distance} km` : ''}`)),
      h('div', { cls: 'links' }, c.listings.map((l) => h('a', { cls: 'btn', href: safeUrl(l.url), target: '_blank', rel: 'noopener noreferrer' }, `${PORTAL[l.source]}: ${zl(l.price)}${l.active ? '' : ' (zakończone)'}`))),
      block(c.analyzedBy === 'reguły' ? 'Wstępna ocena' : 'Ocena AI', h('p', { cls: 'summary', style: 'margin-bottom:10px' }, c.summary), flagList(c)),
      c.costs && block('Ile przygotować na start', costTable(c), c.costs.done.length ? h('p', { cls: 'sub', style: 'margin-top:8px' }, `Pominięte, bo według ogłoszenia już zrobione: ${c.costs.done.join(', ')}.`) : null,
        h('p', { cls: 'sub', style: 'margin-top:8px' }, 'To szacunek. OC to mediana dla kierowców 18-25 lat, Twoja wycena może się wyraźnie różnić. Bez AC i paliwa.')),
      h('div', { cls: 'cols' },
        block('Skąd ten wynik', c.breakdown.critical && h('p', { cls: 'sub', style: 'margin-bottom:8px' }, `Wynik ograniczony do C: ${c.breakdown.critical}.`),
          h('div', { cls: 'why' }, Object.entries(CRIT).map(([k, label]) => h('div', {},
            h('div', { cls: 'bar' }, h('span', {}, label), h('i', { style: `--v:${c.breakdown.scores[k]};--c:${barColor(c.breakdown.scores[k])}` }), h('b', {}, c.breakdown.scores[k])),
            h('ul', {}, h('li', {}, h('span', {}, `Waga ${Math.round((w[k] / sum) * 100)}%`)), c.breakdown.why[k].map(([t, p], i) => h('li', {}, h('span', {}, t), h('b', {}, i && p > 0 ? `+${p}` : p || '')))))))),
        h('div', { cls: 'sheet-body', style: 'padding:0;align-content:start' },
          block('Status i notatka', statusSelectBlock(c), note, h('div', { cls: 'row' },
            h('button', { cls: 'btn primary', type: 'button', onclick: () => patch(c, { note: note.value.trim() }, 'Notatka zapisana') }, 'Zapisz notatkę'), removeButton(c, () => d.close()))),
          block('Ta wersja silnika', h('p', { cls: 'summary' }, `${c.variant}. ${c.breakdown.note ?? ''}`)),
          block('Co sprawdzić w tym modelu', h('ul', { cls: 'plain' }, c.issues.map((i) => h('li', {}, i)))),
          c.vin && block('VIN', h('p', { cls: 'summary' }, c.vin)),
          block('Historia ceny', h('ol', { cls: 'history' }, c.history.map((p) => h('li', {}, day(p.at), h('b', {}, zl(p.price)))))))),
      c.description && block('Opis sprzedającego', h('p', { cls: 'desc' }, c.description))));
  if (!d.open) d.showModal();
  d.scrollTop = 0;
});
const statusSelectBlock = (c) => h('div', { cls: 'actions', style: 'margin:0 0 8px' }, statusSelect(c));

// ---------- wagi ----------
function showWeights() {
  const d = $('#weights'), draft = { ...state.weights };
  const total = () => Object.values(draft).reduce((a, b) => a + b, 0) || 1;
  const outs = {};
  const paint = () => Object.keys(CRIT).forEach((k) => (outs[k].textContent = `${Math.round((draft[k] / total()) * 100)}%`));
  const done = guard(async (opt) => { await api('/api/weights', opt); await refreshState(); await loadBoard(); d.close(); toast('Ranking przeliczony'); });
  d.replaceChildren(
    h('div', { cls: 'sheet-head' }, h('div', {}, h('h2', { id: 'w-title' }, 'Co jest ważne'), h('p', { cls: 'sub' }, 'Procenty zawsze sumują się do 100.')), closeBtn(d)),
    h('div', { cls: 'sheet-body' }, Object.entries(CRIT).map(([k, label]) => h('label', { cls: 'slider' }, label, (outs[k] = h('output')),
      h('input', { type: 'range', min: 0, max: 50, value: draft[k], oninput: (e) => { draft[k] = +e.target.value; paint(); } }))),
      h('div', { cls: 'row' }, h('button', { cls: 'btn primary', type: 'button', onclick: () => done({ method: 'PUT', body: draft }) }, 'Przelicz ranking'),
        h('button', { cls: 'btn ghost', type: 'button', onclick: () => done({ method: 'DELETE' }) }, 'Przywróć domyślne'))));
  paint();
  d.showModal();
}

// ---------- tablica ----------
const query = (extra = {}) => {
  const p = new URLSearchParams([...new FormData($('#filters'))].filter(([, v]) => v !== ''));
  Object.entries({ limit: PAGE, ...extra }).forEach(([k, v]) => p.set(k, v));
  return p;
};
let request = 0;
const loadBoard = guard(async () => {
  const mine = ++request;
  const { tiers } = await api(`/api/cars?${query()}`);
  if (mine !== request) return; // w międzyczasie zmienił się filtr
  const total = tiers.reduce((s, t) => s + t.total, 0);
  const filtered = [...new FormData($('#filters'))].some(([k, v]) => v !== '' && k !== 'sort');
  $('#board').replaceChildren(...(total ? tiers.filter((t) => t.total || !filtered).map(section) : [h('p', { cls: 'none' },
    state.lastRun ? 'Żadne auto nie pasuje do filtrów. Poluzuj cenę, odległość albo status.' : 'Baza jest jeszcze pusta. Kliknij „Odśwież teraz”, pierwszy skan trwa kilkanaście minut albo dłużej.')]));
});
function section(t) {
  const [title, extra] = TIER_TEXT[t.tier];
  const cards = h('div', { cls: 'cards' }, t.cars.map(card));
  let shown = t.cars.length;
  const more = h('button', { cls: 'btn more', type: 'button', onclick: guard(async () => {
    const r = await api(`/api/cars?${query({ tier: t.tier, offset: shown })}`);
    cards.append(...r.tiers[0].cars.map(card));
    shown += r.tiers[0].cars.length;
    more.hidden = shown >= t.total || !r.tiers[0].cars.length;
    more.textContent = `Pokaż więcej (${t.total - shown})`;
  }) }, `Pokaż więcej (${t.total - shown})`);
  more.hidden = shown >= t.total;
  return h('section', { cls: 'tier', style: `--t:var(--${t.tier})`, 'aria-label': `Tier ${t.tier}` },
    h('div', { cls: 'tier-side' }, h('h2', { cls: 'tier-letter' }, t.tier), h('p', {}, h('strong', {}, title), extra && `${extra}. `, `Aut: ${t.total}`)),
    h('div', {}, t.total ? cards : h('p', { cls: 'none' }, 'Na razie pusto.'), more));
}

// ---------- stan skanu ----------
async function refreshState() {
  state = await api('/api/state');
  const { progress, lastRun, nextRun, ai } = state, btn = $('#scan');
  btn.disabled = progress.running;
  btn.textContent = progress.running ? 'Skanuję…' : 'Odśwież teraz';
  $('#run').textContent = progress.running ? progress.step
    : [lastRun ? `Ostatni skan: ${when(lastRun.finished_at)}` : 'Jeszcze bez skanu', nextRun && `następny: ${when(nextRun)}`, ai ? `AI: ${ai}` : 'AI wyłączone, ocena z reguł'].filter(Boolean).join(', ');
  const w = $('#warnings'), list = lastRun?.warnings ?? [];
  w.hidden = !list.length || progress.running;
  w.replaceChildren(h('strong', {}, 'Ostatni skan wymaga uwagi'), h('ul', {}, list.map((x) => h('li', {}, x))));
  if (wasRunning && !progress.running) loadBoard();
  wasRunning = progress.running;
}
async function poll() {
  await refreshState().catch(() => {});
  setTimeout(poll, state?.progress.running ? 3000 : 60000);
}

$('#scan').addEventListener('click', guard(async () => { await api('/api/scan', { method: 'POST' }); toast('Skan ruszył'); wasRunning = true; await refreshState(); setTimeout(poll, 2000); }));
$('#open-weights').addEventListener('click', showWeights);
$('#toggle-filters').addEventListener('click', (e) => e.currentTarget.setAttribute('aria-expanded', $('#filters').classList.toggle('open')));
let typing;
$('#filters').addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(loadBoard, 250); });
$('#filters').addEventListener('reset', () => setTimeout(loadBoard));
$('#filters').addEventListener('submit', (e) => { e.preventDefault(); loadBoard(); });
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', (e) => { if (e.target === d) d.close(); });

guard(async () => {
  await refreshState();
  $('#filters [name=model]').append(...state.models.map((m) => h('option', { value: m.id }, m.name)));
  await loadBoard();
  setTimeout(poll, state.progress.running ? 3000 : 60000);
})();
