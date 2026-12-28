// The storybook's own characters in the way: an otter at the wheel of a tug, and an elephant pushing a trolley. Pieces from art/paper.py, hung together here.
import * as THREE from 'three';
import { part } from './models3d.js';
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), L = new THREE.Matrix4(), M = new THREE.Matrix4(), ONE = [1, 1, 1], cl = (v, a, b) => Math.max(a, Math.min(b, v)), sin = Math.sin, abs = Math.abs;
const mat = (o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => o.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), typeof s === 'number' ? S.setScalar(s) : S.set(...s));
/** Hang a piece on `base`; keep = where to remember its place for whatever hangs on it. side -1 mirrors it. */
export class Cast {
  constructor(put, all) { this.put = put; this.all = all; this.B = new THREE.Matrix4(); this.H = new THREE.Matrix4(); this.C = new THREE.Matrix4(); }
  hang(n, base, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, keep = null, side = 1) { mat(L, x, y, z, rx, ry, rz, side < 0 ? [-s, s, s] : s); M.multiplyMatrices(base, L); if (keep) keep.copy(M); if (n) this.put(part(n).gid, this.all + (side < 0 ? 3 : 1), M.elements, ONE, 1, 9); }
  /** How each of them feels: leaning into turns, tipping as it brakes, looking at whoever comes near. */
  mood(h, dt) { const u = (h.mood ??= { tip: 0, nose: 0, look: 0, mad: 0 }), z = Math.min(1, (dt || 0.016) * 6), to = (k, v) => (u[k] += (v - u[k]) * z); to('tip', cl(h.turn * h.v * 0.03, -0.3, 0.3)); to('nose', cl(-h.push * 0.03, -0.2, 0.2)); to('look', h.near < 55 ? cl(h.look, -1.1, 1.1) : sin(h.dist * 0.2) * 0.4); to('mad', cl((26 - h.near) / 14, 0, 1)); return u; }
  tug(h, p, y, i, t, dt, k) {
    const u = this.mood(h, dt), B = mat(this.B, p.x, y, p.z, sin(t * 2.2 + i) * 0.07 + u.nose, p.a + h.yaw, sin(t * 1.7 + i) * 0.09 - u.tip, k); this.hang('pp.tug.0', B, 0, 0, 0); const wheel = -u.tip * 9 + sin(t * 1.3 + i) * 0.5, C = this.C; this.hang('pp.cap.0', B, 0, 1.12, 1.15, 0, 0, u.tip * 0.5, 1.12, C);
    this.hang('pp.cap.1', C, 0, 1.12, 0.05, sin(t * 2.1 + i) * 0.05 - u.mad * 0.15, u.look, sin(t * 1.4) * 0.05); this.hang('pp.cap.3', C, 0, 0.62, 0.72, -0.25, 0, wheel); const wave = u.mad > 0.3 ? sin(t * 14) * 0.35 : 0; this.hang('pp.cap.2', C, -0.42, 0.92, 0.1, sin(wheel) * 0.25, 0, 0); this.hang('pp.cap.2', C, 0.42, 0.92, 0.1, u.mad > 0.3 ? -1.7 : -sin(wheel) * 0.25, 0, u.mad > 0.3 ? 0.6 + wave : 0, 1, null, -1);
    this.hang('pp.frog.0', B, 0, 1.36 + abs(sin(t * 3 + i)) * 0.3, -2.0, 0, Math.PI + sin(t * 0.7) * 0.6, 0, 0.55);
  }
  /** Simple toys: one piece on wheels or water, leaning into its turns. */
  toy(n, h, p, y, i, t, dt, k, { bob = 0.06, s = 1 } = {}) { const u = this.mood(h, dt); mat(this.B, p.x, y + abs(sin(t * 3 + i)) * bob, p.z, u.nose + sin(t * 2.2 + i) * bob, p.a + h.yaw, sin(t * 1.7 + i) * bob - u.tip, k * s); this.put(part(n).gid, this.all + 1, this.B.elements, ONE, 1, 9); }
  duck(h, p, y, i, t, dt, k, fx) { this.toy('pp.duck.0', h, p, y - 0.1, i, t, dt, k, { bob: 0.09, s: 1.05 }); if (dt && Math.random() < dt * 4 * h.v) fx.puff(p.x, y + 0.2, p.z, { color: '#ffffff', size: 0.5, life: 0.8, vy: 0.5, spread: 1.3, grow: 1.5, a: 0.6 }); }
  wolf(h, p, y, i, t, dt, k) { this.toy('pp.wolf.0', h, p, y, i, t, dt, k, { bob: 0.03 }); }
  mouse(h, p, y, i, t, dt, k) { this.toy('pp.mouse.0', h, p, y, i, t, dt, k, { bob: 0.05, s: 1.05 }); }
  lizard(h, p, y, i, t, dt, k) { this.toy(`pp.liz.${i % 2}`, h, p, y, i, t, dt, k, { bob: 0.12, s: 0.95 }); }
  /** Hangs from a beam 14 metres over the road and swings across it. */
  pend(h, p, y) { const c = Math.asin(cl(h.lat / 12.2, -0.9, 0.9)), T = p.a; const x = p.x + Math.cos(T) * h.lat, z = p.z - sin(T) * h.lat; mat(this.B, x, y + 14.2, z, 0, T + Math.PI, c, 1); this.put(part('pp.pendu.0').gid, this.all + 1, this.B.elements, ONE, 1, 9); }
  jumbo(h, p, y, i, t, dt, k) {
    const u = this.mood(h, dt), s = 0.86 * k, w = h.dist * 1.55, st = Math.min(1, h.v / 3), a = p.a + h.yaw, B = mat(this.B, p.x - sin(a) * 1.25 * s, y + abs(sin(w)) * 0.07 * st, p.z - Math.cos(a) * 1.25 * s, u.nose * 0.35, a, sin(w) * 0.05 * st - u.tip * 0.4, s); this.hang('pp.jumbo.0', B, 0, 0, 0);
    [[0.52, 0.62, 0], [-0.52, 0.62, Math.PI], [0.52, -0.72, Math.PI * 0.9], [-0.52, -0.72, -0.1]].forEach(([x, z, f]) => this.hang('pp.jumbo.2', B, x, 1.12 + Math.max(0, sin(w + f + 1.4)) * 0.12 * st, z, sin(w + f) * 0.5 * st)); this.hang('pp.jumbo.1', B, 0, 2.35, 1.25, sin(w * 2) * 0.05 * st - u.mad * 0.2, u.look * 0.8, 0, 1, this.H);
    const flap = 0.25 + sin(t * 1.9 + i) * 0.2 + u.mad * (0.5 + sin(t * 11) * 0.35); for (const e of [1, -1]) this.hang('pp.jumbo.3', this.H, e * 0.56, 0.5, -0.1, 0, e * flap, 0, 1, null, e); this.hang('pp.jumbo.4', this.H, 0, 0.1, 0.72, -u.mad * 1.5 + sin(t * 1.6 + i) * 0.14, sin(t * 1.1 + i) * 0.2, 0); this.hang('pp.jumbo.5', B, 0, 2.1, -1.68, 0.3, 0, sin(t * 3 + i) * 0.5);
    const T = this.C; this.hang('pp.trolley.0', B, 0, 0.02 + abs(sin(w * 3)) * 0.02 * st, 2.95, 0, 0, sin(w * 1.7) * 0.02, 1, T); for (const e of [-1, 1]) for (const z of [-0.6, 1.0]) this.hang('pp.trolley.1', T, e * 0.95, 0.42, z, h.dist / 0.42 / 0.86);
  }
}
