// The page about Martin. Run with the other unit tests: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { about, PUBLISHED, STATIONS, SKILLS, PROJECTS } from '../site/js/about.js';
import { links } from '../site/js/content.js';
import { LANGS } from '../site/js/i18n.js';
import { LIGHT, contrast, palette, waterForText } from '../site/js/sky.js';

test('it says the same in all three languages', () => {
  const shape = v => (typeof v === 'string' ? (v ? 'text' : 'empty') : Array.isArray(v) ? v.map(shape) : Object.fromEntries(Object.keys(v).sort().map(k => [k, shape(v[k])])));
  for (const l of LANGS) assert.deepEqual(shape(about[l]), shape(about.en), l);
  assert.deepEqual(Object.keys(about.en.stations), STATIONS.map(s => s.id));
  assert.deepEqual(Object.keys(about.en.projects), PROJECTS);
  for (const k of SKILLS) assert.ok(STATIONS.some(s => s.skills.includes(k)), k);
});

test('it is linked exactly when it is released, and holds no private details', () => {
  assert.equal(links.some(x => x.url === '/martin'), PUBLISHED);
  assert.doesNotMatch(JSON.stringify(about), /\+49|\d{5} |@|19\d\d/);
});

test('light text in the topmost water is readable at every minute', () => {
  for (let m = 0; m < 1440; m++) assert.ok(contrast(LIGHT, waterForText(palette(m / 60))) >= 4.5, `${(m / 60).toFixed(2)} h`);
});
