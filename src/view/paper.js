import * as THREE from 'three';
/**
 * The look of version 3: everything in the world is cut, folded card. One material does the work for land, road, scenery and hulls:
 *  - paper grain, and a pale edge wherever card has been cut
 *  - pop-up: things lie flat on the page and fold upright as the camera comes near (`pop`), worked out on the graphics chip, so it costs nothing per frame
 *  - chapters: while a page is turning, a line sweeps across the map; one side shows the old chapter's colours and scenery, the other the new
 */
export const U = {
  eye: { value: new THREE.Vector3() }, t: { value: 0 }, grain: { value: null },
  sweep: { value: 1e5 }, // everything with x below this shows chapter B
  tA: { value: new THREE.Vector4(1, 1, 1, 1) }, tB: { value: new THREE.Vector4(1, 1, 1, 1) }, // colour wash and strength of colour for the old and the new chapter
  ink: { value: null }, inkBox: { value: new THREE.Vector4(0, 0, 1, 0) }, // The Unfinished Page: a map of what has been coloured in so far; w = 0 switches it off
  draw: { value: 0 }, // Blueprint City: things are drawn from the ground up instead of folding
  sunW: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color(0, 0, 0) }, // where the sun is and how much it warms the haze in front of it
  shade: { value: 0 }, puddle: { value: 0 }, // paper clouds' shadows drifting over the land, and rain lying on the road
  glow: { value: new THREE.Vector2(0, 0) }, chap: { value: new THREE.Vector2(0, 0) },
};
/** Small extras (paper fibres catching the light, clouds' shadows, light shining through card) are left out on phones. */
export const LOOK = { fine: true };
const C = new THREE.Color();
/** Soft fibres and specks, drawn once. */
function grainTexture() {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n * n; i++) { const v = 128 + (r() - 0.5) * 46; d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); g.globalAlpha = 0.55; g.drawImage(c, 0, 0, n, n, 0, 0, n * 2, n * 2); g.globalAlpha = 0.35; g.drawImage(c, 0, 0, n, n, 0, 0, n * 4, n * 4); g.globalAlpha = 0.16;
  for (let i = 0; i < 260; i++) { g.strokeStyle = r() < 0.55 ? '#fff' : '#000'; g.lineWidth = 0.6 + r(); g.beginPath(); const x = r() * n, y = r() * n, a = r() * 6.3, l = 6 + r() * 16; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.6) * l * 1.7, y + Math.sin(a + 0.6) * l * 1.7); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.generateMipmaps = true; return t;
}
export const HEAD = `uniform vec3 eye; uniform float t, sweep; uniform vec4 tA, tB; uniform vec2 glow, chap; uniform sampler2D grain, ink; uniform vec4 inkBox; uniform float draw, shade, puddle; uniform vec3 sunW, sunC; varying vec3 vW; varying float vLit;
  float torn(vec2 p){ return sin(p.y*.31)*1.6+sin(p.y*.97+1.3)*.8+sin(p.y*2.7)*.35; }
  float side(vec3 w){ if(sweep>9e4) return 1.; return step(w.x, sweep + torn(w.xz)); }
  vec3 wash(vec3 c, vec3 w){ vec4 k=mix(tA,tB,side(w)); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,k.a)*k.rgb;
    if(inkBox.w>.5){ float m=texture2D(ink,(w.xz-inkBox.xy)/inkBox.z).r, l=dot(c,vec3(.3,.59,.11)), h=step(.62,fract((w.x+w.z*.7+w.y*1.3)*.55))*step(l,.42)+step(.66,fract((w.x-w.z*.8+w.y)*.62))*step(l,.24); vec3 p=vec3(.97,.955,.91)*(.62+.42*smoothstep(.04,.75,l))*(1.-.2*h); c=mix(p,c,smoothstep(.25,.6,m+.12*sin(w.x*.9)*sin(w.z*.8))); } return c; }`;
const POPV = `
  { vec3 o=vec3(instanceMatrix[3].x,instanceMatrix[3].y,instanceMatrix[3].z); float sw=smoothstep(0.,70.,sweep-o.x), a=mod(floor(pop.y/exp2(chap.x)),2.), b=mod(floor(pop.y/exp2(chap.y)),2.), on=mix(a,b,sw);
    float d=distance(o.xz,eye.xz)+pop.z*26.; float s=clamp((pop.x-d)/46.,0.,1.); s=min(s,on); float e=1.+2.4*pow(s-1.,3.)+1.4*pow(s-1.,2.); float th=(1.-e)*1.5708;
    float up=transformed.y; vAo=.66+.34*smoothstep(-.2,2.2,up*length(instanceMatrix[1].xyz)); if(draw>.5){ vPop=s*s*46.-up; if(s<=0.) transformed*=0.; } else { transformed.y=up*cos(th)+.02; transformed.z-=up*sin(th); if(s<=0.) transformed*=0.; vPop=1.; }
    float w=(sin(t*1.3+o.x*.13+o.z*.17)+.4*sin(t*3.1+o.x))*pop.w*up; transformed.x+=w; transformed.z+=w*.5; }`;
const inject = (s, fine, { pop, cut, rise, pure, sil, extraV = '', extraF = '', decl = '' }, own) => {
  Object.assign(s.uniforms, U, own);
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}\nattribute float lit;\n${pop ? 'attribute vec4 pop; varying float vPop, vAo;' : ''}${cut ? 'attribute float cut; varying float vCut;' : ''}${rise ? 'uniform float rise;' : ''}${decl}`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>\nvLit=lit;${cut ? 'vCut=cut;' : ''}${pop ? POPV : ''}${extraV}${rise ? 'transformed.y=mix(-9.+position.y*.15,transformed.y,rise);' : ''}\n{ vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz; }`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}\n${pop ? 'varying float vPop, vAo;' : ''}${cut ? 'varying float vCut;' : ''}${decl}`)
    .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${cut ? 'if(vCut<0.) discard;' : ''}${pop ? 'if(vPop<0.) discard;' : ''}`)
    .replace('#include <color_fragment>', `#include <color_fragment>\n${extraF}\n{ vec2 gu=vW.xz*.21+vec2(vW.y*.19,vW.y*.23); float g=texture2D(grain,gu).r+.5*texture2D(grain,gu*3.1).r; diffuseColor.rgb*=(.76+.33*g)${pop ? '*vAo' : ''}; ${pure ? '' : 'diffuseColor.rgb=wash(diffuseColor.rgb,vW);'}${sil ? 'diffuseColor.rgb*=.045;' : ''} }`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float gl=mix(glow.x,glow.y,side(vW)); totalEmissiveRadiance+=vColor.rgb*vLit*gl; }')
    // haze: things far away take the colour of the air, warmer towards the sun
    .replace('#include <fog_fragment>', `#ifdef USE_FOG\n{ float ff=smoothstep(fogNear,fogFar,vFogDepth); vec3 vd=normalize(vW-eye); float to=max(0.,dot(vd,sunW)); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+sunC*to*to*to,ff); }\n#endif`);
  if (fine) s.fragmentShader = s.fragmentShader
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ float nd=length(vW-eye), ns=.5*(1.-smoothstep(10.,34.,nd)); if(ns>.01){ vec2 q=vW.xz*.42+vec2(vW.y*.37,vW.y*.45); float a=texture2D(grain,q).r, b=texture2D(grain,q+vec2(.004,0.)).r-a, c=texture2D(grain,q+vec2(0.,.004)).r-a; normal=normalize(normal+(viewMatrix*vec4(b,0.,c,0.)).xyz*ns*2.6); } }`)
    .replace('#include <aomap_fragment>', `#include <aomap_fragment>\n{ // clouds cut from paper throw cut-out shadows; card with the light behind it glows a little
      vec2 q=vW.xz*.011+vec2(t*.021,t*.013); float n=sin(q.x*3.1+1.7*sin(q.y*1.3))+sin(q.y*2.7+1.3*sin(q.x*1.9+2.))+.35*sin(q.x*7.3+q.y*5.1); reflectedLight.directDiffuse*=1.-shade*smoothstep(1.02,1.12,n);
      #if NUM_DIR_LIGHTS > 0
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*directionalLights[0].color*max(0.,-dot(normal,directionalLights[0].direction))*.085;
      #endif
    }`);
};
/** Card material. pop = instances fold up out of the page; cut = trimmed along an edge; pure = keeps its own colours in every chapter; rise = a whole piece sinks into the page. */
export function card(o = {}, props = {}, own = {}) {
  U.grain.value ??= grainTexture(); const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...props }); const fine = LOOK.fine; m.onBeforeCompile = (s) => inject(s, fine, o, own); m.customProgramCacheKey = () => 'card' + fine + JSON.stringify(o); return m;
}
/** The same folding for the shadow picture, so shadows unfold with the card that throws them. */
export function shade(o = {}, own = {}) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, own); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 eye; uniform float t, sweep, draw; uniform vec2 chap; attribute vec4 pop; float vPop, vAo;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${POPV}`); }; m.customProgramCacheKey = () => 'cardshade'; return m; }

const EDGE = '#fffaf0', V = (a) => new THREE.Vector3(...a), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
/** Move an outline inwards by d. */
function inset(p, d) { const n = p.length, area = p.reduce((a, q, i) => a + q[0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * q[1], 0), s = Math.sign(area); return p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1, nx = -(u[1] / lu + v[1] / lv), ny = u[0] / lu + v[0] / lv, l = Math.hypot(nx, ny) || 1, m = Math.min(2.2, 2 / l); return [q[0] + (nx / l) * d * s * m, q[1] + (ny / l) * d * s * m]; }); }
/** Smooth closed blob through a few points: clouds, tree crowns, bushes. */
export const blob = (r, bumps, depth = 0.16, sx = 1, sy = 1, n = 40) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, q = r * (1 - depth + depth * Math.abs(Math.sin((a * bumps) / 2)) * 1.6); return [Math.cos(a) * q * sx, Math.sin(a) * q * sy]; });
export const rect = (w, h, x = 0, y = 0) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
/** Collects folded and cut card into one geometry with colour, normals and a "lights up at night" mark. */
export class Paper {
  constructor() { this.p = []; this.n = []; this.c = []; this.l = []; this.m = null; }
  /** Everything added inside f is moved, turned and scaled together. */
  at(pos, rot, scale, f) { const old = this.m, k = new THREE.Matrix4().compose(V(pos), Q.setFromEuler(E.set(...(rot ?? [0, 0, 0]))).clone(), typeof scale === 'number' ? new THREE.Vector3(scale, scale, scale) : V(scale ?? [1, 1, 1])); this.m = old ? old.clone().multiply(k) : k; f(this); this.m = old; return this; }
  tri(a, b, c, col, lit = 0, tone = 1) { let [A, B, D] = [V(a), V(b), V(c)]; if (this.m) { A.applyMatrix4(this.m); B.applyMatrix4(this.m); D.applyMatrix4(this.m); } const n = B.clone().sub(A).cross(D.clone().sub(A)).normalize(); C.set(col).multiplyScalar(tone); for (const q of [A, B, D]) { this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.c.push(C.r, C.g, C.b); this.l.push(lit); } return this; }
  /** Flat folded panel through any corners, as a fan. */
  face(pts, col, lit = 0, tone = 1) { for (let i = 1; i < pts.length - 1; i++) this.tri(pts[0], pts[i], pts[i + 1], col, lit, tone); return this; }
  /** A cut shape standing in the x/y plane: coloured both sides, pale border, white cut edge of thickness th. */
  cut(pts, col, { z = 0, th = 0.14, border = 0.12, lit = 0, edge = EDGE, back } = {}) {
    const area = pts.reduce((a, q, i) => a + q[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * q[1], 0); if (area < 0) pts = [...pts].reverse(); const v2 = (l) => l.map((q) => new THREE.Vector2(...q)), idx = THREE.ShapeUtils.triangulateShape(v2(pts), []), inn = border ? inset(pts, border) : null;
    for (const [s, zz] of [[1, z + th / 2], [-1, z - th / 2]]) { for (const [a, b, c] of idx) { const q = (i, e, l) => [l[i][0], l[i][1], zz + e * s], f = (l, e, cc, li) => (s > 0 ? this.tri(q(a, e, l), q(b, e, l), q(c, e, l), cc, li) : this.tri(q(a, e, l), q(c, e, l), q(b, e, l), cc, li)); if (inn) { f(pts, 0, edge, lit * 0.3); f(inn, 0.02, s < 0 && back ? back : col, lit); } else f(pts, 0, s < 0 && back ? back : col, lit); } }
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], z0 = z - th / 2, z1 = z + th / 2; this.tri([a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], edge); this.tri([a[0], a[1], z1], [b[0], b[1], z0], [b[0], b[1], z1], edge); } return this;
  }
  /** Folded box standing on y: each side a slightly different tone, like light on a folded carton. */
  box(col, w, h, d, [x, y, z] = [0, 0, 0], { lit = 0, top } = {}) { const X = w / 2, Z = d / 2, P = (i, j, k) => [x + i * X, y + (j ? h : 0), z + k * Z]; this.face([P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1)], col, lit, 1); this.face([P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1)], col, lit, 0.94); this.face([P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1)], col, lit, 0.86); this.face([P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1)], col, lit, 0.9); return this.face([P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1)], top ?? col, lit, 1.05); }
  /** Faceted tube or cone (r1 at the top), n sides, alternating tone so every fold shows. */
  tube(col, r0, r1, h, n, [x, y, z] = [0, 0, 0], { lit = 0, col2, cap = true } = {}) { const P = (i, r, yy) => { const a = (i / n) * Math.PI * 2; return [x + Math.sin(a) * r, yy, z + Math.cos(a) * r]; }; for (let i = 0; i < n; i++) { const c = i % 2 ? col2 ?? col : col, k = i % 2 ? 0.92 : 1; if (r1 > 0.001) this.face([P(i, r0, y), P(i + 1, r0, y), P(i + 1, r1, y + h), P(i, r1, y + h)], c, lit, k); else this.tri(P(i, r0, y), P(i + 1, r0, y), [x, y + h, z], c, lit, k); if (cap && r1 > 0.001) this.tri([x, y + h, z], P(i, r1, y + h), P(i + 1, r1, y + h), c, lit, 1.04); } return this; }
  geometry() { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('lit', f(this.l, 1)); return g; }
}
