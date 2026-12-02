/**
 * Deterministic number in [0, 1) from a string and a salt.
 * Gives each card its own stable levitation timing without Math.random in render.
 */
export function hash01(input: string, salt = 0): number {
  let h = (2166136261 ^ Math.imul(salt + 1, 374761393)) >>> 0;
  for (let i = 0; i < input.length; i++) {
    h = Math.imul(h ^ input.charCodeAt(i), 16777619) >>> 0;
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519) >>> 0;
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
