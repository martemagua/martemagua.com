// Which way is down? The phone's sensor says how it is held, and the sea leans.
// Asked for only when the visitor wants it; the reading never leaves the page.
const RAD = Math.PI / 180;

// beta and gamma as the browser reports them, angle: how the screen is turned.
// The answer is in radians, positive when the right side of the screen is lower.
export function lean(beta, gamma, angle = 0) {
  const b = beta * RAD, g = gamma * RAD, a = angle * RAD;
  const x = Math.cos(b) * Math.sin(g), y = -Math.sin(b); // gravity along the device's own axes
  return Math.asin(Math.max(-1, Math.min(1, x * Math.cos(a) - y * Math.sin(a))));
}

export function createTilt(onLean) {
  let off = () => {};
  return {
    // True if the sensor answers. iPhones ask the visitor first, and only after a tap.
    // Chrome may say "prompt" and still deliver, so only a clear no counts as one.
    async start() {
      const D = window.DeviceOrientationEvent;
      if (!D) return false;
      try { if (D.requestPermission && await D.requestPermission() === 'denied') return false; } catch { return false; }
      off();
      return new Promise(done => {
        const read = e => {
          if (e.beta === null || e.gamma === null) return; // a computer without a sensor
          done(true);
          onLean(lean(e.beta, e.gamma, screen.orientation?.angle ?? window.orientation ?? 0));
        };
        addEventListener('deviceorientation', read);
        off = () => { removeEventListener('deviceorientation', read); done(false); };
        setTimeout(() => done(false), 700);
      });
    },
    stop() { off(); off = () => {}; },
  };
}
