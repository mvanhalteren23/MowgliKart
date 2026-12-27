// Gives the physical world its shapes, and hands the course surfaces over to it.
import { part } from './models3d.js';
import { wrapAngle } from '../../src/sim/track.js';
const D = { // [shape, half size, mass, grip, bounce, breaks at, into, how many]; shape 0 box 1 drum 2 ball
  plank: [0, [0.43, 0.03, 0.09], 2, 0.6, 0.15], lump: [2, [0.17, 0, 0], 1, 0.9, 0.05], shard: [0, [0.13, 0.13, 0.03], 0.6, 0.6, 0.2], slice: [0, [0.22, 0.12, 0.05], 0.8, 0.7, 0.1], chunk: [1, [0.18, 0.18, 0], 4, 0.8, 0.15],
  scrap: [0, [0.22, 0.02, 0.16], 0.3, 0.8, 0.05], carton: [0, [0.5, 0.5, 0.5], 6, 0.6, 0.1, 8, 'scrap', 9], wad: [2, [0.42, 0, 0], 1.5, 0.8, 0.35], cup: [1, [0.33, 0.42, 0], 1.5, 0.6, 0.15],
  crate: [0, [0.5, 0.5, 0.5], 16, 0.6, 0.1, 9, 'plank', 7], drum: [1, [0.41, 0.55, 0], 24, 0.5, 0.25], tnt: [1, [0.41, 0.55, 0], 14, 0.5, 0.2, 7, 'plank', 4], cone: [1, [0.27, 0.42, 0], 2, 0.8, 0.3], tyre: [1, [0.5, 0.16, 0], 9, 0.9, 0.65], snow1: [2, [0.6, 0, 0], 14, 0.9, 0, 11, 'lump', 8], snow2: [2, [0.45, 0, 0], 9, 0.9, 0, 9, 'lump', 6], snow3: [2, [0.3, 0, 0], 5, 0.8, 0.1],
  ball: [2, [0.5, 0, 0], 2, 0.5, 0.75], pot: [1, [0.36, 0.45, 0], 8, 0.6, 0.05, 6, 'shard', 9], melon: [2, [0.35, 0, 0], 4, 0.7, 0.1, 8, 'slice', 6], blockA: [0, [0.45, 0.45, 0.45], 7, 0.6, 0.2], blockM: [0, [0.45, 0.45, 0.45], 7, 0.6, 0.2], blockK: [0, [0.45, 0.45, 0.45], 7, 0.6, 0.2], lantern: [2, [0.36, 0, 0], 2, 0.5, 0.4], pin: [1, [0.17, 0.55, 0], 3, 0.5, 0.25], fence: [0, [1.25, 0.55, 0.09], 30, 0.7, 0.05, 16, 'plank', 8],
  log: [1, [0.42, 2.5, 0], 180, 0.9, 0.02, 19, 'chunk', 14], snowball: [2, [1.45, 0, 0], 400, 0.9, 0.15, 0], rock: [2, [1.35, 0, 0], 500, 0.8, 0.2, 0], barrel: [1, [1.2, 1.1, 0], 120, 0.7, 0.25, 0], marble: [2, [1.1, 0, 0], 200, 0.4, 0.5, 0], beachball: [2, [1.6, 0, 0], 14, 0.5, 0.8, 0],
};
const id = {}, names = [], F = (...a) => new Float32Array(a);
export function makeKinds(extra) { // `extra` = meshes built by the scene for the big rolling things
  for (const [n, [s, h, m, fr, bo, br = 0, into, many = 0]] of Object.entries(D)) { const bit = ['plank', 'lump', 'shard', 'slice', 'chunk', 'scrap'].includes(n), e = extra[n], g = e?.gid ?? part('props.' + n).gid; id[n] = N.pkind(F(s, ...h, m, fr, bo, g, e?.look ?? 9, 1, 1, 1, e?.glow ?? 0, br, into ? id[into] : -1, bit ? -1 : many, 0, 0, 0)); names[id[n]] = n; }
}
const yaw = (a) => F(0, Math.sin(a / 2), 0, Math.cos(a / 2)); const lie = { barrel: 1 };
export const px = {
  names, id,
  add(n, x, y, z, a = 0, v = null) { const q = lie[n] ? F(...mul([0, Math.sin(a / 2), 0, Math.cos(a / 2)], [0, 0, Math.SQRT1_2, Math.SQRT1_2])) : yaw(a); return N.padd(id[n], x, y, z, q, v && F(...v), v && F(v[2] * 0.6, 0, -v[0] * 0.6), v ? 0 : 1, 1); },
  /** A trunk standing on the verge, hinged at its foot, that falls across the road. */
  log(x, y, z, a, side) { const i = N.padd(id.log, x, y + 2.6, z, yaw(a), F(side * Math.cos(a) * 2.2, 0, -side * Math.sin(a) * 2.2), null, 0, 1); N.phinge(i, x, y + 0.15, z, Math.sin(a), 0, Math.cos(a), -1.75, 1.75, 0); return i; },
  remove: (i) => N.pdrop(i), where: (i, q) => N.pwhere(i, q), blast: (x, y, z, r, p) => N.pblast(x, y, z, r, p), height: (x, y, z, n) => N.pheight(x, y, z, n), tumble: (k, a) => N.ptumble(k, F(...a)), step: (dt, i, n, o, e) => N.pstep(dt, i, n, o, e),
};
function mul(a, b) { const [x, y, z, w] = a, [X, Y, Z, W] = b; return [w * X + x * W + y * Z - z * Y, w * Y - x * Z + y * W + z * X, w * Z + x * Y - y * X + z * W, w * W - x * X - y * Y - z * Z]; }
/** Invisible rails above the barriers, so nothing tumbles off the course except where the land is open. */
export function rails(T, zones) {
  const P3 = [], I = []; for (const P of [T, ...T.branches]) for (const s of [-1, 1]) { let run = -1; const last = P.closed ? P.n : P.n - 1; for (let i = 0; i <= last; i += 2) {
    const j = P.I(i), st = j * P.ds, open = P === T ? T.near[j].length || T.near[P.I(i + 2)].length || zones.some((z) => z.side === s && T.delta(z.s, st) > -4 && T.delta(z.s, st) < z.e - z.s + 2) : P.mi[j] >= 0 || P.mi[P.I(i + 2)] >= 0; if (open) { run = -1; continue; }
    const p = P.point(st, s * (P.LIM(st) + 0.1)), o = P3.length / 3; P3.push(p.x, p.y - 1, p.z, p.x, p.y + 7, p.z); if (run >= 0) I.push(run, run + 1, o, run + 1, o + 1, o, run, o, run + 1, run + 1, o, o + 1); run = o; } }
  N.pground(F(...[]).length ? null : new Float32Array(P3), new Uint32Array(I), 1);
}
export { wrapAngle };
