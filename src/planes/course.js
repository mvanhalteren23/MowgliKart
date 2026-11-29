import * as THREE from 'three';

const V = THREE.Vector3;
const TAU = Math.PI * 2;
export const wrap = (x, L) => ((x % L) + L) % L;

/**
 * A closed canyon circuit. The centre line is the canyon FLOOR; the flyable corridor at distance d is
 *   |lat| <= halfWidth(d)   and   0 <= h <= ceiling(d)
 * with lat measured along the horizontal "right" vector and h straight up. Everything gameplay needs (walls, pillars,
 * boost rings, item balloons, arches) is described in these track coordinates, so collisions are a few comparisons -
 * no physics engine, no mesh queries.
 */
const WALL = 99; // "to the canyon wall" for block extents
/**
 * Course format. s = 0..1 around the lap.
 *   points   centre-line control points; wiggle [amp m, waves per lap] / hills [amp m, waves per lap] add extra S-bends / dips
 *   blocks   solid rock in track coordinates [s0, s1, lat0, lat1, h0, h1]: a DIVIDER (from the floor, full height: splits the
 *            canyon into left/right channels) or a SHELF (full width rock bridge: fly through the tunnel under it or over the top)
 *   caves    [s0, s1] roofed sections (low ceiling, dark, crystal-lit)
 *   thermals [s, lat, radius] rising air: lifts you and gives a small boost
 *   winds    [s0, s1, push] gusting crosswind (m/s sideways, + = to the right)
 *   movers   timed obstacles, all driven by race time (identical on every device):
 *            ['swing', s, h, amp, period]          boulder on a chain swinging across the canyon
 *            ['spinner', s, lat, h, len, period]   two-blade windmill turning in the cross-section
 *            ['geyser', s, lat, period, on]        water column bursting from the floor for `on` s of every `period`
 *   shortcuts [s0, s1, side]  a narrow, dark tunnel through the rock on the inside of a bend (side +1 = right wall): shorter,
 *            with boost rings inside - but only 6 m wide
 *   mirror   true = the course flipped left/right (used for the 4th Grand Prix race)
 *   mode     'race' (laps) or 'dogfight' (free-for-all with health, either direction)
 */
export const COURSES = {
  red_rock: {
    name: 'Red Rock Canyon', blurb: 'The warm-up: wide canyon, one fork, one rock bridge, swinging boulders, wall cannons', laps: 3, mode: 'race',
    theme: { deco: 'desert', rock: [0x8f3f26, 0xb5532f, 0xcf7a45, 0xe2a262, 0xedc88c], water: 0x2f9fb0, top: 0xe9cf9a, sky: [0x3f8fd8, 0xa9d6ee, 0xf2e3c2], fog: 0xd9e9ee, far: [0xd7b59a, 0xc99f8a, 0xb88f86], sun: 0xfff1d0, glow: 0xffc928 },
    points: [[0, 0, 0], [270, -8, -30], [480, -26, 70], [540, -34, 300], [400, -14, 480], [170, 8, 430], [30, 26, 560], [-210, 16, 630], [-430, -6, 480], [-470, -22, 220], [-310, -10, 50], [-150, 0, -30]],
    wiggle: [9, 9], hills: [5, 6],
    width: (s) => 20 + 3.5 * Math.sin(TAU * 3 * s + 0.6),
    ceiling: (s) => 31 + 5 * Math.sin(TAU * 2 * s + 1.1),
    arches: [0.16, 0.47, 0.81],
    blocks: [[0.255, 0.315, -2.6, 2.6, 0, WALL], [0.555, 0.60, -WALL, WALL, 13, 19]],
    caves: [],
    thermals: [[0.70, 0, 9]],
    winds: [[0.84, 0.90, 7]],
    movers: [['swing', 0.42, 13, 11, 4.2], ['geyser', 0.74, 5, 5, 1.6], ['swing', 0.93, 12, 10, 3.6], ['cannon', 0.33, -1, 11, 3.0], ['cannon', 0.62, 1, 12, 2.6]],
    pillars: [[0.10, -6, 3.2], [0.22, 7, 3.6], [0.36, -2, 3.0], [0.51, -7, 3.4], [0.64, 3, 3.0], [0.78, -7, 3.2], [0.88, 6, 3.4]],
    rings: [[0.06, 0, 12], [0.20, -7, 16], [0.285, -11, 10], [0.29, 11, 16], [0.37, -8, 18], [0.51, 6, 12], [0.578, 0, 6.5], [0.585, 8, 25], [0.69, 4, 8], [0.705, 0, 24], [0.77, -5, 17], [0.86, -6, 11], [0.97, 3, 14]],
    balloons: [0.13, 0.44, 0.66, 0.91],
    shortcuts: [[0.245, 0.38, 1]],
  },
  glacier: {
    name: 'Glacier Gorge', blurb: 'Tight S-bends, two forks, an ice cave, windmills and crosswinds', laps: 2, mode: 'race',
    theme: { deco: 'ice', rock: [0x2e4a70, 0x45699a, 0x6d97c2, 0x9cc3e2, 0xd6ecfb], water: 0x15587e, top: 0xf4f9ff, sky: [0x29406e, 0xe58a6a, 0xffd9a8], fog: 0xd9c0b8, fogNear: 220, far: [0xb8a6c0, 0x9f8fb8, 0x8a7fae], sun: 0xffc89a, glow: 0x7fe8ff },
    points: [[0, 0, 0], [300, -6, 0], [520, -18, 120], [500, -30, 360], [300, -36, 470], [330, -28, 700], [120, -14, 820], [-120, -4, 700], [-80, 6, 460], [-320, 14, 380], [-520, 10, 520], [-700, 0, 330], [-560, -6, 80], [-300, -2, -40]],
    wiggle: [11, 14], hills: [6, 9],
    width: (s) => 19 + 3 * Math.sin(TAU * 4 * s + 1.4),
    ceiling: (s) => 30 + 4 * Math.sin(TAU * 3 * s),
    arches: [0.08, 0.63],
    blocks: [[0.19, 0.29, -2.4, 2.4, 0, WALL], [0.70, 0.745, -WALL, WALL, 12, 18], [0.86, 0.90, -2.4, 2.4, 0, WALL]],
    caves: [[0.40, 0.52]],
    thermals: [[0.60, -5, 8], [0.955, 4, 8]],
    winds: [[0.31, 0.37, -8], [0.76, 0.82, 8]],
    movers: [['spinner', 0.15, 0, 15, 9, 5.5], ['swing', 0.46, 10, 9, 3.4], ['spinner', 0.57, 0, 16, 10, 6.5], ['spinner', 0.82, 0, 14, 9, 4.8], ['cannon', 0.05, 1, 12, 2.8], ['cannon', 0.53, -1, 10, 2.6], ['cannon', 0.95, 1, 11, 3.0]],
    pillars: [[0.05, 6, 3.2], [0.13, -7, 3.4], [0.34, 5, 3.0], [0.43, -6, 2.8], [0.50, 6, 2.8], [0.66, 6, 3.2], [0.80, -6, 3.2], [0.93, 0, 3.0]],
    rings: [[0.03, 0, 12], [0.11, 5, 15], [0.215, -11, 9], [0.24, 11, 18], [0.265, -11, 14], [0.33, -6, 12], [0.42, 5, 9], [0.455, 0, 14], [0.50, -5, 9], [0.605, -5, 24], [0.72, 0, 6], [0.725, -8, 24], [0.79, 6, 13], [0.88, -11, 12], [0.88, 11, 12], [0.96, 4, 23]],
    balloons: [0.09, 0.30, 0.54, 0.68, 0.84],
    shortcuts: [[0.653, 0.753, 1]],
  },
  jungle: {
    name: 'Jungle Cavern', blurb: 'The hard one: a long glowing cave, double bridges, geysers and updrafts', laps: 3, mode: 'race',
    theme: { deco: 'jungle', rock: [0x3a4a2f, 0x55683a, 0x7a8a4a, 0x9aa85c, 0xc2c77a], water: 0x1f8a6a, top: 0x3f9a4d, sky: [0x1f6fb5, 0x9fe0d0, 0xe9f7c9], fog: 0xcfe9d6, far: [0x7fae8a, 0x6a9a80, 0x5a8a7a], sun: 0xfff6c0, glow: 0xff7ad1 },
    points: [[0, 0, 0], [260, 10, -60], [480, 30, -10], [600, 40, 200], [480, 30, 400], [240, 10, 380], [100, -10, 560], [-160, -20, 600], [-380, -10, 440], [-420, 5, 180], [-260, 10, 0], [-120, 5, 60]],
    wiggle: [10, 12], hills: [7, 8],
    width: (s) => 19.5 + 3 * Math.sin(TAU * 5 * s + 0.3),
    ceiling: (s) => 32 + 4 * Math.sin(TAU * 2 * s + 2.2),
    arches: [0.56, 0.93],
    blocks: [[0.09, 0.14, -WALL, WALL, 13, 19], [0.42, 0.50, -2.5, 2.5, 0, WALL], [0.66, 0.72, -WALL, WALL, 14, 20], [0.80, 0.84, -2.4, 2.4, 0, WALL]],
    caves: [[0.18, 0.37]],
    thermals: [[0.06, 0, 8], [0.39, -5, 8], [0.63, 5, 8], [0.88, 0, 9]],
    winds: [[0.52, 0.56, 7], [0.74, 0.78, -7]],
    movers: [['geyser', 0.24, -5, 4.5, 1.5], ['geyser', 0.30, 5, 4.5, 1.5], ['swing', 0.545, 13, 10, 3.2], ['spinner', 0.61, 0, 15, 10, 5], ['geyser', 0.76, 0, 4, 1.4], ['swing', 0.95, 12, 10, 3.8], ['cannon', 0.585, -1, 11, 2.4], ['cannon', 0.975, 1, 10, 2.6], ['cannon', 0.40, -1, 10, 2.8]],
    pillars: [[0.04, -6, 3.2], [0.21, 5, 2.8], [0.27, -5, 2.8], [0.33, 5, 2.8], [0.53, 5, 3.4], [0.70, -6, 3.0], [0.90, -5, 3.2]],
    rings: [[0.02, 0, 12], [0.065, 0, 25], [0.115, 0, 6], [0.12, 6, 26], [0.23, -5, 10], [0.27, 5, 14], [0.31, -5, 10], [0.35, 0, 15], [0.395, -5, 24], [0.44, -11, 10], [0.47, 11, 17], [0.58, 0, 12], [0.635, 5, 25], [0.69, 0, 7], [0.695, -7, 27], [0.82, -11, 12], [0.82, 11, 12], [0.885, 0, 25], [0.98, 0, 13]],
    balloons: [0.15, 0.38, 0.57, 0.78, 0.94],
    shortcuts: [[0.619, 0.75, 1], [0.864, 0.919, 1]],
  },
  arena: {
    name: 'Thunder Mesa Arena', blurb: 'Dogfight: a ring canyon, fly either way. Most knock-outs in 3 minutes wins', mode: 'dogfight', laps: 0, timeLimit: 180, killTarget: 12, hp: 100,
    theme: { deco: 'desert', rock: [0x6a3a3a, 0x8f4a3a, 0xb5653f, 0xd08a55, 0xe8b27a], water: 0x2f7fa0, top: 0xd9b27a, sky: [0x2a3f7a, 0xd88a7a, 0xffc890], fog: 0xe5b9a0, far: [0xb07a6a, 0x9a6a62, 0x845a5a], sun: 0xffb070, glow: 0xff5a3a },
    points: Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, r = 250 + 40 * Math.sin(3 * a); return [Math.cos(a) * r, 6 * Math.sin(2 * a), Math.sin(a) * r]; }),
    width: (s) => 40 + 6 * Math.sin(TAU * 4 * s),
    ceiling: () => 52,
    arches: [0.125, 0.375, 0.625, 0.875],
    blocks: [[0.24, 0.27, -WALL, WALL, 18, 25], [0.74, 0.77, -WALL, WALL, 18, 25], [0.49, 0.52, -3, 3, 0, WALL], [0.99, 0.999, -3, 3, 0, WALL]],
    caves: [], thermals: [[0.06, 15, 9], [0.31, -15, 9], [0.56, 15, 9], [0.81, -15, 9]], winds: [],
    movers: [['spinner', 0.18, 0, 26, 12, 7], ['spinner', 0.68, 0, 26, 12, 7], ['cannon', 0.30, 1, 18, 3.2], ['cannon', 0.80, -1, 18, 3.2]],
    pillars: [[0.04, -16, 4], [0.09, 18, 4.5], [0.15, -4, 3.6], [0.21, 14, 4], [0.33, -18, 4.5], [0.40, 6, 4], [0.46, -12, 3.6], [0.58, 18, 4.2], [0.63, -6, 4], [0.71, 12, 3.8], [0.83, -16, 4.4], [0.90, 4, 4], [0.95, 16, 3.8]],
    rings: [[0.0, 22, 20], [0.25, 0, 34], [0.5, -22, 20], [0.75, 0, 34]],
    balloons: [0.12, 0.37, 0.62, 0.87],
  },
};
/** Flip a course left/right: every bend turns the other way, every lateral position swaps side. */
function mirrorDef(def, name) {
  const L = (x) => -x;
  return { ...def, name, mirror: true, blurb: def.blurb + ' - mirrored',
    points: def.points.map(([x, y, z]) => [-x, y, z]),
    blocks: (def.blocks ?? []).map(([a, b, l0, l1, h0, h1]) => [a, b, -l1, -l0, h0, h1]),
    thermals: (def.thermals ?? []).map(([s, l, r]) => [s, L(l), r]), winds: (def.winds ?? []).map(([a, b, p]) => [a, b, -p]),
    movers: (def.movers ?? []).map((m) => (m[0] === 'swing' ? m : [m[0], m[1], L(m[2]), ...m.slice(3)])),
    pillars: def.pillars.map(([s, l, r]) => [s, L(l), r]), rings: def.rings.map(([s, l, h]) => [s, L(l), h]), shortcuts: (def.shortcuts ?? []).map(([a, b, side]) => [a, b, -side]),
    wiggle: def.wiggle ? [-def.wiggle[0], def.wiggle[1]] : undefined };
}
COURSES.red_rock_mirror = mirrorDef(COURSES.red_rock, 'Red Rock Mirror');
/** Grand Prix cups: 4 races, points per finishing place. */
export const CUPS = { canyon: { name: 'Canyon Cup', races: ['red_rock', 'glacier', 'jungle', 'red_rock_mirror'] } };
export const GP_POINTS = [15, 12, 10, 8, 6, 4, 2, 1];
export const COURSE_IDS = Object.keys(COURSES).filter((k) => !COURSES[k].mirror); // lobby list (mirrors only appear in the Grand Prix)
export const RACE_COURSES = COURSE_IDS.filter((k) => COURSES[k].mode !== 'dogfight');
export const ALL_COURSES = Object.keys(COURSES);
/** Speed classes (like 50 / 100 / 150 cc): everything flies faster, so the same bends ask for more. */
export const CLASSES = { 50: { speed: 0.8, label: '50cc · Cruise' }, 100: { speed: 1.0, label: '100cc · Sport' }, 150: { speed: 1.22, label: '150cc · Turbo' } };

/**
 * A shortcut tunnel: an open path through the rock from the canyon wall at d0 to the wall at d1 (inside of a bend).
 * Same frame / locate interface as Course, so the flight model can fly it with the same code. In track coordinates:
 * lat = sideways from the tunnel centre, h = height above the tunnel floor.
 */
export class Shortcut {
  constructor(course, d0, d1, side, id, step = 3) {
    this.id = id; this.course = course; this.d0 = d0; this.d1 = d1; this.side = side; this.span = course.gap(d0, d1);
    this.w = 6; this.top = 10; this.openH = [1, 11];
    const f0 = course.frame(d0), f1 = course.frame(d1);
    const A = course.point(d0, side * (f0.halfW - 1.5), 0), B = course.point(d1, side * (f1.halfW - 1.5), 0);
    const arcMid = course.point(d0 + this.span / 2, 0, 0), chordMid = A.clone().lerp(B, 0.5), away = chordMid.sub(arcMid).setY(0).normalize(); // away from the canyon's bend
    const mid = (u, push) => A.clone().lerp(B, u).addScaledVector(away, push);
    // bow the tunnel into the rock just enough that its middle never cuts through open canyon (>= 3 m of rock)
    let curve = null;
    for (let push = 0; push <= 60; push += 2) {
      // phantom points beyond each end pull the tunnel's mouths toward the canyon direction (gentler entry and exit)
      const raw = new THREE.CatmullRomCurve3([A.clone().addScaledVector(f0.T, -60), A, mid(0.33, push), mid(0.66, push), B, B.clone().addScaledVector(f1.T, 60)], false, 'centripetal').getSpacedPoints(600);
      let iA = 0, iB = raw.length - 1; for (let k = 0; k < raw.length; k++) { if (raw[k].distanceTo(A) < raw[iA].distanceTo(A)) iA = k; if (raw[k].distanceTo(B) < raw[iB].distanceTo(B)) iB = k; }
      const sub = raw.slice(iA, iB + 1).filter((_, k, arr) => k % 6 === 0 || k === arr.length - 1);
      curve = new THREE.CatmullRomCurve3(sub, false, 'centripetal');
      let ok = true;
      for (let u = 0.2; u <= 0.8 && ok; u += 0.03) { const q = curve.getPointAt(u); for (let j = 0; j < course.n; j += 2) { const c = course.P[j]; if (Math.hypot(q.x - c.x, q.z - c.z) < course.halfW[j] + this.w + 3) { ok = false; break; } } }
      if (ok) break;
    }
    const len = curve.getLength(), n = Math.max(8, Math.ceil(len / step));
    this.length = len; this.n = n; this.ds = len / n; this.P = []; this.T = []; this.R = [];
    const up = new V(0, 1, 0);
    for (let i = 0; i <= n; i++) { const u = i / n; this.P.push(curve.getPointAt(u)); const t = curve.getTangentAt(u).normalize(); this.T.push(t); this.R.push(new V().crossVectors(t, up).normalize()); }
    this.rings = [0.33, 0.66].map((u) => ({ t: u * len, lat: 0, h: 5.5, r: 3.6 }));
    this.dirIn = this.T[0].clone(); // a plane must be heading roughly this way to enter
  }
  frame(t, out = {}) {
    const x = Math.max(0, Math.min(this.n - 1e-6, t / this.ds)), i = Math.floor(x), j = Math.min(this.n, i + 1), f = x - i;
    out.P = (out.P ?? new V()).lerpVectors(this.P[i], this.P[j], f); out.T = (out.T ?? new V()).lerpVectors(this.T[i], this.T[j], f).normalize(); out.R = (out.R ?? new V()).lerpVectors(this.R[i], this.R[j], f).normalize();
    out.halfW = this.w; out.ceil = this.top; return out;
  }
  point(t, lat, h, out = new V()) { const f = this.frame(t, (this._f ??= {})); return out.copy(f.P).addScaledVector(f.R, lat).setY(f.P.y + h); }
  locate(pos, hint = -1, out = {}) {
    let best = 0, bd = Infinity; const lo = hint < 0 ? 0 : Math.max(0, hint - 6), hi = hint < 0 ? this.n : Math.min(this.n, hint + 8);
    for (let i = lo; i <= hi; i++) { const p = this.P[i], q = (pos.x - p.x) ** 2 + (pos.z - p.z) ** 2; if (q < bd) { bd = q; best = i; } }
    const p = this.P[best], t = this.T[best], r = this.R[best], along = (pos.x - p.x) * t.x + (pos.z - p.z) * t.z;
    out.i = best; out.d = Math.max(0, Math.min(this.length, best * this.ds + along)); out.lat = (pos.x - p.x) * r.x + (pos.z - p.z) * r.z; out.h = pos.y - (p.y + t.y * along);
    out.halfW = this.w; out.ceil = this.top; out.trackYaw = Math.atan2(-t.x, -t.z);
    return out;
  }
  /** Main-course distance for a point `t` metres into the tunnel (for laps and ranking). */
  mainD(t) { return wrap(this.d0 + (t / this.length) * this.span, this.course.length); }
}

export class Course {
  constructor(def, step = 4) {
    this.def = def; this.laps = def.laps ?? 3;
    let curve = new THREE.CatmullRomCurve3(def.points.map((p) => new V(...p)), true, 'centripetal');
    if (def.wiggle || def.hills) { // extra S-bends and dips layered on the hand-placed shape
      const [wa, wf] = def.wiggle ?? [0, 0], [ha, hf] = def.hills ?? [0, 0], N = 96, pts = [];
      for (let k = 0; k < N; k++) {
        const u = k / N, p = curve.getPointAt(u), t = curve.getTangentAt(u), r = new V(-t.z, 0, t.x).normalize();
        pts.push(p.addScaledVector(r, wa * Math.sin(TAU * wf * u)).add(new V(0, ha * Math.sin(TAU * hf * u + 0.7), 0)));
      }
      curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
    }
    this.mode = def.mode ?? 'race';
    const L = curve.getLength(), n = Math.ceil(L / step);
    this.length = L; this.n = n; this.ds = L / n;
    this.P = []; this.T = []; this.R = []; this.halfW = new Float32Array(n); this.ceil = new Float32Array(n); this.kappa = new Float32Array(n);
    const up = new V(0, 1, 0);
    for (let i = 0; i < n; i++) {
      const u = i / n, s = u;
      this.P.push(curve.getPointAt(u)); const t = curve.getTangentAt(u).normalize(); this.T.push(t);
      this.R.push(new V().crossVectors(t, up).normalize());
      let c = def.ceiling(s);
      for (const a of def.arches) { let ds = Math.abs(s - a); ds = Math.min(ds, 1 - ds) * L; c -= 11 * Math.exp(-(ds * ds) / (2 * 9 * 9)); } // arch: ~11 m dip, ~20 m long
      this.halfW[i] = def.width(s); this.ceil[i] = c;
    }
    for (let i = 0; i < n; i++) { // signed horizontal curvature (- = right-hand bend, + = left), for the AI and tests
      const a = this.T[(i - 1 + n) % n], b = this.T[(i + 1) % n];
      this.kappa[i] = (a.z * b.x - a.x * b.z) / (2 * this.ds);
    }
    this.blocks = (def.blocks ?? []).map(([s0, s1, lat0, lat1, h0, h1]) => ({ d0: s0 * L, d1: s1 * L, mid: ((s0 + s1) / 2) * L, half: ((s1 - s0) / 2) * L, lat0, lat1, h0, h1, kind: h0 <= 0 ? 'divider' : 'shelf' }));
    for (const c of def.caves ?? []) for (let i = this.idx(c[0] * L); i !== this.idx(c[1] * L); i = (i + 1) % n) this.ceil[i] = Math.min(this.ceil[i], 21); // caves: low rock roof
    for (const b of this.blocks) if (b.kind === 'shelf') for (let i = this.idx(b.d0 - 30); i !== this.idx(b.d1 + 30); i = (i + 1) % n) this.ceil[i] = Math.max(this.ceil[i], b.h1 + 11); // always room to go over the top
    this.caves = (def.caves ?? []).map(([s0, s1]) => ({ d0: s0 * L, d1: s1 * L }));
    this.thermals = (def.thermals ?? []).map(([s, lat, r]) => ({ d: s * L, lat, r }));
    this.winds = (def.winds ?? []).map(([s0, s1, push]) => ({ d0: s0 * L, d1: s1 * L, push }));
    this.pillars = def.pillars.map(([s, lat, r]) => ({ d: s * L, lat, r }));
    this.movers = (def.movers ?? []).map(([kind, s, a, b, c, d2]) => (kind === 'swing' ? { kind, d: s * L, h: a, amp: b, period: c, r: 3.2 }
      : kind === 'spinner' ? { kind, d: s * L, lat: a, h: b, len: c, period: d2, r: 1.3 }
      : kind === 'cannon' ? { kind, d: s * L, side: a, h: b, period: c, speed: 30, r: 1.5, warn: 1.0 }
      : { kind, d: s * L, lat: a, period: b, on: c, r: 3.4 }));
    for (const m of this.movers) if (m.kind === 'cannon') m.halfW = this.frame(m.d).halfW;
    this.rings = def.rings.map(([s, lat, h]) => ({ d: s * L, lat, h, r: 5.5 }));
    this.arches = def.arches.map((s) => ({ d: s * L }));
    this.shortcuts = (def.shortcuts ?? []).map(([s0, s1, side], k) => new Shortcut(this, s0 * L, s1 * L, side, k));
    this.balloons = [];
    for (const s of def.balloons) for (const lat of [-9, -3, 3, 9]) this.balloons.push({ d: s * L, lat, h: 11 + (lat > 0 ? 3 : -2), r: 3.4 });
  }

  idx(d) { return Math.floor(wrap(d, this.length) / this.ds) % this.n; }
  /** Interpolated frame at distance d: { P, T, R, halfW, ceil }. */
  frame(d, out = {}) {
    const x = wrap(d, this.length) / this.ds, i = Math.floor(x) % this.n, j = (i + 1) % this.n, f = x - Math.floor(x);
    out.P = (out.P ?? new V()).lerpVectors(this.P[i], this.P[j], f);
    out.T = (out.T ?? new V()).lerpVectors(this.T[i], this.T[j], f).normalize();
    out.R = (out.R ?? new V()).lerpVectors(this.R[i], this.R[j], f).normalize();
    out.halfW = this.halfW[i] + (this.halfW[j] - this.halfW[i]) * f; out.ceil = this.ceil[i] + (this.ceil[j] - this.ceil[i]) * f;
    return out;
  }
  /** World position of track coordinates (d, lat, h). */
  point(d, lat, h, out = new V()) { const f = this.frame(d, (this._f ??= {})); return out.copy(f.P).addScaledVector(f.R, lat).setY(f.P.y + h + 0 * lat); }
  /** Track coordinates of a world position. hint = last sample index (or -1 for a full search). */
  locate(pos, hint = -1, out = {}) {
    const n = this.n; let best = 0, bd = Infinity;
    const scan = (i) => { const p = this.P[i], dx = pos.x - p.x, dz = pos.z - p.z, dy = (pos.y - p.y) * 0.3, q = dx * dx + dz * dz + dy * dy; if (q < bd) { bd = q; best = i; } };
    if (hint < 0) for (let i = 0; i < n; i++) scan(i); else for (let k = -10; k <= 14; k++) scan((hint + k + n) % n);
    const p = this.P[best], t = this.T[best], r = this.R[best];
    const along = (pos.x - p.x) * t.x + (pos.y - p.y) * t.y + (pos.z - p.z) * t.z;
    out.i = best; out.d = wrap(best * this.ds + along, this.length);
    out.lat = (pos.x - p.x) * r.x + (pos.z - p.z) * r.z;
    out.h = pos.y - (p.y + t.y * along);
    const x = out.d / this.ds, i = Math.floor(x) % n, j = (i + 1) % n, f = x - Math.floor(x);
    out.halfW = this.halfW[i] + (this.halfW[j] - this.halfW[i]) * f; out.ceil = this.ceil[i] + (this.ceil[j] - this.ceil[i]) * f;
    out.trackYaw = Math.atan2(-t.x, -t.z);
    return out;
  }
  /** Where a timed obstacle is at race time t. swing -> { lat, h }, spinner -> angle, geyser -> active? */
  moverAt(m, t) {
    if (m.kind === 'swing') return { lat: m.amp * Math.sin((Math.PI * 2 * t) / m.period + m.d * 0.01), h: m.h };
    if (m.kind === 'spinner') return { angle: (Math.PI * 2 * t) / m.period + m.d * 0.013 };
    if (m.kind === 'cannon') { // cannonballs in flight (at most two) + how charged the next shot is (0..1 = the 1 s warning glow)
      const T = t + m.d * 0.0021, k = Math.floor(T / m.period), shots = [];
      for (const j of [k, k - 1]) {
        const age = T - j * m.period; if (age < 0) continue;
        const lat = m.side * (m.halfW + 1) - m.side * m.speed * age;
        if (Math.abs(lat) <= m.halfW + 1.5) shots.push({ lat, h: m.h + [0, -5, 5][((j % 3) + 3) % 3], age, n: j });
      }
      const into = T - k * m.period;
      return { shots, charge: Math.max(0, (into - (m.period - m.warn)) / m.warn), nextH: m.h + [0, -5, 5][(((k + 1) % 3) + 3) % 3] };
    }
    return { active: ((t + m.d * 0.003) % m.period) < m.on, rising: ((t + m.d * 0.003) % m.period) / m.on };
  }
  inCave(d) { for (const c of this.caves) if (d >= c.d0 && d <= c.d1) return true; return false; }
  /** Signed shortest distance along the lap from a to b (positive = b is ahead of a). */
  gap(a, b) { let g = wrap(b - a, this.length); if (g > this.length / 2) g -= this.length; return g; }
}
