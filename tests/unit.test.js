import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { links, projects } from '../site/js/content.js';
import { LANGS, texts, pickLanguage } from '../site/js/i18n.js';
import { KEYS, WORDS, clean, findWord, list, greeting, plain } from '../site/js/words.js';
import { palette, skyAt, contrast, moonPhase, GLOW, TEXT_REACH } from '../site/js/sky.js';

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
  for (const { url } of [...links, ...projects]) assert.ok(!url || /^(https:\/\/|\/files\/|mailto:)/.test(url), url);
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

test('moon: new on 6 Jan 2000, full two weeks later', () => {
  assert.ok(moonPhase(Date.UTC(2000, 0, 6, 18, 14)) < 0.001);
  assert.ok(Math.abs(moonPhase(Date.UTC(2000, 0, 21, 5)) - 0.5) < 0.03);
});

test('every file the page names exists, and nothing comes from elsewhere', () => {
  for (const f of ['index.html', '404.html']) {
    const s = readFileSync(new URL(`../site/${f}`, import.meta.url), 'utf8');
    for (const [, u] of s.matchAll(/(?:src|href)="(\/[^"]+)"/g)) assert.ok(existsSync(new URL(`../site${u}`, import.meta.url)), u);
    assert.doesNotMatch(s, /<(?:script|img)[^>]+src="https?:/);
    assert.doesNotMatch(s, /<link rel="(?:stylesheet|preload)"[^>]+href="https?:/);
  }
  assert.ok(existsSync(new URL('../site/share.png', import.meta.url)), 'share.png');
});
