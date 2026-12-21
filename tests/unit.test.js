import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { impressum } from '../build.js';
import { about, PUBLISHED, STATIONS, SKILLS, PROJECTS } from '../site/js/about.js';
import { links, projects } from '../site/js/content.js';
import { LANGS, texts, pickLanguage } from '../site/js/i18n.js';
import { KEYS, WORDS, clean, findWord, list, greeting, plain } from '../site/js/words.js';
import { LIGHT, waterForText, palette, skyAt, contrast, moonPhase, GLOW, TEXT_REACH } from '../site/js/sky.js';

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
  for (const [raw, key] of [['água', 'agua'], ['AGUA', 'agua'], ['a\u0301gua', 'agua'], ['algas', 'alga'], [' Peixes ', 'peixe'], ['sardinhas', 'peixe'], ['luzes', 'luz'], ['plâncton', 'luz'], ['barco!', 'barco']])
    assert.equal(findWord(raw), key, raw);
  for (const raw of ['polvo', '', '   ', 'constructor', '__proto__', 'mar']) assert.equal(findWord(raw), null, raw);
});

test('no two words share a spelling', () => {
  const all = KEYS.flatMap(k => [k, ...(WORDS[k].also ?? [])]);
  assert.equal(new Set(all).size, all.length);
  for (const k of KEYS) assert.equal(plain(WORDS[k].name), k);
});

test('typed text is cut down to letters', () => {
  assert.equal(clean('<b>Polvo</b>'), 'bpolvob');
  assert.equal(clean('  peixe   espada 123 '), 'peixe espada');
  assert.equal(clean('x'.repeat(50)).length, 18);
  assert.equal(clean('🐙 1234'), '');
});

test('Portuguese lists and greetings', () => {
  assert.equal(list(['água']), 'água');
  assert.equal(list(['água', 'alga', 'peixe']), 'água, alga e peixe');
  assert.deepEqual([3, 9, 15, 21].map(greeting), ['boa noite', 'bom dia', 'boa tarde', 'boa noite']);
});

test('text in the sky is readable at every minute of the day', () => {
  for (let m = 0; m < 1440; m++) {
    const p = palette(m / 60);
    for (const t of [0, GLOW.at / 2, GLOW.at, TEXT_REACH])
      assert.ok(contrast(p.ink, skyAt(p, t)) >= 4.5, `${(m / 60).toFixed(2)} h at ${t}`);
  }
});

test('light text in the topmost water of the page about Martin is readable at every minute', () => {
  for (let m = 0; m < 1440; m++) assert.ok(contrast(LIGHT, waterForText(palette(m / 60))) >= 4.5, `${(m / 60).toFixed(2)} h`);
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

test('the page about Martin says the same in all three languages', () => {
  const shape = v => (typeof v === 'string' ? (v ? 'text' : 'empty') : Array.isArray(v) ? v.map(shape) : Object.fromEntries(Object.keys(v).sort().map(k => [k, shape(v[k])])));
  for (const l of LANGS) assert.deepEqual(shape(about[l]), shape(about.en), l);
  assert.deepEqual(Object.keys(about.en.stations), STATIONS.map(s => s.id));
  assert.deepEqual(Object.keys(about.en.projects), PROJECTS);
  for (const k of SKILLS) assert.ok(STATIONS.some(s => s.skills.includes(k)), k);
});

test('the page about Martin is linked exactly when it is released, and holds no private details', () => {
  assert.equal(links.some(x => x.url === '/martin'), PUBLISHED);
  assert.doesNotMatch(JSON.stringify(about), /\+49|\d{5} |@|19\d\d/);
});
