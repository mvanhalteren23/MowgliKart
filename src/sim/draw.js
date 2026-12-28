// Draw your own course: a finger's loop on squared paper becomes a road that can be raced.
//   code     the drawing itself, 48 points and a name, as a short text that fits in a link
//   course   opens up bends that are too tight, pushes roads apart, lifts one road over the other where they cross, then adds water, a gap to fly over,
//            jumps, parcels and coins, and finally sends a computer driver round to make sure
import { Track, clamp, lerp } from './track.js';
import { Race, rng } from './race.js';
import { faults, r1, r4 } from './sketch.js';
import { KARTS, DRIVERS, CLASSES } from './roster.js';
import { MORE } from './pages-more.js';

const N = 48, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', LIMIT = 15;
const FIRST = ['Wobbly', 'Noodle', 'Sleepy', 'Wiggly', 'Giant', 'Secret', 'Bouncy', 'Pickle', 'Thunder', 'Biscuit', 'Moonlit', 'Tangled', 'Jolly', 'Dizzy', 'Crumpled', 'Golden'], LAST = ['Loop', 'Bay', 'Hills', 'Corner', 'Lagoon', 'Meadow', 'Rapids', 'Valley', 'Circus', 'Island', 'Pass', 'Woods', 'Lane', 'Ridge', 'Falls', 'Park'];
export const nameOf = (n) => `${FIRST[(n >> 4) & 15]} ${LAST[n & 15]}`;
/** A drawing (screen points, any size) as text, or null if it is too small or not a loop. */
export function encode(pts, name = 0) {
  if (pts.length < 8) return null; const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, S = Math.max(w, h); if (!(S > 0)) return null;
  return pack(even([...pts, pts[0]], N).map(([x, y]) => [Math.round(((x - x0 + (S - w) / 2) / S) * 255), Math.round(((y - y0 + (S - h) / 2) / S) * 255)]), name);
}
/** Back to { name, pts: [[x, y] 0..255] }, or null when the text is not a drawing. */
export function decode(s) {
  if (typeof s !== 'string' || s.length !== Math.ceil(((N * 2 + 1) * 8) / 6)) return null; const v = []; let b = 0, n = 0; for (const c of s) { const i = ABC.indexOf(c); if (i < 0) return null; b = (b << 6) | i; n += 6; if (n >= 8) { n -= 8; v.push((b >> n) & 255); b &= (1 << n) - 1; } } return { name: v[0], pts: Array.from({ length: N }, (_, i) => [v[1 + i * 2], v[2 + i * 2]]) };
}
export const rename = (s, name) => { const [b, x] = s.split('.'); return pack(decode(b).pts, name) + (x === undefined ? '' : '.' + x); };
/** The worlds a drawing can be set in: squared paper, or the scenery of one of the later pages. */
export const WORLDS = [{ id: 'sketch', name: 'Squared Paper' }, ...[['castle', 'Castle Hill'], ['dino', 'Dinosaur Land'], ['rocket', 'Outer Space'], ['circus', 'The Circus'], ['reef', 'Under the Waves'], ['snowy', 'Snowy Mountains'], ['garden', 'The Garden']].map(([id, name]) => ({ id, name }))];
const KIND = ['hill', 'ramp'];
/** A drawing with its world and the hills and jumps stamped on it: `at` = how far round the line, 0 to 1. */
export const dress = (s, world = 0, marks = []) => { const b = s.split('.')[0]; return world || marks.length ? `${b}.${ABC[world]}${marks.slice(0, 8).map((m) => ABC[KIND.indexOf(m.kind)] + ABC[Math.min(63, Math.floor((((m.at % 1) + 1) % 1) * 64))]).join('')}` : b; };
/** Takes that apart again: { base, world, marks }, or null when it makes no sense. */
export function undress(s) { if (typeof s !== 'string') return null; const [base, x = '', more] = s.split('.'); if (more !== undefined || !decode(base)) return null; const w = x ? ABC.indexOf(x[0]) : 0, marks = []; if (w < 0 || w >= WORLDS.length || (x && x.length % 2 === 0) || x.length > 17) return null; for (let i = 1; i < x.length; i += 2) { const k = KIND[ABC.indexOf(x[i])], a = ABC.indexOf(x[i + 1]); if (!k || a < 0) return null; marks.push({ kind: k, at: (a + 0.5) / 64 }); } return { base, world: w, marks }; }
/** The same road in another world. */
export function settle(def, world) { const id = WORLDS[world].id; if (id === 'sketch') return def; const p = MORE.find((q) => q.id === id); return { ...def, theme: id, place: WORLDS[world].name, music: p.music, stars: 2, chapters: p.chapters.map((c, i) => (id === 'circus' && !i ? { ...c, name: 'The Show Begins', line: 'Your very own circus!' } : c)) }; }
const pack = (pts, name) => { const v = [name & 255, ...pts.flat()]; let s = '', b = 0, n = 0; for (const c of v) { b = (b << 8) | c; n += 8; while (n >= 6) { n -= 6; s += ABC[(b >> n) & 63]; } b &= (1 << n) - 1; } if (n) s += ABC[(b << (6 - n)) & 63]; return s; };
/** n evenly spaced points along a line, without its end. */
function even(raw, n) { const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const L = cum.at(-1) || 1, o = []; for (let i = 0, j = 0; i < n; i++) { const s = (i / n) * L; while (j < raw.length - 2 && cum[j + 1] < s) j++; const u = (s - cum[j]) / (cum[j + 1] - cum[j] || 1); o.push(raw[j].map((v, q) => lerp(v, raw[j + 1][q], u))); } return o; }
/** A made-up loop for people without a finger to draw with. */
export function doodle(seed) { const r = rng(seed), a = Array.from({ length: 5 }, (_, i) => [(r() - 0.5) * (0.62 / (i + 1)), r() * 6.283]), sx = 0.75 + r() * 0.5; return encode(Array.from({ length: 90 }, (_, i) => { const t = (i / 90) * 6.283; let q = 1; a.forEach(([k, p], j) => (q += k * Math.sin((j + 2) * t + p))); return [Math.cos(t) * q * sx, Math.sin(t) * q]; }), Math.floor(r() * 256)); }

const cross = (a, b, c, d) => { const x = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return x(a, b, c) * x(a, b, d) < 0 && x(c, d, a) * x(c, d, b) < 0; };
const crossings = (p) => { const o = [], n = p.length; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1) && cross(p[i], p[(i + 1) % n], p[j], p[(j + 1) % n])) o.push([i, j]); return o; };
const ring = (a, b, n) => { const d = Math.abs(a - b) % n; return Math.min(d, n - d); };
/** Ease the line until it can be driven: no bend tighter than the road, no two stretches on top of each other. */
function* relax(p, gap) {
  const n = p.length, rMin = LIMIT + 7, near = Math.ceil(70 / gap); let x = crossings(p);
  for (let it = 0; it < 260; it++) { let moved = 0; if (it % 12 === 0) x = crossings(p); const push = p.map(() => [0, 0]);
    for (let i = 0; i < n; i++) { const a = p[(i + n - 2) % n], b = p[(i + 2) % n], c = p[i], u = [c[0] - a[0], c[1] - a[1]], v = [b[0] - c[0], b[1] - c[1]], t = Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])), k = t / ((Math.hypot(...u) + Math.hypot(...v)) / 2 || 1); if (k > 1 / rMin) { const w = Math.min(0.5, (k * rMin - 1) * 0.6 + 0.06); push[i][0] += ((a[0] + b[0]) / 2 - c[0]) * w; push[i][1] += ((a[1] + b[1]) / 2 - c[1]) * w; moved++; } }
    for (let i = 0; i < n; i++) for (let j = i + near; j < n; j++) { if (ring(i, j, n) < near) continue; const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], d = Math.hypot(dx, dy); if (d > 2 * LIMIT + 12 || x.some(([a, b]) => (ring(i, a, n) < 6 && ring(j, b, n) < 6) || (ring(i, b, n) < 6 && ring(j, a, n) < 6))) continue; const w = ((2 * LIMIT + 12 - d) / (d || 1)) * 0.24; push[i][0] += dx * w; push[i][1] += dy * w; push[j][0] -= dx * w; push[j][1] -= dy * w; moved++; }
    for (let i = 0; i < n; i++) { p[i][0] += clamp(push[i][0], -5, 5); p[i][1] += clamp(push[i][1], -5, 5); } if (it % 6 === 5) p = even([...p, p[0]], n); if (!moved && it > 5) break; if (it % 5 === 4) yield; }
  return even([...p, p[0]], Math.round(len(p) / gap));
}
const len = (p) => p.reduce((a, q, i) => a + Math.hypot(q[0] - p[(i + 1) % p.length][0], q[1] - p[(i + 1) % p.length][1]), 0), ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const memo = new Map();
/** The whole journey from text to course. Returns { def } or { why }, where why is something to tell a child. */
export function course(code) { const g = coursing(code); let q; while (!(q = g.next()).done); return q.value; }
/** The same work in small bites, so a game can keep drawing while it waits. */
export function* coursing(code) {
  if (memo.has(code)) return memo.get(code); const u = undress(code); if (!u) return { why: 'That is not a drawing.' }; const { base, world, marks } = u, key = dress(base, 0, marks), wear = (o) => { if (code === key) return o; const w = o.def ? { def: { ...settle(o.def, world), code, id: o.def.id + (code === base ? '' : '-' + code.slice(base.length + 1)) } } : o; memo.set(code, w); return w; }; if (memo.has(key)) return wear(memo.get(key));
  let out = { why: 'That one is too tangled. Try a bigger, simpler loop.' }; for (const [size, wet, more] of [[1150, 2, 1], [1150, 0, 1], [1400, 2, 1], [1400, 0, 1], ...(marks.length ? [[1700, 1, 1], [2000, 0, 1]] : []), [1150, 2, 0], [1150, 0, 0], [1400, 0, 0], [1700, 1, 0], [1700, 0, 0], [2000, 0, 0]]) { const def = yield* attempt(decode(base), size, wet, base, more ? marks : [], more); if (def) { out = { def }; break; } } if (memo.size > 30) memo.clear(); memo.set(key, out); return wear(out);
}
function* attempt(d, size, tricks, code, marks, more) {
  let seed = 7; for (const c of code) seed = (seed * 31 + c.charCodeAt(0)) | 0; const R = rng(seed), gap = 12; let p = d.pts.map(([x, y]) => [-x, -y]); { const q = p.length; for (let k = 0; k < 2; k++) p = p.map((c, i) => [0, 1].map((e) => (p[(i + q - 1) % q][e] + c[e] * 2 + p[(i + 1) % q][e]) / 4)); } // seen from above, right on the paper is -x
  const L0 = len(p); if (L0 < 120) return null; p = p.map((q) => q.map((v) => (v * size) / L0)); p = yield* relax(even([...p, p[0]], Math.round(size / gap)), gap); if (len(p) > 2600 || len(p) < 300) return null; { const k = Math.max(1, 1020 / len(p)); p = p.map((q) => q.map((v) => v * k)); }
  p = even([...p, p[0]], Math.round(len(p) / 20)); const n = p.length, cx = p.reduce((a, q) => a + q[0], 0) / n, cz = p.reduce((a, q) => a + q[1], 0) / n; p = p.map(([x, z]) => [x - cx, z - cz]);
  const flat = (q) => ({ id: 'mine', hw: 9, points: q.map(([x, z]) => [x, z, 4]), boxes: [], coins: [] }); let T = new Track(flat(p)), best = null; for (let i = 0; i < n; i++) { const s = (i / n) * T.length; let c = 0; for (let e = -56; e < 60; e += 4) c += Math.abs(T.sample(T.k, s + e)); const X = crossings(p); if (X.some((v) => v.some((j) => Math.abs(T.delta(s, (j / n) * T.length)) < 90))) c += 5; if (!best || c < best[0]) best = [c, i]; } p = [...p.slice(best[1]), ...p.slice(0, best[1])]; const off = best[1] / n; T = new Track(flat(p));
  const L = T.length, X = crossings(p), used = [[-60, 55]], free = (a, b) => used.every(([u, v]) => [-L, 0, L].every((o) => !(a < v + o && b > u + o))), str = (s, a, b, k) => { for (let e = a; e <= b; e += 4) if (Math.abs(T.sample(T.k, s + e)) > k) return false; return true; };
  if (X.length > 6) return null; const goals = []; // [from, to, height, blend]
  for (const [i, j] of X) { let a = ((i + 0.5) / n) * L, b = ((j + 0.5) / n) * L; if (!free(a - 100, a + 100) || !free(b - 100, b + 100)) if (X.length > 1 && tricks) return null; const up = goals.some((g) => g[2] > 8 && Math.abs(T.delta((g[0] + g[1]) / 2, a)) < 170); if (up) [a, b] = [b, a]; goals.push([a - 26, a + 26, 3, 84], [b - 26, b + 26, 14, 96]); used.push([a - 100, a + 100], [b - 100, b + 100]); }
  const find = (a, b, k, away) => { let top = null; for (let s = 60; s < L - 60; s += 6) if (free(s + a - away, s + b + away) && str(s, a, b, k)) { const q = R() + 1e-3; if (!top || q > top[0]) top = [q, s]; } if (top) used.push([top[1] + a, top[1] + b]); return top && top[1]; }, folds = [], hoops = [];
  // hills and jumps go as near as they can to where they were stamped; a drawing without any gets a hill where there is room for one
  const humps = [], jumps = [], by = (at, a, b, k, away) => { const to = (((at - off) % 1) + 1) % 1 * L; let top = null; for (let s = 62; s < L - 62; s += 4) { const g = Math.abs(T.delta(to, s)); if (g < L * 0.2 && (!top || g < top[0]) && free(s + a - away, s + b + away) && str(s, a, b, k)) top = [g, s]; } if (top) used.push([top[1] + a, top[1] + b]); return top && top[1]; };
  if (more) { for (const m of marks) { const s = m.kind === 'hill' ? by(m.at, -56, 56, 0.03, 6) : by(m.at, -24, 44, 0.0155, 4); if (s === null) { if (size < 1700) return null; } else (m.kind === 'hill' ? humps : jumps).push(s); } }
  const roomy = (l, f) => { for (const d of l) { const s = f(d); if (s !== null) return [s, d]; } return [null, 0]; }; // as long as there is room for
  if (tricks > 0) { const [s, d] = roomy([207, 170, 138], (d) => find(-10, d + 12, 0.026, 78)); if (s !== null) { goals.push([s - 4, s + d + 6, 0, 74]); folds.push({ a: r4(s / L), b: r4((s + d) / L), form: 'boat' }); } }
  if (tricks > 1) { const [s, d] = roomy([225, 185, 150], (d) => find(-10, d + 25, 0.02, 96)); if (s !== null) { goals.push([s - 14, s + 14, 15, 92], [s + 14, s + d + 18, 11, 92]); folds.push({ a: r4(s / L), b: r4((s + d) / L), form: 'plane' }); for (let i = 0; i < Math.floor((d - 22) / 32); i++) hoops.push({ t: r4((s + 26 + i * 32) / L), lat: r1((R() - 0.5) * 9), up: r1(4.5 + R() * 3.5) }); } }
  if (more && !marks.length) { const s = find(-56, 56, 0.026, 10); if (s !== null) humps.push(s); } // the water and the flight come first, they need the most room
  const ph = [R() * 6.28, R() * 6.28], base = (s) => 4.6 + 2.2 * Math.sin((s / L) * 6.283 * 2 + ph[0]) + 1.6 * Math.sin((s / L) * 6.283 * 3 + ph[1]), y = (s) => { let h = base(s); for (const [a, b, g, w] of goals) { const m = (a + b) / 2, e = Math.max(0, Math.abs(T.delta(m, s)) - (b - a) / 2); h = lerp(h, g, 1 - ease(e / w)); } return h; };
  const M = Math.round(L / 11), pts = Array.from({ length: M }, (_, i) => { const s = (i / M) * L, q = T.point(s, 0); return [r1(q.x), r1(q.z), r1(y(s))]; }), def = { id: 'mine-' + (seed >>> 0).toString(36), code, name: nameOf(d.name), place: 'Drawn by hand', theme: 'sketch', mine: true, hw: 9, laps: 3, stars: 1, music: ['harbour1', 'harbour2', 'harbour3'], blurb: 'Your own page. It pops up exactly where you drew it.', points: pts, folds, hoops, waves: [], hills: humps.map((s) => ({ t: r4(s / L), len: 104, h: 8 })), ramps: [], pads: [], coins: [], boxes: [], branches: [],
    chapters: [{ id: 'sun', name: 'A Sunny Morning', line: 'A fresh page. Off you go!', swell: 0.22 }, { id: 'storm', name: 'The Storm Folds In', line: 'Hold on tight!', swell: 0.9, gust: 4 }, { id: 'night', name: 'Lantern Night', line: 'Last lap, follow the lights!', swell: 0.3 }] };
  T = new Track(def); if (faults(T, { grade: 0.36 }).length) return null; const LL = T.length, t = (s) => r4(T.wrap(s) / LL), bent = (s, a, b, k) => { for (let e = a; e <= b; e += 4) if (Math.abs(T.sample(T.k, s + e)) > k) return true; return false; }; const slope = (s) => Math.abs(T.sample(T.y, s + 20) - T.sample(T.y, s)) / 20;
  for (const j of jumps) { const s = (j / L) * LL; def.ramps.push({ t: t(s), len: 13, h: 2.3 }); def.pads.push({ t: t(s - 20), lat: 0 }); }
  for (let i = 0; i < (jumps.length ? 0 : 2); i++) { let top = null; for (let s = 70; s < LL - 70; s += 6) if (free(s - 28, s + 52) && !bent(s, -8, 48, 0.0155) && slope(s) < 0.1) { const q = R(); if (!top || q > top[0]) top = [q, s]; } if (!top) break; const s = top[1]; used.push([s - 28, s + 52]); def.ramps.push({ t: t(s), len: 13, h: 2.3 }); def.pads.push({ t: t(s - 20), lat: 0 }); }
  if (more) { let st = null; const runs = []; for (let i = 0; i <= T.n; i++) { const v = T.k[T.I(i)], on = i < T.n && Math.abs(v) > 0.0095; if (st && (!on || Math.sign(v) !== st[1])) { const a = st[0] * T.ds, b = i * T.ds; if (b - a > 34 && st[2] > 0.65) runs.push([st[2], a, Math.min(b, a + 120)]); st = null; } if (on && !st) st = [i, Math.sign(v), 0]; if (st) st[2] += Math.abs(v) * T.ds; } def.bowls = []; for (const [, a, b] of runs.sort((x, y) => y[0] - x[0])) if (def.bowls.length < 2 && a > 70 && b < LL - 90 && free(a - 10, b + 10) && !T.odd((a + b) / 2, (b - a) / 2 + 10)) { used.push([a - 16, b + 16]); def.bowls.push([r4(a / LL), r4(b / LL)]); } } // the best bends curl up into walls
  const air0 = (s) => folds.some((f) => f.form === 'plane' && s / LL > f.a - 0.01 && s / LL < f.b + 0.01), air = air0, jump = (s) => def.ramps.some((q) => Math.abs(T.delta(q.t * LL, s)) < 30); for (const q of [0.12, 0.33, 0.55, 0.78]) { let s = q * LL; while (air(s) || jump(s)) s += 8; def.boxes.push(t(s)); } [0.05, 0.2, 0.27, 0.42, 0.48, 0.63, 0.7, 0.88].forEach((q, i) => { const s = q * LL; if (!air(s) && !air(s + 24) && !jump(s)) def.coins.push({ t: r4(q), lat: [5, -5, 3][i % 3], n: 6 }); }); for (const q of [0.4, 0.92]) { const s = q * LL; if (!air(s) && !jump(s)) def.pads.push({ t: t(s), lat: q < 0.5 ? 3.5 : -3.5 }); }
  for (const f of folds) if (f.form === 'boat') def.hazards = [{ kind: 'tug', t: r4((f.a + f.b) / 2), amp: 7, speed: 0.7, r: 1.9, in: [1, 2] }]; def.hazards ??= [];
  { const r = new Race({ def, cls: CLASSES[2], mode: 'trial', laps: 1, entries: [{ kart: KARTS[0], driver: { ...DRIVERS[3], ai: { wob: 0 } }, human: -1 }] }), k = r.karts[0]; k.item = null; let wall = 0, off = 0; let bite = 0; while (!k.done && r.time < 150) { if (++bite % 90 === 0) yield; r.step([]); if (k.off) off++; for (const e of r.events) if (e.type === 'wall') wall++; r.events.length = 0; } if (!k.done || wall > 2 || off > 90) return null; def.par = Math.round(k.finish); } // test drive
  return def;
}
