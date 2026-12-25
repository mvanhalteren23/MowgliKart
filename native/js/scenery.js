// Puts the Blender scenery where the course says each tree, hut, rock and barrier stands.
import { part } from './models3d.js';
const SCENE = 20, FOLIAGE = 21, RIDGE = 7, BIG = { // how wide each planted thing is to bump into, and how it sways
  snow: [[0.5, 1], [1, 0], [4.2, 0]], beach: [[0.42, 1], [0.4, 0], [3.7, 1]], jungle: [[0.7, 1], [0.8, 1], [4.9, 1]], robot: [[1.15, 0], [1.3, 0], [0.9, 0], [1.5, 0], [4.4, 0], [3.2, 0]], night: [[0.45, 1], [0.8, 1], [3.8, 0]],
  lava: [[2, 0], [0.5, 0], [5.6, 0]], candy: [[0.3, 1], [2, 0], [0.5, 0], [3, 0]], moon: [[1.2, 0], [1.3, 0], [4.4, 0], [1.1, 0]], witch: [[1, 1], [1.2, 0], [1.3, 0], [0.9, 0]], canyon: [[0.6, 0], [1.3, 0], [4.8, 0], [5.6, 0]] },
  COUNT = { snow: [3, 1, 1], beach: [3, 1, 1], jungle: [3, 2, 1], robot: [1, 1, 3, 1, 1, 1], night: [2, 1, 1], lava: [3, 2, 1], candy: [3, 2, 1, 1], moon: [3, 2, 1, 1], witch: [2, 2, 2, 2], canyon: [3, 3, 1, 1] }, LITTLE = { snow: { a: 3, b: 1, c: 1 }, beach: { a: 3, b: 1, c: 1, d: 1, e: 2 }, jungle: { a: 3, b: 1, c: 1, d: 1, e: 2, f: 1 }, robot: { a: 3 }, night: { a: 3, b: 1, c: 1, d: 1 }, lava: { a: 3, b: 1, c: 1 }, candy: { a: 3, b: 3, c: 1, d: 1 }, moon: { a: 3, b: 1, c: 1 }, witch: { a: 3, b: 1, c: 1, d: 1 }, canyon: { a: 3, b: 1, c: 1, d: 1, e: 1 } }, GREEN = { beach: 'be', jungle: 'abcdef', night: 'cd', snow: '', robot: '', lava: '', candy: 'd', moon: '', witch: 'bc', canyon: '' };
/** Things that shine, and the light they throw on the road: height, reach, colour. */
const SHINE = { 'lava.2': [6, 24, [9, 2.6, 0.5]], 'lava.b': [0.4, 6, [5, 1.2, 0.15]], 'moon.1': [2, 10, [1.4, 3.8, 6]], 'moon.2': [2, 12, [1.6, 4, 5]], 'moon.c': [1.7, 7, [0.8, 3.2, 4.4]], 'witch.1': [1.8, 11, [0.7, 4.6, 3]], 'witch.2': [1.2, 9, [6, 2.7, 0.5]], 'witch.0': [2.2, 7, [3.6, 1.8, 0.3]], 'witch.d': [0.4, 4, [0.8, 2.6, 2]], 'candy.3': [2, 9, [3, 2.4, 1.4]], 'canyon.3': [2.2, 13, [6, 3.6, 1.2]] };
const paired = new Set();
/** The near model, told which lighter one to use from far away. */
export const model = (n) => { const g = part(n).gid; if (!paired.has(n) && !n.endsWith('~')) { paired.add(n); N.lod(g, part(n + '~').gid); } return g; };
export class Plot {
  constructor(theme, trees, center) { this.t = theme; this.trees = trees; this.c = center; this.b = new Map(); this.shine = []; }
  glows(n, x, y, z, s) { const q = SHINE[n]; if (q) this.shine.push([x, y + q[0] * s, z, q[1] * Math.sqrt(s), ...q[2]]); }
  /** Collect pieces into map squares so whole groups can be skipped or drawn simply. */
  add(name, kind, m, o, col, cell = 42, flags = 1, spare = 0) { const k = `${name},${Math.floor(m[o + 3] / cell)},${Math.floor(m[o + 11] / cell)}`; let q = this.b.get(k); if (!q) this.b.set(k, (q = { name, kind, flags, spare, m: [], c: [] })); for (let i = 0; i < 12; i++) q.m.push(m[o + i]); if (col) q.c.push(col[0], col[1], col[2], 255); }
  plants(i, m) { const n = COUNT[this.t][i], [r, sway] = BIG[this.t][i]; for (let o = 0; o < m.length; o += 12) { const x = m[o + 3], z = m[o + 11], v = Math.abs(Math.floor(x * 7.3 + z * 3.1)) % n; this.add(`${this.t}.${i}.${v}`, sway ? FOLIAGE : SCENE, m, o, null, 42, sway ? 3 : 1); this.glows(`${this.t}.${i}`, x, m[o + 7], z, Math.hypot(m[o], m[o + 4], m[o + 8])); this.trees.push([x, z, r * Math.hypot(m[o], m[o + 4], m[o + 8])]); } }
  walls(m, c) { for (let o = 0, i = 0; o < m.length; o += 12, i += 4) this.add(`wall.${this.t}.0`, SCENE, m, o, [c[i], c[i + 1], c[i + 2]], 42, this.t === 'jungle' ? 3 : 1); }
  crowd(seats, c) { seats.forEach(([x, y, z, a], i) => { const k = 1 + ((i * 13) % 7) * 0.03, q = Math.sin(a) * k, w = Math.cos(a) * k; this.add(`fan.${(i * 7 + (i >> 3)) % 4}`, SCENE, [w, 0, q, x, 0, k, 0, y + 0.06, -q, 0, w, z], 0, [c[i * 4], c[i * 4 + 1], c[i * 4 + 2]], 42, 1, 2); }); }
  balloon(m, i) { this.add(`air.${i}`, SCENE, m, 0, null, 9999, 1, 3); }
  one(name, x, y, z, a, s = 1, flags = 1, kind = SCENE, sx = s) { const c = Math.cos(a), q = Math.sin(a); this.add(name, kind, [c * sx, 0, q * s, x, 0, s, 0, y, -q * sx, 0, c * s, z], 0, null, 42, flags); }
  /** Rails, tunnels and warning posts wherever a train crosses the road. */
  tracks(T) {
    for (const q of T.trains) { const c = T.point(q.s, 0), rx = -Math.cos(c.a), rz = Math.sin(c.a), yaw = Math.atan2(rx, rz), L = T.limit, put = (n, l, y, a, s = 1, sz = s) => { const C = Math.cos(a), S = Math.sin(a); this.add(n, SCENE, [C * s, 0, S * sz, c.x + rx * l, 0, s, 0, c.y + y, -S * s, 0, C * sz, c.z + rz * l], 0, null, 60); };
      for (const s of [-1, 1]) { for (let l = L + 4; l < q.reach + 8; l += 8) put('ft.rails.0', s * l, 0, yaw); put('ft.portal.0', s * (q.reach + 0.6), 0, yaw + (s > 0 ? Math.PI : 0)); } put('ft.deck.0', 0, 0.045, yaw, 1, (L * 2) / 8);
      for (const b of [1, -1]) for (const s of [-1, 1]) { const p = T.point(q.s - b * 5.5, s * (L - 0.9)); this.one('ft.crossing.0', p.x, p.y, p.z, p.a + (b > 0 ? Math.PI : 0)); } }
    for (const j of T.jets) for (const v of j.vents) { const p = T.point(j.s, v.lat); this.one('ft.vent.0', p.x, p.y, p.z, v.lat); }
    for (const d of T.doors) { const p = T.point(d.s + d.to, 0); this.one('ft.gate.1', p.x, p.y + 5.4, p.z, p.a, 0.8); }
  }
  finish(h, th) {
    const t = this.t, tm = []; if (h.mark) { const [x, y, z, r, a] = h.mark; this.one(`mark.${t}.0`, x, y, z, a, r / 40); this.trees.push([x, z, r * 0.8]); }
    for (const [k, x, y, z, a, s, r, gx, gz] of h.extra ?? []) { const n = LITTLE[t][k], c = Math.cos(a) * s, q = Math.sin(a) * s, lie = k === 'a' || k === 'c' || k === 'd' ? 0.8 : 0.3, ux = -gx * lie, uz = -gz * lie; /* lean with the slope */ tm[0] = c; tm[1] = ux * s; tm[2] = q; tm[3] = x; tm[4] = -(ux * c - uz * q); tm[5] = s; tm[6] = -(ux * q + uz * c); tm[7] = y; tm[8] = -q; tm[9] = uz * s; tm[10] = c; tm[11] = z; const leafy = GREEN[t].includes(k); this.add(`${t}.${k}.${r % n}`, leafy ? FOLIAGE : SCENE, tm, 0, null, 34, leafy ? 3 : 1); this.glows(`${t}.${k}`, x, y, z, s); if (k === 'a' && s > 0.65) this.trees.push([x, z, s * 0.95]); }
    if (!th.indoor && RIDGES[t]) { let q = 5; const rnd = () => ((q = (q * 16807) % 2147483647), q / 2147483647), [n, cnt, H, W, D] = RIDGES[t]; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + rnd() * 0.16; if (t === 'beach' && Math.sin(a) < 0.3) continue; const d = D + rnd() * 90, hh = H * (0.6 + rnd() * 0.75), w = hh * W * (0.85 + rnd() * 0.4), b = rnd() * 6.28, c = Math.cos(b), s = Math.sin(b); this.add(`ridge.${t}.${i % cnt}`, RIDGE, [c * w, 0, s * w, h.center[0] + Math.cos(a) * d, 0, hh, 0, t === 'beach' ? -1 : -14, -s * w, 0, c * w, h.center[1] + Math.sin(a) * d], 0, null, 9999, 0); } }
    if (h.arch) { const { p: [x, y, z, a], w, st } = h.arch, rx = -Math.cos(a), rz = Math.sin(a); for (const s of [-1, 1]) this.one('tower.0', x + rx * w * s, y, z + rz * w * s, a); this.one('beam.0', x, y, z, a, 1, 1, SCENE, w * 2); for (const [sx, , sz, sa, s] of st) this.one('seats.0', sx, y - 0.02, sz, sa + (s > 0 ? Math.PI : 0)); }
    let n = 0; for (const q of this.b.values()) { N.fixed(model(q.name), new Float32Array(q.m), q.c.length ? new Uint8Array(q.c) : null, q.kind, 0, 0, q.spare, 1, 1, 1, q.flags); n += q.m.length / 12; } N.log(`scenery ${n} pieces in ${this.b.size} groups`); this.b.clear();
  }
}
const RIDGES = { snow: [19, 3, 150, 1.15, 430], night: [19, 3, 135, 1.05, 430], jungle: [17, 3, 105, 1.2, 420], beach: [20, 2, 62, 2.6, 470], lava: [16, 3, 165, 1.05, 440], candy: [15, 3, 100, 1.5, 430], moon: [18, 3, 74, 1.9, 420], witch: [20, 3, 150, 0.85, 430], canyon: [15, 3, 112, 1.35, 430] };
