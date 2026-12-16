// Tiny WebAudio synth — no audio files, everything is generated.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, type = 'sine', vol = 0.16, slideTo = null) {
  const c = ac(); if (!c || muted) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime + t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + t0 + dur);
  g.gain.setValueAtTime(0, c.currentTime + t0);
  g.gain.linearRampToValueAtTime(vol, c.currentTime + t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + t0);
  o.stop(c.currentTime + t0 + dur + 0.05);
}

export const sfx = {
  found(combo = 1) {
    const base = 660 + Math.min(combo, 8) * 45;
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.22, 'sine', 0.16);
    tone(base * 2, 0.14, 0.26, 'triangle', 0.10);
  },
  wrong() {
    tone(210, 0, 0.22, 'sawtooth', 0.07, 130);
    tone(150, 0.02, 0.24, 'square', 0.045, 95);
  },
  hint() {
    tone(1180, 0, 0.14, 'triangle', 0.12);
    tone(1560, 0.1, 0.2, 'triangle', 0.12);
    tone(2090, 0.2, 0.3, 'sine', 0.1);
  },
  click() { tone(520, 0, 0.07, 'triangle', 0.07); },
  win() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
      tone(f, i * 0.13, 0.34, 'triangle', 0.15));
  },
  lose() {
    [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.2, 0.36, 'sine', 0.14));
  },
  tick() { tone(980, 0, 0.05, 'square', 0.035); },
};
