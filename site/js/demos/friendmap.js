// Friend Map in miniature: who knows whom, drawn as a net that sorts itself.
// All people are invented.
export const texts = {
  de: {
    label: 'Friend Map im Kleinen', circles: 'Kreis hervorheben',
    climb: 'Klettern', school: 'Schule', work: 'Arbeit',
    hint: 'Tippe jemanden an oder zieh am Netz.', you: 'du', object: 'dich', youKnow: n => `Du kennst ${n}.`,
    knows: (who, n) => `${who} kennt ${n}.`, seen: w => (w < 2 ? 'Zuletzt gesehen: diese Woche' : `Zuletzt gesehen: vor ${w} Wochen`),
  },
  en: {
    label: 'Friend Map in miniature', circles: 'Highlight a circle',
    climb: 'Climbing', school: 'School', work: 'Work',
    hint: 'Tap someone, or pull at the net.', you: 'you', object: 'you', youKnow: n => `You know ${n}.`,
    knows: (who, n) => `${who} knows ${n}.`, seen: w => (w < 2 ? 'Last seen: this week' : `Last seen: ${w} weeks ago`),
  },
  pt: {
    label: 'Friend Map em miniatura', circles: 'Destacar um círculo',
    climb: 'Escalada', school: 'Escola', work: 'Trabalho',
    hint: 'Toque em alguém ou puxe a rede.', you: 'você', object: 'você', youKnow: n => `Você conhece ${n}.`,
    knows: (who, n) => `${who} conhece ${n}.`, seen: w => (w < 2 ? 'Último encontro: esta semana' : `Último encontro: há ${w} semanas`),
  },
};

const COLORS = { climb: '#3E7CB1', school: '#C98A1E', work: '#5AA469' };
// name, circle, weeks since last seen
const PEOPLE = [['', null, 0], ['Nora', 'climb', 1], ['Emre', 'climb', 3], ['Ida', 'climb', 2], ['Paul', 'climb', 9], ['Lena', 'school', 5], ['Jonas', 'school', 14], ['Mia', 'school', 7], ['Tarek', 'school', 1], ['Sofia', 'work', 1], ['Ben', 'work', 4], ['Alma', 'work', 11], ['Rui', null, 20]];
export const LINKS = [[0, 1], [0, 2], [0, 3], [0, 5], [0, 6], [0, 8], [0, 9], [0, 10], [1, 2], [2, 3], [1, 4], [5, 7], [5, 6], [6, 8], [9, 10], [10, 11], [3, 9], [7, 12]];
const NS = 'http://www.w3.org/2000/svg';
export const WIDE = [520, 400], NARROW = [380, 460]; // the picture on a desktop and on a phone

export const neighbours = i => LINKS.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []));

// One step of the physics; returns how much still moves.
export function settle(nodes, [W, H], held = -1) {
  const force = nodes.map(n => ({ x: (W / 2 - n.x) * .0012, y: (H / 2 - n.y) * .005 }));
  nodes.forEach((a, i) => nodes.forEach((b, j) => {
    if (i >= j) return;
    const dx = a.x - b.x || .1, dy = a.y - b.y || .1, d2 = Math.max(120, dx * dx + dy * dy), f = 4200 / d2, d = Math.sqrt(d2);
    force[i].x += dx / d * f; force[i].y += dy / d * f; force[j].x -= dx / d * f; force[j].y -= dy / d * f;
  }));
  for (const [i, j] of LINKS) {
    const a = nodes[i], b = nodes[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - (i ? 84 : 138)) * .02;
    force[i].x += dx / d * f; force[i].y += dy / d * f; force[j].x -= dx / d * f; force[j].y -= dy / d * f;
  }
  for (const c of Object.keys(COLORS)) {
    const m = nodes.filter(n => n.circle === c), mx = m.reduce((s, n) => s + n.x, 0) / m.length, my = m.reduce((s, n) => s + n.y, 0) / m.length;
    for (const n of m) { force[n.i].x += (mx - n.x) * .012; force[n.i].y += (my - n.y) * .012; }
  }
  let moving = 0;
  nodes.forEach((n, i) => {
    if (i === held) return;
    n.vx = (n.vx + force[i].x) * .82; n.vy = (n.vy + force[i].y) * .82;
    const { x, y } = n;
    n.x = Math.min(W - 34, Math.max(34, x + n.vx)); n.y = Math.min(H - 34, Math.max(24, y + n.vy));
    moving += Math.abs(n.x - x) + Math.abs(n.y - y); // what really moved: at the edge nothing does
  });
  return moving;
}

export function start([W, H]) {
  const side = { climb: [W * .25, H * .28], school: [W * .75, H * .3], work: [W * .5, H * .8], null: [W * .83, H * .75] };
  const nodes = PEOPLE.map(([name, circle, weeks], i) => {
    const [x, y] = i ? side[circle] : [W / 2, H / 2];
    return { i, name, circle, weeks, x: x + Math.cos(i * 2.4) * 30 * !!i, y: y + Math.sin(i * 2.4) * 30 * !!i, vx: 0, vy: 0 };
  });
  for (let i = 0; i < 500; i++) settle(nodes, [W, H]);
  return nodes;
}

const s = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

export function mount(host, t) {
  host.classList.add('fm');
  host.innerHTML = '<div class="fm-chips" role="group"></div><p class="fm-card" aria-live="polite"></p>';
  const size = host.clientWidth < 460 ? NARROW : WIDE, [W, H] = size;
  const chips = host.firstChild, card = host.lastChild;
  chips.setAttribute('aria-label', t.circles);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'fm-map' });
  host.insertBefore(svg, card);
  const nodes = start(size);
  const blobs = Object.fromEntries(Object.keys(COLORS).map(c => [c, s('polygon', { class: 'fm-blob', fill: COLORS[c], stroke: COLORS[c] }, svg)]));
  const lines = LINKS.map(() => s('line', { class: 'fm-line' }, svg));
  const dots = nodes.map(n => {
    const g = s('g', { class: 'fm-dot', tabindex: 0, role: 'button', 'aria-pressed': false }, svg), name = n.i ? n.name : t.you;
    s('circle', { r: 28, fill: 'transparent' }, g);
    s('circle', { r: n.i ? 14 : 19, fill: n.i ? COLORS[n.circle] ?? '#8b877c' : '#1E1E1A', stroke: '#FDFCF9', 'stroke-width': 2.5 }, g);
    s('text', { y: n.i ? 30 : 36 }, g).textContent = name;
    return g;
  });

  let who = -1, circle = null, held = -1, raf = 0;
  function draw() {
    for (const c in blobs) blobs[c].setAttribute('points', nodes.filter(n => n.circle === c).sort((a, b) => angle(a, c) - angle(b, c)).map(n => `${n.x.toFixed(1)},${n.y.toFixed(1)}`).join(' '));
    LINKS.forEach(([a, b], i) => { const l = lines[i], p = nodes[a], q = nodes[b]; l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); });
    dots.forEach((g, i) => g.setAttribute('transform', `translate(${nodes[i].x.toFixed(1)} ${nodes[i].y.toFixed(1)})`));
  }
  function angle(n, c) {
    const m = nodes.filter(o => o.circle === c);
    return Math.atan2(n.y - m.reduce((v, o) => v + o.y, 0) / m.length, n.x - m.reduce((v, o) => v + o.x, 0) / m.length);
  }
  function light() {
    const near = who < 0 ? null : new Set([who, ...neighbours(who)]);
    dots.forEach((g, i) => { g.classList.toggle('dim', near ? !near.has(i) : !!circle && nodes[i].circle !== circle); g.setAttribute('aria-pressed', i === who); });
    lines.forEach((l, i) => { l.classList.toggle('lit', near ? LINKS[i].includes(who) : false); l.classList.toggle('dim', near ? !LINKS[i].includes(who) : !!circle); });
    for (const b of chips.children) b.setAttribute('aria-pressed', b.dataset.c === circle);
    const known = () => neighbours(who).map(i => (i ? nodes[i].name : t.object)).join(', ');
    card.textContent = who < 0 ? t.hint : who ? `${t.knows(nodes[who].name, known())} ${t.seen(nodes[who].weeks)}` : t.youKnow(known());
  }
  // Runs only while something moves.
  function run() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (!host.isConnected) return;
      const moving = settle(nodes, size, held); draw();
      if (moving > .3 || held >= 0) run();
    });
  }
  for (const c in COLORS) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.c = c; b.textContent = t[c]; b.style.setProperty('--c', COLORS[c]);
    b.onclick = () => { circle = circle === c ? null : c; who = -1; light(); };
    chips.append(b);
  }
  const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  dots.forEach((g, i) => {
    const pick = () => { who = who === i ? -1 : i; circle = null; light(); };
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    let from = null, pulled = false;
    g.addEventListener('pointerdown', e => { from = at(e); pulled = false; held = i; g.setPointerCapture(e.pointerId); run(); });
    g.addEventListener('pointermove', e => {
      if (!from) return;
      const [x, y] = at(e);
      if (Math.hypot(x - from[0], y - from[1]) > 6) pulled = true;
      if (pulled) { nodes[i].x = Math.min(W - 20, Math.max(20, x)); nodes[i].y = Math.min(H - 20, Math.max(20, y)); }
    });
    g.addEventListener('pointerup', () => { if (from && !pulled) pick(); from = null; held = -1; });
    g.addEventListener('pointercancel', () => { from = null; held = -1; });
  });
  draw(); light();
}
