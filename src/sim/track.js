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

export class Track {
  constructor(def, mirror = false) {
    this.def = def; this.hw = def.hw; this.limit = def.hw + VERGE;
    const pts = def.points.map((p) => [mirror ? -p[0] : p[0], p[1], p[2]]), n = pts.length, raw = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < 40; j++) {
      const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n], t = j / 40;
      raw.push([catmull(a[0], b[0], c[0], d[0], t), catmull(a[1], b[1], c[1], d[1], t), catmull(a[2], b[2], c[2], d[2], t)]);
    }
    const cum = [0];
    for (let i = 1; i <= raw.length; i++) { const p = raw[i - 1], q = raw[i % raw.length]; cum.push(cum[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
    this.length = cum[raw.length];
    const N = (this.n = Math.round(this.length / 2)); this.ds = this.length / N;
    const F = () => new Float64Array(N);
    this.x = F(); this.z = F(); this.y = F(); this.tx = F(); this.tz = F(); this.ang = F(); this.k = F(); this.bank = F(); this.line = F();
    for (let i = 0, j = 0; i < N; i++) {
      const s = i * this.ds; while (cum[j + 1] < s) j++;
      const u = (s - cum[j]) / (cum[j + 1] - cum[j]), p = raw[j], q = raw[(j + 1) % raw.length];
      this.x[i] = lerp(p[0], q[0], u); this.z[i] = lerp(p[1], q[1], u); this.y[i] = lerp(p[2], q[2], u);
    }
    const I = (i) => ((i % N) + N) % N; this.I = I;
    for (const w of def.waves ?? []) { // rollers: a run of smooth humps, `n` of them, each `len` metres long and `h` high
      const s0 = w.t * this.length, L = w.n * w.len; for (let i = 0; i < N; i++) { const d = this.wrap(i * this.ds - s0); if (d < L) this.y[i] += w.h * 0.5 * (1 - Math.cos((d / w.len) * 2 * Math.PI)); }
    }
    for (let i = 0; i < N; i++) {
      const dx = this.x[I(i + 1)] - this.x[I(i - 1)], dz = this.z[I(i + 1)] - this.z[I(i - 1)], l = Math.hypot(dx, dz);
      this.tx[i] = dx / l; this.tz[i] = dz / l; this.ang[i] = Math.atan2(dx, dz);
    }
    const kr = F(); // + = right-hand bend
    for (let i = 0; i < N; i++) kr[i] = -wrapAngle(this.ang[I(i + 1)] - this.ang[I(i - 1)]) / (2 * this.ds);
    const smooth = (src, w) => { const o = F(); for (let i = 0; i < N; i++) { let a = 0, c = 0; for (let j = -w; j <= w; j++) { const g = w + 1 - Math.abs(j); a += src[I(i + j)] * g; c += g; } o[i] = a / c; } return o; };
    this.k = smooth(kr, 3);
    const kb = smooth(kr, 9), kl = smooth(kr, 12);
    for (let i = 0; i < N; i++) { this.bank[i] = clamp(kb[i] * 5.5, -0.16, 0.16); this.line[i] = clamp(kl[i] * 260, -1, 1) * this.hw * 0.55; }
    const at = (t) => t * this.length;
    this.ramps = (def.ramps ?? []).map((r) => ({ s: at(r.t), len: r.len, h: r.h }));
    const m = mirror ? -1 : 1;
    this.pads = (def.pads ?? []).map((p) => ({ s: at(p.t), lat: p.lat * m }));
    this.boxes = def.boxes.flatMap((t) => [-0.66, -0.22, 0.22, 0.66].map((f) => ({ s: at(t), lat: f * this.hw, off: 0 })));
    this.coins = def.coins.flatMap((c) => Array.from({ length: c.n }, (_, i) => ({ s: (at(c.t) + i * 4) % this.length, lat: c.lat * m, off: 0 })));
    this.hazards = (def.hazards ?? []).map((h, i) => ({ ...h, s: at(h.t), phase: i * 1.7, lat: 0 }));
    for (const o of [...this.boxes, ...this.coins, ...this.pads]) { const p = this.point(o.s, o.lat); o.x = p.x; o.z = p.z; o.y = p.y; }
  }
  wrap(s) { s %= this.length; return s < 0 ? s + this.length : s; }
  /** Signed shortest distance along the lap from a to b. */
  delta(a, b) { let d = (b - a) % this.length; if (d > this.length / 2) d -= this.length; if (d < -this.length / 2) d += this.length; return d; }
  sample(arr, s) { const f = this.wrap(s) / this.ds, i = Math.floor(f) % this.n; return lerp(arr[i], arr[(i + 1) % this.n], f - Math.floor(f)); }
  heading(s) { const f = this.wrap(s) / this.ds, i = Math.floor(f) % this.n, a = this.ang[i]; return a + wrapAngle(this.ang[(i + 1) % this.n] - a) * (f - Math.floor(f)); }
  /** Ramp height added to the road at s. */
  ramp(s) {
    for (const r of this.ramps) { const u = this.delta(r.s, s) / r.len; if (u >= 0 && u <= 1) return r.h * u * u * (1.5 - 0.5 * u); }
    return 0;
  }
  height(s, lat) { return this.sample(this.y, s) - lat * this.sample(this.bank, s) + this.ramp(s); }
  /** How sharply the road falls away over a crest at s (1/m); fast karts leave the ground when it is steep enough. */
  crest(s) { const q = 5, y = this.y; return -(this.sample(y, s + q) + this.sample(y, s - q) - 2 * this.sample(y, s)) / (q * q); }
  point(s, lat, out = {}) {
    const a = this.heading(s); // right of forward (sin a, cos a) is (-cos a, sin a)
    out.x = this.sample(this.x, s) - Math.cos(a) * lat; out.z = this.sample(this.z, s) + Math.sin(a) * lat; out.y = this.height(s, lat); out.a = a;
    return out;
  }
  /** Project a world position on the centre line, searching only near the previous index (so bridges can cross roads). */
  locate(x, z, hint, out) {
    let best = Infinity, bi = 0, bu = 0;
    for (let j = -6; j <= 8; j++) {
      const i = this.I(hint + j), i2 = (i + 1) % this.n, ex = this.x[i2] - this.x[i], ez = this.z[i2] - this.z[i];
      const u = clamp(((x - this.x[i]) * ex + (z - this.z[i]) * ez) / (ex * ex + ez * ez), 0, 1);
      const dx = x - this.x[i] - ex * u, dz = z - this.z[i] - ez * u, d = dx * dx + dz * dz;
      if (d < best) { best = d; bi = i; bu = u; }
    }
    out.i = bi; out.s = (bi + bu) * this.ds;
    const a = this.heading(out.s), cx = lerp(this.x[bi], this.x[(bi + 1) % this.n], bu), cz = lerp(this.z[bi], this.z[(bi + 1) % this.n], bu);
    out.lat = -(x - cx) * Math.cos(a) + (z - cz) * Math.sin(a); out.a = a;
    return out;
  }
  hazardLat(h, time) { return Math.sin(time * h.speed + h.phase) * h.amp; }
}
