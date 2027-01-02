import * as THREE from 'three';
import { Kit } from './kit.js';
import { mesh, has } from './models3d.js';
const H = Math.PI / 2, V = THREE.Vector3;
/**
 * The drivers, each with their own outline and one moving signature (scarf, puffs, propeller, cape...).
 * Local space: +z forward, +x the driver's left. The head group pivots at the neck; `x` parts are animated in animate().
 */
const GLASS = new THREE.MeshStandardMaterial({ color: '#bfefff', transparent: true, opacity: 0.26, roughness: 0.05, metalness: 0.2, depthWrite: false });
const WATER = GLASS.clone(); WATER.color.set('#6fd0f8'); WATER.opacity = 0.34;
const C = { // proportions and which parts move; the shapes themselves come from art/drivers.py
  mowgli: { w: 1, h: 1, eye: 0.045 }, mads: { w: 0.9, h: 0.84, eye: 0.045, tip: [0.04, 0.46, 0.02] }, luna: { w: 0.88, h: 0.86, eye: 0.15, earAt: [0.19, 0.33, -0.02] }, robot: { w: 1.02, h: 0.98, eye: 0.17 },
  trex: { w: 1.12, h: 1.08, eye: 0.3 }, chicken: { w: 1.12, h: 0.86, eye: 0.16, wing: true, tip: [0, 0.39, 0.02] }, nick: { w: 1.12, h: 1.1, eye: 0.045, prop: [0, 0.57, -0.03] }, patrick: { w: 1, h: 1.14, eye: 0.045, tip: [0.29, 0.33, 0.02], hairAt: [0, 0.08, -0.27] },
  adam: { w: 1.28, h: 1.06, eye: 0.045 }, bluejay: { w: 0.92, h: 0.94, eye: 0.13, wing: true, glass: 0.6, capeAt: [0, 0.32, -0.22] }, bear: { w: 1.12, h: 0.92, eye: 0.12, earAt: [0.25, 0.34, -0.02] },
  sarah: { sway: 0.28, w: 0.95, h: 1.02, eye: 0.045, hairAt: [0, 0.1, -0.27] }, naomi: { sway: 0.32, w: 0.94, h: 1, eye: 0.045, tip: [-0.015, 0.61, -0.075], hairAt: [0, 0.08, -0.27], capeAt: [0, 0.5, -0.2] },
  horse: { sway: 0.5, w: 1.08, h: 1.02, eye: 0.17, earAt: [0.12, 0.37, -0.04], hairAt: [0, 0.1, -0.2] }, grandpa: { w: 1.06, h: 0.96, eye: 0.045, tip: [0.02, 0.47, -0.07] },
  iver: { w: 0.9, h: 0.95, eye: 0.045, tip: [0, 0.5, -0.15] }, elias: { w: 0.92, h: 0.88, eye: 0.045 }, olive: { w: 0.86, h: 0.87, eye: 0.045 }, emerson: { w: 1.04, h: 1.02, eye: 0.04 }, pearson: { w: 0.98, h: 1.08, eye: 0.045 }, tyler: { w: 1.06, h: 1.12, eye: 0.045 }, serge: { w: 1.16, h: 1.06, eye: 0.045 }, dave: { w: 0.99, h: 1.07, eye: 0.045 },
  matt: { w: 1, h: 1.09, eye: 0.045, tip: [0, 0.3, 0.3] },
};
function star(k, c, p, r, flat) { const g = new THREE.CylinderGeometry(1, 1, 1, 10).toNonIndexed(), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), l = Math.hypot(x, z); if (l < 0.1) continue; const n = Math.round((Math.atan2(x, z) / 6.283 + 1) * 10) % 2, q = n ? 0.46 : 1; a.setX(i, x * q); a.setZ(i, z * q); } g.computeVertexNormals(); g.deleteAttribute('uv'); k.add(g, c, p, flat ? [0, 0, 0] : [H, 0, 0], [r, 0.04, r]); }
/** Build a driver from its Blender parts. */
export function character(d, stand = false) {
  const c = C[d.id], g = new THREE.Group(), P = (n, sh) => mesh(`${d.id}.${n}`, null, sh), grp = (...m) => { const q = new THREE.Group(); q.add(...m); return q; }, rig = { c, x: {}, id: d.id };
  const torso = grp(P(stand ? 'stand' : 'body')), head = grp(P('head')); torso.scale.set(c.w, c.h, c.w); head.position.set(0, 0.784 * c.h + 0.02, 0.02); g.add(torso, head);
  if (has(d.id + '.eyes')) { rig.eyes = P('eyes', false); rig.eyes.position.y = c.eye; head.add(rig.eyes); } if (has(d.id + '.smile')) { rig.smile = P('smile', false); rig.open = P('open', false); rig.open.visible = false; head.add(rig.smile, rig.open); }
  if (c.glass) { const m = new THREE.Mesh(new THREE.SphereGeometry(c.glass, 32, 20, 0, Math.PI * 2, 0.42, Math.PI - 0.42), WATER); m.position.y = 0.1; m.renderOrder = 3; const rim = new THREE.Mesh(new THREE.TorusGeometry(c.glass * Math.sin(0.42), 0.022, 8, 32).rotateX(H), GLASS); rim.position.y = 0.1 + c.glass * Math.cos(0.42); rim.renderOrder = 4; head.add(m, rim); }
  rig.arms = [1, -1].map((s) => { const k = s > 0 ? 'L' : 'R', tube = P('arm' + k, false), hand = P('hand' + k, false), arm = grp(tube, hand); arm.position.set(s * 0.26 * c.w, 0.46 * c.h, 0.03); g.add(arm); return { arm, tube, hand, s, p: new V(s * 0.2, 0.28, 0.54), t: new V() }; });
  const wheel = grp(mesh('drv.wheel', null, false)); wheel.position.set(0, 0.28, 0.58); wheel.rotation.x = -0.45; if (!stand) g.add(wheel); rig.wheel = wheel; const x = rig.x;
  for (const [n, k] of [['scarf', 4], ['tail', 3], ['ears', 2], ['feet', 2], ['tip', 1], ['prop', 1], ['hair', 1], ['cape', 1], ['ant', 1], ['jaw', 1], ['wag', 1]]) if (has(`${d.id}.${n}0`) && !(stand && n === 'feet')) x[n] = Array.from({ length: k }, (_, i) => grp(P(n + i, n === 'tail' || n === 'hair' || n === 'cape')));
  const put = (m, to, a) => { m.position.set(...a); to.add(m); }, chain = (l, a, b) => { let par = g; l.forEach((m, i) => { put(m, par, i ? b : a); par = m; }); }, two = (l, to, [a, y, z]) => l.forEach((m, i) => put(m, to, [(i ? 1 : -1) * a, y, z]));
  if (x.scarf) chain(x.scarf, [0.1, 0.56, -0.16], [0, 0, -0.24]); if (x.tail) chain(x.tail, [0, 0.14, -0.32], [0, 0.02, -0.24]); if (x.ears) two(x.ears, head, c.earAt); if (x.feet) two(x.feet, g, [0.38, 0.22, 0.86]);
  if (x.jaw) put(x.jaw[0], head, [0, 0, 0.02]); if (x.wag) put(x.wag[0], g, [0, 0.12, -0.3]); if (x.prop) put(x.prop[0], head, c.prop); if (x.tip) put(x.tip[0], head, c.tip); if (x.hair) put(x.hair[0], head, c.hairAt); if (x.cape) put(x.cape[0], g, c.capeAt); if (x.ant) put(x.ant[0], head, [0.16, 0.44, -0.05]);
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
  if (s.move) { const m = s.move; L.t.set(...m.L); R.t.set(...m.R); hx = m.hx ?? 0; hy = m.hy ?? 0; hz = m.hz ?? 0; tx = m.tx ?? 0; tz = 0; open = !!m.open; }
  else if (s.hit) { hz = S(17) * 0.45; hx = S(13) * 0.25; up(L, 0.95, S(19)); up(R, 0.95, S(19, 1.5)); open = true; eye = 0.25; }
  else if (s.done === 'win') { up(L, 1.35, S(9)); up(R, 1.35, S(9, 1.3)); hz = S(4.5) * 0.18; hx = -0.18; ty = Math.abs(S(5.5)) * 0.14; open = S(3) > -0.4; }
  else if (s.done === 'lose') { hx = 0.42 + S(1.6) * 0.04; hz = S(1.3) * 0.08; up(L, 0.2); up(R, 0.2); L.t.z = R.t.z = 0.4; eye = 0.55; }
  else if (s.done) { up(R, 1.25, S(8)); hz = S(3) * 0.12; open = S(2) > 0; }
  else if (s.air) { up(L, 1.3, S(14)); up(R, 1.3, S(14, 2)); hx = -0.25; open = true; ty = 0.05; }
  else if (s.act === 'throw') { const u = s.u; R.t.set(-0.42, (1.15 - u * 0.5) * h, s.back ? 0.35 - u * 0.95 : -0.3 + u * 1.05); hx = 0.05; tx = -0.12 + u * 0.3; open = u > 0.35; if (s.back) hy = 1.2; }
  else if (s.act === 'cheer') { up(R, 1.35, S(16)); hz = S(10) * 0.14; open = true; }
  else if (s.boost) { hx = -0.24; tx = -0.16; open = true; }
  else if (s.drift) { const o = s.drift > 0 ? L : R; if (r.id !== 'robot') o.t.set(o.s * 0.62, 0.72 * h + S(12) * 0.03, 0.05); }
  else if (s.idle) { hy = S(0.9) * 0.45; hz = S(1.3) * 0.07; if (S(0.55) > 0.45) { up(R, 1.2, S(10)); open = true; } ty = S(2.4) * 0.012; }
  if (s.look && !s.hit && !s.done) hy = s.look; if (s.lookBack) hy = 2.3;
  const hd = r.head.rotation; hd.x = damp(hd.x, hx, 12, dt); hd.y = damp(hd.y, hy, 9, dt); hd.z = damp(hd.z, hz, 12, dt); r.g.rotation.x = damp(r.g.rotation.x, tx, 8, dt); r.g.rotation.z = damp(r.g.rotation.z, tz, 9, dt); r.lift = damp(r.lift ?? 0, ty + (s.done === 'win' && !s.move ? 0.12 : 0), 12, dt); r.torso.position.y = r.lift; r.torso.scale.y = h * (1 + S(3) * 0.012 + bob); r.head.position.y = 0.8 * h * 0.98 + 0.02 + r.lift + bob;
  if (c.wing && (s.air || s.hit || s.done === 'win' || (s.idle && open))) for (const a of r.arms) { a.t.x = a.s * 0.62; a.t.y += S(26) * 0.2; } // flapping
  for (const a of r.arms) { a.p.lerp(a.t, 1 - Math.exp(-15 * dt)); a.arm.position.y = 0.46 * h + r.lift; A.copy(a.p).sub(a.arm.position); const l = A.length(); a.arm.quaternion.setFromUnitVectors(Z, A.multiplyScalar(1 / l)); a.tube.scale.z = l; a.hand.position.z = l; }
  r.blink -= dt; if (r.blink < 0) r.blink = 1.6 + Math.random() * 3.2; if (r.eyes) r.eyes.scale.y = Math.max(0.12, r.blink < 0.11 ? 0.1 : eye); if (r.open) { r.open.visible = open; r.smile.visible = !open; }
  if (x.jaw) x.jaw[0].rotation.x = damp(x.jaw[0].rotation.x, open ? 0.62 + S(22) * 0.05 : 0.1 + Math.max(0, S(1.7)) * 0.08, 14, dt);
  // signatures
  if (x.scarf) x.scarf.forEach((m, i) => { m.rotation.x = (i ? 0.1 : -0.75) * (1 - Math.min(1, wind)) * -1 + S(9 + wind * 9, -i * 1.1) * (0.1 + wind * 0.16); m.rotation.y = S(7 + wind * 5, -i * 0.9) * (0.08 + wind * 0.2) + st * 0.18; });
  if (x.prop) x.prop[0].rotation.y += dt * (2 + sp * 22 + (s.boost ? 22 : 0)); if (x.tip) { x.tip[0].rotation.x = -0.12 - wind * 0.35 + S(8) * 0.07 * (0.4 + wind); x.tip[0].rotation.z = S(5) * 0.08 - st * 0.25; }
  if (x.hair) { x.hair[0].rotation.x = wind * (c.sway ?? 0.7) + S(8) * 0.08 * (0.3 + wind); x.hair[0].rotation.z = S(6) * 0.06 - hd.z * 0.5; } if (x.cape) { x.cape[0].rotation.x = -1.15 * (1 - Math.min(1, wind * 0.9)) + S(13) * 0.1 * (0.3 + wind); x.cape[0].rotation.z = S(7) * 0.08 * wind; }
  if (x.ears) x.ears.forEach((m, i) => { m.rotation.x = -wind * 0.55 + S(10, i * 1.4) * 0.14 * (0.3 + wind) + (r.lift ?? 0); m.rotation.z = -hd.z * 0.6 + (i ? -1 : 1) * Math.max(0, S(0.8, i * 2) - 0.8) * 1.2; });
  if (x.wag) { x.wag[0].rotation.set(-0.7, 0, S(s.done === 'lose' ? 2 : 13) * (s.done === 'lose' ? 0.1 : 0.7)); }
  if (x.feet) x.feet.forEach((m, i) => { const e = i ? 1 : -1; m.rotation.set(-0.32 + S(3, i) * 0.05, 0, e * (-0.2 - (s.done === 'win' ? Math.abs(S(7, i)) * 0.5 : 0)) + S(s.air || s.hit ? 20 : 2.2, i * 1.7) * (s.air || s.hit ? 0.35 : 0.07)); });
  if (x.ant) { x.ant[0].rotation.z = -hd.z * 1.4 - st * 0.35 + S(18) * 0.05 * (0.4 + wind); x.ant[0].rotation.x = -wind * 0.3; } if (x.tail) x.tail.forEach((m, i) => { m.rotation.y = S(5 + sp * 5, -i * 0.8) * 0.28 + st * 0.2; m.rotation.x = 0.12 + S(6, -i) * 0.05; });
}
/** Ring of stars shown while a driver is dizzy. */
export function dizzy() { const k = new Kit('glow'); for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283; star(k, i % 2 ? '#ffffff' : '#ffd21f', [Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55], 0.13); } return k.build(false); }
