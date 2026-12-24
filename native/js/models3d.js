// Stands in for src/view/models3d.js: parts live in the renderer's memory, scripts only hold their numbers.
import * as THREE from 'three';
let buf = null, head = null, base = 0; const cache = new Map();
export function loadModels() { buf = N.read('models.bin'); const l = new DataView(buf).getUint32(0, true); head = JSON.parse(N.str(buf, 4, l)); base = 4 + l; }
export const has = (n) => !!head?.[n];
class Ref extends THREE.BufferGeometry { constructor(gid) { super(); this.gid = gid; this.kind = 9; } clone() { return this; } applyMatrix4() { return this; } }
const hex = (c) => new THREE.Color(c).getHex() * 256 + 255;
export function part(name, tint) { if (name.endsWith('.far')) return (cache.get('far') ?? cache.set('far', new Ref(0)).get('far')); const key = tint ? name + tint : name; let g = cache.get(key); if (g) return g; const h = head[name]; if (!h) throw new Error('no model ' + name); const [o, n, ni, lo, sz] = h; cache.set(key, (g = new Ref(N.model(buf, base + o, n, ni, ...lo, ...sz, tint ? hex(tint) : -1)))); return g; }
/** Send every part over once, up front. */
export function warm(tints) { for (const n of Object.keys(head)) { if (n.endsWith('.far')) continue; if (n.startsWith('wheel.')) for (const t of tints) part(n, t); else part(n); } }
export const MODEL = new THREE.MeshStandardMaterial(), GHOST = new THREE.MeshStandardMaterial();
export const mesh = (name, tint, shadow = true) => { const m = new THREE.Mesh(part(name, tint), MODEL); m.castShadow = shadow; return m; };
