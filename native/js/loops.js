// Loop-the-loops: the road round the inside, its rails and lights, the frame that holds it up, and the arrows that lead karts in.
import { Sheet, KIND } from './rooms.js';
const sin = Math.sin, cos = Math.cos;
/** Road two colours, kerb, two colours of frame, two colours of lights, road finish, frame finish. */
export const DRESS = {
  snow: { road: ['#c4e8fa', '#9fd2f0'], kerb: '#ffffff', beam: ['#e8432e', '#ffffff'], bulb: ['#7fe3ff', '#ffffff'], f: 'ice', bf: 'metal' },
  beach: { road: ['#2f9fd6', '#46bfe6'], kerb: '#ffffff', beam: ['#ffc23a', '#ff8a3a'], bulb: ['#ff7ab8', '#ffe45c'], f: 'smooth', bf: 'wood' },
  robot: { road: ['#5b6675', '#6d7a8b'], kerb: '#f5b81f', beam: ['#e8432e', '#c9321f'], bulb: ['#4cc9ff', '#ff5c5c'], f: 'metal', bf: 'metal' },
  candy: { road: ['#3d2230', '#54303f'], kerb: '#ff6fb1', beam: ['#ffffff', '#ff4f74'], bulb: ['#ffe45c', '#7dffb0'], f: 'smooth', bf: 'smooth' },
  canyon: { road: ['#b67c45', '#9a6433'], kerb: '#6d4a2c', beam: ['#8a5a34', '#6f4526'], bulb: ['#ffb43c', '#ffd98a'], f: 'wood', bf: 'wood' },
  castle: { road: ['#d8cfe8', '#c4b8dc'], kerb: '#8a62d0', beam: ['#c9b48a', '#e9dcc6'], bulb: ['#ffd23a', '#ff8468'], f: 'cloth', bf: 'cloth' },
  dino: { road: ['#97e0b2', '#74cc98'], kerb: '#ffd873', beam: ['#5fbf8a', '#48a676'], bulb: ['#ffd23a', '#ff9f5a'], f: 'cloth', bf: 'cloth' },
  circus: { road: ['#fff6e4', '#ffd6c8'], kerb: '#e8432e', beam: ['#e8432e', '#fff6e4'], bulb: ['#ffd23a', '#4cc9ff'], f: 'cloth', bf: 'cloth' },
  jungle: { road: ['#8f7a4c', '#a58d5a'], kerb: '#f5b81f', beam: ['#6d4a2c', '#86603a'], bulb: ['#7dffb0', '#ffe45c'], f: 'wood', bf: 'wood' },
  night: { road: ['#8a4a40', '#a05a4a'], kerb: '#ffcf6b', beam: ['#b3392f', '#7a2a2a'], bulb: ['#ffb43c', '#ff6a3c'], f: 'tile', bf: 'wood' },
  lava: { road: ['#4c3f46', '#5e4d54'], kerb: '#ff8a3a', beam: ['#6d5a5c', '#544448'], bulb: ['#ff7a1e', '#ffd23a'], f: 'rock', bf: 'metal' },
  moon: { road: ['#8f97ad', '#a5adc4'], kerb: '#4cc9ff', beam: ['#d9dfea', '#aeb7c8'], bulb: ['#4cc9ff', '#c58bff'], f: 'metal', bf: 'metal' },
  witch: { road: ['#5b4a6e', '#6d5a82'], kerb: '#ff8a1e', beam: ['#4a3a52', '#5e4a66'], bulb: ['#9dff5a', '#ff9d2e'], f: 'wood', bf: 'wood' },
  rocket: { road: ['#8d86d8', '#a49ce8'], kerb: '#ffd23a', beam: ['#e8432e', '#fff6e4'], bulb: ['#4cc9ff', '#ffd23a'], f: 'cloth', bf: 'cloth' },
  reef: { road: ['#ffd9a8', '#ffc98a'], kerb: '#ff7ab8', beam: ['#2fa7a0', '#fff6e4'], bulb: ['#ff7ab8', '#4cf0ff'], f: 'cloth', bf: 'cloth' },
  snowy: { road: ['#d6e8f8', '#bcd8f0'], kerb: '#e8432e', beam: ['#e8432e', '#fff6e4'], bulb: ['#4cc9ff', '#ffd23a'], f: 'cloth', bf: 'cloth' },
  garden: { road: ['#ffe9a8', '#ffd97a'], kerb: '#ff7ab8', beam: ['#5fbf6a', '#fff6e4'], bulb: ['#ff7ab8', '#ffd23a'], f: 'cloth', bf: 'cloth' },
  paper: { road: ['#fff2d2', '#ffdf9e'], kerb: '#e8432e', beam: ['#4a8fe0', '#ffffff'], bulb: ['#ffd23a', '#ff7ab8'], f: 'cloth', bf: 'cloth' },
};
/** A square beam from a to b, in stripes. */
export function beam(S, a, b, w, cols, f, n = 1) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, F = d.map((v) => v / l), side = Math.abs(F[1]) > 0.95 ? [1, 0, 0] : [F[2], 0, -F[0]], sl = Math.hypot(...side), R = side.map((v) => v / sl), U = [F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]];
  for (let i = 0; i < n; i++) { const q = { c: cols[i % cols.length], f, r: 0.6, sh: 0.9 }, p = [i / n, (i + 1) / n].map((t) => a.map((v, k) => v + d[k] * t)); for (const [x, y] of [[R, U], [U, R.map((v) => -v)], [R.map((v) => -v), U.map((v) => -v)], [U.map((v) => -v), R]]) { const o = []; for (const [t, s] of [[0, -1], [0, 1], [1, 1], [1, -1]]) o.push(S.v(...p[t].map((v, k) => v + x[k] * w + y[k] * w * s), x, q)); S.I.push(o[0], o[1], o[2], o[0], o[2], o[3]); } }
}
export function loops(T, theme) {
  const D = DRESS[theme] ?? DRESS.paper; for (const q of T.loops) {
    const C = q.round, n = 64, h = q.half, at = (u, l, y) => { const p = T.ride(q, u, l, y); return p; }, rx = (p) => [-cos(p.a), 0, sin(p.a)];
    let S = new Sheet(); // the road, its kerbs, sides and underside, one crisp piece at a time
    const strip = (i, l0, y0, l1, y1, c, f, x = {}, dir = null) => { const u0 = (i / n) * C, u1 = ((i + 1) / n) * C, id = []; for (const [u, l, y] of [[u0, l0, y0], [u0, l1, y1], [u1, l1, y1], [u1, l0, y0]]) { const p = at(u, l, y), up = [p.ux, p.uy, p.uz], r = rx(p), N = dir === null ? up : dir === 'd' ? up.map((v) => -v) : r.map((v) => v * dir); id.push(S.v(p.x, p.y, p.z, N, { c, f, sh: 1, r: f === 'ice' ? 0.15 : 0.6, ...x })); } S.I.push(id[0], id[1], id[2], id[0], id[2], id[3]); };
    for (let i = 0; i < n; i++) {
      const o = i % 2, arrow = i % 8 === 3; strip(i, -h, 0.07, h, 0.07, D.road[o], D.f); if (arrow) for (const s of [-1, 1]) { const u0 = (i / n) * C, id = []; for (const [du, l] of [[0, s * 1.9], [0.9, s * 1.9], [2.6, 0], [1.7, 0]]) { const p = at(u0 + du, l, 0.1); id.push(S.v(p.x, p.y, p.z, [p.ux, p.uy, p.uz], { c: D.bulb[0], g: 0.75, r: 0.5 })); } S.I.push(id[0], id[1], id[2], id[0], id[2], id[3]); }
      strip(i, -h, -0.42, h, -0.42, D.beam[(i >> 1) % 2], D.bf, { sh: 0.75 }, 'd'); for (const s of [-1, 1]) { const c = o ? D.kerb : D.beam[0]; strip(i, s * h, 0.07, s * h, 0.75, c, 'smooth', {}, -s); strip(i, s * (h + 0.32), -0.42, s * (h + 0.32), 0.75, c, 'smooth', {}, s); strip(i, s * h, 0.75, s * (h + 0.32), 0.75, c, 'smooth'); strip(i, s * h, -0.42, s * (h + 0.32), -0.42, c, 'smooth', {}, 'd'); }
    }
    S.send(KIND.scene, 3); S = new Sheet();
    for (let i = 1; i < 32; i++) for (const s of [-1, 1]) { const u = (i / 32) * C, a = at(u, s * (h + 0.16), 0.8), b = at(u, s * (h + 0.16), 1.12), c = D.bulb[(i + (s > 0 ? 1 : 0)) % 2]; const k = { c, g: 1, r: 0.4 }, r = rx(a), F = [a.fx, a.fy, a.fz]; for (const [x, y] of [[r, F], [F, r.map((v) => -v)], [r.map((v) => -v), F], [F.map((v) => -v), r]]) { const o = []; for (const [p, e] of [[a, -1], [a, 1], [b, 1], [b, -1]]) o.push(S.v(p.x + (x[0] + y[0] * e) * 0.15, p.y + (x[1] + y[1] * e) * 0.15, p.z + (x[2] + y[2] * e) * 0.15, x, k)); S.I.push(o[0], o[1], o[2], o[0], o[2], o[3]); } const o = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, d]) => S.v(b.x + (r[0] * e + F[0] * d) * 0.15, b.y + (r[1] * e + F[1] * d) * 0.15, b.z + (r[2] * e + F[2] * d) * 0.15, [a.ux, a.uy, a.uz], k)); S.I.push(o[0], o[1], o[2], o[0], o[2], o[3]); }
    // painted on the road before it: arrows that swing over to the way in
    for (let i = 0; i < 6; i++) { const u = -25 + i * 4.1, k = 1 - Math.exp(-0.12 * (u + 27)), l0 = q.w * (1 - k); for (const s of [-1, 1]) { const id = []; for (const [du, l] of [[0, s * 1.7], [1, s * 1.7], [2.7, 0], [1.7, 0]]) { const p = T.point(q.s + u + du, -q.w + l0 + l); id.push(S.v(p.x, p.y + 0.075, p.z, [0, 1, 0], { c: D.bulb[0], g: 0.6, r: 0.5 })); } S.I.push(id[0], id[1], id[2], id[0], id[2], id[3]); } }
    S.send(KIND.scene, 2); S = new Sheet();
    // the frame: a pair of legs each side and a beam across the top
    const c = T.point(q.s, 0), fx = sin(c.a), fz = cos(c.a), P = (l, y, f) => [c.x - cos(c.a) * l + fx * f, c.y + y, c.z + sin(c.a) * l + fz * f], W = T.LIM(q.s) - 1.6, H = 2 * q.r + 1.6, col = D.beam, bf = D.bf;
    for (const s of [-1, 1]) { for (const f of [-1, 1]) { beam(S, P(s * W, -2.5, f * 8), P(s * W, H, f * 0.7), 0.34, col, bf, 9); } for (const y of [5, 11]) { const k = (H - y) / (H + 2.5) * 7.3 + 0.7; beam(S, P(s * W, y, -k), P(s * W, y, k), 0.2, [col[0]], bf); } beam(S, P(s * W, 5, -((H - 5) / (H + 2.5) * 7.3 + 0.7)), P(s * W, 11, (H - 11) / (H + 2.5) * 7.3 + 0.7), 0.13, [col[1]], bf); }
    beam(S, P(-W, H, 0), P(W, H, 0), 0.5, col, bf, 13); for (const l of [-3, 0, 3]) beam(S, P(l, H, 0), P(l, 2 * q.r + 0.4, 0), 0.2, [col[1]], bf);
    for (const u of [0.25, 0.75]) { const p = T.ride(q, u * C, u < 0.5 ? -h - 0.3 : h + 0.3, -0.2), s = u < 0.5 ? -1 : 1; beam(S, [p.x, p.y, p.z], P(s * W, p.y - c.y, u < 0.5 ? 4 : -4), 0.2, [col[1]], bf); }
    S.send(KIND.scene, 3);
  }
}
