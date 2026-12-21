// Draws the page about Martin from the words in about.js. Used twice: by
// build.js for the English page that works without JavaScript, and by martin.js
// in the browser for the other languages. The words are ours, so they go in as
// they are, except for "&".
import { STATIONS, SKILLS, PROJECTS } from './about.js';

const e = s => s.replace(/&/g, '&amp;');

// Until there is a photo: glasses, beard, grey jacket. Light comes from the left.
export const AVATAR = `<svg viewBox="0 0 240 240"><defs><clipPath id="round"><circle cx="120" cy="120" r="116"/></clipPath><clipPath id="face"><path d="M82 96c0-30 16-46 39-46s39 16 39 46c0 34-14 66-39 66s-39-32-39-66z"/></clipPath></defs>
<g clip-path="url(#round)"><path fill="#f0b65a" d="M0 0h240v240H0z"/><path fill="#e79f45" d="M150 0h90v240h-60z"/>
<path d="M22 240c2-40 22-56 62-68l37 14 37-14c40 12 60 28 62 68z" fill="#6d7480"/><path d="M121 186l37-14c40 12 60 28 62 68h-99z" fill="#59606c"/>
<path d="M97 160h48v22l-24 58-24-58z" fill="#fbfaf6"/><path d="M121 240l24-58v-14l-12 8z" fill="#dfe3e6"/><path d="M84 172l13-7 24 75h-12z" fill="#7d8592"/><path d="M158 172l-13-7-24 75h12z" fill="#4c535e"/>
<path d="M102 140h38v26c-6 12-30 12-38 0z" fill="#d99a76"/>
<path d="M76 98c-7-2-8 6-6 14s6 13 11 11zM166 98c7-2 8 6 6 14s-6 13-11 11z" fill="#e3a884"/>
<path d="M82 96c0-30 16-46 39-46s39 16 39 46c0 34-14 66-39 66s-39-32-39-66z" fill="#f0bd99"/>
<g clip-path="url(#face)"><path d="M134 40h40v130h-46c14-30 16-80 6-130z" fill="#e0a581"/>
<path d="M78 108c6 4 8 12 11 18 8-6 20-8 32-8s24 2 32 8c3-6 5-14 11-18v60H78z" fill="#4a2f22"/><path d="M130 118c9 1 17 3 23 8 3-6 5-14 11-18v60h-36z" fill="#3a241a"/>
<path d="M104 133c10 4 24 4 34 0-2 10-8 14-17 14s-15-4-17-14z" fill="#fff"/><path d="M103 132c11 4 25 4 36 0" stroke="#b56a55" stroke-width="3" fill="none" stroke-linecap="round"/></g>
<path d="M78 100c-6-34 10-58 42-60 34-2 52 22 44 60-3-10-6-18-10-24-16 2-34 0-46-7-10 6-24 12-30 31z" fill="#3a241a"/><path d="M84 74c4-16 16-26 34-28-12 8-18 16-20 24-6 2-10 3-14 4z" fill="#5a3b2b"/>
<path d="M90 90c5-4 12-4 18-1M134 89c6-3 13-3 18 1" stroke="#3a241a" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="101" cy="103" r="3.600" fill="#26201d"/><circle cx="141" cy="103" r="3.600" fill="#26201d"/>
<g fill="#fff" fill-opacity=".16" stroke="#1d2430" stroke-width="4"><rect x="86" y="92" width="30" height="23" rx="9"/><rect x="126" y="92" width="30" height="23" rx="9"/></g><path d="M116 101c3-3 7-3 10 0M86 99l-8-2M156 99l8-2" stroke="#1d2430" stroke-width="4" fill="none"/>
<path d="M122 106c-2 6-4 10-1 12 2 1 5 1 7 0" stroke="#c4845f" stroke-width="3" fill="none" stroke-linecap="round"/></g></svg>`;

// One quiet drawing per project: light lines, one part in the sun's yellow.
const DRAWINGS = {
  plugin: '<path d="M6 14h52v52H6zM6 27h52M6 40h52M6 53h52M23 14v52M41 14v52"/><path d="M68 40h20m-8-8 8 8-8 8"/><path d="M100 66h54"/><path class="sun" d="M108 66V44h10v22M123 66V26h10v40M138 66V14h10v52"/>',
  mart: '<path d="M10 18c0-6 12-10 28-10s28 4 28 10-12 10-28 10-28-4-28-10zM10 18v44c0 6 12 10 28 10s28-4 28-10V18M10 40c0 6 12 10 28 10s28-4 28-10"/><path class="sun" d="M92 14h58v34h-32l-12 12V48H92z"/><path d="M104 26h34M104 36h22"/>',
  home: '<circle cx="34" cy="40" r="26"/><path d="M8 40h52M34 14c-14 14-14 38 0 52M34 14c14 14 14 38 0 52"/><path class="sun" d="M78 22h72v14a5 5 0 0 0 0 10v14H78V46a5 5 0 0 0 0-10z"/><path d="M100 22v38" stroke-dasharray="4 5"/>',
  workshop: '<path d="M8 10h144v58H8zM56 10v58M104 10v58"/><path d="M17 20h30v13H17zM17 41h30v13H17zM65 20h30v13H65z"/><path class="sun" d="M113 20h30v13h-30zM113 41h30v13h-30z"/>',
};

export function render(t) {
  const proof = k => STATIONS.filter(s => s.skills.includes(k)).map(s => t.stations[s.id])
    .map(([year, , place]) => `<li><span>${e(year)}</span> ${e(place)}</li>`).join('');
  return `<header class="surface"><div class="who"><h1>${t.hello}</h1><p class="lead">${t.lead}</p><p>${t.now}</p>
    <p class="actions"><a href="https://www.linkedin.com/in/martinulmer/">LinkedIn</a><button type="button" class="print">${t.print}</button></p></div>
    <div class="portrait" role="img" aria-label="${t.avatar}">${AVATAR}</div>
    <svg class="waves" viewBox="0 0 2400 60" preserveAspectRatio="none" aria-hidden="true"><path class="far" d="M0 24C200 4 400 4 600 22s400 18 600 2 400-20 600-2 400 18 600 2v36H0z"/><path class="near" d="M0 34C200 18 400 18 600 34s400 16 600 0 400-16 600 0 400 16 600 0v26H0z"/></svg></header>
  <section class="can"><h2>${t.canTitle}</h2><p class="hint">${t.canHint}</p>
    ${SKILLS.map(k => `<div class="skill"><h3><button type="button" aria-expanded="false" aria-controls="from-${k}" data-skill="${k}">${t.skills[k][0]}</button></h3><div><p>${t.skills[k][1]}</p><p class="with">${t.skills[k][2]}</p><div class="proof" id="from-${k}" hidden><p>${t.from}</p><ul>${proof(k)}</ul></div></div></div>`).join('')}</section>
  <section class="built"><h2>${t.builtTitle}</h2><ul>
    ${PROJECTS.map(k => `<li><svg viewBox="0 0 160 80" aria-hidden="true">${DRAWINGS[k]}</svg><h3>${t.projects[k][0]}</h3><p>${t.projects[k][1]}</p><p class="tag">${t.projects[k][2]}</p></li>`).join('')}</ul></section>
  <section class="way"><h2>${t.wayTitle}</h2><ol>
    ${STATIONS.map(({ id, skills }) => { const [year, what, place, text] = t.stations[id].map(e); return `<li data-skills="${skills.join(' ')}"><span class="year">${year}</span><div><h3>${what}</h3>${place ? `<p>${place}</p>` : ''}</div>${text ? `<p>${text}</p>` : ''}</li>`; }).join('')}</ol></section>
  <section class="else"><h2>${t.elseTitle}</h2><ul>${t.interests.map(([what, more]) => `<li><strong>${what}</strong>${more ? `<span>${more}</span>` : ''}</li>`).join('')}</ul>
    <svg class="bed" viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 92C160 60 330 118 560 84s420-34 640 14v52H0z"/><path d="M0 122c220-26 420 12 640-4s380-10 560 8v24H0z"/></svg></section>`;
}
