// The site in a real browser. BASE says where it runs (npm start, see docs/development.md).
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { projects } from '../site/js/content.js';
import { KEYS, WORDS } from '../site/js/words.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE ?? 'http://localhost:8080';
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const DESK = { viewport: { width: 1280, height: 800 } };
// The game's details are tested in Portuguese, the other languages further down.
const PHONE_PT = { ...PHONE, locale: 'pt-BR' }, DESK_PT = { ...DESK, locale: 'pt-BR' };
let browser;
before(async () => { browser = await chromium.launch(); });
after(() => browser.close());

// Opens the page, and fails the test on any error or any request to another site.
function visit(name, options, body, { hour = 12, path = '/' } = {}) {
  test(name, { timeout: 40000 }, async () => {
    const context = await browser.newContext({ locale: 'en-GB', ...options });
    const page = await context.newPage(), wrong = [];
    page.on('pageerror', e => wrong.push(e.message));
    page.on('console', m => m.type() === 'error' && wrong.push(m.text()));
    page.on('request', r => r.url().startsWith(BASE) || wrong.push(`request to ${r.url()}`));
    try {
      await page.clock.install({ time: new Date(2026, 5, 10, hour) });
      await page.goto(BASE + path);
      await page.waitForSelector('#bottle:visible, #game:visible');
      await body(page, context);
      assert.deepEqual(wrong, []);
    } finally { await context.close(); }
  });
}
const text = (page, sel) => page.locator(sel).innerText();
// After surfacing the bottle travels with the camera; a click at its old place would miss it.
const settled = async page => {
  for (let last = NaN, y; ; last = y) {
    y = (await page.locator('#bottle').boundingBox()).y;
    if (Math.abs(y - last) < 4) return;
    await page.waitForTimeout(120);
  }
};
const dive = async page => { await settled(page); await page.locator('#bottle').click({ force: true }); await page.locator('#game').waitFor(); await arrive(page); };
// The journey itself has its own test; the others start where it ends.
const arrive = page => page.evaluate(() => { for (const a of document.getAnimations()) if (Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish(); });
const say = async (page, word) => { await page.fill('#word', word); await page.keyboard.press('Enter'); };

for (const [locale, lang, by] of [['de-DE', 'de', 'von Martin Ulmer'], ['pt-BR', 'pt-BR', 'por Martin Ulmer'], ['fr-FR', 'en', 'by Martin Ulmer']])
  visit(`speaks to a ${locale} browser in ${lang}`, { ...PHONE, locale }, async page => {
    assert.equal(await page.getAttribute('html', 'lang'), lang);
    assert.equal(await text(page, '.by'), by);
  });

visit('no empty projects section, before and after a dive', DESK, async page => {
  const shown = projects.length > 0;
  assert.equal(await page.locator('#projects').isVisible(), shown);
  await dive(page); await page.click('#up'); await page.locator('#card').waitFor();
  assert.equal(await page.locator('#projects').isVisible(), shown);
});

visit('the chosen language is remembered', DESK, async page => {
  await page.click('#langs [lang=de]');
  assert.equal(await page.title(), 'Martemagua von Martin Ulmer');
  await page.reload();
  assert.equal(await text(page, '.by'), 'von Martin Ulmer');
});

for (const [name, size] of [['small phone', { width: 320, height: 568 }], ['phone', { width: 390, height: 844 }], ['phone on its side', { width: 740, height: 360 }], ['tablet', { width: 820, height: 1180 }], ['desktop', { width: 1280, height: 800 }], ['large screen', { width: 2200, height: 1200 }]])
  visit(`fits a ${name}, card and game, in every language`, { viewport: size }, async page => {
    const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    for (const l of ['de', 'en', 'pt']) {
      await page.click(`#langs [lang=${l}]`);
      assert.ok(await sideways() <= 0, l);
      const card = await page.locator('#card').boundingBox(), hero = await page.locator('#hero').boundingBox();
      assert.ok(card.y + card.height <= hero.height * 0.76, `${l}: the card ends at ${card.y + card.height}, the water starts at ${hero.height * 0.76}`);
    }
    await dive(page);
    await say(page, 'bioluminescênciaaa');
    const [mark, said, dock] = await Promise.all(['#mark', '#said', '#dock'].map(s => page.locator(s).boundingBox()));
    const last = await page.locator('#mark i').last().boundingBox();
    assert.ok(last.x + last.width <= size.width, 'the longest word fits');
    assert.ok(mark.y > 40 && said.y + said.height <= dock.y, 'text and field do not overlap');
  });

visit('bottle: dive, and three ways back up', DESK, async page => {
  for (const up of [() => page.click('#up'), () => page.keyboard.press('Escape'), () => page.goBack()]) {
    await dive(page);
    assert.ok(page.url().endsWith('#mar'));
    assert.equal(await page.locator('#card').isVisible(), false);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'word');
    await up();
    await page.locator('#card').waitFor();
    assert.ok(!page.url().endsWith('#mar'));
    assert.equal(await page.evaluate(() => document.activeElement.id), 'bottle');
  }
});

for (const scrolled of [0, 150]) visit(`the way down and up is one movement, page scrolled by ${scrolled}`, PHONE, async page => {
  // Where things are on every frame, from just before the tap.
  const film = (button, ms) => page.evaluate(([button, ms]) => new Promise(done => {
    const frames = [], start = performance.now(), mark = document.getElementById('mark');
    const seen = s => Math.max(0, ...[...document.querySelectorAll(s)].map(e => e.offsetWidth && +getComputedStyle(e).opacity));
    const shot = () => {
      const m = mark.getBoundingClientRect();
      frames.push({ at: performance.now(), x: m.left, y: m.top, size: m.height, text: Math.max(seen('.card'), seen('.said')), bottle: seen('.bottle') });
      if (frames.length === 2) document.getElementById(button).click();
      if (performance.now() - start < ms) requestAnimationFrame(shot); else done(frames);
    };
    shot();
  }), [button, ms]);
  const smooth = (frames, what) => {
    for (let i = 1; i < frames.length; i++) for (const k of ['x', 'y', 'size', 'text'])
      assert.ok(Math.abs(frames[i][k] - frames[i - 1][k]) < (k === 'text' ? .5 : 40) * Math.max(1, (frames[i].at - frames[i - 1].at) / 60), // a slow computer skips frames
        `${what}: ${k} jumps from ${frames[i - 1][k]} to ${frames[i][k]}`);
  };
  await page.evaluate(y => scrollTo(0, y), scrolled);
  const down = await film('bottle', 2600);
  smooth(down, 'down');
  assert.ok(down.slice(0, 10).every(f => f.bottle > .9), 'the bottle does not vanish at the tap');
  assert.equal(down.at(-1).bottle, 0);
  smooth(await film('up', 2600), 'up');
  assert.equal(await page.locator('.ghost').count(), 0, 'nothing is left behind');
  assert.equal(await page.evaluate(() => scrollY), 0);
  assert.equal(await page.locator('#projects').isVisible(), true);
});

visit('changing one\'s mind halfway leaves nothing behind', PHONE, async page => {
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => { location.hash = location.hash ? '' : 'mar'; });
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(2300);
  assert.equal(await page.locator('.ghost, .crossing').count(), 0);
  assert.equal(await page.locator('#game').isVisible(), true);
  assert.equal(await page.locator('#card').isVisible(), false);
  assert.equal(await page.locator('#projects').isVisible(), false);
});

visit('keyboard only: tab to the bottle, or type mar', DESK, async page => {
  await page.locator('#bottle').focus();
  await page.keyboard.press('Enter');
  await page.locator('#game').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#card').waitFor();
  await page.keyboard.type('mar');
  await page.locator('#game').waitFor();
  assert.equal(await page.inputValue('#word'), 'fish', 'the typed letters do not land in the field');
});

visit('a direct link into the sea can be left', PHONE, async page => {
  assert.equal(await page.locator('#card').isVisible(), false);
  await page.click('#up');
  await page.locator('#card').waitFor();
}, { path: '/#mar' });

visit('words: known, unknown, switched off, remembered', PHONE_PT, async page => {
  await dive(page);
  await say(page, 'Barcos');
  assert.match(await text(page, '#sentence'), /e barco$/);
  assert.equal(await page.getAttribute('#mark', 'aria-label'), 'martembarco');
  assert.match(await text(page, '#note'), /você achou barco/);
  await say(page, 'sal');

  await say(page, 'saudade');
  assert.match(await text(page, '#note'), /“saudade” foi embora numa garrafa/);
  assert.equal(await page.getAttribute('#mark', 'aria-label'), 'martemsaudade');

  await page.click('[data-word=agua]');
  assert.match(await text(page, '#sentence'), /já não tem água/);
  assert.equal(await page.getAttribute('#mark', 'aria-label'), 'marsemagua');

  await page.reload();
  await page.locator('[data-word=barco]').waitFor();
  assert.equal(await page.locator('[data-word]').count(), 3);
});

visit('what is not a word gets an answer and stays in the field', PHONE_PT, async page => {
  await dive(page);
  await say(page, '123');
  assert.match(await text(page, '#note'), /só entende letras/);
  assert.equal(await page.inputValue('#word'), '123');
});

visit('large text: the field stays wide enough to type in', PHONE, async page => {
  await dive(page); await say(page, 'fish');
  for (const percent of [130, 200]) {
    await page.evaluate(p => { document.documentElement.style.fontSize = `${p}%`; }, percent);
    assert.ok((await page.locator('#word').boundingBox()).width >= 140, `${percent} %`);
  }
});

for (const [l, word, sentence, note, name, dry] of [
  ['de', 'Hai', /^das Meer hat Wasser und einen Hai$/, /^du hast einen Hai gefunden! jetzt du/, 'meerhathai', /^das Meer hat kein Wasser mehr, aber noch einen Hai/],
  ['en', 'tubarão', /^the sea has water and a shark$/, /^you found a shark! now/, 'seahasshark', /^the sea has no water left, but it still has a shark/],
])
  visit(`the game speaks ${l}, understands every language, and the name comes back`, PHONE, async page => {
    await page.click(`#langs [lang=${l}]`);
    await dive(page);
    await say(page, word);
    assert.match(await text(page, '#sentence'), sentence);
    assert.match(await text(page, '#note'), note);
    assert.equal(await page.getAttribute('#mark', 'aria-label'), name);
    await page.click('[data-word=agua]');
    assert.match(await text(page, '#sentence'), dry);
    assert.doesNotMatch(await text(page, '#game'), /pronto|som|ideia|undefined/);
    await page.click('#up'); await page.locator('#card').waitFor();
    assert.equal(await page.getAttribute('#mark', 'aria-label'), 'martemagua');
  });

visit('typed markup stays text', DESK, async page => {
  await dive(page);
  await say(page, '<img src=x>');
  assert.equal(await page.locator('#said img, #mark img').count(), 0);
});

visit('the first visit: only water, one tap brings the fish, then one learns the rest', PHONE_PT, async page => {
  await dive(page);
  assert.equal(await text(page, '#sentence'), 'o mar tem água');
  assert.equal(await page.inputValue('#word'), 'peixe');
  assert.equal(await page.locator('#chips').isVisible(), false);
  await page.tap('#done');
  assert.equal(await text(page, '#sentence'), 'o mar tem água e peixe');
  assert.match(await text(page, '#note'), /agora é com você/);
  assert.equal(await page.locator('#chips').isVisible(), true);
  assert.equal(await page.getAttribute('#word', 'placeholder'), 'o que mais?');
  assert.notEqual(await page.evaluate(() => document.activeElement.id), 'word', 'the keyboard is closed');
  await page.tap('[data-word=peixe]');
  assert.equal(await text(page, '#sentence'), 'o mar tem água');
  await page.click('#up'); await page.locator('#card').waitFor(); await dive(page);
  assert.equal(await page.inputValue('#word'), '');
});

visit('a full sea: the oldest thing takes a break, weather takes no room', PHONE_PT, async page => {
  await dive(page);
  const on = () => page.locator('[data-word][aria-pressed=true]').count();
  for (const w of ['polvo', 'raia', 'tubarão', 'golfinho', 'barco', 'sereia', 'caranguejo', 'mergulhador', 'tartaruga', 'gaivota']) await say(page, w); // 10 of 10
  assert.equal(await on(), 1 + 10);
  assert.equal(await text(page, '#sentence'), 'o mar tem gaivota, tartaruga, mergulhador e mais 8 coisas');
  await say(page, 'chuva'); await say(page, 'lua');
  assert.equal(await on(), 1 + 12, 'weather comes on top');
  await say(page, 'baleia'); // as big as two
  assert.match(await text(page, '#note'), /você achou baleia! o mar está cheio: pausa para “polvo”/);
  assert.equal(await page.getAttribute('[data-word=polvo]', 'aria-pressed'), 'false');
  assert.equal(await page.getAttribute('[data-word=raia]', 'aria-pressed'), 'false');
  assert.equal(await page.getAttribute('[data-word=chuva]', 'aria-pressed'), 'true');
  assert.equal(await on(), 1 + 11);
});

visit('the keyboard leaves room: only the field stays while typing on a phone', PHONE_PT, async page => {
  await dive(page); await say(page, 'peixe');
  await page.tap('#word');
  assert.equal(await page.locator('#chips').isVisible(), false);
  assert.ok((await page.locator('#dock').boundingBox()).height < 90);
  await page.fill('#word', 'pato'); await page.tap('#done');
  assert.match(await text(page, '#sentence'), /e pato$/);
  assert.equal(await page.locator('#chips').isVisible(), true);
});

visit('the surprise button finds every word', DESK_PT, async page => {
  await dive(page);
  assert.equal(await page.locator('.surprise').count(), 0, 'no ideas at first');
  await say(page, 'saudade'); await say(page, 'amor');
  for (const k of KEYS) if (!WORDS[k].start) await page.locator('.surprise').click();
  assert.equal(await page.locator('[data-word]').count(), KEYS.length);
  assert.match(await text(page, '#note'), /tudo o que o mar tem/);
  await page.waitForTimeout(1500);
  for (const x of [100, 500, 900, 1200]) for (const y of [280, 320, 400, 480, 560]) await page.mouse.click(x, y);
  await page.click('[data-word=agua]');
  await page.waitForTimeout(1500);
  await page.setViewportSize({ width: 700, height: 900 });
  await page.waitForTimeout(500);
});

for (const [name, size] of [['phone', PHONE], ['phone on its side', { viewport: { width: 740, height: 360 }, hasTouch: true, isMobile: true }], ['desktop', DESK]])
  for (const locale of ['pt-BR', 'de-DE', 'en-GB']) visit(`all words found: text, water and field keep apart on a ${name}, ${locale}`, { ...size, locale }, async page => {
    await dive(page);
    for (const w of ['sereia', 'mergulhador', 'cavalo-marinho', 'caranguejo', 'tubarão', 'tartaruga', 'submarino']) await say(page, w);
    const [said, dock] = await Promise.all(['#said', '#dock'].map(s => page.locator(s).boundingBox()));
    assert.ok(said.y + said.height <= size.viewport.height * .38, `the text ends at ${said.y + said.height}`);
    assert.ok(dock.y > size.viewport.height * .55, `the field starts at ${dock.y}`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  });

visit('day and night rule each other out, weather stays in the sea', DESK_PT, async page => {
  const on = k => page.getAttribute(`[data-word=${k}]`, 'aria-pressed');
  await dive(page);
  await say(page, 'lua'); await say(page, 'chuva'); await say(page, 'sol');
  assert.equal(await on('lua'), 'false');
  assert.match(await text(page, '#note'), /arco-íris/);
  await page.click('#up'); await page.locator('#card').waitFor(); await dive(page);
  assert.deepEqual([await on('sol'), await on('chuva')], ['false', 'false']);
});

visit('a returning visitor meets the three newest finds, the rest wait', DESK, async page => {
  const found = ['polvo', 'concha', 'coral', 'raia', 'pato', 'baleia', 'sereia', 'lixo'];
  await page.evaluate(f => localStorage.setItem('martemagua.found', JSON.stringify(f)), found);
  await page.reload(); await dive(page);
  assert.equal(await page.locator('[data-word]').count(), 1 + found.length);
  assert.equal(await page.getAttribute('[data-word=polvo]', 'aria-pressed'), 'false');
  assert.equal(await page.getAttribute('[data-word=lixo]', 'aria-pressed'), 'false');
  assert.equal(await page.locator('[data-word][aria-pressed=true]').count(), 1 + 3);
});

visit('a word in the first instant of the dive brings its things too', DESK_PT, async page => {
  await page.evaluate(() => new Promise(done => {
    addEventListener('hashchange', () => { document.getElementById('word').value = 'lixo'; document.getElementById('done').click(); done(); }, { once: true });
    location.hash = 'mar';
  }));
  await page.waitForTimeout(2200);
  await page.evaluate(() => {
    const sea = document.getElementById('sea');
    for (let y = 230; y < innerHeight; y += 24) for (let x = 12; x < innerWidth; x += 24) sea.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, pointerType: 'mouse' }));
  });
  assert.match(await text(page, '#note'), /o mar está limpo/);
});

visit('rubbish can be cleaned up by touch', DESK_PT, async page => {
  await dive(page);
  await say(page, 'lixo');
  const clean = page.locator('#note', { hasText: 'o mar está limpo' });
  for (let round = 0; round < 12 && !await clean.count(); round++) {
    await page.waitForTimeout(150); // it is still falling in from above
    await page.evaluate(() => { // sweep over the whole sea
      const sea = document.getElementById('sea');
      for (let y = 230; y < innerHeight; y += 24) for (let x = 12; x < innerWidth; x += 24) sea.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, pointerType: 'mouse' }));
    });
  }
  assert.equal(await clean.count(), 1);
  assert.equal(await page.getAttribute('[data-word=lixo]', 'aria-pressed'), 'false');
});

visit('balanço: follows the sensor, rocks by itself without one, stops at the surface', PHONE_PT, async page => {
  await dive(page);
  await page.click('#tilt');
  await page.locator('#note', { hasText: 'balança sozinho' }).waitFor();
  await page.click('#tilt');
  assert.equal(await page.getAttribute('#tilt', 'aria-pressed'), 'false');
  await page.evaluate(() => setInterval(() => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta: 45, gamma: 20 })), 50));
  await page.click('#tilt');
  await page.locator('#note', { hasText: 'incline o celular' }).waitFor();
  await page.click('#up'); await page.locator('#card').waitFor(); await dive(page);
  assert.equal(await page.getAttribute('#tilt', 'aria-pressed'), 'false');
});

visit('sound can be switched on and off, and stops at the surface', DESK, async page => {
  await dive(page);
  await page.click('#sound');
  assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'true');
  await page.click('#up');
  assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false');
});

const picture = page => page.evaluate(() => document.getElementById('sea').toDataURL());
visit('the sea moves by itself', PHONE, async page => {
  const a = await picture(page); await page.waitForTimeout(400);
  assert.notEqual(a, await picture(page));
});
visit('reduced motion: the landing page stands still, the game works', { ...PHONE, reducedMotion: 'reduce' }, async page => {
  const a = await picture(page); await page.waitForTimeout(400);
  assert.equal(a, await picture(page));
  await dive(page); await say(page, 'sal');
  assert.match(await text(page, '#sentence'), /sal/);
  assert.equal(await page.locator('#tilt').isVisible(), false);
  await page.waitForTimeout(600);
  const b = await picture(page); await page.waitForTimeout(400);
  assert.equal(b, await picture(page), 'the game stands still too');
  await say(page, 'barco'); await page.waitForTimeout(600);
  assert.notEqual(b, await picture(page), 'but shows what was added');
  await page.click('#motion');
  const c = await picture(page); await page.waitForTimeout(400);
  assert.notEqual(c, await picture(page), 'and moves when asked to');
});

visit('touching the water still lets the page scroll', PHONE, async page => {
  assert.equal(await page.locator('#sea').evaluate(e => getComputedStyle(e).touchAction), 'pan-y');
  await page.touchscreen.tap(120, 720);
});

const demo = async (page, name) => { const d = page.locator(`[data-demo=${name}]`); await d.scrollIntoViewIfNeeded(); await d.locator('button, select, input').first().waitFor(); return d; };
visit('demos load only when the visitor gets near', PHONE, async page => {
  let loaded = 0;
  page.on('request', r => { if (r.url().includes('/demos/')) loaded++; });
  await page.reload(); await page.waitForSelector('#bottle:visible'); await page.waitForTimeout(400);
  assert.equal(loaded, 0);
  await demo(page, 'hausmanager');
  assert.ok(loaded > 0);
});
for (const [name, size] of [['phone', PHONE], ['desktop', DESK]])
  visit(`demos work and fit on a ${name}`, size, async page => {
    const fm = await demo(page, 'friendmap');
    await fm.locator('.fm-dot', { hasText: 'Nora' }).click();
    assert.match(await fm.locator('.fm-card').innerText(), /Nora knows you, Emre, Paul\./);
    await fm.locator('button', { hasText: 'School' }).click();
    assert.equal(await fm.locator('.fm-dot.dim').count(), 9);

    const fw = await demo(page, 'fernweh');
    await fw.locator('button', { hasText: 'Japan' }).click();
    assert.match(await fw.locator('.fw-info').innerText(), /Flight[\s\S]*Train[\s\S]*about 1\d,\d00 km/);

    const hm = await demo(page, 'hausmanager');
    assert.match(await hm.innerText(), /€3,840\.00/);
    await hm.locator('input').fill('12');
    assert.match(await hm.innerText(), /not at all[\s\S]*€1,574\.40/);

    const ev = await demo(page, 'events');
    assert.match(await ev.innerText(), /May 30[\s\S]*Race, in 13 days[\s\S]*Been to 2 of 5/);
    await ev.locator('input').fill('365');
    assert.match(await ev.innerText(), /Finished in 52:10[\s\S]*Been to 5 of 5/);

    assert.equal(await hm.getByRole('slider', { name: /Brandt family moves out/ }).count(), 1);

    const ga = await demo(page, 'garage');
    assert.equal(await ga.locator('button:visible').count(), 1); // the oil service is due soon
    await ga.locator('input').fill('75000');
    assert.match(await ga.innerText(), /3 services are overdue/);
    await ga.locator('input').fill('62000');
    await ga.getByRole('button', { name: 'Oil service' }).click();
    assert.match(await ga.innerText(), /Oil service\s+15,000 km to go[\s\S]*for 1,000 km[\s\S]*1 service booked, €240/);
    await ga.locator('input').fill('60000');
    assert.match(await ga.innerText(), /less than at the last service \(62,000 km\)/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    await page.evaluate(() => scrollTo(0, 0));
    await page.click('#langs [lang=pt]');
    assert.match(await (await demo(page, 'hausmanager')).innerText(), /Aquecimento/);
  });

test('a miniature that did not load can be tried again', async () => {
  const context = await browser.newContext({ ...PHONE, locale: 'en-GB' }), page = await context.newPage();
  let block = true;
  await page.route('**/demos/events.js*', r => (block ? r.abort() : r.continue()));
  await page.goto(BASE);
  const box = page.locator('[data-demo=events]');
  await box.scrollIntoViewIfNeeded();
  await box.getByText('This did not load.').waitFor();
  block = false;
  await box.getByRole('button', { name: 'Try again' }).click();
  await box.getByText('Hamlet').waitFor();
  await context.close();
});

visit('the first screen shows that there is more, and leads to it', DESK, async page => {
  const title = await page.locator('#projects-title').boundingBox();
  assert.ok(title.y + title.height <= 800);
  await page.getByRole('link', { name: 'Projects' }).click();
  await page.waitForFunction(() => document.getElementById('projects').getBoundingClientRect().top < 5);
});

for (const path of ['/impressum', '/datenschutz'])
  test(`${path} fits a phone and leads back`, async () => {
    const page = await browser.newPage({ viewport: { width: 320, height: 600 } });
    await page.goto(BASE + path);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.click('a[href="/"]');
    await page.waitForSelector('#bottle:visible');
    await page.close();
  });

test('without JavaScript the card is complete', async () => {
  const context = await browser.newContext({ javaScriptEnabled: false }), page = await context.newPage();
  await page.goto(BASE);
  assert.match(await text(page, 'main'), /by Martin Ulmer[\s\S]*LinkedIn[\s\S]*GitHub/);
  assert.equal(await page.locator('#bottle').isVisible(), false);
  await context.close();
});

for (const [name, size] of [['small phone', { width: 320, height: 568 }], ['phone', { width: 390, height: 844 }], ['desktop', { width: 1280, height: 800 }]])
  test(`about Martin: fits a ${name}, strengths show where they come from`, async () => {
    const context = await browser.newContext({ viewport: size, locale: 'de-DE' }), page = await context.newPage(), wrong = [];
    page.on('pageerror', e => wrong.push(e.message));
    page.on('console', m => m.type() === 'error' && wrong.push(m.text()));
    await page.goto(`${BASE}/martin`);
    for (const l of ['en', 'pt', 'de']) {
      await page.click(`#langs [lang=${l}]`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), l);
    }
    // sky.js promises readable text in the upper part of the sky only
    const reach = await page.evaluate(() => { const s = document.querySelector('.surface').getBoundingClientRect(); return (document.querySelector('.actions').getBoundingClientRect().bottom - s.top) / s.height; });
    assert.ok(reach <= 0.8, `text reaches ${reach.toFixed(2)} of the sky`);
    const day = await browser.newPage({ viewport: size });
    await day.clock.install({ time: new Date(2026, 5, 10, 12) });
    await day.goto(`${BASE}/martin`);
    const [sky, ink] = await day.evaluate(() => [getComputedStyle(document.querySelector('.surface')).backgroundImage.match(/\d+/g).slice(1, 4), getComputedStyle(document.querySelector('.surface')).color.match(/\d+/g)]
      .map(c => c.slice(0, 3).reduce((a, b) => a + +b, 0)));
    assert.ok(sky > ink, 'dark text on a bright sky at noon');
    await day.close();
    const build = page.getByRole('button', { name: 'Werkzeuge bauen' });
    await build.click();
    assert.match(await page.locator('.proof:visible').innerText(), /Marsh[\s\S]*Ventum/);
    assert.equal(await page.locator('.way .lit').count(), 3);
    await build.click();
    assert.equal(await page.locator('.proof:visible').count(), 0);
    assert.deepEqual(wrong, []);
    await context.close();
  });

test('about Martin: complete without JavaScript, and a plain CV on paper', async () => {
  const context = await browser.newContext({ javaScriptEnabled: false }), page = await context.newPage();
  await page.goto(`${BASE}/martin`);
  assert.match(await page.locator('main').innerText(), /What I'm good at[\s\S]*MART[\s\S]*Valinhos/);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.portrait').isVisible(), false);
  await context.close();
});

test('server: headers, missing pages, the address in the Impressum', async () => {
  const get = p => fetch(BASE + p);
  const home = await get('/');
  assert.match(home.headers.get('content-security-policy'), /default-src 'none'/);
  for (const p of ['/', '/impressum', '/datenschutz'])
    assert.equal((await get(p)).headers.get('cache-control'), 'public, max-age=0, must-revalidate, no-transform', p);
  assert.equal((await get('/js/main.js')).headers.get('cache-control'), 'public, max-age=0, must-revalidate');
  assert.match((await get('/js/main.js')).headers.get('content-type'), /javascript/);
  assert.equal((await get('/fonts/bricolage-grotesque.woff2')).headers.get('cache-control'), 'public, max-age=31536000, immutable');
  // The tests build with an invented address; the real one is only at Cloudflare.
  const imprint = await (await get('/impressum')).text();
  assert.match(imprint, /Musterweg 1<br>/);
  assert.match(imprint, /<!--email_off--><a href="mailto:info@martemagua\.com"/);
  for (const p of ['/nothing', '/_headers', '/build.js', '/.git/config']) {
    const lost = await get(p);
    assert.equal(lost.status, 404, p);
    assert.match(await lost.text(), /o mar não tem isso/);
  }
});
