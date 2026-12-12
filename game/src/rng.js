// Seeded randomness: every run is reproducible from its seed word, and the
// screenshot scenes stage the same frames from the same seed every time.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text ?? 'saltbound');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seed) {
    this.state = hashSeed(seed) || 2654435769;
  }
  next() {
    // mulberry32
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(lo, hi) {
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }
  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }
  chance(p) {
    return this.next() < p;
  }
  shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  weighted(pairs) {
    let total = 0;
    for (const [, w] of pairs) total += w;
    let roll = this.next() * total;
    for (const [value, w] of pairs) {
      roll -= w;
      if (roll <= 0) return value;
    }
    return pairs[pairs.length - 1][0];
  }
}

export function seedWord(rng) {
  const a = ['brine', 'lantern', 'gloam', 'tide', 'verse', 'salt', 'bell', 'reef', 'mist', 'ember'];
  const b = ['fall', 'song', 'keeper', 'deep', 'watch', 'glass', 'hollow', 'spire', 'drift', 'choir'];
  return `${rng.pick(a)}-${rng.pick(b)}-${rng.int(10, 99)}`;
}
