// The hidden game: "o mar tem ___", "das Meer hat ___", "the sea has ___".
// It speaks the language chosen on the card. Which words the visitor has found stays
// in this browser and is sent nowhere.
import { KEYS, WORDS, clean, plain, findWord, phrase, nameOf, remark, roomOf } from './words.js';
import { seaTexts, shortList, greeting } from './seatexts.js';
import { createTilt } from './tilt.js';
import { sound } from './sound.js';

const $ = id => document.getElementById(id);
const STORE = 'martemagua.found';
const GREETERS = 3;     // so many found things await a returning visitor; the rest wait for a tap
const FIRST = 'peixe';  // already in the field on the first visit
const STUCK = 25000;    // after so long without a word, or two unknown ones, an idea is offered

// How much fits (words.js says how much room each thing takes) before the oldest takes a break.
const limit = () => (innerHeight < 480 ? 6 : innerWidth < 700 ? 10 : 14);

function load() {
  try { return JSON.parse(localStorage.getItem(STORE)).filter(k => KEYS.includes(k)); } catch { return []; }
}

export function createGame(sea, mark, calm, language) {
  let lang = language(), t = seaTexts[lang];
  const found = new Set([...KEYS.filter(k => WORDS[k].start), ...load()]);
  const greeters = [...found].filter(k => !WORDS[k].start && !WORDS[k].deep).slice(-GREETERS);
  // What the sea has now, the newest last.
  const here = new Set([...KEYS.filter(k => WORDS[k].start), ...greeters]);
  const has = k => here.has(k);
  // The card always shows some life. The game shows only what the visitor brought.
  const show = inGame => { for (const k of KEYS) sea.set(k, has(k) || (!inGame && !!WORDS[k].card)); };
  show(false);

  const save = () => { try { localStorage.setItem(STORE, JSON.stringify([...found])); } catch { /* private window */ } };

  function sentence() {
    const things = [...here].filter(k => k !== 'agua').map(k => phrase(k, lang));
    $('sentence').textContent = has('agua')
      ? `${t.has} ${shortList([phrase('agua', lang), ...things], t)}`
      : t.dry + (things.length ? t.dryBut(shortList(things, t)) : '');
  }

  // mar·tem·polvo, meer·hat·krake, sea·has·octopus. Without a word it is the name of the page.
  const title = word => (word ? mark.show(...t.mark, word) : mark.show('mar', 'tem', 'agua'));
  const titleOf = k => title(lang === 'pt' ? plain(nameOf(k, lang)) : nameOf(k, lang).toLowerCase());

  // The newest first: on a phone only a few fit without swiping. Until there is
  // a second word there is nothing to choose from.
  let stuck = false;
  function chips() {
    $('chips').hidden = found.size < 2 && !stuck;
    $('chips').replaceChildren(...[...(stuck ? [null] : []), ...[...found].reverse()].map(k => {
      const b = document.createElement('button');
      b.type = 'button';
      if (k) {
        b.textContent = nameOf(k, lang); b.dataset.word = k;
        b.setAttribute('aria-pressed', has(k));
        b.onclick = () => toggle(k, !has(k));
      } else {
        b.textContent = t.surprise; b.className = 'surprise';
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
    if (k === 'agua') { if (on) title(); else mark.show(...t.noWater); } else if (on) titleOf(k); else title();
    let tired = null; // the oldest ones, never k itself
    if (on && roomOf(k)) for (const old of [...here]) {
      if ([...here].reduce((sum, x) => sum + roomOf(x), 0) <= limit()) break;
      if (roomOf(old) && old !== k) { put(old, false); tired ??= old; }
    }
    say(tired && !toldFull ? t.full(nameOf(tired, lang)) : on ? remark(k, has, lang) : '');
    if (tired) toldFull = true;
    sentence();
  }

  // What the page says now, and what it says after a while if nothing else happened.
  let later = 0, toldFull = false;
  function say(text, then) {
    clearTimeout(later);
    $('note').textContent = text;
    if (then) later = setTimeout(() => { $('note').textContent = then; }, 6000);
  }

  // Ideas are not pushed on anybody. They are offered to those who seem to need one.
  let waiting = 0, misses = 0;
  function offerIdea() { if (stuck) return; stuck = true; const at = document.activeElement?.dataset?.word; chips(); if (at) document.querySelector(`#chips [data-word="${at}"]`)?.focus({ preventScroll: true }); }
  function awake() { clearTimeout(waiting); waiting = setTimeout(() => (found.size < 2 ? awake() : offerIdea()), STUCK); }

  function submit(raw) {
    const word = clean(raw);
    if (!word) {
      if (raw.trim()) say(t.letters);
      return false; // the text stays, to be corrected
    }
    const k = findWord(word);
    if (!k) {
      sea.sendBottle(word);
      title(word);
      say(t.bottle(word));
      if (++misses >= 2) offerIdea();
      return true;
    }
    const isNew = !found.has(k), full = !toldFull;
    misses = 0;
    found.add(k); save();
    toggle(k, true);
    if (isNew) {
      chips();
      const more = full && toldFull ? $('note').textContent : remark(k, has, lang);
      const thing = t.found(phrase(k, lang));
      // The first word teaches that one can write, the second that words are switches.
      if (found.size === 2) say(`${thing} ${t.yours}`);
      else say(`${thing} ${found.size === KEYS.length ? t.all : more}`.trim(), found.size === 3 ? t.toggles : '');
    }
    return true;
  }

  function surprise() {
    const hidden = KEYS.filter(k => !found.has(k)), off = KEYS.filter(k => !has(k));
    const pool = hidden.length ? hidden : off;
    if (pool.length) submit(pool[Math.floor(Math.random() * pool.length)]);
    $('chips').firstChild.focus({ preventScroll: true });
  }

  const input = $('word'), touch = () => matchMedia('(pointer: coarse)').matches;
  $('dock').addEventListener('submit', e => { e.preventDefault();
    if (submit(input.value) === false) return;
    input.value = '';
    if (touch()) input.blur(); // the keyboard goes, so that one sees what happened
  });
  // The button does not take the focus from the field, or the field would move away under the finger.
  $('done').addEventListener('mousedown', e => e.preventDefault());
  input.addEventListener('focus', () => input.select());
  for (const what of ['input', 'click']) $('game').addEventListener(what, awake);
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
    say(sensor ? t.lean : t.rocks);
  }
  swing.addEventListener('click', () => setSwing(!swinging()));

  sea.listen(what => {
    if (what !== 'limpo') return;
    put('lixo', false); sentence(); title();
    say(t.clean);
  });

  const dock = $('dock');
  const measure = () => { if (dock.offsetHeight && !(touch() && document.activeElement === input)) sea.keepClear($('said').getBoundingClientRect().bottom, dock.offsetHeight + 12); };
  const sizes = new ResizeObserver(measure);
  sizes.observe(dock); sizes.observe($('said'));

  // The language may have been changed on the card since the last dive.
  function speak() {
    lang = language(); t = seaTexts[lang];
    for (const [id, text] of [['sound', t.sound], ['tilt', t.tilt], ['motion', t.motion], ['up', t.up], ['has', t.has], ['done', t.done]]) $(id).textContent = text;
    for (const id of ['sound', 'tilt', 'motion']) $(id).dataset.on = t.on;
    $('game').setAttribute('aria-label', t.game); $('chips').setAttribute('aria-label', t.chips);
    input.placeholder = t.else;
  }

  return {
    enter() {
      speak();
      const first = found.size < 2;
      if (first) input.value = nameOf(FIRST, lang);
      stuck = false; misses = 0; awake();
      show(true); sentence(); chips(); measure();
      say(`${greeting(new Date().getHours(), t)}! ${first ? t.first : t.intro}`);
    },
    leave() {
      if (sound.on) $('sound').click();
      clearTimeout(waiting); clearTimeout(later);
      if (!has('agua')) put('agua', true);
      for (const k of KEYS) if (WORDS[k].deep && has(k)) put(k, false);
      if (swinging()) setSwing(false);
      if (calm) setMotion(false);
      show(false);
      input.value = ''; title();
    },
  };
}
