import * as THREE from 'three';
import { Paper, blob, card, rect } from './paper.js';
import { part } from './models3d.js';
/** Folded paper hats won with stickers. Built round a head about half a metre wide, brim at y = 0. */
const W = '#fffaf0', ring = (p, n, f) => { for (let i = 0; i < n; i++) p.at([0, 0, 0], [0, (i / n) * 6.2832, 0], 1, (k) => f(k, i)); return p; };
const HAT = {
  party: () => { const p = new Paper().tube('#f2553c', 0.25, 0, 0.62, 10, [0, 0, 0], { col2: '#ffc93a' }); return ring(p, 6, (k) => k.cut([[-0.03, 0.56], [0.03, 0.56], [0.09, 0.74], [-0.02, 0.7]], '#2f8fd0', { z: 0.02, th: 0.02, border: 0 })); },
  boat: () => new Paper().cut([[-0.42, 0], [0.42, 0], [0.3, 0.2], [0.08, 0.2], [0, 0.46], [-0.08, 0.2], [-0.3, 0.2]], W, { z: 0.15, th: 0.03, border: 0.02, edge: '#2f8fd0' }).cut([[-0.42, 0], [0.42, 0], [0.3, 0.2], [0.08, 0.2], [0, 0.46], [-0.08, 0.2], [-0.3, 0.2]], '#e6eef5', { z: -0.15, th: 0.03, border: 0.02, edge: '#2f8fd0' }).tube(W, 0.27, 0.25, 0.16, 10, [0, 0, 0]),
  crown: () => ring(new Paper().tube('#ffc93a', 0.29, 0.3, 0.14, 14, [0, 0, 0], { col2: '#f3b229', cap: false }), 7, (k, i) => k.cut([[-0.13, 0.12], [0.13, 0.12], [0, 0.36]], '#ffc93a', { z: 0.29, th: 0.03, border: 0.015, edge: '#fff0b8' }).cut(blob(0.035, 0, 0, 1, 1, 8).map(([x, y]) => [x, y + 0.08]), ['#f2553c', '#2f8fd0', '#3fae7a'][i % 3], { z: 0.31, th: 0.03, border: 0 })),
  pencil: () => new Paper().tube('#f3b229', 0.17, 0.17, 0.62, 6, [0, 0.1, 0], { col2: '#ffc93a' }).tube('#f0d9b0', 0.17, 0.05, 0.22, 6, [0, 0.72, 0]).tube('#2b3350', 0.05, 0, 0.09, 6, [0, 0.94, 0]).tube('#c9d2dc', 0.18, 0.18, 0.08, 6, [0, 0.03, 0]).tube('#f08ab0', 0.18, 0.18, 0.08, 6, [0, -0.05, 0]),
  top: () => new Paper().tube('#2b3350', 0.44, 0.44, 0.04, 16, [0, 0, 0]).tube('#2b3350', 0.26, 0.3, 0.46, 12, [0, 0.04, 0], { col2: '#3a4468' }).tube('#f2553c', 0.275, 0.28, 0.09, 12, [0, 0.05, 0]),
  cup: () => { const p = new Paper().tube(W, 0.4, 0.42, 0.04, 14, [0, 0, 0]).tube(W, 0.14, 0.3, 0.3, 12, [0, 0.04, 0], { col2: '#dfeefa', cap: false }).tube('#a8683a', 0.27, 0.27, 0.02, 12, [0, 0.27, 0]).tube('#2f8fd0', 0.245, 0.265, 0.05, 12, [0, 0.2, 0], { cap: false }); for (let i = 0; i < 6; i++) { const a = -1.4 + i * 0.56; p.at([0.27 + Math.cos(a) * 0.11, 0.2 + Math.sin(a) * 0.1, 0], [0, 0, a], 1, (k) => k.box(W, 0.04, 0.08, 0.06, [0, -0.04, 0])); } return p; },
  star: () => { const s = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.2832 + 1.5708, r = i % 2 ? 0.17 : 0.4; return [Math.cos(a) * r, Math.sin(a) * r + 0.42]; }); return new Paper().cut(s, '#ffc93a', { th: 0.1, border: 0.03, lit: 0.8 }).cut(rect(0.06, 0.14, 0, -0.02), W, { th: 0.05, border: 0 }); },
};
let mat = null; const cache = new Map(), LOW = { mowgli: 0.24, luna: 0.16, trex: 0.12, bear: 0.1, horse: 0.16, matt: 0.2, bluejay: 0.02, naomi: 0.3, nick: 0.12, patrick: 0.2, chicken: 0.12 };
/** Put a hat on a driver's head group. */
export function wear(rig, hat) {
  if (!HAT[hat]) return; mat ??= card({ pure: true }); if (!cache.has(hat)) { const g = HAT[hat]().geometry(); g.userData.shared = true; cache.set(hat, g); }
  const g = part(rig.id + '.head'); g.boundingBox ?? g.computeBoundingBox(); const b = g.boundingBox, m = new THREE.Mesh(cache.get(hat), mat); m.position.set(0, b.max.y - (LOW[rig.id] ?? 0.16), -0.04); m.rotation.set(-0.08, 0, 0.1); m.castShadow = true; rig.head.add(m); for (const n of ['prop', 'tip', 'ant']) if (rig.x[n] && rig.id !== 'matt') rig.x[n][0].visible = false; rig.hat = m;
}
