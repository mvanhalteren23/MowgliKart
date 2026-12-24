import * as THREE from 'three';
/** One pool of soft round particles for sparks, smoke, snow spray, confetti and fireworks (a single draw call). */
export class Fx {
  constructor(scene, max = 1400) {
    this.max = max; this.i = 0; this.p = new Float32Array(max * 3); this.c = new Float32Array(max * 4); this.s = new Float32Array(max); this.d = Array.from({ length: max }, () => ({ life: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, t: 1, s: 1, grow: 0, a: 1 }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('size', new THREE.BufferAttribute(this.s, 1));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 720 } }, vertexShader: 'attribute vec4 col; attribute float size; varying vec4 vc; uniform float h; void main(){ vc=col; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp(size*h*projectionMatrix[1][1]*.5/max(.1,-m.z),0.,h*.35); if(col.a<.01) gl_Position=vec4(2.,2.,2.,1.); }', fragmentShader: 'varying vec4 vc; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=vc.a*smoothstep(1.,.55,d); if(a<.01) discard; gl_FragColor=vec4(vc.rgb,a);\n#include <colorspace_fragment>\n}' });
    this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 5; scene.add(this.pts); this.C = new THREE.Color();
  }
  puff(x, y, z, o) { const i = this.i; this.i = (i + 1) % this.max; const q = this.d[i], sp = o.spread ?? 0, r = () => (Math.random() - 0.5) * 2; this.p.set([x + r() * (o.jit ?? 0), y + r() * (o.jit ?? 0) * 0.5, z + r() * (o.jit ?? 0)], i * 3); this.C.set(o.color).multiplyScalar(o.glow ?? 1); this.c.set([this.C.r, this.C.g, this.C.b, o.a ?? 1], i * 4); Object.assign(q, { life: o.life * (0.7 + Math.random() * 0.6), t: o.life, vx: (o.vx ?? 0) + r() * sp, vy: (o.vy ?? 0) + r() * sp * (o.flat ?? 1), vz: (o.vz ?? 0) + r() * sp, g: o.g ?? 0, drag: o.drag ?? 0, s: o.size, grow: o.grow ?? 0, a: o.a ?? 1 }); }
  burst(n, x, y, z, o) { for (let i = 0; i < n; i++) this.puff(x, y, z, Array.isArray(o.color) ? { ...o, color: o.color[i % o.color.length] } : o); }
  update(dt) {
    for (let i = 0; i < this.max; i++) { const q = this.d[i]; if (q.life <= 0) { this.c[i * 4 + 3] = 0; continue; } q.life -= dt; q.vy -= q.g * dt; const f = Math.exp(-q.drag * dt); q.vx *= f; q.vy *= f; q.vz *= f; this.p[i * 3] += q.vx * dt; this.p[i * 3 + 1] += q.vy * dt; this.p[i * 3 + 2] += q.vz * dt; const u = Math.max(0, q.life / q.t); this.c[i * 4 + 3] = q.a * Math.min(1, u * 1.6); this.s[i] = q.s * (1 + q.grow * (1 - u)); }
    const a = this.pts.geometry.attributes; a.position.needsUpdate = a.col.needsUpdate = a.size.needsUpdate = true;
  }
}
