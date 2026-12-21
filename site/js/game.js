// The hidden game: "o mar tem ___". Which words the visitor has found stays
// in this browser and is sent nowhere.
import { KEYS, WORDS, clean, findWord, list, greeting } from './words.js';
import { sound } from './sound.js';

const $ = id => document.getElementById(id);
const STORE = 'martemagua.found';
const EXAMPLES = ['luz', 'barco', 'sal', 'saudade'];

function load() {
  try { return JSON.parse(localStorage.getItem(STORE)).filter(k => k in WORDS); } catch { return []; }
}

export function createGame(sea, mark) {
  const found = new Set([...KEYS.filter(k => WORDS[k].start), ...load()]);
  for (const k of found) if (k !== 'luz') sea.set(k, true); // light turns day into night: only when asked for

  const save = () => { try { localStorage.setItem(STORE, JSON.stringify([...found])); } catch { /* private window */ } };

  function sentence() {
    const names = KEYS.filter(k => k !== 'agua' && sea.has(k)).map(k => WORDS[k].name);
    $('sentence').textContent = sea.has('agua')
      ? `o mar tem ${list(['água', ...names])}`
      : `o mar já não tem água${names.length ? `, mas tem ${list(names)}` : ''}`;
  }

  function chips() {
    $('chips').replaceChildren(...[...found, null].map(k => {
      const b = document.createElement('button');
      b.type = 'button';
      if (k) {
        b.textContent = WORDS[k].name; b.dataset.word = k;
        b.setAttribute('aria-pressed', sea.has(k));
        b.onclick = () => toggle(k, !sea.has(k));
      } else {
        b.textContent = '?'; b.setAttribute('aria-label', 'me surpreenda');
        b.onclick = surprise;
      }
      return b;
    }));
  }

  function toggle(k, on) {
    sea.set(k, on);
    // Updated in place, so the keyboard focus stays on the button.
    document.querySelector(`#chips [data-word="${k}"]`)?.setAttribute('aria-pressed', on);
    mark.show(k === 'agua' && !on ? 'sem' : 'tem', on || k === 'agua' ? k : 'agua');
    $('note').textContent = '';
    sentence();
  }

  function submit(raw) {
    const word = clean(raw);
    if (!word) return;
    const k = findWord(word);
    if (!k) {
      sea.sendBottle(word);
      mark.show('tem', word);
      $('note').textContent = `“${word}” foi embora numa garrafa.`;
      return;
    }
    const isNew = !found.has(k);
    found.add(k); save();
    toggle(k, true);
    if (isNew) { chips(); $('chips').lastChild.scrollIntoView({ block: 'nearest', inline: 'end' }); $('note').textContent = `você achou ${WORDS[k].name}!`; }
  }

  function surprise() {
    const hidden = KEYS.filter(k => !found.has(k)), off = KEYS.filter(k => !sea.has(k));
    const pool = hidden.length ? hidden : off.length ? off : ['saudade'];
    submit(pool[Math.floor(Math.random() * pool.length)]);
    $('chips').lastChild.focus({ preventScroll: true });
  }

  const input = $('word');
  $('dock').addEventListener('submit', e => { e.preventDefault(); submit(input.value); input.value = ''; });
  $('sound').addEventListener('click', e => {
    if (sound.on) sound.stop(); else sound.start();
    e.currentTarget.setAttribute('aria-pressed', sound.on);
  });

  let example = 0;
  const nextExample = () => { input.placeholder = `${EXAMPLES[example++ % EXAMPLES.length]}…`; };
  nextExample();
  setInterval(nextExample, 3500);

  return {
    enter() {
      sentence(); chips();
      $('note').textContent = `${greeting(new Date().getHours())}! escreva uma palavra e veja o que o mar tem.`;
    },
    leave() {
      sea.set('agua', true); sea.set('luz', false);
      if (sound.on) $('sound').click();
      input.value = ''; mark.show('tem', 'agua');
    },
  };
}
