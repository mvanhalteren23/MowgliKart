import * as THREE from 'three';
/**
 * Finishing pass: the scene is drawn into a high-range buffer, bright parts bleed into a soft glow, then the picture is
 * tone-mapped and colour-graded per course. Every step after the first runs at quarter size or smaller.
 */
export const GRADE = { // bloom threshold / strength, shadow tint, highlight tint, saturation, contrast, vignette
  snow: { th: 1.5, st: 0.35, lo: '#e6eeff', hi: '#fff8ee', sat: 1.1, con: 1.06, vig: 0.22 },
  beach: { th: 1.45, st: 0.4, lo: '#fff0f4', hi: '#fff3d8', sat: 1.12, con: 1.05, vig: 0.2 },
  coast: { th: 1.45, st: 0.4, lo: '#eaf4ff', hi: '#fff4dc', sat: 1.1, con: 1.06, vig: 0.22 },
  jungle: { th: 1.3, st: 0.45, lo: '#ecfff4', hi: '#fff6d2', sat: 1.08, con: 1.08, vig: 0.28 },
  robot: { th: 1.0, st: 0.6, lo: '#e2f0ff', hi: '#fff2dc', sat: 1.14, con: 1.08, vig: 0.3 },
  lava: { th: 1.05, st: 0.62, lo: '#ffe6ee', hi: '#fff0d6', sat: 1.14, con: 1.08, vig: 0.32 },
  candy: { th: 1.6, st: 0.3, lo: '#fff0fa', hi: '#fff8ec', sat: 1.14, con: 1.03, vig: 0.16 },
  moon: { th: 1.2, st: 0.55, lo: '#dfe8ff', hi: '#fffaf0', sat: 1.08, con: 1.1, vig: 0.32 },
  witch: { th: 0.85, st: 0.8, lo: '#e6dcff', hi: '#f4ffe6', sat: 1.18, con: 1.08, vig: 0.4 },
  canyon: { th: 1.45, st: 0.42, lo: '#fff0ea', hi: '#fff2d4', sat: 1.12, con: 1.07, vig: 0.24 },
  night: { th: 0.85, st: 0.85, lo: '#e8e4ff', hi: '#ffeede', sat: 1.14, con: 1.08, vig: 0.38 },
};
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
export class Post {
  constructor(r) {
    this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const half = { type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter };
    this.main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.b = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, half));
    this.pick = mat('varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=min((texture2D(t,v+px*vec2(-1.,-1.)).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb+texture2D(t,v+px).rgb)*.25,vec3(6.)); float m=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(th,th+.5,m),1.); }', { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 1 } });
    this.blur = mat('varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,v).rgb*.227; c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.out = mat(`varying vec2 v; uniform sampler2D t,a,b; uniform vec2 grid; uniform vec3 lo,hi; uniform float st,sat,con,vig,rush,flash; uniform vec3 sun;
      vec3 neutral(vec3 c){ float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<.76) return c; float n=1.-.0576/(p+.24-.76); c*=n/p; float g=1.-1./(.15*(p-n)+1.); return mix(c,vec3(n),g); }
      void main(){ vec3 c0=texture2D(t,v).rgb; if(rush>.02){ vec2 d=(v-vec2(.5,.46)); float m=smoothstep(.22,.75,length(d))*rush; for(int i=1;i<6;i++) c0+=texture2D(t,v-d*m*.026*float(i)).rgb; c0/=6.; } if(sun.z>.01){ vec2 d=(sun.xy-v)*.115; vec3 r=vec3(0.); float w=1.; vec2 q=v; for(int i=0;i<8;i++){ q+=d; r+=texture2D(a,clamp(q,0.,1.)).rgb*w; w*=.86; } c0+=r*sun.z*.085*st; } c0+=vec3(.55,.3,.9)*flash*flash; vec3 c=c0+(texture2D(a,v).rgb+texture2D(b,v).rgb*1.4)*st; c=neutral(c); float l=dot(c,vec3(.2126,.7152,.0722)); c*=mix(lo,hi,smoothstep(0.,.6,l)); c=mix(vec3(l),c,sat); c=pow(max(c,0.),vec3(1./2.2)); c=(c-.5)*con+.5; vec2 q=fract(v*grid)-.5; c*=1.-vig*smoothstep(.35,.95,length(q)*1.25); gl_FragColor=vec4(c,1.); }`,
      { t: { value: null }, a: { value: null }, b: { value: null }, grid: { value: new THREE.Vector2(1, 1) }, lo: { value: new THREE.Color() }, hi: { value: new THREE.Color() }, st: { value: 0.4 }, sat: { value: 1 }, con: { value: 1 }, vig: { value: 0.2 }, rush: { value: 0 }, flash: { value: 0 }, sun: { value: new THREE.Vector3() } });
  }
  size(w, h) { w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h)); if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.main.setSize(w, h); this.b.forEach((t, i) => t.setSize(Math.ceil(w / (i < 2 ? 4 : 10)), Math.ceil(h / (i < 2 ? 4 : 10)))); }
  theme(id) { const g = GRADE[id], u = this.out.uniforms; this.pick.uniforms.th.value = g.th; this.st = g.st; u.lo.value.set(g.lo).convertLinearToSRGB(); u.hi.value.set(g.hi).convertLinearToSRGB(); u.sat.value = g.sat; u.con.value = g.con; u.vig.value = g.vig; }
  /** Sun position on screen and strength of its rays, speed blur while boosting, and the portal flash. */
  set(x, y, k, rush, flash) { const u = this.out.uniforms; u.sun.value.set(x, y, k); u.rush.value = rush; u.flash.value = flash; }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  finish(cols, rows, glow = true, over = null) { // `over` draws on top once the glow has been worked out, so it doesn't glow itself
    const { b } = this, bl = this.blur.uniforms, dir = (from, to, x, y) => { bl.t.value = from.texture; bl.d.value.set(x / from.width, y / from.height); this.pass(this.blur, to); }; this.r.setScissorTest(false);
    if (glow) { this.pick.uniforms.t.value = this.main.texture; this.pick.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(this.pick, b[0]); dir(b[0], b[1], 1, 0); dir(b[1], b[0], 0, 1); dir(b[0], b[2], 1, 0); dir(b[2], b[3], 0, 1.4); dir(b[3], b[2], 1.8, 0); dir(b[2], b[3], 0, 1.8); }
    over?.(); this.r.setScissorTest(false); const u = this.out.uniforms; u.t.value = this.main.texture; u.a.value = b[0].texture; u.b.value = b[3].texture; u.st.value = glow ? this.st : 0; u.grid.value.set(cols, rows); this.r.setRenderTarget(null); this.r.setViewport(0, 0, innerWidth, innerHeight); this.pass(this.out, null);
  }
}
