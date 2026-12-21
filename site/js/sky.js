// Colours of sky and water for every hour of the visitor's clock.
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

//  hour   sky top    sky low    water top  water deep
const KEYFRAMES = [
  [0,    '#040817', '#0f1c42', '#0a2440', '#01060e'],
  [5,    '#0b1233', '#2a2c5c', '#0f2c4a', '#020a14'],
  [6.3,  '#3a3f78', '#f0a07c', '#2b5878', '#03101c'],
  [8,    '#5fa8e0', '#f5e0c0', '#1d78a3', '#031a2c'],
  [12.5, '#3a97df', '#bfe5f8', '#1489b6', '#032137'],
  [17,   '#4a8fd0', '#f2d6a4', '#18789f', '#031a2c'],
  [19.2, '#3b2b5e', '#ef8a5c', '#235070', '#030f1b'],
  [20.6, '#131a40', '#3b3466', '#10304e', '#02080f'],
  [24,   '#040817', '#0f1c42', '#0a2440', '#01060e'],
].map(([h, ...c]) => ({ h, c: c.map(hex) }));

export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const rgba = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;

function rawPalette(hour) {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (KEYFRAMES[i + 1].h < h) i++;
  const a = KEYFRAMES[i], b = KEYFRAMES[i + 1], t = (h - a.h) / (b.h - a.h);
  const [skyTop, skyLow, waterTop, waterDeep] = a.c.map((c, j) => mix(c, b.c[j], t));
  return { skyTop, skyLow, waterTop, waterDeep };
}

// The glow of dawn and dusk sits low: most of the sky keeps its top colour.
// t runs from 0 (top) to 1 (horizon). sea.js draws the same three stops.
export const GLOW = { at: 0.7, share: 0.35 };
export const skyAt = (p, t) =>
  mix(p.skyTop, p.skyLow, t < GLOW.at ? (t / GLOW.at) * GLOW.share : GLOW.share + ((t - GLOW.at) / (1 - GLOW.at)) * (1 - GLOW.share));

export function daylight(hour) {
  const p = (hour - 6.5) / 13;
  return p < 0 || p > 1 ? 0 : Math.min(1, Math.sin(p * Math.PI) * 1.6);
}

// 0 = new moon, 0.5 = full moon (counted from the new moon of 6 Jan 2000).
export function moonPhase(now = Date.now()) {
  const days = (now - Date.UTC(2000, 0, 6, 18, 14)) / 864e5, month = 29.530588;
  return (((days % month) + month) % month) / month;
}

function luminance(c) {
  const [r, g, b] = c.map(v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// Text in the sky is light or dark, whichever reads better over the part of
// the sky it covers. Around sunrise and sunset neither would be readable, so
// the sky is then pushed a little away from the text colour until it is.
export const LIGHT = hex('#f4faf7'), DARK = hex('#06131f');
export const TEXT_REACH = 0.8;
export const READABLE = 4.6; // WCAG AA asks for 4.5
const worst = (p, c) => Math.min(...[0, GLOW.at, TEXT_REACH].map(t => contrast(c, skyAt(p, t))));

export function palette(hour) {
  const p = rawPalette(hour);
  const ink = worst(p, LIGHT) >= worst(p, DARK) ? LIGHT : DARK;
  const away = ink === LIGHT ? [0, 0, 0] : [255, 255, 255];
  const { skyTop, skyLow } = p;
  for (let t = 0; worst(p, ink) < READABLE; t += 0.02) {
    p.skyTop = mix(skyTop, away, t);
    p.skyLow = mix(skyLow, away, t);
  }
  return { ...p, ink };
}

// The topmost water, darkened just enough for light text on it.
export function waterForText(p) {
  let c = p.waterTop;
  for (let i = 0; i < 40 && contrast(LIGHT, c) < READABLE; i++) c = mix(c, DARK, 0.04);
  return c;
}
