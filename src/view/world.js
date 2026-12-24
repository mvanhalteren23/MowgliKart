import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp, lerp } from '../sim/track.js';
import { rng } from '../sim/race.js';
import { U, HEAD, card, shade, Paper, rect, blob } from './paper.js';
import { THEMES } from './themes.js';
import { HAZARD, boxGeometry, coinGeometry } from './models.js';
const H = Math.PI / 2, STEP = 2.4, LOW = 0.3; // height of one sheet of card, and of the lowest one above the sea
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, f = (t) => t * t * (3 - 2 * t); return lerp(lerp(hash(i, j), hash(i + 1, j), f(u)), lerp(hash(i, j + 1), hash(i + 1, j + 1), f(u)), f(v)); };
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

/** A road surface drawn like an illustration: coloured card, crayon texture, inked edges and a hand-drawn dashed line. */
function roadTexture(th) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d'), r = rng(4); g.fillStyle = th.road; g.fillRect(0, 0, 512, 1024); g.lineCap = 'round';
  for (let i = 0; i < 900; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(90,60,30,.055)'; g.lineWidth = 2 + r() * 5; const x = r() * 512, y = r() * 1024, l = 20 + r() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.25, y + l); g.stroke(); }
  for (const y of [0, 512]) { g.fillStyle = 'rgba(80,50,20,.16)'; g.fillRect(0, y, 512, 3); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, y + 3, 512, 4); } // creases where the road has been folded
  g.strokeStyle = 'rgba(96,130,190,.16)'; g.lineWidth = 2; for (let x = 32; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); } for (let y = 32; y < 1024; y += 42.667) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } // squared paper
  const wob = (x, w, a, col, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash ?? []); g.beginPath(); for (let y = -8; y <= 1032; y += 8) g.lineTo(x + Math.sin((y / 1024) * 6.283 * 3) * a + Math.sin((y / 1024) * 6.283 * 7) * a * 0.5, y); g.stroke(); g.setLineDash([]); };
  wob(17, 7, 1.6, th.ink); wob(495, 7, 1.6, th.ink); wob(29, 3, 1.2, th.ink); wob(483, 3, 1.2, th.ink); for (let i = 0; i < 4; i++) { const y = i * 256 + 40; g.fillStyle = th.lane; g.beginPath(); g.moveTo(249, y); g.lineTo(265, y + 4); g.lineTo(262, y + 140); g.lineTo(247, y + 136); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** Everything in the book that stands still, folds, hangs or floats, plus the pools for boxes, coins and road hazards. */
export class World {
  constructor(scene, track, quality) {
    this.lite = World.lite;
    this.scene = scene; this.T = track; this.th = THEMES[track.def.theme]; this.q = quality; this.g = new THREE.Group(); scene.add(this.g); this.own = []; this.roads = [track, ...track.branches]; this.stat = new Paper(); this.lights1 = [];
    const c = this.th.chapters[track.chapter]; this.a = this.b = track.chapter; this.p = 1; scene.fog = new THREE.Fog(c.fog, this.th.near ?? 160, this.th.far ?? 760); scene.background = new THREE.Color(c.fog);
    this.mat = this.keep(card()); this.popMat = this.keep(card({ pop: true })); this.popShade = this.keep(shade()); this.shape();
    this.lights(); this.sky(); this.land(); this.sea(); this.road(); this.barriers(); this.gates(); for (const o of this.side.values()) if (o.pap.p.length) o.ms.push(this.mesh(o.pap.geometry(), this.keep(card({ rise: true }, {}, o.own)), true)); this.start(); this.things(); this.th.dress(this); this.mesh(this.stat.geometry(), this.mat, true); this.curl(); this.settle(1);
  }
  keep(o) { this.own.push(o); return o; }
  mesh(geo, mat = this.mat, cast = false, recv = true, to = this.g) { const m = new THREE.Mesh(this.keep(geo), mat); m.castShadow = cast; m.receiveShadow = recv; to.add(m); return m; }
  inst(geo, n, mat, cast = true) { const m = new THREE.InstancedMesh(this.keep(geo), mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; this.g.add(m); this.own.push(m); return m; }
  /** Pop-ups: one draw call for all copies of a piece. Each has a distance at which it unfolds, the chapters it belongs to, and how much it sways. */
  pops(paper, list, cast = true) {
    if (!list.length) return null; const g = paper.geometry ? paper.geometry() : paper, n = list.length, a = new Float32Array(n * 4), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3(); list.forEach((o, i) => a.set([o.far ?? 230, o.mask ?? 7, o.j ?? hash(o.x, o.z), o.w ?? 0], i * 4)); g.setAttribute('pop', new THREE.InstancedBufferAttribute(a, 4));
    const m = this.inst(g, n, this.popMat, cast), C = new THREE.Color(), tint = list.some((o) => o.c); if (cast) m.customDepthMaterial = this.popShade; list.forEach((o, i) => { m.setMatrixAt(i, M.compose(P.set(o.x, o.y, o.z), Q.setFromEuler(E.set(o.rx ?? 0, o.a ?? 0, o.rz ?? 0, 'YXZ')), S.setScalar(o.s ?? 1))); if (tint) m.setColorAt(i, C.set(o.c ?? '#ffffff')); }); return m;
  }
  center() { if (this._c) return this._c; const T = this.T, X = [Math.min(...T.x), Math.max(...T.x)], Z = [Math.min(...T.z), Math.max(...T.z)]; return (this._c = { x: (X[0] + X[1]) / 2, z: (Z[0] + Z[1]) / 2, w: X[1] - X[0], d: Z[1] - Z[0], minY: Math.min(...T.y) }); }

  /* ---------- chapters */
  lights() {
    this.sun = new THREE.DirectionalLight('#fff', 1); this.sunDir = new THREE.Vector3(...this.th.dir).normalize(); this.sun.castShadow = true; const c = this.sun.shadow.camera; c.left = c.bottom = -46; c.right = c.top = 46; c.near = 10; c.far = 240; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.06; this.sun.shadow.radius = 3;
    this.hemi = new THREE.HemisphereLight(); this.g.add(this.sun, this.sun.target, this.hemi);
  }
  /** Park the sun (and its shadow box) over whoever this view is following. */
  aimSun(p, ahead) { const t = this.sun.target.position.copy(p).addScaledVector(ahead, 22), s = 92 / 2048; t.x = Math.round(t.x / s / 8) * s * 8; t.z = Math.round(t.z / s / 8) * s * 8; this.sun.position.copy(t).addScaledVector(this.sunDir, 120); this.sun.target.updateMatrixWorld(); }
  /** Light, fog and colour wash part-way between two chapters. */
  settle(p) {
    const A = this.th.chapters[this.a], B = this.th.chapters[this.b], c1 = (this._c1 ??= new THREE.Color()), c2 = (this._c2 ??= new THREE.Color()), mix = (o, x, y) => o.copy(c1.set(x)).lerp(c2.set(y), p); mix(this.sun.color, A.sun, B.sun); this.sunI = lerp(A.sunI, B.sunI, p); this.sun.intensity = this.sunI; mix(this.hemi.color, A.hemi[0], B.hemi[0]); mix(this.hemi.groundColor, A.hemi[1], B.hemi[1]); this.hemi.intensity = lerp(A.hemi[2], B.hemi[2], p); mix(this.scene.fog.color, A.fog, B.fog); this.scene.background.copy(this.scene.fog.color); this.scene.environmentIntensity = lerp(A.env, B.env, p); this.night = lerp(A.night ?? 0, B.night ?? 0, p); this.dust = p < 0.5 ? A.dust : B.dust;
    const wash = (u, k) => { c1.set(k.wash[0]); u.value.set(c1.r, c1.g, c1.b, k.wash[1]); }; wash(U.tA, A); wash(U.tB, B); U.glow.value.set(A.glow, B.glow); U.chap.value.set(this.a, this.b); U.sweep.value = p >= 1 ? 1e5 : lerp(this.x0, this.x1, p); const u = this.skyMat.uniforms; u.pa.value = A.skyC; u.pb.value = B.skyC; u.ka.value.set(...A.disc); u.kb.value.set(...B.disc);
  }
  turn(to) { this.a = this.b; this.b = to; this.p = 0; this.sheet.visible = true; this.settle(0); }
  /** The page itself, curling over the map while a chapter turns. */
  curl() {
    const c = this.center(); this.x0 = c.x - c.w / 2 - 300; this.x1 = c.x + c.w / 2 + 300; const n = 22, R = 46, g = new THREE.PlaneGeometry(1, 1, n, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = (p.getX(i) + 0.5) * 4.1; p.setXYZ(i, Math.sin(a) * R * (1 + a * 0.05), (1 - Math.cos(a)) * R * 0.95 - 0.5, c.z + p.getY(i) * 1700); }
    const m = this.keep(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: 'varying vec2 v; varying vec3 q; void main(){ v=uv; vec4 w=modelMatrix*vec4(position,1.); q=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'varying vec2 v; varying vec3 q; uniform sampler2D grain; void main(){ float s=.62+.38*sin(v.x*3.6+.25); vec3 c=vec3(1.,.965,.88)*s; float ln=step(.72,fract(q.z*.045))*step(.18,v.x)*step(v.x,.86)*step(.25,fract(q.z*.0057)); c=mix(c,c*vec3(.72,.68,.66),ln*.35); c*=.86+.2*texture2D(grain,vec2(v.x*9.,q.z*.06)).r; gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }));
    this.sheet = this.mesh(g, m, false, false); this.sheet.frustumCulled = false; this.sheet.visible = false;
  }

  /* ---------- the painted back page, its torn top edge, and the dark room with the reading lamp beyond */
  sky() {
    const v = () => Array.from({ length: 5 }, () => new THREE.Color()); for (const c of this.th.chapters) c.skyC ??= c.sky.map((q) => new THREE.Color(q)); const c0 = this.th.chapters[this.a];
    const mat = (this.skyMat = this.keep(new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U, pa: { value: c0.skyC ?? v() }, pb: { value: c0.skyC ?? v() }, ka: { value: new THREE.Vector4() }, kb: { value: new THREE.Vector4() }, sd: { value: this.sunDir.clone() } },
      vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 d; uniform vec3 pa[5], pb[5], eye; uniform vec4 ka, kb; uniform float sweep, t; uniform sampler2D grain;
        float w(float a,float s){ return sin(a*5.+s)*.5+sin(a*9.+s*2.3)*.3+sin(a*17.+s*4.1)*.14+sin(a*41.+s)*.05+sin(a*97.+s*3.)*.02; }
        void layer(inout vec3 k, float el, float e, vec3 c, float rim){ float d=el-e; k*=1.-.26*smoothstep(.030,.0,d)*step(0.,d); k=mix(k,c,step(d,0.)); k=mix(k,vec3(1.,.985,.95),step(-rim,d)*step(d,0.)); }
        vec3 page(vec3 p[5], vec4 kd, float az, float el){ vec3 k=p[0]; float da=atan(sin(az-kd.x),cos(az-kd.x)); vec2 q=vec2(da,el-kd.y); float r=length(q), an=atan(q.y,q.x);
          if(kd.w>0.) k=mix(k,mix(k,vec3(1.,.97,.85),.30),step(.5,fract(an*2.2282+t*.012))*kd.w);
          layer(k,el,.255+w(az,.7)*.022,p[1],.006);
          if(kd.z>0.){ k*=1.-.2*smoothstep(kd.z*1.3,kd.z*1.08,length(q+vec2(0.,.008)))*step(kd.z,r); k=mix(k,vec3(1.,.985,.95),step(r,kd.z*1.09)); vec3 sc=kd.w>0.?vec3(1.,.66,.13):vec3(1.,.93,.70); sc*=1.-.1*step(.5,fract(r/kd.z*2.5)); k=mix(k,sc,step(r,kd.z)); }
          layer(k,el,.165+w(az,2.9)*.026,p[2],.006); layer(k,el,.072+max(0.,w(az*1.,5.2)+.25)*.052,p[3],.005); layer(k,el,.018+max(0.,w(az,8.8)+.35)*.034,p[4],.004); return k; }
        void main(){ vec3 n=normalize(d); float az=atan(n.x,n.z), el=n.y, x=eye.x+n.x*620.; float s=step(x,sweep+sin(el*60.)*9.); vec3 k; if(s>.5) k=page(pb,kb,az,el); else k=page(pa,ka,az,el);
          k*=.88+.2*texture2D(grain,vec2(az*5.,el*7.)).r; vec3 low=mix(pa[2],pb[2],s);
          float top=.47+w(az,1.7)*.03, dd=el-top; if(dd>0.){ float lamp=exp(-3.2*acos(clamp(dot(n,normalize(vec3(.35,.82,.45))),-1.,1.))); vec3 room=mix(vec3(.050,.030,.022),vec3(1.05,.66,.30),lamp*.55)*(.5+.5*dot(low,vec3(.4))); k=mix(room*.35,room,smoothstep(0.,.10,dd)); if(dd<.014) k=vec3(.98,.95,.87)*(.45+.55*dot(low,vec3(.5))); }
          gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}` })));
    const m = this.mesh(new THREE.SphereGeometry(500, 24, 16), mat, false, false); m.frustumCulled = false; m.renderOrder = -10;
  }

  /* ---------- land: sheets of card stacked like a contour map */
  shape() {
    this.pts = []; this.dig = []; const T = this.T; for (const P of this.roads) { P.up = new Uint8Array(P.n); if (P === T && T.def.mine) for (let i = 0; i < P.n; i++) for (let j = 0; j < P.n; j += 2) if (P.y[i] - P.y[j] > 6.5 && Math.hypot(P.x[i] - P.x[j], P.z[i] - P.z[j]) < P.limit * 2 + 5) { P.up[i] = 1; break; } } // where a drawn road crosses itself, the upper one is a bridge
    for (const P of this.roads) for (let i = 0; i < P.n; i += 2) { const f = T.form(P, i * P.ds), o = [P.x[i], P.z[i], P.y[i], P.limit]; if (f === 'boat') this.dig.push([...o, -1.6, 8]); else if (f === 'plane') this.dig.push([...o, P.y[i] - 8, 4]); else if (P.up[i]) continue; else if (P.def.over && P !== T && P.mi[i] < 0) this.dig.push([...o, P.y[i] - 3.2, 0]); else this.pts.push(o); }
  }
  /** Height of the land before it is cut into sheets; below zero is sea. */
  field(x, z) {
    const D = this.T.def, th = this.th; let near = Infinity, ny = 0, low = Infinity; for (const [px, pz, py, lim] of this.pts) { const d = Math.hypot(px - x, pz - z) - lim; if (d < near) { near = d; ny = py; } if (d < 8 && py < low) low = py; }
    const n = noise(x / 38, z / 38) * 0.7 + noise(x / 14, z / 14) * 0.3, base = (low < Infinity ? low : ny) - 1.5, wide = (th.shore ?? 24) + n * 34; let h = lerp(base, th.floor ?? -5, smooth((near - 5) / wide)); for (const [hx, hz, r, top] of D.hills ?? []) { const q = 1 - Math.hypot(x - hx, z - hz) / (r * (0.8 + n * 0.4)); if (q > 0) h = Math.max(h, lerp(h, top * smooth(q * 1.25), smooth((near - 6) / 16))); }
    if (th.rolling) h = lerp(h, LOW + 0.4 + Math.max(0, n - 0.42) * th.rolling, smooth((near - 12) / 40)); for (const [px, pz, , lim, y, m] of this.dig) { const d = Math.hypot(px - x, pz - z) - lim; if (d < m) h = Math.min(h, y); else if (d < m + 9) h = Math.min(h, lerp(y, Math.max(h, y), (d - m) / 9)); } if (th.page) { const c = this.center(), e = Math.max(Math.abs(x - c.x) - c.w / 2, Math.abs(z - c.z) - c.d / 2) - 84 + n * 22; if (e > 0) h = Math.min(h, lerp(h, -4, smooth(e / 16))); } this._near = near; return h;
  }
  /** Top of the sheet you would stand on here, or null over water. */
  top(x, z) { const h = this.field(x, z); return h < LOW ? null : LOW + Math.floor((h - LOW) / STEP) * STEP; }
  land() {
    const th = this.th, c = this.center(), g = 6, x0 = c.x - c.w / 2 - 130, z0 = c.z - c.d / 2 - 130, nx = Math.ceil((c.w + 260) / g), nz = Math.ceil((c.d + 260) / g), F = new Float32Array((nx + 1) * (nz + 1)); let hi = 0; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) hi = Math.max(hi, (F[j * (nx + 1) + i] = this.field(x0 + i * g, z0 + j * g)));
    const P = new Paper(), cols = th.ground, at = (i, j) => F[j * (nx + 1) + i];
    for (let l = 0; LOW + l * STEP <= hi; l++) { const L = LOW + l * STEP, col = cols[Math.min(l, cols.length - 1)], under = '#fffaf0', side = new THREE.Color(col).multiplyScalar(0.72).getStyle();
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [x0 + a * g, z0 + b * g, at(a, b)]), inn = q.filter((v) => v[2] >= L).length; if (!inn || q.every((v) => v[2] >= L + STEP * 1.6)) continue; const poly = [], cutE = [];
        for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4], A = a[2] >= L, B = b[2] >= L; if (A) poly.push([a[0], L, a[1], a[2]]); if (A !== B) { const u = (L - a[2]) / (b[2] - a[2]), p = [lerp(a[0], b[0], u), L, lerp(a[1], b[1], u), L]; poly.push(p); cutE.push([p, A]); } }
        const s0 = P.p.length / 3; P.face([...poly].reverse(), col); for (let v = s0; v < P.p.length / 3; v++) { const y = P.p[v * 3], zz = P.p[v * 3 + 2]; const up = clamp((this.at(F, x0, z0, g, nx, nz, y, zz) - L) / STEP, 0, 1), k = (0.985 + hash(i >> 2, j >> 2) * 0.03) * (1 - 0.2 * smooth((up - 0.6) / 0.4)); for (let e = 0; e < 3; e++) P.c[v * 3 + e] *= k; P.n[v * 3] = 0; P.n[v * 3 + 1] = 1; P.n[v * 3 + 2] = 0; } // soft shade where the next sheet lies on this one
        if (cutE.length >= 2) for (let e = 0; e + 1 < cutE.length; e += 2) { let [a, b] = [cutE[e], cutE[e + 1]]; const p = a[0], r = b[0], d = L - 0.5, bot = L - STEP; P.face([[p[0], L, p[2]], [r[0], L, r[2]], [r[0], d, r[2]], [p[0], d, p[2]]], under); P.face([[p[0], d, p[2]], [r[0], d, r[2]], [r[0], bot, r[2]], [p[0], bot, p[2]]], side); } } }
    const m = this.mesh(P.geometry(), th.page ? this.keep(card({ page: true, extraF: '{ vec2 q=abs(fract(vW.xz/4.)-.5), w=fwidth(vW.xz/4.); float l=max(smoothstep(.5-.022-w.x,.5-.012,q.x),smoothstep(.5-.022-w.y,.5-.012,q.y))*step(vW.y,.7)*(1.-smoothstep(.15,.5,max(w.x,w.y))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.62,.86),l*.55); }' })) : this.mat); m.frustumCulled = false; // squared paper
  }
  at(F, x0, z0, g, nx, nz, x, z) { const u = clamp((x - x0) / g, 0, nx - 0.001), v = clamp((z - z0) / g, 0, nz - 0.001), i = Math.floor(u), j = Math.floor(v), n = nx + 1; return lerp(lerp(F[j * n + i], F[j * n + i + 1], u - i), lerp(F[(j + 1) * n + i], F[(j + 1) * n + i + 1], u - i), v - j); }

  /* ---------- sea: sliding strips of blue paper with scalloped edges */
  sea() {
    const th = this.th, c = this.center(); if (!th.sea) { const p = new Paper(), W = c.w / 2 + 700, D = c.d / 2 + 700; p.face([[c.x - W, -0.05, c.z + D], [c.x + W, -0.05, c.z + D], [c.x + W, -0.05, c.z - D], [c.x - W, -0.05, c.z - D]], th.page); this.mesh(p.geometry(), this.keep(card({ page: true, extraF: th.pageF ?? '' }))); return; }
    const cols = th.sea.map((q) => { const k = new THREE.Color(q); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; }); this.rt = { value: 0 }; this.amp = { value: 0 };
    const F = (road) => `{ vec2 p=vW.xz; float R=5.2, fw=max(fwidth(p.y),fwidth(p.x)), i=floor(p.y/R), e=i*R+2.1*abs(sin(p.x*.32+i*1.7+t*(mod(i,2.)<.5?.42:-.42))); float ii=p.y<e?i:i+1.; e=ii*R+2.1*abs(sin(p.x*.32+ii*1.7+t*(mod(ii,2.)<.5?.42:-.42))); float j=ii-1., f=j*R+2.1*abs(sin(p.x*.32+j*1.7+t*(mod(j,2.)<.5?.42:-.42)));
      float m=mod(ii,3.); vec3 k=m<.5?${cols[0]}:m<1.5?${cols[1]}:${cols[2]}; float sh=smoothstep(1.5,.0,p.y-f), rim=smoothstep(.42+fw,.42,e-p.y); vec3 av=(${cols[0]}+${cols[1]}+${cols[2]})/3.; k=mix(k*(1.-.28*sh),vec3(.97,.99,.98),rim); k=mix(k,av*1.03,smoothstep(.55,2.6,fw)); ${road ? 'float ed=abs(vSL.y); k=mix(k,mix(k,vec3(.93,.99,.98),.34),smoothstep(12.2,11.6,ed)); k=mix(k,vec3(1.),step(11.6,ed)*step(ed,12.3)*step(.4,fract(vSL.x*.16))); k*=1.+.16*vSL.z; if(ed>17.5) discard;' : ''} diffuseColor.rgb=k; }`;
    const flat = new THREE.PlaneGeometry(2400, 2400).rotateX(-H).translate(c.x, 0, c.z); flat.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(12).fill(1), 3)); const m = this.mesh(flat, this.keep(card({ extraF: F(false) }))); m.position.y = -0.12; m.renderOrder = -2;
    for (const P of this.roads) for (const z of P.zones) if (z.form === 'boat') { const n = Math.ceil((z.s1 - z.s0) / 1.6), w = 20, g = new THREE.PlaneGeometry(1, 1, w, n), a = g.attributes.position, sl = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const s = lerp(z.s0 - 4, z.s1 + 4, a.getY(i) + 0.5), lat = a.getX(i) * 36, p = P.point(s, lat); a.setXYZ(i, p.x, p.y - 0.02, p.z); sl.set([s, lat, this.T.wet(P, s)], i * 3); }
      g.setAttribute('sl', new THREE.BufferAttribute(sl, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(a.count * 3).fill(1), 3)); g.computeVertexNormals(); const nn = g.attributes.normal; if (nn.getY(0) < 0) for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i));
      const wm = this.keep(card({ decl: 'varying vec3 vSL; uniform float rt, amp;', extraV: 'vSL=sl; { float q=sl.z*(sin(sl.x*.2-rt*2.1)+.35*sin(sl.x*.11+sl.y*.16+rt*1.3))*smoothstep(18.,13.,abs(sl.y)); transformed.y+=q*amp; vSL.z=q*min(1.,amp*1.6); }', extraF: F(true) }, {}, { rt: this.rt, amp: this.amp })), old = wm.onBeforeCompile; wm.onBeforeCompile = (s) => { old(s); s.vertexShader = s.vertexShader.replace('attribute float lit;', 'attribute float lit; attribute vec3 sl;'); }; const o = this.mesh(g, wm); o.frustumCulled = false; }
  }

  /* ---------- roads */
  /** Distance past the other road's edge at this spot: negative = inside it. Only side roads are trimmed; they lie on top of the lap's verge. */
  clear(b, x, z, i) { const j = b.mi[clamp(i, 0, b.n - 1)]; return j < 0 ? 99 : Math.abs(this.T.locate(x, z, j, (this._L ??= {})).lat) - this.T.hw; }
  /** A strip along a road from cross-section points [[lat, dy, colour, second colour for stripes], ...]. */
  ribbon(P, sec, { uv = false, period = 2, skip, trim = null, lift = 0 } = {}) {
    const pos = [], col = [], tex = [], cut = [], idx = [], last = P.closed ? P.n : P.n - 1, m = sec.length, C = new THREE.Color(), rep = Math.round(P.length / 24), crisp = !uv && sec.some((q) => q[3]);
    const put = (i, seg) => { const j = P.I(i), a = P.ang[j], rx = -Math.cos(a), rz = Math.sin(a), rh = P.ramp(j * P.ds + 1e-4); for (const [lat, dy, ca, cb, flat] of sec) { const x = P.x[j] + rx * lat, z = P.z[j] + rz * lat; pos.push(x, P.y[j] - lat * P.bank[j] + dy + lift + (flat ? 0 : rh), z); C.set(uv ? '#fff' : cb && Math.floor(seg / period) % 2 ? cb : ca).toArray(col, col.length); if (uv) tex.push(0.5 + (lat / P.hw) * 0.5, (i / P.n) * rep); cut.push(trim === null ? 9 : this.clear(P, x, z, j) - trim); } };
    if (crisp) for (let i = 0; i < last; i++) { put(i, i); put(i + 1, i); } else for (let i = 0; i <= last; i++) put(i, i);
    for (let i = 0; i < last; i++) { if (skip?.(i)) continue; const o = crisp ? i * 2 * m : i * m; for (let k = 0; k < m - 1; k++) { const a = o + k, b = a + m; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(pos, 3)); g.setAttribute('color', f(col, 3)); if (uv) g.setAttribute('uv', f(tex, 2)); g.setAttribute('cut', f(cut, 1)); g.setAttribute('lit', f(new Float32Array(cut.length), 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  /** Is this bit of road over water or air, so there is nothing to draw? */
  gone(P, i) { const f = this.T.form(P, (i + 0.5) * P.ds); return f === 'plane' || (f === 'boat' && P.zones.some((z) => (i + 0.5) * P.ds > z.s0 + 7 && (i + 0.5) * P.ds < z.s1 - 7)); }
  road() {
    const T = this.T, th = this.th, tex = this.keep(roadTexture(th)); this.side = new Map();
    for (const P of this.roads) {
      const b = P !== T, hw = P.hw, L = P.limit, skip = (i) => this.gone(P, i), own = { rise: { value: 1 } }, lift = b ? 0.07 : 0, trim = b ? 0 : null, cross = []; for (let i = 0; i <= 6; i++) cross.push([-hw + (i / 3) * hw, 0.02]);
      const rm = this.keep(card(b ? { cut: true, rise: true, map: 1 } : { map: 1 }, { map: tex }, own)), vm = b ? this.keep(card({ cut: true, rise: true }, {}, own)) : this.mat, parts = [], high = (i) => skip(i) || P.up[i] || (b && P.def.over && P.mi[i] < 0);
      for (const s of [-1, 1]) { const [k1, k2] = th.kerb, v = th.verge, e = '#fffaf0', d = new THREE.Color(v).multiplyScalar(0.8).getStyle();
        parts.push(this.ribbon(P, [[s * (hw - 0.05), 0.04, k1, k2], [s * (hw + 0.75), 0.05, k1, k2]], { period: 1, skip, trim, lift }), this.ribbon(P, [[s * (hw + 0.75), 0.0, d], [s * (hw + 1.7), 0, v], [s * (L - 0.9), 0, v], [s * L, 0, d]], { skip, trim, lift }), this.ribbon(P, [[s * L, 0, e, e], [s * L, -0.55, e, e]], { skip, trim, lift }));
        parts.push(this.ribbon(P, [[s * L, -0.55, d], [s * (L + 4.5), -4.4, d]], { skip: high, trim, lift }));
        if (b || P.up.includes(1)) parts.push(this.ribbon(P, [[s * L, -0.55, d], [0, -0.55, d]], { skip: (i) => !high(i) || skip(i), trim, lift })); }
      const m1 = this.mesh(this.ribbon(P, cross, { uv: true, skip, trim, lift }), rm), m2 = this.mesh(mergeGeometries(parts), vm, false); if (b) { const pap = new Paper(); this.side.set(P, { own, pap, ms: [m1, m2], show: T.here(P) ? 1 : 0 }); this.trestle(P, pap); } }
    for (const P of this.roads) { const p = P === T ? this.stat : this.side.get(P).pap, up = P === T ? 0.05 : 0.12; for (const r of P.ramps) { // painted arrows and a lip on every jump
      for (let j = 0; j < 2; j++) for (let i = -1; i <= 1; i++) { const s = r.s + 2 + j * 4.6, q = (ds, lat) => { const o = P.point(s + ds, i * P.hw * 0.6 + lat); return [o.x, o.y + up, o.z]; }; for (const e of [-1, 1]) p.face([q(1.5, 0), q(0, e * 1.5), q(1, e * 1.5), q(2.5, 0)], '#ff7a45', 0.7); }
      const n = 14; for (let i = 0; i < n; i++) { const a = P.point(r.s + r.len - 0.05, -P.hw + (i / n) * 2 * P.hw), b = P.point(r.s + r.len - 0.05, -P.hw + ((i + 1) / n) * 2 * P.hw), c = i % 2 ? '#fffaf0' : '#ff7a45'; p.face([[a.x, a.y + 0.03, a.z], [b.x, b.y + 0.03, b.z], [b.x, b.y - r.h - 0.2, b.z], [a.x, a.y - r.h - 0.2, a.z]], c, 0.15); } } }
    this.padMat = this.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: U, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float t; void main(){ float x=abs(v.x-.5), c=fract(v.y*3.+x*1.5-t*2.1); vec3 k=c<.44?vec3(1.,.82,.16):vec3(.97,.27,.16); if(x>.45||v.y<.03||v.y>.97) k=vec3(1.,.97,.9); gl_FragColor=vec4(k*1.12,1.);\n#include <colorspace_fragment>\n}' }));
    for (const p of T.pads) { const wet = T.form(p.path, p.s) === 'boat', g = new THREE.PlaneGeometry(4.4, 6.4, 4, 6), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const q = p.path.point(p.s + a.getY(i), p.lat + a.getX(i)); a.setXYZ(i, q.x, q.y + (p.path === T ? 0.07 : 0.13), q.z); } const m = this.mesh(g, this.padMat, false, false); if (wet) (this.floats ??= []).push([m, p]); else if (p.path !== T) this.side.get(p.path).ms.push(m); }
  }
  /** Folded card legs under a road that crosses water, and the bridge's arches. */
  trestle(P, p) {
    const T = this.T, th = this.th; if (!P.def.over) return; for (let s = 6; s < P.length - 6; s += 17) { const i = P.I(Math.round(s / P.ds)); if (P.mi[i] >= 0 || this.gone(P, i)) continue; const q = P.point(s, 0), h = q.y + 0.5; p.at([q.x, q.y - h, q.z], [0, q.a, 0], 1, (k) => { const w = P.limit * 0.75; k.cut([[-w, 0], [-w * 0.55, 0], [0, h * 0.62], [w * 0.55, 0], [w, 0], [w * 0.8, h - 0.6], [-w * 0.8, h - 0.6]], th.legs, { th: 0.5, border: 0.22 }); }); }
    if (P.def.sign === 'bridge') { const a = P.z0 * P.ds + 14, b = P.z1 * P.ds - 14, N = 34; for (const e of [-1, 1]) { const lat = e * (P.limit + 0.35), Y = (u) => 1 + 11 * Math.sin(u * Math.PI) ** 0.8, at = (u, y) => { const o = P.point(lerp(a, b, u), lat); return [o.x, o.y + y, o.z]; }; for (let i = 0; i < N; i++) { const u = i / N, v = (i + 1) / N; p.face([at(u, Y(u)), at(v, Y(v)), at(v, Y(v) + 1.5), at(u, Y(u) + 1.5)], i % 2 ? '#f2553c' : '#e4452f'); for (const y of [0, 1.5]) p.face([at(u, Y(u) + y), at(v, Y(v) + y), at(v, Y(v) + y + 0.22), at(u, Y(u) + y + 0.22)], '#fffaf0'); if (i % 3 === 1) p.face([at(u, 0.4), at(u + 0.006, 0.4), at(u + 0.006, Y(u)), at(u, Y(u))], '#fff3dc'); } } }
  }
  /** Which side road's turning crosses the lap's edge here, if any. */
  mouth(i, side) { const T = this.T; for (const b of T.branches) for (const n of T.near[i]) if (n.b === b) { const p = T.point(i * T.ds, side * (T.limit + 0.1)); b.locate(p.x, p.z, n.j, (this._L ??= {})); if (this._L.s > 0.01 && this._L.s < b.length - 0.01 && Math.abs(this._L.lat) < b.limit + 0.4) return b; } return null; }
  /** Concertina-folded card along both sides. Across a turning it is a separate striped gate, up only while that road is closed. */
  barriers() {
    const T = this.T, th = this.th, [c1, c2] = th.wall, gates = new Map(), wall = (p, P, i, s, a, b, h, lift = 0) => { const L = P.limit + 0.15, q = (j, z, y) => { const o = P.point(Math.min(j * P.ds, P.closed ? 1e9 : P.length), s * (L + z)); return [o.x, o.y - P.ramp(j * P.ds) + y + lift, o.z]; }, z = 0.42, m = i + 0.5; for (const [j, k, za, zb, c, t] of [[i, m, z, 0, a, 1], [m, i + 1, 0, z, b, 0.86]]) { p.face([q(j, za, -0.1), q(k, zb, -0.1), q(k, zb, h - 0.2), q(j, za, h - 0.2)], c, 0, t); p.face([q(j, za, h - 0.2), q(k, zb, h - 0.2), q(k, zb, h), q(j, za, h)], '#fffaf0', 0, t); } };
    for (let i = 0; i < T.n; i++) { if (this.gone(T, i)) continue; for (const s of [-1, 1]) { const b = this.mouth(i, s); if (!b) wall(this.stat, T, i, s, i % 8 < 4 ? c1 : c2, i % 8 < 4 ? c1 : c2, 1.05); else { const lo = b.in; if (!lo) continue; let g = gates.get(b); if (!g) gates.set(b, (g = new Paper())); wall(g, T, i, s, '#f2553c', '#fffaf0', 1.5); } } }
    for (const [b, p] of gates) { const own = { rise: { value: 1 } }, m = this.mesh(p.geometry(), this.keep(card({ rise: true }, {}, own)), false); this.side.get(b).gate = { own, m }; }
    for (const b of T.branches) { const p = this.side.get(b).pap; for (let i = 0; i < b.n - 1; i++) { if (this.gone(b, i)) continue; for (const s of [-1, 1]) { const q = b.point((i + 0.5) * b.ds, s * (b.limit + 0.15)); if (this.clear(b, q.x, q.z, i) + T.hw > T.limit - 0.2) wall(p, b, i, s, i % 8 < 4 ? c1 : c2, i % 8 < 4 ? c1 : c2, 1.05, 0.06); } } }
  }
  /** Tall page corners where karts fold: blue for a boat, coral for a plane, yellow for wheels. Plus a sign at every turning. */
  gates() {
    const T = this.T, ink = '#2b3350', LOOK = { boat: ['#2f8fd0', '#bfe6f5'], plane: ['#f2553c', '#ffd9c9'], kart: ['#f3b229', '#fff0c4'] };
    const icon = { boat: (k) => { k.cut([[-1.5, 0.55], [1.5, 0.55], [0.9, -0.35], [-0.9, -0.35]], '#fffaf0', { z: 0.3, border: 0 }); k.cut([[-0.75, 0.7], [0.75, 0.7], [0, 1.7]], '#fffaf0', { z: 0.3, border: 0 }); }, plane: (k) => { k.cut([[-1.6, 0.4], [1.7, 1.3], [0.35, -0.55], [0.1, 0.25]], '#fffaf0', { z: 0.3, border: 0 }); }, kart: (k) => { k.cut(rect(2.4, 0.7, 0, 0.2), '#fffaf0', { z: 0.3, border: 0 }); for (const x of [-0.8, 0.8]) k.cut(blob(0.5, 0, 0, 1, 1, 12).map(([a, b]) => [a + x, b]), ink, { z: 0.36, border: 0.12 }); } };
    const gate = (p, P, s, form, up = 0) => { const q = P.point(s, 0), W = P.limit + 0.6, [c, l] = LOOK[form]; p.at([q.x, q.y + up, q.z], [0, q.a + Math.PI, 0], 1, (k) => { for (const e of [-1, 1]) k.cut([[e * W, -1.5], [e * (W + 2.6), -1.5], [e * (W + 2.2), 8.4], [e * (W - 0.4), 7.4]], c, { th: 0.4, border: 0.25 }).cut([[e * (W + 0.5), 1], [e * (W + 1.8), 1], [e * (W + 1.6), 6.4], [e * (W + 0.4), 6]], l, { th: 0.5, border: 0 }); k.cut([[-W - 2.4, 8.2], [-W * 0.3, 7.2], [W * 0.3, 7.2], [W + 2.4, 8.2], [W + 1.4, 10.4], [0, 11.6], [-W - 1.4, 10.4]], c, { th: 0.4, border: 0.28, lit: 0.12 }); for (const z of [0, 1]) k.at([0, 8.8, 0], [0, z * Math.PI, 0], 1.05, icon[form]); });
      for (let i = -4; i <= 4; i++) for (const e of [-1, 1]) { const r = (ds, la) => { const o = P.point(s + (e > 0 ? -5 : 0) + ds, i * P.hw * 0.24 + la); return [o.x, o.y + 0.06 + up, o.z]; }; if (e > 0) p.face([r(0, -0.5), r(0, 0.5), r(2.4, 0)], c, 0.4); } };
    for (const P of this.roads) { const p = P === T ? this.stat : this.side.get(P).pap, up = P === T ? 0 : 0.07; for (const z of P.zones) { gate(p, P, z.s0 - 1, z.form, up); gate(p, P, z.s1 + 1, 'kart', up); } }
    for (const b of T.branches) { const col = { bridge: '#f2553c', sky: '#7a56c8' }[b.def.sign] ?? (b.kind === 'short' ? '#f2553c' : '#2f8fd0'), i = Math.min(b.n - 1, b.z0 + 1), p = b.point(i * b.ds, -b.side * (b.limit + 2.2)), a = b.point(Math.max(0, i * b.ds - 34), 0).a; this.side.get(b).pap.at([p.x, p.y, p.z], [0, a + Math.PI, 0], 1.15, (k) => { k.cut(rect(0.5, 4), '#8a6a4a', { th: 0.4, border: 0 }).cut([[-2.3, 2.6], [2.3, 2.6], [2.5, 4.6], [0, 5.3], [-2.5, 4.6]], col, { z: 0.3, th: 0.3, border: 0.2, lit: 0.25 }); const f = b.def.sign === 'sky' ? 'plane' : 'kart'; if (b.def.sign) k.at([-b.side * 0.75, 3.6, 0.3], [0, 0, 0], 0.75, icon[f]); const s = b.side; for (const e of [-1, 1]) k.cut([[s * 0.9, 3.75 + e * 0.75], [s * 1.35, 3.75 + e * 0.75], [s * 2.05, 3.75], [s * 1.6, 3.75]], '#fff2b8', { z: 0.55, th: 0.1, border: 0, lit: 0.9 }); }); }
  }
  /** Start arch like a book opening over the road, a chequered line, and stands full of paper people. */
  start() {
    const T = this.T, th = this.th, p = this.stat, o = T.point(0, 0), W = T.limit + 1; p.at([o.x, o.y, o.z], [0, o.a + Math.PI, 0], 1, (k) => { for (const e of [-1, 1]) { k.cut(rect(2.6, 10, e * (W + 0.8), -1), '#f3b229', { th: 0.5, border: 0.25 }); for (let i = 0; i < 4; i++) k.cut(blob(0.62, 0, 0, 1, 1, 10).map(([x, y]) => [x + e * (W + 0.8), y + 1.6 + i * 1.9]), ['#f2553c', '#fffaf0'][i % 2], { th: 0.7, border: 0.14 }); }
      k.cut([[-W - 2.4, 8.4], [0, 7.6], [W + 2.4, 8.4], [W + 2.4, 11.4], [0, 10.8], [-W - 2.4, 11.4]], '#f2553c', { th: 0.5, border: 0.3, lit: 0.1 }); for (let i = 0; i < 13; i++) { const x = -W + 1 + (i * (2 * W - 2)) / 12, y = 8.15 - (1 - Math.abs(x) / W) * 0.6; k.cut([[x - 0.75, y], [x + 0.75, y], [x, y - 1.3]], ['#2f8fd0', '#f3b229', '#3fae7a', '#fffaf0'][i % 4], { th: 0.08, border: 0.08 }); } });
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { const q = (a, b) => { const v = T.point(-1 + (j + a) * 1.2, -T.hw + ((i + b) * T.hw) / 8); return [v.x, v.y + 0.05, v.z]; }; p.face([q(0, 0), q(0, 1), q(1, 1), q(1, 0)], (i + j) % 2 ? '#2b3350' : '#fffaf0'); } this.banner(o);
    const cs = ['#f2553c', '#f3b229', '#2f8fd0', '#3fae7a', '#f08ab0', '#8a62d0', '#ffffff'], seats = []; for (const s of [-1, 1]) for (let row = 0; row < 3; row++) { const h = 1 + row * 1.2; for (const [a, b] of [[-44, -30], [-30, -16], [-16, -6]]) { const f = (d, l, y) => { const q = T.point(d, s * (T.limit + 2 + l)); return [q.x, o.y - 0.8 + y, q.z]; }; const l0 = row * 1.6, l1 = l0 + 1.6; p.face([f(a, l0, 0), f(b, l0, 0), f(b, l0, h), f(a, l0, h)], row % 2 ? '#fff3dc' : th.kerb[0]).face([f(a, l0, h), f(b, l0, h), f(b, l1, h), f(a, l1, h)], '#fff3dc'); } for (let i = 0; i < 22; i++) { const q = T.point(-43 + i * 1.7, s * (T.limit + 2.8 + row * 1.6)); seats.push({ x: q.x, y: o.y - 0.85 + h, z: q.z, a: q.a + s * H + Math.PI, s: 0.85 + hash(i, row) * 0.3, far: 150, w: 0.05, c: cs[(i * 5 + row * 3 + (s > 0)) % 7] }); } }
    const doll = new Paper().cut([[-0.34, 0], [0.34, 0], [0.42, 0.95], [0.95, 1.75], [0.74, 1.88], [0.22, 1.2], [-0.22, 1.2], [-0.74, 1.88], [-0.95, 1.75], [-0.42, 0.95]], '#ffffff', { th: 0.08, border: 0.07 }).cut(blob(0.3, 0, 0, 1, 1, 10).map(([x, y]) => [x, y + 1.5]), '#ffd9b8', { th: 0.1, border: 0.05 }); this.pops(doll, seats, false);
  }
  banner(o) { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fffaf0'; g.font = '104px "Londrina Solid", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(this.T.def.name, 512, 70); const t = this.keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = this.mesh(new THREE.PlaneGeometry(17, 2.12), this.keep(new THREE.MeshBasicMaterial({ map: t, transparent: true })), false, false); m.position.set(o.x - Math.sin(o.a) * 0.4, o.y + 9.45, o.z - Math.cos(o.a) * 0.4); m.rotation.y = o.a + Math.PI; }

  things() {
    const T = this.T, n = (l) => Math.max(1, l.length); this.boxes = this.inst(boxGeometry(), n(T.boxes), this.mat); this.coins = this.inst(coinGeometry(), n(T.coins), this.keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.3, emissive: '#6b4300', emissiveIntensity: 0.6 })), false); this.boxes.count = T.boxes.length; this.coins.count = T.coins.length;
    this.haz = T.hazards.map((h) => { const o = (HAZARD[h.kind] ?? HAZARD.crate)(this.mat); this.g.add(o); return o; });
    const hoop = new Paper(), R = 2.7, k = 20; for (let i = 0; i < k; i++) { const a = (i / k) * 6.2832, b = ((i + 1) / k) * 6.2832, q = (r, an, z) => [Math.cos(an) * r, Math.sin(an) * r, z], c = i % 2 ? '#ffc93a' : '#fff3c4'; for (const z of [-0.2, 0.2]) hoop.face([q(R, a, z), q(R + 0.6, a, z), q(R + 0.6, b, z), q(R, b, z)], c, 0.9); hoop.face([q(R, a, -0.2), q(R, b, -0.2), q(R, b, 0.2), q(R, a, 0.2)], '#fffaf0', 0.5); hoop.face([q(R + 0.6, a, -0.2), q(R + 0.6, b, -0.2), q(R + 0.6, b, 0.2), q(R + 0.6, a, 0.2)], '#ff9d2e', 0.5); }
    this.hoops = this.inst(hoop.geometry(), n(T.rings), this.mat, false); this.hoops.count = T.rings.length;
  }
  /** A gull from one folded sheet; the flock flaps in the shader. */
  gulls(n, color = '#ffffff') { const p = new Paper(); for (const s of [-1, 1]) p.tri([0, 0, 0.7], [0, 0, -0.5], [s * 1.9, 0, -0.35], color).tri([0, 0, -0.4], [s * 0.35, 0.05, -1.1], [0, 0, -0.9], color, 0, 0.9); const m = this.keep(card({ extraV: 'transformed.y+=abs(position.x)*.55*sin(t*7.+instanceMatrix[3].x*.02+instanceMatrix[0].x*5.);' })); this.flock = this.inst(p.geometry(), n, m, false); }

  /* ---------- every frame */
  update(time, dt, fx) {
    const T = this.T, M = (this._M ??= new THREE.Matrix4()), E = (this._E ??= new THREE.Euler()), Q = (this._Q ??= new THREE.Quaternion()), P = (this._P ??= new THREE.Vector3()), S = (this._S ??= new THREE.Vector3()); U.t.value = time; if (this.rt) { this.rt.value = time; this.amp.value = T.swellAmp; }
    if (this.b !== T.chapter && this.p >= 1) this.turn(T.chapter); if (this.p < 1) { this.p = Math.min(1, this.p + dt / 2.3); if (this.p >= 1) { this.a = this.b; this.sheet.visible = false; } this.settle(this.p); this.sheet.position.x = lerp(this.x0, this.x1, this.p); }
    for (const [b, o] of this.side) { const on = T.here(b); o.show = clamp(o.show + (on ? 1 : -1) * dt / 0.9, 0, 1); const e = on ? 1 + 2.2 * (o.show - 1) ** 3 + 1.2 * (o.show - 1) ** 2 : smooth(o.show); o.own.rise.value = e; for (const m of o.ms) m.visible = o.show > 0; if (o.gate) { o.gate.own.rise.value = 1 - smooth(o.show); o.gate.m.visible = o.show < 1; } }
    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 3); this.sun.intensity = this.sunI + this.flash * 4; }
    const bob = (o) => (T.form(o.path, o.s) === 'boat' ? T.swell(o.path, o.s, o.lat, time) : 0);
    T.boxes.forEach((b, i) => { const s = b.off > 0 ? clamp(1 - b.off / 0.25, 0, 1) : 1; M.compose(P.set(b.x, b.y + 1.3 + Math.sin(time * 2.4 + i) * 0.12 + bob(b), b.z), Q.setFromEuler(E.set(0.2, time * 1.3 + i, 0.15)), S.setScalar(Math.max(0.001, s))); this.boxes.setMatrixAt(i, M); }); this.boxes.instanceMatrix.needsUpdate = true;
    T.coins.forEach((b, i) => { M.compose(P.set(b.x, b.y + 0.85 + bob(b), b.z), Q.setFromEuler(E.set(0, time * 3.2 + i * 0.35, 0)), S.setScalar(b.off > 0 ? 0.001 : 1)); this.coins.setMatrixAt(i, M); }); this.coins.instanceMatrix.needsUpdate = true;
    T.rings.forEach((r, i) => { const on = T.here(r) ? 1 : 0; r.k = (r.k ?? on) + (on - (r.k ?? on)) * Math.min(1, 4 * dt); const s = r.k * (r.off > 0 ? 1 + r.off * 0.5 : 1 + Math.sin(time * 3 + i) * 0.03); M.compose(P.set(r.x, r.y, r.z), Q.setFromEuler(E.set(0, r.a, time * 0.5 + i)), S.setScalar(Math.max(0.001, s))); this.hoops.setMatrixAt(i, M); }); this.hoops.instanceMatrix.needsUpdate = true;
    T.hazards.forEach((h, i) => { const o = this.haz[i], p = T.point(h.s, h.lat, (this._hp ??= {})), on = T.here(h) ? 1 : 0, v = Math.cos(time * h.speed + h.phase) * h.amp * h.speed; o.k = (o.k ?? on) + (on - (o.k ?? on)) * Math.min(1, 4 * dt); o.visible = o.k > 0.02; o.scale.setScalar(o.k); o.position.set(p.x, p.y + (T.form(T, h.s) === 'boat' ? T.swell(T, h.s, h.lat, time) : 0), p.z); o.userData.move?.(o, p, v, time, i); });
    if (this.floats) for (const [m, p] of this.floats) m.position.y = T.swell(p.path, p.s, p.lat, time) + 0.12;
    if (this.flock) { const c = this.center(); for (let i = 0; i < this.flock.count; i++) { const g = i % 3, t = time * (0.09 + g * 0.02) + g * 2.1 - i * 0.04, R = 70 + g * 55; M.compose(P.set(c.x + Math.sin(t) * R * 1.5 + Math.sin(i * 5) * 9, 26 + g * 9 + Math.sin(time * 0.7 + i) * 2.5, c.z + Math.cos(t) * R + Math.cos(i * 3) * 8), Q.setFromEuler(E.set(0, Math.atan2(Math.cos(t) * 1.5, -Math.sin(t)), 0)), S.setScalar(1.1)); this.flock.setMatrixAt(i, M); } this.flock.instanceMatrix.needsUpdate = true; }
    this.live?.(time, dt, fx);
  }
  dispose() { this.scene.remove(this.g); this.g.traverse((o) => { if (!o.geometry?.userData.shared) o.geometry?.dispose?.(); if (o.isInstancedMesh) o.dispose(); }); for (const o of this.own) o.dispose?.(); this.sun.shadow.map?.dispose(); }
}
