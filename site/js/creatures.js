// Everything that lives in the sea or floats on it, except the kelp, the fish
// and the boat (sea.js). One entry per word:
//   layer    'back' behind the fish, 'front' before them, 'top' on the surface
//   enter()  the word was just switched on
//   update() one step, 60 a second
//   draw()   everything faces right; at() turns it round
//   touch(x, y)  the visitor touched the sea there; true if it was meant for this
//   swims    may drift back when the sea gets full (sea.back: 0 near, 1 far)
//   things   the parts that have a place (x, y), so a resized window can move them
//
// They do not know each other's insides. They meet through `sea`: scare() and
// lure() for the fish, and `spot`, where the others leave their place.
import { sound } from './sound.js';

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const some = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const near = (o, x, y, r) => Math.hypot(o.x - x, o.y - y) < Math.max(26, r); // 26: a finger is not a needle

export function createCreatures(cx, sea) {
  const few = sea.W < 700; // a phone shows fewer of each
  const spot = {}; // where to find whom: spot.polvo = { x, y }
  const size = () => clamp(sea.W / 1100, .62, 1.1);
  const there = k => (sea.on(k) ? spot[k] : null);
  const far = (a, b) => (b ? Math.hypot(a.x - b.x, a.y - b.y) : Infinity);
  const nearest = (o, list, max = Infinity) => {
    let best = null;
    for (const p of list) { const d = far(o, p); if (d < max) { max = d; best = p; } }
    return best;
  };
  const inside = () => rand(sea.W * .08, sea.W * .92);
  const depthAt = f => { const x = sea.W / 2, s = sea.surfaceY(x); return s + (sea.bedY(x) - s) * f; };

  /* ---------- drawing ---------- */
  const E = (c, x, y, rx, ry = rx, r = 0) => { cx.fillStyle = c; cx.beginPath(); cx.ellipse(x, y, Math.abs(rx), Math.abs(ry), r, 0, TAU); cx.fill(); };
  const S = (c, d) => { cx.fillStyle = c; cx.fill(path(d)); };
  const line = (c, w, d) => { cx.strokeStyle = c; cx.lineWidth = w; cx.stroke(path(d)); };
  const paths = new Map(); // shapes that never change are read only once
  const path = d => { let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); return p; };
  // Soft light: a colour as "r,g,b" or "h,s%,l%" that fades to nothing.
  const glow = (x, y, r, a, colour, kind = 'rgba') => {
    const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `${kind}(${colour},${a})`); g.addColorStop(1, `${kind}(${colour},0)`);
    cx.globalCompositeOperation = 'lighter'; cx.fillStyle = g; cx.fillRect(x - r, y - r, 2 * r, 2 * r); cx.globalCompositeOperation = 'source-over';
  };
  const eye = (x, y, r = 2) => { E('#fff', x, y, r * 1.5); E('#0b1620', x + r * .4, y, r * .85); };
  function at(o, draw, s = size() * (1 - .4 * (sea.back || 0))) {
    cx.save(); cx.translate(o.x, o.y - sea.hop(o.x)); cx.rotate((o.a ?? 0) * (o.dir < 0 ? -1 : 1));
    cx.scale((o.dir ?? 1) * s * (o.s ?? 1), s * (o.s ?? 1)); cx.lineCap = cx.lineJoin = 'round';
    draw(); cx.restore();
  }

  /* ---------- moving ---------- */
  const swimmer = (f = rand(.2, .8), more = {}) => ({ x: inside(), y: depthAt(f), vx: rand(-.5, .5), vy: 0, dir: 1, a: 0, w: 0, tx: 0, ty: 0, ph: rand(0, TAU), ...more });
  // The one of a few random places that is furthest from all the others.
  function roomiest(place, others, tries = 5) {
    let best, most = -1;
    for (let i = 0; i < tries; i++) {
      const p = place(), free = Math.min(...others.map(q => Math.hypot(p[0] - q[0], p[1] - q[1])), 1e6);
      if (free > most) { most = free; best = p; }
    }
    return best;
  }
  // Those that stay where they are look for a free patch of sand, a new one each time.
  const settled = {}; // by word
  function settle(word, list) {
    const others = Object.entries(settled).filter(([k]) => k !== word && sea.on(k)).flatMap(([, l]) => l.map(o => [o.x, 0]));
    settled[word] = [];
    for (const o of list) { [o.x] = roomiest(() => [inside(), 0], [...others, ...settled[word].map(p => [p.x, 0])], 12); settled[word].push(o); }
  }
  const swimmers = new Set();
  // Swims to the goal, or wherever it likes. Without water it lies on the sand.
  function swim(o, { max = .8, turn = .02, goal, pad = 30, from = 0, to = 1 } = {}) {
    max *= 1 - .35 * (sea.back || 0); o.seen = sea.T; swimmers.add(o);
    const top = sea.surfaceY(o.x), bed = sea.bedY(o.x), room = bed - top;
    if (o.stuck = room < 40) {
      o.vy = Math.min(o.vy + .35, 7); o.vx *= .9; o.x += o.vx; o.y += o.vy; o.a = Math.sin(sea.T * 9 + o.ph) * .12;
      if (o.y > bed - 6) { o.y = bed - 6; o.vy = Math.random() < .01 ? -rand(2, 4) : 0; }
      return;
    }
    pad = Math.min(pad, room * .35);
    if (!goal) {
      if (--o.w < 0 || Math.hypot(o.tx - o.x, o.ty - o.y) < 40) {
        // Of a few places it might like, the one with most room around it.
        const [x, y] = roomiest(() => [inside(), top + room * rand(from, to)], [...swimmers].filter(s => s !== o && sea.T - s.seen < 1).flatMap(s => [[s.x, s.y], [s.tx, s.ty]]));
        o.tx = x; o.ty = y; o.w = rand(240, 700);
      }
      goal = { x: o.tx, y: o.ty };
    }
    const dx = goal.x - o.x, dy = goal.y - o.y, d = Math.hypot(dx, dy) || 1;
    o.vx += dx / d * turn; o.vy += dy / d * turn;
    if (o.y < top + pad) o.vy += (top + pad - o.y) * .004 + turn;
    if (o.y > bed - pad) o.vy -= (o.y - bed + pad) * .004 + turn;
    o.vx += clamp((20 - o.x) * .004, 0, .3) - clamp((o.x - sea.W + 20) * .004, 0, .3); // nobody is chased out of the picture
    const v = Math.hypot(o.vx, o.vy); if (v > max) { o.vx += (o.vx * max / v - o.vx) * .1; o.vy += (o.vy * max / v - o.vy) * .1; }
    o.x += o.vx; o.y = Math.min(o.y + o.vy, bed - 4);
    face(o);
    o.a += (clamp(Math.atan2(o.vy, Math.abs(o.vx) + .3), -.6, .6) - o.a) * .06;
  }
  // Turns to where it is going, and always finishes the turn.
  function turn(o, rate = .1, from = .12) {
    if (Math.abs(o.vx) > from) o.to = Math.sign(o.vx);
    o.dir += ((o.to ?? Math.sign(o.dir)) - o.dir) * rate;
  }
  function face(o) {
    turn(o);
    o.x = clamp(o.x, -200, sea.W + 200);
  }
  // Pushes o away from (x, y).
  const push = (o, x, y, power) => { const d = Math.hypot(o.x - x, o.y - y) || 1; o.vx += (o.x - x) / d * power; o.vy += (o.y - y) / d * power; };
  // Falls to the sand and stays there.
  const sink = (o, lift = 0, speed = 3) => { const by = sea.bedY(o.x) - lift; o.y = o.y < by - speed ? o.y + speed : by; };
  // Rides on the water, pushed by slope and wind.
  function float(o, { slide = .1, drag = .97, wind = .03 } = {}) {
    const slope = (sea.surfaceY(o.x + 16) - sea.surfaceY(o.x - 16)) / 32;
    o.vx = (o.vx + slope * slide + sea.wind * wind) * drag; o.x += o.vx;
    if (o.x < -60) o.x = sea.W + 60; else if (o.x > sea.W + 60) o.x = -60;
    o.y = sea.surfaceY(o.x); o.a += (Math.atan(slope) - o.a) * .15;
  }
  const bed = (n, f) => some(n, i => ({ x: sea.W * (i + rand(.25, .75)) / n, y: 0, dir: Math.random() < .5 ? -1 : 1, ph: rand(0, TAU), ...f?.(i) }));

  const C = {};

  /* ---------- on the sea bed ---------- */
  {
    const o = { x: sea.W * .24, y: sea.H, vx: 0, dir: 1, ink: 0, jet: 0, ph: 0 };
    let puffs = [];
    const spit = away => {
      if (o.ink > 0) return;
      o.ink = 260; o.jet = 55; o.vx = away * 4.5; sound.glide(180, 60, .35, .2);
      for (let i = 0; i < 16; i++) puffs.push({ x: o.x + rand(-12, 12), y: o.y - rand(10, 40), vx: -away * rand(0, 1.2), vy: rand(-.6, .2), r: rand(6, 14), a: .75 });
    };
    C.polvo = {
      layer: 'front', things: [o],
      enter() { o.y = sea.surfaceY(o.x); },
      update() {
        const shark = there('tubarao');
        if (far(o, shark) < 130) spit(o.x < shark.x ? -1 : 1);
        if (o.ink > 0) o.ink--;
        if (o.jet > 0) { o.jet--; o.vx *= .97; } else {
          const goal = there('concha') ?? there('tesouro'), tx = goal ? goal.x - 52 * size() : sea.W * (.5 + .38 * Math.sin(sea.T * .05 + 4));
          o.vx += (clamp((tx - o.x) * .01, -.55, .55) - o.vx) * .04;
        }
        o.x = clamp(o.x + o.vx, 30, sea.W - 30); face(o);
        sink(o, o.jet > 0 ? Math.sin(o.jet / 55 * Math.PI) * 50 : 0, 4);
        for (const p of puffs) { p.x += p.vx; p.y += p.vy; p.vx *= .96; p.r += .22; p.y = Math.max(p.y, sea.surfaceY(p.x) + p.r + 4); p.a -= .0034; }
        puffs = puffs.filter(p => p.a > 0);
        if (puffs.length) sea.scare(puffs[0].x, puffs[0].y, 130, .8);
        sea.scare(o.x, o.y - 20, 70, .3);
        spot.polvo = o;
      },
      draw() {
        const w = Math.sin(sea.T * 2), jet = o.jet > 0, fast = Math.abs(o.vx) > .1 ? 6 : 1.6;
        for (const p of puffs) { cx.globalAlpha = C.polvo.k * p.a; E('#160b24', p.x, p.y, p.r); }
        cx.globalAlpha = C.polvo.k;
        at(o, () => {
          for (let i = 0; i < 6; i++) {
            const f = i - 2.5, m = Math.sin(sea.T * fast + i * 1.1) * 4, back = jet ? -Math.sign(f || 1) * 8 : 0;
            cx.strokeStyle = i % 2 ? '#c2476b' : '#d9587c'; cx.lineWidth = 7; cx.beginPath(); cx.moveTo(f * 5, -16);
            cx.quadraticCurveTo(f * 13 + back, -10 + m * .6, f * 12 + back, -2 + (jet ? 14 : 0)); cx.lineWidth = 5;
            cx.quadraticCurveTo(f * 14 + back, 3 + (jet ? 20 : 0), f * 17 + m + back, -4 + (jet ? 24 : 0) - Math.abs(m)); cx.stroke();
          }
          E('#d9587c', -2, -36 + w, 19, 22 - w, -.12); E('#d9587c', 0, -20, 15, 10);
          E('#e98aa3', -9, -47 + w, 4, 3); E('#e98aa3', 0, -51 + w, 2.5, 2); E('#e98aa3', -13, -38 + w, 2, 2.5);
          eye(4, -25, 3.4); eye(13, -26, 3);
          line('#7d2443', 1.6, jet ? 'M8-15q2-3 5 0' : 'M6-16q3 3 7 0');
        });
      },
      touch(x, y) { if (!near(o, x, y + 28 * size(), 42 * size())) return false; spit(x < o.x ? 1 : -1); return true; },
    };
  }
  {
    const o = { x: sea.W * .66, y: sea.H, open: 0, want: 0, t: 200, dir: 1 };
    const set = open => { if (open && !o.want) { for (let i = 0; i < 5; i++) sea.addBubble(o.x + rand(-8, 8), o.y - 12, rand(1.5, 4)); sound.bloop(.7, .7); } o.want = open ? 1 : 0; o.t = open ? 240 : rand(260, 520); };
    C.concha = {
      layer: 'back', things: [o],
      enter() { settle('concha', [o]); o.y = sea.surfaceY(o.x); },
      update() {
        sink(o, 0, 2.4);
        if (--o.t < 0) set(!o.want);
        o.open += (o.want - o.open) * .08;
        if (o.open > .5 && sea.dark > .3) sea.lure(o.x, o.y - 40, 240, .03);
        spot.concha = o;
      },
      draw() {
        at(o, () => {
          const up = o.open;
          if (up > .1) {
            cx.save(); cx.translate(-22, -6); cx.rotate(-up * .75); cx.translate(22, 6); fan(-1, '#f0c3a8', '#c98a6c'); cx.restore();
            E('#8d4a4a', 0, -7, 19 * up, 5 * up);
            if (sea.dark > .1) glow(2, -11, 58, .65 * sea.dark * up, '255,240,210');
            E('#fdf6ea', 2, -10, 5.5); E('#fff', .5, -12, 1.8);
          } else fan(-1, '#f0c3a8', '#c98a6c');
          fan(1, '#f6d5bf', '#c98a6c');
        });
      },
      touch(x, y) { if (!near(o, x, y + 8, 28 * size())) return false; set(!o.want); return true; },
    };
    function fan(side, c, rib) {
      S(c, side < 0 ? 'M-24-6C-22-26-8-32 0-32S22-26 24-6Z' : 'M-24-6C-20 5-8 8 0 8S20 5 24-6Z');
      line(rib, 1.4, side < 0 ? 'M-15-8L-10-27M-5-8L-3-30M5-8L3-30M15-8L10-27' : 'M-14-4L-9 4M-5-4L-3 6M5-4L3 6M14-4L9 4');
    }
  }
  {
    const list = bed(few ? 2 : 3, i => ({ s: [1, .7, .85][i], c: ['#f08a4b', '#e2607a', '#f3b94d'][i], spin: 0, up: 0, vy: 0, a: 0 }));
    C.estrela = {
      layer: 'back', things: list,
      enter() { settle('estrela', list); for (const o of list) o.y = sea.surfaceY(o.x); },
      update() {
        for (const o of list) {
          o.up += o.vy; o.vy -= .1; if (o.up <= 0) { o.up = 0; o.vy = 0; o.spin *= .8; }
          o.a += o.spin + Math.sin(sea.T * .4 + o.ph) * .002; sink(o, 6 * size() + o.up, 6);
        }
      },
      draw() {
        for (const o of list) at(o, () => {
          S(o.c, 'M0-20C3-9 6-7 19-6 10 1 8 4 12 16 3 10-3 10-12 16-8 4-10 1-19-6-6-7-3-9 0-20Z');
          for (let i = 0; i < 5; i++) { const t = i * TAU / 5 - TAU / 4; E('rgba(255,255,255,.45)', Math.cos(t) * 9, Math.sin(t) * 9, 1.4); }
          E('#0b1620', -3, -1, 1.3); E('#0b1620', 3, -1, 1.3); line('#7a2d17', 1.1, 'M-2.500 3q2.500 2.500 5 0');
        });
      },
      touch(x, y) { const o = list.find(o => near(o, x, y, 22 * size())); if (!o) return false; o.vy = 4; o.spin = .2; sound.bloop(o.x / sea.W, .8); return true; },
    };
  }
  {
    const o = { x: sea.W * .8, y: sea.H, vx: 0, dir: 1, want: 0, snap: 0 };
    C.caranguejo = {
      layer: 'front', things: [o],
      enter() { o.y = sea.surfaceY(o.x); },
      update() {
        const P = sea.P, low = sea.bedY(o.x) - 30, meal = nearest(o, sea.food.filter(p => p.y > low), 420), trash = nearest(o, (sea.on('lixo') ? C.lixo.things : []).filter(p => !p.gone && p.y > low - 20), 900);
        const prey = meal ?? trash;
        if (P.in && Math.hypot(P.x - o.x, P.y - o.y) < 80) { o.want = o.x < P.x ? -2.4 : 2.4; o.snap = 30; }
        else if (prey) { o.want = clamp((prey.x - o.x) * .05, -1.5, 1.5); if (Math.abs(prey.x - o.x) < 14) { o.snap = 24; if (meal) meal.eaten = true; else C.lixo.collect(trash); } }
        else if (Math.random() < .012) o.want = [0, 0, -1.1, 1.1][Math.random() * 4 | 0];
        if (o.x < 40) o.want = Math.max(o.want, 1); else if (o.x > sea.W - 40) o.want = Math.min(o.want, -1);
        o.vx += (o.want - o.vx) * .15; o.x += o.vx; if (o.snap > 0) o.snap--; sink(o);
      },
      draw() {
        const step = Math.abs(o.vx) > .2 ? sea.T * 18 : 0, c = '#e0492f', d = '#b0321c', open = o.snap > 0 ? Math.abs(Math.sin(o.snap * .5)) : .25;
        at(o, () => {
          for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const l = Math.sin(step + i * 2 + m) * 3; cx.strokeStyle = d; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(m * (9 + i * 3), -8); cx.lineTo(m * (19 + i * 4), -12 + i * 3 + l); cx.lineTo(m * (22 + i * 5), 2); cx.stroke(); }
          for (const m of [-1, 1]) {
            cx.strokeStyle = c; cx.lineWidth = 4.5; cx.beginPath(); cx.moveTo(m * 14, -14); cx.lineTo(m * 24, -21); cx.stroke();
            cx.save(); cx.translate(m * 25, -26); cx.scale(m, 1); cx.fillStyle = c; cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, 9, -.9 + open * .7, TAU - 1.5 - open * .5); cx.closePath(); cx.fill(); cx.restore();
          }
          line(d, 2, 'M-5-18V-26M5-18V-26'); E(c, 0, -10, 18, 11); E('#f07a5e', -4, -14, 8, 3.5, -.1);
          eye(-5, -28, 2.4); eye(5, -28, 2.4); line('#7a1d0d', 1.4, 'M-4-6q4 3 8 0');
        });
      },
      touch(x, y) { if (!near(o, x, y + 12, 34 * size())) return false; o.snap = 50; o.want = x < o.x ? 3 : -3; sound.bloop(.2, .7); setTimeout(() => sound.bloop(.3, .7), 90); return true; },
    };
  }
  {
    const list = bed(few ? 2 : 3, i => ({ c: [['#ef6f6c', '#c94a55'], ['#f2a65a', '#c97a34'], ['#b57edc', '#8a55b0']][i], s: rand(.85, 1.2), glow: 0 }));
    const branches = ['M0 4C-2-20 2-30 0-62M0-18C-14-24-18-34-20-50M0-26C12-32 18-40 18-58M-14-32C-24-34-28-40-31-46M13-40C22-42 27-46 31-54', 'M0 4C2-14-3-26 0-48M0-12C14-18 22-28 23-46M0-20C-12-26-16-34-16-54M18-28C27-32 31-36 34-42'];
    C.coral = {
      layer: 'back', things: list,
      enter() { settle('coral', list); for (const o of list) o.y = sea.bedY(o.x); },
      update() { const danger = there('tubarao'); for (const o of list) { sink(o, 0, 9); o.glow *= .96; if (danger) sea.lure(o.x, o.y - 34, 300, .1); } },
      draw() { for (const [i, o] of list.entries()) at(o, () => { const d = branches[i % 2]; line(o.c[1], 11, d); line(o.c[0], 7, d); if (o.glow > .02) line(`rgba(255,255,255,${o.glow})`, 3, d); }); },
      touch(x, y) { const o = list.find(o => near(o, x, y + 28 * size(), 34 * size())); if (!o) return false; o.glow = .9; for (let i = 0; i < 6; i++) sea.addBubble(o.x + rand(-20, 20), o.y - rand(20, 50), rand(1.5, 4)); sound.pluck(rand(.4, .9)); return true; },
    };
  }
  {
    const o = { x: sea.W * .42, y: sea.H, open: 0, t: 0 };
    let coins = [];
    const open = () => { if (o.t <= 0) { for (let i = 0; i < 12; i++) coins.push({ x: o.x + rand(-10, 10), y: o.y - 22, vx: rand(-1.5, 1.5), vy: -rand(1.6, 3.6), life: 200 }); [.5, .6, .8].forEach((n, i) => setTimeout(() => sound.pluck(n), i * 110)); } o.t = 260; };
    C.tesouro = {
      layer: 'back', things: [o],
      enter() { settle('tesouro', [o]); o.y = sea.surfaceY(o.x); },
      update() {
        sink(o, 0, 3.4); if (far(o, there('mergulhador')) < 80) { if (o.t <= 0) open(); o.t = Math.max(o.t, 60); }
        if (o.t > 0) o.t--; o.open += ((o.t > 0) - o.open) * .1;
        for (const c of coins) { c.vy += .07; c.vx *= .985; c.x += c.vx; c.y += c.vy; const by = sea.bedY(c.x) - 2; if (c.y > by) { c.y = by; c.vx = 0; c.life--; } }
        coins = coins.filter(c => c.life > 0); spot.tesouro = o;
      },
      draw() {
        at(o, () => {
          cx.save(); cx.translate(-22, -20); cx.rotate(-o.open * 1.1); S('#7a4a24', 'M0 0V-6C0-16 44-16 44-6V0Z'); line('#e7b93c', 3, 'M8-1V-12M36-1V-12M1-1H43'); cx.restore();
          if (o.open > .1) { glow(0, -24, 48, .45 * o.open, '255,205,80'); E('#f5cf55', 0, -20, 19, 6); E('#fff0b0', -6, -22, 4, 2); }
          S('#8a5529', 'M-22-20H22V3H-22Z'); S('#6d401d', 'M-22-9H22V-7H-22Z'); line('#e7b93c', 3, 'M-14-19V2M14-19V2M-21-19H21'); S('#e7b93c', 'M-4-21H4V-12H-4Z'); E('#4b2b10', 0, -17, 1.6);
        });
        for (const c of coins) E(Math.sin(sea.T * 7 + c.x) > .3 ? '#fff0b0' : '#f0c040', c.x, c.y, 3, 2.4);
      },
      touch(x, y) { if (!near(o, x, y + 10, 30 * size())) return false; if (o.t > 0) o.t = 0; else open(); return true; },
    };
  }
  {
    const o = { x: 0, y: 0, a: .3, dir: 1, down: false };
    C.ancora = {
      layer: 'back', things: [o],
      enter() { const b = sea.boat; o.x = clamp(sea.on('barco') && b.x > 0 && b.x < sea.W ? b.x : sea.W * .5, sea.W * .15, sea.W * .85); o.y = sea.surfaceY(o.x); o.down = false; sea.splash(o.x, o.y, 14, 6); sea.disturb(o.x, 14); sound.splash(.7); },
      update() {
        sink(o, 8 * size(), 5); const by = sea.bedY(o.x) - 9 * size();
        if (!o.down && o.y >= by - 1) { o.down = true; for (let i = 0; i < 8; i++) sea.addBubble(o.x + rand(-14, 14), o.y, rand(1.5, 5)); sound.glide(90, 50, .3, .3); }
        const b = sea.boat; if (sea.on('barco')) { const pull = o.x - b.x; if (Math.abs(pull) > 45) b.vx += clamp((pull - Math.sign(pull) * 45) * .0016, -.09, .09); }
      },
      draw() {
        if (sea.on('barco')) { const b = sea.boat; cx.strokeStyle = 'rgba(30,34,40,.75)'; cx.lineWidth = 2; cx.setLineDash([5, 3]); cx.beginPath(); cx.moveTo(b.x + 30 * size(), b.y); cx.quadraticCurveTo(b.x + 20, (b.y + o.y) / 2 + 20, o.x, o.y - 34 * size()); cx.stroke(); cx.setLineDash([]); }
        at(o, () => { line('#1b2530', 8, 'M0-28V4M-10-20H10M-20-8C-18 8-6 8 0 8S18 8 20-8'); line('#5b6b7a', 5, 'M0-28V4M-10-20H10M-20-8C-18 8-6 8 0 8S18 8 20-8'); cx.strokeStyle = '#5b6b7a'; cx.lineWidth = 3.5; cx.beginPath(); cx.arc(0, -33, 5, 0, TAU); cx.stroke(); });
      },
    };
  }

  /* ---------- in the water ---------- */
  {
    const o = swimmer(.4), stats = { x: 0, y: 0 };
    let bite = 0, shy = 0;
    C.tubarao = {
      swims: true, layer: 'front', things: [o],
      enter() { o.x = -120; o.vx = 1.5; o.y = depthAt(.4); },
      update() {
        const prey = sea.fish.length && shy <= 0 ? nearest(o, sea.fish, 420) : null, dolphin = there('golfinho'), puffer = spot.baiacu;
        if (far(o, dolphin) < 170) { push(o, dolphin.x, dolphin.y, .16); shy = 120; }
        if (sea.on('baiacu') && puffer?.big > .4 && far(o, puffer) < 120) { push(o, puffer.x, puffer.y, .1); shy = 60; }
        if (sea.on('polvo') && spot.polvo?.ink > 120 && far(o, spot.polvo) < 200) { push(o, spot.polvo.x, spot.polvo.y, .14); shy = 160; }
        if (shy > 0) shy--; if (bite > 0) bite--;
        // It hunts, but it never catches anything.
        if (prey && far(o, prey) < 46 * size() && bite <= 0) { bite = 40; o.vx *= .4; push(prey, o.x, o.y, 3); sound.bloop(.05, .6); }
        // Chased, it makes for the other side.
        const away = shy > 0 && dolphin ? { x: sea.W * (dolphin.x < sea.W / 2 ? .9 : .1), y: depthAt(.6) } : null;
        swim(o, { max: shy > 0 ? 2.6 : bite ? .7 : 1.45, turn: shy > 0 ? .07 : .035, goal: away ?? prey, pad: 40, from: .15, to: .8 });
        sea.scare(o.x + o.dir * 30, o.y, 150 * Math.max(.75, size()), .55);
        Object.assign(stats, { x: o.x, y: o.y }); spot.tubarao = stats;
      },
      draw() {
        const t = Math.sin(sea.T * 5) * 6, jaw = bite > 24 ? 6 : 0;
        at(o, () => {
          S('#5d7486', `M-52 0L-78 ${-22 + t}L-68 ${t * .6}L-76 ${18 + t}Z`.replace(/\.\d+/g, ''));
          S('#5d7486', 'M-6-16C0-34 6-40 14-42 12-30 16-22 20-14Z'); S('#4c6070', 'M8 10C2 24-6 32-14 34-12 24-12 16-8 8Z');
          S('#6d8597', 'M66-2C50-20 20-22-4-18-30-14-46-6-58 0-40 8-20 14 6 14 34 14 56 8 66-2Z');
          S('#e6edf1', 'M60 3C44 6 16 6-30 5-14 12 0 14 8 14 34 14 52 9 60 3Z');
          if (jaw) { S('#7d2230', 'M62 0L38 4L52 15Z'); S('#fff', 'M58 2L55 7L52 3L49 8L46 3.500L43 6Z'); } else line('#3b4c59', 1.8, 'M60 4C54 8 48 9 40 8');
          line('#4c6070', 1.6, 'M24-5V5M19-5V5M14-5V5'); eye(46, -7, 2.4); line('#3b4c59', 2, 'M41-12L50-10');
        });
      },
      touch(x, y) { if (!near(o, x, y, 48 * size())) return false; push(o, x, y, 3); shy = 200; sound.bloop(.1); return true; },
    };
  }
  {
    const list = some(2, i => swimmer(.15, { s: i ? .8 : 1, air: false, wait: rand(60, 300), y: 0 }));
    const jump = o => { o.air = true; o.vy = -rand(4.6, 5.8) * Math.sqrt(Math.max(.5, sea.H / 900)); o.vx = (o.vx < 0 ? -1 : 1) * rand(2, 2.8); sea.disturb(o.x, -9); sea.splash(o.x, sea.surfaceY(o.x), 7, 4); sound.splash(.35); sound.glide(900, 1500, .16, .05); };
    C.golfinho = {
      swims: true, layer: 'top', things: list,
      enter() { list.forEach((o, i) => { o.x = -60 - i * 70; o.vx = 2; o.y = depthAt(.2); }); },
      update() {
        list.forEach((o, i) => {
          if (o.air) {
            o.vy += .17; o.x += o.vx; o.y += o.vy; o.dir += (Math.sign(o.vx) - o.dir) * .3; o.a = Math.atan2(o.vy, Math.abs(o.vx));
            if (o.vy > 0 && o.y > sea.surfaceY(o.x)) { o.air = false; o.wait = rand(200, 480); sea.disturb(o.x, 12); sea.splash(o.x, o.y, 10, 5); sound.splash(.4); o.vy = 2; }
            return;
          }
          const shark = there('tubarao'), boat = sea.on('barco') && sea.boat.x > 0 && sea.boat.x < sea.W ? sea.boat : null;
          const goal = far(o, shark) < 420 && far(o, shark) > 120 ? shark : boat ? { x: boat.x + (i ? 80 : 130), y: boat.y + 40 } : null;
          swim(o, { max: goal === shark && shark ? 2.7 : 2, turn: .05, goal, pad: 18, to: .5 });
          if (--o.wait < 0 && !o.stuck && Math.abs(o.vx) > .5) { if (o.y < sea.surfaceY(o.x) + 60) jump(o); else o.vy -= .16; }
        });
        spot.golfinho = list[0];
      },
      draw() {
        for (const o of list) { const t = Math.sin(sea.T * 7 + o.ph) * 5; at(o, () => {
          cx.fillStyle = '#4f7ea6'; cx.beginPath(); cx.moveTo(-32, 0); cx.lineTo(-50, -9 + t); cx.lineTo(-45, t); cx.lineTo(-50, 9 + t); cx.closePath(); cx.fill();
          S('#4f7ea6', 'M-4-11C-4-22-10-26-14-27-15-20-15-14-14-9Z'); S('#5b8fb9', 'M50 3C44 0 40-1 37-2 32-13 10-15-8-11-22-8-32-3-38 0-28 6-10 10 8 10 26 10 34 8 38 5 42 6 47 6 50 3Z');
          S('#dcebf5', 'M38 5C20 6 0 7-18 5-6 10 6 10 12 10 26 10 34 8 38 5Z'); S('#43708f', 'M8 6C4 16-2 20-7 21-6 14-5 9-3 5Z'); E('#0b1620', 27, -3, 1.9); line('#35586f', 1.2, 'M48 4C42 4 38 4 33 2');
        }); }
      },
      touch(x, y) { const o = list.find(o => near(o, x, y, 34 * size())); if (!o || o.stuck) return !!o; if (!o.air) { o.vx += o.dir; if (o.y < sea.surfaceY(o.x) + 90) jump(o); else o.wait = 0; } return true; },
    };
  }
  {
    const o = swimmer(.45);
    let air = 500, spout = 0;
    const song = () => { sound.glide(150, 95, 1.6, .3); setTimeout(() => sound.glide(110, 190, 1.3, .22), 1500); };
    C.baleia = {
      swims: true, layer: 'back', things: [o],
      enter() { o.x = -170; o.vx = .6; o.y = depthAt(.45); air = 420; },
      update() {
        const s = size(), top = sea.surfaceY(o.x);
        air--; const rise = air < 0 && !o.stuck;
        swim(o, { max: rise ? .9 : .5, turn: rise ? .02 : .006, goal: rise ? { x: o.x + o.dir * 80, y: top + 14 } : null, pad: rise ? 24 * s : 62 * s, from: .35, to: .7 });
        if (rise && o.y < top + 42 * s) { air = rand(900, 1600); spout = 70; sea.disturb(o.x, -16); sound.splash(.9); song(); }
        if (spout > 0) { spout--; const bx = o.x + o.dir * 38 * s, by = sea.surfaceY(bx); if (spout % 2) sea.spray(bx, by, rand(-.9, .9), -rand(4, 6.5) * (.6 + s * .4)); if (spout % 14 === 0) sea.disturb(bx + rand(-60, 60), 7); }
        o.a *= .97;
      },
      draw() {
        const t = Math.sin(sea.T * 1.6) * 7;
        at(o, () => {
          cx.fillStyle = '#35566f'; cx.beginPath(); cx.moveTo(-84, 2); cx.quadraticCurveTo(-104, t - 4, -124, t - 18); cx.quadraticCurveTo(-116, t, -124, t + 14); cx.quadraticCurveTo(-104, t + 8, -80, 8); cx.closePath(); cx.fill();
          S('#3f6480', 'M92 2C92-26 56-38 18-38-24-38-58-18-94 2-62 20-26 36 22 36 62 36 92 24 92 2Z'); S('#c9d9e2', 'M91 8C80 32 50 36 22 36-4 36-28 28-48 20-6 22 48 22 91 8Z');
          line('#93abb9', 1.6, 'M70 23C40 30 10 30-20 27M60 29C36 34 14 34-4 32'); S('#2f4d64', 'M14 14C8 34-8 46-24 48-20 34-12 22-6 13Z'); line('#26404f', 2, 'M91 7C80 14 68 16 56 15'); eye(56, 3, 3);
        });
      },
      touch(x, y) { if (Math.abs(x - o.x) > 90 * size() || Math.abs(y - o.y) > 40 * size()) return false; air = Math.min(air, 0); o.vy -= .5; sea.disturb(o.x, -8); song(); return true; },
    };
  }
  {
    const o = swimmer(.5);
    let hide = 0;
    C.tartaruga = {
      swims: true, layer: 'front', things: [o],
      update() {
        const jelly = sea.on('agua-viva') ? nearest(o, C['agua-viva'].things.filter(j => !j.gone), 700) : null, meal = nearest(o, sea.food, 260), goal = meal ?? jelly;
        if (hide > 0) { hide--; o.vx *= .97; o.vy = o.vy * .95 + .012; o.x += o.vx; o.y = Math.min(o.y + o.vy, sea.bedY(o.x) - 14); return; }
        swim(o, { max: goal ? .95 : .6, turn: .015, goal, pad: 26 });
        if (meal && far(o, meal) < 24) meal.eaten = true;
        else if (jelly && far(o, jelly) < 30 * size()) { jelly.gone = 600; sound.bloop(.3, .8); for (let i = 0; i < 4; i++) sea.addBubble(jelly.x, jelly.y, rand(1.5, 4)); }
      },
      draw() {
        const f = hide > 0 ? 0 : 1, t = Math.sin(sea.T * 2.2) * .5;
        at(o, () => {
          if (f) {
            for (const [x, y, l, r] of [[14, 5, 24, .9 + t], [-18, 5, 14, 1.6 - t * .6]]) { cx.save(); cx.translate(x, y); cx.rotate(r); E('#5f9a5b', l / 2, 0, l / 2 + 2, 6); cx.restore(); }
            E('#76b06c', 35, -3, 11, 8, -.15); E('#0b1620', 39, -5, 1.8); line('#3d6b3a', 1.3, 'M39 1q4 1 6-2'); S('#5f9a5b', 'M-28 2L-38 6L-28 7Z');
          }
          S('#c9b271', 'M-29 6C-20 13 16 14 28 5Z'); S('#6b7a3a', 'M30 6C26-14 12-21-2-21S-28-10-31 6Z'); line('#4c5826', 2, 'M-18-13L-10 5M-2-20V5M14-15L8 5M-26-3H25'); line('#8d9c50', 1.4, 'M-16-14C-8-19 4-19 12-16');
        });
      },
      touch(x, y) { if (!near(o, x, y, 36 * size())) return false; hide = 150; sound.bloop(.15, .8); return true; },
    };
  }
  {
    const list = some(few ? 2 : 4, i => swimmer(rand(.2, .7), { s: rand(.7, 1.1), hue: [320, 275, 195, 340][i], gone: 0, zap: 0, x: sea.W * (i + .5) / (few ? 2 : 4) }));
    C['agua-viva'] = {
      swims: true, layer: 'front', things: list,
      update() {
        for (const o of list) {
          if (o.gone > 0) { if (--o.gone === 0) { o.x = inside(); o.y = sea.bedY(o.x) - 20; } continue; }
          const top = sea.surfaceY(o.x) + 30, low = sea.bedY(o.x) - 60, beat = Math.sin(sea.T * 2 + o.ph);
          if (low - top < 5) { sink(o, 8); continue; }
          if (beat > .96) o.vy -= o.y > low ? .05 : o.y < top + 20 ? 0 : .032;
          o.vy = (o.vy + .0035) * .985; o.vx = (o.vx + Math.sin(sea.T * .3 + o.ph) * .003 + sea.lean * .01) * .985;
          o.x = clamp(o.x + o.vx, 20, sea.W - 20); o.y = clamp(o.y + o.vy, top, low + 30); if (o.zap > 0) o.zap--;
          sea.scare(o.x, o.y, 55, .4); if (o.zap > 40) sea.scare(o.x, o.y, 160, 1);
        }
      },
      draw() {
        for (const o of list) { if (o.gone) continue; at({ x: o.x, y: o.y, s: o.s, a: o.vx * .4 }, () => {
          const p = Math.sin(sea.T * 2 + o.ph), w = 20 - p * 3, h = 17 + p * 3, l = sea.dark > .3 || o.zap ? 78 : 72;
          if (sea.dark > .05 || o.zap) glow(0, 0, 66, .5 * Math.max(sea.dark, o.zap / 60), `${o.hue},90%,65%`, 'hsla');
          cx.strokeStyle = `hsla(${o.hue},75%,${l}%,.7)`; cx.lineWidth = 2;
          for (let i = 0; i < 5; i++) { const x = (i - 2) * 7; cx.beginPath(); cx.moveTo(x, 0); for (let y = 8; y <= 40 + (i % 2) * 10; y += 8) cx.lineTo(x + Math.sin(sea.T * 2.4 + o.ph + y * .14 + i) * 3.5, y); cx.stroke(); }
          cx.fillStyle = `hsla(${o.hue},80%,${l}%,.82)`; cx.beginPath(); cx.moveTo(-w, 2); cx.bezierCurveTo(-w, -h * 1.3, w, -h * 1.3, w, 2); cx.quadraticCurveTo(w * .66, 6, w * .33, 2); cx.quadraticCurveTo(0, 6, -w * .33, 2); cx.quadraticCurveTo(-w * .66, 6, -w, 2); cx.fill();
          E('rgba(255,255,255,.4)', -w * .35, -h * .5, 5, 3, -.5); E('#0b1620', 1, -3, 1.5); E('#0b1620', 9, -3, 1.5);
        }); }
      },
      touch(x, y) { const o = list.find(o => !o.gone && near(o, x, y, 24 * size())); if (!o) return false; o.zap = 60; sound.glide(1400, 300, .18, .08, 'sawtooth'); return true; },
    };
  }
  {
    const list = some(2, i => swimmer(.6, { s: i ? .8 : 1, c: i ? '#f29f58' : '#f2c84b', d: i ? '#c9702c' : '#c9962a', free: 0, pick: rand(0, 99) | 0 }));
    C['cavalo-marinho'] = {
      layer: 'front', things: list,
      update() {
        for (const o of list) {
          const s = sea.on('alga') ? sea.kelp[(o.pick) % sea.kelp.length] : null, p = s?.pts[s.pts.length * .5 | 0];
          if (o.free > 0) o.free--;
          if (p && far(o, p) < 14 && !o.free) { o.x += (p.x + 6 - o.x) * .25; o.y += (p.y - o.y) * .25; o.vx = o.vy = 0; o.a = Math.sin(sea.T + o.ph) * .08; }
          else { swim(o, { max: .8, turn: .03, goal: p && !o.free ? p : null, from: .3 }); o.a *= .3; }
        }
      },
      draw() {
        for (const o of list) at(o, () => {
          const f = Math.sin(sea.T * 22 + o.ph) * 3;
          line(o.d, 7, 'M2-14C10-4 8 6 2 12-2 18-1 26 5 26 10 26 10 20 6 20'); line(o.c, 5, 'M2-14C10-4 8 6 2 12-2 18-1 26 5 26 10 26 10 20 6 20'); E(o.c, 4, -2, 7, 11, -.2);
          cx.fillStyle = 'rgba(255,255,255,.6)'; cx.beginPath(); cx.moveTo(-2, -6); cx.lineTo(-10, -4 + f); cx.lineTo(-3, 4); cx.fill();
          line(o.d, 1.3, 'M2-3H10M2 2H9'); E(o.c, 3, -20, 7, 6.5); line(o.c, 5, 'M8-19L16-16'); S(o.d, 'M-3-24L-2-32L2-27L6-31L6-25Z'); eye(5, -21, 1.8);
        });
      },
      touch(x, y) { const o = list.find(o => near(o, x, y, 26 * size())); if (!o) return false; o.free = 120; o.pick++; push(o, x, y, 1.6); sound.bloop(.8, .7); return true; },
    };
  }
  {
    const o = swimmer(.5, { big: 0, t: 0 });
    C.baiacu = {
      swims: true, layer: 'front', things: [o],
      update() {
        const P = sea.P; if (far(o, there('tubarao')) < 150 || (P.in && Math.hypot(P.x - o.x, P.y - o.y) < 45)) { if (o.t <= 0) sound.glide(200, 420, .25, .14); o.t = 160; }
        if (o.t > 0) o.t--; o.big += ((o.t > 0) - o.big) * .12;
        swim(o, { max: o.big > .3 ? .25 : .7, turn: .02, pad: 34 }); o.a *= .8; if (o.big > .3) o.y -= .15;
        spot.baiacu = o;
      },
      draw() {
        const b = o.big, r = 13 + b * 13, t = Math.sin(sea.T * (b > .3 ? 20 : 8)) * 4;
        at(o, () => {
          if (b > .15) { cx.strokeStyle = '#8a6a1f'; cx.lineWidth = 2; cx.beginPath(); for (let i = 0; i < 16; i++) { const q = i * TAU / 16; cx.moveTo(Math.cos(q) * r, Math.sin(q) * r); cx.lineTo(Math.cos(q) * (r + 7 * b), Math.sin(q) * (r + 7 * b)); } cx.stroke(); }
          cx.fillStyle = '#d99a2b'; cx.beginPath(); cx.moveTo(-r, 0); cx.lineTo(-r - 13, -8 + t); cx.lineTo(-r - 13, 8 + t); cx.fill();
          E('#f0bd4a', 0, 0, r + 4 * (1 - b), r); E('#fbeecb', 1, r * .45, r * .85, r * .5); for (const [x, y] of [[-6, -6], [0, -9], [-10, -1]]) E('#a8761c', x * (1 + b), y * (1 + b), 2 + b);
          cx.fillStyle = '#d99a2b'; cx.beginPath(); cx.moveTo(-3, 1); cx.lineTo(-13, -3 + t); cx.lineTo(-12, 7 + t); cx.fill(); eye(r * .55, -r * .25, 3 + b); E('#b0563a', r + 1, r * .15, 2.6, 2 + b);
        });
      },
      touch(x, y) { if (!near(o, x, y, 24 * size())) return false; o.t = 220; sound.glide(200, 420, .25, .16); return true; },
    };
  }
  {
    const o = swimmer(.9);
    let rest = 0;
    C.raia = {
      swims: true, layer: 'back', things: [o],
      update() {
        if (rest > 0) { rest--; o.vx *= .92; o.x += o.vx; sink(o, 3, 1); o.a *= .9; } else { swim(o, { max: 1.1, turn: .018, from: .72, to: .95, pad: 14 }); o.a *= .9; if (Math.random() < .0012) rest = 400; }
      },
      draw() {
        const t = Math.sin(sea.T * (rest ? .6 : 3)) * (rest ? 1 : 11);
        at(o, () => {
          const w = 21 + t * .7; // seen a little from above, so the wings show
          cx.strokeStyle = '#5f5c78'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(-22, 0); cx.quadraticCurveTo(-42, t * .4, -68, 2 - t * .3); cx.stroke();
          cx.fillStyle = '#7f7c9c'; cx.beginPath(); cx.moveTo(30, 0); cx.quadraticCurveTo(16, -9, -6, -w); cx.quadraticCurveTo(-10, -7, -26, 0); cx.quadraticCurveTo(-10, 7, -6, w); cx.quadraticCurveTo(16, 9, 30, 0); cx.fill();
          E('#918eb0', 2, 0, 21, 5.5);
          for (const [x, y] of [[-5, -9], [2, -7], [-6, 9], [2, 7], [-13, 0]]) E('#c6c3de', x, y, 1.8); eye(19, -4, 1.9); eye(19, 4, 1.9);
        });
      },
      touch(x, y) { if (!near(o, x, y, 34 * size())) return false; if (rest) for (let i = 0; i < 7; i++) sea.addBubble(o.x + rand(-26, 26), o.y, rand(1, 3)); rest = 0; push(o, x, y, 2.5); sound.bloop(.25, .7); return true; },
    };
  }
  {
    const o = swimmer(.45, { sing: 200 });
    let notes = [];
    const TUNE = [.5, .7, .6, .9, .8, .5];
    C.sereia = {
      swims: true, layer: 'front', things: [o],
      update() {
        swim(o, { max: .7, turn: .012, pad: 46, from: .25, to: .7 }); o.a *= .96;
        if (--o.sing < -260) o.sing = rand(300, 600);
        if (o.sing < 0 && !o.stuck) {
          if (o.sing % 44 === 0 || (o.sing | 0) % 44 === 0) { const i = notes.length % TUNE.length; notes.push({ x: o.x + o.dir * 16, y: o.y - 34 * size(), t: 0, i }); sound.pluck(TUNE[i]); }
          sea.lure(o.x, o.y, 420, .06); const b = sea.boat; if (sea.on('barco')) b.vx += clamp((o.x - b.x) * .0002, -.03, .03);
        }
        for (const n of notes) { n.t++; n.y -= .45; n.x += Math.sin(n.t * .06 + n.i) * .5; }
        notes = notes.filter(n => n.t < 150); spot.sereia = o;
      },
      draw() {
        const t = Math.sin(sea.T * 2.6 + o.ph) * 7;
        at(o, () => {
          cx.fillStyle = '#2f9e8f'; cx.beginPath(); cx.moveTo(-1, -2); cx.quadraticCurveTo(-6, 22, -32, 22 + t * .5); cx.lineTo(-50, 10 + t); cx.lineTo(-44, 25 + t); cx.lineTo(-52, 36 + t); cx.lineTo(-32, 30 + t * .5); cx.quadraticCurveTo(8, 30, 14, 0); cx.closePath(); cx.fill();
          line('#7fd6c4', 1.4, 'M0 8q4 4 9 1M-6 15q5 4 11 1M-14 21q5 3 11 1');
          cx.fillStyle = '#a63a22'; cx.beginPath(); cx.moveTo(4, -42); cx.quadraticCurveTo(-16, -40, -14, -18); cx.quadraticCurveTo(-16, -6 + t * .3, -28, -2 + t * .6); cx.quadraticCurveTo(-8, 4, 0, -12); cx.closePath(); cx.fill();
          S('#1f7f78', 'M-2 1C-3-10-1-18 4-19S13-14 14 1Z'); line('#1f7f78', 5, o.sing < 0 ? 'M9-14L20-22' : 'M8-14L17-4'); E('#c98a5e', o.sing < 0 ? 22 : 18, o.sing < 0 ? -24 : -3, 2.6);
          E('#c98a5e', 6, -29, 8.5, 9.5); S('#c2482c', 'M-4-28C-6-42 14-44 15-31 8-32 2-34-1-27Z'); E('#0b1620', 9, -29, 1.4); if (o.sing < 0) E('#7d2230', 11, -24, 1.8, 2.4); else line('#7d2230', 1.2, 'M8-24q2 1.500 4 0');
        });
        cx.font = '700 17px "Bricolage Grotesque", system-ui, sans-serif'; cx.textAlign = 'center';
        for (const n of notes) { cx.globalAlpha = C.sereia.k * (1 - n.t / 150); cx.fillStyle = '#ffe3a0'; cx.fillText(n.i % 2 ? '♫' : '♪', n.x, n.y); }
        cx.globalAlpha = C.sereia.k;
      },
      touch(x, y) { if (!near(o, x, y + 6, 38 * size())) return false; o.sing = 0; return true; },
    };
  }
  {
    const o = swimmer(.5, { wave: 0 });
    C.mergulhador = {
      swims: true, layer: 'front', things: [o],
      update() {
        const chest = there('tesouro'), goal = chest ? { x: chest.x - 60 * size(), y: chest.y - 34 } : null;
        swim(o, { max: goal && far(o, goal) < 40 ? .15 : .8, turn: .018, goal, pad: 24 }); o.a *= .97; if (o.wave > 0) o.wave--;
        if (!o.stuck && Math.sin(sea.T * 1.6 + o.ph) > .6 && Math.random() < .16) sea.addBubble(o.x + o.dir * 26 * size(), o.y - 10, rand(1.5, 4));
        if (sea.dark > .3) sea.lure(o.x + o.dir * 110, o.y + 20, 150, .04); spot.mergulhador = o;
      },
      draw() {
        const t = Math.sin(sea.T * 6) * 5;
        at(o, () => {
          if (sea.dark > .05) beam(30, 3, 170, .3);
          line('#1d2b38', 6, `M-14 2L-30 ${4 + (t | 0)}M-14 4L-29 ${7 - (t | 0)}`); S('#f2c230', `M-29 ${(t | 0) + 1}L-46 ${(t | 0) * 2 - 3}L-44 ${(t | 0) * 2 + 7}Z`); S('#f2c230', `M-28 ${4 - (t | 0)}L-44 ${3 - (t | 0) * 2}L-43 ${12 - (t | 0) * 2}Z`);
          E('#26394a', 0, 1, 18, 8); S('#e0492f', 'M-14-14H8A4 4 0 0 1 8-6H-14Z'); line('#1d2b38', 5, o.wave > 0 ? `M10 2L20-14L${24 + (Math.sin(sea.T * 14) * 5 | 0)}-24` : 'M8 5L26 5');
          E('#26394a', 22, -4, 9, 8.5); E('#c98a5e', 26, -3, 6, 6.5); S('#9fe3f5', 'M23-9H33V-1H23Z'); line('#111', 1.8, 'M23-9H33V-1H23Z'); line('#111', 2, 'M29 2C24 6 12-4 6-10'); E('#0b1620', 29, -5, 1.3);
        });
      },
      touch(x, y) { if (!near(o, x, y, 34 * size())) return false; o.wave = 110; for (let i = 0; i < 6; i++) sea.addBubble(o.x + o.dir * 24, o.y - 8, rand(2, 5)); sound.bloop(.5); return true; },
    };
  }
  function beam(x, y, len, a) {
    const g = cx.createLinearGradient(x, 0, x + len, 0); g.addColorStop(0, `rgba(255,244,190,${a * sea.dark})`); g.addColorStop(1, 'rgba(255,244,190,0)');
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(x, y - 3); cx.lineTo(x + len, y - len * .24); cx.lineTo(x + len, y + len * .4); cx.lineTo(x, y + 3); cx.fill();
  }
  {
    const o = swimmer(.5);
    let ping = 0, way = 1;
    C.submarino = {
      swims: true, layer: 'front', things: [o],
      enter() { o.x = -90; way = 1; o.y = depthAt(.5); },
      update() {
        if (o.x > sea.W - 70) way = -1; else if (o.x < 70) way = 1;
        const y = depthAt(.45 + .22 * Math.sin(sea.T * .13)); swim(o, { max: .85, turn: .012, goal: { x: o.x + way * 200, y }, pad: 48 }); o.a *= .95; if (ping > 0) ping--;
        if (!o.stuck && Math.random() < .09) sea.addBubble(o.x - o.dir * 56 * size(), o.y + rand(-4, 6), rand(1, 3.5));
        if (sea.dark > .2) sea.lure(o.x + o.dir * 150, o.y + 20, 200, .05);
      },
      draw() {
        const p = Math.cos(sea.T * 16) * 12;
        at(o, () => {
          if (sea.dark > .05) beam(50, 4, 260, .4);
          E('#a9b4bd', -56, 2, 3, p); line('#c9a01c', 5, 'M-54 2H-44'); line('#c9a01c', 4, 'M4-26V-42H14'); S('#f2c230', 'M-14-18L-10-34H16L20-18Z'); S('#d9a81d', 'M-40-2L-54-16V20L-40 6Z');
          E('#f7cf45', 0, 2, 50, 23); S('#d9a81d', 'M-49 6C-40 28 40 28 49 6 30 14-30 14-49 6Z'); E('#d6402f', 0, 21, 14, 3.5);
          for (const x of [-22, 2, 26]) { E('#8a6a10', x, -1, 9); E(sea.dark > .3 ? '#ffe9a3' : '#a9e2f3', x, -1, 6.5); E('rgba(255,255,255,.7)', x - 2, -3, 2); }
        });
        if (ping > 0) for (const q of [0, 25]) { const r = (100 - ping - q) * 2.4; if (r > 0) { cx.strokeStyle = `rgba(190,245,255,${ping / 100 * .7})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(o.x, o.y, r, 0, TAU); cx.stroke(); } }
      },
      touch(x, y) { if (!near(o, x, y, 48 * size())) return false; ping = 100; sound.glide(1250, 1200, .9, .16); return true; },
    };
  }

  /* ---------- on the water and above it ---------- */
  {
    const list = some(2, i => ({ x: -60 - i * 120, y: 0, vx: 1.4, vy: 0, dir: 1, a: 0, ph: i * 2, s: i ? .85 : 1, mode: 'fly', t: rand(200, 500), way: 1 }));
    C.gaivota = {
      layer: 'top', things: list,
      update() {
        list.forEach((o, i) => {
          const top = sea.surfaceY(o.x), b = sea.boat, s = size(), boat = sea.on('barco') && b.x > 30 && b.x < sea.W - 30;
          const seat = i === 0 && boat ? { x: b.x - 38 * s, y: b.y - 15 * s } : { x: o.x, y: top - 3 };
          o.t--;
          if (o.mode === 'sit') { o.x = seat.x; o.y = seat.y; o.vx = o.vy = 0; o.a = 0; if (o.t < 0 || (i === 0 && boat && far(o, seat) > 60)) go(o); return; }
          if (o.mode === 'land') { o.vx += clamp((seat.x - o.x) * .004, -.09, .09); o.vx *= .96; o.vy += ((seat.y - o.y) * .02 - o.vy) * .1; if (far(o, seat) < 9) { o.mode = 'sit'; o.t = rand(300, 700); } }
          else if (o.mode === 'dive') { o.vy += .16; if (o.y > top + 16) { sea.splash(o.x, top, 9, 5); sea.disturb(o.x, 10); sound.splash(.4); sea.scare(o.x, o.y, 170, 1.4); go(o); o.vy = -2.6; } }
          else {
            if (o.x > sea.W - 40) o.way = -1; else if (o.x < 40) o.way = 1;
            o.vx += (o.way * 1.5 + sea.wind * .8 - o.vx) * .02; const high = 30 + i * 14; // low, because the text is above
            const y = Math.max(top - high + Math.sin(sea.T * .9 + o.ph) * 10, Math.min(sea.textEnd + 18, top - 12)); // below the text
            o.vy += ((y - o.y) * .012 - o.vy) * .06;
            if (o.t < 0) { const prey = sea.depth > .9 && nearest(o, [...sea.food, ...sea.fish.filter(f => f.y < top + 60)], 130); o.mode = prey ? 'dive' : 'land'; o.t = 500; if (o.mode === 'land') sound.gull(); }
          }
          o.x += o.vx; o.y += o.vy; face(o); o.a = clamp(o.vy * .12, -.5, .9);
        });
      },
      draw() {
        for (const o of list) at(o, () => {
          const sit = o.mode === 'sit', f = o.mode === 'dive' ? -1.1 : Math.sin(sea.T * 7 + o.ph) * (Math.sin(sea.T * .7 + o.ph) > -.2 ? 1 : .2);
          if (sit) { S('#f6f8fa', 'M13-15C8-20 2-18 3-11 0-8-10-8-20-9-14-2-6 1 2 0 10-1 12-8 11-12Z'); S('#8d9daa', 'M2-9C-6-10-14-10-22-10-14-4-6-2 0-4Z'); S('#f2a530', 'M12-15L20-13L12-12Z'); E('#0b1620', 8, -15, 1.3); return; }
          cx.fillStyle = '#8d9daa'; cx.beginPath(); cx.moveTo(6, -2); cx.quadraticCurveTo(0, -14 * f - 5, -14, -22 * f); cx.quadraticCurveTo(-12, -8 * f, -7, 0); cx.fill();
          S('#f6f8fa', 'M18-3C14-8 8-6 4-4-6-4-14-2-24 0-14 4-4 6 6 4 14 3 18 1 18-3Z'); S('#f2a530', 'M18-3L26 0L17 1Z'); E('#0b1620', 14, -3, 1.3);
          cx.fillStyle = '#c3ced6'; cx.beginPath(); cx.moveTo(8, -1); cx.quadraticCurveTo(6, -17 * f - 4, -4, -28 * f); cx.quadraticCurveTo(-7, -10 * f, -6, 1); cx.fill();
        });
      },
      touch(x, y) { const o = list.find(o => near(o, x, y, 24)); if (!o) return false; go(o); o.vy = -2.4; sound.gull(); return true; },
    };
    function go(o) { o.mode = 'fly'; o.t = rand(260, 700); }
  }
  {
    const o = { x: sea.W * .55, y: 0, vx: 0, dir: 1, a: 0, up: 0, vy: 0 };
    C.pato = {
      layer: 'top', things: [o],
      enter() { o.up = 90; o.vy = 0; },
      update() {
        float(o, { slide: .14, wind: .035 });
        if (o.up > 0 || o.vy > 0) { o.up += o.vy; o.vy -= .2; if (o.up <= 0) { o.up = 0; o.vy = 0; sea.disturb(o.x, 8); sea.splash(o.x, o.y, 6, 3); sound.splash(.25); } }
        o.y -= o.up; turn(o, .06, .3);
      },
      draw() { at(o, () => { S('#f7cf2e', 'M-26-10C-22-4-14-9-8-10 0-12 2-14 4-16 20-14 24-4 18 3 8 9-12 9-20 3-25-1-27-6-26-10Z'); S('#e3b31b', 'M-12-5C-4-9 6-8 9-3 4 4-8 3-12-5Z'); E('#f7cf2e', 9, -21, 11, 10.5); S('#ee7a24', 'M18-23C24-24 28-22 29-19 25-16 20-16 18-17Z'); E('#0b1620', 13, -24, 1.9); E('#fff', 13.6, -24.6, .7); }); },
      touch(x, y) { if (!near(o, x, y + 10, 28 * size())) return false; o.vy = 3.4; o.up = Math.max(o.up, 1); o.vx += x < o.x ? 1.2 : -1.2; sound.quack(); return true; },
    };
  }
  {
    const o = { x: sea.W * .3, y: 0, vx: 0, dir: 1, a: 0, up: 0, vy: 0 };
    let ride = false;
    C.surfista = {
      layer: 'top', things: [o],
      update() {
        const wave = sea.wave; // where the crest is, or null
        if (wave !== null && !ride && Math.abs(wave + 40 - o.x) < 40 && o.x < sea.W - 120) { ride = true; sound.pluck(.9); }
        if (ride) {
          float(o, { slide: 0, wind: 0 });
          if (wave === null || o.x > sea.W - 60) { ride = false; o.vy = 4; o.up = 1; o.vx = -.5; sound.pluck(.3); } else { o.x += (wave + 44 - o.x) * .2; o.y = sea.surfaceY(o.x); if (Math.random() < .5) sea.spray(o.x - 26 * size(), o.y - 2, -rand(.5, 2), -rand(1, 2.6)); }
        } else { float(o, { slide: .06, wind: .015 }); o.vx += clamp((sea.W * .3 - o.x) * .0002, -.02, .02); o.x = clamp(o.x, 20, sea.W - 20); }
        if (o.up > 0 || o.vy > 0) { o.up += o.vy; o.vy -= .22; if (o.up <= 0) { o.up = 0; o.vy = 0; sea.splash(o.x, o.y, 8, 4); sea.disturb(o.x, 9); sound.splash(.3); } }
        o.y -= o.up; o.dir = 1;
      },
      draw() {
        const w = Math.sin(sea.T * 3) * 2 | 0;
        at(o, () => {
          S('#f4f7f2', 'M-38-3C-20 4 22 4 42-8 30-8-20-8-38-3Z'); line('#e0492f', 2, 'M-26-2C-6 1 16 0 32-5');
          if (ride || o.up) { line('#8a5a3a', 5, 'M-8-6L-4-17L2-24M12-7L8-17L2-24'); line('#1f5fa8', 8, 'M-4-20L2-25L7-19'); line('#8a5a3a', 8, 'M2-26L4-40'); line('#8a5a3a', 4.5, `M4-38L20-${36 + w}M4-38L-12-${42 - w}`); E('#8a5a3a', 6, -48, 6); S('#2b1d12', 'M0-48C0-56 12-57 12-50 8-51 4-51 3-45Z'); }
          else { line('#8a5a3a', 5, 'M10-8L20-4L22 4'); line('#1f5fa8', 9, 'M0-10L10-9'); line('#8a5a3a', 8, 'M0-12L-1-25'); line('#8a5a3a', 4.5, `M-1-24L8-17L14-${10 + w}`); E('#8a5a3a', 1, -34, 6); S('#2b1d12', 'M-5-34C-5-42 7-43 7-36 3-37-1-37-2-31Z'); }
        });
      },
      touch(x, y) { if (!near(o, x, y + 20, 34 * size())) return false; if (!o.up) { o.vy = 4.6; o.up = 1; } sound.bloop(.6); return true; },
    };
  }

  /* ---------- what does not belong here ---------- */
  {
    const list = some(few ? 5 : 7, i => ({ x: 0, y: 0, vx: 0, a: rand(-1, 1), dir: 1, kind: i % 3, gone: true, ph: rand(0, TAU), up: 0 }));
    C.lixo = {
      layer: 'front', things: list,
      enter() { list.forEach((o, i) => { o.gone = false; o.up = 0; o.x = sea.W * (i + rand(.2, .8)) / list.length; o.y = sea.surfaceY(o.x) - rand(0, 40); o.f = o.kind ? rand(.25, 1.1) : 0; }); },
      collect(o) {
        if (o.gone) return; o.gone = true; o.up = 30; sound.pluck(.4 + list.filter(p => p.gone).length / 14);
        if (list.every(p => p.gone)) sea.emit('limpo');
      },
      update() {
        for (const o of list) {
          if (o.gone) { if (o.up > 0) { o.up--; o.y -= 1.5; } continue; }
          const top = sea.surfaceY(o.x), low = sea.bedY(o.x) - 5, ty = Math.min(low, top + (low - top) * o.f);
          o.y += clamp((ty - o.y) * .02, -1.2, 1.2); o.vx = (o.vx + Math.sin(sea.T * .4 + o.ph) * .004 + sea.wind * (o.f ? .002 : .03) + sea.lean * .02) * .98;
          if (o.y < low - 6) { o.x += o.vx; o.a += Math.sin(sea.T * .8 + o.ph) * .004; }
          if (o.x < 15 || o.x > sea.W - 15) { o.x = clamp(o.x, 15, sea.W - 15); o.vx *= -1; }
          sea.scare(o.x, o.y, 50, .25);
        }
      },
      draw() {
        for (const o of list) {
          if (o.gone && o.up <= 0) continue; cx.globalAlpha = C.lixo.k * (o.gone ? o.up / 30 : 1);
          at(o, () => {
            if (o.kind === 0) { S('rgba(190,225,240,.75)', 'M-9-14C-9-20-4-20-4-25H4C4-20 9-20 9-14V18H-9Z'); S('#3b86d8', 'M-5-30H5V-25H-5ZM-9-6H9V6H-9Z'); line('rgba(255,255,255,.8)', 1.6, 'M-5-14V14'); }
            else if (o.kind === 1) { S('#d6402f', 'M-9-13H9V13H-9Z'); E('#c9d1d6', 0, 13, 9, 3); E('#dfe5e8', 0, -13, 9, 3); E('#7c868d', 1, -13, 3, 1.4); S('#fff', 'M-9-3C-2-8 2 4 9-1V3C2 8-2-4-9 1Z'); }
            else { S('rgba(240,244,246,.82)', 'M-13-9C-4-6 4-6 13-9L15 14C6 19-6 19-15 14Z'); line('rgba(240,244,246,.9)', 3, 'M-9-8C-10-21-3-21-4-7M9-8C10-21 3-21 4-7'); line('rgba(120,140,150,.6)', 1.2, 'M-6 0L-8 12M4-1L7 11'); }
          });
        }
        cx.globalAlpha = C.lixo.k;
      },
      touch(x, y) { const o = list.find(p => !p.gone && near(p, x, y, 26 * size())); if (!o) return false; C.lixo.collect(o); return true; },
    };
  }
  return C;
}
