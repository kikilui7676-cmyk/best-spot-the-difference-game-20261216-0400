// Synthesised sound: no audio files. A tiny WebAudio kit — plucks for finds
// (rising with the streak), a soft thud for misses, arpeggios for wins, and
// a gentle generative music-box loop under menus and play.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

function ensureContext() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

/** One enveloped oscillator note. */
function tone(freq, { type = 'sine', dur = 0.22, vol = 0.5, delay = 0, slideTo = null } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

/** Filtered noise burst, for paper-shuffle and thud textures. */
function noise({ dur = 0.16, vol = 0.3, delay = 0, freq = 900 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
  const gain = ac.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export const sfx = {
  /** Find chime climbs the pentatonic ladder with the streak. */
  found(streak = 0) {
    const note = PENTATONIC[Math.min(streak, PENTATONIC.length - 1)];
    tone(note, { type: 'triangle', dur: 0.32, vol: 0.55 });
    tone(note * 2, { type: 'sine', dur: 0.2, vol: 0.18, delay: 0.03 });
    noise({ dur: 0.07, vol: 0.08, freq: 3200 });
  },
  miss() {
    tone(196, { type: 'sine', dur: 0.28, vol: 0.5, slideTo: 130 });
    noise({ dur: 0.14, vol: 0.22, freq: 500 });
  },
  hint() {
    tone(1567.98, { type: 'sine', dur: 0.4, vol: 0.3 });
    tone(2093, { type: 'sine', dur: 0.5, vol: 0.2, delay: 0.12 });
  },
  click() { tone(880, { type: 'triangle', dur: 0.08, vol: 0.25 }); },
  page() { noise({ dur: 0.22, vol: 0.16, freq: 1800 }); },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.5, vol: 0.5, delay: i * 0.11 }));
    tone(1567.98, { type: 'sine', dur: 0.9, vol: 0.3, delay: 0.58 });
  },
  lose() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.42, vol: 0.42, delay: i * 0.16 }));
  },
  award() {
    tone(1046.5, { type: 'triangle', dur: 0.3, vol: 0.45 });
    tone(1567.98, { type: 'triangle', dur: 0.45, vol: 0.45, delay: 0.13 });
  },
  tick() { tone(1174.66, { type: 'square', dur: 0.05, vol: 0.1 }); },
};

/** Generative music-box: a slow random walk on the pentatonic scale over a
 *  soft pad root. Starts on first user gesture (autoplay policy). */
export function startMusic() {
  const ac = ensureContext();
  if (!ac || musicTimer) return;
  const roots = [261.63, 220.0, 174.61, 196.0];
  let walk = 3;
  const step = () => {
    if (!muted) {
      if (musicStep % 16 === 0) {
        const root = roots[Math.floor(musicStep / 16) % roots.length];
        tone(root, { type: 'sine', dur: 3.4, vol: 0.14 });
        tone(root * 1.5, { type: 'sine', dur: 3.4, vol: 0.07 });
      }
      if (musicStep % 2 === 0 && Math.random() < 0.78) {
        walk = Math.max(0, Math.min(PENTATONIC.length - 1, walk + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
        tone(PENTATONIC[walk], { type: 'sine', dur: 1.1, vol: 0.1 });
      }
    }
    musicStep++;
  };
  step();
  musicTimer = setInterval(step, 460);
}
