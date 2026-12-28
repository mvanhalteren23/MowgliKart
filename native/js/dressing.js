// Colours for banked walls, course by course, and a striped beam to build things from.
import { Sheet, KIND } from './rooms.js';
const sin = Math.sin, cos = Math.cos;
/** Road two colours, kerb, two colours of frame, two colours of lights, road finish, frame finish. */
export const DRESS = {
  snow: { road: ['#c4e8fa', '#9fd2f0'], kerb: '#ffffff', beam: ['#e8432e', '#ffffff'], bulb: ['#7fe3ff', '#ffffff'], f: 'ice', bf: 'metal' },
  coast: { road: ['#5a6478', '#6b768a'], kerb: '#ffffff', beam: ['#2f7d5a', '#f0f2f0'], bulb: ['#ffd24a', '#ffffff'], f: 'block', bf: 'wood' },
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
  whale: { road: ['#ffd9e0', '#ffc0cc'], kerb: '#2f8fd0', beam: ['#6aa8ea', '#ffffff'], bulb: ['#8fe0ff', '#ff9ab0'], f: 'cloth', bf: 'cloth' }, bath: { road: ['#d8f6fa', '#b8ecf4'], kerb: '#ff9ac0', beam: ['#ff9ac0', '#ffffff'], bulb: ['#8fe0ff', '#ffffff'], f: 'cloth', bf: 'cloth' }, kite: { road: ['#ffe0b0', '#ffd090'], kerb: '#e4452f', beam: ['#e4452f', '#fff6e4'], bulb: ['#ffd23a', '#ff7a5a'], f: 'cloth', bf: 'cloth' }, bean: { road: ['#d8f0a0', '#c0e488'], kerb: '#c9935f', beam: ['#4fae5a', '#fff6e4'], bulb: ['#ffd23a', '#8dff7a'], f: 'cloth', bf: 'cloth' },
  shadow: { road: ['#7a5a80', '#6a4c72'], kerb: '#e4a23a', beam: ['#2a2140', '#e4a23a'], bulb: ['#ffb84a', '#ff7a3a'], f: 'cloth', bf: 'cloth' }, party: { road: ['#ffd0e4', '#ffb8d6'], kerb: '#5fc0f0', beam: ['#ff8ac4', '#ffffff'], bulb: ['#ffd23a', '#8fe0ff'], f: 'cloth', bf: 'cloth' }, clock: { road: ['#f4d090', '#e8bc70'], kerb: '#8a5a3a', beam: ['#8a5a3a', '#ffc93a'], bulb: ['#ffd23a', '#ff9a3a'], f: 'cloth', bf: 'cloth' }, treasure: { road: ['#f4dca0', '#e8c880'], kerb: '#e4452f', beam: ['#a8683a', '#fff3dc'], bulb: ['#ffd23a', '#ff7a5a'], f: 'cloth', bf: 'cloth' },
  volcano: { road: ['#5a4450', '#6a505c'], kerb: '#e8501e', beam: ['#3a2642', '#e8501e'], bulb: ['#ff8a2e', '#ffd23a'], f: 'cloth', bf: 'cloth' },
  garden: { road: ['#ffe9a8', '#ffd97a'], kerb: '#ff7ab8', beam: ['#5fbf6a', '#fff6e4'], bulb: ['#ff7ab8', '#ffd23a'], f: 'cloth', bf: 'cloth' },
  paper: { road: ['#fff2d2', '#ffdf9e'], kerb: '#e8432e', beam: ['#4a8fe0', '#ffffff'], bulb: ['#ffd23a', '#ff7ab8'], f: 'cloth', bf: 'cloth' },
};
/** A square beam from a to b, in stripes. */
export function beam(S, a, b, w, cols, f, n = 1) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, F = d.map((v) => v / l), side = Math.abs(F[1]) > 0.95 ? [1, 0, 0] : [F[2], 0, -F[0]], sl = Math.hypot(...side), R = side.map((v) => v / sl), U = [F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]];
  for (let i = 0; i < n; i++) { const q = { c: cols[i % cols.length], f, r: 0.6, sh: 0.9 }, p = [i / n, (i + 1) / n].map((t) => a.map((v, k) => v + d[k] * t)); for (const [x, y] of [[R, U], [U, R.map((v) => -v)], [R.map((v) => -v), U.map((v) => -v)], [U.map((v) => -v), R]]) { const o = []; for (const [t, s] of [[0, -1], [0, 1], [1, 1], [1, -1]]) o.push(S.v(...p[t].map((v, k) => v + x[k] * w + y[k] * w * s), x, q)); S.I.push(o[0], o[1], o[2], o[0], o[2], o[3]); } }
}
