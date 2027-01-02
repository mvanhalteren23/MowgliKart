// Stands in for src/view/models3d.js: parts live in the renderer's memory, scripts only hold their numbers.
import * as THREE from 'three';
let head = null; const cache = new Map();
/** Two files: what both versions of the game share, and the native game's own giants, props, hats and prize karts. */
export function loadModels() { N.mesh(new Float32Array(9), null, null, null, new Uint32Array([0, 1, 2]), null, null, 0, 0); /* slot 0 means 'nothing', so no real shape may land there */ head = {}; for (const f of ['models.bin', 'stand.bin', 'extras.bin', 'scenery.bin']) { const buf = N.read(f), l = new DataView(buf).getUint32(0, true), h = JSON.parse(N.str(buf, 4, l)); for (const k in h) head[k] = [buf, 4 + l + h[k][0], ...h[k].slice(1)]; } }
export const loadStanding = () => Promise.resolve(); /* legs and feet are already aboard */
export const has = (n) => !!head?.[n];
class Ref extends THREE.BufferGeometry { constructor(gid) { super(); this.gid = gid; this.kind = 9; } clone() { return this; } applyMatrix4() { return this; } }
const hex = (c) => new THREE.Color(c).getHex() * 256 + 255;
/** In the pop-up book everything thrown, dropped or carried is made of paper: `paper.on` swaps the shapes. */
export const paper = { on: false }; const FOLDED = /^(it|gd|fo(?=\.eye\.0))\./, sheets = new Map(), folded = (n) => { let q = sheets.get(n); if (q === undefined) { q = n.replace(FOLDED, 'pi.'); sheets.set(n, (q = q !== n && head[q] ? q : null)); } return q; };
export function part(name, tint) { if (paper.on) name = folded(name) ?? name; if (name.endsWith('.far')) return (cache.get('far') ?? cache.set('far', new Ref(0)).get('far')); const key = tint ? name + tint : name; let g = cache.get(key); if (g) return g; const h = head[name]; if (!h) throw new Error('no model ' + name); if (closed) N.log(`SCRIPT model sent too late, it will turn into something else on the next course: ${key}`); const [buf, o, n, ni, lo, sz] = h; cache.set(key, (g = new Ref(N.model(buf, o, n, ni, ...lo, ...sz, tint ? hex(tint) : -1)))); return g; }
/** Send every part over once, up front. */
export const BALLOONS = ['#f5b81f', '#3fd0ff', '#ff6fb1', '#8be04e', '#e8432e', '#8a5cf0', '#12a89a', '#ff9a2e']; let closed = false; /** From here on the renderer hands out slots that the next course takes back. */ export const close = () => (closed = true);
export function warm(tints) { for (const t of BALLOONS) part('props.balloon', t); for (const n of Object.keys(head)) { if (n.endsWith('.far')) continue; if (n.startsWith('wheel.')) for (const t of tints) part(n, t); else part(n); } }
export const MODEL = new THREE.MeshStandardMaterial(), GHOST = new THREE.MeshStandardMaterial();
export const mesh = (name, tint, shadow = true) => { const m = new THREE.Mesh(part(name, tint), MODEL); m.castShadow = shadow; return m; };
/** How far a piece reaches from where it is hung, along x, y and z. */
export const reach = (n) => { const h = head[n]; return [0, 1, 2].map((i) => Math.max(0.05, Math.abs(h[4][i]), Math.abs(h[4][i] + h[5][i]))); };
