// Deterministic randomness: every scene in the Atlas is grown from one integer
// seed, so the Original and its Twin are built from the exact same world and
// only the planted differences diverge. No Math.random anywhere in scene code.

/** mulberry32 — small, fast, good-enough seeded PRNG. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash a string into a 32-bit seed (FNV-1a). */
export function seedFromString(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A friendly wrapper around a raw PRNG function. */
export class Rng {
  constructor(seed) { this.next = mulberry32(seed); }
  float() { return this.next(); }
  range(lo, hi) { return lo + this.next() * (hi - lo); }
  int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
  chance(p) { return this.next() < p; }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  /** Fisher–Yates shuffle of a copy; the input is left alone. */
  shuffled(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  /** Pick n distinct items. */
  sample(list, n) { return this.shuffled(list).slice(0, n); }
}

/** Clamp helper shared by scene layout and input. */
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

/** Linear interpolation, used by marker and hint animations. */
export function lerp(a, b, t) { return a + (b - a) * t; }

/** Ease-out cubic for pop-in markers. */
export function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
