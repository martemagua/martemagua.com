// The living sea on the canvas: water, kelp, fish, bubbles, boat, bottles.
//
// The world is as high as the canvas. The camera (cam) says how far the world
// is pushed down: on the landing page only the surface shows at the bottom,
// when diving the camera follows down to the sea bed. World y + cam = screen y.
import { KEYS, WORDS } from './words.js';
import { palette, daylight, moonPhase, mix, rgba, LIGHT, GLOW } from './sky.js';
import { sound } from './sound.js';

const SURFACE = 0.38;         // height of the water line in the world
const LANDING_SURFACE = 0.76; // where the water line sits on the landing page

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

export function createSea(cv, { calm = false, clock = () => new Date(), onFrame = () => {}, onTouch = () => {} } = {}) {
  const cx = cv.getContext('2d');

  // Every word is a layer: on or off, and k fades between the two.
  const L = Object.fromEntries(KEYS.map(k => [k, { on: !!WORDS[k].start, k: WORDS[k].start ? 1 : 0 }]));

  let W = 0, H = 0, N = 0, hs, vs, lD, rD, SY;
  let waterY = 0, T = 0, depth = 0, target = 0, cam = 0;
  let kelp = [], fish = [], bubbles = [], rings = [], drops = [], food = [], bottles = [], vents = [], pebbles = [];
  const COL = 8;
  const some = (n, f) => Array.from({ length: n }, f);
  const stars = some(150, () => ({ x: Math.random(), y: Math.random(), r: rand(.6, 1.6), ph: rand(0, TAU) }));
  const sparks = some(80, () => ({ x: Math.random(), y: Math.random(), ph: rand(0, TAU) }));
  const plankton = some(240, () => ({ x: Math.random(), y: Math.random(), g: 0, ph: rand(0, TAU) }));
  const boat = { x: -120, vx: .6, a: 0, y: 0 };
  const P = { x: -999, y: -999, vx: 0, vy: 0, in: false, down: false, moved: 0 }; // pointer, in world coordinates

  const hourNow = () => { const d = clock(); return d.getHours() + d.getMinutes() / 60; };
  const bedY = x => H * .93 - 10 * Math.sin(x * .009 + .5) - 6 * Math.sin(x * .031 + 1.7);
  const targetLevel = () => H * (L.agua.on ? SURFACE : .905);
  const swell = (x, A) => A * (.55 * Math.sin(x * .011 + T * .8) + .3 * Math.sin(x * .023 - T * 1.25 + 1.3) + .15 * Math.sin(x * .051 + T * 2.1));
  function surfaceY(x) {
    const f = clamp(x / COL, 0, N - 1.001), i = f | 0, t = f - i;
    return SY[i] * (1 - t) + SY[i + 1] * t;
  }
  function disturb(x, v) {
    const i = Math.round(x / COL);
    for (let j = -2; j <= 2; j++) if (i + j >= 0 && i + j < N) vs[i + j] += v * (1 - Math.abs(j) / 3);
  }

  function resize() {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    const dpr = Math.min(2, devicePixelRatio || 1), sx = W ? w / W : 1, sy = H ? h / H : 1;
    W = w; H = h;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    N = Math.ceil(W / COL) + 2;
    [hs, vs, lD, rD, SY] = some(5, () => new Float32Array(N));
    waterY = targetLevel(); SY.fill(waterY);
    seedKelp();
    const nv = Math.max(3, Math.round(W / 320));
    vents = some(nv, (_, i) => (i + .5) * W / nv + rand(-40, 40));
    pebbles = some(Math.round(W / 22), () => ({ x: rand(0, W), dy: rand(2, 30), r: rand(1.5, 4.5), t: Math.random() }));
    const want = Math.round(clamp(W * H / 16000, 24, 90));
    fish.length = Math.min(fish.length, want);
    for (const o of [...fish, ...bubbles, ...bottles]) { o.x *= sx; o.y *= sy; }
    while (fish.length < want) fish.push(makeFish());
    placeCamera();
    if (calm) for (let i = 0; i < 60; i++) step(); // a settled picture to stand still on
    render();
  }

  /* ---------- kelp: verlet strands anchored to the sand ---------- */
  function seedKelp() {
    kelp = [];
    const n = Math.max(6, Math.round(W / 52));
    for (let k = 0; k < n; k++) {
      const x = (k + .5) * W / n + rand(-18, 18), segs = 9 + (Math.random() * 6 | 0);
      const total = H * rand(.2, .42), seg = total / segs, by = bedY(x);
      const pts = []; for (let j = 0; j <= segs; j++) pts.push({ x, y: by - j * seg, px: x, py: by - j * seg });
      kelp.push({ pts, seg, hue: rand(80, 125), w: rand(4, 8), ph: rand(0, TAU) });
    }
  }
  function updateKelp() {
    for (const s of kelp) {
      const p0 = s.pts[0]; p0.y = bedY(p0.x);
      for (let j = 1; j < s.pts.length; j++) {
        const p = s.pts[j];
        let vx = (p.x - p.px) * .94, vy = (p.y - p.py) * .94;
        p.px = p.x; p.py = p.y;
        const under = p.y > surfaceY(p.x);
        let fx = Math.sin(T * .7 + p.y * .012 + s.ph) * .05 + .012, fy = under ? -.13 : .38;
        if (!under) vx *= .85;
        if (P.in) {
          const dx = p.x - P.x, dy = p.y - P.y, d2 = dx * dx + dy * dy;
          if (d2 < 4900) { const d = Math.sqrt(d2) + .1, k = 1 - d / 70; fx += dx / d * k * 1.1 + P.vx * .04 * k; fy += dy / d * k * .6; }
        }
        p.x += vx + fx; p.y += vy + fy;
      }
      for (let it = 0; it < 3; it++) {
        for (let j = 1; j < s.pts.length; j++) {
          const a = s.pts[j - 1], b = s.pts[j];
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, diff = (d - s.seg) / d;
          if (j === 1) { b.x -= dx * diff; b.y -= dy * diff; }
          else { a.x += dx * diff * .5; a.y += dy * diff * .5; b.x -= dx * diff * .5; b.y -= dy * diff * .5; }
        }
      }
      for (const p of s.pts) { const by = bedY(p.x) - 1; if (p.y > by) p.y = by; }
    }
  }
  function drawKelp(day, a) {
    cx.globalAlpha = a; cx.lineCap = 'round';
    const Lb = 14 + day * 22;
    for (const s of kelp) {
      const n = s.pts.length;
      for (let j = 1; j < n; j++) {
        const p = s.pts[j - 1], q = s.pts[j];
        cx.strokeStyle = `hsl(${s.hue},46%,${Lb + j * 1.2}%)`;
        cx.lineWidth = s.w * (1 - j / n * .65);
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke();
        if (j % 2 === 0) {
          const ang = Math.atan2(q.y - p.y, q.x - p.x) + (j % 4 ? .7 : -.7);
          cx.fillStyle = `hsl(${s.hue + 8},50%,${Lb + 8}%)`;
          cx.beginPath(); cx.ellipse(q.x, q.y, s.seg * .7, s.w * .55, ang, 0, TAU); cx.fill();
        }
      }
    }
    cx.globalAlpha = 1;
  }

  /* ---------- sardines: boids that flee you and chase food ---------- */
  const FISHCOL = [['#d3dee4', '#6f8a9b'], ['#f0a64a', '#b0581c'], ['#e7d9b8', '#968461']];
  function makeFish() {
    const r = Math.random();
    return { x: rand(0, W), y: rand(H * .45, H * .85), vx: rand(-1, 1), vy: rand(-.3, .3), s: rand(.75, 1.25), c: r < .82 ? 0 : r < .94 ? 1 : 2, ph: rand(0, TAU), flop: false };
  }
  function updateFish() {
    const n = fish.length;
    for (let i = 0; i < n; i++) {
      const f = fish[i];
      const top = surfaceY(f.x) + 14, bot = bedY(f.x) - 12;
      if (bot - top < 16) {
        f.flop = true; f.vy += .35; f.vx *= .92; f.x += f.vx; f.y += f.vy;
        if (f.y > bot + 6) { f.y = bot + 6; if (Math.random() < .03) { f.vy = -rand(3, 6); f.vx = rand(-1.5, 1.5); } else f.vy = 0; }
        continue;
      }
      f.flop = false;
      let sx = 0, sy = 0, ax = 0, ay = 0, mx = 0, my = 0, cnt = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const g = fish[j], dx = g.x - f.x, dy = g.y - f.y, d2 = dx * dx + dy * dy;
        if (d2 < 2500) {
          cnt++; ax += g.vx; ay += g.vy; mx += g.x; my += g.y;
          if (d2 < 324) { sx -= dx / (d2 + 1) * 18; sy -= dy / (d2 + 1) * 18; }
        }
      }
      let fx = sx * .05, fy = sy * .05;
      if (cnt) { fx += (ax / cnt - f.vx) * .05 + (mx / cnt - f.x) * .0008; fy += (ay / cnt - f.vy) * .05 + (my / cnt - f.y) * .0008; }
      if (P.in) {
        const dx = f.x - P.x, dy = f.y - P.y, d2 = dx * dx + dy * dy;
        if (d2 < 14400) { const d = Math.sqrt(d2) + .1, k = (1 - d / 120) * .7; fx += dx / d * k; fy += dy / d * k; }
      }
      if (food.length) {
        let best = null, bd = 52900;
        for (const p of food) { const dx = p.x - f.x, dy = p.y - f.y, d2 = dx * dx + dy * dy; if (d2 < bd) { bd = d2; best = p; } }
        if (best) {
          const d = Math.sqrt(bd) + .1; fx += (best.x - f.x) / d * .14; fy += (best.y - f.y) / d * .14;
          if (d < 7 && !best.eaten) { best.eaten = true; f.s = Math.min(1.7, f.s + .04); sound.bloop(f.x / W, .3); }
        }
      }
      if (f.y < top) fy += (top - f.y) * .02;
      if (f.y > bot) fy -= (f.y - bot) * .02;
      f.vx += fx; f.vy += fy;
      const sp = Math.hypot(f.vx, f.vy), max = 2.3 * f.s, min = .7;
      if (sp > max) { f.vx *= max / sp; f.vy *= max / sp; } else if (sp < min) { f.vx *= min / (sp + 1e-3); f.vy *= min / (sp + 1e-3); }
      f.vy *= .98; f.x += f.vx; f.y += f.vy;
      if (f.x < -30) f.x = W + 30; else if (f.x > W + 30) f.x = -30;
    }
    for (const p of food) {
      p.y += .45; p.x += Math.sin(T * 2 + p.ph) * .2;
      const by = bedY(p.x) - 3; if (p.y > by) { p.y = by; p.life--; }
    }
    food = food.filter(p => !p.eaten && p.life > 0);
  }
  function drawFish(a) {
    cx.globalAlpha = a;
    for (const f of fish) {
      const ang = Math.atan2(f.vy, f.vx), Lf = 9 * f.s, [c1, c2] = FISHCOL[f.c];
      cx.save(); cx.translate(f.x, f.y);
      if (f.flop) cx.rotate(Math.sin(T * 20 + f.ph) * .5);
      else { cx.rotate(ang); if (Math.abs(ang) > Math.PI / 2) cx.scale(1, -1); }
      const wig = Math.sin(T * (f.flop ? 25 : 9) + f.ph) * .35;
      cx.fillStyle = c2;
      cx.beginPath(); cx.moveTo(-Lf * .8, 0); cx.lineTo(-Lf * 1.6, -Lf * .5 + wig * Lf * .4); cx.lineTo(-Lf * 1.6, Lf * .5 + wig * Lf * .4); cx.closePath(); cx.fill();
      cx.fillStyle = c1; cx.beginPath(); cx.ellipse(0, 0, Lf, Lf * .36, 0, 0, TAU); cx.fill();
      cx.fillStyle = c2; cx.beginPath(); cx.ellipse(0, -Lf * .13, Lf * .85, Lf * .13, 0, 0, TAU); cx.fill();
      cx.fillStyle = '#0b1620'; cx.beginPath(); cx.arc(Lf * .6, -Lf * .05, Lf * .09, 0, TAU); cx.fill();
      cx.restore();
    }
    cx.fillStyle = '#c99a5b';
    for (const p of food) { cx.beginPath(); cx.arc(p.x, p.y, 2, 0, TAU); cx.fill(); }
    cx.globalAlpha = 1;
  }

  /* ---------- bubbles ---------- */
  function addBubble(x, y, r) { if (bubbles.length < 260) bubbles.push({ x, y, r, vy: -.3, ph: rand(0, TAU) }); }
  function pop(b, byUser) {
    b.dead = true; rings.push({ x: b.x, y: b.y, r: b.r, a: .7 });
    if (byUser) { sound.bloop(b.x / W, clamp(b.r / 6, .4, 1)); }
    else { disturb(b.x, -.15 * b.r); if (Math.random() < .04) sound.bloop(b.x / W, .12); }
  }
  function updateBubbles() {
    if (L.bolha.on) for (const v of vents) if (Math.random() < .09) addBubble(v + rand(-6, 6), bedY(v) - 4, rand(1.5, 6.5));
    const hunt = P.in && (P.moved > 0 || P.down);
    for (const b of bubbles) {
      b.vy = Math.max(b.vy - .025, -(.55 + b.r * .17)); b.y += b.vy * (calm ? .6 : 1);
      b.x += Math.sin(T * 3 + b.ph) * .3; b.r *= 1.0006;
      if (b.y - b.r <= surfaceY(b.x)) pop(b, false);
      else if (hunt) { const dx = b.x - P.x, dy = b.y - P.y, rr = b.r + 9; if (dx * dx + dy * dy < rr * rr) pop(b, true); }
    }
    bubbles = bubbles.filter(b => !b.dead);
    for (const r of rings) { r.r += 1.1; r.a -= .035; }
    rings = rings.filter(r => r.a > 0);
  }
  function drawBubbles(a) {
    cx.lineWidth = 1.2;
    for (const b of bubbles) {
      cx.globalAlpha = a;
      cx.fillStyle = 'rgba(255,255,255,.07)'; cx.strokeStyle = 'rgba(235,250,255,.6)';
      cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, TAU); cx.fill(); cx.stroke();
      if (b.r > 3) { cx.fillStyle = 'rgba(255,255,255,.7)'; cx.beginPath(); cx.arc(b.x - b.r * .35, b.y - b.r * .35, b.r * .22, 0, TAU); cx.fill(); }
    }
    cx.globalAlpha = 1;
  }
  function drawRings() {
    cx.lineWidth = 1;
    for (const r of rings) { cx.strokeStyle = `rgba(235,250,255,${r.a})`; cx.beginPath(); cx.arc(r.x, r.y, r.r, 0, TAU); cx.stroke(); }
  }

  /* ---------- splashes ---------- */
  function splash(x, y, n, power) { for (let i = 0; i < n; i++) drops.push({ x: x + rand(-6, 6), y: y - 2, vx: rand(-2.2, 2.2), vy: -rand(2, power + 3) }); }
  function updateDrops() {
    for (const d of drops) {
      d.vy += .25; d.x += d.vx; d.y += d.vy;
      if (d.vy > 0 && d.y > surfaceY(d.x)) { d.dead = true; disturb(d.x, d.vy * .35); }
    }
    drops = drops.filter(d => !d.dead && d.y < H);
  }
  function drawDrops() {
    cx.fillStyle = 'rgba(225,245,255,.85)';
    for (const d of drops) { cx.beginPath(); cx.arc(d.x, d.y, 1.8, 0, TAU); cx.fill(); }
  }

  /* ---------- a word the sea does not know leaves in a bottle ---------- */
  function sendBottle(word) {
    bottles.push({ word, x: W * .3, y: waterY - 90, vy: 0, a: -.6, age: 0 });
    if (bottles.length > 5) bottles.shift();
  }
  function updateBottles() {
    for (const b of bottles) {
      const s = surfaceY(b.x);
      b.age++;
      if (b.y < s - 1 && !b.wet) { b.vy += .22; b.y += b.vy; if (b.y >= s) { b.wet = true; disturb(b.x, 12); splash(b.x, s, 9, 4); sound.splash(.4); } }
      else { b.wet = true; b.y = s; b.x += .55; }
      const slope = (surfaceY(b.x + 14) - surfaceY(b.x - 14)) / 28;
      b.a += (Math.atan(slope) - .25 - b.a) * .06;
    }
    bottles = bottles.filter(b => b.x < W + 90);
  }
  function drawBottles() {
    for (const b of bottles) {
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a);
      cx.fillStyle = '#f3e3b8'; cx.beginPath(); cx.roundRect(-14, -5, 22, 10, 2); cx.fill();
      cx.fillStyle = 'rgba(150,225,190,.42)'; cx.strokeStyle = 'rgba(225,255,240,.85)'; cx.lineWidth = 1.4;
      cx.beginPath(); cx.moveTo(-20, -9); cx.lineTo(9, -9); cx.quadraticCurveTo(16, -8, 18, -4); cx.lineTo(27, -4); cx.lineTo(27, 4); cx.lineTo(18, 4);
      cx.quadraticCurveTo(16, 8, 9, 9); cx.lineTo(-20, 9); cx.quadraticCurveTo(-24, 9, -24, 5); cx.lineTo(-24, -5); cx.quadraticCurveTo(-24, -9, -20, -9); cx.closePath(); cx.fill(); cx.stroke();
      cx.fillStyle = '#b07a45'; cx.fillRect(26, -3.5, 7, 7);
      cx.restore();
      if (W < 500) continue; // on a phone the sky is full of text already
      cx.font = '600 17px "Bricolage Grotesque", system-ui, sans-serif'; cx.textAlign = 'center';
      cx.fillStyle = rgba(ink); cx.fillText(b.word, clamp(b.x, 50, W), b.y - 22);
    }
  }

  /* ---------- barco: a xávega boat with an eye on the prow ---------- */
  function updateBoat() {
    const s = (surfaceY(boat.x + 28) - surfaceY(boat.x - 28)) / 56;
    boat.vx += -s * .12 + .002; boat.vx *= .985;
    if (P.in) { const dx = boat.x - P.x, dy = boat.y - P.y; if (Math.abs(dx) < 70 && Math.abs(dy) < 60) boat.vx += (dx > 0 ? 1 : -1) * .06; }
    boat.x += boat.vx;
    if (boat.x > W + 130) boat.x = -130; else if (boat.x < -130) boat.x = W + 130;
    boat.a += (Math.atan(s) - boat.a) * .15;
    boat.y = surfaceY(boat.x);
    if (Math.random() < .08) disturb(boat.x - 40, .5);
  }
  function drawBoat(a) {
    const sc = clamp(W / 1200, .6, 1.1);
    cx.save(); cx.globalAlpha = a; cx.translate(boat.x, boat.y + 2); cx.rotate(boat.a); cx.scale(sc, sc);
    cx.strokeStyle = '#2b1d12'; cx.lineWidth = 2.5;
    cx.beginPath(); cx.moveTo(-6, -14); cx.lineTo(-6, -82); cx.stroke();
    cx.fillStyle = '#efe6d2'; cx.beginPath(); cx.moveTo(-3, -78); cx.lineTo(-3, -20); cx.lineTo(40 + Math.sin(T * 1.3) * 3, -24); cx.closePath(); cx.fill();
    cx.fillStyle = '#d6402f'; cx.beginPath(); cx.moveTo(-6, -82); cx.lineTo(10, -78); cx.lineTo(-6, -74); cx.fill();
    cx.fillStyle = '#1f5fa8'; cx.beginPath(); cx.moveTo(-60, -12); cx.lineTo(66, -22); cx.lineTo(44, 10); cx.lineTo(-46, 10); cx.lineTo(-62, -2); cx.closePath(); cx.fill();
    cx.fillStyle = '#f2c230'; cx.beginPath(); cx.moveTo(-60, -12); cx.lineTo(66, -22); cx.lineTo(63, -17); cx.lineTo(-60, -7); cx.closePath(); cx.fill();
    cx.fillStyle = '#d6402f'; cx.beginPath(); cx.moveTo(-60, -7); cx.lineTo(63, -17); cx.lineTo(60, -12); cx.lineTo(-61, -3); cx.closePath(); cx.fill();
    cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(46, -5, 6, 4, -.1, 0, TAU); cx.fill();
    cx.fillStyle = '#111'; cx.beginPath(); cx.arc(47.5, -5, 2.2, 0, TAU); cx.fill();
    cx.restore();
  }

  /* ---------- sal + luz ---------- */
  function drawSparks(a) {
    cx.globalAlpha = a; cx.strokeStyle = '#fffbe8'; cx.lineWidth = 1;
    for (const s of sparks) {
      const x = s.x * W + Math.sin(T * .2 + s.ph) * 10, top = surfaceY(x) + 6, y = top + s.y * (bedY(x) - top - 10);
      const tw = Math.max(0, Math.sin(T * 2.4 + s.ph * 3)); if (tw < .05 || y < top) continue;
      const r = 1 + tw * 2.5; cx.globalAlpha = a * tw;
      cx.beginPath(); cx.moveTo(x - r, y); cx.lineTo(x + r, y); cx.moveTo(x, y - r); cx.lineTo(x, y + r); cx.stroke();
    }
    cx.globalAlpha = 1;
  }
  function drawPlankton(a) {
    cx.globalCompositeOperation = 'lighter';
    for (const p of plankton) {
      const x = (p.x * W + T * 4 + Math.sin(T * .5 + p.ph) * 14) % (W + 20) - 10;
      const top = surfaceY(Math.max(0, x)) + 4, y = top + p.y * (bedY(Math.max(0, x)) - top - 6);
      if (P.in) { const dx = x - P.x, dy = y - P.y; if (dx * dx + dy * dy < 7200) p.g = 1; }
      for (const f of drops) if (Math.abs(f.x - x) < 30) p.g = Math.max(p.g, .6);
      p.g *= .975; if (Math.random() < .0015) p.g = .8;
      const g = .1 + p.g * .9;
      cx.fillStyle = `rgba(120,240,255,${g * a * .9})`; cx.beginPath(); cx.arc(x, y, 1.6, 0, TAU); cx.fill();
      if (p.g > .05) { cx.fillStyle = `rgba(70,200,255,${p.g * a * .16})`; cx.beginPath(); cx.arc(x, y, 7, 0, TAU); cx.fill(); }
    }
    cx.globalCompositeOperation = 'source-over';
  }

  /* ---------- pointer ---------- */
  const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top - cam]; };
  function move(e) {
    const [nx, ny] = local(e);
    if (P.in) {
      P.vx = nx - P.x; P.vy = ny - P.y;
      const wasBelow = P.y > surfaceY(P.x), isBelow = ny > surfaceY(nx);
      if (wasBelow !== isBelow) {
        disturb(nx, clamp(P.vy * .5, -14, 14));
        if (Math.abs(P.vy) > 4) { splash(nx, surfaceY(nx), Math.min(12, Math.abs(P.vy) * .5 | 0), Math.abs(P.vy) * .25); sound.splash(.35); }
      } else if (Math.abs(ny - surfaceY(nx)) < 14) disturb(nx, P.vx * .04 + P.vy * .1);
      if (L.bolha.on && isBelow && Math.random() < .3) addBubble(nx + rand(-4, 4), ny, rand(1.5, 3.5));
    }
    P.x = nx; P.y = ny; P.in = true; P.moved = 8;
  }
  function press(e) {
    [P.x, P.y] = local(e); P.in = P.down = true; P.moved = 8;
    const s = surfaceY(P.x);
    if (P.y < s - 90) return; // the sky does not splash
    onTouch();
    if (L.barco.on && Math.abs(P.x - boat.x) < 70 && P.y > boat.y - 90 && P.y < boat.y + 20) { boat.vx += P.x < boat.x ? 2 : -2; sound.horn(); return; }
    if (P.y < s + 40) { disturb(P.x, 18); splash(P.x, s, 16, 6); sound.splash(.8); return; }
    if (L.peixe.on) for (let i = 0; i < 6; i++) food.push({ x: P.x + rand(-12, 12), y: P.y + rand(-6, 6), ph: rand(0, TAU), life: 260 });
    if (L.bolha.on) for (let i = 0; i < 7; i++) addBubble(P.x + rand(-10, 10), P.y + rand(-4, 8), rand(2, 7));
  }
  const leave = () => { P.in = P.down = false; };
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerdown', press);
  cv.addEventListener('pointerup', e => { P.down = false; if (e.pointerType !== 'mouse') leave(); });
  cv.addEventListener('pointercancel', leave);
  cv.addEventListener('pointerleave', leave);

  /* ---------- simulation step (fixed 60 Hz) ---------- */
  function step() {
    T += 1 / 60;
    for (const k of KEYS) L[k].k += ((L[k].on ? 1 : 0) - L[k].k) * .04;
    waterY = lerp(waterY, targetLevel(), .02);
    for (let i = 0; i < N; i++) { vs[i] += -.02 * hs[i] - .02 * vs[i]; hs[i] += vs[i]; }
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 1; i < N - 1; i++) { lD[i] = .22 * (hs[i] - hs[i - 1]); rD[i] = .22 * (hs[i] - hs[i + 1]); }
      for (let i = 1; i < N - 1; i++) { vs[i - 1] += lD[i]; vs[i + 1] += rD[i]; hs[i - 1] += lD[i]; hs[i + 1] += rD[i]; }
    }
    const depthF = clamp((H * .9 - waterY) / (H * .3), .12, 1), A = (calm ? 3 : 7) * depthF;
    for (let i = 0; i < N; i++) SY[i] = waterY + swell(i * COL, A) + hs[i];
    if (Math.random() < .06) disturb(rand(0, W), rand(-1.2, 1.2));
    if (L.alga.k > .01) updateKelp();
    if (L.peixe.k > .01) updateFish();
    updateBubbles();
    updateBottles();
    if (L.barco.k > .01) updateBoat();
    updateDrops();
    P.vx *= .85; P.vy *= .85; if (P.moved > 0) P.moved--;
  }

  /* ---------- render ---------- */
  let ink = LIGHT, water = null;
  function render() {
    const h = hourNow(), lz = L.luz.k * depth, now = palette(h), night = palette(0);
    const dim = c => mix(now[c], night[c], lz * .85);
    const skyT = dim('skyTop'), skyB = dim('skyLow'), wT = dim('waterTop'), wB = dim('waterDeep');
    ink = lz > .4 ? LIGHT : now.ink;
    const day = daylight(h) * (1 - lz * .9);
    const horizon = waterY;
    cx.save(); cx.translate(0, cam);

    const sky = cx.createLinearGradient(0, -cam, 0, horizon);
    sky.addColorStop(0, rgba(skyT)); sky.addColorStop(GLOW.at, rgba(mix(skyT, skyB, GLOW.share))); sky.addColorStop(1, rgba(skyB));
    cx.fillStyle = sky; cx.fillRect(0, -cam, W, horizon + cam + 30);

    if (day < .9) {
      for (const s of stars) {
        const y = s.y * (horizon + cam) * .92 - cam;
        cx.fillStyle = `rgba(255,255,255,${(1 - day) * (.45 + .55 * Math.sin(T * 1.7 + s.ph)) * .8})`;
        cx.fillRect(s.x * W, y, s.r, s.r);
      }
    }
    /* sun */
    let lightX = W * .7;
    const sp = (h - 6.5) / 13;
    if (sp > -.05 && sp < 1.05 && lz < .95) {
      const sx = W * (.1 + .8 * sp), sy = horizon - Math.sin(clamp(sp, 0, 1) * Math.PI) * horizon * .72 + 10;
      const low = 1 - Math.sin(clamp(sp, 0, 1) * Math.PI);
      const col = mix([255, 244, 214], [255, 160, 100], low);
      const g = cx.createRadialGradient(sx, sy, 4, sx, sy, 110);
      g.addColorStop(0, rgba(col, .5 * (1 - lz))); g.addColorStop(1, rgba(col, 0));
      cx.fillStyle = g; cx.fillRect(sx - 110, sy - 110, 220, 220);
      cx.fillStyle = rgba(col, 1 - lz); cx.beginPath(); cx.arc(sx, sy, 22, 0, TAU); cx.fill();
      lightX = sx;
    }
    /* moon, with today's real phase */
    const mp = h >= 19.5 ? (h - 19.5) / 11 : h < 6.5 ? (h + 4.5) / 11 : -1;
    if (mp >= 0) {
      const mx = W * (.12 + .76 * mp), my = horizon - Math.sin(mp * Math.PI) * horizon * .66 + 14, ph = moonPhase(), r = 16;
      cx.fillStyle = '#e9eef5'; cx.beginPath(); cx.arc(mx, my, r, 0, TAU); cx.fill();
      const off = 2 * r * (ph < .5 ? ph * 2 : (1 - ph) * 2);
      cx.fillStyle = rgba(mix(skyT, skyB, clamp(my / horizon, 0, 1)));
      cx.beginPath(); cx.arc(ph < .5 ? mx - off : mx + off, my, r + .5, 0, TAU); cx.fill();
      if (day < .2) lightX = mx;
    }

    /* back swell */
    cx.fillStyle = rgba(mix(wT, skyB, .25), .55);
    cx.beginPath(); cx.moveTo(0, H);
    for (let i = 0; i < N; i++) cx.lineTo(i * COL, SY[i] - 7 + 3 * Math.sin(i * COL * .02 + T * 1.1));
    cx.lineTo(W, H); cx.closePath(); cx.fill();
    /* water body */
    const wg = cx.createLinearGradient(0, horizon - 10, 0, H);
    wg.addColorStop(0, rgba(wT)); wg.addColorStop(1, rgba(wB));
    cx.fillStyle = wg;
    cx.beginPath(); cx.moveTo(0, H);
    for (let i = 0; i < N; i++) cx.lineTo(i * COL, SY[i]);
    cx.lineTo(W, H); cx.closePath(); cx.fill();
    /* glitter under the sun or moon */
    const glow = Math.max(day, (1 - day) * .35) * (1 - lz);
    if (glow > .05) {
      cx.lineWidth = 1.4;
      for (let i = 0; i < 22; i++) {
        const gx = lightX + Math.sin(i * 12.9898) * W * .09 + Math.sin(T * .7 + i) * 6, a = Math.max(0, Math.sin(T * 3.3 + i * 2.1)) * .7 * glow;
        if (a < .03) continue;
        const gy = surfaceY(clamp(gx, 0, W)) + 3 + (i % 6) * 5;
        cx.strokeStyle = `rgba(255,248,225,${a})`; cx.beginPath(); cx.moveTo(gx - 6, gy); cx.lineTo(gx + 6, gy); cx.stroke();
      }
    }
    /* light shafts */
    if (day > .15) {
      for (let i = 0; i < 6; i++) {
        const x0 = W * (.06 + i * .17) + Math.sin(T * .1 + i) * 40, dx = (x0 - lightX) * .35, a = .07 * day * (.6 + .4 * Math.sin(T * .4 + i * 1.7));
        const g = cx.createLinearGradient(0, horizon, 0, H * .9);
        g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        cx.fillStyle = g; cx.beginPath(); cx.moveTo(x0 - 18, horizon + 6); cx.lineTo(x0 + 18, horizon + 6); cx.lineTo(x0 + 80 + dx, H); cx.lineTo(x0 - 30 + dx, H); cx.closePath(); cx.fill();
      }
    }
    /* sand */
    const sand = mix([22, 30, 40], [190, 166, 122], day * .8 + .1);
    const bg = cx.createLinearGradient(0, H * .86, 0, H);
    bg.addColorStop(0, rgba(sand)); bg.addColorStop(1, rgba(mix(sand, [0, 0, 0], .45)));
    cx.fillStyle = bg; cx.beginPath(); cx.moveTo(0, H);
    for (let x = 0; x <= W + 12; x += 12) cx.lineTo(x, bedY(x));
    cx.lineTo(W, H); cx.closePath(); cx.fill();
    cx.fillStyle = rgba(mix(sand, [0, 0, 0], .3));
    for (const p of pebbles) { cx.beginPath(); cx.ellipse(p.x, bedY(p.x) + p.dy, p.r * 1.4, p.r, p.t, 0, TAU); cx.fill(); }

    if (L.alga.k > .01) drawKelp(day, L.alga.k);
    if (L.sal.k > .01) drawSparks(L.sal.k);
    if (lz > .01) drawPlankton(lz);
    if (L.peixe.k > .01) drawFish(L.peixe.k);
    drawBubbles(1);

    /* depth haze */
    const fog = cx.createLinearGradient(0, horizon, 0, H);
    fog.addColorStop(0, rgba(wB, 0)); fog.addColorStop(1, rgba(wB, .45));
    cx.fillStyle = fog; cx.fillRect(0, horizon - 20, W, H - horizon + 20);

    drawRings();
    if (L.barco.k > .01) drawBoat(L.barco.k);
    drawBottles();
    drawDrops();
    cx.strokeStyle = `rgba(255,255,255,${.25 + day * .2})`; cx.lineWidth = 1.5;
    cx.beginPath(); for (let i = 0; i < N; i++) i ? cx.lineTo(i * COL, SY[i]) : cx.moveTo(0, SY[0]); cx.stroke();
    cx.restore();

    /* the page below the canvas goes on in the colour the water has at its edge */
    const t = clamp((H - cam - horizon) / (H - horizon), 0, 1);
    const edge = mix(mix(wT, wB, t), wB, .45 * t);
    water = { edge: rgba(edge), deep: rgba(wB) };
    if (cam > 0) { // so nothing is cut off where the canvas ends
      const g = cx.createLinearGradient(0, H * .84, 0, H);
      g.addColorStop(0, rgba(edge, 0)); g.addColorStop(1, rgba(edge));
      cx.fillStyle = g; cx.fillRect(0, H * .84, W, H * .16);
    }
    show();
  }

  /* ---------- camera and loop ---------- */
  function placeCamera() {
    const e = depth * depth * (3 - 2 * depth);
    cam = Math.round(H * (LANDING_SURFACE - SURFACE) * (1 - e));
  }
  let visible = true, last = 0, acc = 0, raf = 0;
  const still = () => calm && depth === 0 && target === 0; // reduced motion: the landing page is a picture
  function frame(now) {
    acc += Math.min(100, now - last); last = now;
    let n = 0;
    while (acc >= 1000 / 60 && n < 3) { step(); acc -= 1000 / 60; n++; }
    if (n === 3) acc = 0;
    if (depth !== target) { depth = target > depth ? Math.min(target, depth + n / 95) : Math.max(target, depth - n / 70); placeCamera(); }
    render();
    schedule();
  }
  function schedule() {
    cancelAnimationFrame(raf);
    if (visible && !still()) raf = requestAnimationFrame(frame);
  }
  function show() { onFrame({ T, ink: rgba(ink), water, moving: !still() }); }

  new ResizeObserver(resize).observe(cv);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); schedule(); }).observe(cv);
  setInterval(() => { if (still()) render(); }, 60000); // the sky still follows the clock
  resize();
  if (!calm) for (let i = 0; i < 90; i++) step();
  render();

  return {
    has: k => L[k].on,
    set(k, on) {
      if (L[k].on === on) return;
      L[k].on = on;
      if (on && k === 'barco') { boat.x = -110; boat.vx = 1.4; }
      if (on && k === 'bolha') for (const v of vents) for (let i = 0; i < 5; i++) addBubble(v + rand(-10, 10), bedY(v) - rand(4, 40), rand(2, 7));
      if (k === 'agua') disturb(W / 2, on ? -10 : 10);
      sound.pluck((KEYS.indexOf(k) + 1) / 8);
    },
    sendBottle,
    dive(down) {
      target = down ? 1 : 0;
      if (calm) { depth = target; placeCamera(); render(); }
      last = performance.now(); schedule();
    },
    // Where something floating at the fraction f of the width sits on screen.
    float(f) {
      const x = f * W;
      return { x, y: surfaceY(x) + cam, a: Math.atan((surfaceY(x + 16) - surfaceY(x - 16)) / 32) };
    },
  };
}
