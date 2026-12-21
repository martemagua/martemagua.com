// Fernweh in miniature: trips on a globe you can turn. All trips are invented.
import { LAND } from './land.js';

export const texts = {
  de: {
    label: 'Fernweh im Kleinen', globe: 'Weltkugel mit Reisen', trips: 'Reise wählen', plane: 'Flug', train: 'Zug', ship: 'Schiff', about: 'ca.',
    names: ['Nordlichter', 'Mit dem Zug nach Lissabon', 'Einmal Japan', 'Atacama und zurück'], hint: 'Dreh die Kugel oder wähl eine Reise.',
  },
  en: {
    label: 'Fernweh in miniature', globe: 'Globe with trips', trips: 'Choose a trip', plane: 'Flight', train: 'Train', ship: 'Ship', about: 'about',
    names: ['Northern lights', 'To Lisbon by train', 'Japan, once', 'Atacama and back'], hint: 'Turn the globe or choose a trip.',
  },
  pt: {
    label: 'Fernweh em miniatura', globe: 'Globo com viagens', trips: 'Escolher uma viagem', plane: 'Voo', train: 'Trem', ship: 'Navio', about: 'cerca de',
    names: ['Aurora boreal', 'De trem até Lisboa', 'Japão, uma vez', 'Atacama, ida e volta'], hint: 'Gire o globo ou escolha uma viagem.',
  },
};

const MODES = { plane: '#ffb84d', train: '#2fd6c1', ship: '#4fb8ff' };
const PLACES = { BER: [13.4, 52.5], OSL: [10.75, 59.9], TOS: [18.95, 69.65], LYR: [15.6, 78.2], PAR: [2.35, 48.85], MAD: [-3.7, 40.4], LIS: [-9.15, 38.7], TYO: [139.7, 35.7], OSA: [135.5, 34.7], SCL: [-70.65, -33.45], CJC: [-68.9, -22.5] };
export const TRIPS = [
  { year: 2023, legs: [['BER', 'OSL', 'plane'], ['OSL', 'TOS', 'plane'], ['TOS', 'LYR', 'ship']] },
  { year: 2024, legs: [['BER', 'PAR', 'train'], ['PAR', 'MAD', 'train'], ['MAD', 'LIS', 'train']] },
  { year: 2025, legs: [['BER', 'TYO', 'plane'], ['TYO', 'OSA', 'train'], ['OSA', 'BER', 'plane']] },
  { year: 2026, legs: [['BER', 'SCL', 'plane'], ['SCL', 'CJC', 'plane'], ['CJC', 'BER', 'plane']] },
];

const RAD = Math.PI / 180;
export const vector = ([lon, lat]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const angleBetween = (a, b) => Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
export const distance = (a, b) => 6371 * angleBetween(vector(a), vector(b));
export const length = trip => trip.legs.reduce((sum, [a, b]) => sum + distance(PLACES[a], PLACES[b]), 0);
// The shortest way over the globe, as points; flights rise above the ground.
function arc(a, b, lift) {
  const p = vector(a), q = vector(b), w = angleBetween(p, q), n = Math.max(8, Math.round(w * 40));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = Math.sin((1 - t) * w) / Math.sin(w), v = Math.sin(t * w) / Math.sin(w), h = 1 + (lift ? Math.sin(t * Math.PI) * w * .09 : .002);
    return p.map((c, k) => (c * u + q[k] * v) * h);
  });
}

export function mount(host, t, { lang, calm }) {
  host.classList.add('fw');
  host.innerHTML = '<canvas class="fw-globe" role="img"></canvas><div class="fw-side"><div class="fw-trips" role="group"></div><p class="fw-info" aria-live="polite"></p></div>';
  const cv = host.querySelector('canvas'), list = host.querySelector('.fw-trips'), info = host.querySelector('.fw-info'), cx = cv.getContext('2d');
  cv.setAttribute('aria-label', t.globe); list.setAttribute('aria-label', t.trips);
  const land = LAND.map(r => Array.from({ length: r.length / 2 }, (_, i) => vector([r[2 * i], r[2 * i + 1]])));
  const trips = TRIPS.map(tr => tr.legs.map(([a, b, mode]) => ({ mode, points: arc(PLACES[a], PLACES[b], mode === 'plane'), ends: [vector(PLACES[a]), vector(PLACES[b])] })));
  const km = new Intl.NumberFormat(lang, { maximumFractionDigits: 0 });
  let lon = 5, lat = 38, S = 0, chosen = -1, flight = null, raf = 0;

  function draw() {
    if (!S) return;
    const R = S * .43, c = S / 2, so = Math.sin(lon * RAD), co = Math.cos(lon * RAD), sa = Math.sin(lat * RAD), ca = Math.cos(lat * RAD);
    const turn = ([x, y, z]) => { const f = x * co + y * so, e = y * co - x * so; return [c + R * e, c - R * (z * ca - f * sa), f * ca + z * sa]; };
    cx.clearRect(0, 0, S, S);
    const glow = cx.createRadialGradient(c, c, R * .96, c, c, R * 1.14);
    glow.addColorStop(0, 'rgba(94,132,255,.5)'); glow.addColorStop(1, 'rgba(94,132,255,0)');
    cx.fillStyle = glow; cx.fillRect(0, 0, S, S);
    cx.fillStyle = '#0c1838'; cx.beginPath(); cx.arc(c, c, R, 0, 7); cx.fill();
    cx.save(); cx.clip();
    cx.fillStyle = '#2c3d78'; cx.strokeStyle = '#5063a3'; cx.lineWidth = 1;
    for (const ring of land) {
      let any = false; cx.beginPath();
      ring.forEach((v, i) => {
        let [x, y, z] = turn(v);
        if (z > 0) any = true;
        else { const d = Math.hypot(x - c, y - c) || 1; x = c + (x - c) / d * R * 1.02; y = c + (y - c) / d * R * 1.02; } // behind the edge: slide along it
        i ? cx.lineTo(x, y) : cx.moveTo(x, y);
      });
      if (any) { cx.closePath(); cx.fill(); cx.stroke(); }
    }
    cx.restore();
    cx.lineCap = 'round';
    const order = trips.map((_, i) => i).sort((a, b) => (a === chosen) - (b === chosen));
    for (const i of order) for (const leg of trips[i]) {
      cx.globalAlpha = chosen < 0 || i === chosen ? 1 : .22; cx.strokeStyle = cx.fillStyle = MODES[leg.mode]; cx.lineWidth = i === chosen ? 3.5 : 2;
      cx.beginPath(); let pen = false;
      for (const v of leg.points) { const [x, y, z] = turn(v), seen = z > 0 || Math.hypot(x - c, y - c) > R; if (seen) { pen ? cx.lineTo(x, y) : cx.moveTo(x, y); } pen = seen; }
      cx.stroke();
      for (const v of leg.ends) { const [x, y, z] = turn(v); if (z > 0) { cx.beginPath(); cx.arc(x, y, i === chosen ? 4.5 : 3, 0, 7); cx.fill(); } }
    }
    cx.globalAlpha = 1;
  }
  const redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  function flyTo(toLon, toLat) {
    const from = [lon, lat], turnBy = ((toLon - lon) % 360 + 540) % 360 - 180, begin = performance.now(), ms = calm ? 0 : 900, me = flight = {};
    (function tick(now) {
      if (flight !== me || !host.isConnected) return;
      const p = ms ? Math.min(1, Math.max(0, (now - begin) / ms)) : 1, e = p * p * (3 - 2 * p);
      lon = from[0] + turnBy * e; lat = from[1] + (toLat - from[1]) * e; draw();
      if (p < 1) requestAnimationFrame(tick);
    })(begin);
  }
  function choose(i) {
    chosen = chosen === i ? -1 : i;
    [...list.children].forEach((b, k) => b.setAttribute('aria-pressed', k === chosen));
    if (chosen < 0) { info.textContent = t.hint; draw(); return; }
    const mid = trips[i].flatMap(l => l.points).reduce((m, v) => m.map((c, k) => c + v[k]), [0, 0, 0]), n = Math.hypot(...mid);
    flyTo(Math.atan2(mid[1], mid[0]) / RAD, Math.max(-60, Math.min(60, Math.asin(mid[2] / n) / RAD)));
    info.replaceChildren(...[...new Set(TRIPS[i].legs.map(l => l[2]))].map(m => { const e = document.createElement('span'); e.textContent = t[m]; e.style.color = MODES[m]; return e; }), `${t.about} ${km.format(Math.round(length(TRIPS[i]) / 100) * 100)} km`);
  }
  TRIPS.forEach((tr, i) => {
    const b = document.createElement('button'), y = document.createElement('small');
    b.type = 'button'; b.textContent = t.names[i]; y.textContent = tr.year; b.append(y);
    b.setAttribute('aria-pressed', false); b.onclick = () => choose(i);
    list.append(b);
  });
  info.textContent = t.hint;

  let drag = null;
  cv.addEventListener('pointerdown', e => { flight = null; drag = [e.clientX, e.clientY, lon, lat]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!drag) return;
    const k = 90 / (S * .43);
    lon = drag[2] - (e.clientX - drag[0]) * k; lat = Math.max(-80, Math.min(80, drag[3] + (e.clientY - drag[1]) * k)); redraw();
  });
  for (const end of ['pointerup', 'pointercancel']) cv.addEventListener(end, () => { drag = null; });
  new ResizeObserver(() => {
    const w = cv.clientWidth, d = Math.min(2, devicePixelRatio || 1);
    if (!w || w === S) return;
    S = w; cv.width = cv.height = Math.round(S * d); cx.setTransform(d, 0, 0, d, 0, 0); draw();
  }).observe(cv);
}
