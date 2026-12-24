import * as THREE from 'three';
import { Kit, MAT } from './kit.js';
const H = Math.PI / 2, INK = '#1a1f2a', V = THREE.Vector3;
/**
 * Eight drivers, each with their own outline and one moving signature (scarf, puffs, propeller, cape...).
 * Local space: +z forward, +x the driver's left. The head group pivots at the neck; `x` parts are animated in animate().
 */
const GLASS = new THREE.MeshStandardMaterial({ color: '#bfefff', transparent: true, opacity: 0.26, roughness: 0.05, metalness: 0.2, depthWrite: false });
const C = {
  mowgli: { // explorer: wild fair hair, goggles pushed up, long scarf
    skin: '#f6cfa8', sleeve: '#138a7d', glove: '#7a4b28', w: 1, h: 1,
    body(k) { k.ball('#138a7d', 0.31, [0, 0.26, 0], [1, 1.1, 0.82]).soft('#7a4b28', 0.12, 0.5, 0.52, [0.16, 0.3, 0], [0, 0, 0.35]).soft('#7a4b28', 0.42, 0.42, 0.2, [0, 0.34, -0.32]).box('#f5b81f', 0.12, 0.12, 0.06, [0, 0.32, -0.44]).torus('#f5b81f', 0.2, 0.085, [0, 0.56, 0], [H, 0, 0]); },
    head(k, c) { face(k, c); const h = '#efcf7e', d = '#dcb45c'; k.ball(h, 0.34, [0, 0.13, -0.05], [1.02, 0.92, 1]); for (const [x, y, z, rx, rz, l] of [[0, 0.46, 0.1, 0.6, 0, 0.3], [0.17, 0.42, 0.08, 0.5, -0.6, 0.28], [-0.17, 0.42, 0.08, 0.5, 0.6, 0.28], [0.08, 0.47, -0.12, -0.3, -0.25, 0.32], [-0.1, 0.46, -0.12, -0.3, 0.3, 0.32]]) k.cyl(z < -0.1 ? d : h, 0.01, 0.12, l, [x, y, z], [rx, 0, rz], undefined, 7); for (const [x, y, z, r] of [[0, 0.24, -0.27, 0.17], [0.17, 0.18, -0.23, 0.15], [-0.17, 0.18, -0.23, 0.15], [0.09, 0.03, -0.27, 0.14], [-0.09, 0.03, -0.27, 0.14], [0.25, 0.04, -0.13, 0.12], [-0.25, 0.04, -0.13, 0.12], [0, -0.11, -0.22, 0.12], [0.14, -0.1, -0.19, 0.1], [-0.14, -0.1, -0.19, 0.1]]) k.ball(y < 0.1 ? d : h, r, [x, y, z], [0.85, 1.2, 0.75], undefined, 9); for (const s of [-1, 1]) k.torus('#7a4b28', 0.095, 0.035, [s * 0.11, 0.27, 0.27], [-0.35, 0, 0]).ball('#7fe0f0', 0.085, [s * 0.11, 0.27, 0.265], [1, 1, 0.4]); k.torus('#5a3520', 0.35, 0.03, [0, 0.22, -0.03], [H * 0.85, 0, 0]); },
    extra(k) { return { scarf: [0, 1, 2, 3].map(() => new Kit().soft('#f5b81f', 0.17, 0.05, 0.27, [0, 0, -0.12], undefined, undefined, 0.03)) }; },
  },
  zoe: { // two big puffs, star shades, headphones
    skin: '#8d5a3a', sleeve: '#8d5a3a', glove: '#e8432e', w: 0.94, h: 1,
    body(k) { k.ball('#7b3fb5', 0.3, [0, 0.27, 0], [0.96, 1.12, 0.8]).ball('#ffd21f', 0.13, [0, 0.36, 0.2], [1, 1, 0.3]).torus('#ff6fb1', 0.23, 0.035, [0, 0.1, 0], [H, 0, 0]); },
    head(k, c) { face(k, c, { eyes: false }); k.ball('#241510', 0.335, [0, 0.12, -0.06], [1, 0.95, 1]); for (const s of [-1, 1]) { star(k, '#ff4fa0', [s * 0.13, 0.05, 0.36], 0.15); k.box('#ff4fa0', 0.05, 0.03, 0.3, [s * 0.27, 0.06, 0.2]); k.cyl('#e8432e', 0.13, 0.13, 0.1, [s * 0.34, 0.04, 0], [0, 0, H]).cyl('#22252e', 0.09, 0.09, 0.12, [s * 0.35, 0.04, 0], [0, 0, H]); } k.box('#ff4fa0', 0.08, 0.035, 0.04, [0, 0.07, 0.38]).torus('#e8432e', 0.36, 0.035, [0, 0.05, 0], [0, 0, 0], Math.PI); },
    extra() { return { puffs: [-1, 1].map((s) => { const k = new Kit(); k.ball('#2e1b13', 0.24, [s * 0.12, 0.1, 0]); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - (i / 8) * 2, r = Math.sqrt(1 - y * y); k.ball(i % 2 ? '#3a241a' : '#2e1b13', 0.12, [s * 0.12 + Math.cos(a) * r * 0.19, 0.1 + y * 0.19, Math.sin(a) * r * 0.19], undefined, undefined, 8); } k.torus('#ffd21f', 0.09, 0.035, [0, 0, 0], [0, s * 0.9, 0]); return k; }) }; },
  },
  finn: { // little viking: horned helmet, plaits, fur collar, stout
    skin: '#f6cfa8', sleeve: '#b5552a', glove: '#5a3520', w: 1.18, h: 0.94,
    body(k) { k.ball('#b5552a', 0.33, [0, 0.24, 0], [1.05, 1, 0.9]).torus('#5a3520', 0.33, 0.045, [0, 0.14, 0], [H, 0, 0]).box('#e8b93a', 0.14, 0.12, 0.06, [0, 0.14, 0.32], undefined, 'metal'); for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283; k.ball(i % 2 ? '#d9c7a8' : '#c2ad8a', 0.11, [Math.cos(a) * 0.24, 0.5, Math.sin(a) * 0.2], undefined, undefined, 8); } },
    head(k, c) { face(k, c, { freckles: true, grin: true }); k.ball('#8f98a6', 0.365, [0, 0.13, -0.02], [1, 0.92, 1.02], 'metal').torus('#e8b93a', 0.355, 0.045, [0, 0.13, 0], [H, 0, 0], undefined, 'metal').box('#e8b93a', 0.07, 0.3, 0.06, [0, 0.3, 0.27], [-0.65, 0, 0], 'metal'); for (const s of [-1, 1]) { k.cyl('#fff3d6', 0.075, 0.1, 0.18, [s * 0.4, 0.22, 0], [0, 0, -s * 1.2]).cyl('#fff3d6', 0.045, 0.075, 0.2, [s * 0.52, 0.34, 0], [0, 0, -s * 0.5]).cyl('#e8d9b0', 0.005, 0.045, 0.2, [s * 0.54, 0.52, 0], [0, 0, s * 0.15]); } },
    extra() { return { plaits: [-1, 1].map((s) => { const k = new Kit(); for (let i = 0; i < 4; i++) k.ball(i % 2 ? '#d9601f' : '#e8752c', 0.085 - i * 0.008, [s * 0.02, -0.09 - i * 0.11, 0], [1, 0.95, 0.9], undefined, 9); k.torus('#138a7d', 0.05, 0.025, [s * 0.02, -0.5, 0], [H, 0, 0]).cyl('#e8752c', 0.05, 0.02, 0.12, [s * 0.02, -0.57, 0], undefined, undefined, 7); return k; }) }; },
  },
  rosa: { // rocket girl: bubble helmet, jetpack with flames
    skin: '#d49a6a', sleeve: '#f7f7fb', glove: '#f06ba8', w: 1, h: 1,
    body(k) { k.ball('#f7f7fb', 0.33, [0, 0.27, 0], [1, 1.1, 0.88]).soft('#2f4fc0', 0.26, 0.16, 0.06, [0, 0.3, 0.27]).ball('#ff5f4a', 0.03, [0.07, 0.31, 0.31], undefined, undefined, 8).ball('#59e08a', 0.03, [0, 0.31, 0.31], undefined, undefined, 8).torus('#f06ba8', 0.27, 0.05, [0, 0.56, 0], [H, 0, 0]); for (const s of [-1, 1]) k.cyl('#f06ba8', 0.12, 0.12, 0.42, [s * 0.14, 0.34, -0.36]).ball('#f06ba8', 0.12, [s * 0.14, 0.55, -0.36]).cyl('#3a4250', 0.07, 0.12, 0.12, [s * 0.14, 0.09, -0.36]); },
    head(k, c) { face(k, c); k.ball('#3a2014', 0.31, [0, 0.11, -0.05]).ball('#3a2014', 0.12, [0, 0.38, -0.05]).torus('#f06ba8', 0.07, 0.025, [0, 0.32, -0.05], [H, 0, 0]); for (const s of [-1, 1]) k.ball('#3a2014', 0.1, [s * 0.16, 0.24, 0.2], [1.2, 0.7, 0.7]); k.cyl('#d9dee6', 0.015, 0.015, 0.2, [0.28, 0.5, -0.12], [0, 0, -0.3], undefined, 6).ball('#ff5f4a', 0.05, [0.31, 0.61, -0.12], undefined, undefined, 8); },
    glass: 0.52, extra() { return { jets: [-1, 1].map(() => { const k = new Kit('glow'); k.cyl('#ffcf4a', 0.07, 0.005, 0.3, [0, -0.15, 0], undefined, 'glow', 8); return k; }) }; },
  },
  gus: { // goofball: very tall and thin, huge specs, propeller cap
    skin: '#f2c49a', sleeve: '#f2c49a', glove: '#f2c49a', w: 0.8, h: 1.42,
    body(k) { k.ball('#59b33c', 0.29, [0, 0.27, 0], [1, 1.2, 0.8]); for (const y of [0.14, 0.3, 0.46]) k.torus('#fff3d6', 0.255 - Math.abs(y - 0.27) * 0.25, 0.035, [0, y, 0], [H, 0, 0], undefined, undefined, [1, 0.82, 1]); k.cyl('#f2c49a', 0.09, 0.09, 0.2, [0, 0.62, 0]); for (const s of [-1, 1]) k.box('#e8432e', 0.12, 0.09, 0.05, [s * 0.07, 0.56, 0.17], [0, 0, s * 0.35]); },
    head(k, c) { face(k, c, { teeth: true, nose: 0.085, long: 1.18 }); for (const s of [-1, 1]) k.torus(INK, 0.125, 0.026, [s * 0.135, 0.04, 0.36]).ball('#f2c49a', 0.1, [s * 0.32, 0.02, 0], [0.5, 1.1, 0.8]).ball('#b5762f', 0.1, [s * 0.27, 0.17, -0.04]); k.box(INK, 0.05, 0.025, 0.03, [0, 0.05, 0.38]).ball('#b5762f', 0.29, [0, 0.12, -0.1]); for (let i = 0; i < 6; i++) k.add(new THREE.SphereGeometry(0.335, 4, 8, (i / 6) * 6.283, 6.283 / 6, 0, H).toNonIndexed(), ['#e8432e', '#f5b81f', '#2f7de0'][i % 3], [0, 0.2, -0.02]); for (const g of k.parts.toy) if (g.attributes.uv) g.deleteAttribute('uv'); k.ball('#e8432e', 0.2, [0, 0.19, 0.26], [1.1, 0.14, 0.9]).cyl('#e8b93a', 0.02, 0.02, 0.14, [0, 0.58, -0.02]); },
    extra() { const k = new Kit(); for (const s of [-1, 1]) k.ball(s > 0 ? '#e8432e' : '#f5b81f', 0.15, [s * 0.15, 0, 0], [1, 0.12, 0.4], undefined, 8); k.ball('#2f7de0', 0.05, [0, 0.01, 0], undefined, undefined, 8); return { prop: [k] }; },
  },
  luna: { // stargazer: floppy wizard hat, long hair, cape
    skin: '#e8b98a', sleeve: '#4b36a8', glove: '#e8b98a', w: 0.95, h: 1,
    body(k) { k.ball('#4b36a8', 0.31, [0, 0.25, 0], [1, 1.15, 0.84]).ball('#ffd21f', 0.06, [0, 0.52, 0.22], undefined, 'metal', 10); star(k, '#ffe27a', [0.1, 0.3, 0.26], 0.06); star(k, '#ffe27a', [-0.12, 0.2, 0.25], 0.045); },
    head(k, c) { face(k, c, { sleepy: true }); const h = '#b06bf0'; k.ball(h, 0.34, [0, 0.1, -0.06]); for (const s of [-1, 1]) k.ball(h, 0.13, [s * 0.28, -0.08, 0.1], [0.7, 1.7, 0.8]); k.ball(h, 0.12, [0.1, 0.22, 0.25], [1.6, 0.7, 0.6]).cyl('#2a1f6e', 0.58, 0.6, 0.045, [0, 0.24, -0.02], [-0.08, 0, 0], undefined, 24).cyl('#2a1f6e', 0.2, 0.35, 0.34, [0, 0.42, -0.04], [-0.12, 0, 0]).torus('#ffd21f', 0.33, 0.035, [0, 0.29, -0.03], [H - 0.1, 0, 0]); star(k, '#ffe27a', [0.12, 0.42, 0.24], 0.07); },
    extra() { const tip = new Kit(); tip.cyl('#2a1f6e', 0.11, 0.2, 0.26, [0, 0.12, 0]).cyl('#33268a', 0.015, 0.11, 0.3, [0.05, 0.36, -0.04], [-0.35, 0, -0.35]).ball('#ffd21f', 0.055, [0.11, 0.51, -0.1], undefined, undefined, 8); const hair = new Kit(); hair.ball('#a35fe6', 0.26, [0, -0.2, 0], [1.05, 1.5, 0.45]).ball('#b06bf0', 0.16, [0, -0.55, 0], [1, 1.2, 0.5]); const cape = new Kit(); cape.soft('#2a1f6e', 0.62, 0.05, 0.62, [0, 0, -0.3], undefined, undefined, 0.02).soft('#ff8ad0', 0.56, 0.02, 0.56, [0, -0.035, -0.29], undefined, undefined, 0.01); star(cape, '#ffe27a', [0.1, 0.03, -0.35], 0.07, true); return { tip: [tip], hair: [hair], cape: [cape] }; },
  },
  dex: { // a home-made robot: boxy, screen face, antenna
    skin: '#c9d2dc', sleeve: '#7d8896', glove: '#e8432e', w: 1.02, h: 0.98, robot: true,
    body(k) { k.soft('#c9d2dc', 0.58, 0.58, 0.44, [0, 0.27, 0], undefined, undefined, 0.09).soft('#24313f', 0.34, 0.22, 0.04, [0, 0.34, 0.22]).ball('#3fe0d0', 0.045, [-0.09, 0.34, 0.25], undefined, 'glow', 8).ball('#ffd21f', 0.045, [0.02, 0.34, 0.25], undefined, 'glow', 8).cyl('#7d8896', 0.1, 0.1, 0.12, [0, 0.6, 0]).torus('#22252e', 0.1, 0.02, [0, 0.6, 0], [H, 0, 0]); for (const s of [-1, 1]) k.cyl('#e8432e', 0.12, 0.12, 0.1, [s * 0.31, 0.44, 0], [0, 0, H]); k.soft('#e8432e', 0.34, 0.3, 0.12, [0, 0.3, -0.26]); for (const y of [0.22, 0.3, 0.38]) k.box('#5a1512', 0.24, 0.025, 0.02, [0, y, -0.325]); },
    head(k) { k.soft('#c9d2dc', 0.72, 0.56, 0.56, [0, 0.12, 0], undefined, undefined, 0.12).soft('#131c26', 0.58, 0.4, 0.05, [0, 0.12, 0.275], undefined, undefined, 0.08); for (const s of [-1, 1]) k.cyl('#e8432e', 0.12, 0.12, 0.09, [s * 0.39, 0.12, 0], [0, 0, H]).cyl('#7d8896', 0.06, 0.06, 0.13, [s * 0.4, 0.12, 0], [0, 0, H]); k.box('#7d8896', 0.4, 0.05, 0.3, [0, 0.42, -0.05]).box('#24313f', 0.4, 0.05, 0.03, [0, 0.0, -0.29]).box('#24313f', 0.4, 0.05, 0.03, [0, 0.12, -0.29]).box('#24313f', 0.4, 0.05, 0.03, [0, 0.24, -0.29]); },
    extra() { const k = new Kit(); k.cyl('#7d8896', 0.02, 0.025, 0.3, [0, 0.15, 0], undefined, undefined, 6).ball('#ff5f4a', 0.075, [0, 0.33, 0], undefined, 'glow', 10); return { ant: [k] }; },
  },
  pip: { // the smallest, in a dinosaur onesie with spikes and a tail
    skin: '#fad7b8', sleeve: '#57b84a', glove: '#57b84a', w: 0.98, h: 0.78,
    body(k) { k.soft('#e8432e', 0.62, 0.26, 0.56, [0, -0.22, 0], undefined, undefined, 0.1).soft('#f5b81f', 0.56, 0.24, 0.5, [0, -0.46, 0], undefined, undefined, 0.1).ball('#57b84a', 0.36, [0, 0.24, 0], [1, 1.02, 0.95]).ball('#d8f0a0', 0.27, [0, 0.22, 0.15], [0.95, 1.05, 0.8]); for (const y of [0.1, 0.22, 0.34]) k.box('#b8da7a', 0.3, 0.018, 0.02, [0, y, 0.36 - Math.abs(y - 0.22) * 0.3]); for (let i = 0; i < 3; i++) k.cyl('#ff8a3c', 0.005, 0.09, 0.2, [0, 0.46 - i * 0.16, -0.33 - i * 0.02], [-1.2, 0, 0], undefined, 5); },
    head(k, c) { face(k, c, { cheeks: 1.5 }); k.ball('#57b84a', 0.42, [0, 0.12, -0.09], [1, 1, 1]).ball('#57b84a', 0.27, [0, 0.33, 0.17], [1.15, 0.62, 1.15]).ball('#d8f0a0', 0.2, [0, 0.27, 0.3], [1.15, 0.3, 0.8]); for (const s of [-1, 1]) k.ball('#57b84a', 0.13, [s * 0.2, 0.52, 0.04]).ball('#ffffff', 0.1, [s * 0.21, 0.55, 0.1]).ball(INK, 0.05, [s * 0.215, 0.56, 0.18]).ball('#2f7a2c', 0.025, [s * 0.09, 0.4, 0.46], undefined, undefined, 6); for (const [y, z, r] of [[0.56, -0.12, -0.2], [0.48, -0.36, -0.8], [0.28, -0.52, -1.3], [0.05, -0.53, -1.7]]) k.cyl('#ff8a3c', 0.005, 0.12, 0.26, [0, y, z], [r, 0, 0], undefined, 5); for (let i = -2; i <= 2; i++) k.cyl('#ffffff', 0.03, 0.004, 0.08, [i * 0.09, 0.19, 0.4 - Math.abs(i) * 0.035], undefined, undefined, 5); },
    extra() { return { tail: [0.2, 0.15, 0.1].map((r) => new Kit().ball('#57b84a', r, [0, 0, -r * 0.7], [1, 0.9, 1.4]).cyl('#ff8a3c', 0.005, r * 0.4, r * 0.9, [0, r * 1.05, -r * 0.7], [-0.4, 0, 0], undefined, 5)) }; },
  },
};
function star(k, c, p, r, flat) { const g = new THREE.CylinderGeometry(1, 1, 1, 10).toNonIndexed(), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), l = Math.hypot(x, z); if (l < 0.1) continue; const n = Math.round((Math.atan2(x, z) / 6.283 + 1) * 10) % 2, q = n ? 0.46 : 1; a.setX(i, x * q); a.setZ(i, z * q); } g.computeVertexNormals(); g.deleteAttribute('uv'); k.add(g, c, p, flat ? [0, 0, 0] : [H, 0, 0], [r, 0.04, r]); }
function face(k, c, { eyes = true, freckles, teeth, grin, sleepy, nose = 0.05, long = 1, cheeks = 1 } = {}) {
  k.ball(c.skin, 0.32, [0, 0.03, 0.03], [1, long, 1], undefined, 20).ball(c.skin, nose, [0, -0.02, 0.35 + nose * 0.5], undefined, undefined, 10);
  for (const s of [-1, 1]) { k.ball(c.skin, 0.075, [s * 0.32, -0.01, 0.04]).ball('#ee8a78', 0.05 * cheeks, [s * 0.2, -0.07, 0.29], [1, 0.7, 0.4], undefined, 8); if (eyes) k.ball('#ffffff', 0.092, [s * 0.115, 0.045, 0.3], [0.85, sleepy ? 0.75 : 1.12, 0.5], undefined, 12); if (freckles) for (const [x, y] of [[0.15, -0.03], [0.2, -0.015], [0.18, -0.065]]) k.ball('#c9804f', 0.013, [s * x, y, 0.33], undefined, undefined, 5); }
  if (teeth) k.box('#ffffff', 0.05, 0.07, 0.02, [0.028, -0.17, 0.335]).box('#ffffff', 0.05, 0.07, 0.02, [-0.028, -0.17, 0.335]); if (grin) k.box('#ffffff', 0.05, 0.035, 0.02, [-0.04, -0.128, 0.33]);
}

/** Build a driver. `lo` = the far-away version used inside the one-piece kart mesh (rest pose, few faces). */
export function character(d, lo = false) {
  const c = C[d.id], g = new THREE.Group(), kit = () => new Kit('toy', lo), rig = { c, x: {}, id: d.id }, neck = 0.8;
  const b = kit(); c.body(b); const torso = new THREE.Group(); torso.add(b.build()); torso.scale.set(c.w, c.h, c.w); g.add(torso);
  const head = new THREE.Group(), hk = kit(); c.head(hk, c); head.add(hk.build()); head.position.set(0, neck * c.h * 0.98 + (c.h > 1 ? 0.02 : 0.02), 0.02); g.add(head);
  const pupils = kit(); if (c.robot) for (const s of [-1, 1]) pupils.soft('#3fe0d0', 0.12, 0.16, 0.02, [s * 0.14, 0, 0.31], undefined, 'glow', 0.04); else if (d.id !== 'zoe') for (const s of [-1, 1]) pupils.ball(INK, 0.055, [s * 0.112, 0, 0.342], [0.85, 1.15, 0.5], undefined, 10).ball('#ffffff', 0.018, [s * 0.1, 0.025, 0.372], undefined, undefined, 6);
  if (Object.keys(pupils.parts).length) { const e = pupils.build(false); e.position.y = c.robot ? 0.14 : 0.045; head.add(e); rig.eyes = e; }
  const mk = kit(), om = kit(); if (c.robot) { mk.box('#3fe0d0', 0.2, 0.03, 0.02, [0, -0.01, 0.31], undefined, 'glow'); om.box('#ffd21f', 0.16, 0.1, 0.02, [0, 0, 0.31], undefined, 'glow'); } else { mk.torus('#8a2f2a', 0.075, 0.016, [0, -0.095, 0.325], [0.15, 0, Math.PI], Math.PI); om.ball('#6a1a20', 0.075, [0, -0.13, 0.315], [1, 1.15, 0.4], undefined, 12).ball('#f07a78', 0.04, [0, -0.165, 0.335], [1.1, 0.6, 0.4], undefined, 8); }
  if (!lo || c.robot) { rig.smile = mk.build(false); head.add(rig.smile); } if (!lo) { rig.open = om.build(false); rig.open.visible = false; head.add(rig.open); }
  if (c.glass && !lo) { const m = new THREE.Mesh(new THREE.SphereGeometry(c.glass, 24, 16), GLASS); m.position.y = 0.1; m.renderOrder = 3; head.add(m); }
  rig.arms = [1, -1].map((s) => { const k = kit(); k.cyl(c.sleeve, 0.075, 0.09, 1, [0, 0, 0.5], [H, 0, 0], undefined, 10); const arm = new THREE.Group(), tube = k.build(), hk2 = kit(); hk2.ball(c.glove, 0.105, [0, 0, 0], undefined, undefined, 12).ball(c.glove, 0.045, [-s * 0.06, 0.07, 0.02], undefined, undefined, 8); const hand = hk2.build(); arm.add(tube, hand); arm.position.set(s * 0.26 * c.w, 0.46 * c.h, 0.03); g.add(arm); return { arm, tube, hand, s, p: new V(s * 0.2, 0.28, 0.54), t: new V() }; });
  const wk = kit(); wk.torus(INK, 0.2, 0.034).box('#e8432e', 0.1, 0.07, 0.05, [0, 0, 0]).box(INK, 0.38, 0.03, 0.02, [0, 0, 0]); const wheel = new THREE.Group(); wheel.add(wk.build()); wheel.position.set(0, 0.28, 0.58); wheel.rotation.x = -0.45; g.add(wheel); if (lo) wheel.visible = true; rig.wheel = wheel;
  const X = c.extra?.(kit()) ?? {}; for (const [n, l] of Object.entries(X)) rig.x[n] = l.map((k) => { k.lo = lo; const m = k.build(); return m; });
  const put = (m, to, x, y, z) => { m.position.set(x, y, z); to.add(m); }, x = rig.x;
  if (x.scarf) { let par = g; x.scarf.forEach((m, i) => { put(m, par, i ? 0 : 0.1, i ? 0 : 0.56, i ? -0.24 : -0.16); par = m; }); }
  if (x.puffs) x.puffs.forEach((m, i) => put(m, head, (i ? 1 : -1) * 0.25, 0.32, -0.08)); if (x.plaits) x.plaits.forEach((m, i) => put(m, head, (i ? 1 : -1) * 0.3, -0.04, 0.02)); if (x.jets) x.jets.forEach((m, i) => put(m, torso, (i ? 1 : -1) * 0.14, 0.03, -0.36)); if (x.prop) put(x.prop[0], head, 0, 0.66, -0.02);
  if (x.tip) put(x.tip[0], head, 0, 0.56, -0.07); if (x.hair) put(x.hair[0], head, 0, 0.0, -0.3); if (x.cape) put(x.cape[0], g, 0, 0.5, -0.2); if (x.ant) put(x.ant[0], head, 0.16, 0.4, -0.05); if (x.tail) { let par = g; x.tail.forEach((m, i) => { put(m, par, 0, i ? 0.02 : 0.14, i ? -0.24 : -0.32); par = m; }); }
  // small moving parts cast no shadow of their own: it halves the cost of the animated drivers
  for (const o of [wheel, ...rig.arms.map((v) => v.arm), ...Object.entries(rig.x).filter(([n]) => n !== 'puffs' && n !== 'tail').flatMap(([, l]) => l)]) o.traverse((q) => { q.castShadow = false; });
  rig.head = head; rig.torso = torso; rig.g = g; rig.blink = Math.random() * 3; g.userData.rig = rig; pose(rig, {}, 1, 0); return g;
}

const A = new V(), Z = new V(0, 0, 1), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
/**
 * s: { steer, speed 0..1.4, drift -1|0|1, boost, air, hit, act:'throw'|'cheer'|null, u (0..1 through act), done:'win'|'lose'|null, back, look, idle, tilt }
 */
export function pose(r, s, dt, t) {
  const c = r.c, st = s.steer ?? 0, sp = Math.min(1.3, s.speed ?? 0), [L, R] = r.arms, x = r.x, wind = Math.min(1, sp) + (s.boost ? 0.5 : 0), h = c.h, S = (f, p = 0) => Math.sin(t * f + p);
  const wa = -st * 1.5; r.wheel.rotation.z = damp(r.wheel.rotation.z, -wa * -1, 14, dt);
  const grip = (a, off) => a.t.set(Math.cos(wa * -1 + off) * 0.2, 0.28 + Math.sin(-wa + off) * 0.18, 0.55 + Math.sin(-wa + off) * 0.06); grip(L, 0.25); grip(R, Math.PI - 0.25);
  let hx = -0.05 + Math.min(0.12, sp * 0.08), hy = -st * 0.55, hz = st * 0.16 + (s.drift ?? 0) * 0.18, ty = 0, tz = st * 0.12 + (s.drift ?? 0) * 0.16, tx = sp * 0.06, open = false, eye = 1, bob = S(22 + sp * 8) * 0.008 * Math.min(1, sp * 2);
  const up = (a, y, wob = 0) => a.t.set(a.s * (0.46 + wob * 0.12), y * h + wob * 0.06, 0.12);
  if (s.hit) { hz = S(17) * 0.45; hx = S(13) * 0.25; up(L, 0.95, S(19)); up(R, 0.95, S(19, 1.5)); open = true; eye = 0.25; }
  else if (s.done === 'win') { up(L, 1.35, S(9)); up(R, 1.35, S(9, 1.3)); hz = S(4.5) * 0.18; hx = -0.18; ty = Math.abs(S(5.5)) * 0.14; open = S(3) > -0.4; }
  else if (s.done === 'lose') { hx = 0.42 + S(1.6) * 0.04; hz = S(1.3) * 0.08; up(L, 0.2); up(R, 0.2); L.t.z = R.t.z = 0.4; eye = 0.55; }
  else if (s.done) { up(R, 1.25, S(8)); hz = S(3) * 0.12; open = S(2) > 0; }
  else if (s.air) { up(L, 1.3, S(14)); up(R, 1.3, S(14, 2)); hx = -0.25; open = true; ty = 0.05; }
  else if (s.act === 'throw') { const u = s.u; R.t.set(-0.42, (1.15 - u * 0.5) * h, s.back ? 0.35 - u * 0.95 : -0.3 + u * 1.05); hx = 0.05; tx = -0.12 + u * 0.3; open = u > 0.35; if (s.back) hy = 1.2; }
  else if (s.act === 'cheer') { up(R, 1.35, S(16)); hz = S(10) * 0.14; open = true; }
  else if (s.boost) { hx = -0.24; tx = -0.16; open = true; }
  else if (s.drift) { const o = s.drift > 0 ? L : R; if (r.id !== 'dex') o.t.set(o.s * 0.62, 0.72 * h + S(12) * 0.03, 0.05); }
  else if (s.idle) { hy = S(0.9) * 0.45; hz = S(1.3) * 0.07; if (S(0.55) > 0.45) { up(R, 1.2, S(10)); open = true; } ty = S(2.4) * 0.012; }
  if (s.look && !s.hit && !s.done) hy = s.look; if (s.lookBack) hy = 2.3;
  const hd = r.head.rotation; hd.x = damp(hd.x, hx, 12, dt); hd.y = damp(hd.y, hy, 9, dt); hd.z = damp(hd.z, hz, 12, dt); r.g.rotation.x = damp(r.g.rotation.x, tx, 8, dt); r.g.rotation.z = damp(r.g.rotation.z, tz, 9, dt); r.lift = damp(r.lift ?? 0, ty + (s.done === 'win' ? 0.12 : 0), 12, dt); r.torso.position.y = r.lift; r.torso.scale.y = h * (1 + S(3) * 0.012 + bob); r.head.position.y = 0.8 * h * 0.98 + 0.02 + r.lift + bob;
  for (const a of r.arms) { a.p.lerp(a.t, 1 - Math.exp(-15 * dt)); a.arm.position.y = 0.46 * h + r.lift; A.copy(a.p).sub(a.arm.position); const l = A.length(); a.arm.quaternion.setFromUnitVectors(Z, A.multiplyScalar(1 / l)); a.tube.scale.z = l; a.hand.position.z = l; }
  r.blink -= dt; if (r.blink < 0) r.blink = 1.6 + Math.random() * 3.2; if (r.eyes) r.eyes.scale.y = Math.max(0.12, r.blink < 0.11 ? 0.1 : eye); if (r.open) { r.open.visible = open; r.smile.visible = !open; }
  // signatures
  if (x.scarf) x.scarf.forEach((m, i) => { m.rotation.x = (i ? 0.1 : -0.75) * (1 - Math.min(1, wind)) * -1 + S(9 + wind * 9, -i * 1.1) * (0.1 + wind * 0.16); m.rotation.y = S(7 + wind * 5, -i * 0.9) * (0.08 + wind * 0.2) + st * 0.18; });
  if (x.puffs) x.puffs.forEach((m, i) => { const w = 1 + S(11, i * 2) * 0.03 * (1 + wind); m.scale.set(w, 2 - w, w); m.rotation.z = -hd.z * 0.6 + S(9, i) * 0.06 * wind; m.rotation.x = -wind * 0.2; });
  if (x.plaits) x.plaits.forEach((m, i) => { m.rotation.x = wind * 0.95 + S(12, i * 1.6) * 0.12 * wind; m.rotation.z = -hd.z + (i ? 1 : -1) * 0.12 + S(8, i) * 0.06; });
  if (x.jets) for (const m of x.jets) { m.scale.set(1, (s.boost || s.air ? 1.7 : 0.35) * (0.8 + Math.random() * 0.4), 1); }
  if (x.prop) x.prop[0].rotation.y += dt * (2 + sp * 22 + (s.boost ? 22 : 0)); if (x.tip) { x.tip[0].rotation.x = -0.12 - wind * 0.35 + S(8) * 0.07 * (0.4 + wind); x.tip[0].rotation.z = S(5) * 0.08 - st * 0.25; }
  if (x.hair) { x.hair[0].rotation.x = wind * 0.7 + S(8) * 0.08 * (0.3 + wind); x.hair[0].rotation.z = S(6) * 0.06 - hd.z * 0.5; } if (x.cape) { x.cape[0].rotation.x = -1.15 * (1 - Math.min(1, wind * 0.9)) + S(13) * 0.1 * (0.3 + wind); x.cape[0].rotation.z = S(7) * 0.08 * wind; }
  if (x.ant) { x.ant[0].rotation.z = -hd.z * 1.4 - st * 0.35 + S(18) * 0.05 * (0.4 + wind); x.ant[0].rotation.x = -wind * 0.3; } if (x.tail) x.tail.forEach((m, i) => { m.rotation.y = S(5 + sp * 5, -i * 0.8) * 0.28 + st * 0.2; m.rotation.x = 0.12 + S(6, -i) * 0.05; });
}
/** Ring of stars shown while a driver is dizzy. */
export function dizzy() { const k = new Kit('glow'); for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283; star(k, i % 2 ? '#ffffff' : '#ffd21f', [Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55], 0.13); } return k.build(false); }
export { MAT };
