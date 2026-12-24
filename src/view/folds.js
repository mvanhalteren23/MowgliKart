import * as THREE from 'three';
import { Paper, blob, card } from './paper.js';
/** What a kart folds into: a paper boat and a paper plane in its own colour. Both halves are hinged, so they open out like a page. */
const H = Math.PI / 2, W = '#fffaf0', cache = new Map(); let mat = null;
const geo = (key, make) => { if (!cache.has(key)) { const g = make().geometry(); g.userData.shared = true; cache.set(key, g); } return cache.get(key); };
const dark = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
function halves(g) { const o = new THREE.Group(), h = [1, -1].map((s) => { const q = new THREE.Group(), m = new THREE.Mesh(g(s), mat); m.castShadow = true; m.receiveShadow = true; q.add(m); o.add(q); return q; }); return { o, h }; }
export function folds(color, trim) {
  mat ??= card({ pure: true }); const pale = '#' + new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.45).getHexString();
  const boat = halves((s) => geo(`b${s}${color}${trim}`, () => { const p = new Paper(), bow = [0, 1.15, 2.75], stern = [0, 1.1, -2.35], kf = [0, -0.12, 1.25], kb = [0, -0.12, -1.2], rim = [s * 1.45, 0.92, -0.05], up = (a, d) => [a[0], a[1] + d, a[2]];
    p.tri(bow, kf, rim, color).tri(kf, kb, rim, color, 0, 0.9).tri(kb, stern, rim, color, 0, 0.8); p.tri(bow, rim, [s * 0.55, 0.28, 0.4], pale, 0, 0.9).tri(stern, rim, [s * 0.55, 0.28, -0.6], pale, 0, 0.8).tri(rim, [s * 0.55, 0.28, 0.4], [s * 0.55, 0.28, -0.6], pale).face([[0, 0.24, 1.6], [s * 0.55, 0.28, 0.4], [s * 0.55, 0.28, -0.6], [0, 0.24, -1.6]], pale, 0, 0.75);
    for (const [a, b] of [[bow, rim], [rim, stern]]) p.face([a, b, up(b, 0.11), up(a, 0.11)], W); p.face([[s * 0.55, 0.72, 1.5], [s * 0.98, 0.7, 0.9], [s * 0.86, 0.44, 0.9], [s * 0.5, 0.44, 1.42]].map(([x, y, z]) => [x * 1.09, y, z]), trim, 0.3); p.face([[0, 0.3, -1.25], [s * 0.62, 0.8, -1.2], [0, 1.5, -1.5]], pale).face([[0, 0.3, -1.4], [s * 0.62, 0.8, -1.3], [0, 1.5, -1.58]], color, 0, 0.9); return p; }));
  const plane = halves((s) => geo(`p${s}${color}${trim}`, () => { const p = new Paper(), nose = [0, 0.42, 3.3], tail = [0, 0.5, -2.1], tip = [s * 2.75, 0.86, -2.1], in1 = [s * 0.55, 0.56, -2.1], keel = [0, -0.42, -1.9], out = [s * 2.95, 1.45, -2.2], mid = [s * 1.72, 0.76, 0.1];
    p.tri(nose, in1, tail, pale).tri(nose, tip, in1, color).tri(mid, tip, out, trim, 0.25); p.tri(nose, [s * 1.5, 0.71, -2.11], [s * 1.95, 0.76, -2.11], W); p.tri([nose[0], nose[1] - 0.02, nose[2]], [s * 0.05, 0.46, -2.1], keel, color, 0, 0.78); p.face([in1, tip, [tip[0], tip[1] - 0.09, tip[2]], [in1[0], in1[1] - 0.09, in1[2]]], W).face([nose, mid, [mid[0], mid[1] - 0.08, mid[2]], [nose[0], nose[1] - 0.08, nose[2]]], W).face([mid, tip, [tip[0], tip[1] - 0.08, tip[2]], [mid[0], mid[1] - 0.08, mid[2]]], W); return p; }));
  const root = new THREE.Group(); root.add(boat.o, plane.o); boat.o.visible = plane.o.visible = false;
  /** u = 0 (flat sheet) .. 1 (finished). */
  return { root, pose(form, u, t, speed) { boat.o.visible = form === 'boat'; plane.o.visible = form === 'plane'; if (form === 'kart') return; const e = 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, l = form === 'boat' ? boat : plane; l.o.scale.set(1, Math.max(0.05, e), 0.6 + 0.4 * e); l.h.forEach((q, i) => { q.rotation.z = (i ? -1 : 1) * (form === 'boat' ? -(1 - e) * 1.2 : (1 - e) * 1.35 + (u >= 1 ? Math.sin(t * 9) * 0.035 * speed : 0)); }); } };
}
