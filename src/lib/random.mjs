// Deterministic PRNG seeded from a string, so the artwork is stable between runs.
import crypto from 'node:crypto';

export function seededRandom(seed) {
  let a = parseInt(crypto.createHash('md5').update(String(seed)).digest('hex').slice(0, 8), 16);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
