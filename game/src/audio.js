// Procedural WebAudio sounds for The Twin Ateliers — no audio files.
// A soft music-box palette: finds chime up a pentatonic ladder with the
// streak, mistakes thud, hints shimmer, clears ring a little fanfare.

export class SoundBox {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  tone(freq, at, dur, type = 'sine', gain = 0.22, slideTo = null) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, 0, 0.07, 'triangle', 0.10); }

  find(streak = 1) {
    const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
    const base = ladder[Math.min(streak - 1, ladder.length - 1)];
    this.tone(base, 0, 0.34, 'sine', 0.24);
    this.tone(base * 1.5, 0.07, 0.36, 'sine', 0.18);
    this.tone(base * 2, 0.14, 0.42, 'triangle', 0.12);
  }

  wrong() {
    this.tone(196, 0, 0.22, 'sawtooth', 0.10, 147);
    this.tone(98, 0, 0.26, 'triangle', 0.16, 82);
  }

  hint() {
    for (let i = 0; i < 5; i++) this.tone(1046.5 * Math.pow(1.122, i), i * 0.06, 0.3, 'sine', 0.10);
  }

  clear() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, i * 0.11, 0.55, 'triangle', 0.2));
    this.tone(1318.5, 0.46, 0.8, 'sine', 0.18);
    this.tone(1568, 0.58, 0.9, 'sine', 0.12);
  }

  victory() {
    [392, 523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      this.tone(f, i * 0.14, 0.6, 'triangle', 0.2));
    this.tone(1568, 1.15, 1.2, 'sine', 0.16);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
