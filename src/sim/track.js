import { Deck } from './shift.js';
import { Stunts } from './stunts.js';
// Course geometry in plain numbers: a closed centre line resampled every ~2 m, plus everything placed on it.
// The simulation and the 3D world are both built from this, so what you see is exactly what you hit.
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const wrapAngle = (a) => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; };
export const VERGE = 6; // metres of slow ground between the road edge and the barrier

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3);
}

const smoother = (s) => { s = clamp(s, 0, 1); return s * s * (3 - 2 * s); };
/** Banked walls: how far out across the road they begin (share of its half width) and how high they stand. */
export const WALL = { from: 0.3, high: 5.4 };
/** One strip of road: a centre line resampled every ~2 m with its curvature, banking and jumps. Closed = the lap, open = a side road. */
export class Path {
  constructor(pts, closed, hw, verge, waves = []) {
    this.closed = closed; this.hw = hw; this.limit = hw + verge; this.ramps = []; this.bumps = []; // bumps = ramps across part of the road that turn up during a race (moments.js)
    const n = pts.length, raw = [], P = (i) => (closed ? pts[(i + n) % n] : i < 0 ? pts[0].map((v, q) => 2 * v - pts[1][q]) : i >= n ? pts[n - 1].map((v, q) => 2 * v - pts[n - 2][q]) : pts[i]);
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < 40; j++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), t = j / 40; raw.push([0, 1, 2].map((q) => catmull(a[q], b[q], c[q], d[q], t))); }
    raw.push(closed ? raw[0] : pts[n - 1]);
    const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    this.length = cum.at(-1); const seg = Math.round(this.length / 2), N = (this.n = closed ? seg : seg + 1); this.ds = this.length / seg;
    const F = () => new Float64Array(N); this.F = F;
    for (const k of ['x', 'z', 'y', 'tx', 'tz', 'ang', 'k', 'bank', 'line', 'wd', 'wl']) this[k] = F(); // wd = extra metres of road on each side where a course opens out, wl = how high a banked wall stands beside the bend (metres, + = on the right)
    for (let i = 0, j = 0; i < N; i++) { const s = i * this.ds; while (j < raw.length - 2 && cum[j + 1] < s) j++; const u = (s - cum[j]) / (cum[j + 1] - cum[j]), p = raw[j], q = raw[j + 1]; this.x[i] = lerp(p[0], q[0], u); this.z[i] = lerp(p[1], q[1], u); this.y[i] = lerp(p[2], q[2], u); }
    for (const w of waves) { // rollers: a run of smooth humps, `n` of them, each `len` metres long and `h` high
      const s0 = w.t * this.length, L = w.n * w.len; for (let i = 0; i < N; i++) { const d = this.wrap(i * this.ds - s0); if (d < L) this.y[i] += w.h * 0.5 * (1 - Math.cos((d / w.len) * 2 * Math.PI)); }
    }
    for (let i = 0; i < N; i++) { const dx = this.x[this.I(i + 1)] - this.x[this.I(i - 1)], dz = this.z[this.I(i + 1)] - this.z[this.I(i - 1)], l = Math.hypot(dx, dz); this.tx[i] = dx / l; this.tz[i] = dz / l; this.ang[i] = Math.atan2(dx, dz); }
    const kr = F(); for (let i = 0; i < N; i++) kr[i] = -wrapAngle(this.ang[this.I(i + 1)] - this.ang[this.I(i - 1)]) / (2 * this.ds); // + = right-hand bend
    const smooth = (w) => { const o = F(); for (let i = 0; i < N; i++) { let a = 0, c = 0; for (let j = -w; j <= w; j++) { const g = w + 1 - Math.abs(j); a += kr[this.I(i + j)] * g; c += g; } o[i] = a / c; } return o; };
    this.k = smooth(3); const kb = smooth(9), kl = smooth(12);
    for (let i = 0; i < N; i++) { this.bank[i] = clamp(kb[i] * 5.5, -0.16, 0.16); this.line[i] = clamp(kl[i] * 260, -1, 1) * hw * 0.55; }
  }
  I(i) { return this.closed ? ((i % this.n) + this.n) % this.n : clamp(i, 0, this.n - 1); }
  wrap(s) { if (!this.closed) return clamp(s, 0, this.length); s %= this.length; return s < 0 ? s + this.length : s; }
  /** Signed shortest distance along the road from a to b. */
  delta(a, b) { if (!this.closed) return b - a; let d = (b - a) % this.length; if (d > this.length / 2) d -= this.length; if (d < -this.length / 2) d += this.length; return d; }
  sample(arr, s) { const f = this.wrap(s) / this.ds, i = Math.floor(f), u = f - i; return lerp(arr[this.I(i)], arr[this.I(i + 1)], u); }
  heading(s) { const f = this.wrap(s) / this.ds, i = Math.floor(f), a = this.ang[this.I(i)]; return a + wrapAngle(this.ang[this.I(i + 1)] - a) * (f - i); }
  /** Half the width of the road here, and how far out its barriers stand. */
  HW(s) { return this.broad ? this.hw + this.sample(this.wd, s) : this.hw; }
  LIM(s) { return this.broad ? this.limit + this.sample(this.wd, s) : this.limit; }
  /** Where a point across an ordinary piece of road moves to on sample i once the road opens out: the road stretches, the ground beside it shifts. */
  spread(lat, i) { const e = this.wd[i]; return e ? (Math.abs(lat) <= this.hw ? lat * (1 + e / this.hw) : lat + Math.sign(lat) * e) : lat; }
  /** Ramp height added to the road at s. */
  ramp(s) { for (const r of this.ramps) { const u = this.delta(r.s, s) / r.len; if (u >= 0 && u <= 1) return r.h * u * u * (1.5 - 0.5 * u); } return 0; }
  height(s, lat) { return this.sample(this.y, s) - lat * this.sample(this.bank, s) + this.ramp(s) + (this.bumps.length ? this.hump(s, lat) : 0) + (this.walls ? this.rise(lat, this.sample(this.wl, s), s) : 0); }
  /** A banked wall: the outside of a bend curls up like the side of a bowl, from a third of the way across the road to the barrier. Beyond the barrier it falls away again. */
  rise(lat, w, s) { const x = lat * Math.sign(w); if (!w || x <= this.hw * WALL.from) return 0; const L = this.LIM(s), u = (x - this.hw * WALL.from) / (L - this.hw * WALL.from); return Math.abs(w) * (u <= 1 ? u * u : 1 - smoother((x - L) / 7)); }
  /** Height of the plain ground under a wall on sample i: a little lower than the wall itself, whose own surface lies on top (native/js/walls.js). */
  bed(lat, i) { const h = this.walls ? this.rise(lat, this.wl[i], i * this.ds) : 0; return h - Math.min(0.16, h * 0.5); }
  /** How steep the wall is here: 0 on an ordinary road, about 0.9 at the very top. */
  steep(s, lat) { if (!this.walls) return 0; const w = this.sample(this.wl, s), x = lat * Math.sign(w), a = this.hw * WALL.from, L = this.LIM(s); return !w || x <= a ? 0 : (2 * Math.abs(w) * Math.min(1, (x - a) / (L - a))) / (L - a); }
  /** Slope across the road, + = the right side is lower. */
  tilt(s, lat) { return this.sample(this.bank, s) - (this.walls ? Math.sign(this.sample(this.wl, s)) * this.steep(s, lat) : 0); }
  hump(s, lat) { let h = 0; for (const b of this.bumps) { const u = this.delta(b.s, s) / b.len; if (b.k > 0 && u >= 0 && u <= 1) h = Math.max(h, b.h * b.k * u * u * (1.5 - 0.5 * u) * clamp((b.w - Math.abs(lat - b.lat)) / 0.9, 0, 1)); } return h; }
  /** How sharply the road falls away over a crest at s (1/m); fast karts leave the ground when it is steep enough. */
  crest(s) { const q = 5, y = this.y; return -(this.sample(y, s + q) + this.sample(y, s - q) - 2 * this.sample(y, s)) / (q * q); }
  point(s, lat, out = {}) {
    const a = this.heading(s); // right of forward (sin a, cos a) is (-cos a, sin a)
    out.x = this.sample(this.x, s) - Math.cos(a) * lat; out.z = this.sample(this.z, s) + Math.sin(a) * lat; out.y = this.height(s, lat); out.a = a;
    if (!this.closed) { const o = s < 0 ? s : s > this.length ? s - this.length : 0; out.x += Math.sin(a) * o; out.z += Math.cos(a) * o; }
    return out;
  }
  /** Project a world position on the centre line, searching only near the previous index (so bridges can cross roads). */
  locate(x, z, hint, out) {
    let best = Infinity, bi = 0, bu = 0; const last = this.closed ? Infinity : this.n - 2;
    for (let j = -6; j <= 8; j++) {
      const i = Math.min(this.I(hint + j), last), i2 = this.I(i + 1), ex = this.x[i2] - this.x[i], ez = this.z[i2] - this.z[i];
      const u = clamp(((x - this.x[i]) * ex + (z - this.z[i]) * ez) / (ex * ex + ez * ez), 0, 1);
      const dx = x - this.x[i] - ex * u, dz = z - this.z[i] - ez * u, d = dx * dx + dz * dz;
      if (d < best) { best = d; bi = i; bu = u; }
    }
    out.i = bi; out.s = (bi + bu) * this.ds; const i2 = this.I(bi + 1);
    const a = this.heading(out.s), cx = lerp(this.x[bi], this.x[i2], bu), cz = lerp(this.z[bi], this.z[i2], bu);
    out.lat = -(x - cx) * Math.cos(a) + (z - cz) * Math.sin(a); out.a = a;
    return out;
  }
  nearest(x, z, from = 0, to = this.n) { let b = 0, d = Infinity; for (let i = from; i < to; i++) { const j = this.I(i), q = (this.x[j] - x) ** 2 + (this.z[j] - z) ** 2; if (q < d) { d = q; b = j; } } return [b, Math.sqrt(d)]; }
}

/** A loop-the-loop: how far before it karts are taken in hand, how far after it they are let go, and how much of the lap the circle itself counts for. */
export const LOOPED = { into: 27, out: 12, wide: 3 };
/** Metres along the road that each kind swings out while it turns round. */
const LOOP = { rover: 4, cart: 3.6, tug: 4.5, crate: 1.2, boulder: 2.6, drum: 2, gear: 1.9, spring: 2, ghost: 3.4 }, P0 = {}, P1 = {}, P2 = {};
/**
 * The lap, plus `branches`: side roads that leave it and rejoin it later. Where a side road and the lap overlap (the "mouths") both share one
 * surface, and a kart may be anywhere inside either corridor. Every side-road position maps back to a lap position, so places and laps still add up.
 */
export class Track extends Path {
  constructor(def, mirror = false) {
    const m = mirror ? -1 : 1, flip = (l) => l.map((p) => [p[0] * m, p[1], p[2]]);
    super(flip(def.points), true, def.hw, def.verge ?? VERGE, def.waves); this.def = def; this.flip = m; if (def.lift) this.raise(def.lift); this.shape(def);
    /* second versions: rooms are stretches indoors, skies are roads with nothing under them; a fold called 'shot' fires every kart along the road, a 'plane' lets them glide */ const part = (l) => (l ?? []).map((r) => ({ ...r, s0: r.a * this.length, s1: r.b * this.length })); this.rooms = part(def.rooms); this.skies = part(def.skies); this.shots = part(def.folds?.filter((f) => f.form === 'shot'));
    const at = (t) => t * this.length; this.ramps = (def.ramps ?? []).map((r) => ({ s: at(r.t), len: r.len, h: r.h }));
    this.pads = (def.pads ?? []).map((p) => ({ path: this, s: at(p.t), lat: p.lat * m })); this.rows = def.boxes.map((t) => this.row(this, at(t), 4));
    this.coins = def.coins.flatMap((c) => Array.from({ length: c.n }, (_, i) => ({ path: this, s: (at(c.t) + i * 4) % this.length, lat: c.lat * m, off: 0 })));
    this.hazards = (def.hazards ?? []).map((h, i) => ({ ...h, s: at(h.t), s0: at(h.t), phase: i * 1.7, lat: 0, v: 0, yaw: 0, turn: 0, push: 0, dist: 0 }));
    // course features, one kind per course: see tracks-wild.js
    this.grav = def.grav; // low gravity (Moon Base)
    this.jets = (def.jets ?? []).map((j) => ({ s: at(j.t), period: j.period ?? 2.6, r: 1.9, vents: j.lats.map((l, i) => ({ lat: l * m, phase: (j.phase ?? 0) + i * (j.step ?? 0.34) })) })); // rows of lava vents that go off in turn
    this.jelly = (def.jelly ?? []).flatMap((j) => j.lats.map((l) => ({ s: at(j.t), lat: l * m, r: 2.3 }))); this.goo = (def.jelly ?? []).map((j) => ({ s: at(j.t) + 7, len: 10 })); // bounce on the jelly to clear the syrup behind it
    this.doors = (def.doors ?? []).map((d, i) => ({ s: at(d.t), amp: d.amp ?? 4.6, speed: d.speed ?? 0.9, phase: i * 2.1, to: d.to, lat: 0 })); // drifting portals
    this.trains = (def.trains ?? []).map((q, i) => ({ s: at(q.t), dir: (q.dir ?? 1) * m, len: 21, speed: q.speed ?? 17, reach: q.reach ?? 50, gap: q.gap ?? 168, off: q.off ?? i * 77 })); // a train that crosses the road
    // version 3: a course is a story in chapters. `folds` are stretches where karts become boats or planes; anything with `in: [..]` exists only in those chapters
    this.breaks = (def.shifts ?? []).filter((q) => q.kind === 'break').map((q, i) => new Deck(this, q, i)); this.floods = (def.shifts ?? []).filter((q) => q.kind === 'flood').map((q) => ({ ...q, form: 'flood', s0: q.a * this.length, s1: q.b * this.length, t: -1, level: 0 })); // stretches that change between laps, see shift.js
    this.chapters = def.chapters ?? [{}]; this.chapter = 0; this.swellAmp = this.chapters[0].swell ?? 0; const zones = (P, l) => (P.zones = (l ?? []).map((f) => ({ s0: f.a * P.length, s1: f.b * P.length, form: f.form }))); zones(this, def.folds);
    this.near = Array.from({ length: this.n }, () => []);
    this.branches = (def.branches ?? []).map((d, id) => this.join(d, id, flip(d.points), m)); for (const b of this.branches) { zones(b, b.def.folds); b.in = b.def.in; }
    for (const [i, h] of (def.hazards ?? []).entries()) this.hazards[i].amp = h.amp * m; this.busy = []; if (def.test || def.stunts) new Stunts(this, def, m);
    this.boxes = this.rows.flatMap((r) => r.boxes);
    this.rings = [...[this, ...this.branches].filter((P) => !P.loft).flatMap((P) => P.ramps.map((r) => ({ path: P, s: r.s + r.len + 9, lat: 0, up: 3.9 }))), ...(def.jelly ?? []).map((j) => ({ path: this, s: at(j.t) + 11, lat: j.lats[Math.floor(j.lats.length / 2)] * m, up: 2.9 }))].map((r) => ({ ...r, off: 0 })); // gold rings hang over every jump
    for (const [P, l] of [[this, def.hoops], ...this.branches.map((b) => [b, b.def.hoops])]) for (const h of l ?? []) this.rings.push({ path: P, s: h.t * P.length, lat: h.lat * m, up: h.up, off: 0, fly: true, in: h.in }); // hoops to steer a paper plane through
    for (const o of this.rings) { const p = o.path.point(o.s, o.lat); o.x = p.x; o.z = p.z; o.y = p.y + o.up; o.a = p.a; }
    for (const o of [...this.boxes, ...this.coins, ...this.pads]) { const p = o.path.point(o.s, o.lat); o.x = p.x; o.z = p.z; o.y = p.y; }
  }
  /** Big hills, wide stretches and loop-the-loops: all changes to the lap itself, made before any side road is joined on. */
  shape(def) {
    const L = this.length, bell = (d, w) => (Math.abs(d) >= w ? 0 : 0.5 + 0.5 * Math.cos((d / w) * Math.PI));
    for (const h of def.hills ?? []) for (let i = 0; i < this.n; i++) this.y[i] += h.h * bell(this.delta(h.t * L, i * this.ds), h.len / 2);
    for (const w of def.wide ?? []) { this.broad = true; for (let i = 0; i < this.n; i++) { const d = w.len / 2 - Math.abs(this.delta(w.t * L, i * this.ds)); if (d > 0) this.wd[i] = Math.max(this.wd[i], w.w * smoother(d / 26)); } }
    if (def.widths) { // the road breathes: narrow ledges, wide plains, smooth in between
      this.broad = true; const l = def.widths, n = l.length; for (let i = 0; i < this.n; i++) { const t = (i * this.ds) / L; let a = l[n - 1], b = l[0], q = 1, u = 0; for (let j = 0; j < n; j++) if (l[j][0] <= t && (j === n - 1 || l[j + 1][0] > t)) { a = l[j]; b = l[(j + 1) % n]; break; } q = (b[0] - a[0] + 1) % 1 || 1; u = ((t - a[0] + 1) % 1) / q; this.wd[i] = Math.max(0, lerp(a[1], b[1], smoother(u)) - this.hw); this.line[i] *= 1 + this.wd[i] / this.hw; }
    }
    this.bowls = (def.bowls ?? []).map(([a, b, h = WALL.high]) => { const s0 = a * L, s1 = b * L; let c = 0; for (let s = s0; s < s1; s += 4) c += this.sample(this.k, s); const side = -Math.sign(c); this.walls = true; for (let i = 0; i < this.n; i++) { const s = i * this.ds, d = Math.min(s - s0, s1 - s) + 9; if (d > 0) this.wl[i] = side * h * smoother(d / 26); } return { s0, s1, side, h }; });
    this.loops = (def.loops ?? []).map((q) => ({ s: q.t * L, r: q.r ?? 10, w: 4.6 * (q.side ?? 1) * this.flip, half: 3.9, form: 'loop' })).map((q) => ({ ...q, s0: q.s - LOOPED.into, s1: q.s + LOOPED.wide + LOOPED.out, round: 2 * Math.PI * q.r }));
    for (const q of this.loops) { const y = this.sample(this.y, q.s), b = this.y.slice(); for (let i = 0; i < this.n; i++) { const d = Math.abs(this.delta(q.s, i * this.ds)); if (d < 52) this.y[i] = lerp(y, b[i], smoother((d - 16) / 36)); if (d < 40) this.bank[i] *= smoother((d - 22) / 18); } } // level ground to stand on
  }
  /** Going round a loop: `u` metres along its own road (0 = the bottom, where it starts to climb), `off` metres right of its middle, `up` metres off its surface. Gives a place, the way forward and the way up. */
  ride(q, u, off = 0, up = 0, o = {}) {
    const C = q.round, on = u > 0 && u < C, th = on ? u / q.r : 0, s = u <= 0 ? q.s + u : on ? q.s : q.s + (u - C) * (1 + LOOPED.wide / LOOPED.out), lat = u <= 0 ? -q.w : on ? q.w * (2 * smoother(u / C) - 1) : q.w, p = this.point(s, on ? 0 : lat + off, o), fx = Math.sin(p.a), fz = Math.cos(p.a), c = Math.cos(th), n = Math.sin(th);
    if (on) { const l = lat + off, R = q.r - up; o.x += fx * R * n - Math.cos(p.a) * l; o.z += fz * R * n + Math.sin(p.a) * l; o.y += q.r - R * c; } else o.y += up;
    o.th = u >= C ? 2 * Math.PI : th; o.fx = fx * c; o.fy = n; o.fz = fz * c; o.ux = -fx * n; o.uy = c; o.uz = -fz * n; o.s = u <= 0 ? s : on ? q.s + (u / C) * LOOPED.wide : q.s + LOOPED.wide + u - C; return o;
  }
  /** Extra height along the lap, given as [place, metres] stops with smooth slopes between them: how a road on a flat plan climbs into the sky. */
  raise(l) { const L = this.length, at = (t) => { for (let i = 0; i < l.length - 1; i++) if (t >= l[i][0] && t <= l[i + 1][0]) return lerp(l[i][1], l[i + 1][1], smoother((t - l[i][0]) / (l[i + 1][0] - l[i][0]))); return 0; }; this.flat = this.y.slice(); for (let i = 0; i < this.n; i++) this.y[i] += at((i * this.ds) / L); }
  /** Broken road, or road about to be: slabs from barrier to barrier. */
  deck(s) { for (const d of this.breaks) if (s > d.s0 && s < d.s1) return d; return null; }
  /** Not an ordinary bit of road: indoors, in the sky or in the air (with `m` metres to spare). */
  odd(s, m = 0) { s = this.wrap(s); for (const l of [this.zones, this.rooms, this.skies, this.loops, this.breaks, this.floods]) for (const z of l) if (s > z.s0 - m && s < z.s1 + m) return z; return null; }
  /** Spoken for: `odd`, or one of the course's own stunts stands here. */
  taken(s, m = 0) { s = this.wrap(s); const z = this.odd(s, m); if (z) return z; for (const q of this.busy) { const a = this.delta(q.s0, s), n = q.s1 - q.s0; if (a > -m && a < n + m) return q; } return null; }
  /** The banked wall beside this spot, with `m` metres to spare; side 0 = either side. */
  bowl(s, side = 0, m = 0) { s = this.wrap(s); for (const q of this.bowls) if (s > q.s0 - m && s < q.s1 + m && (!side || q.side === side)) return q; return null; }
  row(path, s, n) { const w = this.def.widths ? path.HW(s) : path.hw; if (this.def.widths && path === this) n = clamp(Math.round(w / 1.9), 3, 6); return { path, s, boxes: Array.from({ length: n }, (_, i) => ({ path, s, lat: ((i + 0.5) / n - 0.5) * 1.76 * w, off: 0 })) }; }
  join(d, id, pts, m) {
    const b = new Path(pts, false, d.hw, d.kind === 'short' ? 3 : 4); Object.assign(b, { id, def: d, kind: d.kind, rough: !!d.rough, belt: d.belt ?? 0 }); /* belt = a conveyor running against you: this share of normal speed unless you are boosting */ const T = this, L = {};
    // walk in from each end for as long as the two corridors overlap
    b.mi = new Int32Array(b.n).fill(-1); const latM = b.F();
    const walk = (i, dir, hint) => { let c = 0; for (; i >= 0 && i < b.n; i += dir, c++) { T.locate(b.x[i], b.z[i], hint, L); hint = L.i; latM[i] = L.lat; if (Math.abs(L.lat) > T.limit + b.limit + 16) break; if (Math.abs(L.lat) < T.limit + b.limit) b.mi[i] = L.i;
      const w = 1 - smoother((Math.abs(L.lat) - T.limit - b.hw * 0.5) / 15), q = clamp(L.lat, -T.limit - 3, T.limit + 3), th = b.ang[i] - L.a, g = (T.sample(T.y, L.s + 2) - T.sample(T.y, L.s - 2)) / 4;
      b.y[i] = lerp(b.y[i], T.height(L.s, q), w); b.bank[i] = lerp(b.bank[i], T.sample(T.bank, L.s) * Math.cos(th) - g * Math.sin(th), w); } return c; };
    const a0 = T.nearest(b.x[0], b.z[0])[0], a1 = T.nearest(b.x[b.n - 1], b.z[b.n - 1])[0]; walk(0, 1, a0); walk(b.n - 1, -1, a1);
    let z0 = 0, z1 = b.n - 1; while (z0 < b.n && b.mi[z0] >= 0) z0++; while (z1 >= 0 && b.mi[z1] >= 0) z1--; for (let i = z0; i <= z1; i++) b.mi[i] = -1; b.z0 = z0; b.z1 = z1; // indices where the side road stands alone
    b.from = a0 * T.ds; b.to = a1 * T.ds; b.side = Math.sign(latM[Math.max(1, z0 - 1)]); b.sideOut = Math.sign(latM[Math.min(b.n - 2, z1 + 1)]);
    // matching lap position for every side-road sample
    b.map = b.F(); let s = 0, li = a0; const inS = (i) => T.delta(b.from, b.mi[i] * T.ds); const S0 = inS(z0 - 1), S1 = inS(z1 + 1);
    for (let i = 0; i < b.n; i++) { const v = i < z0 ? inS(i) : i > z1 ? inS(i) : lerp(S0, S1, (i - z0 + 1) / (z1 - z0 + 2)); s = Math.max(s, v); b.map[i] = s; }
    b.span = b.map[b.n - 1]; b.saves = b.span - b.length;
    for (const [lo, hi] of [[0, z0], [z1 + 1, b.n]]) { const c = T.I(b.mi[Math.floor((lo + hi) / 2)]); for (let q = -60; q <= 60; q++) { const i = T.I(c + q), [j, dist] = b.nearest(T.x[i], T.z[i], lo, hi); if (dist < T.limit + b.limit + 2) T.near[i].push({ b, j }); } }
    const u = (t) => t * b.length; b.ramps = (d.ramps ?? []).map((r) => ({ s: u(r.t), len: r.len, h: r.h })); for (const p of d.pads ?? []) this.pads.push({ path: b, s: u(p.t), lat: p.lat * m });
    for (const t of d.boxes ?? []) this.rows.push(this.row(b, u(t), d.kind === 'short' ? 2 : 3)); for (const c of d.coins ?? []) for (let i = 0; i < c.n; i++) this.coins.push({ path: b, s: u(c.t) + i * 4, lat: c.lat * m, off: 0 });
    return b;
  }
  /** Is this in the chapter being raced now? Works for side roads, hazards, hoops, anything with an `in` list. */
  here(o, c = this.chapter) { return !o.in || o.in.includes(c); }
  /** What a kart is on this bit of road: 'kart', 'boat' or 'plane'. */
  form(P, s) { if (P === this) for (const q of this.loops) if (s >= q.s0 && s < q.s1) return 'loop'; for (const z of P.zones) if (s >= z.s0 && s <= z.s1) return z.form; return 'kart'; }
  /** How far into a water stretch this is, 0 at its banks: waves fade in from there. */
  wet(P, s) { for (const z of P.zones) if (z.form === 'boat' && s >= z.s0 && s <= z.s1) return Math.min(1, Math.min(s - z.s0, z.s1 - s) / 14); return 0; }
  /** Height of the waves here and now. The picture uses the same sum, so boats sit on the waves you see. */
  swell(P, s, lat, time) { const w = P.zones.length ? this.wet(P, s) : 0; return w ? w * this.swellAmp * (Math.sin(s * 0.2 - time * 2.1) + 0.35 * Math.sin(s * 0.11 + lat * 0.16 + time * 1.3)) : 0; }
  /** Road or water surface under a kart. */
  surface(P, s, lat, time) { return P.height(s, lat) + this.swell(P, s, lat, time); }
  /** Sideways push of the wind on paper planes. */
  gust(time) { const g = this.chapters[this.chapter].gust ?? 0; return g ? g * Math.max(0, Math.sin(time * 0.9)) * Math.sign(Math.sin(time * 0.45)) : 0; }
  /** Lap position (metres round the lap) of a place on any road. */
  lapS(path, s) { return path === this ? s : this.wrap(path.from + path.sample(path.map, s)); }
  /** `no` keeps a driver off every gamble but the one it means to take. */
  /** The other road overlapping this spot, if any: writes the position on it to `out` and returns the road. */
  beside(path, i, x, z, out, pass, no) {
    if (path !== this) { const j = path.mi[i]; if (j < 0) return null; this.locate(x, z, j, out); return this; }
    for (const { b, j } of this.near[i]) { if (b.shut || (!this.here(b) && b !== pass) || (b.def.gamble && no && no !== b)) continue; b.locate(x, z, j, out); if (out.s > 0.5 && out.s < b.length - 0.5) return b; }
    return null;
  }
  jetOn(j, v, time) { return (((time / j.period + v.phase) % 1) + 1) % 1 < 0.36; }
  /** The stretch of road the train covers right now, as [low, high] metres right of the centre line, and how far its nose is from the middle. */
  trainAt(q, time) { const f = ((time * q.speed + q.off) % q.gap) - q.reach, a = f * q.dir, b = (f - q.len) * q.dir; return { lo: Math.min(a, b), hi: Math.max(a, b), nose: f, on: f - q.len < q.reach }; }
  hazardLat(h, time) { return Math.sin(time * h.speed + h.phase) * h.amp; }
  /** Where something that crosses the road is: it drives a figure of eight, quick over the middle, braking into a proper turn at each side and pulling away again. No two crossings are quite alike. */
  drive(h, time, o) { const u = time * h.speed + h.phase, w = u + 0.11 * Math.sin(2 * u), q = Math.sin(u * 0.37); o.lat = h.amp * (1 - 0.14 * q * q) * Math.sin(w); o.ds = (LOOP[h.kind] ?? 2.2) * (1 + 0.18 * Math.sin(u * 0.5)) * Math.sin(2 * w); return o; }
  hazardAt(h, time) { return this.drive(h, time, {}).lat; }
  /** Moves it there, with its speed, which way it points (0 = along the road), how hard it turns and how hard it speeds up or brakes. */
  steer(h, time, dt) { const E = 0.04, a = this.drive(h, time - E, P0), b = this.drive(h, time, P1), c = this.drive(h, time + E, P2), y0 = Math.atan2(a.lat - b.lat, b.ds - a.ds), y1 = Math.atan2(b.lat - c.lat, c.ds - b.ds), v0 = Math.hypot(b.lat - a.lat, b.ds - a.ds) / E, v1 = Math.hypot(c.lat - b.lat, c.ds - b.ds) / E; h.lat = b.lat; h.s = this.wrap(h.s0 + b.ds); h.v = (v0 + v1) / 2; h.yaw = y1; h.turn = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0)) / E; h.push = (v1 - v0) / E; h.dist += h.v * dt; }
}
