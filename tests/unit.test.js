import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { impressum } from '../build.js';
import { links, projects } from '../site/js/content.js';
import { LANGS, texts, pickLanguage } from '../site/js/i18n.js';
import { KEYS, WORDS, PAIRS, MAX_LENGTH, clean, findWord, nameOf, spellings, remark, plain } from '../site/js/words.js';
import { seaTexts, list, shortList, greeting } from '../site/js/seatexts.js';
import { createCreatures } from '../site/js/creatures.js';
import { lean } from '../site/js/tilt.js';
import { palette, skyAt, contrast, moonPhase, GLOW, TEXT_REACH } from '../site/js/sky.js';

import * as friendmap from '../site/js/demos/friendmap.js';
import * as fernweh from '../site/js/demos/fernweh.js';
import * as events from '../site/js/demos/events.js';
import * as garage from '../site/js/demos/garage.js';
import * as hausmanager from '../site/js/demos/hausmanager.js';

const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');

test('every text exists in all three languages', () => {
  const keys = Object.keys(texts.en).sort();
  for (const l of LANGS) {
    assert.deepEqual(Object.keys(texts[l]).sort(), keys, l);
    for (const k of keys) assert.ok(texts[l][k].trim(), `${l}.${k}`);
  }
  for (const o of [...links.map(x => x.label), ...projects.map(p => p.text)])
    for (const l of LANGS) assert.ok(o[l]?.trim(), `${l} is missing in ${JSON.stringify(o)}`);
});

test('the English in index.html is the English in i18n.js', () => {
  const found = [...html.matchAll(/data-t="(\w+)"[^>]*>([^<]*)</g)];
  assert.ok(found.length >= 6);
  for (const [, key, text] of found) assert.equal(text, texts.en[key], key);
});

test('links are https or files on this site', () => {
  for (const { url } of [...links, ...projects]) assert.ok(!url || /^(https:\/\/|\/|mailto:|#projects$)/.test(url), url);
});

test('language: own choice, then the browser, then English', () => {
  assert.equal(pickLanguage('pt', ['de-DE']), 'pt');
  assert.equal(pickLanguage(null, ['fr-FR', 'de-AT', 'en']), 'de');
  assert.equal(pickLanguage(null, ['pt-BR']), 'pt');
  assert.equal(pickLanguage('xx', ['fr']), 'en');
  assert.equal(pickLanguage(null, undefined), 'en');
});

test('words are found with or without accents, in the plural and in capitals', () => {
  for (const [raw, key] of [['água', 'agua'], ['AGUA', 'agua'], ['a\u0301gua', 'agua'], ['algas', 'alga'], [' Peixes ', 'peixe'], ['sardinhas', 'peixe'], ['luzes', 'luz'], ['plâncton', 'luz'], ['barco!', 'barco'],
    ['Tubarões', 'tubarao'], ['águas-vivas', 'agua-viva'], ['cavalos marinhos', 'cavalo-marinho'], ['corais', 'coral'], ['baús', 'tesouro'], ['estrelas do mar', 'estrela'], ['músicas', 'musica'], ['navio', 'barco'],
    ['Krake', 'polvo'], ['octopuses', 'polvo'], ['Möwen', 'gaivota'], ['moewe', 'gaivota'], ['Muell', 'lixo'], ['U-Boot', 'submarino'], ['sharks', 'tubarao'], ['Meerjungfrau', 'sereia'], ['jellyfish', 'agua-viva']])
    assert.equal(findWord(raw), key, raw);
  for (const raw of ['saudade', 'Fernweh', 'wanderlust', '', '   ', 's', 'constructor', '__proto__', 'mar', 'Meer', 'sea']) assert.equal(findWord(raw), null, raw);
});

test('no two words share a spelling', () => {
  const all = KEYS.flatMap(spellings);
  assert.equal(new Set(all).size, all.length);
  for (const k of KEYS) assert.equal(plain(nameOf(k, 'pt')), k);
  for (const form of all) assert.ok(form.length <= MAX_LENGTH && plain(clean(form)) === form, `${form} can be typed`);
});

test('words name only words that exist, and every new one says something', () => {
  for (const k of KEYS) {
    for (const other of WORDS[k].not ?? []) assert.ok(WORDS[other].not.includes(k), `${k} and ${other} rule each other out`);
    for (const l of LANGS) assert.ok(WORDS[k][l][0] && (WORDS[k].start || WORDS[k].card || WORDS[k][l][1]), `${k} ${l}`);
  }
  for (const [a, b, texts] of PAIRS) for (const l of LANGS) assert.ok(WORDS[a] && WORDS[b] && texts[l], `${a}, ${b} ${l}`);
  assert.deepEqual(['de', 'en', 'pt'].map(l => nameOf('polvo', l)), ['Krake', 'octopus', 'polvo']);
  assert.equal(remark('sol', k => k === 'chuva', 'pt'), 'olha, um arco-íris!');
  assert.equal(remark('chuva', k => k === 'sol', 'de'), 'schau, ein Regenbogen!');
  assert.equal(remark('sol', () => false, 'en'), WORDS.sol.en[1]);
  assert.equal(remark('agua', () => false, 'pt'), '');
});

test('every word that is not part of sea.js itself has a creature', () => {
  const own = ['agua', 'alga', 'peixe', 'bolha', 'luz', 'sal', 'barco', 'onda', 'vento', 'chuva', 'sol', 'lua', 'musica'];
  const creatures = createCreatures({}, { W: 800, H: 600, surfaceY: () => 230, bedY: () => 550 });
  assert.deepEqual(Object.keys(creatures).sort(), KEYS.filter(k => !own.includes(k)).sort());
  for (const [k, c] of Object.entries(creatures)) {
    assert.ok(['back', 'front', 'top'].includes(c.layer), k);
    for (const o of c.things) assert.ok(Number.isFinite(o.x) && Number.isFinite(o.y), `${k} has a place`);
  }
});

test('the dolphin chases the shark, but not out of the picture', () => {
  for (const W of [390, 1280]) {
    const nothing = () => {}, on = k => ['tubarao', 'golfinho'].includes(k);
    const c = createCreatures({}, { W, H: 800, T: 0, depth: 1, wind: 0, lean: 0, food: [], fish: [], boat: {}, P: {}, surfaceY: () => 300, bedY: () => 660, on, scare: nothing, lure: nothing, disturb: nothing, splash: nothing });
    const all = [...c.tubarao.things, ...c.golfinho.things];
    c.tubarao.enter(); c.golfinho.enter();
    let away = 0;
    for (let i = 0; i < 6000; i++) {
      c.tubarao.update(); c.golfinho.update();
      if (i > 300) for (const o of all) if (o.x < -40 || o.x > W + 40) away++;
    }
    assert.ok(away < 6000 * 3 * .03, `${W} px: away in ${away} of ${5700 * 3} looks`);
  }
});

test('what stays on the sand finds a free place, a new one each time', () => {
  const W = 390, c = createCreatures({}, { W, H: 800, T: 0, on: () => true, surfaceY: () => 300, bedY: () => 660 });
  const seen = new Set();
  let close = 0;
  for (let i = 0; i < 200; i++) {
    for (const k of ['concha', 'tesouro', 'coral', 'estrela']) c[k].enter();
    const xs = ['concha', 'tesouro', 'coral', 'estrela'].flatMap(k => c[k].things.map(o => o.x)).sort((a, b) => a - b);
    assert.ok(xs[0] > 0 && xs.at(-1) < W);
    seen.add(Math.round(c.concha.things[0].x / 20));
    if (xs.some((x, j) => j && x - xs[j - 1] < 15)) close++;
  }
  assert.ok(seen.size > 6, 'not always the same place');
  assert.ok(close < 60, `too close in ${close} of 200`);
});

test('nobody freezes halfway through a turn', () => {
  const nothing = () => {};
  const c = createCreatures({}, { W: 800, H: 800, T: 0, depth: 1, wind: 0, lean: 0, food: [], fish: [], boat: {}, P: {}, surfaceY: () => 300, bedY: () => 660, on: () => false, scare: nothing, lure: nothing, disturb: nothing, splash: nothing });
  const [duck] = c.pato.things;
  duck.vx = -.9; // a short push, then it rests
  for (let i = 0; i < 300; i++) c.pato.update();
  assert.ok(duck.dir < -.99, `faces ${duck.dir}`);
});

test('tilt: the lower side of the screen, however the phone is held', () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < .001, `${a} is not ${b}`), third = Math.PI / 6;
  close(lean(90, 0), 0);               // upright
  close(lean(0, 0), 0);                // flat on the table
  close(lean(0, 30), third);           // flat, right side down
  close(lean(0, -30), -third);
  close(lean(0, 90, 90), 0);           // on its side, level
  close(lean(30, 0, 90), third);       // turned left: the lower end is now on the right
  close(lean(30, 0, 270), -third);     // turned right
});

test('typed text is cut down to letters', () => {
  assert.equal(clean('<b>Polvo</b>'), 'bpolvob');
  assert.equal(clean('  peixe   espada 123 '), 'peixe espada');
  assert.equal(clean('x'.repeat(50)).length, 18);
  assert.equal(clean('🐙 1234'), '');
});

test('the game has every text in all three languages', () => {
  for (const l of LANGS) for (const k in seaTexts.pt) {
    assert.equal(typeof seaTexts[l][k], typeof seaTexts.pt[k], `${l}.${k}`);
    if (Array.isArray(seaTexts.pt[k])) assert.equal(seaTexts[l][k].length, seaTexts.pt[k].length, `${l}.${k}`);
  }
});

test('lists and greetings', () => {
  const { pt, de } = seaTexts;
  assert.equal(list(['a', 'b', 'c'], de), 'a, b und c');
  assert.equal(shortList(['a', 'b', 'c', 'd', 'e'], de), 'a, b, c, d und e');
  assert.equal(shortList(['a', 'b', 'c', 'd', 'e', 'f'], de), 'f, e, d und 3 weitere Dinge');
  assert.equal(list(['água'], pt), 'água');
  assert.equal(list(['água', 'alga', 'peixe'], pt), 'água, alga e peixe');
  assert.deepEqual([3, 9, 15, 21].map(h => greeting(h, pt)), ['boa noite', 'bom dia', 'boa tarde', 'boa noite']);
});

test('text in the sky is readable at every minute of the day', () => {
  for (let m = 0; m < 1440; m++) {
    const p = palette(m / 60);
    for (const t of [0, GLOW.at / 2, GLOW.at, TEXT_REACH])
      assert.ok(contrast(p.ink, skyAt(p, t)) >= 4.5, `${(m / 60).toFixed(2)} h at ${t}`);
  }
});

test('moon: new on 6 Jan 2000, full two weeks later', () => {
  assert.ok(moonPhase(Date.UTC(2000, 0, 6, 18, 14)) < 0.001);
  assert.ok(Math.abs(moonPhase(Date.UTC(2000, 0, 21, 5)) - 0.5) < 0.03);
});

test('every file the page names exists, and nothing comes from elsewhere', () => {
  for (const f of ['index.html', 'martin.html', '404.html', 'impressum.html', 'datenschutz.html']) {
    const s = readFileSync(new URL(`../site/${f}`, import.meta.url), 'utf8');
    for (const [, u] of s.matchAll(/(?:src|href)="(\/[^"]+)"/g)) assert.ok(['', '.html'].some(end => existsSync(new URL(`../site${u}${end}`, import.meta.url))), u);
    assert.doesNotMatch(s, /<(?:script|img)[^>]+src="https?:/);
    assert.doesNotMatch(s, /<link rel="(?:stylesheet|preload)"[^>]+href="https?:/);
  }
  assert.ok(existsSync(new URL('../site/share.png', import.meta.url)), 'share.png');
});

test('demos: every project has one, with all texts in three languages', () => {
  const known = { friendmap, fernweh, hausmanager, events, garage };
  for (const p of projects.filter(p => p.demo)) {
    const { texts: t } = known[p.demo];
    for (const l of LANGS) {
      assert.deepEqual(Object.keys(t[l]).sort(), Object.keys(t.en).sort(), `${p.demo} ${l}`);
      for (const k in t.en) assert.equal(typeof t[l][k], typeof t.en[k], `${p.demo} ${l}.${k}`);
    }
  }
  for (const l of LANGS) assert.equal(fernweh.texts[l].names.length, fernweh.TRIPS.length);
  for (const l of LANGS) {
    for (const k of ['kinds', 'memories']) assert.equal(events.texts[l][k].length, events.EVENTS.length);
    assert.equal(garage.texts[l].names.length, garage.SERVICES.length);
  }
});

test('HausManager demo: every split adds up to the cent, vacancy goes to the landlord', () => {
  for (const cents of [...Object.values(hausmanager.BILLS), 1, 99]) for (const key of ['area', 'people', 'units']) for (let m = 1; m <= 12; m++) {
    const s = hausmanager.split(cents, key, m);
    assert.equal(s.reduce((x, y) => x + y.cents, 0), cents, `${cents} ${key} ${m}`);
    assert.equal(s[0].days + s[3].days, 365);
    if (m === 12) assert.equal(s[3].cents, 0);
  }
  assert.deepEqual(hausmanager.split(384000, 'area', 12).map(s => s.cents), [157440, 122880, 103680, 0]);
});

test('Fernweh demo: distances are right', () => {
  assert.ok(Math.abs(fernweh.distance([13.4, 52.5], [139.7, 35.7]) - 8920) < 60); // Berlin to Tokyo
  assert.ok(Math.abs(fernweh.distance([0, 0], [180, 0]) - Math.PI * 6371) < 1);
});

test('Friend Map demo: the net settles, inside the picture, with room between people', () => {
  for (const size of [friendmap.WIDE, friendmap.NARROW]) {
    const nodes = friendmap.start(size);
    assert.ok(friendmap.settle(nodes, size) < .3, 'or the animation never stops');
    for (const a of nodes) {
      assert.ok(a.x > 0 && a.x < size[0] && a.y > 0 && a.y < size[1]);
      for (const b of nodes) if (a.i < b.i) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 44, `${size}: ${a.name} and ${b.name}`);
    }
  }
});

test('Events demo: days are counted from the right date', () => {
  const [concert] = events.EVENTS; // 14 February, day 45
  assert.deepEqual([44, 45, 46].map(d => events.daysLeft(concert, d)), [1, 0, -1]);
  assert.equal(new Date(events.dateOf(365)).toISOString().slice(0, 10), `${events.YEAR}-12-31`);
});

test('Garage demo: fine, due soon, overdue', () => {
  assert.deepEqual([52999, 53000, 53999, 54000].map(km => garage.state(54000, km)), ['ok', 'soon', 'soon', 'late']);
});

test('build: the address gets into the Impressum, and a live build without it fails', () => {
  const page = readFileSync(new URL('../site/impressum.html', import.meta.url), 'utf8');
  assert.match(impressum(page, ' Musterweg 1 | 12345 Musterstadt ', true), /Musterweg 1<br>\s+12345 Musterstadt/);
  assert.match(impressum(page, '<b>|$&', true), /&lt;b&gt;<br>\s+\$&amp;/);
  for (const missing of [undefined, '', 'Musterweg 1']) assert.throws(() => impressum(page, missing, true), /IMPRESSUM_ADDRESS/);
  assert.match(impressum(page, undefined, false), /Testversion ohne Anschrift/);
  assert.throws(() => impressum('no place', 'a|b', true), /exactly once/);
});
