// The big name. It waves like the water and changes with the words of the
// game: mar·tem·agua, meer·hat·boot, sea·without·water.
export function createMark(el, calm) {
  const parts = [...el.children].map((e, i) => ({ e, text: e.textContent, base: i === 1 ? 250 : 680, swing: i === 1 ? 50 : 110 }));
  let letters = [];
  function draw() {
    letters = [];
    for (const p of parts) {
      p.e.replaceChildren(...[...p.text].map(c => {
        const i = document.createElement('i');
        i.textContent = c;
        letters.push({ i, p });
        return i;
      }));
    }
    const whole = parts.map(p => p.text).join('');
    el.setAttribute('aria-label', whole);
    fit();
  }
  // How wide the word is, measured in its own letter height, so the style
  // sheet can make it as large as the screen allows. 1.05: room to wave.
  function fit() {
    const width = parts.reduce((sum, p) => sum + p.e.getBoundingClientRect().width, 0);
    el.style.setProperty('--wide', Math.max(5.6, (width / parseFloat(getComputedStyle(el).fontSize)) * 1.05).toFixed(2));
  }
  draw();
  document.fonts?.ready.then(fit);
  return {
    show(first, middle, word) {
      parts[0].text = first;
      parts[1].text = middle;
      parts[2].text = word.replace(/\s/g, '');
      draw();
    },
    wave(T) {
      if (calm) return;
      letters.forEach(({ i, p }, n) => {
        const s = Math.sin(T * 1.6 - n * .55);
        i.style.fontWeight = Math.round(p.base + p.swing * s);
        i.style.transform = `translateY(${(s * -.03).toFixed(3)}em)`;
      });
    },
  };
}
