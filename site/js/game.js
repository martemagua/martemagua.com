// The hidden game: "o mar tem ___". Which words the visitor has found stays
// in this browser and is sent nowhere.
import { KEYS, WORDS, clean, findWord, shortList, remark, greeting } from './words.js';
import { createTilt } from './tilt.js';
import { sound } from './sound.js';

const $ = id => document.getElementById(id);
const STORE = 'martemagua.found';
const AT_ONCE = 6; // so many found things greet a returning visitor; the rest wait for a tap

function load() {
  try { return JSON.parse(localStorage.getItem(STORE)).filter(k => k in WORDS); } catch { return []; }
}

export function createGame(sea, mark, calm) {
  const found = new Set([...KEYS.filter(k => WORDS[k].start), ...load()]);
  const greeters = [...found].filter(k => !WORDS[k].start && !WORDS[k].deep).slice(-AT_ONCE);
  for (const k of greeters) sea.set(k, true);
  // What the sea has now, the newest last.
  const here = new Set([...KEYS.filter(k => WORDS[k].start), ...greeters]);
  const has = k => here.has(k);

  const save = () => { try { localStorage.setItem(STORE, JSON.stringify([...found])); } catch { /* private window */ } };

  function sentence() {
    const names = [...here].filter(k => k !== 'agua').map(k => WORDS[k].name);
    $('sentence').textContent = has('agua')
      ? `o mar tem ${shortList(['água', ...names])}`
      : `o mar já não tem água${names.length ? `, mas tem ${shortList(names)}` : ''}`;
  }

  // The surprise first, then the newest: on a phone only a few fit without swiping.
  function chips() {
    $('chips').replaceChildren(...[null, ...[...found].reverse()].map(k => {
      const b = document.createElement('button');
      b.type = 'button';
      if (k) {
        b.textContent = WORDS[k].name; b.dataset.word = k;
        b.setAttribute('aria-pressed', has(k));
        b.onclick = () => toggle(k, !has(k));
      } else {
        b.textContent = 'surpresa'; b.className = 'surprise';
        b.onclick = surprise;
      }
      return b;
    }));
    $('chips').scrollTo(0, 0);
  }

  function put(k, on) {
    sea.set(k, on);
    here.delete(k); if (on) here.add(k);
    // Updated in place, so the keyboard focus stays on the button.
    document.querySelector(`#chips [data-word="${k}"]`)?.setAttribute('aria-pressed', on);
  }

  function toggle(k, on) {
    if (on) for (const other of WORDS[k].not ?? []) if (has(other)) put(other, false);
    put(k, on);
    mark.show(k === 'agua' && !on ? 'sem' : 'tem', on || k === 'agua' ? k : 'agua');
    $('note').textContent = on ? remark(k, has) : '';
    sentence();
  }

  function submit(raw) {
    const word = clean(raw);
    if (!word) {
      if (raw.trim()) $('note').textContent = 'o mar só entende letras.';
      return false; // the text stays, to be corrected
    }
    const k = findWord(word);
    if (!k) {
      sea.sendBottle(word);
      mark.show('tem', word);
      $('note').textContent = `“${word}” foi embora numa garrafa.`;
      return true;
    }
    const isNew = !found.has(k);
    found.add(k); save();
    toggle(k, true);
    if (isNew) { chips(); $('note').textContent = `você achou ${WORDS[k].name}! ${found.size === KEYS.length ? 'e com isso, tudo o que o mar tem. por enquanto.' : remark(k, has)}`.trim(); }
    return true;
  }

  function surprise() {
    const hidden = KEYS.filter(k => !found.has(k)), off = KEYS.filter(k => !has(k));
    const pool = hidden.length ? hidden : off.length ? off : ['saudade'];
    submit(pool[Math.floor(Math.random() * pool.length)]);
    $('chips').firstChild.focus({ preventScroll: true });
  }

  const input = $('word');
  $('dock').addEventListener('submit', e => { e.preventDefault(); if (submit(input.value) !== false) input.value = ''; });
  $('sound').addEventListener('click', e => {
    if (sound.on) sound.stop(); else sound.start();
    e.currentTarget.setAttribute('aria-pressed', sound.on);
  });

  // Tilting the phone tilts the sea. Without a sensor, or without permission, it rocks by itself.
  const tilt = createTilt(angle => sea.tilt(angle)), swing = $('tilt');
  swing.hidden = calm;
  // With reduced motion the sea stands still, and this button lets it move.
  const motion = $('motion');
  motion.hidden = !calm;
  const setMotion = on => { motion.setAttribute('aria-pressed', on); sea.move(on); };
  motion.addEventListener('click', () => setMotion(motion.getAttribute('aria-pressed') !== 'true'));
  const swinging = () => swing.getAttribute('aria-pressed') === 'true';
  async function setSwing(on) {
    swing.setAttribute('aria-pressed', on);
    if (!on) { tilt.stop(); sea.rock(false); return; }
    const sensor = await tilt.start();
    if (!swinging()) { tilt.stop(); return; } // switched off while the phone was asking
    if (!sensor) sea.rock(true);
    $('note').textContent = sensor ? 'incline o celular.' : 'o mar balança sozinho.';
  }
  swing.addEventListener('click', () => setSwing(!swinging()));

  sea.listen(what => {
    if (what !== 'limpo') return;
    put('lixo', false); sentence(); mark.show('tem', 'agua');
    $('note').textContent = 'o mar está limpo. obrigado!';
  });

  // The field hints at words not found yet, and at one the sea does not know.
  let example = 0;
  const nextExample = () => {
    const hidden = [...KEYS.filter(k => !found.has(k)).map(k => WORDS[k].name), 'saudade'];
    input.placeholder = `${hidden[example % hidden.length]}…`; example += 5;
  };
  nextExample();
  setInterval(nextExample, 3500);

  const dock = $('dock');
  const measure = () => { if (dock.offsetHeight) sea.keepClear($('said').getBoundingClientRect().bottom, dock.offsetHeight + 12); };
  const sizes = new ResizeObserver(measure);
  sizes.observe(dock); sizes.observe($('said'));

  return {
    enter() {
      sentence(); chips(); measure();
      $('note').textContent = `${greeting(new Date().getHours())}! escreva uma palavra e veja o que o mar tem.`;
    },
    leave() {
      if (!has('agua')) put('agua', true);
      for (const k of KEYS) if (WORDS[k].deep && has(k)) put(k, false);
      if (swinging()) setSwing(false);
      if (calm) setMotion(false);
      if (sound.on) $('sound').click();
      input.value = ''; mark.show('tem', 'agua');
    },
  };
}
