// From a rough loop to a road: shared by the course data and by anything that turns a drawing into a course.
import { Path, clamp, lerp } from './track.js';
export const r1 = (v) => Math.round(v * 10) / 10, r4 = (v) => Math.round(v * 1e4) / 1e4;
/** Closed uniform cubic B-spline through a rough loop of [x, z, height], resampled about every `step` metres. */
export function smooth(ctrl, step = 22) {
  const n = ctrl.length, raw = []; for (let i = 0; i < n; i++) for (let j = 0; j < 40; j++) { const t = j / 40, c = [0, 1, 2, 3].map((q) => ctrl[(i + q) % n]), w = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3].map((v) => v / 6); raw.push([0, 1, 2].map((q) => c.reduce((a, p, k) => a + p[q] * w[k], 0))); }
  raw.push(raw[0]); return resample(raw, step).slice(0, -1).map((p) => p.map(r1));
}
/** Evenly spaced points along a line; the last one is the line's end. */
export function resample(raw, step) {
  const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const L = cum.at(-1), N = Math.max(1, Math.round(L / step)), o = [];
  for (let i = 0, j = 0; i <= N; i++) { const s = (i / N) * L; while (j < raw.length - 2 && cum[j + 1] < s) j++; const u = (s - cum[j]) / (cum[j + 1] - cum[j] || 1); o.push(raw[j].map((v, q) => lerp(v, raw[j + 1][q], u))); } return o;
}
/** What would make this road undrivable: bends tighter than the road is wide, cliffs, or two stretches running into each other. */
export function faults(T, { grade = 0.38, room = 6, dead = () => false } = {}) {
  const bad = [], shot = (i) => T.zones?.length > 0 && T.form(T, T.I(i) * T.ds) === 'shot'; let km = 0, ki = 0, gm = 0; for (let i = 0; i < T.n; i++) { if (dead(i) || dead(i + 1)) continue; const k = Math.abs(T.k[i]), up = Math.abs(T.y[T.I(i + 1)] - T.y[i]) / T.ds; if (shot(i) || shot(i + 1)) { if (up > 2.6) gm = up; continue; } /* a launch may be steep */ if (k > km) { km = k; ki = i; } gm = Math.max(gm, up); }
  if (1 / km < T.limit + 2) bad.push({ why: 'tight', i: ki, r: 1 / km }); if (gm > grade) bad.push({ why: 'steep', g: gm });
  for (let i = 0; i < T.n; i += 3) for (let j = i + 35; j < T.n; j += 3) { if (dead(i) || dead(j)) continue; if (Math.min(j - i, T.n - j + i) * T.ds < 70) continue; const d = Math.hypot(T.x[i] - T.x[j], T.z[i] - T.z[j]); if (d < (shot(i) || shot(j) ? T.limit + 10 : 2 * T.limit + room) && Math.abs(T.y[i] - T.y[j]) < 8.5) { bad.push({ why: 'close', i, j, d }); i += 20; break; } } return bad;
}
export { Path, clamp };
