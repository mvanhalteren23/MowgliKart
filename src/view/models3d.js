import * as THREE from 'three';
import url from '../assets/models.bin?url';
import standUrl from '../assets/stand.bin?url';
/**
 * Drivers and karts modelled in Blender (art/*.py), one binary file of named parts.
 * Every vertex carries its own colour, roughness, metalness, glow and baked contact shade, so any part is one draw call.
 */
let head = null; const bufs = [], cache = new Map();
async function get(url) {
  for (let n = 0; ; n++) try { const r = await fetch(url); if (!r.ok) throw new Error(`models ${r.status}`); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), l = new DataView(b).getUint32(0, true); const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), i = bufs.push(b.slice(4 + l)) - 1; for (const k in h) h[k].file = i; head = { ...head, ...h }; return; } catch (e) { if (n >= 4) throw e; await new Promise((f) => setTimeout(f, 500 * 2 ** n)); }
}
export const loadModels = () => get(url);
let more = null; /** Legs and feet for the character select, fetched once the game is up. */
export const loadStanding = () => (more ??= get(standUrl).catch((e) => { more = null; throw e; }));
export const has = (n) => !!head?.[n];
/** Shared geometry of a part; `tint` recolours what the model marks as "driver's colour" (wheel hubs, trim). */
export function part(name, tint) {
  const key = tint ? name + tint : name; if (cache.has(key)) return cache.get(key); const h = head[name]; if (!h) throw new Error('no model ' + name);
  const buf = bufs[h.file], [off, n, ni, lo, sz] = h, pad = (v) => (v + 3) & ~3, q = new Uint16Array(buf, off, n * 3), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = lo[i % 3] + (q[i] / 65535) * sz[i % 3];
  let o = off + pad(n * 6); const nor = new Int8Array(buf.slice(o, o + n * 4)); o += n * 4; const tone = new Uint8Array(buf.slice(o, o + n * 4)); o += n * 4; const fin = new Uint8Array(buf.slice(o, o + n * 4)); o += n * 4;
  if (tint) { const c = new THREE.Color(tint).toArray().map((v) => Math.sqrt(v) * 255); for (let i = 0; i < n; i++) if (fin[i * 4 + 3] > 127) for (let j = 0; j < 3; j++) tone[i * 4 + j] = c[j]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('tone', new THREE.BufferAttribute(tone, 4, true)); g.setAttribute('fin', new THREE.BufferAttribute(fin, 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(o, o + ni * 2)), 1));
  g.computeBoundingSphere(); g.userData.shared = true; cache.set(key, g); return g;
}
const patch = (m) => {
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec4 tone; attribute vec4 fin; varying vec4 vTone; varying vec3 vFin;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTone = vec4(tone.rgb * tone.rgb, tone.a); vFin = fin.xyz;');
    s.fragmentShader = 'varying vec4 vTone; varying vec3 vFin;\n' + s.fragmentShader
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vTone.rgb * mix(1.0, 0.72 + 0.28 * vFin.z, step(vFin.y, 0.5)) * (1.0 - vFin.y);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = max(0.05, vTone.a);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFin.x;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vTone.rgb * vFin.y * 1.9;')
      /* baked shade darkens sky light fully and sunlight a little; a soft rim lifts the silhouette off the track */
      .replace('#include <aomap_fragment>', 'float sh = vFin.z; reflectedLight.indirectDiffuse *= sh; reflectedLight.indirectSpecular *= sh; reflectedLight.directDiffuse *= 0.55 + 0.45 * sh; float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0) * sh * (0.5 + 0.5 * vTone.a); reflectedLight.indirectDiffuse += vTone.rgb * rim * 0.28 * (1.0 - vFin.y);');
  }; m.customProgramCacheKey = () => 'model'; return m;
};
export const MODEL = patch(new THREE.MeshStandardMaterial({ envMapIntensity: 0.75 }));
export const GHOST = patch(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.24 }));
export const mesh = (name, tint, shadow = true) => { const m = new THREE.Mesh(part(name, tint), MODEL); m.castShadow = shadow; m.receiveShadow = true; return m; };
