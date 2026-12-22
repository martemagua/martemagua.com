// Puts the page together: language, card, sea, and the way down into the game.
import { links, projects } from './content.js';
import { LANGS, texts, pickLanguage } from './i18n.js';
import { createSea } from './sea.js';
import { createGame } from './game.js';
import { createMark } from './mark.js';
import { createCrossing } from './crossing.js';

const $ = id => document.getElementById(id);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, props = {}, ...children) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
};

/* ---------- language and card ---------- */
const LANG = 'martemagua.lang';
let lang;
function setLanguage(l) {
  lang = l;
  const t = texts[l];
  root.lang = l === 'pt' ? 'pt-BR' : l;
  document.title = `Martemagua ${t.by}`;
  document.querySelector('meta[name=description]').content = t.description;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t];
  $('bottle').setAttribute('aria-label', t.bottle);
  $('langs').setAttribute('aria-label', t.language);
  for (const b of $('langs').children) b.setAttribute('aria-pressed', b.lang === l);
  $('links').replaceChildren(...links.filter(x => x.url && (x.url !== '#projects' || projects.length)).map(x => el('li', {}, el('a', { href: x.url, textContent: x.label[l] }))));
  demos.disconnect();
  $('project-list').replaceChildren(...projects.map(p => {
    const li = el('li', {}, el('div', { className: 'about' },
      el('h3', {}, p.url ? el('a', { href: p.url, textContent: p.name }) : p.name), el('p', { textContent: p.text[l] })));
    if (p.demo) {
      const stage = el('div', { className: `demo ${p.demo}` });
      stage.dataset.demo = p.demo;
      li.append(stage); demos.observe(stage);
    }
    return li;
  }));
}
async function loadDemo(target, language, attempt = 0) {
  try {
    // A failed import is remembered by the browser, so a retry needs a new address.
    const demo = await import(`./demos/${target.dataset.demo}.js${attempt ? `?${attempt}` : ''}`);
    if (!target.isConnected) return; // the language was switched meanwhile
    const t = demo.texts[language];
    target.setAttribute('role', 'group'); target.setAttribute('aria-label', t.label);
    target.replaceChildren();
    demo.mount(target, t, { lang: root.lang, calm });
  } catch (error) {
    console.error(error);
    target.replaceChildren(el('div', { className: 'failed', role: 'status' }, el('p', { textContent: texts[language].demoFailed }),
      el('button', { type: 'button', textContent: texts[language].retry, onclick: () => loadDemo(target, language, attempt + 1) })));
  }
}
// A miniature is fetched only when the visitor is about to reach it.
const demos = new IntersectionObserver(entries => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    demos.unobserve(target);
    loadDemo(target, lang);
  }
}, { rootMargin: '300px' });
let stored = null;
try { stored = localStorage.getItem(LANG); } catch { /* storage is blocked */ }
$('langs').append(...LANGS.map(l => el('button', {
  type: 'button', lang: l, textContent: l.toUpperCase(), title: { de: 'Deutsch', en: 'English', pt: 'Português' }[l],
  onclick() { setLanguage(l); try { localStorage.setItem(LANG, l); } catch { /* storage is blocked */ } },
})));
setLanguage(pickLanguage(stored, navigator.languages));
$('langs').hidden = false;
$('projects').hidden = !projects.length;

/* ---------- the sea ---------- */
const mark = createMark($('mark'), calm);
const bottle = $('bottle');
let sea, crossing, arrived = false, under = false, touches = 0, shownInk, shownWater;
function onFrame({ T, ink, water, moving }) {
  if (ink !== shownInk) root.style.setProperty('--ink', shownInk = ink);
  if (water.edge !== shownWater) {
    shownWater = water.edge;
    if (!under) root.style.setProperty('--water', water.edge);
    root.style.setProperty('--deep', water.deep);
  }
  if (moving) mark.wave(T);
  if (sea) { if (!under) moor(); crossing?.follow(); }
}
// sunk: from 0, afloat, to 1, gone down head first.
function moor(it = bottle, sunk = 0) {
  const { x, y, a } = sea.float(innerWidth < 760 ? .76 : .8);
  it.style.transform = `translate(${x.toFixed(1)}px, ${(y + sunk * 150).toFixed(1)}px) rotate(${(a - .2 + Math.min(1, sunk * 2) * 1.5).toFixed(3)}rad)`;
  it.style.opacity = sunk ? Math.min(1, (1 - sunk) * 2).toFixed(2) : '';
}
// Whoever plays with the water sees the bottle hop: something is in there.
function onTouch() {
  if (under || ++touches % 3) return;
  bottle.classList.remove('hop'); void bottle.offsetWidth; bottle.classList.add('hop');
}
sea = createSea($('sea'), { calm, onFrame, onTouch });
const game = createGame(sea, mark, calm, () => lang);
moor(); bottle.hidden = false;
crossing = createCrossing(sea, moor);

/* ---------- diving: the address decides, so "back" and links work ---------- */
const DEEP = '#mar';
let cameFromHere = false, byTouch = false;
function follow() {
  const down = location.hash === DEEP;
  if (down === under) return;
  crossing.finish();
  const cross = arrived && !calm && crossing.start(down);
  under = down;
  document.body.classList.toggle('under', down);
  for (const id of ['card', 'langs', 'bottle']) $(id).hidden = down;
  if (!cross || !down) { // else they go when the water has covered them
    $('footer').hidden = down;
    $('projects').hidden = down || !projects.length;
  }
  for (const id of ['said', 'game']) $(id).hidden = !down;
  if (!cross) scrollTo(0, 0);
  sea.dive(down);
  if (down) {
    game.enter();
    // On a phone the keyboard would cover the show, so the field waits there.
    (matchMedia('(pointer: fine)').matches ? $('word') : $('game')).focus({ preventScroll: true });
  } else {
    game.leave(); moor();
    bottle.focus({ preventScroll: true, ...(byTouch && { focusVisible: false }) });
    byTouch = false;
  }
  if (cross) cross();
}
addEventListener('hashchange', follow);
const dive = () => { cameFromHere = true; location.hash = DEEP; };
function surface() {
  if (cameFromHere) { cameFromHere = false; history.back(); return; }
  history.replaceState(null, '', location.pathname);
  follow();
}
bottle.addEventListener('click', dive);
$('up').addEventListener('click', e => { byTouch = e.detail > 0; surface(); });

// Typing "mar" anywhere on the card dives too.
let typed = '';
addEventListener('keydown', e => {
  if (under) { if (e.key === 'Escape') surface(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length > 1) return;
  typed = (typed + e.key.toLowerCase()).slice(-3);
  if (typed === 'mar') { typed = ''; e.preventDefault(); dive(); }
});
follow();
arrived = true; // from now on, going up and down is a journey, not a cut

// Keep the field above the phone's keyboard, which covers the page.
const vv = window.visualViewport;
const lift = () => root.style.setProperty('--keyboard', `${under ? Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) : 0}px`);
vv?.addEventListener('resize', lift);
vv?.addEventListener('scroll', lift);
