// HausManager in miniature: who pays which part of a bill. House, tenants and
// amounts are invented; the rules are a simplified version of the real ones.
export const texts = {
  de: {
    label: 'HausManager im Kleinen', bill: 'Rechnung', heat: 'Heizung', waste: 'Müll', insurance: 'Versicherung', key: 'verteilt nach',
    area: 'Wohnfläche', people: 'Personen', units: 'Wohnungen', leaves: 'Familie Brandt zieht aus',
    never: 'gar nicht', end: m => `Ende ${m}`, empty: 'Leerstand', owner: 'zahlt der Vermieter', total: 'Summe',
  },
  en: {
    label: 'HausManager in miniature', bill: 'Bill', heat: 'Heating', waste: 'Waste', insurance: 'Insurance', key: 'split by',
    area: 'floor area', people: 'people', units: 'flats', leaves: 'The Brandt family moves out',
    never: 'not at all', end: m => `end of ${m}`, empty: 'Vacant', owner: 'paid by the landlord', total: 'Total',
  },
  pt: {
    label: 'HausManager em miniatura', bill: 'Conta', heat: 'Aquecimento', waste: 'Lixo', insurance: 'Seguro', key: 'dividida por',
    area: 'área', people: 'pessoas', units: 'apartamentos', leaves: 'A família Brandt se muda',
    never: 'não se muda', end: m => `fim de ${m}`, empty: 'Vago', owner: 'o proprietário paga', total: 'Total',
  },
};
export const BILLS = { heat: 384000, waste: 61200, insurance: 171206 }; // in cents
const FLATS = [
  { name: 'Brandt', area: 82, people: 4, units: 1 },
  { name: 'Okafor', area: 64, people: 2, units: 1 },
  { name: 'Weiß', area: 54, people: 1, units: 1 },
];
const YEAR = 2025, DAYS = 365;
const dayOfYear = month => (Date.UTC(YEAR, month, 1) - Date.UTC(YEAR, 0, 1)) / 864e5; // days up to the end of a month (1 to 12)

// Splits a bill by a key and by the day. When the first flat stands empty, its
// part stays with the landlord. The cents always add up to the bill.
export function split(cents, key, month) {
  const days = dayOfYear(month), whole = FLATS.reduce((s, f) => s + f[key], 0);
  const shares = [
    ...FLATS.map((f, i) => ({ name: f.name, days: i ? DAYS : days, exact: cents * f[key] / whole * (i ? 1 : days / DAYS) })),
    { name: null, days: DAYS - days, exact: cents * FLATS[0][key] / whole * (DAYS - days) / DAYS },
  ].map(s => ({ ...s, cents: Math.floor(s.exact + 1e-6) }));
  let rest = cents - shares.reduce((s, x) => s + x.cents, 0);
  for (const s of [...shares].sort((a, b) => (b.exact - b.cents) - (a.exact - a.cents))) if (rest > 0 && s.days) { s.cents++; rest--; }
  return shares;
}

export function mount(host, t, { lang }) {
  host.classList.add('hm');
  const options = (name, keys) => `<label><span>${t[name]}</span><select name="${name}">${keys.map(k => `<option value="${k}">${t[k]}</option>`).join('')}</select></label>`;
  host.innerHTML = `<div class="hm-form">${options('bill', Object.keys(BILLS))}${options('key', ['area', 'people', 'units'])}
    <label class="hm-wide"><span>${t.leaves}: <output></output></span><input type="range" min="1" max="12" value="8"></label></div>
    <div class="hm-bar" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <table><tbody></tbody><tfoot><tr><th scope="row">${t.total}</th><td></td><td></td></tr></tfoot></table>`;
  const [bill, key] = host.querySelectorAll('select'), range = host.querySelector('input'), out = host.querySelector('output');
  const money = new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }), month = new Intl.DateTimeFormat(lang, { month: 'long', timeZone: 'UTC' });
  const body = host.querySelector('tbody');
  body.innerHTML = '<tr><th scope="row"><i></i><span></span></th><td></td><td></td></tr>'.repeat(4);
  function show() {
    const m = +range.value, cents = BILLS[bill.value], shares = split(cents, key.value, m);
    out.textContent = m === 12 ? t.never : t.end(month.format(Date.UTC(YEAR, m - 1, 15)));
    range.setAttribute('aria-valuetext', out.textContent);
    shares.forEach((s, i) => {
      host.querySelectorAll('.hm-bar i')[i].style.width = `${s.cents / cents * 100}%`;
      const row = body.rows[i]; row.className = s.days ? '' : 'none';
      row.querySelector('span').textContent = s.name ?? `${t.empty} (${t.owner})`;
      row.cells[1].textContent = `${s.days}/${DAYS}`; row.cells[2].textContent = money.format(s.cents / 100);
    });
    host.querySelector('tfoot').rows[0].cells[2].textContent = money.format(shares.reduce((x, s) => x + s.cents, 0) / 100);
  }
  for (const c of [bill, key, range]) c.addEventListener('input', show);
  show();
}
