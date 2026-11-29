import * as THREE from 'three';
import { Trail } from '../core/Trail.js';
import { TUNE } from './sim.js';

const V = THREE.Vector3;
const lerpAng = (a, b, t) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };
const EYE = new V(0, 0.7, 0.2);        // pilot's head in plane space
const REAR_EYE = new V(0, 1.15, 1.2);  // rear view: from the tail fin, looking back
let dotTex = null;
const dot = () => { // soft round particle sprite (square points look like pixels in VR)
  if (dotTex || typeof document === 'undefined') return dotTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const g = cv.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,0.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  return (dotTex = new THREE.CanvasTexture(cv));
};

/** Turns a Race into a THREE scene using a skin. Holds no game rules: delete this file and the race still runs. */
export class View {
  constructor(race, skin, myId = -1, gl = null) {
    this.race = race; this.skin = skin; this.myId = myId;
    const s = this.scene = new THREE.Scene(), c = race.course, fog = skin.fog(c);
    s.background = new THREE.Color(skin.clear(c));
    s.fog = new THREE.Fog(fog.color, fog.near, fog.far);
    this.skyTex = null;
    if (gl && skin.skybox) { try { this.skyTex = skin.skybox(gl, c); s.background = this.skyTex; } catch (e) { console.warn('skybox bake failed, using the dome', e); } }
    this.sky = this.skyTex ? null : skin.sky(c); if (this.sky) s.add(this.sky);
    s.add(skin.world(c));
    this.dyn = skin.dynamic(c); s.add(this.dyn.object);
    this.rings = skin.rings(c); s.add(this.rings.object);
    this.balloons = skin.balloons(race); s.add(this.balloons.object);
    this.planes = race.planes.map((p) => {
      const v = skin.plane(p); v.plane = p; v.object.rotation.order = 'YXZ'; v.shield = null; v.spin = 0; s.add(v.object);
      v.trails = [new Trail(s, { max: 50, width: 0.12, every: 0.03, alpha: 0.6, fade: 0.94, color: [1, 1, 1] }), new Trail(s, { max: 50, width: 0.12, every: 0.03, alpha: 0.6, fade: 0.94, color: [1, 1, 1] })];
      return v;
    });
    const mine = race.byId.get(myId);
    this.cockpit = null;
    if (mine) { this.cockpit = skin.cockpit(mine); this.cockpit.object.rotation.order = 'YXZ'; s.add(this.cockpit.object); this.planes.find((v) => v.plane === mine).object.visible = false; }
    const pool = (n, make) => Array.from({ length: n }, () => { const m = make(); m.visible = false; s.add(m); return m; });
    this.rocketM = pool(10, () => skin.rocket()); this.shellM = pool(10, () => skin.shell()); this.mineM = pool(12, () => skin.mine()); this.puffM = pool(60, () => skin.puff());
    this.lines = pool(8, () => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(), new V()]), new THREE.LineBasicMaterial({ color: 0xd9b36a })); l.frustumCulled = false; return l; });
    this.tracers = pool(16, () => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(), new V()]), new THREE.LineBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9 })); l.frustumCulled = false; return l; });
    this.empM = pool(4, () => new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: 0x9be7ff, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })));
    this.emps = [];
    // dogfight: gunsight ring 40 m ahead of the pilot + lock bracket over the target
    this.dog = race.mode === 'dogfight';
    this.sight = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.1, 32), new THREE.MeshBasicMaterial({ color: 0x9effb0, transparent: true, opacity: 0.7, depthTest: false, fog: false, side: THREE.DoubleSide })); this.sight.renderOrder = 997; this.sight.visible = false; s.add(this.sight);
    this.lock = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.0, 4), new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.9, depthTest: false, fog: false, side: THREE.DoubleSide })); this.lock.renderOrder = 997; this.lock.visible = false; s.add(this.lock);
    // one small particle pool for sparks / boost puffs / explosions
    this.np = 400; this.pp = new Float32Array(this.np * 3); this.pv = new Float32Array(this.np * 3); this.pl = new Float32Array(this.np); this.pc = new Float32Array(this.np * 3); this.pi = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pp, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.pc, 3).setUsage(THREE.DynamicDrawUsage));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.8, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, map: dot(), alphaTest: 0.02 })); this.points.frustumCulled = false; s.add(this.points);
    for (let i = 0; i < this.np; i++) this.pp[i * 3 + 1] = -9999;
    this.eye = new V(); this.yaw = 0; this.pitch = 0; this.turnRate = 0; this.rear = false; this._c = new THREE.Color(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._t = new V(); this._f = new V(); this._r = new V();
  }

  get subject() { const me = this.race.byId.get(this.myId); return me && !(me.dead && this.dog) ? me : me && this.dog ? (this.race.byId.get(me.lastBy) ?? me) : this.race.rank()[0]; }

  puff(pos, color, n = 10, speed = 6, life = 0.6) {
    this._c.set(color);
    for (let k = 0; k < n; k++) {
      const i = this.pi = (this.pi + 1) % this.np, o = i * 3;
      this.pp[o] = pos.x; this.pp[o + 1] = pos.y; this.pp[o + 2] = pos.z;
      this.pv[o] = (Math.random() - 0.5) * speed; this.pv[o + 1] = (Math.random() - 0.5) * speed; this.pv[o + 2] = (Math.random() - 0.5) * speed;
      this.pl[i] = life * (0.6 + Math.random() * 0.6); this.pc[o] = this._c.r; this.pc[o + 1] = this._c.g; this.pc[o + 2] = this._c.b;
    }
  }

  /** Per rendered frame. alpha = interpolation between the last two physics steps. */
  sync(alpha, dt, time) {
    const race = this.race, c = race.course, me = this.subject;
    for (const v of this.planes) {
      const p = v.plane, o = v.object;
      o.position.lerpVectors(p.prev, p.pos, alpha);
      if (p.spin > 0) { v.spin += dt * 14; if (p.stun <= 0) { p.spin = 0; v.spin = 0; } } // hit: barrel roll (the camera rig never rolls)
      const rollSpin = p.rollT > 0 ? p.rollDir * -Math.PI * 2 * (1 - p.rollT / TUNE.roll) : 0; // barrel roll (the camera never rolls)
      o.rotation.set(p.prevPitch + (p.pitch - p.prevPitch) * alpha, lerpAng(p.prevYaw, p.yaw, alpha), -(p.prevBank + (p.bank - p.prevBank) * alpha) + v.spin + rollSpin);
      v.prop.rotation.z += dt * (18 + p.speed * 0.5);
      const isMe = p.id === this.myId;
      o.visible = !p.dead && !isMe && !(p.inv > 0 && Math.floor(time * 10) % 2);
      if (p.shield > 0 && !v.shield) { v.shield = this.skin.shield(); o.add(v.shield); }
      if (v.shield) v.shield.visible = p.shield > 0;
      // wingtip contrails in sharp turns and boosts
      const on = !p.dead && (p.tier > 0 || p.boosting || Math.abs(p.bank) > 0.9);
      const f = p.forward(this._f), r = this._r.set(Math.cos(o.rotation.y), 0, -Math.sin(o.rotation.y));
      for (const [k, sd] of [[0, -1], [1, 1]]) { this._t.copy(o.position).addScaledVector(r, sd * 4.3).addScaledVector(f, 0.4); v.trails[k].push(this._t, r, on, dt, p.tier ? [1, 0.75, 0.4] : [1, 1, 1]); }
      if (p.boosting && !p.dead && Math.random() < 0.5) this.puff(this._t.copy(o.position).addScaledVector(f, -2.8), p.tier ? 0xff8a2a : 0xffe08a, 1, 2, 0.35);
      if (p.hp < p.maxHp * 0.35 && !p.dead && this.dog && Math.random() < 0.4) this.puff(this._t.copy(o.position).addScaledVector(f, -1.5), 0x444444, 1, 2, 0.7); // damaged: smoking
    }
    // projectiles and effects
    const place = (m, r, spin) => { c.point(r.d, r.lat, r.h, m.position); const fr = c.frame(r.d, (this._rf ??= {})); m.rotation.set(0, Math.atan2(-fr.T.x, -fr.T.z) + (r.dir < 0 ? Math.PI : 0), spin); };
    this.rocketM.forEach((m, i) => { const r = race.rockets[i]; m.visible = !!r; if (r) { place(m, r, time * 9); if (Math.random() < 0.6) this.puff(m.position, 0xdddddd, 1, 1.5, 0.4); } });
    this.shellM.forEach((m, i) => { const r = race.shells[i]; m.visible = !!r; if (r) place(m, r, 0); });
    this.mineM.forEach((m, i) => { const r = race.mines[i]; m.visible = !!r; if (r) { c.point(r.d, r.lat, r.h, m.position); m.rotation.y = time * 1.5; m.scale.setScalar(1 + 0.08 * Math.sin(time * 6 + i)); } });
    this.puffM.forEach((m, i) => { const s = race.smoke[i]; m.visible = !!s; if (s) { c.point(s.d, s.lat, s.h, m.position); const k = Math.min(1, (7 - s.t) * 3) * Math.min(1, s.t / 1.5); m.scale.setScalar(s.r * (0.6 + 0.5 * k)); m.material.opacity = 0.55 * Math.min(1, s.t / 1.5); } });
    this.lines.forEach((l, i) => { const k = race.links[i]; l.visible = !!k; if (k) { const a = race.byId.get(k.from), b = race.byId.get(k.to), pos = l.geometry.attributes.position; pos.setXYZ(0, a.pos.x, a.pos.y, a.pos.z); pos.setXYZ(1, b.pos.x, b.pos.y, b.pos.z); pos.needsUpdate = true; } });
    let ti = 0;
    for (const p of race.planes) if (p.firing && !p.dead && ti < this.tracers.length) { // dogfight tracers
      const t = race.byId.get(p.gunTarget); if (!t) continue;
      const l = this.tracers[ti++], pos = l.geometry.attributes.position, f = p.forward(this._f), k = Math.random();
      this._t.copy(p.pos).addScaledVector(f, 3 + k * 20); pos.setXYZ(0, this._t.x, this._t.y, this._t.z);
      this._t.addScaledVector(f, 8); pos.setXYZ(1, this._t.x + (Math.random() - 0.5) * 0.6, this._t.y + (Math.random() - 0.5) * 0.6, this._t.z); pos.needsUpdate = true; l.visible = Math.random() < 0.8;
    }
    for (; ti < this.tracers.length; ti++) this.tracers[ti].visible = false;
    for (const e of this.emps) { e.t += dt; e.m.scale.setScalar(4 + e.t * 60); e.m.material.opacity = Math.max(0, 0.4 - e.t); if (e.t > 0.45) e.m.visible = false; }
    this.emps = this.emps.filter((e) => e.t <= 0.45);
    this.balloons.update(race, time); this.rings.update(race, time); this.dyn.update(race, time, this.eye);
    // particles
    let live = false;
    for (let i = 0; i < this.np; i++) { if (this.pl[i] <= 0) continue; live = true; const o = i * 3; this.pl[i] -= dt; this.pp[o] += this.pv[o] * dt; this.pp[o + 1] += this.pv[o + 1] * dt; this.pp[o + 2] += this.pv[o + 2] * dt; if (this.pl[i] <= 0) this.pp[o + 1] = -9999; }
    if (live || this._wasLive) { this.points.geometry.attributes.position.needsUpdate = true; this.points.geometry.attributes.color.needsUpdate = true; }
    this._wasLive = live;
    // pilot's eye: follows heading tightly and pitch partly, never rolls (comfort); the plane model banks around you
    if (me) {
      const v = this.planes.find((x) => x.plane === me), yaw = v.object.rotation.y + (this.rear ? Math.PI : 0), pitch = v.object.rotation.x * 0.7 * (this.rear ? -1 : 1);
      const prevYaw = this.yaw; this.yaw = yaw; this.pitch += (pitch - this.pitch) * Math.min(1, (this.rear !== this._wasRear ? 60 : 8) * dt); this._wasRear = this.rear;
      let dy = yaw - prevYaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
      this.turnRate += ((dt > 0 && Math.abs(dy) < 1 ? Math.abs(dy) / dt : 0) - this.turnRate) * Math.min(1, 6 * dt);
      this.eye.copy(this.rear ? REAR_EYE : EYE).applyEuler(this._e.set(v.object.rotation.x * 0.7, v.object.rotation.y, 0)).add(v.object.position);
      if (this.sky) this.sky.position.copy(this.eye);
      const own = me.id === this.myId;
      if (this.cockpit) { // own plane: only the cockpit parts, banking (and barrel-rolling) around the level camera
        const cpo = this.cockpit.object; cpo.visible = own && !this.rear;
        cpo.position.copy(this.eye); cpo.rotation.set(this.pitch, this.yaw, v.object.rotation.z);
        this.cockpit.prop.rotation.z += dt * (18 + me.speed * 0.5);
        if (!own || this.rear) this.planes.find((x) => x.plane.id === this.myId).object.visible = false;
      }
      if (!own) v.object.visible = true;
      // dogfight gunsight + lock marker
      this.sight.visible = this.dog && own && !this.rear && !me.dead;
      if (this.sight.visible) { const f = me.forward(this._f); this.sight.position.copy(this.eye).addScaledVector(f, 40); this.sight.lookAt(this.eye); this.sight.scale.setScalar(40 * Math.tan((9 * Math.PI) / 180)); this.sight.material.color.set(me.firing ? 0xff6a4a : me.overheat > 0 ? 0x888888 : 0x9effb0); }
      const lt = this.dog && own ? race.byId.get(me.gunTarget) : null;
      this.lock.visible = !!lt && !this.rear; if (lt) { this.lock.position.copy(lt.pos); this.lock.lookAt(this.eye); this.lock.rotation.z += 0; this.lock.scale.setScalar(Math.max(1, this.eye.distanceTo(lt.pos) / 30)); }
    }
  }

  /** React to race events with particles. */
  onEvent(e) {
    const p = this.race.byId.get(e.id), pos = p?.pos, c = this.race.course;
    if (p && p.id === this.myId && ['ring', 'pickup', 'miniBoost', 'thermal', 'scrape', 'blocked'].includes(e.type)) return; // would burst right in your face; the HUD says it
    if (e.type === 'scrape' && pos) this.puff(pos, 0xffc04a, 14, 9, 0.5);
    else if (e.type === 'crash' && pos) this.puff(pos, 0xff8a3a, 24, 12, 0.6);
    else if (e.type === 'hit' && pos) this.puff(pos, 0xff5a3a, 30, 14, 0.8);
    else if (e.type === 'blocked' && pos) this.puff(pos, 0x7fe8ff, 24, 12, 0.7);
    else if (e.type === 'ring' && pos) this.puff(pos, 0xffd23a, 16, 10, 0.5);
    else if (e.type === 'pickup' && pos) this.puff(pos, 0xffffff, 14, 9, 0.5);
    else if (e.type === 'miniBoost' && pos) this.puff(pos, 0xff8a2a, 16, 8, 0.5);
    else if (e.type === 'thermal' && pos) this.puff(pos, 0xfff3c8, 10, 6, 0.6);
    else if (e.type === 'down' && pos) { this.puff(pos, 0xff8a2a, 60, 22, 1.1); this.puff(pos, 0x333333, 40, 10, 1.4); }
    else if (e.type === 'respawn' && pos) this.puff(pos, 0x9be7ff, 30, 10, 0.8);
    else if (e.type === 'empBlast' && pos) { const m = this.empM.find((x) => !x.visible); if (m) { m.visible = true; m.position.copy(pos); this.emps.push({ m, t: 0 }); } }
    else if (e.type === 'boom') this.puff(c.point(e.d, e.lat, e.h, this._t), e.flak ? 0x555555 : 0xffb03a, e.big ? 40 : 28, e.big ? 18 : 14, 0.8);
  }

  dispose() {
    if (this.skyTex) this.skyTex.dispose();
    for (const v of this.planes) v.trails.forEach((t) => t.dispose());
    this.scene.traverse((o) => { o.geometry?.dispose?.(); const m = o.material; if (m && m.dispose && !m.vertexColors) m.dispose(); });
  }
}
