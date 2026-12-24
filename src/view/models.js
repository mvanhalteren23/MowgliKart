import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, MAT } from './kit.js';
import { character, dizzy } from './characters.js';
import { cog } from './world.js';
const H = Math.PI / 2;

function wheel(r, w, hub = '#f4ead2') { const k = new Kit(); k.cyl('#1d1f26', r, r, w, [0, 0, 0], [0, 0, H], undefined, 18).cyl(hub, r * 0.58, r * 0.58, w + 0.04, [0, 0, 0], [0, 0, H], undefined, 12); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; k.box('#c9b98e', w + 0.06, 0.07, r * 0.8, [0, Math.sin(a) * r * 0.25, Math.cos(a) * r * 0.25], [-a, 0, 0]); } return k; }

const BODIES = {
  cart(k, c) { // shopping trolley bolted to fireworks
    k.soft('#3c4450', 1.25, 0.22, 2.3, [0, 0.42, 0]);
    const bar = '#d9dee6'; for (const y of [0.62, 0.86, 1.1]) { for (const x of [-0.66, 0.66]) k.cyl(bar, 0.028, 0.028, 2.0, [x, y, 0.1], [H, 0, 0], 'metal', 6); k.cyl(bar, 0.028, 0.028, 1.32, [0, y, 1.1], [0, 0, H], 'metal', 6); }
    for (let i = 0; i < 8; i++) for (const x of [-0.66, 0.66]) k.cyl(bar, 0.02, 0.02, 0.6, [x, 0.86, -0.85 + i * 0.27], [0, 0, 0], 'metal', 5); for (let i = 0; i < 6; i++) k.cyl(bar, 0.02, 0.02, 0.6, [-0.55 + i * 0.22, 0.86, 1.1], [0, 0, 0], 'metal', 5);
    k.cyl(c, 0.05, 0.05, 1.5, [0, 1.28, -0.95], [0, 0, H]); for (const x of [-0.62, 0.62]) k.cyl(bar, 0.03, 0.03, 0.75, [x, 0.95, -0.95], [0.1, 0, 0], 'metal', 6);
    for (const x of [-0.92, 0.92]) k.cyl(c, 0.2, 0.2, 1.3, [x, 0.72, -0.45], [H, 0, 0]).cyl('#fff3d6', 0.205, 0.205, 0.18, [x, 0.72, -0.1], [H, 0, 0]).cyl('#fff3d6', 0.205, 0.205, 0.18, [x, 0.72, -0.7], [H, 0, 0]).cyl('#f5b81f', 0.001, 0.22, 0.42, [x, 0.72, 0.4], [H, 0, 0]);
    k.soft(c, 1.1, 0.26, 0.5, [0, 0.52, 1.25]);
  },
  coop(k, c) {
    k.soft('#8a4a20', 1.5, 0.26, 2.3, [0, 0.44, 0]); for (let i = 0; i < 5; i++) k.soft(i % 2 ? c : '#c97338', 1.52, 0.16, 1.0, [0, 0.64 + i * 0.15, 0.62], [0, 0, 0], undefined, 0.05);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.soft(i % 2 ? '#c93b2c' : '#e2543f', 0.52, 0.09, 1.2, [s * (0.2 + i * 0.24), 1.66 - i * 0.17, 0.62], [0, 0, -s * 0.62], undefined, 0.04);
    k.cyl('#2a1a12', 0.24, 0.24, 0.08, [0, 1.02, 1.13], [H, 0, 0]).torus('#fff3d6', 0.26, 0.05, [0, 1.02, 1.15]);
    k.ball('#fffaf0', 0.2, [0, 1.02, 1.22]).ball('#e2543f', 0.07, [0, 1.22, 1.24]).cyl('#f5b81f', 0.001, 0.06, 0.15, [0, 1.0, 1.45], [H, 0, 0]).ball('#111111', 0.03, [0.08, 1.08, 1.38]).ball('#111111', 0.03, [-0.08, 1.08, 1.38]);
    k.torus('#f0d58a', 0.55, 0.13, [0, 0.62, -0.35], [H, 0, 0]); for (const s of [-1, 1]) k.soft('#fff3d6', 0.12, 0.5, 0.9, [s * 0.78, 0.72, -0.55], [0, 0, s * 0.12]);
  },
  tub(k, c) {
    k.lathe('#fbfbf7', [[0, 0], [0.45, 0.02], [0.7, 0.2], [0.8, 0.62], [0.88, 0.72], [0.82, 0.74], [0.74, 0.66], [0.6, 0.25], [0, 0.18]], [0, 0.4, 0], [0, 0, 0]); k.parts.toy.at(-1).scale(1, 1, 1.5);
    k.lathe(c, [[0.1, 0.0], [0.5, 0.0], [0.72, 0.18], [0.785, 0.4], [0.47, -0.02]], [0, 0.39, 0], [0, 0, 0]); k.parts.toy.at(-1).scale(1, 1, 1.5);
    for (const x of [-0.5, 0.5]) for (const z of [-0.7, 0.7]) k.ball('#e8b93a', 0.15, [x, 0.36, z], [1, 1, 1.4], 'metal'); k.cyl('#d9dee6', 0.05, 0.05, 0.5, [0, 1.3, 1.02], [0, 0, 0], 'metal').cyl('#d9dee6', 0.05, 0.05, 0.34, [0, 1.52, 0.9], [H, 0, 0], 'metal').ball('#e8432e', 0.08, [0.22, 1.2, 1.05]).ball('#2f7de0', 0.08, [-0.22, 1.2, 1.05]);
    const b = [[0.35, 1.12, 0.5, 0.2], [-0.3, 1.13, 0.6, 0.23], [0.05, 1.1, 0.72, 0.2], [0.5, 1.12, -0.2, 0.17], [-0.52, 1.12, -0.1, 0.18], [0.42, 1.1, -0.75, 0.2], [-0.35, 1.12, -0.8, 0.22], [0.02, 1.12, -0.95, 0.2]]; for (const [x, y, z, r] of b) k.ball('#ffffff', r, [x, y, z], [1, 0.8, 1], undefined, 12);
    k.ball('#f5c71f', 0.15, [0.3, 1.3, 0.62], [1, 0.8, 1.2]).ball('#f5c71f', 0.1, [0.3, 1.45, 0.7]).cyl('#f07a1f', 0.001, 0.05, 0.1, [0.3, 1.44, 0.82], [H, 0, 0]);
  },
  dog(k, c) {
    for (const s of [-1, 1]) k.ball(c, 0.5, [s * 0.42, 0.68, 0], [0.8, 0.8, 2.7]); k.ball('#f0b765', 0.4, [0, 0.5, 0], [1.4, 0.5, 3.2]);
    k.cyl('#b8402a', 0.3, 0.3, 2.3, [0, 0.98, 0.1], [H, 0, 0]).ball('#b8402a', 0.3, [0, 0.98, 1.25], [1, 1, 1.1]).ball('#b8402a', 0.3, [0, 0.98, -1.05], [1, 1, 1.1]);
    for (let i = 0; i < 7; i++) k.cyl('#ffd21f', 0.055, 0.055, 0.4, [i % 2 ? 0.05 : -0.05, 1.28, 0.34 + i * 0.13], [0, 0, H + (i % 2 ? 0.9 : -0.9)], undefined, 8);
    for (const s of [-1, 1]) k.ball('#ffffff', 0.11, [s * 0.14, 1.14, 1.38]).ball('#1d1f26', 0.055, [s * 0.14, 1.15, 1.48]);
  },
  barrel(k, c) {
    k.lathe(c, [[0, -1.15], [0.5, -1.15], [0.66, -0.6], [0.72, 0], [0.66, 0.6], [0.5, 1.15], [0, 1.15]], [0, 0.86, 0.05], [H, 0, 0], undefined, 14); for (const z of [-0.8, 0.0, 0.88]) k.torus('#d8a93a', 0.7, 0.05, [0, 0.86, z], [0, 0, 0], undefined, 'metal', z ? 0.88 : 1.02);
    k.cyl('#5a3a20', 0.05, 0.06, 1.9, [0, 1.9, 0.72]).add(new THREE.BoxGeometry(1, 0.7, 0.04, 1, 1, 1).toNonIndexed(), '#1d1f26', [0, 2.35, 0.66]); k.parts.toy.at(-1).deleteAttribute('uv');
    k.ball('#ffffff', 0.17, [0, 2.4, 0.62], [1, 0.95, 0.3]).box('#ffffff', 0.18, 0.12, 0.05, [0, 2.24, 0.62]).ball('#1d1f26', 0.045, [-0.06, 2.42, 0.57]).ball('#1d1f26', 0.045, [0.06, 2.42, 0.57]);
    for (const s of [-1, 1]) k.cyl('#2b2f38', 0.13, 0.17, 0.9, [s * 0.72, 0.95, 0.55], [H, 0, 0], 'metal'); k.cyl('#2b1a10', 0.42, 0.42, 0.1, [0, 1.42, -0.45]);
  },
  jet(k, c) {
    k.soft(c, 0.95, 0.6, 1.9, [0, 0.72, -0.1], [0, 0, 0], undefined, 0.06).cyl(c, 0.12, 0.52, 1.0, [0, 0.74, 1.3], [H, Math.PI / 4, 0], undefined, 4).box('#efe0c0', 0.97, 0.05, 1.92, [0, 0.85, -0.1]);
    for (const s of [-1, 1]) { k.box('#c08d4c', 1.0, 0.07, 0.85, [s * 0.85, 0.66, -0.15], [0, s * 0.3, 0]).box('#e8432e', 0.34, 0.09, 0.8, [s * 1.18, 0.67, -0.25], [0, s * 0.3, 0]).box('#c08d4c', 0.07, 0.75, 0.6, [s * 0.42, 1.25, -0.95], [-0.25, 0, -s * 0.15]).box('#2f7de0', 0.08, 0.25, 0.42, [s * 0.46, 1.55, -1.02], [-0.25, 0, -s * 0.15]); k.cyl('#b9bec8', 0.17, 0.2, 0.4, [s * 0.26, 0.72, -1.2], [H, 0, 0], 'metal'); for (let i = 0; i < 3; i++) k.cyl(i % 2 ? '#f5b81f' : '#e8432e', 0.001, 0.13, 0.4, [s * 0.485, 0.66 + (i % 2) * 0.12, 0.65 - i * 0.24], [-H, 0, 0], undefined, 4); }
    k.box('#b9bec8', 0.5, 0.02, 0.16, [0.1, 1.03, 0.5], [0, 0.4, 0]).box('#b9bec8', 0.16, 0.02, 0.5, [-0.2, 1.03, 0.6], [0, 0.4, 0]);
  },
  skate(k, c) {
    k.soft('#f7f2e6', 1.0, 0.2, 2.5, [0, 0.46, 0.05]).soft(c, 0.96, 0.7, 1.4, [0, 0.86, 0.55], [0.12, 0, 0], undefined, 0.32).ball(c, 0.48, [0, 0.74, 1.12], [1, 0.72, 0.9]).soft(c, 1.0, 1.0, 0.5, [0, 1.05, -0.95], [0, 0, 0], undefined, 0.22).soft('#ffd6ea', 1.06, 0.18, 0.56, [0, 1.52, -0.95], [0, 0, 0], undefined, 0.08);
    for (let i = 0; i < 4; i++) k.cyl('#3fe0d0', 0.045, 0.045, 0.62, [0, 1.17 - i * 0.05, 0.25 + i * 0.22], [0, i % 2 ? 0.4 : -0.4, H], undefined, 8); k.ball('#ffd21f', 0.17, [0, 0.55, 1.5]);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; k.box('#ffd21f', 0.04, 0.12, 0.3, [s * 0.5, 0.9 + Math.sin(a) * 0.1, 0.5 + Math.cos(a) * 0.1], [-a, 0, 0]); }
  },
  taco(k, c) {
    k.soft('#5a3a20', 1.1, 0.2, 2.2, [0, 0.42, 0]); for (const s of [-1, 1]) { k.add(new THREE.CylinderGeometry(1.12, 1.12, 0.12, 24, 1, false, 0, Math.PI).toNonIndexed(), c, [s * 0.5, 0.52, 0], [0, 0, H + s * 0.2], [1, 1, 1.12]); k.parts.toy.at(-1).deleteAttribute('uv'); }
    const f = ['#59b33c', '#e8432e', '#8a4a20', '#ffd21f', '#7ccb4e']; for (let i = 0; i < 13; i++) k.ball(f[i % 5], 0.19, [Math.sin(i * 2.4) * 0.26, 1.2 + Math.cos(i * 1.7) * 0.1, 0.25 + (i / 13) * 0.75], [1, 0.8, 1], undefined, 8);
    k.soft('#e8432e', 0.9, 0.24, 0.4, [0, 0.5, 1.2]).ball('#fff3d6', 0.12, [0.32, 0.56, 1.4]).ball('#fff3d6', 0.12, [-0.32, 0.56, 1.4]);
  },
};
const SEAT = { cart: 0.72, coop: 0.92, tub: 0.62, dog: 1.0, barrel: 1.12, jet: 0.82, skate: 0.78, taco: 0.85 };

export function kartModel(def, drv) {
  const root = new THREE.Group(), body = new THREE.Group(), k = new Kit(); BODIES[def.id](k, def.color); body.add(k.build()); root.add(body);
  const d = character(drv); d.position.set(0, SEAT[def.id] + Math.max(0, 1 - d.userData.rig.c.h) * 0.9, -0.42); if (d.userData.rig.c.h < 0.95) { const q = new Kit(); q.soft('#e8432e', 0.72, 0.24, 0.66, [0, d.position.y - 0.17, -0.42], undefined, undefined, 0.1).soft('#f5b81f', 0.66, 0.24, 0.6, [0, d.position.y - 0.39, -0.42], undefined, undefined, 0.1); body.add(q.build()); } /* short drivers get a booster cushion */ d.scale.setScalar(1.24); body.add(d);
  const big = def.id === 'barrel' || def.id === 'coop', r = big ? 0.42 : 0.36, x = big ? 0.92 : 0.8, front = [], w = wheel(r, 0.32, drv.helmet);
  const rear = new THREE.Group(); for (const s of [-1, 1]) { const m = w.build(); m.position.set(s * x, r, 0.86); m.rotation.order = 'YXZ'; root.add(m); front.push(m); const q = w.build(); q.position.set(s * x, 0, 0); rear.add(q); } rear.position.set(0, r, -0.86); root.add(rear);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.3, 10, 1, true).rotateX(-H).translate(0, 0, -0.65), new THREE.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })), flames = new THREE.Group();
  for (const s of [-1, 1]) { const f = fl.clone(); f.position.set(s * 0.35, 0.62, -1.15); flames.add(f); } flames.visible = false; flames.userData.mat = fl.material; root.add(flames);
  const bub = new THREE.Mesh(new THREE.SphereGeometry(1.75, 24, 16), new THREE.MeshStandardMaterial({ color: '#9fe8ff', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, depthWrite: false })); bub.position.y = 0.95; bub.visible = false; root.add(bub);
  const stars = dizzy(); stars.position.set(0, SEAT[def.id] + 1.75, -0.4); stars.visible = false; root.add(stars);
  // far version: everything baked into one mesh, a single draw call
  const lk = new Kit('toy', true); BODIES[def.id](lk, def.color); for (const l of Object.values(lk.parts)) for (const g of l) if (g.attributes.uv) g.deleteAttribute('uv'); const parts = Object.values(lk.parts).flat(), ld = character(drv, true); ld.position.copy(d.position); ld.scale.copy(d.scale); ld.updateMatrixWorld(true); ld.traverse((o) => { if (o.isMesh && o.visible) parts.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); });
  for (const s of [-1, 1]) for (const z of [-0.86, 0.86]) { const t = new Kit('toy', true); t.cyl('#1d1f26', r, r, 0.32, [s * x, r, z], [0, 0, H]); parts.push(t.geometry()); }
  const far = new THREE.Mesh(mergeGeometries(parts), MAT.toy); far.castShadow = true; far.visible = false; root.add(far); const near = [body, rear, ...front];
  return { root, far, near, body, driver: d, rig: d.userData.rig, stars, front, rear, flames, bub, r };
}

export const hen = () => { const k = new Kit(); k.ball('#fffaf0', 0.5, [0, 0.6, 0], [0.85, 0.9, 1.15]).ball('#fffaf0', 0.27, [0, 1.15, 0.42]).ball('#fffaf0', 0.3, [0, 0.85, -0.55], [0.6, 1, 0.7]); for (let i = -1; i <= 1; i++) k.ball('#e8432e', 0.09, [0, 1.42 - Math.abs(i) * 0.05, 0.42 + i * 0.11]); k.cyl('#f5b81f', 0.001, 0.1, 0.26, [0, 1.12, 0.76], [H, 0, 0]).torus('#22252e', 0.2, 0.05, [0, 1.2, 0.5], [0, 0, 0]); for (const s of [-1, 1]) k.ball('#7ce0ff', 0.09, [s * 0.1, 1.2, 0.62]).ball('#f0e6d0', 0.35, [s * 0.42, 0.65, -0.02], [0.3, 0.7, 1.1]).cyl('#f07a1f', 0.04, 0.04, 0.35, [s * 0.16, 0.14, 0]); k.cyl('#c93b2c', 0.13, 0.16, 0.6, [0, 0.95, -0.5], [H, 0, 0]); return k.build(); };
export const snowball = () => new Kit('matte').ball('#f6fbff', 0.7, [0, 0.7, 0]).ball('#dcebf7', 0.3, [0.35, 1.05, 0.3]).ball('#e6f1fa', 0.34, [-0.4, 0.6, 0.4]).build();
export const banana = () => { const k = new Kit(); for (let i = 0; i < 4; i++) { const a = i * H + 0.4; for (let q = 0; q < 4; q++) k.ball(q === 3 ? '#e0a81a' : '#ffd92e', 0.21 - q * 0.03, [Math.cos(a) * (0.1 + q * 0.22), 0.62 - q * q * 0.065, Math.sin(a) * (0.1 + q * 0.22)], [1, 0.75, 1], undefined, 9); } k.cyl('#ffe873', 0.12, 0.2, 0.5, [0, 0.8, 0], [0.12, 0, 0]).cyl('#7a5a1a', 0.05, 0.07, 0.16, [0, 1.1, 0.03]); return k.build(); };
export const stone = () => new Kit().ball('#8d97a5', 0.34, [0, 0.95, 0], [1, 0.85, 1.1], undefined, 8).ball('#b9c2cd', 0.16, [0.1, 1.12, 0.1], undefined, undefined, 7).build();
export const missile = () => { const k = new Kit(), r = '#e8322c'; k.cyl('#f7f2e6', 0.27, 0.27, 1.05, [0, 0.9, 0], [H, 0, 0]).ball(r, 0.27, [0, 0.9, 0.52], [1, 1, 1.9]).cyl(r, 0.28, 0.28, 0.14, [0, 0.9, 0.12], [H, 0, 0]).cyl('#3a4250', 0.2, 0.27, 0.16, [0, 0.9, -0.58], [H, 0, 0]); for (let i = 0; i < 4; i++) { const a = i * H + H / 2; k.soft(r, 0.07, 0.36, 0.42, [Math.sin(a) * 0.36, 0.9 + Math.cos(a) * 0.36, -0.42], [0, 0, -a]); } for (const s of [-1, 1]) k.ball('#ffffff', 0.1, [s * 0.13, 1.06, 0.62]).ball('#1d1f26', 0.055, [s * 0.13, 1.08, 0.7]).box('#1d1f26', 0.15, 0.035, 0.04, [s * 0.13, 1.17, 0.66], [0, 0, s * 0.4]); return k.build(); };

export const HAZARD = {
  gear() { const k = new Kit(); cog(k, '#e8b93a', 1.75, 1.0, 10, [0, 0, 0]); const g = k.build(), o = new THREE.Group(), r = new THREE.Group(); g.rotation.y = H; r.add(g); r.position.y = 1.75; o.add(r); o.userData.roll = r; return o; },
  spring() { const k = new Kit(); for (let i = 0; i < 7; i++) k.torus('#c3ccd8', 0.85, 0.13, [0, 0.3 + i * 0.3, 0], [H + 0.15, 0, 0], undefined, 'metal'); k.cyl('#8a94a3', 1.05, 1.15, 0.25, [0, 0.12, 0]).cyl('#e8432e', 1.1, 1.1, 0.5, [0, 2.4, 0]).ball('#e8432e', 1.0, [0, 2.75, 0], [1, 0.95, 1]); for (const s of [-1, 1]) k.ball('#ffffff', 0.27, [s * 0.36, 3.0, 0.8]).ball('#1d1f26', 0.14, [s * 0.36, 3.02, 1.02]).cyl('#f5b81f', 0.02, 0.14, 0.5, [s * 0.5, 3.75, 0], [0, 0, -s * 0.4]); k.ball('#5a1a20', 0.24, [0, 2.55, 0.92], [1.4, 0.7, 0.5]); return k.build(); },
  yeti() { const k = new Kit(), w = '#eef6ff', b = '#7fb4e6'; k.ball(w, 1.25, [0, 1.75, 0], [1, 1.15, 0.85], undefined, 20).ball(b, 0.8, [0, 1.6, 0.55], [1, 1.1, 0.75]).ball(w, 0.8, [0, 3.25, 0.15], undefined, undefined, 20).ball(b, 0.6, [0, 3.15, 0.45], [1, 0.9, 0.8]);
    for (const s of [-1, 1]) { k.ball('#ffffff', 0.17, [s * 0.24, 3.38, 0.92]).ball('#1d1f26', 0.09, [s * 0.22, 3.37, 1.06]).cyl(w, 0.32, 0.38, 1.7, [s * 1.35, 2.35, 0.1], [0, 0, s * 2.45]).ball(b, 0.4, [s * 1.9, 3.0, 0.1]).cyl(w, 0.42, 0.5, 0.9, [s * 0.55, 0.5, 0]).ball(b, 0.5, [s * 0.55, 0.18, 0.25], [1, 0.5, 1.4]).cyl('#d9c9a0', 0.001, 0.13, 0.5, [s * 0.5, 4.0, 0.1], [0, 0, -s * 0.4]); }
    k.ball('#5a1a20', 0.24, [0, 2.95, 0.88], [1.3, 0.75, 0.5]).box('#ffffff', 0.09, 0.14, 0.05, [0.13, 3.05, 1.0]).box('#ffffff', 0.09, 0.14, 0.05, [-0.13, 3.05, 1.0]); return k.build(); },
  crab() { const k = new Kit(), c = '#f0522f'; k.ball(c, 1.2, [0, 1.0, 0], [1.25, 0.7, 0.9], undefined, 20).ball('#ffb08a', 0.9, [0, 0.8, 0.45], [1.1, 0.55, 0.75]); for (const s of [-1, 1]) { k.cyl(c, 0.08, 0.1, 0.7, [s * 0.4, 1.9, 0.4]).ball('#ffffff', 0.25, [s * 0.4, 2.3, 0.45]).ball('#1d1f26', 0.13, [s * 0.4, 2.32, 0.64]).cyl(c, 0.16, 0.2, 0.9, [s * 1.6, 1.4, 0.5], [0, 0, -s * 0.9]).ball(c, 0.55, [s * 2.05, 1.95, 0.6], [0.8, 1.1, 0.6]).box('#8a2412', 0.12, 0.6, 0.72, [s * 2.05, 2.4, 0.6]); for (let i = 0; i < 3; i++) k.cyl(c, 0.07, 0.11, 1.1, [s * 1.35, 0.45, -0.5 + i * 0.45], [0, 0, s * 0.95]); } k.torus('#5a1a20', 0.3, 0.05, [0, 1.05, 1.05], [0.1, 0, Math.PI], Math.PI); return k.build(); },
  boulder() { const k = new Kit('matte'); k.add(new THREE.DodecahedronGeometry(1.9, 1), '#8d8a7a', [0, 0, 0]); k.parts.matte.at(-1).deleteAttribute('uv'); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - (i / 8) * 2, r = Math.sqrt(1 - y * y); k.ball('#5f8f3a', 0.62, [Math.cos(a) * r * 1.55, y * 1.55, Math.sin(a) * r * 1.55], [1, 1, 1], undefined, 8); } const g = k.build(), o = new THREE.Group(); g.position.y = 1.85; o.add(g); o.userData.roll = g; return o; },
  drum() { const k = new Kit(); k.cyl('#c9302c', 1.5, 1.5, 2.4, [0, 0, 0], [0, 0, H], undefined, 24); for (const s of [-1, 1]) { k.cyl('#fbeecb', 1.42, 1.42, 0.1, [s * 1.23, 0, 0], [0, 0, H], undefined, 24).torus('#e8b93a', 1.48, 0.1, [s * 1.18, 0, 0], [0, H, 0], undefined, 'metal'); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.ball('#e8b93a', 0.09, [s * 0.95, Math.cos(a) * 1.5, Math.sin(a) * 1.5], undefined, 'metal', 8); } } const g = k.build(), o = new THREE.Group(); g.position.y = 1.5; o.add(g); o.userData.roll = g; return o; },
};

export function boxGeometry() { const k = new Kit(), S = 0.78; for (const a of [-S, S]) for (const b of [-S, S]) k.box('#fff3d6', 2 * S + 0.16, 0.16, 0.16, [0, a, b]).box('#fff3d6', 0.16, 2 * S + 0.16, 0.16, [a, 0, b]).box('#fff3d6', 0.16, 0.16, 2 * S + 0.16, [a, b, 0]); k.ball('#ffd21f', 0.34, [0, 0, 0], [1, 1, 1]); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; k.cyl('#ffd21f', 0.001, 0.2, 0.45, [Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0], [0, 0, -a], undefined, 6); } return k.geometry(); }
export function coinGeometry() { const k = new Kit(); k.cyl('#ffc91f', 0.5, 0.5, 0.14, [0, 0, 0], [H, 0, 0], undefined, 18).cyl('#e09a10', 0.34, 0.34, 0.17, [0, 0, 0], [H, 0, 0], undefined, 14).box('#ffe27a', 0.1, 0.36, 0.2, [0, 0, 0]); return k.geometry(); }
