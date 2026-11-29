import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * "Canyon" skin: every visual in Sky Canyon comes from this one object, so art can be upgraded (or swapped for loaded
 * models) without touching flight, race or network code. Copy this file, change what the functions return, pass the new
 * skin to the View.
 *
 * Budget rules (Pico G2 4K class hardware):
 *   - no real-time lights: lighting is baked into vertex colours, everything draws with unlit materials
 *   - the distant world (sky, clouds, three mountain ranges, haze) is rendered ONCE into a cube map ("skybox trick")
 *   - canyon walls are chunked so off-screen parts are culled; repeated props are instanced and merged per type
 *   - `detail` = 'low' | 'high' scales scenery counts and skybox resolution
 *
 * Contract (all return THREE objects in metres, +Y up, planes/rockets pointing down -Z):
 *   fog(course), clear(course)        colours / distances
 *   skybox(gl, course)                -> CubeTexture used as scene.background (needs a renderer; skipped headless)
 *   sky(course)                       fallback sky dome (headless / no renderer)
 *   world(course)                     static canyon, forks, bridges, caves, arches, pillars, scenery (one Group)
 *   dynamic(course)                   -> { object, update(race, time, eye) }  movers, thermals, wind, birds
 *   rings(course), balloons(race)     -> { object, update(race, time) }
 *   plane(plane), cockpit(plane)      -> { object, prop }   (prop spins; cockpit origin = pilot's eye)
 *   shield(), rocket(), shell(), mine(), puff()   small effect meshes
 */
const SUN = new THREE.Vector3(0.45, 0.8, 0.35).normalize();
const UNLIT = new THREE.MeshBasicMaterial({ vertexColors: true });
const UNLIT2 = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
const c3 = (h) => new THREE.Color(h);
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
export let DETAIL = 'high';
export const setDetail = (d) => { DETAIL = d === 'low' ? 'low' : 'high'; };
const many = (n) => Math.round(n * (DETAIL === 'low' ? 0.45 : 1));

/** Flat-shade a geometry into vertex colours: colour(faceCentre, normal) -> THREE.Color, lit by the fixed sun. */
function bake(geo, colorFn, { ambient = 0.58, sun = 0.42 } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), mid = new THREE.Vector3(), out = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    n.subVectors(b, a).cross(mid.subVectors(c, a)).normalize(); mid.copy(a).add(b).add(c).multiplyScalar(1 / 3);
    out.copy(typeof colorFn === 'function' ? colorFn(mid, n) : colorFn);
    const lit = ambient + sun * Math.max(0, n.dot(SUN)) + 0.08 * Math.max(0, n.y);
    for (let k = 0; k < 3; k++) { col[(i + k) * 3] = out.r * lit; col[(i + k) * 3 + 1] = out.g * lit; col[(i + k) * 3 + 2] = out.b * lit; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
const part = (geo, color, m, opt) => { if (m) geo.applyMatrix4(m); const g = bake(geo, typeof color === 'function' ? color : c3(color), opt); geo.dispose(); return g; };
const T = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
const merged = (geos) => { const g = mergeGeometries(geos.filter(Boolean), false); geos.forEach((x) => x?.dispose()); return g; };
const mesh = (geos, mat = UNLIT) => new THREE.Mesh(merged(geos), mat);
const lerpC = (a, b, t) => c3(a).lerp(c3(b), t);
const themeOf = (course) => course.def.theme;

/** Polygon soup from a quad list helper: push(a,b,c,d) = two triangles a-b-c, a-c-d. */
function soup() {
  const pos = [];
  return { quad(a, b, c, d) { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z); }, tri(a, b, c) { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); },
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g; }, get n() { return pos.length / 9; } };
}

/** Solid box that follows the canyon between d0 and d1 (forks, bridges, cave roofs). */
function trackBox(course, d0, d1, lat0, lat1, h0, h1, color) {
  const S = soup(), step = 2, n = Math.max(2, Math.ceil((d1 - d0) / step)), P = (d, lat, h) => course.point(d, lat, h, new THREE.Vector3());
  for (let k = 0; k < n; k++) {
    const a = d0 + ((d1 - d0) * k) / n, b = d0 + ((d1 - d0) * (k + 1)) / n;
    S.quad(P(a, lat0, h1), P(b, lat0, h1), P(b, lat1, h1), P(a, lat1, h1)); // top
    S.quad(P(a, lat1, h0), P(b, lat1, h0), P(b, lat0, h0), P(a, lat0, h0)); // bottom
    S.quad(P(a, lat0, h0), P(b, lat0, h0), P(b, lat0, h1), P(a, lat0, h1)); // left
    S.quad(P(b, lat1, h0), P(a, lat1, h0), P(a, lat1, h1), P(b, lat1, h1)); // right
  }
  S.quad(P(d0, lat1, h0), P(d0, lat0, h0), P(d0, lat0, h1), P(d0, lat1, h1)); // front face
  S.quad(P(d1, lat0, h0), P(d1, lat1, h0), P(d1, lat1, h1), P(d1, lat0, h1)); // back face
  const g = S.geo(), out = bake(g, color); g.dispose(); return out;
}

/* ------------------------------------------------------------------ instanced scenery props (one merged geometry per type) */
function propGeo(kind) {
  const P = [];
  switch (kind) {
    case 'cactus': P.push(part(new THREE.CylinderGeometry(0.55, 0.65, 6, 7), 0x4f8a3a, T(0, 3, 0)), part(new THREE.CylinderGeometry(0.35, 0.4, 2.6, 6), 0x4f8a3a, T(1.1, 3.2, 0, 0, 0, -0.2)), part(new THREE.CylinderGeometry(0.35, 0.4, 2.2, 6), 0x5a9a42, T(-1.0, 3.8, 0, 0, 0, 0.25)), part(new THREE.SphereGeometry(0.55, 7, 4), 0xff7ad1, T(0, 6.1, 0, 0, 0, 0, 1, 0.5, 1))); break;
    case 'boulder': P.push(part(new THREE.DodecahedronGeometry(2, 0), 0xb5653f, T(0, 0.8, 0, 0.3, 0.7, 0, 1.2, 0.7, 1))); break;
    case 'shrub': P.push(part(new THREE.IcosahedronGeometry(1.2, 0), 0x8a7a3a, T(0, 0.6, 0, 0, 0, 0, 1.3, 0.7, 1.3))); break;
    case 'pine': P.push(part(new THREE.CylinderGeometry(0.3, 0.45, 2, 6), 0x5a3a22, T(0, 1, 0)), part(new THREE.ConeGeometry(2.6, 4.5, 7), 0x2f6f4a, T(0, 4, 0)), part(new THREE.ConeGeometry(2.0, 3.6, 7), 0x3b8a5a, T(0, 6.2, 0)), part(new THREE.ConeGeometry(1.1, 2.0, 7), 0xf4f9ff, T(0, 8.0, 0))); break;
    case 'spike': P.push(part(new THREE.ConeGeometry(0.9, 6, 5), 0xbfe8ff, T(0, 3, 0, 0.1, 0, 0.12)), part(new THREE.ConeGeometry(0.6, 4, 5), 0xeaf6ff, T(1, 2, 0.3, -0.2, 0, -0.3))); break;
    case 'palm': P.push(part(new THREE.CylinderGeometry(0.28, 0.42, 8, 6), 0x8a6a45, T(0, 4, 0, 0, 0, 0.08)));
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; P.push(part(new THREE.BoxGeometry(0.9, 0.12, 4.2), i % 2 ? 0x3f9a4d : 0x2f8a40, new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * 1.7 + 0.6, 7.7, Math.cos(a) * 1.7), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.45, a, 0, 'YXZ')), new THREE.Vector3(1, 1, 1)))); } break;
    case 'fern': P.push(part(new THREE.ConeGeometry(1.8, 1.6, 6), 0x4aa84a, T(0, 0.8, 0, Math.PI, 0, 0))); break;
    case 'vine': P.push(part(new THREE.ConeGeometry(0.5, 9, 4), 0x3a8a3a, T(0, -4.5, 0, Math.PI, 0, 0))); break;
    case 'stalactite': P.push(part(new THREE.ConeGeometry(0.7, 4, 5), 0x4a4a55, T(0, -2, 0, Math.PI, 0, 0))); break;
    case 'crystal': P.push(part(new THREE.OctahedronGeometry(0.9, 0), 0xffffff, T(0, 0, 0, 0, 0, 0, 0.6, 1.8, 0.6), { ambient: 1.25, sun: 0 })); break;
    default: break;
  }
  return merged(P);
}
function scatter(root, kind, list, tint = null) {
  if (!list.length) return null;
  const im = new THREE.InstancedMesh(propGeo(kind), tint ? new THREE.MeshBasicMaterial({ vertexColors: true, color: tint }) : UNLIT, list.length);
  const o = new THREE.Object3D();
  list.forEach((t, i) => { o.position.copy(t.p); o.rotation.set(t.rx ?? 0, t.ry ?? 0, t.rz ?? 0); o.scale.setScalar(t.s ?? 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (t.col) im.setColorAt(i, t.col); });
  im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.frustumCulled = false;
  root.add(im); return im;
}

/* ------------------------------------------------------------------ skybox: the distant world, rendered once */
function skyScene(course) {
  const th = themeOf(course), sc = new THREE.Scene(), [top, mid, low] = th.sky;
  // sky gradient + sun glow
  const g = new THREE.SphereGeometry(9000, 32, 16), p = g.attributes.position, col = new Float32Array(p.count * 3), o = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize(); const t = v.y;
    o.copy(t > 0 ? c3(mid) : c3(low)).lerp(t > 0 ? c3(top) : c3(mid), t > 0 ? Math.min(1, Math.pow(t, 0.7) * 1.4) : 1 + t);
    const sunK = Math.pow(Math.max(0, v.dot(SUN)), 24) * 0.9 + Math.pow(Math.max(0, v.dot(SUN)), 4) * 0.25;
    o.lerp(c3(th.sun), Math.min(1, sunK));
    col[i * 3] = o.r; col[i * 3 + 1] = o.g; col[i * 3 + 2] = o.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false })));
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(260, 32), new THREE.MeshBasicMaterial({ color: th.sun })); sunDisc.position.copy(SUN).multiplyScalar(8500); sunDisc.lookAt(0, 0, 0); sc.add(sunDisc);
  // three mountain / mesa ranges at increasing distance, each hazier (aerial perspective gives the depth)
  const haze = c3(th.fog), ranges = [[1400, 260, 0], [2600, 520, 1], [4400, 900, 2]], R = [];
  for (const [dist, height, k] of ranges) {
    const n = 46 + k * 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + hash(i, k) * 0.2, d = dist * (0.9 + hash(i, k + 5) * 0.25), h = height * (0.45 + hash(i, k + 9) * 0.9), w = h * (1.1 + hash(i, k + 3) * 1.4);
      const tint = lerpC(th.far[k], haze, 0.15 + k * 0.28);
      const mesa = th.deco === 'desert' && hash(i, k + 11) < 0.6;
      const geo = mesa ? new THREE.CylinderGeometry(w * 0.42, w * 0.55, h * 0.6, 7, 1) : new THREE.ConeGeometry(w * 0.6, h, 6 + ((hash(i, 2) * 4) | 0), 2);
      R.push(part(geo, tint, T(Math.cos(a) * d, (mesa ? h * 0.3 : h / 2) - 120, Math.sin(a) * d, 0, hash(i, 7) * 6, 0), { ambient: 0.82, sun: 0.22 }));
      if (!mesa && (th.deco === 'ice' || hash(i, k + 13) < 0.35)) R.push(part(new THREE.ConeGeometry(w * 0.26, h * 0.42, 6), lerpC(0xffffff, haze, 0.1 + k * 0.25), T(Math.cos(a) * d, h * 0.79 - 120, Math.sin(a) * d, 0, hash(i, 7) * 6, 0), { ambient: 0.9, sun: 0.15 }));
    }
  }
  // flat distant plain so the ranges stand on something
  R.push(part(new THREE.CircleGeometry(8000, 48).rotateX(-Math.PI / 2), lerpC(th.top, haze, 0.55), T(0, -120, 0), { ambient: 0.9, sun: 0.1 }));
  // cloud banks: flattened puff clusters at two heights
  for (let i = 0; i < 38; i++) {
    const a = hash(i, 21) * Math.PI * 2, d = 900 + hash(i, 22) * 3600, y = 380 + hash(i, 23) * 600, s = 90 + hash(i, 24) * 160;
    for (let j = 0; j < 5; j++) R.push(part(new THREE.IcosahedronGeometry(s * (0.6 + hash(i, j) * 0.6), 1), lerpC(0xffffff, th.sky[1], 0.12), T(Math.cos(a) * d + (j - 2) * s * 0.9, y + hash(j, i) * s * 0.3, Math.sin(a) * d + hash(i, j + 3) * s, 0, 0, 0, 1, 0.45, 1), { ambient: 0.86, sun: 0.22 }));
  }
  sc.add(new THREE.Mesh(merged(R), UNLIT));
  sc.fog = new THREE.Fog(th.fog, 2000, 9000);
  return sc;
}

export const canyonSkin = {
  name: 'canyon',
  clear: (course) => themeOf(course).fog,
  fog: (course) => ({ color: themeOf(course).fog, near: themeOf(course).fogNear ?? 170, far: DETAIL === 'low' ? 480 : 620 }),

  /** Render the distant world into a cube map once. Returns the CubeTexture (dispose with .dispose()). */
  skybox(gl, course) {
    const size = DETAIL === 'low' ? 512 : 1024, rt = new THREE.WebGLCubeRenderTarget(size, { generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    rt.texture.colorSpace = THREE.SRGBColorSpace;
    const sc = skyScene(course), cam = new THREE.CubeCamera(5, 20000, rt);
    let cx = 0, cz = 0; for (const p of course.P) { cx += p.x; cz += p.z; } cam.position.set(cx / course.n, 40, cz / course.n);
    const xr = gl.xr.enabled, ac = gl.autoClear; gl.xr.enabled = false; gl.autoClear = true;
    cam.update(gl, sc);
    gl.xr.enabled = xr; gl.autoClear = ac;
    sc.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    return rt.texture;
  },

  sky(course) {
    const th = themeOf(course), g = new THREE.SphereGeometry(900, 16, 8), p = g.attributes.position, col = new Float32Array(p.count * 3), o = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 900; o.copy(t > 0 ? c3(th.sky[1]) : c3(th.sky[2])).lerp(t > 0 ? c3(th.sky[0]) : c3(th.sky[1]), t > 0 ? Math.min(1, t * 1.6) : 1 + t); col[i * 3] = o.r; col[i * 3 + 1] = o.g; col[i * 3 + 2] = o.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    m.renderOrder = -10; m.frustumCulled = false;
    return m;
  },

  world(course) {
    const th = themeOf(course), root = new THREE.Group(), n = course.n, PER = 24;
    const ROCK = th.rock.map(c3), WATER = c3(th.water), TOP = c3(th.top);
    const strata = (h, ceil, i) => ROCK[Math.max(0, Math.min(ROCK.length - 1, Math.floor(((h + hash(Math.floor(h / 2.5), 7) * 2.4) / (ceil + 14)) * ROCK.length)))].clone().offsetHSL(0, 0, (hash(i, Math.floor(h)) - 0.5) * 0.05);
    const caveAt = (i) => course.inCave(i * course.ds);
    // cross-section profile, floor -> rim -> plateau, with ledges and overhangs (lat offset from the wall, height)
    const section = (i) => {
      const P = course.P[i], R = course.R[i], W = course.halfW[i], C = course.ceil[i], j = (k) => hash(i * 0.21, k) * 2.2, cave = caveAt(i), top = cave ? C + 3 : C;
      const prof = [[0, 0], [0.5 + j(1) * 0.3, top * 0.18], [1.8 + j(2), top * 0.34], [0.6 + j(3) * 0.4, top * 0.5], [2.6 + j(4), top * 0.66], [1.2 + j(5), top * 0.8], [3.4 + j(6), top * 0.96], [5 + j(7), (cave ? top + 2 : C + 9)], [24 + j(8) * 4, (cave ? top + 5 : C + 15) + j(9) * 2], [160, C + 28 + j(10) * 4]];
      return [-1, 1].map((s) => prof.map(([o, h]) => ({ v: new THREE.Vector3(P.x + R.x * s * (W + o), P.y + h, P.z + R.z * s * (W + o)), h, C, s })));
    };
    const rings = []; for (let i = 0; i < n; i++) rings.push(section(i));
    // shortcut mouths: rows of the inside wall where the lower wall is left open so you can fly into the tunnel
    const open = new Set();
    for (const sc of course.shortcuts) for (const [a, b] of [[sc.d0 - 4, sc.d0 + 46], [sc.d1 - 46, sc.d1 + 4]]) for (let d = a; d <= b; d += course.ds) open.add(course.idx(d) * 2 + (sc.side > 0 ? 1 : 0));
    const meshes = [];
    for (let c0 = 0; c0 < n; c0 += PER) {
      const S = soup(), F = soup(), last = Math.min(c0 + PER, n);
      for (let r = c0; r < last; r++) {
        const A = rings[r], B = rings[(r + 1) % n];
        for (const side of [0, 1]) for (let k = 0; k < A[side].length - 1; k++) {
          if (k < 3 && open.has(r * 2 + side)) continue; // tunnel mouth
          const a = A[side][k].v, b = A[side][k + 1].v, c = B[side][k + 1].v, d = B[side][k].v;
          if (side === 0) S.quad(a, d, c, b); else S.quad(a, b, c, d);
        }
        // floor: river in the middle, sandy / snowy banks
        const pa = course.P[r], pb = course.P[(r + 1) % n], ra = course.R[r], rb = course.R[(r + 1) % n], wa = course.halfW[r], wb = course.halfW[(r + 1) % n];
        const fl = (p, rr, l) => new THREE.Vector3(p.x + rr.x * l, p.y - 0.2, p.z + rr.z * l);
        const cuts = [-1, -0.32, 0.32, 1];
        for (let k = 0; k < 3; k++) F.quad(fl(pa, ra, wa * cuts[k]), fl(pb, rb, wb * cuts[k]), fl(pb, rb, wb * cuts[k + 1]), fl(pa, ra, wa * cuts[k + 1]));
      }
      const base = course.P[c0].y, ceil = course.ceil[c0], cave0 = caveAt(c0);
      const wall = S.geo(), wallG = bake(wall, (mid, nrm) => {
        const h = mid.y - base;
        if (nrm.y > 0.82 && h > ceil + 4) return TOP.clone().offsetHSL(0, 0, (hash(mid.x * 0.05, mid.z * 0.05) - 0.5) * 0.06);
        const col = strata(h, ceil, c0); return cave0 && h < ceil + 4 ? col.multiplyScalar(0.42) : col;
      });
      wall.dispose();
      const floor = F.geo(), floorG = bake(floor, (mid) => {
        const p = course.P[c0], r = course.R[c0], l = Math.abs((mid.x - p.x) * r.x + (mid.z - p.z) * r.z);
        const col = l < course.halfW[c0] * 0.34 ? WATER.clone() : ROCK[ROCK.length - 1].clone().lerp(TOP, 0.3);
        return cave0 ? col.multiplyScalar(0.5) : col;
      });
      floor.dispose();
      const m = new THREE.Mesh(merged([wallG, floorG]), UNLIT); m.geometry.computeBoundingSphere(); meshes.push(m); root.add(m);
    }
    // cave roofs + glowing crystals + stalactites
    const crystals = [], stalactites = [];
    for (const cv of course.caves) {
      const rg = [];
      for (let d = cv.d0; d < cv.d1; d += 30) { const f = course.frame(d); rg.push(trackBox(course, d, Math.min(cv.d1, d + 30), -f.halfW - 6, f.halfW + 6, f.ceil + 0.5, f.ceil + 8, (mid, nrm) => ROCK[0].clone().multiplyScalar(nrm.y < 0 ? 0.35 : 0.6))); }
      root.add(mesh(rg));
      const glow = c3(th.glow);
      for (let d = cv.d0; d < cv.d1; d += 7) {
        const f = course.frame(d);
        for (const s of [-1, 1]) if (hash(d, s) < 0.75) crystals.push({ p: course.point(d, s * (f.halfW + 0.3), 2 + hash(d, s + 3) * (f.ceil - 6)), rz: s * (0.6 + hash(d, 9) * 0.6), ry: hash(d, 4) * 6, s: 0.8 + hash(d, 5) * 1.2, col: glow.clone().offsetHSL(hash(d, s + 7) * 0.2 - 0.1, 0, 0) });
        if (hash(d, 11) < 0.8) stalactites.push({ p: course.point(d, (hash(d, 12) * 2 - 1) * (f.halfW - 2), f.ceil + 0.6), s: 0.7 + hash(d, 13) * 0.9, ry: hash(d, 14) * 6 });
      }
    }
    // shortcut tunnels: dark rock tube, glowing floor strips, crystals, a lit frame at both mouths
    for (const sc of course.shortcuts) {
      const S = soup(), G = soup(), dark = c3(th.rock[0]).multiplyScalar(0.5), glow = c3(th.glow), w = sc.w, top = sc.top;
      const P = (t, lat, h) => sc.point(t, lat, h, new THREE.Vector3());
      for (let i = 0; i < sc.n; i++) {
        const a = i * sc.ds, b = (i + 1) * sc.ds;
        S.quad(P(a, -w, 0), P(a, w, 0), P(b, w, 0), P(b, -w, 0));            // floor
        S.quad(P(a, w, top), P(a, -w, top), P(b, -w, top), P(b, w, top));    // roof
        S.quad(P(a, -w, top), P(a, -w, 0), P(b, -w, 0), P(b, -w, top));      // left wall
        S.quad(P(a, w, 0), P(a, w, top), P(b, w, top), P(b, w, 0));          // right wall
        for (const s2 of [-1, 1]) G.quad(P(a, s2 * (w - 0.9), 0.05), P(a, s2 * (w - 0.5), 0.05), P(b, s2 * (w - 0.5), 0.05), P(b, s2 * (w - 0.9), 0.05));
        if (i % 3 === 0) for (const s2 of [-1, 1]) if (hash(i, s2 + sc.id) < 0.7) crystals.push({ p: P(a, s2 * (w - 0.2), 2 + hash(i, 5) * (top - 4)), rz: s2 * 0.8, ry: hash(i, 6) * 6, s: 0.6 + hash(i, 7) * 0.7, col: glow.clone() });
      }
      const sg = S.geo(), sb = bake(sg, (mid, nrm) => dark.clone().multiplyScalar(nrm.y < -0.5 ? 0.6 : nrm.y > 0.5 ? 1.25 : 0.9)); sg.dispose();
      const gg = G.geo(), gb = bake(gg, glow, { ambient: 1.3, sun: 0 }); gg.dispose();
      const frames = [];
      for (const t of [0.5, sc.length - 0.5]) { // glowing doorway so you can spot the mouth from a distance
        const f = sc.frame(t), yaw = Math.atan2(-f.T.x, -f.T.z), base = sc.point(t, 0, 0);
        const M = (x, y) => T(base.x, base.y, base.z, 0, yaw, 0).multiply(T(x, y, 0));
        frames.push(part(new THREE.BoxGeometry(0.8, top + 1, 0.8), glow, M(-w - 0.4, (top + 1) / 2), { ambient: 1.3, sun: 0 }), part(new THREE.BoxGeometry(0.8, top + 1, 0.8), glow, M(w + 0.4, (top + 1) / 2), { ambient: 1.3, sun: 0 }), part(new THREE.BoxGeometry(2 * w + 1.6, 0.8, 0.8), glow, M(0, top + 0.6), { ambient: 1.3, sun: 0 }));
      }
      root.add(mesh([sb, gb, ...frames], UNLIT2));
    }
    scatter(root, 'crystal', crystals); scatter(root, 'stalactite', stalactites);
    // forks (dividers) and rock bridges (shelves)
    const blocks = [];
    for (const b of course.blocks) {
      const f = course.frame(b.mid), base = course.P[course.idx(b.mid)].y;
      if (b.kind === 'divider') blocks.push(trackBox(course, b.d0, b.d1, b.lat0, b.lat1, -1, f.ceil + 9, (mid) => strata(mid.y - base, f.ceil, b.d0)));
      else {
        blocks.push(trackBox(course, b.d0, b.d1, -f.halfW - 8, f.halfW + 8, b.h0, b.h1, (mid, nrm) => (nrm.y > 0.8 ? TOP.clone() : strata(mid.y - base, f.ceil, b.d0).multiplyScalar(nrm.y < -0.8 ? 0.55 : 1))));
        // glowing lane markers under the bridge: "fly through here"
        for (const s of [-1, 1]) blocks.push(part(new THREE.BoxGeometry(0.6, 0.4, b.d1 - b.d0), c3(th.glow), (() => { const fr = course.frame(b.mid); const p = course.point(b.mid, s * (fr.halfW - 3), b.h0 - 0.3); return T(p.x, p.y, p.z, 0, Math.atan2(-fr.T.x, -fr.T.z), 0); })(), { ambient: 1.2, sun: 0 }));
      }
    }
    if (blocks.length) root.add(mesh(blocks));
    // arches + pillars
    const props = [];
    for (const a of course.arches) {
      const f = course.frame(a.d), yaw = Math.atan2(-f.T.x, -f.T.z), w = f.halfW * 2 + 12;
      props.push(part(new THREE.BoxGeometry(w, 10, 16, 6, 2, 2), (mid) => strata(mid.y - f.P.y, f.ceil, a.d), T(f.P.x, f.P.y + f.ceil + 5, f.P.z, 0, yaw, 0)));
      props.push(part(new THREE.CylinderGeometry(w * 0.36, w * 0.36, 11, 12, 1, false, 0, Math.PI), ROCK[2], T(f.P.x, f.P.y + f.ceil - 0.5, f.P.z, 0, yaw, Math.PI / 2, 1, 1, 0.22)));
    }
    for (const p of course.pillars) {
      const f = course.frame(p.d), x = f.P.x + f.R.x * p.lat, z = f.P.z + f.R.z * p.lat, H = f.ceil + 10;
      props.push(bake(new THREE.CylinderGeometry(p.r * 0.8, p.r * 1.12, H, 9, 5).applyMatrix4(T(x, f.P.y + H / 2 - 1, z, 0, p.d, 0)), (mid) => strata(mid.y - f.P.y, f.ceil, p.d)));
      props.push(part(new THREE.CylinderGeometry(p.r * 1.3, p.r * 0.8, 2.4, 9), TOP, T(x, f.P.y + H, z, 0, p.d, 0)));
    }
    const pm = mesh(props); pm.frustumCulled = false; root.add(pm);
    // start / finish gate (race) or arena banner (dogfight)
    { const f = course.frame(0), yaw = Math.atan2(-f.T.x, -f.T.z), bits = [], w = f.halfW * 2, nq = 18, y = Math.min(f.ceil - 3, 24);
      for (let k = 0; k < nq; k++) for (let r = 0; r < 2; r++) bits.push(part(new THREE.BoxGeometry(w / nq, 1.6, 0.6), (k + r) % 2 ? 0xffffff : 0x1b1f2a, T((k + 0.5 - nq / 2) * (w / nq), y + r * 1.6, 0).premultiply(T(f.P.x, f.P.y, f.P.z, 0, yaw, 0))));
      for (const s of [-1, 1]) bits.push(part(new THREE.CylinderGeometry(0.5, 0.6, y + 3, 8), 0xd92b2b, T(s * (w / 2), (y + 3) / 2, 0).premultiply(T(f.P.x, f.P.y, f.P.z, 0, yaw, 0))));
      root.add(mesh(bits)); }
    // themed scenery: rim plateau, canyon floor edges, hanging vines
    const rim = [], floor = [], vines = [], deco = th.deco, rimKind = deco === 'desert' ? 'cactus' : deco === 'ice' ? 'pine' : 'palm', floorKind = deco === 'desert' ? 'boulder' : deco === 'ice' ? 'spike' : 'fern';
    const N = many(700);
    for (let k = 0; k < N; k++) {
      const d = hash(k, 31) * course.length, i = course.idx(d); if (caveAt(i)) continue;
      const f = course.frame(d), s = hash(k, 32) < 0.5 ? -1 : 1, off = 6 + Math.pow(hash(k, 33), 1.5) * 40;
      const p = course.point(d, s * (f.halfW + off), f.ceil + 15 + (off > 26 ? 1 : 0)); p.y -= 0.5;
      rim.push({ p, ry: hash(k, 34) * 6, s: 0.8 + hash(k, 35) * 0.8 });
    }
    for (let k = 0; k < many(380); k++) {
      const d = hash(k, 41) * course.length, f = course.frame(d), s = hash(k, 42) < 0.5 ? -1 : 1;
      floor.push({ p: course.point(d, s * (f.halfW - 0.5 - hash(k, 43) * 2.5), -0.2), ry: hash(k, 44) * 6, s: 0.5 + hash(k, 45) * 0.7 });
    }
    if (deco === 'jungle') for (let k = 0; k < many(300); k++) { const d = hash(k, 51) * course.length; if (caveAt(course.idx(d))) continue; const f = course.frame(d), s = hash(k, 52) < 0.5 ? -1 : 1; vines.push({ p: course.point(d, s * (f.halfW + 4.6), f.ceil + 8.5), s: 0.6 + hash(k, 53) * 0.8 }); }
    scatter(root, rimKind, rim); scatter(root, floorKind, floor); if (deco === 'desert') scatter(root, 'shrub', rim.slice(0, Math.round(rim.length / 2)).map((t) => ({ p: t.p.clone().add(new THREE.Vector3(3, 0, 2)), s: t.s }))); if (vines.length) scatter(root, 'vine', vines);
    return root;
  },

  /** Things that move: swinging boulders, windmills, geysers, wall cannons, thermals, wind streaks, birds. */
  dynamic(course) {
    const th = themeOf(course), root = new THREE.Group(), items = [];
    for (const m of course.movers) {
      const f = course.frame(m.d), yaw = Math.atan2(-f.T.x, -f.T.z);
      if (m.kind === 'swing') {
        const pivotH = f.ceil + 6, g = new THREE.Group(); g.position.copy(course.point(m.d, 0, pivotH)); g.rotation.y = yaw;
        const arm = new THREE.Group(); g.add(arm);
        const L = pivotH - m.h;
        arm.add(new THREE.Mesh(merged([part(new THREE.CylinderGeometry(0.12, 0.12, L, 5), 0x3a3f48, T(0, -L / 2, 0))]), UNLIT));
        arm.add(new THREE.Mesh(bake(new THREE.DodecahedronGeometry(m.r, 1).applyMatrix4(T(0, -L, 0)), (mid) => c3(th.rock[1]).offsetHSL(0, 0, hash(mid.x, mid.y) * 0.08)), UNLIT));
        g.add(new THREE.Mesh(merged([part(new THREE.BoxGeometry(f.halfW * 2 + 10, 1.4, 1.6), 0x5a3a22, T(0, 0, 0))]), UNLIT));
        root.add(g);
        items.push((t) => { const s = course.moverAt(m, t); arm.rotation.z = -Math.asin(Math.max(-1, Math.min(1, s.lat / L))); });
      } else if (m.kind === 'spinner') {
        const g = new THREE.Group(); g.position.copy(course.point(m.d, m.lat, m.h)); g.rotation.y = yaw;
        const hub = new THREE.Group(); g.add(hub);
        hub.add(new THREE.Mesh(merged([part(new THREE.BoxGeometry(m.len * 2, 1.4, 0.5), 0xe9edf2), part(new THREE.BoxGeometry(m.len * 0.5, 1.5, 0.55), 0xd92b2b, T(m.len * 0.75, 0, 0)), part(new THREE.BoxGeometry(m.len * 0.5, 1.5, 0.55), 0xd92b2b, T(-m.len * 0.75, 0, 0)), part(new THREE.CylinderGeometry(1, 1, 1.4, 10), 0x444a55, T(0, 0, 0, Math.PI / 2, 0, 0))]), UNLIT));
        g.add(new THREE.Mesh(merged([part(new THREE.CylinderGeometry(0.45, 0.6, m.h + 1, 8), 0x8a8f9a, T(0, -(m.h + 1) / 2, -0.8))]), UNLIT));
        root.add(g);
        items.push((t) => { hub.rotation.z = course.moverAt(m, t).angle; });
      } else if (m.kind === 'cannon') { // wall cannon: barrel poking out of the rock, a warning lamp, two cannonballs
        const g = new THREE.Group(); g.position.copy(course.point(m.d, m.side * (m.halfW + 0.6), m.h)); g.lookAt(course.point(m.d, 0, m.h));
        g.add(new THREE.Mesh(merged([
          part(new THREE.CylinderGeometry(3.2, 3.6, 1.2, 12), 0x4a3424, T(0, 0, -0.4, Math.PI / 2, 0, 0)),
          part(new THREE.CylinderGeometry(1.15, 1.45, 3.4, 12), 0x2c3038, T(0, 0, 1.4, Math.PI / 2, 0, 0)),
          part(new THREE.CylinderGeometry(1.55, 1.55, 0.5, 12), 0xc9a13b, T(0, 0, 3.0, Math.PI / 2, 0, 0)),
          part(new THREE.BoxGeometry(5.5, 0.5, 0.5), 0xd92b2b, T(0, 2.8, 0)), part(new THREE.BoxGeometry(5.5, 0.5, 0.5), 0xd92b2b, T(0, -2.8, 0)),
        ]), UNLIT));
        const lampMat = new THREE.MeshBasicMaterial({ color: 0x441111 }), lamp = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), lampMat);
        lamp.position.set(0, 0, 3.15); g.add(lamp);
        const glow = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0, depthWrite: false }));
        glow.position.set(0, 0, 3.3); g.add(glow); root.add(g);
        const ballGeo = new THREE.SphereGeometry(m.r, 12, 10), ballMat = new THREE.MeshBasicMaterial({ color: 0x23262d }), balls = [0, 1].map(() => { const b = new THREE.Mesh(ballGeo, ballMat); b.visible = false; root.add(b); return b; });
        const trailMat = new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.5, depthWrite: false }), trails = balls.map((b) => { const tr = new THREE.Mesh(new THREE.SphereGeometry(m.r * 0.8, 8, 6), trailMat); tr.scale.set(1, 1, 1); root.add(tr); tr.visible = false; return tr; });
        items.push((t) => {
          const s = course.moverAt(m, t), c = s.charge, blink = c > 0 && (c > 0.7 || Math.sin(t * 28) > 0);
          lampMat.color.setHex(blink ? 0xff3020 : 0x441111); glow.material.opacity = c * 0.55; glow.scale.setScalar(0.6 + c * 0.6);
          balls.forEach((b, i) => { const sh = s.shots[i]; b.visible = trails[i].visible = !!sh; if (!sh) return; b.position.copy(course.point(m.d, sh.lat, sh.h)); trails[i].position.copy(course.point(m.d, sh.lat + m.side * 1.6, sh.h)); });
        });
      } else {
        const g = new THREE.Group(); g.position.copy(course.point(m.d, m.lat, 0));
        g.add(new THREE.Mesh(merged([part(new THREE.CylinderGeometry(m.r + 1.2, m.r + 1.6, 0.8, 12), 0x5a6670)]), UNLIT));
        const col = new THREE.Mesh(new THREE.CylinderGeometry(m.r * 0.8, m.r, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.65, depthWrite: false, side: THREE.DoubleSide }));
        col.position.y = 0.5; g.add(col); root.add(g);
        const ceilH = course.frame(m.d).ceil + 2;
        items.push((t) => { const s = course.moverAt(m, t), ph = s.rising * m.on, H = s.active ? ceilH * Math.min(1, ph * 4) : ph > m.period - 0.9 ? 2.5 + Math.sin(t * 30) * 0.5 : 0.15; col.scale.y = Math.max(0.05, H); col.position.y = col.scale.y / 2; col.material.opacity = s.active ? 0.65 : 0.4; }); // bubbles up just before it blows
      }
    }
    // thermals: soft rising columns
    const thMat = new THREE.MeshBasicMaterial({ color: 0xfff3c8, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
    for (const t of course.thermals) { const f = course.frame(t.d), c = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r * 0.7, f.ceil, 14, 1, true), thMat); c.position.copy(course.point(t.d, t.lat, f.ceil / 2)); root.add(c); items.push((time) => { c.rotation.y = time * 0.8; }); }
    // birds circling high over the canyon (one instanced batch)
    const nb = many(30), birds = new THREE.InstancedMesh(merged([part(new THREE.BoxGeometry(1.6, 0.08, 0.35), 0x2a2f3a, T(-0.75, 0, 0, 0, 0, 0.35)), part(new THREE.BoxGeometry(1.6, 0.08, 0.35), 0x2a2f3a, T(0.75, 0, 0, 0, 0, -0.35))]), UNLIT, nb);
    birds.frustumCulled = false; root.add(birds);
    const o = new THREE.Object3D(), home = Array.from({ length: nb }, (_, i) => ({ d: (i / nb) * course.length, r: 14 + hash(i, 1) * 20, h: 26 + hash(i, 2) * 18, w: 0.3 + hash(i, 3) * 0.3, ph: hash(i, 4) * 6 }));
    items.push((time) => {
      home.forEach((b, i) => { const f = course.frame(b.d), a = time * b.w + b.ph; o.position.copy(f.P).addScaledVector(f.R, Math.cos(a) * b.r); o.position.y = f.P.y + f.ceil + b.h * 0.3 + Math.sin(a * 0.7) * 3; o.position.addScaledVector(f.T, Math.sin(a) * b.r); o.rotation.set(0, -a, Math.sin(time * 9 + i) * 0.4); o.updateMatrix(); birds.setMatrixAt(i, o.matrix); });
      birds.instanceMatrix.needsUpdate = true;
    });
    return { object: root, update: (race, time) => { for (const f of items) f(time); } };
  },

  rings(course) {
    const extra = course.shortcuts.flatMap((sc) => sc.rings.map((r) => ({ sc, r }))), N = course.rings.length + extra.length;
    const g = new THREE.TorusGeometry(5.5, 0.55, 6, 24), m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xffc928 }), N);
    const inner = new THREE.InstancedMesh(new THREE.CircleGeometry(5.0, 24), new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }), N);
    const o = new THREE.Object3D();
    course.rings.forEach((r, i) => { const f = course.frame(r.d); course.point(r.d, r.lat, r.h, o.position); o.rotation.set(0, Math.atan2(-f.T.x, -f.T.z), 0); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); inner.setMatrixAt(i, o.matrix); });
    extra.forEach(({ sc, r }, k) => { const f = sc.frame(r.t), i = course.rings.length + k; sc.point(r.t, r.lat, r.h, o.position); o.rotation.set(0, Math.atan2(-f.T.x, -f.T.z), 0); o.scale.setScalar(r.r / 5.5); o.updateMatrix(); m.setMatrixAt(i, o.matrix); inner.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true; inner.instanceMatrix.needsUpdate = true; m.frustumCulled = inner.frustumCulled = false;
    const g2 = new THREE.Group(); g2.add(m, inner);
    return { object: g2, update(race, time) { m.material.color.setHSL(0.13, 1, 0.55 + 0.1 * Math.sin(time * 6)); } };
  },

  balloons(race) {
    const list = race.balloons, g = merged([part(new THREE.IcosahedronGeometry(2.6, 2), 0xffffff, T(0, 0, 0, 0, 0, 0, 1, 1.15, 1)), part(new THREE.ConeGeometry(0.5, 0.8, 6), 0xdddddd, T(0, -3.1, 0, Math.PI, 0, 0)), part(new THREE.CylinderGeometry(0.03, 0.03, 3, 3), 0xffffff, T(0, -4.8, 0))]);
    const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true }), list.length);
    const o = new THREE.Object3D(), cols = [0xff5a7a, 0x44c2ff, 0x7dff9a, 0xffd23a].map(c3), shown = list.map(() => null);
    list.forEach((b, i) => m.setColorAt(i, cols[i % 4]));
    m.frustumCulled = false;
    return { object: m, update(r, time) {
      list.forEach((b, i) => { const on = b.t <= 0; r.course.point(b.d, b.lat, b.h + Math.sin(time * 1.6 + i) * 0.4, o.position); o.scale.setScalar(on ? 1 : 0.001); o.rotation.y = time * 0.5 + i; o.updateMatrix(); m.setMatrixAt(i, o.matrix); shown[i] = on; });
      m.instanceMatrix.needsUpdate = true;
    } };
  },

  plane(plane) {
    const col = plane.color, dark = c3(col).multiplyScalar(0.55).getHex(), light = c3(col).lerp(c3(0xffffff), 0.45).getHex();
    const prof = [[0.05, 2.9], [0.42, 2.55], [0.6, 1.6], [0.62, 0.2], [0.5, -0.9], [0.32, -2.0], [0.14, -2.6]].map(([r, z]) => new THREE.Vector2(r, z));
    const fus = new THREE.LatheGeometry(prof, 10).rotateX(-Math.PI / 2).translate(0, 0, 0.3); // nose at -z
    const body = mesh([
      part(fus, (mid) => (mid.y > 0.25 && mid.z > -0.5 && mid.z < 0.9 ? c3(0x1f2a44) : Math.abs(mid.x) < 0.12 && mid.y > 0 ? c3(0xffffff) : c3(col))),
      part(new THREE.CylinderGeometry(0.64, 0.6, 0.6, 12), 0xe9edf2, T(0, 0, -2.05, Math.PI / 2, 0, 0)),                                 // cowl
      part(new THREE.BoxGeometry(4.3, 0.14, 1.5), col, T(-2.15, 0.08, -0.45, 0, 0, 0.07)), part(new THREE.BoxGeometry(4.3, 0.14, 1.5), col, T(2.15, 0.08, -0.45, 0, 0, -0.07)), // dihedral wings
      part(new THREE.CylinderGeometry(0.75, 0.75, 0.15, 10), light, T(-4.3, 0.24, -0.45, 0, 0, Math.PI / 2 - 0.07, 1, 1, 1)), part(new THREE.CylinderGeometry(0.75, 0.75, 0.15, 10), light, T(4.3, 0.24, -0.45, 0, 0, -Math.PI / 2 + 0.07)), // round tips
      part(new THREE.BoxGeometry(0.9, 0.16, 1.52), 0xffffff, T(-3.2, 0.19, -0.45, 0, 0, 0.07)), part(new THREE.BoxGeometry(0.9, 0.16, 1.52), 0xffffff, T(3.2, 0.19, -0.45, 0, 0, -0.07)), // stripes
      part(new THREE.BoxGeometry(3.0, 0.1, 0.9), dark, T(0, 0.12, 2.35)), part(new THREE.BoxGeometry(0.12, 1.25, 1.05), dark, T(0, 0.7, 2.35, -0.2, 0, 0)),          // tail
      part(new THREE.SphereGeometry(0.32, 10, 8), 0xffd9a0, T(0, 0.75, 0.35)), part(new THREE.SphereGeometry(0.35, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), light, T(0, 0.8, 0.35)), // pilot
      part(new THREE.BoxGeometry(0.1, 0.7, 0.1), 0x444a55, T(-1.1, -0.5, -0.6)), part(new THREE.BoxGeometry(0.1, 0.7, 0.1), 0x444a55, T(1.1, -0.5, -0.6)),
      part(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10), 0x22252c, T(-1.1, -0.9, -0.6, 0, 0, Math.PI / 2)), part(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10), 0x22252c, T(1.1, -0.9, -0.6, 0, 0, Math.PI / 2)),
    ]);
    const prop = new THREE.Group();
    prop.add(mesh([part(new THREE.BoxGeometry(2.4, 0.22, 0.05), 0x2a2f3a), part(new THREE.BoxGeometry(0.22, 2.4, 0.05), 0x2a2f3a), part(new THREE.ConeGeometry(0.28, 0.5, 8), 0xd92b2b, T(0, 0, -0.25, -Math.PI / 2, 0, 0))]));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.25, 18), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); prop.add(disc);
    prop.position.set(0, 0, -2.4); body.add(prop);
    return { object: body, prop };
  },

  /** What the pilot sees of their own plane: nose, spinning prop, wing roots low at the sides, gauges. Origin = pilot's eye. */
  cockpit(plane) {
    const col = plane.color;
    const body = mesh([
      part(new THREE.CylinderGeometry(0.42, 0.5, 1.5, 10), col, T(0, -0.62, -1.75, Math.PI / 2, 0, 0)),
      part(new THREE.CylinderGeometry(0.44, 0.42, 0.35, 10), 0xe9edf2, T(0, -0.62, -2.65, Math.PI / 2, 0, 0)),
      part(new THREE.BoxGeometry(3.4, 0.12, 1.3), col, T(-2.5, -0.72, -0.5)), part(new THREE.BoxGeometry(3.4, 0.12, 1.3), col, T(2.5, -0.72, -0.5)),
      part(new THREE.BoxGeometry(0.9, 0.13, 1.32), 0xffffff, T(-3.75, -0.72, -0.5)), part(new THREE.BoxGeometry(0.9, 0.13, 1.32), 0xffffff, T(3.75, -0.72, -0.5)),
      part(new THREE.BoxGeometry(0.7, 0.05, 0.2), 0x1f2a44, T(0, -0.42, -1.05, 0.5, 0, 0)),
    ]);
    const prop = new THREE.Group();
    prop.add(mesh([part(new THREE.BoxGeometry(1.9, 0.16, 0.04), 0x2a2f3a), part(new THREE.BoxGeometry(0.16, 1.9, 0.04), 0x2a2f3a)]));
    prop.add(new THREE.Mesh(new THREE.CircleGeometry(1.0, 18), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false })));
    prop.position.set(0, -0.62, -2.86); body.add(prop);
    return { object: body, prop };
  },

  shield() { return new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 2), new THREE.MeshBasicMaterial({ color: 0x7fe8ff, transparent: true, opacity: 0.25, depthWrite: false })); },
  rocket() { return mesh([part(new THREE.CylinderGeometry(0.28, 0.28, 2.2, 8), 0xf04a3a, T(0, 0, 0, Math.PI / 2, 0, 0)), part(new THREE.ConeGeometry(0.28, 0.7, 8), 0xffffff, T(0, 0, -1.45, -Math.PI / 2, 0, 0)), part(new THREE.BoxGeometry(1.1, 0.06, 0.5), 0x333a48, T(0, 0, 0.9)), part(new THREE.BoxGeometry(0.06, 1.1, 0.5), 0x333a48, T(0, 0, 0.9))]); },
  shell() { return new THREE.Mesh(bake(new THREE.IcosahedronGeometry(0.55, 1), c3(0xffd23a), { ambient: 1.2, sun: 0 }), UNLIT); },
  mine() { return mesh([part(new THREE.IcosahedronGeometry(2.0, 1), 0x4b5568), part(new THREE.OctahedronGeometry(1.0, 0), 0xffe14a, T(0, 0, 0, 0.5, 0.5, 0, 1.6, 1.6, 1.6), { ambient: 1.3, sun: 0 })]); },
  puff() { return new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x9aa0aa, transparent: true, opacity: 0.55, depthWrite: false })); },
};
