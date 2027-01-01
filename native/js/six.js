// The big things on the six newest rebuilt courses: what they are is in art/six.py, where the road runs through them in src/sim/tracks-six.js.
import { clamp } from '../../src/sim/track.js';
import { beatAt } from '../../src/sim/stunts.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
/** A stamp on a rod: it trembles, comes down flat, and goes back up slowly. The beam it hangs from is shared by everything in the same row. */
export function press(R, o, { mark, show, near, go }) {
  const T = R.T, p = T.point(o.s, o.lat), q = {}, k = o.r / 2.7, row = (R.beams ??= []); if (!row.some((s) => Math.abs(T.delta(s, o.s)) < 3)) { row.push(o.s); const w = T.LIM(o.s) + 1.4; R.set('si.press.1', o.s, 0, 17.6, { kx: w / 17.6, ky: 1, cell: 9999 }); }
  go.push((t, dt, fx, nr, light) => { if (!near(p.x, p.z, 230)) return; beatAt(o, t, q); const up = 1 - q.down, w = q.warn * up; mark(o, o.r, 0.5 + 0.5 * Math.max(q.warn, q.down), q.warn > 0 && up > 0.03 ? q.warn : 0, t); show('si.press.0', p.x + sin(t * 47) * 0.05 * w, p.y + up * 7.4 - 0.5 * w * up, p.z, 0, p.a, 0, k); if (w > 0) light(p.x, p.y + 4, p.z, 12, 8 * w, 2.4 * w, 0.6); if (dt && q.down === 1 && !o.hit) { o.hit = true; fx.burst(16, p.x, p.y + 0.3, p.z, { color: ['#ffd86a', '#ff9a3a', '#ffffff'], glow: 3, size: 0.28, life: 0.45, spread: 10, flat: 0.4, g: 9 }); fx.burst(10, p.x, p.y + 0.3, p.z, { color: '#c9d2dc', size: 0.9, life: 0.7, spread: 7, flat: 0.25, drag: 3, a: 0.6 }); } if (q.down < 0.5) o.hit = false; });
}
/** Put a piece somewhere off the road, standing on whatever is there. */
const put = (R, n, x, z, a, k, sink = 0.6) => { const F = R.T.flip ?? 1; x *= F; const h = R.life.y(x, z) - sink; R.plot.one(n, x, h, z, a, k, 1, 20); return { x, y: h, z }; };
/** Ground that nothing else may stand on: [x, z, how far round]. */
export const sites = (T) => { const F = T.flip ?? 1, l = { candy3: [[6, 6, 20]], witch3: [[104, 58, 20], [192, -188, 8], [190, 155, 8], [-164, 157, 8]] }[T.def.id] ?? []; if (T.def.id === 'surf3') { const s = T.def.over.light * T.length, q = T.point(s, 0), e = T.sample(T.k, s) > 0 ? 1 : -1, d = e * (T.LIM(s) + 15); return [{ x: q.x - cos(q.a) * d, z: q.z + sin(q.a) * d, R: 12 }]; } return l.map(([x, z, R]) => ({ x: x * F, z, R })); };
export const SIXES = {
  /** The road goes through the middle of a cog as high as a house, and a smaller one drives it round. */
  robot3(R, { show, near, T }) {
    const s = R.def.over.cog * T.length, p = R.at(s, 0), k = 1.0, y = p.y + 8.5, side = 27.5; R.set('si.cog.2', s, 0, -1, { turn: PI, cell: 9999 }); for (const e of [-1, 1]) R.lamp(s - 6, e * 11, 9, 28, [9, 5, 1.6], 0.1);
    R.go.push((t, dt, fx) => { if (!near(p.x, p.z, 520)) return; const w = Math.floor(t * 1.15) * 0.2417 + 0.2417 * (1 - Math.exp(-7 * ((t * 1.15) % 1))) , c = cos(p.a), q = sin(p.a); show('si.cog.0', p.x, y, p.z, 0, p.a, w, k); for (const e of [-1, 1]) show('si.cog.1', p.x - c * e * side * 0.86, y + 21.5, p.z + q * e * side * 0.86, 0, p.a, -w * 2.36 + 0.14, 0.92); if (dt && (t * 1.15) % 1 < dt * 1.4) for (const e of [-1, 1]) fx.burst(8, p.x - c * e * 17, y + 17, p.z + q * e * 17, { color: ['#ffd86a', '#ffffff'], glow: 3, size: 0.3, life: 0.5, spread: 6, g: 9 }); });
  },
  /** The cake stands in the middle of the swirl, and lollipops all round it. */
  candy3(R, { near }) {
    const c = put(R, 'si.cake.0', 6, 6, 0.4, 1.12, 1); for (let i = 0; i < 5; i++) R.lamps.push([c.x + sin(i * 1.26) * 15, c.y + 50, c.z + cos(i * 1.26) * 15, 24, 9, 5, 2, 0, 0.35]); R.lamps.push([c.x, c.y + 57, c.z, 46, 14, 9, 3, 0, 0.3]);
    R.go.push((t, dt, fx) => { if (dt && near(c.x, c.z, 300) && Math.random() < 0.5) fx.puff(c.x + (Math.random() - 0.5) * 5, c.y + 54, c.z + (Math.random() - 0.5) * 5, { color: '#ffd24a', glow: 3, size: 0.5, life: 0.8, vy: 2.4, spread: 0.6 }); });
  },
  /** The head of the mine stands astride the pit floor, its wheel turning whenever a truck comes up. */
  canyon4(R, { show, near, T }) {
    const s = R.def.over.wheel * T.length, w = T.LIM(s), p = R.at(s, 0); R.set('si.head.0', s, 0, 0, { turn: PI, kx: Math.max(1, (w + 4) / 21), cell: 9999 }); for (const e of [-1, 1]) R.lamp(s - 8, e * 8, 14, 26, [9, 5, 1.6], 0.2); R.go.push((t) => { if (near(p.x, p.z, 480)) show('si.head.1', p.x, p.y + 40.2, p.z, 0, p.a, sin(t * 0.23) * 9, 0.92); });
  },
  /** Five coils of one dragon over the road, and its head at the start with the mouth open. */
  dragon3(R, { near, T }) {
    const L = T.length, { coils, maw } = R.def.over; for (const [i, u] of coils.entries()) { const s = u * L, w = T.LIM(s); R.set('si.coil.0', s, 0, 0, { turn: PI + (i % 2 ? 0.12 : -0.12), kx: clamp((w + 2.5) / 19, 0.72, 1.1), ky: 0.95 + 0.08 * (i % 3), cell: 9999 }); for (const e of [-1, 1]) R.lamp(s - 5, e * w * 0.7, 9, 20, [2, 8, 4.4], 0.15); }
    const s = maw * L, w = T.LIM(s), p = R.at(s, 0, 4); R.set('ws.dhead.0', s, 0, 4.6, { turn: PI, k: (w + 3) / 17, cell: 9999 }); R.lamp(s, 0, 7, 30, [10, 4, 1], 0.4); R.go.push((t, dt, fx) => { if (dt && near(p.x, p.z, 220) && Math.random() < 0.35) for (const e of [-1, 1]) fx.puff(p.x - cos(p.a) * e * 6, p.y + 15, p.z + sin(p.a) * e * 6, { color: '#ffd8a0', size: 1.2, life: 1.4, vy: 3, spread: 1, grow: 1.6, a: 0.4 }); });
  },
  /** The light turns all day. The wreck is a room: see rooms.js. */
  surf3(R, { show, near, T }) {
    const s = R.def.over.light * T.length, q = T.point(s, 0), k = T.sample(T.k, s), e = k > 0 ? 1 : -1, l = e * (T.LIM(s) + 15), x = q.x - cos(q.a) * l, z = q.z + sin(q.a) * l, y = Math.min(R.life.y(x, z), q.y) - 0.4; R.plot.one('si.light.0', x, y, z, q.a + (e > 0 ? PI / 2 : -PI / 2), 1, 1, 20); R.lamps.push([x, y + 36, z, 40, 16, 13, 6, 0, 0.05]);
    R.go.push((t, dt, fx, nr, light) => { if (!near(x, z, 520)) return; for (const o of [0, PI]) show('si.light.1', x, y + 35.2, z, 0.05, t * 0.7 + o, 0, 1, 8, 0.6); const a = t * 0.7; light(x + sin(a) * 24, q.y + 8, z + cos(a) * 24, 30, 5, 4.4, 2.4); });
  },
  /** Towers at the four corners of the wall, the keep in the middle, and battlements along the outside. */
  witch3(R, { T }) {
    const K = 0.88; { const c = put(R, 'si.tower.1', 118 * K, 66 * K, -2.2, 0.8, 2); for (const [a, h] of [[0, 20], [2, 30], [4, 24]]) R.lamps.push([c.x + sin(a) * 9, c.y + h, c.z + cos(a) * 9, 26, 9, 5, 1.6, 0, 0.3]); }
    for (const [x, z] of [[218, -214], [216, 176], [-186, 178]]) put(R, 'si.tower.0', x * K, z * K, 0.8 + x, 1.15, 2);
    for (const [a, b] of [[0.105, 0.225], [0.262, 0.395], [0.43, 0.487]]) for (let s = a * T.length; s < b * T.length; s += 8) for (const o of [-1, 1]) R.set('si.tower.2', s, o * (T.LIM(s) + 1.1), -0.2, { turn: PI / 2, kx: 1.02, cell: 90 });
  },
};
