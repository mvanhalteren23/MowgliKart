import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, MAT } from './kit.js';
import { clamp, lerp } from '../sim/track.js';
import { rng } from '../sim/race.js';
import { HAZARD, boxGeometry, coinGeometry } from './models.js';
const H = Math.PI / 2;

export const THEMES = {
  snow: { sky: ['#2f86d8', '#a9dbf5', '#fdf3df'], fog: ['#cfe8f5', 170, 620], sun: '#fff0d0', sunI: 2.9, hemi: ['#dff1ff', '#8fb0d6', 1.7], dir: [0.55, 0.75, 0.35], road: '#5d6f8d', lane: '#ffffff', verge: '#eef6fc', ground: ['#f7fbff', '#d5e6f4'], curb: ['#e8432e', '#ffffff'], hill: 34, wall: ['#2f7de0', '#ffffff'], speck: '#ffffff' },
  beach: { sky: ['#1f9fd8', '#8fe0e8', '#fff1c9'], fog: ['#c9eeee', 200, 700], sun: '#ffe7b0', sunI: 3.1, hemi: ['#e2f8ff', '#e0b98a', 1.5], dir: [-0.5, 0.7, 0.45], road: '#7a6d72', lane: '#ffe08a', verge: '#f3d99a', ground: ['#f6dfa6', '#8fcf6a'], curb: ['#12a89a', '#fff3d6'], hill: 13, wall: ['#ff7a59', '#fff3d6'], ocean: '#17a7bd', speck: null },
  jungle: { sky: ['#2c9c8c', '#a4dfb4', '#fdf2bd'], fog: ['#b5dcae', 110, 480], sun: '#fff2b8', sunI: 2.7, hemi: ['#dcf7d0', '#4f7a3a', 1.5], dir: [0.4, 0.85, -0.35], road: '#8a6b4a', lane: '#e6cf98', verge: '#7fb548', ground: ['#5fa03c', '#38772f'], curb: ['#f5b81f', '#5a3a20'], hill: 26, wall: ['#7a4e2a', '#946437'], speck: '#f7ffb0' },
  night: { sky: ['#0f1440', '#3b2a78', '#f0705a'], fog: ['#3d2f74', 130, 560], sun: '#b9c4ff', sunI: 1.7, hemi: ['#8f8cff', '#7a3f58', 1.6], dir: [-0.35, 0.8, -0.45], road: '#7d7390', lane: '#ffcf6b', verge: '#5b5478', ground: ['#3f5a4c', '#2b3b4a'], curb: ['#e8432e', '#f5b81f'], hill: 38, wall: ['#8b819c', '#a297b2'], speck: '#ffb84d', night: true },
  robot: { sky: ['#1c2a4a', '#2f5674', '#4f7f92'], fog: ['#35586e', 150, 640], sun: '#ffe9c4', sunI: 2.3, hemi: ['#bfe6ff', '#8a5f3a', 1.7], dir: [0.4, 0.85, 0.3], road: '#5a6a80', lane: '#ffe27a', verge: '#9aabbb', ground: ['#1f7a5a', '#165c4a'], curb: ['#f5b81f', '#23272f'], hill: 9, wall: ['#e8432e', '#f7f2e6'], speck: '#ffd98a', indoor: true },
};
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, f = (t) => t * t * (3 - 2 * t); return lerp(lerp(hash(i, j), hash(i + 1, j), f(u)), lerp(hash(i, j + 1), hash(i + 1, j + 1), f(u)), f(v)); };

function roadTexture(th) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = th.road; g.fillRect(0, 0, 512, 512); const r = rng(4);
  for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; const s = 1 + r() * 3; g.fillRect(r() * 512, r() * 512, s, s * (1 + r() * 3)); }
  if (th === THEMES.jungle) for (let y = 0; y < 512; y += 64) { g.fillStyle = 'rgba(40,22,10,.35)'; g.fillRect(0, y, 512, 4); g.fillStyle = 'rgba(255,235,190,.10)'; g.fillRect(0, y + 4, 512, 5); }
  if (th === THEMES.night) for (let y = 0; y < 512; y += 64) for (let x = 0; x < 5; x++) { g.strokeStyle = 'rgba(20,12,40,.28)'; g.lineWidth = 3; g.strokeRect(x * 128 - (y / 64) % 2 * 64, y, 128, 64); }
  if (th.dirt) { for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.09)'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 16, 3 + r() * 8, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(0,0,0,.13)'; for (const x of [150, 330]) g.fillRect(x, 0, 36, 512); } else {
  if (th === THEMES.robot) for (let y = 0; y < 512; y += 128) { g.fillStyle = 'rgba(10,16,30,.4)'; g.fillRect(0, y, 512, 4); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(0, y + 4, 512, 3); for (const x of [40, 150, 362, 472]) for (const d of [16, 114]) { g.fillStyle = 'rgba(10,16,30,.45)'; g.beginPath(); g.arc(x, y + d + 1, 6, 0, 7); g.fill(); g.fillStyle = '#93a4b8'; g.beginPath(); g.arc(x, y + d - 1, 4.5, 0, 7); g.fill(); } }
  g.fillStyle = th.lane; g.globalAlpha = 0.85; g.fillRect(14, 0, 9, 512); g.fillRect(489, 0, 9, 512); g.globalAlpha = 0.7; g.fillRect(250, 60, 12, 200); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** A cog wheel standing upright, facing +z. */
export function cog(k, c, r, w, n, [x, y, z]) { const d = '#' + new THREE.Color(c).multiplyScalar(0.72).getHexString(); k.cyl(c, r * 0.86, r * 0.86, w, [x, y, z], [H, 0, 0], undefined, 24).cyl(d, r * 0.62, r * 0.62, w + 0.06, [x, y, z], [H, 0, 0], undefined, 20).cyl(c, r * 0.3, r * 0.3, w + 0.3, [x, y, z], [H, 0, 0], undefined, 14); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; k.box(c, (r * 3.1) / n, r * 0.32, w, [x + Math.sin(a) * r * 0.93, y + Math.cos(a) * r * 0.93, z], [0, 0, -a]); } for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; k.box(c, r * 0.16, r * 0.44, w + 0.12, [x + Math.sin(a) * r * 0.44, y + Math.cos(a) * r * 0.44, z], [0, 0, -a]); } return k; }
function scenery(theme) {
  const K = (f) => { const k = new Kit('matte'); f(k); return k.geometry(); };
  if (theme === 'snow') return [
    { w: 5, s: [0.9, 1.9], g: K((k) => { k.cyl('#6b4a35', 0.3, 0.42, 1.6, [0, 0.8, 0], undefined, undefined, 7); [[2.5, 2.6, 2.3], [2.0, 2.4, 3.8], [1.45, 2.2, 5.2], [0.85, 1.7, 6.5]].forEach(([r, h, y], i) => { k.cyl(i % 2 ? '#1f7a5c' : '#24876a', 0.02, r, h, [0, y, 0], [0, i, 0], undefined, 9); k.cyl('#f8fcff', 0.02, r * 0.66, h * 0.62, [0, y + h * 0.25, 0], [0, i, 0], undefined, 9); }); }) },
    { w: 1, s: [1, 1.4], g: K((k) => { k.ball('#ffffff', 1.1, [0, 0.9, 0]).ball('#ffffff', 0.8, [0, 2.3, 0]).ball('#ffffff', 0.55, [0, 3.35, 0]).cyl('#f07a1f', 0.01, 0.12, 0.7, [0, 3.35, 0.7], [H, 0, 0]).cyl('#22252e', 0.45, 0.45, 0.6, [0, 4.05, 0]).cyl('#22252e', 0.7, 0.7, 0.08, [0, 3.76, 0]).torus('#e8432e', 0.5, 0.14, [0, 2.88, 0], [H, 0, 0]); for (const s of [-1, 1]) k.ball('#22252e', 0.08, [s * 0.2, 3.5, 0.48]); }) },
    { w: 0.55, s: [1, 1.2], big: true, g: K((k) => { k.box('#a4663a', 8, 4, 6, [0, 2, 0]).box('#fff3d6', 1.4, 1.4, 0.2, [-2, 2.3, 3.05]).box('#ffd77a', 1.1, 1.1, 0.22, [-2, 2.3, 3.07]).box('#ffd77a', 1.1, 1.1, 0.22, [2, 2.3, 3.07]).box('#5a3520', 1.3, 2.4, 0.22, [0, 1.2, 3.05]).box('#7a4526', 1, 2.4, 1, [2.6, 6.4, -1]); for (const s of [-1, 1]) k.box('#f8fcff', 5.4, 0.7, 7.4, [s * 2.25, 5.0, 0], [0, 0, -s * 0.62]); }) },
  ];
  if (theme === 'beach') return [
    { w: 4, s: [0.9, 1.5], g: K((k) => { for (let i = 0; i < 5; i++) k.cyl(i % 2 ? '#a9794a' : '#b98a58', 0.26 - i * 0.02, 0.3 - i * 0.02, 1.9, [Math.sin(i * 0.35) * 0.9, 0.95 + i * 1.7, 0], [0, 0, -0.18 - i * 0.03], undefined, 7); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, c = i % 2 ? '#2fa055' : '#46bd6c', leaf = new THREE.ConeGeometry(1, 1, 4, 1); for (const [r0, y0, len, w, tilt] of [[1.0, 8.75, 2.3, 0.62, 1.35], [2.75, 8.2, 2.0, 0.5, 2.15]]) { k.add(leaf.toNonIndexed(), c, [1.5 + Math.cos(a) * r0, y0, Math.sin(a) * r0], [0, -a, -tilt], [0.16, len, w]); k.parts.matte.at(-1).deleteAttribute('uv'); } } k.ball('#6b4326', 0.34, [1.2, 8.2, 0.35]).ball('#6b4326', 0.34, [1.75, 8.2, -0.25]).ball('#2fa055', 0.5, [1.5, 8.7, 0]); }) },
    { w: 1.6, s: [1, 1.2], g: K((k) => { k.cyl('#ffffff', 0.08, 0.08, 4, [0, 2, 0]); for (let i = 0; i < 8; i++) k.add(new THREE.ConeGeometry(2.3, 1.1, 2, 1, false, (i / 8) * Math.PI * 2, Math.PI / 4).toNonIndexed(), i % 2 ? '#ff5f4a' : '#fff3d6', [0, 4.2, 0]); for (const p of Object.values(k.parts).flat()) p.deleteAttribute('uv'); k.box('#12a89a', 1.1, 0.18, 2.6, [1.8, 0.4, 0]).box('#12a89a', 1.1, 0.18, 1.1, [1.8, 0.75, -1.5], [0.7, 0, 0]); }) },
    { w: 0.9, s: [1, 1.25], big: true, g: K((k) => { k.box('#fff3d6', 6.5, 4.6, 5.5, [0, 2.3, 0]).box('#12a89a', 7.1, 0.5, 6.1, [0, 4.75, 0]).box('#3fc7e0', 1.5, 1.4, 0.2, [-1.8, 2.6, 2.8]).box('#3fc7e0', 1.5, 1.4, 0.2, [1.8, 2.6, 2.8]).box('#ff7a59', 1.2, 2.4, 0.2, [0, 1.2, 2.8]); for (let i = 0; i < 6; i++) k.box(i % 2 ? '#ff7a59' : '#ffffff', 1.1, 0.12, 1.7, [-2.75 + i * 1.1, 3.75, 3.5], [0.35, 0, 0]); for (let i = 0; i < 3; i++) k.ball(['#f5b81f', '#f06ba8', '#2f7de0'][i], 1, [-3.9 - i * 0.55, 1.7, 1], [0.12, 1.7, 0.4]); }) },
  ];
  if (theme === 'jungle') return [
    { w: 4, s: [0.9, 1.7], g: K((k) => { k.cyl('#5a3d26', 0.35, 0.75, 7, [0, 3.5, 0], undefined, undefined, 8); for (let i = 0; i < 4; i++) { const a = i * 1.57; k.cyl('#5a3d26', 0.05, 0.35, 1.6, [Math.cos(a) * 0.7, 0.5, Math.sin(a) * 0.7], [Math.sin(a) * 0.6, 0, -Math.cos(a) * -0.6], undefined, 5); } [[0, 8, 0, 2.7], [1.9, 7.1, 0.7, 1.9], [-1.7, 7.4, -0.9, 2.0], [0.3, 7.0, -2, 1.7], [-0.6, 6.9, 1.9, 1.7]].forEach(([x, y, z, r], i) => k.ball(['#2f8a3a', '#3da046', '#27752f', '#47ad4a', '#338f3c'][i], r, [x, y, z], [1, 0.72, 1], undefined, 9)); k.cyl('#7fc04a', 0.05, 0.05, 3, [2.2, 5.2, 0.8], undefined, undefined, 5).cyl('#7fc04a', 0.05, 0.05, 2.4, [-1.9, 5.6, -0.9], undefined, undefined, 5); }) },
    { w: 3, s: [0.8, 1.6], g: K((k) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; k.ball(i % 2 ? '#48b04a' : '#2f8f3f', 1, [Math.cos(a) * 1.0, 0.8, Math.sin(a) * 1.0], [0.28 + Math.abs(Math.cos(a)) * 0.9, 0.8, 0.28 + Math.abs(Math.sin(a)) * 0.9], undefined, 7); } k.ball('#f06ba8', 0.34, [0, 1.6, 0]).ball('#ffd21f', 0.16, [0, 1.9, 0]); }) },
    { w: 0.7, s: [1, 1.5], big: true, g: K((k) => { ['#a59c80', '#b3aa8c', '#9b9276', '#b3aa8c'].forEach((c, i) => k.box(c, 9 - i * 2.1, 1.8, 9 - i * 2.1, [0, 0.9 + i * 1.8, 0])); k.box('#4a4436', 1.3, 1.5, 0.3, [0, 6.2, 1.25]).box('#8a8168', 2, 7, 1, [0, 3.2, 4.0], [-0.62, 0, 0]).ball('#4f9a3c', 1.4, [3.3, 2.6, 2.2], [1, 0.4, 1], undefined, 8).ball('#4f9a3c', 1.2, [-2.4, 4.5, 1.5], [1, 0.4, 1], undefined, 8); }) },
  ];
  if (theme === 'robot') return [
    { w: 2.2, s: [0.9, 1.6], g: K((k) => { k.cyl('#22262e', 1.1, 1.1, 3.4, [0, 1.7, 0]).cyl('#e8a02e', 1.13, 1.13, 1.7, [0, 3.6, 0]).cyl('#d9dee6', 1.0, 1.1, 0.25, [0, 4.55, 0]).cyl('#d9dee6', 0.4, 0.4, 0.5, [0, 4.85, 0]).box('#ffffff', 0.7, 0.2, 0.1, [0, 3.7, 1.12]).box('#ffffff', 0.2, 0.7, 0.1, [0, 3.7, 1.12]); }) }, // batteries
    { w: 2.4, s: [0.9, 1.9], g: K((k) => { for (let i = 0; i < 9; i++) k.torus('#c3ccd8', 0.95 - i * 0.03, 0.15, [0, 0.45 + i * 0.52, 0], [H + 0.16, 0, 0]); k.cyl('#8a94a3', 1.3, 1.4, 0.35, [0, 0.17, 0]).cyl('#e8432e', 1.1, 1.1, 0.4, [0, 5.1, 0]); }) }, // coil springs
    { w: 2.6, s: [0.8, 1.7], g: K((k) => { k.cyl('#4a5260', 0.12, 0.12, 2.2, [0.35, 1.1, 0], undefined, undefined, 6).cyl('#4a5260', 0.12, 0.12, 2.2, [-0.35, 1.1, 0], undefined, undefined, 6).cyl('#ff5a4a', 0.95, 0.95, 1.2, [0, 2.7, 0], undefined, 'glow').ball('#ff8a7a', 0.95, [0, 3.3, 0], undefined, 'glow').cyl('#c9382c', 1.12, 1.12, 0.3, [0, 2.1, 0]); }) }, // little lights
    { w: 1.4, s: [0.9, 1.5], g: K((k) => { k.cyl('#b9c2cd', 1.7, 1.5, 0.9, [0, 3.6, 0], undefined, undefined, 6).cyl('#8a94a3', 0.75, 0.75, 3.4, [0, 1.6, 0], undefined, undefined, 10).box('#3a424f', 2.3, 0.25, 0.4, [0, 4.0, 0]); for (let i = 0; i < 6; i++) k.torus('#a8b2bf', 0.76, 0.09, [0, 0.4 + i * 0.46, 0], [H + 0.12, 0, 0]); }) }, // screws
    { w: 1.1, s: [1, 1.5], big: true, g: K((k) => { k.box('#23272f', 9, 2.2, 7, [0, 1.6, 0]).box('#3a424f', 8.4, 0.2, 6.4, [0, 2.75, 0]).cyl('#8fa3b5', 0.5, 0.5, 0.12, [-3.2, 2.88, 2.2]).box('#ffd98a', 4.5, 0.06, 0.5, [0.6, 2.88, 0.6]).box('#ffd98a', 3, 0.06, 0.5, [0, 2.88, -0.6]); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.box('#d9c27a', 0.6, 0.25, 1.2, [-3.6 + i * 1.44, 1.3, s * 3.9]).box('#d9c27a', 0.6, 1.4, 0.25, [-3.6 + i * 1.44, 0.6, s * 4.4]); }) }, // chips
    { w: 1, s: [0.9, 1.4], big: true, g: K((k) => { cog(k, '#e8b93a', 4.2, 1.1, 12, [0, 4.6, 0]); cog(k, '#d8752e', 2.4, 1, 9, [5.3, 2.8, 0.2]); k.cyl('#4a5260', 0.6, 0.6, 2.6, [0, 4.6, 0], [H, 0, 0]).box('#4a5260', 1.4, 5, 1, [0, 2.2, -1.2]).box('#4a5260', 1, 3, 0.8, [5.3, 1.3, -1.1]); }) }, // gear trains
  ];
  return [
    { w: 3, s: [0.9, 1.6], g: K((k) => { k.cyl('#4a2f3a', 0.18, 0.4, 3.4, [0, 1.7, 0], [0, 0, 0.12], undefined, 7).cyl('#4a2f3a', 0.12, 0.2, 2, [0.8, 3.5, 0], [0, 0, -0.9], undefined, 6); [[-0.4, 4.4, 0, 1.6], [1.6, 4.3, 0.3, 1.25], [0.5, 5.2, -0.4, 1.35], [0.2, 3.9, 1.1, 1.0]].forEach(([x, y, z, r], i) => k.ball(['#f29ac0', '#e87aa8', '#ffb8d4', '#f29ac0'][i], r, [x, y, z], [1, 0.7, 1], undefined, 9)); }) },
    { w: 2, s: [0.9, 1.5], g: K((k) => { for (let i = 0; i < 6; i++) { const x = Math.sin(i * 2.1) * 0.9, z = Math.cos(i * 1.7) * 0.9; k.cyl('#5fa56a', 0.1, 0.13, 6 + (i % 3), [x, 3, z], [z * 0.06, 0, -x * 0.06], undefined, 6).ball('#3f8a5a', 0.8, [x * 1.4, 5.6 + (i % 3) * 0.5, z * 1.4], [1, 0.6, 1], undefined, 7); } }) },
    { w: 0.6, s: [1, 1.4], big: true, g: K((k) => { for (let i = 0; i < 4; i++) { const w = 6 - i * 1.2, y = i * 3; k.box('#b3392f', w * 0.72, 2.2, w * 0.72, [0, y + 1.1, 0]).cyl('#2c4a5e', w * 0.35, w * 0.86, 0.95, [0, y + 2.6, 0], [0, Math.PI / 4, 0], undefined, 4).box('#ffcf6b', w * 0.2, 1.1, w * 0.74, [0, y + 1.1, 0], undefined, 'glow').box('#ffcf6b', w * 0.74, 1.1, w * 0.2, [0, y + 1.1, 0], undefined, 'glow'); } k.cyl('#f5b81f', 0.02, 0.2, 1.8, [0, 12.6, 0]); }) },
  ];
}

/** Everything that stands still for a race, plus the pools for boxes, coins and road hazards. */
export class World {
  constructor(scene, track, quality) {
    this.scene = scene; this.T = track; this.th = THEMES[track.def.theme]; this.q = quality; this.g = new THREE.Group(); scene.add(this.g); this.own = [];
    const th = this.th; scene.fog = new THREE.Fog(th.fog[0], th.fog[1], th.fog[2]); scene.background = new THREE.Color(th.fog[0]);
    this.roads = [track, ...track.branches]; this.pts = []; this.findBridges(); this.lights(); this.sky(); this.ground(); this.road(); this.walls(); this.plant(); this.furniture(); this.things();
  }
  mesh(geo, mat, cast = false, recv = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; this.g.add(m); this.own.push(geo); return m; }
  inst(geo, n, mat = MAT.matte, cast = true) { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; this.g.add(m); this.own.push(geo, m); return m; }

  /** Instances grouped into map squares, so whole groups behind the camera (or outside the shadow box) are skipped. */
  chunks(geo, list, cast, cell = 90, mat = MAT.matte, tag) {
    const by = new Map(); for (const it of list) { const e = it.m.elements, k = `${Math.floor(e[12] / cell)},${Math.floor(e[14] / cell)}`; if (!by.has(k)) by.set(k, []); by.get(k).push(it); }
    for (const l of by.values()) { const m = this.inst(geo, l.length, mat, cast); l.forEach((it, i) => { m.setMatrixAt(i, it.m); if (it.c) m.setColorAt(i, it.c); }); m.frustumCulled = true; m.computeBoundingSphere(); if (tag) m.userData.tag = tag; }
  }
  findBridges() {
    for (const P of this.roads) { P.up = new Uint8Array(P.n); for (let i = 0; i < P.n; i++) over: for (const Q of this.roads) for (let j = 0; j < Q.n; j += 2) if (P.y[i] - Q.y[j] > 7 && Math.hypot(P.x[i] - Q.x[j], P.z[i] - Q.z[j]) < P.limit + Q.limit + 6) { P.up[i] = 1; P.anyUp = true; break over; } }
    for (const P of this.roads) for (let i = 0; i < P.n; i += 2) this.pts.push([P.x[i], P.z[i], P.y[i], P.limit, P.up[i]]); // every bit of road, for shaping the land and keeping trees off it
    for (const b of this.T.branches) this.cut(b);
  }
  /** Where a side road meets the lap, note how far each edge is from the other road, so the shader can trim one against the other cleanly. */
  cut(b) {
    const T = this.T, L = {}; b.trim = (x, z, i) => { const j = b.mi[clamp(i, 0, b.n - 1)]; if (j < 0) return 99; return Math.abs(T.locate(x, z, j, L).lat); };
    T.trims ??= []; T.trims.push((x, z, i) => { let d = 99; for (const n of T.near[i]) if (n.b === b) { b.locate(x, z, n.j, L); if (L.s > 0.01 && L.s < b.length - 0.01) d = Math.min(d, Math.abs(L.lat) - b.hw); } return d; });
  }
  /** Distance past the other road's edge at this spot: negative = inside it. */
  clear(P, x, z, i) { if (P !== this.T) return P.trim(x, z, i) - this.T.hw; let d = 99; for (const f of P.trims ?? []) d = Math.min(d, f(x, z, i)); return d; }
  lights() {
    const th = this.th; this.sun = new THREE.DirectionalLight(th.sun, th.sunI); this.sunDir = new THREE.Vector3(...th.dir).normalize(); this.sun.castShadow = true; const c = this.sun.shadow.camera; c.left = c.bottom = -46; c.right = c.top = 46; c.near = 10; c.far = 220; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05;
    this.g.add(this.sun, this.sun.target, new THREE.HemisphereLight(...th.hemi));
  }
  /** Park the sun (and its shadow box) over whoever this view is following. */
  aimSun(p, ahead) { const t = this.sun.target.position.copy(p).addScaledVector(ahead, 22), s = 92 / 2048; t.x = Math.round(t.x / s / 8) * s * 8; t.z = Math.round(t.z / s / 8) * s * 8; this.sun.position.copy(t).addScaledVector(this.sunDir, 110); this.sun.target.updateMatrixWorld(); }
  /** The inside of the robot's tin body: riveted plates, two round windows for eyes and a grille for a mouth, with big cogs turning along the walls. */
  shell() {
    const o = this.center(), mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 d; void main(){ vec3 n=normalize(d); float lon=atan(n.x,n.z)/6.28318*20., lat=asin(clamp(n.y,-1.,1.))/1.5708*7.; vec2 c=vec2(fract(lon),fract(lat)), q=min(c,1.-c)*vec2(1.,1.15); float id=mod(floor(lon)+floor(lat),2.);
        vec3 k=mix(vec3(.10,.20,.29),vec3(.13,.25,.34),id); if(mod(floor(lat)+20.,4.)<.5) k=mix(vec3(.55,.13,.09),vec3(.62,.17,.10),id); float edge=min(q.x*max(.25,cos(n.y*1.4)),q.y); k*=mix(.45,1.,smoothstep(.0,.035,edge)); k+=.07*smoothstep(.035,.05,edge)*(1.-smoothstep(.05,.075,edge));
        vec2 rv=abs(c-.5)-vec2(.40,.38); float rr=length(rv); k=mix(k,vec3(.62,.70,.76),smoothstep(.045,.032,rr)*.8); k*=1.-.35*smoothstep(.06,.045,length(rv+vec2(0.,.02)))*step(.045,rr);
        float g=0.; for(int i=0;i<2;i++){ float s=i==0?-1.:1.; vec3 e=normalize(vec3(s*.42,.40,1.)); float a=acos(clamp(dot(n,e),-1.,1.)); k=mix(k,vec3(.78,.62,.24),smoothstep(.262,.255,a)*smoothstep(.215,.222,a)); float in1=smoothstep(.216,.208,a); vec3 gl=mix(vec3(.75,1.,.98),vec3(.16,.72,.88),smoothstep(0.,.21,a)); vec2 w=n.xy-e.xy; gl*=1.-.55*smoothstep(.012,.006,min(abs(w.x),abs(w.y))); k=mix(k,gl*1.25,in1); g+=exp(-a*3.2)*.55; }
        if(n.z>0.&&abs(n.x/n.z)<.38&&n.y>.02&&n.y<.13){ float b=step(.35,fract(n.x/n.z*18.)); k=mix(vec3(.05,.07,.1),vec3(1.2,.72,.25),b); } k+=vec3(.35,.75,.85)*g*.55; k*=mix(.8,1.12,smoothstep(-.1,.8,n.y)); gl_FragColor=vec4(k,1.);
        #include <colorspace_fragment>
        }` });
    const m = this.mesh(new THREE.SphereGeometry(500, 40, 24), mat, false, false); m.frustumCulled = false; m.renderOrder = -10; this.own.push(mat);
    this.cogs = []; const cs = ['#e8b93a', '#d8752e', '#8fa3b5', '#c9493a', '#4f9fb0'], fm = new THREE.MeshLambertMaterial({ vertexColors: true, fog: true }); this.own.push(fm);
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283 + 0.25, big = i % 2 === 0, r = big ? 62 : 36, k = new Kit('matte'); cog(k, cs[i % 5], r, 9, big ? 16 : 11, [0, 0, 0]); const g = this.mesh(k.geometry(), fm, false, false); g.position.set(o.x + Math.sin(a) * (o.w / 2 + 165), r * 0.72 + (i % 3) * 16, o.z + Math.cos(a) * (o.d / 2 + 165)); g.rotation.y = Math.atan2(o.x - g.position.x, o.z - g.position.z); this.cogs.push([g, (i % 2 ? -1 : 1) * (big ? 0.16 : 0.27)]); }
  }
  sky() {
    if (this.th.indoor) return this.shell();
    const th = this.th, mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(th.sky[0]) }, b: { value: new THREE.Color(th.sky[1]) }, c: { value: new THREE.Color(th.sky[2]) }, sd: { value: this.sunDir.clone().setY(th.night ? 0.42 : 0.38).normalize() }, night: { value: th.night ? 1 : 0 }, sc: { value: new THREE.Color(th.night ? '#fff6dc' : '#fffbe8') } },
      vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 d; uniform vec3 a,b,c,sd,sc; uniform float night;
        float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
        void main(){ vec3 n=normalize(d); float y=n.y; vec3 k=mix(c,b,smoothstep(-.02,.2,y)); k=mix(k,a,smoothstep(.15,.75,y)); float s=dot(n,normalize(sd));
        k=mix(k,sc,smoothstep(.9965,.9975,s)); k+=sc*.35*pow(max(s,0.),night>.5?90.:28.)*(night>.5?.7:1.);
        if(night>.5){ vec3 q=floor(n*170.); float st=step(.9965,h(q)); k+=st*smoothstep(.05,.4,y)*vec3(1.,.95,.85)*.9; }
        gl_FragColor=vec4(k,1.);
        #include <colorspace_fragment>
        }` });
    const m = this.mesh(new THREE.SphereGeometry(500, 32, 20), mat, false, false); m.frustumCulled = false; m.renderOrder = -10; this.own.push(mat);
    const r = rng(8), k = new Kit('matte'); for (const [x, y, z, s] of [[0, 0, 0, 1], [1.2, -0.1, 0.2, 0.8], [-1.2, -0.15, 0, 0.75], [0.5, 0.45, -0.2, 0.7], [2.0, -0.3, 0, 0.5], [-1.9, -0.32, 0.1, 0.5]]) k.ball(th.night ? '#6a5aa8' : '#ffffff', s, [x, y, z], [1.2, 0.75, 1], undefined, 8);
    const n = 26, cl = this.inst(k.geometry(), n, new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: th.night ? '#2a1f55' : '#8fa8b8', emissiveIntensity: 0.55 }), false), M = new THREE.Matrix4(); const o = this.center();
    for (let i = 0; i < n; i++) { const a = r() * 6.28, d = 260 + r() * 260, s = 13 + r() * 20; cl.setMatrixAt(i, M.makeRotationY(r() * 6).scale(new THREE.Vector3(s, s * 0.7, s)).setPosition(o.x + Math.cos(a) * d, 95 + r() * 90, o.z + Math.sin(a) * d)); }
    // far ridge line
    const rk = new Kit('matte'), col = { snow: ['#8fb4d8', '#ffffff'], beach: ['#6fc0a8', '#8fd6b0'], jungle: ['#3f8a62', '#6aab78'], night: ['#3a2f72', '#54458f'] }[this.T.def.theme];
    for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.283 + r() * 0.1, d = 440 + r() * 60, h = (this.T.def.theme === 'beach' ? 34 : 105) * (0.55 + r() * 0.8), w = h * (this.T.def.theme === 'beach' ? 2.6 : 0.95), p = [o.x + Math.cos(a) * d, h / 2 - 12, o.z + Math.sin(a) * d]; if (this.T.def.theme === 'beach' && Math.sin(a) < 0.35) continue; rk.cyl(col[0], 0.5, w, h, p, [0, r() * 3, 0], undefined, 6); if (this.T.def.theme === 'snow' || this.T.def.theme === 'night') rk.cyl(col[1], 0.6, w * 0.4, h * 0.4, [p[0], p[1] + h * 0.302, p[2]], [0, r() * 3, 0], undefined, 6); }
    const ridge = this.mesh(rk.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, flatShading: true, emissive: th.fog[0], emissiveIntensity: 0.28 }), false, false); ridge.frustumCulled = false; ridge.userData.tag = 'ridge';
  }
  center() { if (this._c) return this._c; const T = this.T, X = [Math.min(...T.x), Math.max(...T.x)], Z = [Math.min(...T.z), Math.max(...T.z)]; return (this._c = { x: (X[0] + X[1]) / 2, z: (Z[0] + Z[1]) / 2, w: X[1] - X[0], d: Z[1] - Z[0], minY: Math.min(...T.y) }); }
  /** Land height: hugs the road inside the corridor and rolls away outside it. */
  land(x, z) {
    const T = this.T, th = this.th; let near = Infinity, ny = 0, low = Infinity;
    for (const [px, pz, py, lim, up] of this.pts) { if (up) continue; const d = Math.hypot(px - x, pz - z) - lim; if (d < near) { near = d; ny = py; } if (d < 9 && py < low) low = py; }
    const c = this.center(), far = Math.hypot((x - c.x) / (c.w / 2 + 120), (z - c.z) / (c.d / 2 + 120));
    let hill = c.minY - 3 + (noise(x / 55, z / 55) * 0.65 + noise(x / 21, z / 21) * 0.35) * th.hill;
    if (th.ocean) hill = lerp(hill, -9, clamp((far - 0.62) * 3.2 - (z > c.z + 60 ? 0.8 : 0), 0, 1));
    const base = (low < Infinity ? low : ny) - 1.7, u = clamp((near - 7) / 42, 0, 1), s = u * u * (3 - 2 * u);
    this._near = near; return lerp(base, hill, s);
  }
  ground() {
    const th = this.th, c = this.center(), W = c.w + 420, D = c.d + 420, nx = Math.round(W / 7), nz = Math.round(D / 7), geo = new THREE.PlaneGeometry(W, D, nx, nz).rotateX(-H).translate(c.x, 0, c.z), p = geo.attributes.position, col = new Float32Array(p.count * 3), A = new THREE.Color(th.ground[0]), B = new THREE.Color(th.ground[1]), C = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = this.land(x, z); p.setY(i, y); const m = th.ocean ? clamp((y - 5) / 6 + noise(x / 18, z / 18) - 0.4, 0, 1) : noise(x / 24, z / 24); C.copy(A).lerp(B, m).multiplyScalar(0.94 + hash(x, z) * 0.1); C.toArray(col, i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); this.landGeo = geo;
    const src = geo.index.array, N = 5, tiles = Array.from({ length: N * N }, () => []); // same vertices, cut into tiles so land behind the camera is skipped
    for (let i = 0; i < src.length; i += 3) { const v = src[i], tx = clamp(Math.floor(((p.getX(v) - c.x) / W + 0.5) * N), 0, N - 1), tz = clamp(Math.floor(((p.getZ(v) - c.z) / D + 0.5) * N), 0, N - 1); tiles[tz * N + tx].push(src[i], src[i + 1], src[i + 2]); }
    let floor; for (const t of tiles) { if (!t.length) continue; const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) g.setAttribute(k, geo.attributes[k]); g.setIndex(t); const b = new THREE.Box3(), v = new THREE.Vector3(); for (const i of t) b.expandByPoint(v.fromBufferAttribute(p, i)); g.boundingBox = b; g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); this.mesh(g, th.indoor ? (floor ??= this.board()) : MAT.matte); }
    if (th.ocean) {
      this.seaU = { t: { value: 0 } }; const mat = new THREE.MeshStandardMaterial({ color: th.ocean, roughness: 0.18, metalness: 0.05 }); this.own.push(mat);
      mat.onBeforeCompile = (s) => { s.uniforms.t = this.seaU.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 wp; uniform float t;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat w=sin(wp.x*.11+t+sin(wp.y*.07+t*.6)*2.)+sin(wp.y*.16-t*.8+sin(wp.x*.05)*2.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.95,.92),smoothstep(1.55,1.9,w)*.7); diffuseColor.rgb*=.92+.08*w*.5;'); };
      this.mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-H).translate(c.x, 0.6, c.z), mat, false, true);
    }
  }
  /** Circuit-board floor: gold tracks and solder dots over green. */
  board() { const m = new THREE.MeshLambertMaterial({ vertexColors: true }); this.own.push(m); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 wp; float hh(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }').replace('#include <color_fragment>', '#include <color_fragment>\n{ vec2 u=wp/9.; vec2 c=floor(u), f=fract(u)-.5; float t=9.; float h=hh(c), aa=fwidth(u.x)+.004; if(h<.62) t=min(t,abs(f.y)); if(hh(c+7.)<.5) t=min(t,abs(f.x)); if(h>.45) t=min(t,abs(f.y-.18)); float line=1.-smoothstep(.035,.035+aa,t); float dt=length(f); float dot1=(1.-smoothstep(.13,.13+aa,dt))*step(.6,hh(c+3.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.60,.16),clamp(line*.38+dot1*.8,0.,1.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.10,.09),(1.-smoothstep(.055,.055+aa,dt))*step(.6,hh(c+3.))); }'); }; m.customProgramCacheKey = () => 'board'; return m; }
  /** Build a ribbon along the lap from cross-section points [[lat, dy, colorA, colorB?], ...]. */
  ribbon(sec, { uv = false, period = 2, skip, P = this.T, trim = null } = {}) {
    const T = P, cl = [], last = T.closed ? T.n : T.n - 1, pos = [], col = [], tex = [], idx = [], m = sec.length, C = new THREE.Color(), rep = Math.round(T.length / 16);
    const put = (i, seg) => { const j = T.I(i), a = T.ang[j], rx = -Math.cos(a), rz = Math.sin(a), rh = T.ramp(j * T.ds + 1e-4); for (const [lat, dy, ca, cb, noRamp] of sec) { pos.push(T.x[j] + rx * lat, T.y[j] - lat * T.bank[j] + dy + (noRamp ? 0 : rh), T.z[j] + rz * lat); if (trim !== null) cl.push(this.clear(T, T.x[j] + rx * lat, T.z[j] + rz * lat, j) - trim); if (!uv) C.set(cb && Math.floor(seg / period) % 2 ? cb : ca).toArray(col, col.length); else tex.push(0.5 + (lat / T.hw) * 0.5, (i / T.n) * rep); } };
    // striped strips get their own vertices per segment so the stripes stay crisp
    const crisp = !uv && sec.some((q) => q[3]); if (crisp) for (let i = 0; i < last; i++) { put(i, i); put(i + 1, i); } else for (let i = 0; i <= last; i++) put(i, i);
    for (let i = 0; i < last; i++) { if (skip?.(i)) continue; const o = crisp ? i * 2 * m : i * m; for (let k = 0; k < m - 1; k++) { const a = o + k, b = a + m; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); else g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); if (trim !== null) g.setAttribute('cut', new THREE.Float32BufferAttribute(cl, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  road() {
    const T = this.T, th = this.th, hw = T.hw, L = T.limit, tex = roadTexture(th), mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }), vm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); this.own.push(tex, mat, vm);
    const trimmed = (m) => { m.onBeforeCompile = (q) => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute float cut; varying float vCut;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCut = cut;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCut;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vCut < 0.0) discard;'); }; m.customProgramCacheKey = () => 'cut'; return m; };
    const dirt = { snow: '#9fb4cf', beach: '#d9b77a', jungle: '#6e4c30', night: '#6a4a5c', robot: '#5b6675' }[T.def.theme], tex2 = roadTexture({ road: dirt, lane: dirt, dirt: true }), mat2 = new THREE.MeshStandardMaterial({ map: tex2, roughness: 1, side: THREE.DoubleSide }), matC = trimmed(mat.clone()), vc = trimmed(vm.clone()); trimmed(mat2); this.own.push(tex2, mat2, matC, vc);
    const bt = document.createElement('canvas'); bt.width = 256; bt.height = 512; { const q = bt.getContext('2d'); q.fillStyle = '#23272f'; q.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 32) { q.fillStyle = '#343b47'; q.fillRect(0, y, 256, 7); } q.strokeStyle = '#ff9d2e'; q.lineWidth = 26; q.lineJoin = 'miter'; for (const y of [60, 316]) { q.beginPath(); q.moveTo(48, y); q.lineTo(128, y + 84); q.lineTo(208, y); q.stroke(); } } const btx = new THREE.CanvasTexture(bt); btx.wrapS = btx.wrapT = THREE.RepeatWrapping; btx.colorSpace = THREE.SRGBColorSpace; btx.anisotropy = 8; const beltM = trimmed(new THREE.MeshStandardMaterial({ map: btx, roughness: 0.8, side: THREE.DoubleSide })); this.own.push(btx, beltM); if (T.branches.some((b) => b.belt)) this.beltTex = btx;
    const sh = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString(), d = sh(th.verge, 0.86), g = sh(th.ground[0], 0.9);
    for (const P of this.roads) {
      const hw = P.hw, L = P.limit, side = P !== T, cross = []; for (let i = 0; i <= 8; i++) cross.push([-hw + (i / 4) * hw, 0.02]); this.mesh(this.ribbon(cross, { uv: true, P, trim: side ? -0.06 : null }), side ? (P.belt ? beltM : P.rough ? mat2 : matC) : mat);
      for (const s of [-1, 1]) {
        const curb = P.belt ? ['#f5b81f', '#23272f'] : P.rough ? [sh(dirt, 0.8), sh(dirt, 0.62)] : th.curb; // on the lap, everything beside the tarmac stops where a side road crosses it, and the other way about
        this.mesh(this.ribbon([[s * (hw - 0.05), 0.03, ...curb], [s * (hw + 0.2), 0.12, ...curb], [s * (hw + 0.75), 0.02, ...curb]], { period: 1, P, trim: 0 }), vc);
        this.mesh(this.ribbon([[s * (hw + 0.7), 0, sh(th.verge, 0.86), sh(d, 0.86)], [s * (hw + 1.6), 0, th.verge, d], [s * (L - 1.2), 0, th.verge, d], [s * L, 0, sh(th.verge, 0.55), sh(d, 0.55)]], { period: 4, P, trim: side ? T.limit - T.hw - 0.4 : 0.6 }), vc); // soft shade where the ground meets the kerb and barrier
        this.mesh(this.ribbon([[s * L, 0, th.verge], [s * (L + 2.5), -1.1, g], [s * (L + 10), -7, g]], { P, trim: side ? T.limit - T.hw : 3.6, skip: (i) => P.up[i] }), vc);
        if (P.anyUp) this.mesh(this.ribbon([[s * L, 0.1, '#6e4a2c', '#86603a'], [s * (L + 0.4), 0.1, '#6e4a2c', '#86603a'], [s * (L + 0.4), -1.6, '#6e4a2c', '#86603a'], [0, -1.6, '#5a3d26', '#6b4a2e', true]], { period: 1, P, trim: side ? T.limit - T.hw : 3.6, skip: (i) => !P.up[i] }), vc, true);
      }
    }
    for (const b of T.branches) this.fork(b);
    const lips = this.roads.flatMap((P) => P.ramps.map((r) => [P, r]));
    for (const [T, r] of lips) { const hw = T.hw; // painted chevrons and a lit lip on every jump
      const k = new Kit('matte'); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const s = r.s + 2 + j * 4.5, lat = (i - 2) * (hw / 2.6), p = T.point(s, lat), pitch = Math.atan2(T.height(s + 1, lat) - T.height(s - 1, lat), 2); for (const q of [-1, 1]) { const o = T.point(s, lat + q * 0.5); k.box('#ffd21f', 0.42, 0.05, 1.8, [o.x, o.y + 0.1, o.z], [-pitch, o.a + q * 0.62, 0], 'glow'); } }
      const g = k.build(false); this.g.add(g); const face = new Kit(), e = T.point(r.s + r.len - 0.05, 0); face.box('#e8432e', hw * 2, r.h + 0.4, 0.35, [e.x, e.y - r.h / 2 - 0.1, e.z], [0, e.a, 0]); for (let i = 0; i < 9; i++) { const p = T.point(r.s + r.len + 0.1, (i - 4) * hw / 4.6); face.ball('#fff3d6', 0.24, [p.x, e.y - r.h * 0.45, p.z], undefined, undefined, 8); } this.g.add(face.build());
    }
    this.padMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float t; void main(){ float c=fract(v.y*3.-abs(v.x-.5)*1.6-t*2.2); float b=smoothstep(.45,.5,c); vec3 k=mix(vec3(.02,.42,.75),vec3(.25,1.,.9),b); float e=smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x); gl_FragColor=vec4(pow(mix(vec3(1.),k,e),vec3(2.2))*(1.+b*.9),.95);\n#include <colorspace_fragment>\n}' }); this.own.push(this.padMat);
    for (const p of T.pads) { const g = new THREE.PlaneGeometry(4.4, 6.4, 4, 6), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const q = p.path.point(p.s + a.getY(i), p.lat + a.getX(i)); a.setXYZ(i, q.x, q.y + 0.07, q.z); } this.padMat.side = THREE.DoubleSide; this.mesh(g, this.padMat, false, false); }
  }
  verge(i) { let l = 0; for (const { b } of this.T.near[i]) l = Math.max(l, b.limit - b.hw); return l; }
  /** Signs at a turning: a lit arrow board on the point where the roads part. */
  fork(b) {
    const T = this.T, k = new Kit(), short = b.kind === 'short', i = Math.min(b.n - 1, b.z0 + 1), p = b.point(i * b.ds, -b.side * (b.limit + 1.1)), a = b.point(Math.max(0, i * b.ds - 34), 0).a, f = [Math.sin(a), Math.cos(a)], r = [-Math.cos(a), Math.sin(a)], at = (x, y, z = 0) => [p.x + r[0] * x + f[0] * z, p.y + y, p.z + r[1] * x + f[1] * z], col = short ? '#e8432e' : '#2f7de0';
    for (const x of [-1.5, 1.5]) k.cyl('#5a3d26', 0.12, 0.15, 3.6, at(x, 1.8)); k.soft('#fff3d6', 4.6, 2.1, 0.22, at(0, 3.4), [0, a, 0]).soft(col, 4.2, 1.7, 0.26, at(0, 3.4), [0, a, 0]);
    for (let q = 0; q < (short ? 3 : 2); q++) for (const e of [-1, 1]) k.box('#ffe27a', 0.95, 0.2, 0.3, at(b.side * (-1.05 + q * (short ? 1 : 1.5)), 3.4 + e * 0.3), [0, a, e * b.side * 0.75], 'glow'); this.g.add(k.build());
  }
  walls() {
    const T = this.T, th = this.th, id = T.def.theme, k = new Kit('matte');
    if (id === 'snow') k.cyl('#ffffff', 0.56, 0.56, 2.92, [0, 0.46, 0], [H, Math.PI / 8, 0], undefined, 8); else if (id === 'robot') k.cyl('#ffffff', 0.46, 0.46, 2.96, [0, 0.5, 0], [H, 0, 0], undefined, 10).cyl('#cfd6de', 0.6, 0.6, 0.42, [0, 0.5, 1.3], [H, 0, 0], undefined, 10); else if (id === 'beach') k.box('#ffffff', 0.25, 0.32, 3, [0, 0.95, 0]).box('#ffffff', 0.25, 0.32, 3, [0, 0.4, 0]).cyl('#ffffff', 0.2, 0.2, 1.3, [0, 0.6, 0], undefined, undefined, 8);
    else if (id === 'jungle') k.cyl('#ffffff', 0.4, 0.4, 3.0, [0, 0.4, 0], [H, 0, 0], undefined, 8).cyl('#ffffff', 0.34, 0.34, 3.0, [0, 1.0, 0], [H, 0, 0], undefined, 8); else k.box('#ffffff', 1, 1.1, 3.02, [0, 0.5, 0]).box('#ffffff', 1, 0.75, 1.5, [0, 1.4, 0]);
    const n = Math.floor(T.length / 3), list = [], M = new THREE.Matrix4(), e = new THREE.Euler(0, 0, 0, 'YXZ'), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), A = new THREE.Color(th.wall[0]), B = new THREE.Color(th.wall[1]), lit = [];
    for (const P of this.roads) { const n = Math.floor(P.length / 3); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const st = ((i + 0.5) / n) * P.length, lat = s * (P.limit + 0.15), p = P.point(st, lat), ci = P.I(Math.round(st / P.ds)), past = this.clear(P, p.x, p.z, ci); if (past < (P === T ? this.verge(ci) : T.limit - T.hw) - 0.2) continue; // no barrier across a turning
      const h = P.sample(P.y, st) - lat * P.sample(P.bank, st), g = Math.atan2(P.sample(P.y, st + 1.5) - P.sample(P.y, st - 1.5), 3); e.set(-g, p.a, 0); const stretch = 1 - s * P.sample(P.k, st) * P.limit; one.z = clamp(stretch * 1.02, 0.4, 2); list.push({ m: new THREE.Matrix4().compose(v.set(p.x, h, p.z), q.setFromEuler(e), one), c: Math.floor(i / 2) % 2 ? A : B }); if (i % 6 === 0) lit.push([p.x, h, p.z, p.a, P, st, s]); } }
    this.chunks(k.geometry(), list, false, 90, MAT.matte, 'wall'); // the shaded verge stands in for barrier shadows
    if (th.night) { const l = new Kit('matte'); l.cyl('#4a2f2a', 0.09, 0.09, 4.2, [0, 2.1, 0], undefined, undefined, 6).box('#4a2f2a', 0.1, 0.1, 1.2, [0, 4.15, 0.4]); const glow = new Kit('glow'); glow.ball('#ff6a3c', 0.55, [0, 3.35, 0.9], [1, 0.85, 1], undefined, 8).cyl('#ffd98a', 0.25, 0.25, 1.05, [0, 3.35, 0.9], undefined, undefined, 8).cyl('#f5b81f', 0.03, 0.03, 0.5, [0, 2.6, 0.9]); const at = lit.map(([x, y, z, r, , , s]) => ({ m: new THREE.Matrix4().makeRotationY(r + s * H).setPosition(x, y + 1, z) })); this.chunks(l.geometry(), at, false, 120); this.chunks(mergeGeometries(glow.parts.glow), at, false, 120, MAT.glow);
      // warm pools of light on the ground under each lantern
      const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'varying vec2 v; void main(){ v=uv-.5; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ float d=max(0.,1.-length(v)*2.); gl_FragColor=vec4(vec3(1.,.34,.1)*d*d*.75,1.); }' }), pool = this.inst(new THREE.PlaneGeometry(15, 15).rotateX(-H), lit.length, pm, false); this.own.push(pm); pool.receiveShadow = false;
      lit.forEach(([, , , , P, st, s], i) => { const q2 = P.point(st, s * (P.limit - 4)), g = Math.atan2(P.sample(P.y, st + 3) - P.sample(P.y, st - 3), 6); e.set(-g, q2.a, Math.atan(P.sample(P.bank, st))); pool.setMatrixAt(i, M.compose(v.set(q2.x, q2.y + 0.1, q2.z), q.setFromEuler(e), one.set(1, 1, 1))); }); }
  }
  plant() {
    const T = this.T, r = rng(21), c = this.center(), kinds = scenery(T.def.theme), total = this.q === 'low' ? 260 : 460, sum = kinds.reduce((a, k) => a + k.w, 0), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), P = new THREE.Vector3(), taken = [];
    for (const k of kinds) {
      const want = Math.round((total * k.w) / sum), list = [];
      for (let t = 0; t < want * 14 && list.length < want; t++) {
        let x, z; if (r() < 0.7) { const s = r() * T.length, p = T.point(s, (r() < 0.5 ? -1 : 1) * (T.limit + (k.big ? 13 : 4) + r() * r() * 55)); x = p.x; z = p.z; } else { x = c.x + (r() - 0.5) * (c.w + 260); z = c.z + (r() - 0.5) * (c.d + 260); }
        const y = this.land(x, z), sc = k.s[0] + r() * (k.s[1] - k.s[0]); let near = Infinity; for (const [px, pz, , lim] of this.pts) near = Math.min(near, Math.hypot(px - x, pz - z) - lim);
        if (near < (k.big ? (T.def.arena ? 19 : 11) : T.def.arena ? 11 : 3.6) || (this.th.ocean && y < 1.4)) continue; const rad = k.big ? 9 : 3; if (taken.some((o) => Math.hypot(o[0] - x, o[1] - z) < rad + o[2])) continue; taken.push([x, z, k.big ? 6 : 1]);
        const face = k.big ? Math.atan2(T.x[0] - x, T.z[0] - z) : r() * 6.28; list.push(M.compose(P.set(x, y - 0.25, z), q.setFromAxisAngle(Y, face), S.setScalar(sc)).clone());
      }
      this.chunks(k.g, list.map((m) => ({ m })), true, 90, MAT.matte, 'plant' + kinds.indexOf(k)); /* the tags tell the native game which Blender model to stand in */
    }
    this.taken = taken;
    const p = this.landGeo.attributes.position, col = this.landGeo.attributes.color; for (let i = 0; i < p.count; i++) { let k = 1; const x = p.getX(i), z = p.getZ(i); for (const o of taken) { const d = (o[0] - x) ** 2 + (o[1] - z) ** 2; if (d < 64) k *= 0.8 + 0.2 * (d / 64); } if (k < 1) { k = Math.max(0.55, k); col.setXYZ(i, col.getX(i) * k, col.getY(i) * k, col.getZ(i) * k); } }
  }
  furniture() { // start arch, line, crowd, balloons
    if (this.T.def.arena) { const c = this.center(), th = this.th, k = new Kit(), y = this.T.y[0]; k.cyl(th.curb[0], 4.4, 4.9, 0.7, [c.x, y + 0.2, c.z], undefined, undefined, 28).cyl(th.curb[1], 3, 3.5, 0.5, [c.x, y + 0.7, c.z], undefined, undefined, 28).ball('#f5b81f', 1.1, [c.x, y + 1.0, c.z], [1, 0.6, 1], undefined, 20); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; k.ball(i % 2 ? '#f5b81f' : '#fff3d6', 0.34, [c.x + Math.sin(a) * 4, y + 0.68, c.z + Math.cos(a) * 4]); } this.g.add(k.build()); this.crowd = this.inst(new THREE.BoxGeometry(0.01, 0.01, 0.01).toNonIndexed(), 1, MAT.matte, false); this.seats = []; this.balloons = []; return; }
    const T = this.T, th = this.th, k = new Kit(), p = T.point(0, 0), w = T.limit + 0.8, at = (lat, y, f = 0) => { const q = T.point(f, lat); return [q.x, p.y + y, q.z]; };
    for (const s of [-1, 1]) k.cyl('#fff3d6', 0.55, 0.7, 9, at(s * w, 4.5)).ball('#f5b81f', 0.9, at(s * w, 9.4)); k.soft('#e8432e', w * 2, 2.3, 0.7, at(0, 8.1), [0, p.a, 0], undefined, 0.4);
    for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) k.box((i + j) % 2 ? '#1d1f26' : '#ffffff', 1, 0.5, 0.05, at(-w + 1.2 + (i * (w * 2 - 2.4)) / 25, 7.35 + j * 0.5, -0.4), [0, p.a, 0]);
    { const o = k.build(); o.children.forEach((q) => (q.userData.tag = 'arch')); this.g.add(o); } this.sign(p, at(0, 8.75, -0.42));
    const line = new Kit('matte'); for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) { const q = T.point(j * 1.05 - 1, -T.hw + ((i + 0.5) * T.hw) / 8); line.box((i + j) % 2 ? '#1d1f26' : '#ffffff', T.hw / 8, 0.04, 1.05, [q.x, q.y + 0.045, q.z], [0, q.a, 0]); } this.g.add(line.build(false));
    // stands with a bouncing crowd
    const st = new Kit('matte'), seats = []; for (const s of [-1, 1]) for (let row = 0; row < 4; row++) { const q = T.point(-22, s * (T.limit + 3 + row * 1.5)); st.box(row % 2 ? th.curb[0] : '#fff3d6', 1.55, 0.7 + row * 0.8, 34, [q.x, p.y + 0.1 + row * 0.4, q.z], [0, q.a, 0]); for (let i = 0; i < 24; i++) { const u = T.point(-22 + (i - 11.5) * 1.35, s * (T.limit + 3 + row * 1.5)); seats.push([u.x, p.y + 0.45 + row * 0.8, u.z, u.a + s * H]); } }
    { const o = st.build(false); o.children.forEach((q) => (q.userData.tag = 'stands')); this.g.add(o); } const pk = new Kit('matte'); pk.cyl('#ffffff', 0.2, 0.32, 0.8, [0, 0.4, 0], undefined, undefined, 7).ball('#e0b08a', 0.24, [0, 1.0, 0], undefined, undefined, 8).cyl('#ffffff', 0.07, 0.07, 0.6, [0.3, 0.95, 0], [0, 0, -0.5], undefined, 5).cyl('#ffffff', 0.07, 0.07, 0.6, [-0.3, 0.95, 0], [0, 0, 0.5], undefined, 5);
    this.crowd = this.inst(pk.geometry(), seats.length, MAT.matte, false); this.seats = seats; const cs = ['#e8432e', '#f5b81f', '#2f7de0', '#59b33c', '#f06ba8', '#fff3d6', '#8a5cf0'], C = new THREE.Color(); seats.forEach((s, i) => this.crowd.setColorAt(i, C.set(cs[(i * 5) % 7])));
    this.balloons = []; const c = this.center(), cols = [['#e8432e', '#fff3d6'], ['#f5b81f', '#12a89a'], ['#2f7de0', '#ffffff'], ['#f06ba8', '#ffe27a']]; cols.forEach(([a, b], i) => { const o = new Kit('matte'); for (let j = 0; j < 8; j++) o.add(new THREE.SphereGeometry(7, 4, 12, (j / 8) * Math.PI * 2, Math.PI / 4).toNonIndexed(), j % 2 ? a : b, [0, 0, 0], [0, 0, 0], [1, 1.15, 1]); o.parts.matte.forEach((g) => g.deleteAttribute('uv')); o.cyl(a, 3.2, 1.4, 4.2, [0, -8.3, 0], undefined, undefined, 12).box('#8a5a2b', 2.2, 1.7, 2.2, [0, -12.6, 0]); if (th.indoor) { o.parts = {}; o.cyl('#22262e', 0.25, 0.25, 90, [0, 52, 0], undefined, undefined, 6).cyl('#e8b93a', 2.2, 2.8, 3.4, [0, 6.4, 0]).cyl('#8a6a1a', 2.9, 2.9, 0.5, [0, 4.8, 0]).ball('#fff0b8', 4.6, [0, 0.6, 0], [1, 1.12, 1], 'glow'); } const g = o.build(false), an = i * 1.7 + 0.5; g.position.set(c.x + Math.cos(an) * (c.w * 0.38 + 30), 58 + i * 9, c.z + Math.sin(an) * (c.d * 0.38 + 30)); g.userData.y = g.position.y; this.g.add(g); this.balloons.push(g); });
  }
  sign(p, pos) { const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#fff3d6'; g.font = '84px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(this.T.def.name.toUpperCase(), 512, 52); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const mt = new THREE.MeshBasicMaterial({ map: t, transparent: true }), m = this.mesh(new THREE.PlaneGeometry(12, 1.125), mt, false, false); m.position.set(...pos); m.rotation.y = p.a + Math.PI; this.own.push(t, mt); }
  things() {
    const T = this.T; this.boxes = this.inst(boxGeometry(), Math.max(1, T.boxes.length), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, emissive: '#5a4210', emissiveIntensity: 0.6 })); this.glass = this.inst(new THREE.BoxGeometry(1.5, 1.5, 1.5), Math.max(1, T.boxes.length), new THREE.MeshStandardMaterial({ color: '#29c7b8', transparent: true, opacity: 0.38, roughness: 0.1, depthWrite: false }), false); this.coins = this.inst(coinGeometry(), Math.max(1, T.coins.length), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.35, emissive: '#6b4300', emissiveIntensity: 0.7 }));
    this.boxes.count = this.glass.count = T.boxes.length; this.coins.count = T.coins.length;
    this.haz = T.hazards.map((h) => { const o = HAZARD[h.kind](); this.g.add(o); return o; });
  }
  update(time, dt, fx) {
    const T = this.T, M = (this._M ??= new THREE.Matrix4()), E = (this._E ??= new THREE.Euler()), Q = (this._Q ??= new THREE.Quaternion()), P = (this._P ??= new THREE.Vector3()), S = (this._S ??= new THREE.Vector3());
    this.padMat.uniforms.t.value = time; if (this.beltTex) this.beltTex.offset.y = (time * 0.7) % 1; for (const [g, v] of this.cogs ?? []) g.rotateZ(v * dt); if (this.seaU) this.seaU.t.value = time;
    T.boxes.forEach((b, i) => { const s = b.off > 0 ? clamp(1 - b.off / 0.25, 0, 1) : 1; M.compose(P.set(b.x, b.y + 1.25 + Math.sin(time * 2.4 + i) * 0.12, b.z), Q.setFromEuler(E.set(0.25, time * 1.3 + i, 0.2)), S.setScalar(Math.max(0.001, s))); this.boxes.setMatrixAt(i, M); this.glass.setMatrixAt(i, M); }); this.boxes.instanceMatrix.needsUpdate = this.glass.instanceMatrix.needsUpdate = true;
    T.coins.forEach((b, i) => { M.compose(P.set(b.x, b.y + 0.85, b.z), Q.setFromEuler(E.set(0, time * 3.2 + i * 0.35, 0)), S.setScalar(b.off > 0 ? 0.001 : 1)); this.coins.setMatrixAt(i, M); }); this.coins.instanceMatrix.needsUpdate = true;
    T.hazards.forEach((h, i) => { const o = this.haz[i], p = T.point(h.s, h.lat, (this._hp ??= {})), v = Math.cos(time * h.speed + h.phase) * h.amp * h.speed; o.position.set(p.x, p.y, p.z); const roll = o.userData.roll; if (roll) { o.rotation.y = p.a - H; roll.rotation.x += (v * dt) / 1.6; } else if (h.kind === 'yeti') { const w = time * 7; o.rotation.set(0, p.a + Math.PI + (Math.abs(v) > 1.6 ? Math.sign(v) * 0.9 : 0), Math.sin(w) * 0.09); o.position.y += Math.abs(Math.sin(w)) * 0.28; } else if (h.kind === 'spring') { const b = Math.abs(Math.sin(time * 4.6 + i)); o.rotation.set(0, p.a + Math.PI, 0); o.position.y += b * 1.5; o.scale.set(1.08 - b * 0.12, 0.72 + b * 0.36, 1.08 - b * 0.12); } else { o.rotation.set(0, p.a + Math.PI, Math.sin(time * 14) * 0.05); o.position.y += Math.abs(Math.sin(time * 12)) * 0.12; } });
    if (((this._f = (this._f ?? 0) + 1) & 1) === 0) { this.seats.forEach(([x, y, z, a], i) => { M.makeRotationY(a).setPosition(x, y + Math.max(0, Math.sin(time * 6 + i * 1.9)) * 0.28, z); this.crowd.setMatrixAt(i, M); }); this.crowd.instanceMatrix.needsUpdate = true; if (!this.crowd.frustumCulled) { this.crowd.computeBoundingSphere(); this.crowd.boundingSphere.radius += 2; this.crowd.frustumCulled = true; } }
    for (const [i, b] of this.balloons.entries()) { b.position.y = b.userData.y + Math.sin(time * 0.4 + i) * 3; b.rotation.y = time * 0.05 + i; }
  }
  dispose() { this.scene.remove(this.g); this.g.traverse((o) => { o.geometry?.dispose?.(); if (o.isInstancedMesh) o.dispose(); }); for (const o of this.own) o.dispose?.(); this.sun.shadow.map?.dispose(); }
}
