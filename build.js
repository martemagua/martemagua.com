// Copies site/ to dist/ and puts the postal address into the Impressum. The
// address is a secret setting at Cloudflare (IMPRESSUM_ADDRESS, lines separated
// by "|"), because this repository is public and never forgets.
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { PUBLISHED, about } from './site/js/about.js';
import { render } from './site/js/aboutview.js';

const PLACE = '<!-- address -->';
const escape = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// live: this build goes to martemagua.com, where the address must not be missing.
export function impressum(html, address, live) {
  if (html.split(PLACE).length !== 2) throw new Error(`impressum.html needs "${PLACE}" exactly once`);
  const lines = (address ?? '').split('|').map(l => l.trim()).filter(Boolean);
  if (live && lines.length < 2) throw new Error('IMPRESSUM_ADDRESS is missing. Set it at Cloudflare as "street and number|postcode and town".');
  return html.replace(PLACE, () => (lines.length ? lines : ['(Testversion ohne Anschrift)']).map(escape).join('<br>\n    '));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { IMPRESSUM_ADDRESS, WORKERS_CI, WORKERS_CI_BRANCH } = process.env;
  rmSync('dist', { recursive: true, force: true });
  cpSync('site', 'dist', { recursive: true });
  const live = !!WORKERS_CI && WORKERS_CI_BRANCH === 'main';
  const file = 'dist/impressum.html';
  writeFileSync(file, impressum(readFileSync(file, 'utf8'), IMPRESSUM_ADDRESS, live));
  // The page about Martin, filled in English; not on martemagua.com until it is released.
  if (live && !PUBLISHED) for (const f of ['martin.html', 'martin.css', 'js/martin.js', 'js/about.js', 'js/aboutview.js']) rmSync(`dist/${f}`);
  else writeFileSync('dist/martin.html', readFileSync('dist/martin.html', 'utf8').replace('<!-- about -->', () => render(about.en)));
  console.log('dist/ is ready');
}
