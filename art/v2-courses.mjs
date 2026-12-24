// node art/courses.mjs [id...]  ->  src/sim/tracks-wild.js
// Turns a rough hand-drawn loop into a full course: smooths it, starts it on a straight, places jumps, boxes, coins and pads,
// then hunts for side roads by drawing thousands and test-driving the good ones both ways round.
import fs from 'node:fs';
import { Path, Track, clamp, lerp } from '../src/sim/track.js';
import { Race, rng, STEP } from '../src/sim/race.js';
import { KARTS, DRIVERS, CLASSES } from '../src/sim/roster.js';
const r1 = (v) => Math.round(v * 10) / 10, r4 = (v) => Math.round(v * 1e4) / 1e4, OUT = new URL('../tests/fixtures/v2-courses-wild.js', import.meta.url);

const SPECS = {
  ember: { meta: { name: 'Ember Island', place: 'Inside a volcano', blurb: 'Lava jets fire up through the road. Watch the glow, pick the quiet lane.', theme: 'lava', music: 6, hw: 9, laps: 2, stars: 2 }, ramps: 2, waves: 1, split: 1, short: 2,
    loop: [[0,0,8],[0,80,8],[-14,160,10],[-70,215,14],[-55,290,20],[20,318,26],[92,285,32],[108,205,37],[80,140,40],[116,78,41],[190,84,40],[222,150,37],[212,225,32],[258,284,26],[330,262,20],[345,188,15],[308,128,11],[318,58,9],[292,-12,8],[222,-34,9],[166,4,11],[108,-30,11],[62,-82,9],[6,-70,8]],
    extra: (at) => ({ jets: at.flat(3, 60).map((t, i) => ({ t, lats: [-5.6, 0, 5.6], period: 2.6 + i * 0.25, phase: i * 0.2, step: 0.34 })) }) },
  candy: { meta: { name: 'Sugar Rush', place: 'Candy land', blurb: 'Bounce on the jelly to fly over the sticky syrup.', theme: 'candy', music: 7, hw: 9, laps: 2, stars: 1 }, ramps: 1, waves: 1, split: 1, short: 2,
    loop: [[0,0,6],[0,85,6],[16,165,8],[72,216,12],[70,290,17],[8,330,21],[-70,322,23],[-118,262,23],[-108,190,20],[-148,130,16],[-222,128,13],[-262,72,11],[-240,0,10],[-176,-26,11],[-128,24,13],[-72,36,13],[-62,-32,11],[-112,-88,9],[-84,-158,7],[-10,-164,6],[14,-90,6]],
    extra: (at) => ({ jelly: at.flat(3, 45, 60).map((t) => ({ t, lats: [-5.4, 0, 5.4] })) }) },
  moon: { meta: { name: 'Moon Base', place: 'The Moon', blurb: 'Hardly any gravity. Every crest is a giant leap.', theme: 'moon', music: 8, hw: 10, laps: 2, stars: 2, grav: 12.5 }, ramps: 2, waves: 2, waveH: 2.2, waveL: 44, split: 1, short: 1, land: 85,
    loop: [[0,0,12],[0,95,12],[0,190,14],[36,268,18],[112,300,22],[190,276,26],[226,206,28],[204,130,27],[232,60,24],[304,34,20],[372,66,17],[440,40,15],[452,-40,14],[400,-100,14],[310,-108,16],[220,-100,19],[150,-140,20],[72,-150,17],[14,-90,13]],
    extra: () => ({}) },
  witch: { meta: { name: 'Witching Wood', place: 'Midnight forest', blurb: 'Purple portals drift across the road. Catch one and skip ahead.', theme: 'witch', music: 9, hw: 8.5, laps: 2, stars: 3 }, ramps: 2, waves: 1, split: 1, short: 2,
    loop: [[0,0,10],[0,75,10],[-34,142,12],[-20,214,15],[48,246,19],[118,226,23],[136,156,26],[100,96,28],[140,40,29],[212,48,28],[236,116,25],[222,190,21],[268,246,17],[340,232,14],[366,164,12],[330,104,11],[330,34,12],[372,-24,13],[344,-92,14],[268,-104,13],[210,-56,11],[140,-58,10],[104,-120,9],[36,-134,9],[0,-72,10]],
    extra: (at) => ({ doors: at.flat(3, 40).map((t, i) => ({ t, to: 52, amp: 4.6, speed: 0.8 + i * 0.15 })) }) },
  canyon: { meta: { name: 'Rattler Canyon', place: 'Wild West', blurb: 'The train does not stop. Time the crossings or take a spill.', theme: 'canyon', music: 10, hw: 9, laps: 2, stars: 2 }, ramps: 2, waves: 1, split: 1, short: 2,
    loop: [[0,0,9],[0,90,9],[0,180,9],[-40,248,11],[-116,262,14],[-168,204,18],[-160,126,23],[-206,62,28],[-280,72,32],[-330,18,34],[-318,-64,33],[-250,-104,30],[-182,-70,25],[-120,-110,20],[-130,-190,16],[-72,-248,12],[4,-240,10],[34,-168,9],[8,-88,9]],
    extra: (at) => ({ trains: at.cross(2).map((t, i) => ({ t, dir: i ? -1 : 1, speed: 17, gap: 168 })) }) },
};

function smooth(ctrl) { // closed uniform cubic B-spline, resampled about every 22 m
  const n = ctrl.length, raw = []; for (let i = 0; i < n; i++) for (let j = 0; j < 60; j++) { const t = j / 60, [a, b, c, d] = [0, 1, 2, 3].map((q) => ctrl[(i + q) % n]), w = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3].map((v) => v / 6); raw.push([0, 1, 2].map((q) => a[q] * w[0] + b[q] * w[1] + c[q] * w[2] + d[q] * w[3])); }
  raw.push(raw[0]); const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const L = cum.at(-1), N = Math.round(L / 22), o = [];
  for (let i = 0, j = 0; i < N; i++) { const s = (i / N) * L; while (cum[j + 1] < s) j++; const u = (s - cum[j]) / (cum[j + 1] - cum[j]); o.push(raw[j].map((v, q) => lerp(v, raw[j + 1][q], u))); } return o;
}
const straight = (T, s, a, b, k = 0.0155) => { for (let d = a; d <= b; d += 3) if (Math.abs(T.sample(T.k, s + d)) > k) return false; return true; };
export function faults(T) {
  const bad = []; let km = 0, gm = 0; for (let i = 0; i < T.n; i++) { km = Math.max(km, Math.abs(T.k[i])); gm = Math.max(gm, Math.abs(T.y[T.I(i + 1)] - T.y[i]) / T.ds); } if (1 / km < T.limit + 2) bad.push(`radius ${(1 / km).toFixed(1)}`); if (gm > 0.38) bad.push(`grade ${gm.toFixed(2)}`);
  for (let i = 0; i < T.n; i += 3) for (let j = i + 35; j < T.n; j += 3) { if (Math.min(j - i, T.n - j + i) * T.ds < 70) continue; const d = Math.hypot(T.x[i] - T.x[j], T.z[i] - T.z[j]); if (d < 2 * T.limit + 6 && Math.abs(T.y[i] - T.y[j]) < 8.5) { bad.push(`close ${d.toFixed(0)} m at ${T.x[i].toFixed(0)},${T.z[i].toFixed(0)}`); i += 20; break; } } return bad;
}
function build(id) {
  const sp = SPECS[id], land = sp.land ?? 48; let pts = smooth(sp.loop); const base = { ...sp.meta, id, points: pts, waves: [], ramps: [], pads: [], boxes: [], coins: [] };
  let T = new Track(base); // start on the straightest, flattest stretch
  let best = null; for (let i = 0; i < pts.length; i++) { const s = (i / pts.length) * T.length; let c = 0; for (let d = -50; d < 50; d += 4) c += Math.abs(T.sample(T.k, s + d)) * 100 + Math.abs(T.sample(T.y, s + d + 2) - T.sample(T.y, s + d - 2)); if (!best || c < best[0]) best = [c, i]; } pts = [...pts.slice(best[1]), ...pts.slice(0, best[1])]; base.points = pts.map((p) => p.map(r1)); T = new Track(base);
  const bad = faults(T); if (bad.length) console.log(id, 'PROBLEMS', bad.join(' | ')); const L = T.length, used = [[-55, 45]], free = (a, b) => used.every(([p, q]) => { for (const o of [-L, 0, L]) if (a < q + o && b > p + o) return false; return true; }), take = (a, b) => used.push([a, b]);
  const find = (n, a, b, k, gap = 0, ok = () => true) => { const o = []; for (let i = 0; i < n; i++) { let top = null; for (let s = 45; s < L - 55; s += 4) if (straight(T, s, a, b, k) && free(s + a - gap, s + b + gap) && ok(s)) { const near = Math.min(...[...o, 0, L].map((q) => Math.abs(q - s))); if (!top || near > top[0]) top = [near, s]; } if (!top) break; o.push(top[1]); take(top[1] + a, top[1] + b); } return o.sort((x, y) => x - y); };
  const ramps = find(sp.ramps, -32, land, 0.0155), rail = (s) => { for (const q of [-1, 1]) for (let l = 22; l <= 80; l += 4) { const p = T.point(s, q * l); for (let i = 0; i < T.n; i += 2) if (Math.abs(T.delta(s, i * T.ds)) > 26 && Math.hypot(T.x[i] - p.x, T.z[i] - p.z) < T.limit + 7) return false; } return true; }, at = { cross: (n) => find(n, -16, 18, 0.017, 0, rail).map((s) => r4(s / L)), flat: (n, gap = 0, k = 0.016) => find(n, -14, 26, k > 1 ? 0.016 : k, gap > 60 ? 10 : 0).map((s) => r4(s / L)) };
  const def = { ...base, ...sp.extra(at) }; const wl = sp.waveL ?? 30, waves = find(sp.waves, -4, wl * 3 + 4, 0.02).map((s) => ({ t: r4(s / L), len: wl, n: 3, h: sp.waveH ?? 1.6 }));
  def.waves = waves; def.ramps = ramps.map((s, i) => ({ t: r4(s / L), len: 13, h: i % 2 ? 2.7 : 2.5 })); def.pads = ramps.map((s) => ({ t: r4((s - 20) / L), lat: 0 }));
  for (const s of find(2, -6, 14, 0.02)) for (const l of [3.6, -3.6]) def.pads.push({ t: r4(s / L), lat: l });
  const feat = [...(def.jets ?? []), ...(def.doors ?? []), ...(def.trains ?? []), ...(def.jelly ?? []), ...def.ramps].map((o) => o.t * L); const away = (s) => feat.every((f) => Math.abs(T.delta(f, s)) > 24);
  def.boxes = [0.1, 0.29, 0.48, 0.68, 0.87].map((t) => { let s = t * L; while (!away(s)) s += 4; return r4(s / L); }); def.coins = [0.06, 0.16, 0.24, 0.36, 0.42, 0.55, 0.62, 0.75, 0.81, 0.93].map((t, i) => ({ t: r4(t), lat: [5, -5, 4][i % 3], n: 6 })).filter((c) => away(c.t * L) && away(c.t * L + 24));
  def.branches = side(def, sp, feat); console.log(id, `${L.toFixed(0)} m, ramps ${def.ramps.length}, feature x${feat.length - def.ramps.length}, waves ${waves.length}, side roads ${def.branches.map((b) => b.kind)}`); return def;
}
/** Draw many possible side roads, keep the ones that fit, then drive them. */
function side(def, sp, feat) {
  const lines = (def.trains ?? []).map((q) => { const T = new Track(def), a = T.point(q.t * T.length, -80), b = T.point(q.t * T.length, 80); return [a.x, a.z, b.x, b.z]; });
  const R = rng(def.id.length * 99 + 7), T = new Track(def), L = T.length, got = []; const roads = () => [T, ...new Track({ ...def, branches: got }).branches];
  const fits = (pts, kind, s0, s1) => { const hw = kind === 'short' ? 4.5 : 6, b = new Path(pts, false, hw, kind === 'short' ? 3 : 4); let k = 0, g = 0; for (let i = 0; i < b.n; i++) { k = Math.max(k, Math.abs(b.k[i])); if (i) g = Math.max(g, Math.abs(b.y[i] - b.y[i - 1]) / b.ds); } if (1 / k < b.limit + 3 || g > 0.36) return null;
    for (let i = 0; i < b.n; i += 2) { let d0 = 1e9; for (let j = 0; j < T.n; j++) { const d = Math.hypot(T.x[j] - b.x[i], T.z[j] - b.z[i]), js = j * T.ds, near = Math.min(Math.abs(T.delta(js, s0)), Math.abs(T.delta(js, s1))) < 75; if (!near && d < T.limit + b.limit + 4 && Math.abs(T.y[j] - b.y[i]) < 8.5) return null; d0 = Math.min(d0, d); } if (i > b.n * 0.3 && i < b.n * 0.7 && d0 < T.limit + b.limit + 3) return null; }
    for (const [x0, z0, x1, z1] of lines) for (let i = 0; i < b.n; i += 2) { const u = clamp(((b.x[i] - x0) * (x1 - x0) + (b.z[i] - z0) * (z1 - z0)) / 25600, 0, 1); if (Math.hypot(b.x[i] - lerp(x0, x1, u), b.z[i] - lerp(z0, z1, u)) < b.limit + 7) return null; }
    for (const q of roads().slice(1)) for (let i = 0; i < b.n; i += 2) for (let j = 0; j < q.n; j += 2) if (Math.hypot(q.x[j] - b.x[i], q.z[j] - b.z[i]) < q.limit + b.limit + 4 && Math.abs(q.y[j] - b.y[i]) < 8.5) return null; return b; };
  const lap = (d, which, mirror) => { const r = new Race({ def: d, mirror, cls: CLASSES[1], mode: 'trial', laps: 1, entries: [{ kart: KARTS[0], driver: { ...DRIVERS[3], st: {}, ai: { wob: 0, short: 0, split: 0 } }, human: -1 }] }), k = r.karts[0]; r.track.jets = []; r.track.trains = []; r.track.doors = []; r.track.hazards = []; k.item = null; let used = false, wall = 0, off = 0; const at = []; k.ai.ask = new Proxy({}, { get: () => k.lap, set: () => true });
    while (!k.done && r.time < 130) { if (which >= 0 && k.path === r.track) { const b = r.track.branches[which], g = r.track.delta(k.loc.s, b.from); if (g > 0 && g < 40) k.ai.take = b; } r.step([]); at[Math.max(0, Math.floor(k.prog))] ??= r.time; if (k.path !== r.track && k.loc.i > k.path.z0) used = true; if (k.off) off++; for (const e of r.events) if (e.type === 'wall') wall++; r.events.length = 0; } const time = (m) => { while (at[m] === undefined && m < 9999) m++; return at[m]; }; return { over: (b) => time(Math.round(b.from + b.span + 50)) - time(Math.round(b.from - 40)), used, wall, off: off * STEP, b: r.track.branches[which] }; };
  for (const [kind, n] of [['split', sp.split], ['short', sp.short]]) for (let c = 0; c < n; c++) {
    const cand = []; for (let t = 0; t < 26000 && cand.length < 60; t++) {
      const s0 = 60 + R() * (L - 330), span = kind === 'short' ? 90 + R() * 210 : 110 + R() * 220, s1 = s0 + span; if (s1 > L - 45) continue; if (got.some((g) => s0 < g._[1] + 45 && s1 > g._[0] - 45) || feat.some((f) => Math.abs(f - s0) < 34 || Math.abs(f - s1) < 34 || def.ramps.some((r) => { const q = r.t * L; return (s0 > q - 30 && s0 < q + 60) || (s1 > q - 30 && s1 < q + 60); }))) continue;
      const a = T.point(s0, 0), b = T.point(s1, 0), sd = R() < 0.5 ? 1 : -1, se = R() < 0.75 ? sd : -sd, da = 0.32 + R() * 0.35, db = 0.32 + R() * 0.35, A = T.point(s0, sd * T.hw * 0.35), B = T.point(s1, se * T.hw * 0.35), a0 = A.a - sd * da, a1 = B.a + se * db, ch = Math.hypot(b.x - a.x, b.z - a.z); if (ch < 60) continue; const h0 = ch * (0.3 + R() * 0.35), h1 = ch * (0.3 + R() * 0.35);
      const P = [[A.x, A.z], [A.x + Math.sin(a0) * h0, A.z + Math.cos(a0) * h0], [B.x - Math.sin(a1) * h1, B.z - Math.cos(a1) * h1], [B.x, B.z]], bez = (u) => [0, 1].map((q) => (1 - u) ** 3 * P[0][q] + 3 * u * (1 - u) ** 2 * P[1][q] + 3 * u * u * (1 - u) * P[2][q] + u ** 3 * P[3][q]); let len = 0, pv = bez(0); for (let i = 1; i <= 30; i++) { const q = bez(i / 30); len += Math.hypot(q[0] - pv[0], q[1] - pv[1]); pv = q; }
      const save = span - len; if (kind === 'short' ? save < 16 || save > 75 : Math.abs(save) > 16) continue; const m = Math.max(5, Math.round(len / 20)), hump = kind === 'split' ? (R() < 0.5 ? 4 : 0) : 0, pts = Array.from({ length: m + 1 }, (_, i) => { const u = i / m, q = bez(u), e = u * u * (3 - 2 * u); return [r1(q[0]), r1(q[1]), r1(lerp(a.y, b.y, e) + Math.sin(u * Math.PI) * hump)]; });
      const path = fits(pts, kind, s0, s1); if (path) cand.push({ pts, s0, s1, save }); }
    let ok = null; for (const q of cand) { const b = { kind, hw: kind === 'short' ? 4.5 : 6, rough: kind === 'short', points: q.pts, _: [q.s0, q.s1] }; if (kind === 'short') { b.coins = [{ t: 0.45, lat: 0, n: 4 }]; b.pads = [{ t: 0.3, lat: 0 }, { t: 0.66, lat: 0 }]; } else { b.boxes = [0.42]; b.pads = [{ t: 0.6, lat: 0 }]; }
      let good = true; const gains = []; try { for (const mir of [false, true]) { const d = { ...def, branches: [...got, b] }, w = got.length, v = lap(d, w, mir), base = lap(d, -1, mir), g = v.over(v.b) - base.over(v.b); gains.push(g); const T2 = new Track(d, mir), bb = T2.branches[w]; for (const s of [1, bb.length - 1]) { const p = bb.point(s, 0), l = T2.locate(p.x, p.z, T2.nearest(p.x, p.z)[0], {}); if (Math.abs(p.y - T2.height(l.s, l.lat)) > 0.2 || Math.abs(l.lat) > T2.hw - 0.5) good = false; } let km = 0, st = 0; for (let i = 0; i < bb.n; i++) { km = Math.max(km, Math.abs(bb.k[i])); if (i) st = Math.max(st, Math.abs(bb.y[i] - bb.y[i - 1]) / bb.ds); } if (1 / km < bb.limit + 1.8 || st > 0.42) good = false;
        if (!v.used || v.wall || v.off > 0.8 || !(kind === 'short' ? g < 0.2 && g > -3.2 : Math.abs(g) < 1.4)) { good = false; break; } } } catch { good = false; } if (good && kind === 'short' && (gains[0] + gains[1]) / 2 > -0.6) good = false; if (good) { ok = b; ok.g = gains; break; } }
    if (ok) { got.push(ok); console.log('  ', def.id, kind, ok._.map((v) => v.toFixed(0)).join('-'), 'gain', ok.g.map((v) => v.toFixed(2)).join(' / ')); } else console.log('  ', def.id, kind, 'none fitted of', cand.length);
  }
  return got.map(({ _, g, ...b }) => b);
}
const isMain = process.argv[1]?.endsWith('courses.mjs');
if (isMain) {
  const want = process.argv.slice(2).filter((a) => a !== '--check'), check = process.argv.includes('--check'); let old = []; try { old = (await import(OUT)).WILD; } catch { /* first run */ }
  const list = Object.keys(SPECS).filter((id) => !want.length || want.includes(id) || old.some((o) => o.id === id)).map((id) => {
    if (want.length && !want.includes(id)) return old.find((o) => o.id === id);
    if (check) { const T = new Track({ ...SPECS[id].meta, id, points: smooth(SPECS[id].loop), boxes: [], coins: [] }); console.log(id, T.length.toFixed(0), 'm', faults(T).join(' | ') || 'fine'); return null; } return build(id); }).filter(Boolean);
  if (!check) fs.writeFileSync(OUT, `// Made by art/courses.mjs from a rough sketch of each loop. Same format as tracks.js, plus one special feature per course:\n// jets = rows of lava vents, jelly = trampolines with syrup behind them, grav = low gravity, doors = drifting portals, trains = level crossings.\nexport const WILD = [\n${list.map((d) => '  ' + JSON.stringify(d)).join(',\n')},\n];\n`);
}
