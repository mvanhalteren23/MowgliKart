/** mulberry32 on an explicit state holder, so runs replay exactly from a seed. */
export function rand(s: { rng: number }): number {
  s.rng = (s.rng + 0x6d2b79f5) >>> 0; let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const range = (s: { rng: number }, a: number, b: number): number => a + rand(s) * (b - a);
export const pick = <T>(s: { rng: number }, xs: readonly T[]): T => xs[Math.floor(rand(s) * xs.length)]!;
export function hash(str: string): number { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; }
