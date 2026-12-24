// Puts the Blender scenery where the course says each tree, hut, rock and barrier stands.
import { part } from './models3d.js';
const SCENE = 20, FOLIAGE = 21, RIDGE = 7, BIG = { // how wide each planted thing is to bump into, and how it sways
  snow: [[0.5, 1], [1, 0], [4.2, 0]], beach: [[0.42, 1], [0.4, 0], [3.7, 1]], jungle: [[0.7, 1], [0.8, 1], [4.9, 1]], robot: [[1.15, 0], [1.3, 0], [0.9, 0], [1.5, 0], [4.4, 0], [3.2, 0]], night: [[0.45, 1], [0.8, 1], [3.8, 0]] },
  COUNT = { snow: [3, 1, 1], beach: [3, 1, 1], jungle: [3, 2, 1], robot: [1, 1, 3, 1, 1, 1], night: [2, 1, 1] }, LITTLE = { snow: { a: 3, b: 1, c: 1 }, beach: { a: 3, b: 1, c: 1, d: 1, e: 2 }, jungle: { a: 3, b: 1, c: 1, d: 1, e: 2, f: 1 }, robot: { a: 3 }, night: { a: 3, b: 1, c: 1, d: 1 } }, GREEN = { beach: 'be', jungle: 'abcdef', night: 'cd', snow: '', robot: '' };
const paired = new Set();
/** The near model, told which lighter one to use from far away. */
const model = (n) => { const g = part(n).gid; if (!paired.has(n)) { paired.add(n); N.lod(g, part(n + '~').gid); } return g; };
export class Plot {
  constructor(theme, trees, center) { this.t = theme; this.trees = trees; this.c = center; this.b = new Map(); }
  /** Collect pieces into map squares so whole groups can be skipped or drawn simply. */
  add(name, kind, m, o, col, cell = 42, flags = 1, spare = 0) { const k = `${name},${Math.floor(m[o + 3] / cell)},${Math.floor(m[o + 11] / cell)}`; let q = this.b.get(k); if (!q) this.b.set(k, (q = { name, kind, flags, spare, m: [], c: [] })); for (let i = 0; i < 12; i++) q.m.push(m[o + i]); if (col) q.c.push(col[0], col[1], col[2], 255); }
  plants(i, m) { const n = COUNT[this.t][i], [r, sway] = BIG[this.t][i]; for (let o = 0; o < m.length; o += 12) { const x = m[o + 3], z = m[o + 11], v = Math.abs(Math.floor(x * 7.3 + z * 3.1)) % n; this.add(`${this.t}.${i}.${v}`, sway ? FOLIAGE : SCENE, m, o, null, 42, sway ? 3 : 1); this.trees.push([x, z, r * Math.hypot(m[o], m[o + 4], m[o + 8])]); } }
  walls(m, c) { for (let o = 0, i = 0; o < m.length; o += 12, i += 4) this.add(`wall.${this.t}.0`, SCENE, m, o, [c[i], c[i + 1], c[i + 2]], 42, this.t === 'jungle' ? 3 : 1); }
  crowd(seats, c) { seats.forEach(([x, y, z, a], i) => { const k = 1 + ((i * 13) % 7) * 0.03, q = Math.sin(a) * k, w = Math.cos(a) * k; this.add(`fan.${(i * 7 + (i >> 3)) % 4}`, SCENE, [w, 0, q, x, 0, k, 0, y + 0.06, -q, 0, w, z], 0, [c[i * 4], c[i * 4 + 1], c[i * 4 + 2]], 42, 1, 2); }); }
  balloon(m, i) { this.add(`air.${i}`, SCENE, m, 0, null, 9999, 1, 3); }
  one(name, x, y, z, a, s = 1, flags = 1, kind = SCENE, sx = s) { const c = Math.cos(a), q = Math.sin(a); this.add(name, kind, [c * sx, 0, q * s, x, 0, s, 0, y, -q * sx, 0, c * s, z], 0, null, 42, flags); }
  finish(h, th) {
    const t = this.t, tm = [];
    for (const [k, x, y, z, a, s, r, gx, gz] of h.extra ?? []) { const n = LITTLE[t][k], c = Math.cos(a) * s, q = Math.sin(a) * s, lie = k === 'a' || k === 'c' || k === 'd' ? 0.8 : 0.3, ux = -gx * lie, uz = -gz * lie; /* lean with the slope */ tm[0] = c; tm[1] = ux * s; tm[2] = q; tm[3] = x; tm[4] = -(ux * c - uz * q); tm[5] = s; tm[6] = -(ux * q + uz * c); tm[7] = y; tm[8] = -q; tm[9] = uz * s; tm[10] = c; tm[11] = z; const leafy = GREEN[t].includes(k); this.add(`${t}.${k}.${r % n}`, leafy ? FOLIAGE : SCENE, tm, 0, null, 34, leafy ? 3 : 1); if (k === 'a' && s > 0.65) this.trees.push([x, z, s * 0.95]); }
    if (!th.indoor && RIDGES[t]) { let q = 5; const rnd = () => ((q = (q * 16807) % 2147483647), q / 2147483647), [n, cnt, H, W, D] = RIDGES[t]; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + rnd() * 0.16; if (t === 'beach' && Math.sin(a) < 0.3) continue; const d = D + rnd() * 90, hh = H * (0.6 + rnd() * 0.75), w = hh * W * (0.85 + rnd() * 0.4), b = rnd() * 6.28, c = Math.cos(b), s = Math.sin(b); this.add(`ridge.${t}.${i % cnt}`, RIDGE, [c * w, 0, s * w, h.center[0] + Math.cos(a) * d, 0, hh, 0, t === 'beach' ? -1 : -14, -s * w, 0, c * w, h.center[1] + Math.sin(a) * d], 0, null, 9999, 0); } }
    if (h.arch) { const { p: [x, y, z, a], w, st } = h.arch, rx = -Math.cos(a), rz = Math.sin(a); for (const s of [-1, 1]) this.one('tower.0', x + rx * w * s, y, z + rz * w * s, a); this.one('beam.0', x, y, z, a, 1, 1, SCENE, w * 2); for (const [sx, , sz, sa, s] of st) this.one('seats.0', sx, y - 0.02, sz, sa + (s > 0 ? Math.PI : 0)); }
    let n = 0; for (const q of this.b.values()) { N.fixed(model(q.name), new Float32Array(q.m), q.c.length ? new Uint8Array(q.c) : null, q.kind, 0, 0, q.spare, 1, 1, 1, q.flags); n += q.m.length / 12; } N.log(`scenery ${n} pieces in ${this.b.size} groups`); this.b.clear();
  }
}
const RIDGES = { snow: [19, 3, 150, 1.15, 430], night: [19, 3, 135, 1.05, 430], jungle: [17, 3, 105, 1.2, 420], beach: [20, 2, 62, 2.6, 470] };
