// Small synthesized sound kit. No audio files: every sound is made by an
// oscillator at the moment it is heard, so the game stays a few local files.

let context = null;
let enabled = true;

function ensureContext() {
  if (!enabled) return null;
  if (context === null) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(frequency, duration, type, volume, slideTo) {
  const ctx = ensureContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

export function playJump() {
  tone(320, 0.16, 'triangle', 0.12, 660);
}

export function playCorn() {
  tone(880, 0.09, 'sine', 0.10);
  tone(1320, 0.13, 'sine', 0.08);
}

export function playHit() {
  tone(210, 0.28, 'sawtooth', 0.14, 70);
}

export function playHide() {
  tone(180, 0.12, 'sine', 0.08, 120);
}

export function playAlarm() {
  tone(640, 0.10, 'square', 0.05);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((note, i) => {
    setTimeout(() => tone(note, 0.24, 'triangle', 0.11), i * 115);
  });
}

export function playLose() {
  [392, 330, 262].forEach((note, i) => {
    setTimeout(() => tone(note, 0.26, 'sawtooth', 0.09), i * 150);
  });
}

export function setSoundEnabled(value) {
  enabled = Boolean(value);
}
