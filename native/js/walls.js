// The skin of a banked wall: striped slabs that curl up from the road to the barrier, arrows to chase, and a string of lights along the top.
import { Sheet, KIND } from './rooms.js';
import { DRESS } from './dressing.js';
import { WALL } from '../../src/sim/track.js';
export function walls(T, theme, solid) {
  const D = DRESS[theme] ?? DRESS.paper; for (const q of T.bowls) {
    const a = q.s0 - 14, len = q.s1 - q.s0 + 28, n = Math.round(len / 2.1), M = 9, x0 = T.hw * WALL.from, V = {}, side = q.side;
    const at = (s, u, up = 0.03, o = {}) => { s = T.wrap(s); const x = x0 + (T.LIM(s) + 0.1 - x0) * u; T.point(s, side * x, o); o.y += up; return o; };
    const nrm = (s, u) => { const p = at(s - 0.6, u, 0), r = at(s + 0.6, u, 0), v = at(s, Math.max(0, u - 0.04), 0), w = at(s, Math.min(1, u + 0.04), 0), A = [r.x - p.x, r.y - p.y, r.z - p.z], B = [w.x - v.x, w.y - v.y, w.z - v.z], c = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], l = Math.hypot(...c) || 1, k = c[1] < 0 ? -1 / l : 1 / l; return c.map((e) => e * k); };
    const S = new Sheet(), P = [], I = [], rough = D.f === 'ice' ? 0.15 : 0.62; void V;
    for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) {
      const s0 = a + (i / n) * len, s1 = a + ((i + 1) / n) * len, u0 = 0.07 + 0.93 * (j / M), u1 = 0.07 + 0.93 * ((j + 1) / M); if (Math.abs(T.sample(T.wl, (s0 + s1) / 2)) < 0.35) continue;
      const band = Math.floor((i + j * 0.5) / 3) % 2, c = j === M - 1 ? (Math.floor(i / 2) % 2 ? D.kerb : D.beam[0]) : D.road[band], id = []; for (const [s, u] of [[s0, u0], [s0, u1], [s1, u1], [s1, u0]]) { const p = at(s, u), o = nrm(s, u); id.push(S.v(p.x, p.y, p.z, o, { c, f: j === M - 1 ? 'smooth' : D.f, r: rough })); if (solid) P.push(p.x, p.y, p.z); }
      S.I.push(id[0], id[1], id[2], id[0], id[2], id[3]); if (solid) { const o = P.length / 3 - 4; I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
    }
    S.send(KIND.scene, 3); if (I.length) N.pground(new Float32Array(P), new Uint32Array(I));
    const L = new Sheet(), up = (s, u, w) => { const p = at(s, u, 0.09), o = nrm(s, u); return L.v(p.x, p.y, p.z, o, w); };
    for (let s = q.s0 - 2; s < q.s1 - 3; s += 7) for (const e of [-1, 1]) { const w = { c: D.bulb[0], g: 0.8, r: 0.5 }, id = [up(s, 0.62 + e * 0.13, w), up(s + 1, 0.62 + e * 0.13, w), up(s + 2.9, 0.62, w), up(s + 1.9, 0.62, w)]; L.I.push(id[0], id[1], id[2], id[0], id[2], id[3]); }
    for (let s = q.s0 - 6, i = 0; s < q.s1 + 6; s += 2.6, i++) { const p = at(s, 0.965, 0.2); L.box(p.x, p.y, p.z, p.a, 0.16, 0.16, 0.16, { c: D.bulb[i % 2], g: 1, r: 0.4 }); }
    L.send(KIND.scene, 2);
  }
}
