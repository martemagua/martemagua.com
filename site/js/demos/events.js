// Events in miniature: every evening is a ticket, torn off once it is over.
// All events and people are invented.
export const texts = {
  de: {
    label: 'Events im Kleinen', today: 'Heute ist der', tickets: 'Tickets', now: 'heute!',
    left: n => (n === 1 ? 'morgen' : `in ${n} Tagen`), count: (n, all) => `${n} von ${all} erlebt`,
    kinds: ['Konzert', 'Theater', 'Lauf', 'Festival', 'Ausstellung'],
    memories: ['Mit Nora. 18 Lieder, 2 Zugaben', 'Mit Ida. 3 Fotos', 'Im Ziel nach 52:10', 'Mit Emre und Paul. 41 Fotos', 'Mit Alma. 12 Fotos'],
  },
  en: {
    label: 'Events in miniature', today: 'Today is', tickets: 'Tickets', now: 'today!',
    left: n => (n === 1 ? 'tomorrow' : `in ${n} days`), count: (n, all) => `Been to ${n} of ${all}`,
    kinds: ['Concert', 'Theatre', 'Race', 'Festival', 'Exhibition'],
    memories: ['With Nora. 18 songs, 2 encores', 'With Ida. 3 photos', 'Finished in 52:10', 'With Emre and Paul. 41 photos', 'With Alma. 12 photos'],
  },
  pt: {
    label: 'Events em miniatura', today: 'Hoje é', tickets: 'Ingressos', now: 'hoje!',
    left: n => (n === 1 ? 'amanhã' : `em ${n} dias`), count: (n, all) => `${n} de ${all} já vividos`,
    kinds: ['Show', 'Teatro', 'Corrida', 'Festival', 'Exposição'],
    memories: ['Com Nora. 18 músicas, 2 bis', 'Com Ida. 3 fotos', 'Chegada em 52:10', 'Com Emre e Paul. 41 fotos', 'Com Alma. 12 fotos'],
  },
};

export const YEAR = 2026;
// name, month, day, colour of the stub
export const EVENTS = [
  ['Die Nachtfähren', 2, 14, '#a74370'], ['Hamlet', 4, 23, '#7955b0'], ['Nachtlauf 10 km', 6, 12, '#007e68'],
  ['Halbmond Open Air', 8, 8, '#ac4923'], ['Blau und blauer', 11, 5, '#03769d'],
].map(([name, month, day, color]) => ({ name, color, date: Date.UTC(YEAR, month - 1, day) }));
export const dateOf = day => Date.UTC(YEAR, 0, day); // day of the year, from 1
export const daysLeft = (event, day) => Math.round((event.date - dateOf(day)) / 864e5);

export function mount(host, t, { lang }) {
  host.classList.add('ev');
  host.innerHTML = '<label><span></span><input type="range" min="1" max="365" value="150"></label><ul></ul><p aria-live="polite"></p>';
  const range = host.querySelector('input'), list = host.querySelector('ul'), sum = host.querySelector('p');
  const format = o => new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...o });
  const long = format({ day: 'numeric', month: 'long' }), month = format({ month: 'short' });
  list.setAttribute('aria-label', t.tickets);
  const rows = EVENTS.map((e, i) => {
    const li = document.createElement('li');
    li.innerHTML = '<div class="ev-stub"><b></b><span></span></div><div class="ev-paper"><strong></strong><span></span></div>';
    li.style.setProperty('--k', e.color);
    li.querySelector('b').textContent = new Date(e.date).getUTCDate();
    li.querySelector('.ev-stub span').textContent = month.format(e.date).replace('.', '');
    li.querySelector('strong').textContent = e.name;
    list.append(li);
    return { li, line: li.querySelector('.ev-paper span'), e, i };
  });
  function show() {
    const now = +range.value, date = long.format(dateOf(now));
    host.querySelector('label span').textContent = `${t.today} ${date}`;
    range.setAttribute('aria-valuetext', date);
    let past = 0;
    for (const { li, line, e, i } of rows) {
      const left = daysLeft(e, now), over = left < 0;
      past += over;
      li.classList.toggle('past', over);
      line.textContent = over ? t.memories[i] : `${t.kinds[i]}, ${left ? t.left(left) : t.now}`;
    }
    const text = t.count(past, rows.length);
    if (sum.textContent !== text) sum.textContent = text;
  }
  range.addEventListener('input', show);
  show();
}
