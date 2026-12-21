// Brings the page about Martin to life: language, sky by the clock, and the
// strengths that light up their stations.
import { about } from './about.js';
import { render } from './aboutview.js';
import { LANGS, texts, pickLanguage } from './i18n.js';
import { palette, rgba, waterForText } from './sky.js';

const $ = id => document.getElementById(id), root = document.documentElement, LANG = 'martemagua.lang';
let chosen = null;

function choose(skill) {
  chosen = chosen === skill ? null : skill;
  for (const b of document.querySelectorAll('[data-skill]')) {
    const on = b.dataset.skill === chosen;
    b.setAttribute('aria-expanded', on);
    $(b.getAttribute('aria-controls')).hidden = !on;
  }
  document.querySelector('.way').classList.toggle('chosen', !!chosen);
  for (const li of document.querySelectorAll('.way li')) li.classList.toggle('lit', !!chosen && li.dataset.skills.split(' ').includes(chosen));
}

function setLanguage(l) {
  const t = about[l], keep = chosen;
  root.lang = l === 'pt' ? 'pt-BR' : l;
  document.title = t.title;
  $('about').innerHTML = render(t);
  $('home').setAttribute('aria-label', `martemagua, ${t.home}`);
  $('langs').setAttribute('aria-label', t.language);
  $('top-link').textContent = t.top;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = texts[l][e.dataset.t];
  for (const b of $('langs').children) b.setAttribute('aria-pressed', b.lang === l);
  for (const b of document.querySelectorAll('[data-skill]')) b.onclick = () => choose(b.dataset.skill);
  document.querySelector('.print').onclick = () => print();
  chosen = null;
  if (keep) choose(keep);
}

let stored = null;
try { stored = localStorage.getItem(LANG); } catch { /* storage is blocked */ }
$('langs').append(...LANGS.map(l => Object.assign(document.createElement('button'), {
  type: 'button', lang: l, textContent: l.toUpperCase(), title: { de: 'Deutsch', en: 'English', pt: 'Português' }[l],
  onclick() { setLanguage(l); try { localStorage.setItem(LANG, l); } catch { /* storage is blocked */ } },
})));
setLanguage(pickLanguage(stored, navigator.languages));
$('langs').hidden = false;

// The same sky as on the start page.
function sky() {
  const d = new Date(), p = palette(d.getHours() + d.getMinutes() / 60);
  for (const [name, c] of [['ink', p.ink], ['sky-top', p.skyTop], ['sky-low', p.skyLow], ['sea-top', waterForText(p)]]) root.style.setProperty(`--${name}`, rgba(c));
}
sky();
setInterval(sky, 60000);
