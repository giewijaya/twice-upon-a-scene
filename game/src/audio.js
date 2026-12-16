// audio.js — every sound is synthesized with WebAudio; the game ships no audio files.
// A soft music-box arpeggio underpins play, finds chime higher as the combo grows.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
const MELODY = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.9;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function sfxClick() { tone(660, 0.07, 'triangle', 0.08); }

export function sfxFound(combo = 1) {
  const base = SCALE[Math.min(combo - 1, SCALE.length - 1)];
  tone(base, 0.34, 'sine', 0.22);
  tone(base * 1.5, 0.4, 'sine', 0.16, 0.07);
  tone(base * 2, 0.5, 'triangle', 0.1, 0.14);
}

export function sfxWrong() {
  tone(196, 0.22, 'sawtooth', 0.07, 0, 147);
  tone(185, 0.22, 'square', 0.04, 0.02, 139);
}

export function sfxHint() {
  for (let i = 0; i < 5; i++) tone(1046.5 * Math.pow(1.122, i), 0.3, 'sine', 0.09, i * 0.06);
}

export function sfxTick() { tone(1174.66, 0.05, 'square', 0.035); }

export function sfxComplete() {
  [0, 2, 4, 7, 4, 7].forEach((n, i) => tone(SCALE[n], 0.55, 'triangle', 0.18, i * 0.11));
  tone(1567.98, 0.9, 'sine', 0.14, 0.66);
}

export function sfxTimeUp() {
  [4, 2, 1, 0].forEach((n, i) => tone(SCALE[n] / 2, 0.5, 'triangle', 0.16, i * 0.16));
}

export function startMusic() {
  ensureAudio();
  if (!ctx || musicTimer) return;
  const playStep = () => {
    if (!muted) {
      const note = SCALE[MELODY[step % MELODY.length]];
      tone(note / 2, 1.15, 'sine', 0.045);
      if (step % 4 === 0) tone(note / 4, 1.8, 'triangle', 0.05);
      if (step % 8 === 6) tone(note * 1.5, 0.7, 'sine', 0.025, 0.18);
    }
    step++;
  };
  playStep();
  musicTimer = setInterval(playStep, 460);
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
