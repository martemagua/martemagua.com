// Garage in miniature: drive the car, and its services come due. The car, the
// intervals and the prices are invented.
export const texts = {
  de: {
    label: 'Garage im Kleinen', km: 'Kilometerstand', services: 'Service', names: ['Ölservice', 'Bremsflüssigkeit', 'Reifen'],
    ok: 'in Ordnung', soon: 'bald fällig', late: 'überfällig', left: n => `noch ${n} km`, over: n => `seit ${n} km`, done: 'Erledigen',
    low: n => `Das ist weniger als beim letzten Service (${n} km).`, overdue: n => (n === 1 ? 'Ein Service ist überfällig.' : `${n} Services sind überfällig.`), none: 'Noch kein Service gebucht. Fahr los.',
    sum: (n, money) => `${n === 1 ? '1 Service' : `${n} Services`} gebucht, zusammen ${money}`,
  },
  en: {
    label: 'Garage in miniature', km: 'Odometer', services: 'Services', names: ['Oil service', 'Brake fluid', 'Tyres'],
    ok: 'fine', soon: 'due soon', late: 'overdue', left: n => `${n} km to go`, over: n => `for ${n} km`, done: 'Done',
    low: n => `That is less than at the last service (${n} km).`, overdue: n => (n === 1 ? 'One service is overdue.' : `${n} services are overdue.`), none: 'No service booked yet. Start driving.',
    sum: (n, money) => `${n === 1 ? '1 service' : `${n} services`} booked, ${money} in total`,
  },
  pt: {
    label: 'Garage em miniatura', km: 'Quilometragem', services: 'Serviços', names: ['Troca de óleo', 'Fluido de freio', 'Pneus'],
    ok: 'em dia', soon: 'vence em breve', late: 'atrasado', left: n => `faltam ${n} km`, over: n => `há ${n} km`, done: 'Feito',
    low: n => `É menos que no último serviço (${n} km).`, overdue: n => (n === 1 ? 'Um serviço está atrasado.' : `${n} serviços estão atrasados.`), none: 'Nenhum serviço registrado. Pode dirigir.',
    sum: (n, money) => `${n === 1 ? '1 serviço registrado' : `${n} serviços registrados`}, ${money} no total`,
  },
};

export const FROM = 48000, TO = 98000;
// first due at, then every, price in euros
export const SERVICES = [{ due: 54000, every: 15000, price: 240 }, { due: 61000, every: 30000, price: 95 }, { due: 72000, every: 40000, price: 520 }];
export const SOON = 1000;
export const state = (due, km) => (km >= due ? 'late' : due - km <= SOON ? 'soon' : 'ok');

export function mount(host, t, { lang }) {
  host.classList.add('ga');
  // Wheels turn as the car drives; the road moves under it.
  const wheel = x => `<g class="ga-wheel" transform="translate(${x} 92)"><circle r="19" fill="#22262a"/><circle r="11" fill="#c9ced3"/><g><path d="M-10 0H10M0-10V10" stroke="#22262a" stroke-width="3"/></g></g>`;
  host.innerHTML = `<svg viewBox="0 0 320 124" aria-hidden="true">
      <path d="M0 112H320" stroke="#22262a" stroke-width="3"/><path class="ga-road" d="M-60 119H400" stroke="#8b9096" stroke-width="3" stroke-dasharray="26 34"/>
      <path d="M52 92c-8 0-10-6-9-16 1-12 8-17 24-19l22-3 26-25c4-4 9-6 15-6h46c7 0 12 2 17 7l24 25 36 5c15 2 20 9 20 20 0 8-3 12-10 12z" fill="#c21a28"/>
      <path d="M43 78c0-6 3-13 9-17l209 1c8 3 11 9 11 17z" fill="#000" opacity=".12"/>
      <path d="M102 54l20-19c3-3 6-4 10-4h22v23zM162 31h13c5 0 8 1 11 4l18 19h-42z" fill="#d9ecf5"/>
      <path d="M158 56v32M166 64h12" stroke="#7d0f19" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M262 66h9M44 70h8" stroke="#ffe9b0" stroke-width="6" stroke-linecap="round"/>
      ${wheel(92)}${wheel(226)}</svg>
    <label><span></span><input type="range" min="${FROM}" max="${TO}" step="250" value="53500"></label><ul></ul><p aria-live="polite"></p>`;
  const range = host.querySelector('input'), list = host.querySelector('ul'), note = host.querySelector('p');
  const spokes = host.querySelectorAll('.ga-wheel g'), road = host.querySelector('.ga-road');
  const n = new Intl.NumberFormat(lang), money = new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const due = SERVICES.map(s => s.due);
  let last = 0, booked = 0, spent = 0;
  list.setAttribute('aria-label', t.services);
  const rows = SERVICES.map((s, i) => {
    const li = document.createElement('li');
    li.innerHTML = '<div><strong></strong><span></span></div><em></em><button type="button"></button>';
    li.querySelector('strong').textContent = t.names[i];
    const button = li.querySelector('button');
    button.textContent = t.done; button.setAttribute('aria-label', `${t.names[i]}: ${t.done}`);
    button.onclick = () => {
      last = +range.value; booked++; spent += s.price; due[i] = last + s.every;
      show(); range.focus({ preventScroll: true }); // the button is gone now
    };
    list.append(li);
    return li;
  });
  function show() {
    const km = +range.value;
    host.querySelector('label span').textContent = `${t.km}: ${n.format(km)} km`;
    range.setAttribute('aria-valuetext', `${n.format(km)} km`);
    spokes.forEach(g => g.setAttribute('transform', `rotate(${(km - FROM) / 250 * 37})`));
    road.setAttribute('transform', `translate(${-((km - FROM) / 250 * 13 % 60)} 0)`);
    const low = km < last, late = due.filter(d => state(d, km) === 'late').length;
    rows.forEach((li, i) => {
      const s = state(due[i], km);
      li.className = s;
      li.querySelector('em').textContent = t[s];
      li.querySelector('span').textContent = s === 'late' ? t.over(n.format(km - due[i])) : t.left(n.format(due[i] - km));
      li.querySelector('button').hidden = s === 'ok' || low;
    });
    const text = low ? t.low(n.format(last)) : booked ? t.sum(booked, money.format(spent)) : late ? t.overdue(late) : t.none;
    if (note.textContent !== text) note.textContent = text;
  }
  range.addEventListener('input', show);
  show();
}
