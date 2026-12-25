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
export function faults(T, { grade = 0.38, room = 6 } = {}) {
  const bad = []; let km = 0, ki = 0, gm = 0; for (let i = 0; i < T.n; i++) { const k = Math.abs(T.k[i]); if (k > km) { km = k; ki = i; } gm = Math.max(gm, Math.abs(T.y[T.I(i + 1)] - T.y[i]) / T.ds); }
  if (1 / km < T.limit + 2) bad.push({ why: 'tight', i: ki, r: 1 / km }); if (gm > grade) bad.push({ why: 'steep', g: gm });
  for (let i = 0; i < T.n; i += 3) for (let j = i + 35; j < T.n; j += 3) { if (Math.min(j - i, T.n - j + i) * T.ds < 70) continue; const d = Math.hypot(T.x[i] - T.x[j], T.z[i] - T.z[j]); if (d < 2 * T.limit + room && Math.abs(T.y[i] - T.y[j]) < 8.5) { bad.push({ why: 'close', i, j, d }); i += 20; break; } } return bad;
}
/** Put jumps on clear straights, and parcels, coins and boost pads all the way round, keeping out of the way of whatever is there already (`used` = [from, to] in metres). */
export function furnish(def, T, R, used, ramps = 2, leaps = 0) {
  const L = T.length, t = (s) => r4(T.wrap(s) / L), free = (a, b) => used.every(([u, v]) => [-L, 0, L].every((o) => !(a < v + o && b > u + o))), bent = (s, a, b, k) => { for (let e = a; e <= b; e += 4) if (Math.abs(T.sample(T.k, s + e)) > k) return true; return false; }, slope = (s) => Math.abs(T.sample(T.y, s + 20) - T.sample(T.y, s)) / 20, folds = def.folds ?? []; for (const k of ['ramps', 'pads', 'boxes', 'coins', 'gaps']) def[k] ??= [];
  for (let i = 0; i < leaps; i++) { let top = null; for (let s = 70; s < L - 70; s += 4) if (free(s - 30, s + 64) && !bent(s, -4, 46, 0.0205) && T.sample(T.y, s + 34) - T.sample(T.y, s) < 1.6 && T.sample(T.y, s) - T.sample(T.y, s + 34) < 7) { const q = R(); if (!top || q > top[0]) top = [q, s]; } if (!top) break; const s = top[1]; used.push([s - 30, s + 64]); def.ramps.push({ t: t(s), len: 14, h: 3 }); def.gaps.push({ a: t(s + 15), b: t(s + 28) }); def.pads.push({ t: t(s - 18), lat: 0 }, { t: t(s - 18), lat: -5 }, { t: t(s - 18), lat: 5 }); } // big jumps over a gap
  for (let i = 0; i < ramps; i++) { let top = null; for (let s = 70; s < L - 70; s += 6) if (free(s - 28, s + 52) && !bent(s, -8, 48, 0.0155) && slope(s) < 0.1) { const q = R(); if (!top || q > top[0]) top = [q, s]; } if (!top) break; const s = top[1]; used.push([s - 28, s + 52]); def.ramps.push({ t: t(s), len: 13, h: 2.3 }); def.pads.push({ t: t(s - 20), lat: 0 }); }
  const air = (s) => folds.some((f) => f.form === 'plane' && s / L > f.a - 0.01 && s / L < f.b + 0.01), jump = (s) => def.ramps.some((q) => Math.abs(T.delta(q.t * L, s)) < 30) || (def.wheels ?? []).some((q) => Math.abs(T.delta(q.t * L, s)) < 20); for (const q of [0.12, 0.33, 0.55, 0.78]) { let s = q * L; while (air(s) || jump(s)) s += 8; def.boxes.push(t(s)); }
  [0.05, 0.2, 0.27, 0.42, 0.48, 0.63, 0.7, 0.88].forEach((q, i) => { const s = q * L; if (!air(s) && !air(s + 24) && !jump(s) && !jump(s + 24)) def.coins.push({ t: r4(q), lat: [5, -5, 3][i % 3], n: 6 }); }); for (const q of [0.4, 0.92]) { const s = q * L; if (!air(s) && !jump(s)) def.pads.push({ t: t(s), lat: q < 0.5 ? 3.5 : -3.5 }); } return def;
}
/** A side road that swings out from the lap at s0, runs beside it `far` metres away, and comes back at s1. */
export function beside(T, s0, s1, side, far, lift = 0) {
  const L = s1 - s0, N = 48, e = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, out = (u) => Math.min(e(u / 0.34), e((1 - u) / 0.34)); let p = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, q = T.point(s0 + u * L, side * (3.5 + (far - 3.5) * out(u))); return [q.x, q.z]; });
  for (let k = 0; k < 14; k++) p = p.map((q, i) => (i < 3 || i > N - 3 ? q : [0, 1].map((c) => (p[i - 1][c] + 2 * q[c] + p[i + 1][c]) / 4))); const r = resample(p, 22), n = r.length - 1, y0 = T.sample(T.y, s0), y1 = T.sample(T.y, s1); return r.map(([x, z], i) => { const u = i / n, [j, d] = T.nearest(x, z, Math.floor(s0 / T.ds) - 4, Math.ceil(s1 / T.ds) + 4), o = e((d - 12) / 26); return [r1(x), r1(z), r1(lerp(T.y[j], lerp(y0, y1, u) + lift * out(u), o))]; });
}
export { Path, clamp };
