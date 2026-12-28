// Works out the picture book's courses from short descriptions and writes src/sim/pages-more.js. Run: node native/tools/pages.mjs [--draw out.json]
//   ['S', metres, height, 1]  the same, but climbing evenly instead of easing in and out (for a launch)
//   ['S', metres, height]  straight     ['R' | 'L', degrees, radius, height]  bend     ['@', name]  remember this place     height = where the road ends up by then
// The last stretch back to the start is found by itself (`close`: the radius of its two bends, and which ways they may turn).
import { writeFileSync } from 'node:fs';
import { Track, lerp } from '../../src/sim/track.js';
import { faults, resample, r1, r4 } from '../../src/sim/sketch.js';
const TAU = Math.PI * 2, rad = (d) => (d * Math.PI) / 180, mod = (a) => { const q = ((a % TAU) + TAU) % TAU; return q > TAU - 1e-5 ? 0 : q; };
/** One smooth line: a list of [x, z, metres so far], with marks and heights along it. */
function walk(steps, h0) {
  const w = { x: 0, z: 0, a: 0, s: 0, line: [[0, 0]], at: {}, H: [[0, h0]] }, { at, H } = w, go = (w.go = (d, k) => { const n = Math.max(1, Math.ceil(d / 1)); for (let i = 0; i < n; i++) { const e = d / n; w.a -= (k * e) / 2; w.x += Math.sin(w.a) * e; w.z += Math.cos(w.a) * e; w.a -= (k * e) / 2; w.line.push([w.x, w.z]); } w.s += d; });
  for (const [c, p, q, y] of steps) { if (c === '@') { at[p] = w.s; continue; } if (c === 'S') { go(p, 0); if (q !== undefined) H.push([w.s, q, y]); } else { go(rad(p) * q, (c === 'R' ? 1 : -1) / q); if (y !== undefined) H.push([w.s, y]); } }
  return w;
}
/** Shortest bend-straight-bend way home, arriving at (0, -40) facing forward. */
function home(w, r, ways) {
  let best = null; const end = [0, -46]; for (const way of ways) { const e1 = way[0] === 'R' ? 1 : -1, e2 = way[1] === 'R' ? 1 : -1, c1 = [w.x - Math.cos(w.a) * r * e1, w.z + Math.sin(w.a) * r * e1], c2 = [end[0] - r * e2, end[1]], dx = c2[0] - c1[0], dz = c2[1] - c1[1], D = Math.hypot(dx, dz); let L = D, th = Math.atan2(dx, dz); if (e1 !== e2) { if (D < 2 * r) continue; L = Math.sqrt(D * D - 4 * r * r); th -= e1 * Math.atan2(2 * r, L); }
    // turning right makes the heading fall
    for (const dir of e1 === e2 ? [th] : [th]) { const t1 = mod(e1 * (w.a - dir)), t2 = mod(e2 * (dir - 0)), len = (t1 + t2) * r + L; if (!best || len < best.len) best = { len, t1, t2, L, e1, e2, way }; } }
  return best;
}
/** The straight on the way home, wound into bends either side of it, each with a hump on it. */
function slalom(w, D, { deg = 48, bend = 22, up = 0, lead = 14, first = 1 }) {
  const th = rad(deg), unit = 4 * bend * Math.sin(th), n = Math.floor((D - 2 * lead) / unit); if (n < 1) return w.go(D, 0); const rest = (D - n * unit) / 2; w.go(rest, 0); w.peaks = []; let e = first;
  for (let i = 0; i < n; i++) { w.go(th * bend, e / bend); w.go(th * bend, -e / bend); w.peaks.push(w.s); w.go(th * bend, -e / bend); w.go(th * bend, e / bend); e = -e; } w.up = up; w.unit = 4 * th * bend; w.go(rest, 0);
}
export function build(sp) {
  const w = walk(sp.steps, sp.h0 ?? 4), r = sp.close?.r ?? 24, h = home(w, r, sp.close?.ways ?? ['RR', 'LL', 'RL', 'LR']); if (!h) throw Error(sp.id + ': cannot get home'); const stop = w.s; w.go(h.t1 * r, h.e1 / r); sp.sprint ? w.go(h.L, 0) : slalom(w, h.L, sp.close ?? {}); w.go(h.t2 * r, h.e2 / r); if (Math.hypot(w.x, w.z + 46) > 0.6) throw Error(`${sp.id}: missed home by ${Math.hypot(w.x, w.z + 46).toFixed(1)} ${h.way}`); w.H.push([w.s - 6, sp.h0 ?? 4]); w.go(46, 0); w.H.push([w.s, sp.h0 ?? 4]);
  const L = w.s, H = w.H, y = (s) => { let i = 0; while (i < H.length - 2 && s > H[i + 1][0]) i++; const [a, p] = H[i], [b, q] = H[i + 1], u = Math.min(1, Math.max(0, (s - a) / (b - a || 1))); let v = lerp(p, q, H[i + 1][2] ? u : u * u * (3 - 2 * u)); for (const [m, len, up] of [...(sp.humps ?? []), ...(w.up ? w.peaks.map((q) => [q, Math.min(110, w.unit), w.up]) : [])]) { const c = typeof m === 'string' ? w.at[m] : m, d = Math.abs(s - c); if (d < len / 2) v += up * (0.5 + 0.5 * Math.cos((d / len) * TAU)); } return v; };
  const line = w.line.map(([x, z], i) => [x, z, y((i / (w.line.length - 1)) * L)]), points = resample(line, 8).slice(0, -1).map((p) => p.map(r1)), t = (m, o = 0) => { const s = typeof m === 'string' ? w.at[m] : m; if (s === undefined) throw Error(`${sp.id}: no place called ${m}`); return r4((((s + o) / L) % 1 + 1) % 1); };
  // a journey from one place to another: the way home is there for the sums, but it has no road on it
  if (sp.sprint) { w.at.stop = stop; w.at.back = L - 52; }
  const { steps, close, humps, plan, h0, ...rest } = sp, base = { hw: 8, verge: 4.5, laps: 3, waves: [], hazards: [], branches: [], hoops: [], folds: [], ramps: [], pads: [], ...rest, theme: sp.id, points, boxes: [], coins: [] };
  const o = plan(t, new Track(base)), def = { ...base, ...o }; if (sp.sprint) { def.sprint = t(sp.sprint); def.laps = 1; def.folds = [...def.folds, { a: t('stop'), b: t('back'), form: 'none' }]; } if (def.beats || def.rollers || def.hops || def.lofts || def.levers) def.stunts = true; const go = def.sprint ?? 1;
  // everything else goes wherever there is a clear bit of road
  const T = new Track(def), LL = T.length, busy = [[-30, 40]], hit = (s, a, b) => busy.some(([u, v]) => [-LL, 0, LL].some((q) => s + a < v + q && s + b > u + q)); for (const f of def.folds) busy.push([f.a * LL - 12, f.b * LL + 12]); for (const q of T.ramps) busy.push([q.s - 26, q.s + 46]); for (const q of T.hazards) busy.push([q.s0 - 9, q.s0 + 9]); for (const b of T.branches) busy.push([b.from - 6, b.from + 30], [b.to - 40, b.to + 14]); for (const q of def.pads) busy.push([q.t * LL - 5, q.t * LL + 5]); for (const q of T.busy) busy.push([q.s0, q.s1]);
  const find = (want, a, b, k = 9) => { for (let d = 0; d < LL * 0.1; d += 5) for (const e of [1, -1]) { const s = T.wrap(want * go * LL + d * e); if (s > go * LL - 12 && go < 1) continue; if (hit(s, a, b)) continue; let m = 0; for (let u = a; u <= b; u += 4) m = Math.max(m, Math.abs(T.sample(T.k, s + u))); if (m > k) continue; busy.push([s + a, s + b]); return s; } return null; };
  for (const q of go < 1 ? [0.07, 0.2, 0.34, 0.47, 0.6, 0.73, 0.86] : [0.11, 0.3, 0.5, 0.7, 0.88]) { const s = find(q, -7, 7); if (s !== null) def.boxes.push(r4(s / LL)); }
  for (const [i, q] of [0.16, 0.38, 0.6, 0.8].entries()) { const s = find(q, -5, 5, 0.03); if (s !== null) def.pads = [...def.pads, { t: r4(s / LL), lat: i % 2 ? 3 : -3 }]; }
  for (const [i, q] of [0.06, 0.2, 0.27, 0.43, 0.56, 0.66, 0.76, 0.93].entries()) { const s = find(q, -3, 23); if (s !== null) def.coins.push({ t: r4(s / LL), lat: [4.5, -4.5, 2.5, -2.5][i % 4], n: 6 }); }
  for (const f of def.folds) if (f.form === 'boat') { const a = f.a * LL, b = f.b * LL; if (b - a > 80) def.pads.push({ t: r4((a * 0.7 + b * 0.3) / LL), lat: -3.5 }, { t: r4((a * 0.35 + b * 0.65) / LL), lat: 3.5 }); for (let s = a + 24, i = 0; s < b - 40; s += 60, i++) def.coins.push({ t: r4(s / LL), lat: i % 2 ? -4 : 4, n: 5 }); } else if (f.form === 'plane' && !def.hoops.some((q) => q.t > f.a && q.t < f.b)) { const n = Math.floor(((f.b - f.a) * LL - 20) / 30); for (let i = 0; i < n; i++) def.hoops.push({ t: r4(f.a + (24 + i * 30) / LL), lat: [0, -4, 4, 0, 5, -3][i % 6], up: [6, 5, 7.5, 4.5, 7, 6][i % 6] }); }
  return { def, T: new Track(def), marks: w.at, L };
}
/** How much a road twists and how much it climbs, per kilometre: whole turns, and metres up plus metres down. */
export function lively(T) { let k = 0, y = 0, hi = -1e9, lo = 1e9; for (let i = 0; i < T.n; i++) { k += Math.abs(T.k[i]) * T.ds; y += Math.abs(T.y[T.I(i + 1)] - T.y[i]); hi = Math.max(hi, T.y[i]); lo = Math.min(lo, T.y[i]); } return { turns: k / TAU / (T.length / 1000), climb: y / (T.length / 1000), range: hi - lo }; }
/** What is wrong with the road, leaving out the part of a one-way page that is never driven. */
export const wrong = (T) => { const dead = (i) => T.def.sprint && T.form(T, T.I(i) * T.ds) === 'none'; return faults(T, { dead }); };
if (process.argv[1]?.endsWith('pages.mjs')) {
  const { BOOK } = await import('./book-plans.mjs'), out = [], draw = [], only = process.argv.includes('--draw') ? process.argv.slice(process.argv.indexOf('--draw') + 2) : []; let bad = 0;
  for (const sp of BOOK) { if (only.length && !only.includes(sp.id)) continue; try { const { def, T, marks, L } = build(sp), f = wrong(T), v = lively(T); bad += f.length; console.log(sp.id.padEnd(8), T.length.toFixed(0) + ' m' + (def.sprint ? ' drive ' + (def.sprint * T.length).toFixed(0) : ''), 'turns/km', v.turns.toFixed(1), 'climb/km', v.climb.toFixed(0), 'range', v.range.toFixed(0), f.length ? 'FAULTS ' + f.slice(0, 6).map((q) => q.why + ' ' + (q.r ?? q.g ?? q.d).toFixed(1) + ' @' + ((q.i ?? 0) / T.n).toFixed(3) + (q.j ? '/' + (q.j / T.n).toFixed(3) : '')).join(', ') : 'ok', def.boxes.length + ' rows ' + def.pads.length + ' pads ' + def.coins.length + ' coins'); out.push(def); draw.push({ id: sp.id, hw: T.hw, x: [...T.x], z: [...T.z], y: [...T.y], folds: T.zones, ds: T.ds, ramps: T.ramps.map((q) => q.s), marks, k: L / T.length, br: T.branches.map((b) => ({ x: [...b.x], z: [...b.z], y: [...b.y] })) }); } catch (e) { bad++; console.log(sp.id, 'FAILED', e.message, e.stack.split('\n')[1]); } }
  const i = process.argv.indexOf('--draw'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(draw)); else if (!bad) { writeFileSync(new URL('../../src/sim/pages-more.js', import.meta.url), '// Written by native/tools/pages.mjs from native/tools/book-plans.mjs. Change those, not this.\nexport const MORE = [\n' + out.map((d) => '  ' + JSON.stringify(d) + ',').join('\n') + '\n];\n'); console.log('written'); }
}
