// The five giants: the creatures that throw you back on the road, and the bosses.
import * as THREE from 'three';
import { mesh } from './models3d.js';
const G = (...m) => { const g = new THREE.Group(); g.add(...m); return g; }, H = Math.PI / 2, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const KIND = {
  yeti: { s: 4, sh: [0.44, 1.12, 0], hd: [0, 1.32, 0.08] }, gorilla: { s: 4, sh: [0.56, 1.06, 0.04], hd: [0, 1.24, 0.14] }, octo: { s: 4.6 }, dragon: { s: 3.6 }, crane: { s: 4 },
};
export class Giant {
  constructor(kind) {
    this.kind = kind; const K = (this.k = KIND[kind]), P = (n) => mesh(`${kind}.${n}`); this.root = new THREE.Group(); this.in = new THREE.Group(); this.in.scale.setScalar(K.s); this.root.add(this.in); this.w = 0; this.hurt = 0;
    if (kind === 'yeti' || kind === 'gorilla') { this.head = G(P('head'), (this.jaw = P('jaw'))); this.head.position.set(...K.hd); this.arms = [1, -1].map((q) => { const a = G(P('arm')); a.position.set(q * K.sh[0], K.sh[1], K.sh[2]); return a; }); this.body = G(P('body'), this.head, ...this.arms); this.in.add(this.body); }
    else if (kind === 'octo') { this.head = G(P('head')); this.in.add(this.head); this.legs = Array.from({ length: 6 }, (_, i) => { const l = []; let par = this.in; for (let j = 0; j < 4; j++) { const g = G(P(j === 3 ? 'tip' : 'seg')); g.scale.setScalar(j ? 0.84 : 0.72); if (j) g.position.y = 0.97; par.add(g); par = g; l.push(g); } const a = (i / 6) * 6.283 + 0.52; l[0].position.set(Math.sin(a) * 0.62, -0.1, Math.cos(a) * 0.62); l[0].rotation.order = 'YXZ'; l.a = a; return l; }); }
    else if (kind === 'dragon') { this.head = G(P('head'), (this.jaw = P('jaw'))); this.seg = Array.from({ length: 11 }, (_, i) => { const g = G(P('body')); if (i === 2 || i === 7) for (const q of [1, -1]) { const c = P('leg'); c.position.set(q * 0.22, -0.1, 0); c.rotation.z = q * 0.3; g.add(c); } g.scale.setScalar(1.05 - i * 0.05); return g; }); this.tail = G(P('tail')); this.in.add(this.head, ...this.seg, this.tail); }
    else { this.trolley = P('trolley'); this.mag = G(P('magnet')); this.links = Array.from({ length: 12 }, () => P('chain')); this.in.add(this.trolley, this.mag, ...this.links); }
  }
  /** mode: walk, grab (u 0..1 lifting), throw (u 0..1), roar, idle. y is the ground beneath; hold = where a carried kart hangs, in world space. */
  place(x, y, z, a, mode, u, t, dt, hold = null, size = 1) {
    const k = this.kind, r = this.root, S = (f, p = 0) => Math.sin(t * f + p); r.position.set(x, y, z); r.rotation.set(0, a, 0); r.scale.setScalar(size); this.hurt = Math.max(0, this.hurt - dt * 1.6); const sh = this.hurt > 0 ? Math.sin(t * 45) * 0.12 * this.hurt : 0; this.in.rotation.z = sh; const roar = mode === 'roar' ? 1 : mode === 'throw' ? 0.6 : 0;
    if (this.arms) {
      const gor = k === 'gorilla', w = mode === 'walk' ? 1 : 0; this.w = damp(this.w, w, 6, dt); const st = S(5.2); this.body.position.y = Math.abs(S(5.2)) * 0.09 * this.w; this.body.rotation.set((gor ? 0.32 : 0.1) * this.w + (mode === 'grab' ? 0.35 * (1 - u) : mode === 'throw' ? -0.25 + u * 0.75 : roar * -0.12), st * 0.09 * this.w, st * 0.07 * this.w); this.head.rotation.set(-this.body.rotation.x * 0.7 - roar * 0.22, S(0.9) * 0.15, 0);
      this.arms.forEach((m, i) => { const q = i ? -1 : 1; let rx = st * q * 0.75 * this.w, rz = q * 0.16; if (mode === 'grab') { rx = -0.7 - u * 2.1; rz = q * (0.34 - u * 0.12); } else if (mode === 'throw') { const e = Math.min(1, u * 2.2); rx = -2.95 + e * 2.1; rz = q * 0.2; } else if (roar) { if (gor) { rx = -1.05 + S(17, i * 3.1) * 0.35; rz = -q * 0.62; } else { rx = -2.5 + S(9) * 0.15; rz = q * 0.55; } } m.rotation.x = damp(m.rotation.x, rx, 13, dt); m.rotation.z = damp(m.rotation.z, rz, 13, dt); });
    } else if (k === 'octo') {
      this.in.position.y = -1.4 + S(1.3) * 0.25; this.head.rotation.set(roar * -0.25, S(0.8) * 0.2, S(1.1) * 0.06); this.head.scale.set(1 + S(2.6) * 0.03, 1 - S(2.6) * 0.04, 1 + S(2.6) * 0.03);
      this.legs.forEach((l, i) => { const front = Math.cos(l.a) > 0.35, up = front && (mode === 'grab' || mode === 'throw') ? (mode === 'grab' ? 0.2 + u * 0.1 : 0.3 - u * 1.1) : 0; l[0].rotation.y = l.a; const lean = up ? 0.75 - up : (front ? 1.12 : 0.62) + S(1.7, i * 1.3) * 0.16; l[0].rotation.x = damp(l[0].rotation.x, lean, 8, dt); for (let j = 1; j < 4; j++) l[j].rotation.x = damp(l[j].rotation.x, up ? (mode === 'grab' ? 0.18 + j * 0.05 : 0.1 + u * 0.4) : -0.28 + S(1.7, i * 1.3 - j * 0.8) * 0.34 + (roar ? S(8, i) * 0.2 : 0), 8, dt); });
    } else if (k === 'dragon') {
      const hy = mode === 'grab' || mode === 'throw' && !this.low ? 2.2 : this.low ? 0.85 : 1.5; const at = (i) => [Math.sin(t * 2.1 - i * 0.55) * 0.09 * Math.min(i, 5), hy + Math.sin(t * 2.7 - i * 0.6) * 0.2 + Math.min(i, 6) * (this.low ? 0.07 : 0.12), -i * 0.5]; const aim = (o, i) => { const p = at(i), q = at(i + 1); o.position.set(...p); o.rotation.set(Math.atan2(p[1] - q[1], 0.5) * -1, Math.atan2(p[0] - q[0], 0.5), 0); }; aim(this.head, 0); this.head.rotation.x += (mode === 'grab' ? 0.35 : 0) - roar * 0.25; this.seg.forEach((q, i) => aim(q, i + 0.95)); aim(this.tail, 12.2);
    } else {
      const top = 4.6, L = mode === 'walk' || mode === 'idle' ? 1.35 + S(1.2) * 0.1 : 0.62 + (hold ? Math.max(0, (hold.y - y) / (this.k.s * size)) : 0); this.trolley.position.y = top; const sw = S(1.9) * 0.1 * (mode === 'walk' ? 1 : 0.4) + (mode === 'throw' ? Math.sin(Math.min(1, u * 2) * Math.PI) * -0.5 : 0); const n = (top - L - 0.65) / 1.05; this.links.forEach((m, i) => { const v = (i + 1) * 0.98; m.visible = i < Math.ceil(n); m.position.set(0, top - v * 1.02, Math.sin(sw) * v * 0.6); }); this.mag.position.set(0, L, Math.sin(sw) * (top - L) * 0.6); this.mag.rotation.x = -sw;
    }
    if (this.jaw) this.jaw.rotation.x = damp(this.jaw.rotation.x, roar ? 0.65 + S(19) * 0.06 : 0.08 + Math.max(0, S(1.6)) * 0.1, 14, dt);
  }
}
