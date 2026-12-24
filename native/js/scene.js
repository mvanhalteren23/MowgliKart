// Scenes: reuses the shared game's posing, cameras and events, and describes the result to the renderer.
import * as THREE from 'three';
import { View } from '../../src/view/view.js';
import { World, THEMES } from '../../src/view/world.js';
import { Kit, MAT } from '../../src/view/kit.js';
import { kartModel, HAZARD, boxGeometry, coinGeometry } from '../../src/view/models.js';
import { pose } from '../../src/view/characters.js';
import { MODEL, mesh, BALLOONS, close } from './models3d.js';
import { Plot } from './scenery.js';
import { skyAt } from './sky.js';
import { Giant } from './giants.js';
import { px, makeKinds, rails } from './physics.js';
const K = { lit: 0, road: 1, verge: 2, ground: 3, board: 4, belt: 5, cloud: 6, ridge: 7, glow: 8, model: 9, grass: 10, sea: 11, pad: 12, pool: 13, sign: 14, glass: 15, flame: 16, bubble: 17, leaf: 18, puddle: 19, scene: 20, foliage: 21 };
const lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b]; }, all = 256 * 15;

/** Give a script-built shape to the renderer the first time it is drawn. */
const kinds = new Map();
function look(m) { let k = kinds.get(m); if (k) return k; const c = m.color ? [m.color.r, m.color.g, m.color.b] : [1, 1, 1]; k = m === MODEL ? { kind: K.model, c, a: 1, cast: 1 } : m === MAT.glow ? { kind: K.glow, c: [1, 1, 1], a: 1 } : m.blending === THREE.AdditiveBlending ? { kind: K.flame, c, a: 1, see: 1, live: m } : m.transparent ? { kind: m.opacity > 0.27 && m.opacity < 0.29 ? K.bubble : K.glass, c, a: m.opacity, see: 1, em: m.emissiveIntensity > 0 && m.emissive?.b > 0.5 ? 0.6 : 0 } : { kind: K.lit, c: m.vertexColors ? [1, 1, 1] : c, a: 1, cast: 1, rough: m.isMeshLambertMaterial ? 0.85 : m.roughness ?? 0.6, metal: m.metalness ?? 0, em: m.emissiveIntensity && m.emissive?.r > 0 ? 0.12 : 0 }; kinds.set(m, k); return k; }
function send(g, k) {
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, N8 = new Int8Array(p.count * 4), T = new Uint8Array(p.count * 4), na = n?.array, ca = c?.array; const cut = k.kind === K.flame ? new Float32Array(p.count) : null;
  for (let i = 0; i < p.count; i++) { if (na) { N8[i * 4] = na[i * 3] * 127; N8[i * 4 + 1] = na[i * 3 + 1] * 127; N8[i * 4 + 2] = na[i * 3 + 2] * 127; } for (let j = 0; j < 3; j++) T[i * 4 + j] = ca ? Math.sqrt(Math.min(1, ca[i * 3 + j])) * 255 : 255; T[i * 4 + 3] = (k.rough ?? 0.5) * 255; if (cut) cut[i] = p.array[i * 3 + 2] / 1.3; }
  let ix = g.index ? new Uint32Array(g.index.array) : null; if (!ix) { ix = new Uint32Array(p.count); for (let i = 0; i < p.count; i++) ix[i] = i; } if (marked) late.push(g); return (g.gid = N.mesh(p.array, N8, T, null, ix, null, cut, k.metal ?? 0, 0));
}

// ---------- moving things are written into one flat list: mesh, flags, 3x4 matrix, tint, kind and extras
const DL = new Float32Array(22 * 6000); let dn = 0;
function put(gid, flags, e, c, a, kind, em = 0, sp = 0) { const o = dn++ * 22; if (o + 22 > DL.length) { dn--; return; } DL[o] = gid; DL[o + 1] = flags; DL[o + 2] = e[0]; DL[o + 3] = e[4]; DL[o + 4] = e[8]; DL[o + 5] = e[12]; DL[o + 6] = e[1]; DL[o + 7] = e[5]; DL[o + 8] = e[9]; DL[o + 9] = e[13]; DL[o + 10] = e[2]; DL[o + 11] = e[6]; DL[o + 12] = e[10]; DL[o + 13] = e[14]; DL[o + 14] = c[0]; DL[o + 15] = c[1]; DL[o + 16] = c[2]; DL[o + 17] = a; DL[o + 18] = kind; DL[o + 19] = 0; DL[o + 20] = em; DL[o + 21] = sp; }
function collect(o, mask, ghost, parent) {
  if (!o.visible) return; o.updateMatrix(); if (parent) o.matrixWorld.multiplyMatrices(parent, o.matrix); else o.matrixWorld.copy(o.matrix);
  if (o.isMesh && o.geometry.gid !== 0) { const k = look(o.material), gid = o.geometry.gid ?? send(o.geometry, k); if (k.live) { k.c[0] = k.live.color.r; k.c[1] = k.live.color.g; k.c[2] = k.live.color.b; }
    if (mask) put(gid, mask + (k.see ? 4 : 0) + (k.cast && !k.see ? 1 : 0) + (k.see || k.kind === K.lit ? 2 : 0), o.matrixWorld.elements, k.c, k.a, k.kind, k.em ?? 0); if (ghost && !k.see) put(gid, ghost + 6, o.matrixWorld.elements, [0.55, 0.7, 0.85], 0.1, K.glass, -1); }
  const l = o.children; for (let i = 0; i < l.length; i++) collect(l[i], mask, ghost, o.matrixWorld);
}

// ---------- sparks and smoke: scripts say where, the renderer flies them
const SP = new Float32Array(18 * 2048); let sn = 0; const tint = new Map(), C = new THREE.Color();
export class Fx {
  puff(x, y, z, o) { if (sn >= 2048) return; let c = tint.get(o.color); if (!c) { C.set(o.color); tint.set(o.color, (c = [C.r, C.g, C.b])); } const i = sn++ * 18, g = o.glow ?? 1; SP[i] = x; SP[i + 1] = y; SP[i + 2] = z; SP[i + 3] = c[0] * g; SP[i + 4] = c[1] * g; SP[i + 5] = c[2] * g; SP[i + 6] = o.a ?? 1; SP[i + 7] = o.size; SP[i + 8] = o.life; SP[i + 9] = o.vx ?? 0; SP[i + 10] = o.vy ?? 0; SP[i + 11] = o.vz ?? 0; SP[i + 12] = o.spread ?? 0; SP[i + 13] = o.flat ?? 1; SP[i + 14] = o.g ?? 0; SP[i + 15] = o.drag ?? 0; SP[i + 16] = o.grow ?? 0; SP[i + 17] = o.jit ?? 0; }
  burst(n, x, y, z, o) { const many = Array.isArray(o.color); for (let i = 0; i < n; i++) this.puff(x, y, z, many ? { ...o, color: o.color[i % o.color.length] } : o); }
  update() {}
}

// ---------- the course: scenery comes ready-made from file, only boxes, coins and hazards are alive
const LOOK = { // how each theme is lit; the shapes and paint stay the same
  snow: { sunI: 2.35, expo: 0.84, wet: 0, mist: 0.08, spec: 0.8, h: [0.5, 0.34] }, beach: { sunI: 2.7, expo: 0.84, wet: 0, mist: 0.02, spec: 0.8, h: [0.5, 0.36] }, jungle: { sunI: 2.9, expo: 0.92, wet: 0, mist: 0.2, spec: 0.7, h: [0.44, 0.36] }, night: { sunI: 1.15, expo: 1.08, wet: 0.9, mist: 0.3, spec: 1, h: [0.36, 0.32] }, robot: { sunI: 1.9, expo: 0.95, wet: 0, mist: 0.12, spec: 1, h: [0.5, 0.36] },
};
let boxG, coinG, glassG, marked = false, sea = null; const late = []; /* shapes sent after a course loaded: the next course reuses their slots, so they must be sent again */ const live = (g, rough, metal) => send(g, { kind: K.lit, rough, metal });
const GREEN = { snow: 0, beach: 1.1, jungle: 2.2, night: 1.3, robot: 0 };
class Course {
  constructor(track, def, mirror, lv) {
    if (!marked) { marked = true; boxG = live(boxGeometry(), 0.3, 0); coinG = live(coinGeometry(), 0.2, 1); glassG = live(new THREE.BoxGeometry(1.5, 1.5, 1.5), 0.1, 0); for (const h of Object.values(HAZARD)) h().traverse((o) => { if (o.isMesh) o.geometry.gid ?? send(o.geometry, look(o.material)); }); Course.grass = tuft(); Course.big(); N.mark(); close(); }
    N.pclear(); N.reset(); for (const g of late) g.gid = undefined; late.length = 0; this.live = lv; this.T = track; kindsCourse(this, def, mirror); this.th = THEMES[track.def.theme]; this.haz = track.hazards.map((h) => HAZARD[h.kind]()); this.root = new THREE.Group(); if (this.haz.length) this.root.add(...this.haz);
    const inst = (gid, flags, kind, c, a, em) => ({ instanceMatrix: {}, setMatrixAt: (i, M) => { if (M.elements[0] * M.elements[0] + M.elements[2] * M.elements[2] > 1e-4) put(gid, all + flags, M.elements, c, a, kind, em); } });
    this.boxes = inst(boxG, 3, K.lit, [1, 1, 1], 1, 0.35); this.glass = inst(glassG, 6, K.glass, [0.02, 0.57, 0.48], 0.2, 0.25); this.coins = inst(coinG, 3, K.lit, [1, 1, 1], 1, 0.35); this.crowd = { setMatrixAt() {}, instanceMatrix: {}, frustumCulled: true }; this.seats = []; this.balloons = []; this.padMat = { uniforms: { t: {} } }; this.sun = {}; this.own = [];
  }
  update(t, dt, fx) { World.prototype.update.call(this, t, dt, fx); collect(this.root, all, 0, null); }
  /** Shapes for the big rolling things, sent once. */
  static big() { const e = {}, one = (n, look = {}) => { const g = HAZARD[n](), l = []; g.updateMatrixWorld(true); g.traverse((o) => o.isMesh && l.push(o)); return { ...look, l }; };
    const bake = (f, rough, metal, l = K.lit) => { const k = new Kit('matte'); f(k); const g = k.geometry(); live(g, rough, metal); return { gid: g.gid, look: l }; }; Course.lamp = bake((k) => k.cyl('#39404d', 0.09, 0.12, 4.6, [0, 2.3, 0], undefined, undefined, 8).cyl('#39404d', 0.06, 0.06, 1.2, [0, 4.55, 0.5], [Math.PI / 2, 0, 0], undefined, 7).cyl('#23272f', 0.1, 0.34, 0.22, [0, 4.48, 1.1], undefined, undefined, 12), 0.5, 0.3); Course.bulb = bake((k) => k.ball('#ffffff', 0.24, [0, 4.36, 1.1], [1, 0.7, 1]), 0.5, 0, K.glow);
    e.snowball = { gid: mesh('roll.snow.0').geometry.gid, look: K.model }; e.rock = { gid: mesh('roll.rock.0').geometry.gid, look: K.model };
    e.barrel = { gid: mesh('roll.barrel.0').geometry.gid, look: K.model }; e.marble = bake((k) => { k.ball('#c3ccd8', 1.1, [0, 0, 0], undefined, undefined, 26).ball('#e8432e', 1.104, [0, 0, 0], [1, 0.22, 1], undefined, 26); }, 0.12, 0.8); e.beachball = { gid: mesh('props.ball').geometry.gid, look: K.model };
    const g = new THREE.Group(); makeKinds(e); void g; void one; }
}
function tuft() { // three bent blades; the shader sways, colours and fades them
  const P = [], I = [], U = [], n = []; for (let b = 0; b < 5; b++) { const a = b * 1.257 + 0.3, dx = Math.cos(a), dz = Math.sin(a), ox = Math.cos(a * 2.3) * 0.16, oz = Math.sin(a * 2.9) * 0.16, w = 0.055, h = 0.75 + 0.25 * Math.sin(b * 2.1), s = P.length / 3; for (const [q, y, l] of [[w, 0, 0], [w * 0.7, h * 0.5, 0.1], [0, h, 0.32]]) for (const e of q ? [-1, 1] : [0]) { P.push(ox - dz * e * q + dx * l, y, oz + dx * e * q + dz * l); U.push(0, y); n.push(dx * 90, 60, dz * 90, 0); } I.push(s, s + 1, s + 2, s + 2, s + 1, s + 3, s + 2, s + 3, s + 4); }
  return N.mesh(new Float32Array(P), new Int8Array(n), null, null, new Uint32Array(I), new Float32Array(U), null, 0, 0);
}
function kindsCourse(self, def, mirror) {
  let t9 = N.now(); const T0 = (n) => { const t = N.now(); N.log(`  ${n} ${(t - t9).toFixed(0)} ms`); t9 = t; };
  const b = N.read(`course_${def.id}${mirror ? '_m' : ''}.bin`), l = new DataView(b).getUint32(0, true), h = JSON.parse(N.str(b, 4, l)), B = 4 + l, theme = h.theme, th = h.th, L = LOOK[theme], ids = new Map(); const F = ([o, n]) => new Float32Array(b, B + o, n), U8 = ([o, n]) => new Uint8Array(b, B + o, n), U32 = ([o, n]) => new Uint32Array(b, B + o, n), tex = h.texs.map((t) => N.tex(U8(t))), ground = [], verge = [], seen = new Set(), LV = self.live, T = self.T, trees = [], zones = LV?.zones ?? []; const mid = zones.map((q) => T.point((q.s + q.e) / 2, 0)); const inZone = (x, z) => { for (const [n, q] of zones.entries()) { if (Math.abs(x - mid[n].x) + Math.abs(z - mid[n].z) > 90) continue; const [i] = T.nearest(x, z), o = {}; T.locate(x, z, i, o); if (Math.abs(o.lat - q.side * (T.limit + 0.15)) < 1.2 && T.delta(q.s, o.s) > 0 && T.delta(q.s, o.s) < q.e - q.s) return true; } return false; };
  const plot = new Plot(theme, trees, h.center);
  for (const it of h.items) {
    if (it.kind === 'ridge') continue; if (it.tag?.startsWith('plant')) { plot.plants(+it.tag.slice(5), F(it.m)); continue; } if (!it.g && it.anim === 2) { if (it.ic) plot.crowd(h.seats, U8(it.ic)); continue; } if (!it.g && it.anim === 3) { plot.balloon(F(it.m), it.av[0]); continue; }
    const g = it.g; if (it.kind === 'sea') { sea = self; const n = 150, S = 1500, P = new Float32Array((n + 1) ** 2 * 3), I = new Uint32Array(n * n * 6); let q = 0; const cv = (u) => Math.sign(u) * (Math.abs(u) * 0.25 + 0.75 * u * u); for (let z = 0; z <= n; z++) for (let x = 0; x <= n; x++) { P[q++] = h.center[0] + cv((x / n) * 2 - 1) * S / 2; P[q++] = 0.6; P[q++] = h.center[1] + cv((z / n) * 2 - 1) * S / 2; } q = 0; for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) { const a = z * (n + 1) + x; I.set([a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2], q); q += 6; } N.fixed(N.mesh(P, null, null, null, I, null, null, 0, 0), new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]), null, K.sea, 0, 0, 0, 1, 1, 1, 4 + 2); continue; }
    const key = g?.p[0]; let id = ids.get(key); if (g && id === undefined) { id = N.mesh(F(g.p), new Int8Array(b, B + g.n[0], g.n[1]), U8(g.c), null, U32(g.i), g.u ? F(g.u) : null, g.k ? F(g.k) : null, it.metal, 0); ids.set(key, id); } if (it.kind === 'ground') ground.push(g); if (it.kind === 'verge' && theme === 'jungle' && !seen.has(key)) { seen.add(key); const cut = g.k && F(g.k), ix = U32(g.i), keep = []; for (let i = 0; i < ix.length; i += 3) if (!cut || cut[ix[i]] > 0.2) keep.push(ix[i], ix[i + 1], ix[i + 2]); verge.push([g, new Uint32Array(keep)]); }
    const many = it.m[1] > 12 && it.kind === 'lit' && it.cast && theme !== 'robot' && !it.ic; let kind = K[it.kind]; if (many) kind = K.leaf; const see = ['pad', 'pool', 'sign'].includes(it.kind), two = see || ['road', 'verge', 'belt', 'grass'].includes(it.kind) || many, cast = it.cast || ['ground', 'board'].includes(it.kind) ? 1 : 0, sp = it.anim === 1 ? 20 + it.av[0] : it.anim === 2 ? 2 : it.anim === 3 ? 3 : 0, wall = it.kind === 'lit' && it.ic;
    let M12 = F(it.m), IC = it.ic ? U8(it.ic) : null; if (wall && !it.cast && !it.anim && zones.length) { const keep = []; for (let i = 0; i < M12.length / 12; i++) if (!inZone(M12[i * 12 + 3], M12[i * 12 + 11])) keep.push(i); if (keep.length < M12.length / 12) { const a = new Float32Array(keep.length * 12), c = new Uint8Array(keep.length * 4); keep.forEach((j, i) => { a.set(M12.subarray(j * 12, j * 12 + 12), i * 12); c.set(IC.subarray(j * 4, j * 4 + 4), i * 4); }); M12 = a; IC = c; } if (!keep.length) continue; }
    if (it.tag === 'wall') { plot.walls(M12, IC); continue; }
    if (LV && ['road', 'verge', 'belt', 'ground', 'board'].includes(it.kind)) { if (g.k) N.pground(F(g.p), U32(g.i), 0, F(g.k)); else N.pground(F(g.p), U32(g.i)); }
    if (LV && many) for (let i = 0; i < M12.length; i += 12) trees.push([M12[i + 3], M12[i + 11], 0.55 * Math.hypot(M12[i], M12[i + 4], M12[i + 8])]);
    N.fixed(id, M12, IC, kind, it.t >= 0 ? tex[it.t] : 0, 0, sp, 1, 1, 1, (cast || wall ? 1 : 0) + (two ? 2 : 0) + (see ? 4 : 0));
  }
  plot.finish(h, th); T0('meshes'); const D = GREEN[theme]; if (D) { const pts = []; const T = self.track ?? null; let blades = 0; for (const g of ground) blades += N.grass(Course.grass, F(g.p), U8(g.c), U32(g.i), Course.pts, D, theme === 'beach' ? 0.6 : 0.78, 82, theme === 'beach' ? 1 : 0); for (const [g, ix] of verge) blades += N.grass(Course.grass, F(g.p), U8(g.c), ix, Course.tar, 3.2, 0.3, 46, 1, 1.0); N.log(`grass tufts ${blades}`); }
  self.lamps = h.lamps; self.minY = h.center[4] - 2; self.bulbs = [];
  if (LV) { // puddles, street lamps, and then the physical world
    const n = 8; for (const p of LV.puddles) { const P = [], U = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = (i / n) * 2 - 1, b2 = (j / n) * 2 - 1, q = p.path.point(p.s + b2 * p.r * 1.25, p.lat + a * p.r * 1.25); P.push(q.x, q.y + 0.055, q.z); U.push(i / n, j / n); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } N.fixed(N.mesh(new Float32Array(P), null, null, null, new Uint32Array(I), new Float32Array(U), null, 0, 0), new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]), null, K.puddle, 0, 0, 0, 1, 1, 1, 6); }
    if (!th.indoor && !th.night) { const m = []; let q = 1; for (let s2 = 12; s2 < T.length - 10; s2 += 40, q = -q) { const i = T.I(Math.round(s2 / T.ds)); if (T.near[i].length || LV.open(s2, q)) continue; const p = T.point(s2, q * (T.limit + 0.9)), a = p.a + (q > 0 ? Math.PI / 2 : -Math.PI / 2), C2 = Math.cos(a), S2 = Math.sin(a), y = T.sample(T.y, s2) - 0.6; m.push(C2, 0, S2, p.x, 0, 1, 0, y, -S2, 0, C2, p.z); self.bulbs.push([p.x, y, p.z, a, p.x + S2 * 1.1, y + 4.3, p.z + C2 * 1.1]); } N.fixed(Course.lamp.gid, new Float32Array(m), null, K.lit, 0, 0, 0, 1, 1, 1, 1); }
    T0('lamps'); rails(T, zones); N.pseal(theme === 'beach' ? 0.6 : -1e9); T0('surface'); LV.furnish(trees); T0('furnish'); }
  T0('grass'); N.seal(); self.th = th; self.L = L; self.themeName = theme; return;
}

// ---------- the view
const BM = new Float32Array(16); BM[5] = BM[15] = 1; const LB = new Float32Array(8 * 400), VB = new Float32Array(24 * 8); let ln = 0, vn = 0;
let glare = 1; /* lamps are turned down on snow, which throws nearly all of it back */
const light = (x, y, z, r, a, b, c, push = 0) => { const o = ln * 8; if (o + 8 > LB.length) return; ln++; a *= glare; b *= glare; c *= glare; LB[o] = x; LB[o + 1] = y; LB[o + 2] = z; LB[o + 3] = r; LB[o + 4] = a; LB[o + 5] = b; LB[o + 6] = c; LB[o + 7] = push; };
function camera(r, cam, focus, boost, fade, over) { const o = vn++ * 24, e = cam.matrixWorld.elements; VB.set([...r, e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10], e[12], e[13], e[14], cam.fov, cam.aspect, focus.x, focus.y, focus.z, boost, fade, over], o); }
const TOP = { mowgli: [0.36, -0.02, 1.12], mads: [0.4, -0.02, 1.2], luna: [0.36, -0.02, 1.1], robot: [0.36, 0, 1.15], trex: [0.4, -0.04, 1.05], chicken: [0.36, 0, 0.95], nick: [0.47, -0.03, 0.95], patrick: [0.42, -0.02, 1.05], adam: [0.36, -0.02, 1.1], bluejay: [0.36, 0.02, 0.8], bear: [0.4, -0.02, 1.15] };
function wear(m, id, hat) { if (!hat || hat === 'none') return; const h = mesh('hats.' + hat), [y, z, s] = TOP[id] ?? [0.38, 0, 1.1]; h.position.set(0, y + (hat === 'halo' ? 0.12 : hat === 'frog' ? 0.04 : 0), z); h.rotation.x = -0.08; h.scale.setScalar(s); m.rig.head.add(h); }
const BAL = BALLOONS;
export class NView {
  constructor() { this.cams = []; this.W = 1920; this.H = 1080; this.fx = new Fx(); this.stage = []; this.fade = 1; this.r = { info: { reset() {} } }; }
  load(race, follow) {
    this.race = race; Course.pts = (() => { const p = []; for (const P of [race.track, ...race.track.branches]) for (let i = 0; i < P.n; i += 2) p.push(P.x[i], P.z[i], P.limit); return new Float32Array(p); })();
    Course.tar = Course.pts.slice(); { let i = 2; for (const P of [race.track, ...race.track.branches]) for (let j = 0; j < P.n; j += 2, i += 3) Course.tar[i] = P.hw; } this.scene = new THREE.Group(); this.world = new Course(race.track, race.track.def, race.mirror, race.live); this.giants = []; this.bossG = this.bp = null; this.gone = undefined; this.hour0 = race.live ? null : { night: 21.5 }[race.track.def.theme] ?? 11; this.karts = race.karts.map((k) => { const m = kartModel(k.kart, k.driver); wear(m, k.driver.id, k.hat); m.far.visible = false; return { ...m, blob: { position: new THREE.Vector3(), rotation: new THREE.Euler(), scale: new THREE.Vector3() }, prev: this.pose(k), roll: 0, squash: 0, spin: 0, pitch: 0, flip: 0 }; });
    this.pool = { hen: [], snow: [], stone: [], missile: [] }; this.dropPool = []; this.follow = follow; this.cams = follow.map((id) => ({ id, cam: new THREE.PerspectiveCamera(62, 1, 0.3, 1100), a: race.karts[id]?.a ?? 0, y: null, fov: 62, shake: 0, roll: 0 })); this.time = 0; this.tour = 0; this.ghost = null; this.fade = 1; N.spawn(SP, -1);
  }
  unload() { this.race = null; }
  render(al, dt) {
    dn = ln = vn = 0; this.fade = Math.max(0, this.fade - dt * 1.8); if (this.race) this.course(al, dt); for (const s of this.stage) this.booth(s, dt); N.draw(DL, dn); if (this.race?.live) N.pdraw(this.paused ? 1 : al); N.lights(LB, ln); N.views(VB, vn); N.spawn(SP, sn, this.paused ? 0 : dt); sn = 0; }
  course(al, dt) {
    this.time += dt; const race = this.race, W = this.world, lv = race.live, sky = skyAt(W.th, W.L, W.themeName, lv ? lv.hour : this.hour0, lv?.w, W.minY), dim = sky.dim > 0.25; N.env(sky.env); this.night = sky.night; glare = W.themeName === 'snow' ? 0.42 : 0.78; race.karts.forEach((k, i) => this.poseKart(k, this.karts[i], al, dt)); if (!this.paused) { this.syncPools(dt); this.ambient(); } this.world.update(race.time, this.paused ? 0 : dt, this.fx);
    const n = this.attract ? 1 : this.cams.length, rs = this.rects(n); for (let i = 0; i < n; i++) { const c = this.cams[i], [x, y, w, h] = rs[i], k = race.karts[c.id]; this.aim(c, rs[i], dt); if (this.eye) { c.cam.position.set(...this.eye.slice(0, 3)); c.cam.up.set(0, 1, 0); c.cam.lookAt(...this.eye.slice(3)); c.cam.updateMatrixWorld(); } /* test hook: hold the camera still */ const b = (k.boost > 0 || k.comet > 0) && !k.done && !this.attract ? 1 : 0; c.bz = (c.bz ?? 0) + (b - (c.bz ?? 0)) * Math.min(1, 7 * dt); camera([x / 1920, y / 1080, w / 1920, h / 1080], c.cam, this.karts[c.id].pos, c.bz * 0.8, this.fade, 0); }
    race.karts.forEach((k, j) => { const m = this.karts[j]; let show = all, ghost = 0; if (k.out2) { if (k.human < 0) return; show = 0; ghost = all; } if (!this.attract) for (let i = 0; i < n; i++) { const c = this.cams[i]; if (c.id === j) continue; const p = c.cam.position, t = this.karts[c.id].pos, dx = m.pos.x - p.x, dy = m.pos.y + 0.8 - p.y, dz = m.pos.z - p.z, d = Math.hypot(dx, dy, dz); if (d > 9) continue; const ax = t.x - p.x, ay = t.y + 0.8 - p.y, az = t.z - p.z, L = Math.hypot(ax, ay, az), f = (dx * ax + dy * ay + dz * az) / L, off = Math.sqrt(Math.max(0, d * d - f * f)); if (d < 4.4 || (f > 0 && f < L - 1.4 && off < 2.1)) { show -= 256 << i; ghost += 256 << i; } }
      collect(m.root, show, ghost, null); const s = Math.sin(m.a), q = Math.cos(m.a), { x, y, z } = m.pos; light(x, y + 0.5, z, 2.6, 0, 0, 0, 1); if (!m.root.visible) return;
      if (dim) { const e = Math.min(1, sky.dim) ; light(x + s * 5.5, y + 1.3, z + q * 5.5, 11, 3.6 * e, 3 * e, 2 * e); light(x - s * 2.2, y + 0.7, z - q * 2.2, 4.5, 2.2 * e, 0.12 * e, 0.08 * e); }
      if (k.boost > 0 || k.comet > 0) { const f = 0.8 + Math.random() * 0.4, c = k.comet > 0 ? [[8, 1, 5], [8, 6, 1], [1, 6, 9]][Math.floor(this.time * 9) % 3] : [9, 4.2, 0.9]; light(x - s * 2.6, y + 0.8, z - q * 2.6, 9, c[0] * f, c[1] * f, c[2] * f); } else if (k.drift && k.tier) { const c = [0, [0.6, 4, 7], [7, 3, 0.4], [7, 1, 4.5]][k.tier]; light(x - s * 1.3, y + 0.3, z - q * 1.3, 5, ...c); } });
    if (this.ghost) collect(this.ghost, all, 0, null); for (const o of this.scene.children) collect(o, all, 0, null); const lp = this.world.lamps; for (let i = 0; i < lp.length; i += 3) light(lp[i], lp[i + 1] + 3.2, lp[i + 2], 13, 6.5, 2.5, 0.75);
    { const e = Math.max(0, Math.min(1, sky.dim * 1.6 - 0.35)); for (const b of W.bulbs) { const c2 = Math.cos(b[3]), s2 = Math.sin(b[3]); BM[0] = c2; BM[2] = -s2; BM[8] = s2; BM[10] = c2; BM[12] = b[0]; BM[13] = b[1]; BM[14] = b[2]; put(Course.bulb.gid, all, BM, [0.35 + e * 0.9, 0.33 + e * 0.6, 0.3 + e * 0.25], 1, K.glow); if (e > 0.05) light(b[4], b[5], b[6], 15, 6 * e, 4.4 * e, 2.4 * e); } }
    if (lv) this.alive(lv, al, dt);
    for (const q of race.shots) if (q.kind === 'missile' || q.kind === 'hen') light(q.x, q.y + 1, q.z, 8, 7, 3, 0.7);
  }
  /** Everything the living course adds: giants, hidden stickers, and loose things. */
  alive(lv, al, dt) {
    const X = this.race.extra; if (X?.boss) { const g = (this.bossG ??= Object.assign(new Giant(X.boss.giant), { low: true })), q = (this.bp ??= { x: X.x, y: X.y, z: X.z, a: X.a }), f = 1 - Math.exp(-22 * dt); q.x += (X.x - q.x) * f; q.y += (X.y - q.y) * f; q.z += (X.z - q.z) * f; q.a += Math.atan2(Math.sin(X.a - q.a), Math.cos(X.a - q.a)) * f; if (X.flash) { g.hurt = 1; X.flash = 0; this.fx.burst(26, q.x, q.y + 4, q.z, { color: ['#ffffff', '#ffd21f', '#ff7a2e'], glow: 2, size: 0.6, life: 0.6, spread: 9 }); } const gone = X.won === undefined ? 0 : (this.gone = (this.gone ?? 0) + dt); g.place(q.x, q.y - (X.won ? Math.max(0, gone - 1.4) * 6 : 0), q.z, q.a + (X.won ? gone * 7 : X.won === false ? 0 : Math.PI), X.won === false ? 'walk' : X.daze > 0.5 ? 'idle' : X.mood, X.mood === 'throw' ? (X.t - X.at) / 0.7 : 0, this.time, dt, null, X.boss.size); if (gone < 4) collect(g.root, all, 0, null); light(q.x, q.y + 5, q.z, 14, 3, 2.2, 1.6); }
    if (this.race.karts[0].balloons !== undefined) this.race.karts.forEach((k, j) => { const m = this.karts[j], s = Math.sin(m.a), c = Math.cos(m.a); for (let i = 0; i < k.balloons; i++) { const b = (this.bal ??= {})[j * 4 + i] ??= mesh('props.balloon', BAL[k.human >= 0 ? k.human : 4 + (j % 4)]), o = (i - 1) * 0.62, w = Math.sin(this.time * 2.2 + i * 2 + j) * 0.12, d = 1.25 + Math.min(1.2, k.v * 0.03); b.position.set(m.pos.x - s * d + c * o + w, m.pos.y + 3.15 + (i === 1 ? 0.35 : 0) - k.v * 0.012, m.pos.z - c * d - s * o); b.rotation.set(-c * k.v * 0.012, 0, s * k.v * 0.012); b.scale.setScalar(0.82); let see = all; this.cams.forEach((c2, q) => { if (c2.id !== j && c2.cam.position.distanceTo(b.position) < 6) see -= 256 << q; }); collect(b, see, 0, null); } });
    let n = 0; const race = this.race; for (const k of race.karts) {
      if (!(k.held || (k.meter > 0.1 && k.out)) || n > 3) continue; const g = (this.giants[n] ??= new Giant(lv.land.giant)); n++; const h = k.held, side = h ? h.side : Math.sign(k.loc.lat), p = race.track.point(h ? h.s : k.loc.s, 0), rx = -Math.cos(p.a) * side, rz = Math.sin(p.a) * side; // away from the road
      if (h) { const u = Math.min(1, h.t / 0.95), v = Math.max(0, (h.t - 0.95) / 1.55), R = lv.land.giant === 'crane' ? 0.1 : 2.6, x = h.x + rx * R, z = h.z + rz * R; g.place(x, h.y - Math.max(0, v - 0.75) * 24, z, Math.atan2(-rx, -rz), v > 0 ? 'throw' : 'grab', v > 0 ? v : u, this.time, dt, v > 0 ? null : this.karts[k.id].pos); }
      else { const d = 9 + (1 - k.meter) * 44, x = k.x + rx * d, z = k.z + rz * d, y = Math.max(N.pheight(x, k.y + 60, z), lv.sea() - 0.4); g.place(x, y > -200 ? y : k.y, z, Math.atan2(k.x - x, k.z - z), 'walk', 0, this.time, dt); } collect(g.root, all, 0, null);
    }
    for (const s of lv.stars) if (!s.got) { this.star ??= mesh('props.star'); this.star.position.set(s.x, s.y + 1.5 + Math.sin(this.time * 2) * 0.2, s.z); this.star.rotation.y = this.time * 1.8; this.star.scale.setScalar(1.3); collect(this.star, all, 0, null); light(s.x, s.y + 2, s.z, 8, 6, 4.4, 1); if (Math.random() < 0.3) this.fx.puff(s.x, s.y + 1.5, s.z, { color: '#ffe27a', glow: 3, size: 0.25, life: 0.8, spread: 1.6, vy: 1 }); }
  }
  /** Sparks and splinters for everything the shared game doesn't know about. */
  onLive(e) {
    const f = this.fx, k = e.k, near = (x, z, r, s) => this.cams.forEach((c) => { const p = this.karts[c.id].pos; if (p && Math.hypot(p.x - x, p.z - z) < r) c.shake = Math.max(c.shake, s); });
    if (e.type === 'smash') f.burst(16, e.x, e.y + 0.3, e.z, { color: { crate: ['#d8a45c', '#b9803f'], pot: ['#cf7d4b', '#f2d9a8'], melon: ['#f0485a', '#7fc05a'], snow1: '#ffffff', snow2: '#ffffff', log: ['#6d4a2c', '#d9ae74'], tnt: ['#ffd21f', '#ff7a2e'] }[e.kind] ?? ['#ffffff', '#ffd21f'], size: 0.35, life: 0.6, spread: 6, g: 8, vy: 3 });
    else if (e.type === 'knock' && e.v > 9) f.burst(5, e.x, e.y, e.z, { color: '#ffe08a', size: 0.22, life: 0.3, spread: 5 });
    else if (e.type === 'bang') { near(e.x, e.z, 32, 0.8); f.burst(40, e.x, e.y + 0.6, e.z, { color: ['#ffd21f', '#ff7a2e', '#ffffff'], glow: 3, size: 1.1, life: 0.5, spread: 13, vy: 4, drag: 2 }); f.burst(26, e.x, e.y + 1, e.z, { color: ['#4a4f5c', '#7a808c'], size: 1.6, life: 1.5, spread: 6, vy: 3, drag: 1.6, grow: 1.6, a: 0.7 }); }
    else if (e.type === 'splash' || e.type === 'wade') f.burst(e.type === 'wade' ? 8 : 26, k.x, k.y + 0.2, k.z, { color: ['#e8f8ff', '#a8dcf0'], size: 0.34, life: 0.6, spread: 5, g: 12, vy: 5 });
    else if (e.type === 'caught') f.burst(22, k.x, k.y + 1, k.z, { color: ['#ffffff', '#ffd21f'], size: 0.5, life: 0.6, spread: 7 }); else if (e.type === 'thrown') near(k.x, k.z, 30, 0.5); else if (e.type === 'back') f.burst(26, k.x, k.y + 0.2, k.z, { color: this.dust(), size: 1, life: 0.6, spread: 7, flat: 0.3, drag: 3, a: 0.7 });
    else if (e.type === 'popped') f.burst(24, k.x, k.y + 3, k.z, { color: ['#ffffff', '#ff6fb1', '#ffd21f'], size: 0.4, life: 0.6, spread: 7, g: 5 }); else if (e.type === 'star') f.burst(44, k.x, k.y + 2, k.z, { color: ['#ffe27a', '#ffffff'], glow: 3, size: 0.45, life: 1, spread: 9 });
  }
  /** A kart on a turntable, drawn inside a menu. */
  booth(s, dt) { if (!s) return; if (s.prop) { s.prop.rotation.y = s.turn; collect(s.prop, 256 << (4 + s.i), 0, null); const c = (s.cam ??= new THREE.PerspectiveCamera()); c.position.set(0, 1.9, 7.2); c.lookAt(0, 1.22, 0); c.aspect = s.r[2] / s.r[3]; c.fov = 30; c.updateMatrixWorld(); camera([s.r[0] / 1920, s.r[1] / 1080, s.r[2] / 1920, s.r[3] / 1080], c, { x: 0, y: 1, z: 0 }, 0, 0, s.i + 1); return; } const { m, r, i } = s; s.t = (s.t ?? i * 2.3) + dt; s.pop = Math.max(0, s.pop - dt * 3); m.root.rotation.y = Math.sin(s.t * 0.5) * 0.95 + 0.15; m.root.position.y = Math.sin(s.pop * Math.PI) * 0.5; m.flames.visible = m.bub.visible = m.far.visible = false; pose(m.rig, { idle: true }, dt, s.t); collect(m.root, 256 << (4 + i), 0, null); const c = (s.cam ??= new THREE.PerspectiveCamera()); c.position.set(0, 2.35, 7.2); c.lookAt(0, 1.22, 0); c.aspect = r[2] / r[3]; c.fov = c.aspect < 1.2 ? 30 * Math.min(1.6, 1.2 / c.aspect) : 30; c.updateMatrixWorld(); camera([r[0] / 1920, r[1] / 1080, r[2] / 1920, r[3] / 1080], c, { x: 0, y: 1, z: 0 }, 0, 0, i + 1); }
  setStage(i, kart, drv, r, hat) { const key = kart.id + drv.id + hat, s = this.stage[i]; if (s?.key === key) { s.r = r; return; } const m = kartModel(kart, drv); wear(m, drv.id, hat); this.stage[i] = { key, m, r, i, pop: 1, t: s?.t }; }
}
for (const k of ['pose', 'snapshot', 'onEvent', 'dust', 'poseKart', 'syncPools', 'aim', 'ambient', 'rects', 'look', 'addGhost', 'moveGhost', 'wildPose']) NView.prototype[k] = View.prototype[k];
// shared code adds and removes objects through the scene; a plain group with add() is enough
