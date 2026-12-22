// The way between the card and the sea, as one movement. The page switches at
// once, so keyboard, "back" and screen readers never wait. What has gone lives
// on for a moment as a picture of itself, and what is new comes in gently.
const $ = id => document.getElementById(id);
const hero = $('hero'), page = document.querySelector('main');
const SMOOTH = 'cubic-bezier(.45, 0, .2, 1)', OUT = 'cubic-bezier(.16, 1, .3, 1)';
const REACH = 64; // how far text travels while it fades

export function createCrossing(sea, moor) {
  let end = () => {}, sinking = null, began = 0;

  // How much of the canvas the card hides below its edge.
  const measure = () => { if (!document.body.matches('.under, .crossing')) sea.frame($('sea').clientHeight - hero.clientHeight); };
  new ResizeObserver(measure).observe(hero);
  measure();

  // A lifeless copy at the same place, for looks only.
  function ghost(el) {
    if (el.hidden) return null;
    const r = el.getBoundingClientRect(), g = el.cloneNode(true);
    for (const e of [g, ...g.querySelectorAll('*')]) { e.removeAttribute('id'); e.removeAttribute('data-word'); e.removeAttribute('data-t'); }
    g.inert = true; g.setAttribute('aria-hidden', 'true'); g.classList.add('ghost');
    Object.assign(g.style, { position: 'fixed', margin: 0, transform: 'none', right: 'auto', bottom: 'auto', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px` });
    g.style.fontSize = getComputedStyle(el).fontSize; // the page changes under it
    hero.append(g);
    return g;
  }

  return {
    // Before the page switches. Returns what to do after it has.
    start(down) {
      const mark = $('mark'), was = mark.getBoundingClientRect(), wasText = mark.getAttribute('aria-label');
      const edge = hero.getBoundingClientRect(), scrolled = scrollY, moves = [], ghosts = [];
      const move = (el, frames, options) => { const a = el.animate(frames, { fill: 'backwards', easing: OUT, ...options }); moves.push(a); return a; };
      const leave = (el, y, duration = 420) => {
        const g = ghost(el); if (!g) return;
        ghosts.push(g);
        move(g, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `0 ${y}px` }], { duration, easing: 'ease-in', fill: 'forwards' });
      };
      // The sky moves up when one dives and down when one surfaces, and the text with it.
      if (down) { leave($('card'), -REACH); leave($('langs'), -REACH); }
      else { leave($('said'), REACH); leave(document.querySelector('.tools'), REACH / 2); leave($('dock'), REACH * 1.5); if (wasText !== 'martemagua') leave(mark, 0, 350); }
      if (down) { sinking = $('bottle').cloneNode(true); sinking.removeAttribute('id'); sinking.inert = true; sinking.setAttribute('aria-hidden', 'true'); hero.append(sinking); }
      began = performance.now();
      if (down) page.style.paddingTop = `${edge.height}px`; // the place of the card, which now lies over the page
      document.body.classList.add('crossing');

      return () => {
        // The projects stay where they are until the water has covered them, or come out from under it.
        const rest = [$('projects'), $('footer')];
        if (down) rest.forEach(e => { e.inert = true; });
        else { page.style.paddingTop = 'var(--card-height)'; scrollTo(0, 0); }
        const full = $('sea').clientHeight, card = down ? edge.height : parseFloat(getComputedStyle(page).paddingTop);
        const cut = Math.max(0, full - (down ? edge.bottom : card));
        sea.frame(full - card, down ? scrolled : 0);

        const is = mark.getBoundingClientRect(), scale = was.height / is.height;
        move(mark, [{ transformOrigin: '0 0', transform: `translate(${was.left - is.left}px, ${was.top - is.top}px) scale(${scale})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 1300, easing: SMOOTH });
        if (mark.getAttribute('aria-label') !== wasText) move(mark, [{ opacity: 0 }, { opacity: 1 }], { delay: 150, duration: 700, easing: 'ease-out' });

        const arrive = (el, y, delay, duration = 800) => move(el, [{ opacity: 0, translate: `0 ${y}px` }, { opacity: 1, translate: '0 0' }], { delay, duration });
        let water;
        if (down) {
          water = move(hero, [{ clipPath: `inset(0 0 ${cut}px 0)` }, { clipPath: 'inset(0 0 0 0)' }], { duration: 600, easing: SMOOTH });
          arrive($('said'), REACH / 2, 650); arrive(document.querySelector('.tools'), REACH / 3, 650); arrive($('dock'), REACH * 1.5, 800, 900);
        } else {
          water = move(hero, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: `inset(0 0 ${cut}px 0)` }], { delay: 900, duration: 800, easing: SMOOTH, fill: 'both' });
          arrive($('card'), -REACH / 2, 850); arrive($('langs'), -REACH / 3, 600); arrive($('bottle'), 0, 350, 900);
        }
        const settle = () => { // the rest of the page takes its place
          if (down) { rest.forEach(e => { e.hidden = true; e.inert = false; }); scrollTo(0, 0); }
          page.style.paddingTop = '';
        };
        if (down) water.finished.then(settle, () => {});
        const all = Promise.allSettled(moves.map(a => a.finished));
        const done = () => {
          end = () => {};
          settle();
          document.body.classList.remove('crossing');
          for (const g of ghosts) g.remove();
          sinking?.remove(); sinking = null;
          for (const a of moves) a.cancel();
          if (!down) measure();
        };
        let open = true;
        end = () => { if (open) { open = false; done(); } };
        const mine = end;
        all.then(() => setTimeout(() => mine(), down ? 0 : 100));
      };
    },
    finish() { end(); },
    // The bottle floats up with the water, then goes down before you.
    follow() { if (sinking) moor(sinking, Math.max(0, Math.min(1, (performance.now() - began - 550) / 1000))); },
  };
}
