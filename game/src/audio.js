// MOONPETAL sound: tiny WebAudio synth, no audio files. A soft pad loop under
// chimes for cards, thuds for hits and a harp arpeggio when a Bloom triggers.
let ctx = null, master = null, muted = false, padTimer = null;
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startPad();
  } catch (e) { /* no audio: the game plays silently */ }
}
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export const isMuted = () => muted;
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol = 0.15, freq = 900, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, (ctx.sampleRate * dur) | 0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}
const CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 220, 329.6]];
let chordIdx = 0;
function startPad() {
  const play = () => {
    if (!muted) for (const f of CHORDS[chordIdx % CHORDS.length]) tone(f, 4.4, 'triangle', 0.028);
    chordIdx++;
  };
  play(); padTimer = setInterval(play, 4200);
}
export const sfx = {
  click: () => tone(660, 0.07, 'triangle', 0.12),
  card: () => { noise(0.12, 0.1, 2400); tone(880, 0.1, 'triangle', 0.1, 1320); },
  draw: () => noise(0.09, 0.07, 3200),
  hit: () => { noise(0.14, 0.22, 500); tone(160, 0.16, 'sawtooth', 0.14, 70); },
  bigHit: () => { noise(0.25, 0.3, 380); tone(110, 0.3, 'sawtooth', 0.2, 45); },
  block: () => { tone(420, 0.12, 'square', 0.07, 300); noise(0.08, 0.08, 1400); },
  hurt: () => tone(300, 0.22, 'sawtooth', 0.16, 140),
  heal: () => [523, 659, 784].forEach((f, i) => tone(f, 0.3, 'sine', 0.12, null, i * 0.09)),
  bloom: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'sine', 0.14, null, i * 0.07)),
  coin: () => { tone(1320, 0.09, 'square', 0.07); tone(1760, 0.16, 'square', 0.07, null, 0.07); },
  potion: () => tone(500, 0.25, 'sine', 0.14, 1000),
  enemyDie: () => { noise(0.3, 0.18, 700); tone(400, 0.4, 'triangle', 0.14, 60); },
  victory: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.6, 'triangle', 0.16, null, i * 0.14)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.7, 'triangle', 0.15, null, i * 0.2)),
  turn: () => tone(740, 0.1, 'triangle', 0.1, 990),
};
