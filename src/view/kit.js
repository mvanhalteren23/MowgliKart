import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const cache = new Map();
const prim = (key, make) => { if (!cache.has(key)) { const g = make(); g.deleteAttribute('uv'); cache.set(key, g.index ? g.toNonIndexed() : g); } return cache.get(key); };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
export const MAT = {
  toy: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.0, envMapIntensity: 0.55 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.85, envMapIntensity: 1.0 }),
  matte: new THREE.MeshLambertMaterial({ vertexColors: true }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.9, 1.9, 1.9) }),
};

/** Collects coloured primitives and bakes them into one mesh per material, so a detailed model costs 1-3 draw calls. */
export class Kit {
  constructor(base = 'toy', lo = false) { this.base = base; this.parts = {}; this.lo = lo; } // lo = far-away version: same shapes, few faces
  /** Free ambient shading: darken what faces down or sits low, once, in the colours themselves. */
  shade(g, lo = 0.62) { const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = Math.max(0.01, Math.min(2.2, g.boundingBox.max.y - y0)); for (let i = 0; i < p.count; i++) { const u = Math.min(1, (p.getY(i) - y0) / h), k = lo + (1 - lo) * Math.min(1, u * 0.75 + 0.35 + n.getY(i) * 0.3); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g; }
  add(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], mat = this.base) {
    const g = geo.clone(); g.applyMatrix4(M.compose(P.set(...pos), Q.setFromEuler(E.set(...rot)), S.set(...(typeof scale === 'number' ? [scale, scale, scale] : scale))));
    const n = g.attributes.position.count, c = new Float32Array(n * 3); C.set(color); for (let i = 0; i < n; i++) C.toArray(c, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); (this.parts[mat] ??= []).push(g); return this;
  }
  box(c, w, h, d, pos, rot, mat) { return this.add(prim('box', () => new THREE.BoxGeometry(1, 1, 1)), c, pos, rot, [w, h, d], mat); }
  /** Box with softened edges: the toy look comes mostly from these. */
  soft(c, w, h, d, pos, rot, mat, r = 0.18) { if (this.lo) return this.box(c, w, h, d, pos, rot, mat);
    const k = `soft${w.toFixed(2)},${h.toFixed(2)},${d.toFixed(2)},${r}`;
    return this.add(prim(k, () => { const q = Math.min(r, w / 2.05, h / 2.05, d / 2.05), sh = new THREE.Shape(), x = w / 2 - q, y = h / 2 - q; sh.absarc(x, y, q * 0.999, 0, Math.PI / 2); sh.absarc(-x, y, q * 0.999, Math.PI / 2, Math.PI); sh.absarc(-x, -y, q * 0.999, Math.PI, Math.PI * 1.5); sh.absarc(x, -y, q * 0.999, Math.PI * 1.5, Math.PI * 2);
      const b = Math.min(q, 0.08); const g = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b * 0.9, bevelThickness: b, bevelOffset: -b * 0.9, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -d / 2 + b); return g; }), c, pos, rot, 1, mat);
  }
  ball(c, r, pos, scale = [1, 1, 1], mat, seg = 16) { if (this.lo) seg = 7; return this.add(prim('ball' + seg, () => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.65))), c, pos, [0, 0, 0], scale.map((s) => s * r), mat); }
  cyl(c, r1, r2, h, pos, rot, mat, seg = 16) { if (this.lo) { if (Math.max(r1, r2) < 0.06) return this; seg = Math.min(seg, 6); } return this.add(prim(`cyl${(r1 / Math.max(r1, r2, 1e-6)).toFixed(2)},${(r2 / Math.max(r1, r2, 1e-6)).toFixed(2)},${seg}`, () => new THREE.CylinderGeometry(r1 / Math.max(r1, r2), r2 / Math.max(r1, r2), 1, seg)), c, pos, rot, [Math.max(r1, r2), h, Math.max(r1, r2)], mat); }
  torus(c, r, t, pos, rot, arc = Math.PI * 2, mat, scale = 1) { if (this.lo) return this; return this.add(prim(`tor${this.base === 'matte'}${r},${t},${arc.toFixed(2)}`, () => this.base === 'matte' ? new THREE.TorusGeometry(r, t, 5, 11, arc) : new THREE.TorusGeometry(r, t, 8, 22, arc)), c, pos, rot, scale, mat); }
  lathe(c, pts, pos, rot, mat, seg = 20) { if (this.lo) seg = 8; return this.add(prim('lathe' + JSON.stringify(pts) + seg, () => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), seg)), c, pos, rot, 1, mat); }
  geometry() { return this.shade(mergeGeometries(Object.values(this.parts).flat())); }
  build(shadow = true) {
    const g = new THREE.Group();
    for (const [m, list] of Object.entries(this.parts)) { const mesh = new THREE.Mesh(m === 'glow' ? mergeGeometries(list) : this.shade(mergeGeometries(list), 0.7), MAT[m]); mesh.castShadow = shadow && m !== 'glow'; mesh.receiveShadow = m !== 'glow'; g.add(mesh); }
    return g;
  }
}
