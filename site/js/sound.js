// All sounds are made in the browser (WebAudio); nothing is downloaded. Silent
// until the visitor switches it on. x runs from 0 (left) to 1 (right) and
// picks the note.
export const sound = {
  ctx: null, on: false,
  start() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
      const c = this.ctx = new C();
      this.master = c.createGain(); this.master.gain.value = 0; this.master.connect(c.destination);
      const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      let last = 0; for (let i = 0; i < len; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
      this.noise = buf;
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = .3;
      const lfo = c.createOscillator(); lfo.frequency.value = .09;
      const lg = c.createGain(); lg.gain.value = 330; lfo.connect(lg); lg.connect(lp.frequency);
      const ag = c.createGain(); ag.gain.value = .32;
      const lg2 = c.createGain(); lg2.gain.value = .2; lfo.connect(lg2); lg2.connect(ag.gain);
      src.connect(lp); lp.connect(ag); ag.connect(this.master); src.start(); lfo.start();
    }
    this.ctx.resume(); this.on = true;
    this.master.gain.setTargetAtTime(.75, this.ctx.currentTime, .4);
    return true;
  },
  stop() { if (!this.ctx) return; this.on = false; this.master.gain.setTargetAtTime(0, this.ctx.currentTime, .15); },
  note(x) { const S = [0, 2, 4, 7, 9], i = Math.floor(Math.min(.999, Math.max(0, x)) * 10); return 392 * Math.pow(2, (S[i % 5] + 12 * Math.floor(i / 5)) / 12); },
  env(g, t, peak, dur) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); },
  bloop(x, vol = 1) {
    if (!this.on) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = this.note(x);
    o.type = 'sine'; o.frequency.setValueAtTime(f * .6, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + .06);
    this.env(g, t, .22 * vol, .18); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + .2);
  },
  pluck(x) {
    if (!this.on) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.value = this.note(x) / 2; this.env(g, t, .18, .7);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + .75);
  },
  splash(vol = 1) {
    if (!this.on) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = .7; this.env(g, t, .9 * vol, .38);
    s.connect(bp); bp.connect(g); g.connect(this.master); s.start(t, Math.random() * 3); s.stop(t + .4);
  },
  // One note that slides: whale, sonar, puffer fish, a drum.
  glide(from, to, dur, vol, type = 'sine') {
    if (!this.on) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
    this.env(g, t, vol, dur); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + .05);
  },
  quack() { this.glide(520, 260, .16, .12, 'sawtooth'); setTimeout(() => this.glide(480, 230, .2, .12, 'sawtooth'), 190); },
  gull() { this.glide(1500, 900, .22, .05, 'triangle'); setTimeout(() => this.glide(1650, 850, .35, .05, 'triangle'), 240); },
  horn() {
    if (!this.on) return; const c = this.ctx, t = c.currentTime, lp = c.createBiquadFilter(), g = c.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 700; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .08); g.gain.setValueAtTime(.16, t + .7); g.gain.exponentialRampToValueAtTime(.0001, t + 1);
    [110, 164.8].forEach(f => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + 1.05); });
    lp.connect(g); g.connect(this.master);
  },
};
