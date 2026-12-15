// audio.js — tiny WebAudio synth: no audio files, every sound is generated.
let ctx = null, enabled = true;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (!enabled) return;
  const a = ac(), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, a.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, a.currentTime + at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + at); o.stop(a.currentTime + at + dur + 0.05);
}
export const sfx = {
  get enabled() { return enabled; },
  toggle() { enabled = !enabled; if (enabled) this.click(); return enabled; },
  click() { tone(660, 0, 0.08, 'triangle', 0.08); },
  found(streak = 1) { // rising chime, brighter with the streak
    const base = 523 * Math.pow(1.059, Math.min(streak - 1, 7));
    tone(base, 0, 0.22, 'sine', 0.18); tone(base * 1.25, 0.07, 0.24, 'sine', 0.16);
    tone(base * 1.5, 0.14, 0.34, 'triangle', 0.15);
  },
  miss() { tone(196, 0, 0.2, 'sawtooth', 0.05); tone(147, 0.05, 0.26, 'sawtooth', 0.045); },
  hint() { tone(880, 0, 0.16, 'sine', 0.1); tone(1175, 0.1, 0.22, 'sine', 0.1); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.4, 'triangle', 0.16)); },
  unlock() { tone(784, 0, 0.18, 'triangle', 0.12); tone(1047, 0.12, 0.3, 'triangle', 0.12); },
};
