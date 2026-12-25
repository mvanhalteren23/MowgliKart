import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { World } from './world.js';
import { Skids } from './wild.js';
import { GearFx } from './gear.js';
import { MAT } from './kit.js';
import { Fx } from './fx.js';
import { Post } from './post.js';
import { MODEL, GHOST, loadStanding } from './models3d.js';
import { standing } from './moves.js';
import { kartModel, hen, snowball, banana, stone, missile } from './models.js';
const SHOT = { hen, snow: snowball, stone, missile };
import { pose } from './characters.js';
import { KARTS, DRIVERS } from '../sim/roster.js';
import { clamp, lerp, wrapAngle } from '../sim/track.js';
export const TIER_COLOR = ['#ffffff', '#3fd0ff', '#ff9d1f', '#ff4fc3'];
const V = THREE.Vector3;

/** Owns the renderer. One Stage per loaded race; 1-4 cameras drawn with scissor rectangles. */
export class View {
  constructor(canvas) {
    this.canvas = canvas; const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })); /* smoothing happens in the off-screen picture, so the page itself needs no second big buffer */ r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.autoClear = false; r.info.autoReset = false;
    this.light();
    // the console can take the graphics chip away at any moment (dashboard, memory, driver reset): note it, then rebuild when it comes back
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (this.lost) return; this.lost = true; this.onLost?.(); });
    canvas.addEventListener('webglcontextrestored', () => { try { this.recover(); this.lost = false; this.onBack?.(true); } catch (err) { console.warn(err); this.onBack?.(false); } });
    this.post = new Post(r); this.scale = 1; this.quality = 'auto'; this.cams = []; this.views = 1; addEventListener('resize', () => this.resize()); this.resize();
  }
  light() { const pm = new THREE.PMREMGenerator(this.r); this.env = pm.fromScene(new RoomEnvironment(), 0.05).texture; pm.dispose(); }
  /** After a graphics restart: remake what lived only on the chip, and go easier on it from now on. */
  recover() { this.light(); this.lighter(); this.reflect(true); if (this.garage) this.garage.scene.environment = this.env; if (this.scene) { this.r.setRenderTarget(this.post.main); this.r.compile(this.scene, this.cams[0].cam); this.r.setRenderTarget(null); } }
  lighter() { this.safe = true; this.post.main.dispose(); this.post.main.samples = 2; this.top = 0.75; this.scale = Math.min(this.scale, 0.75); this.resize(); }
  /** Phones: fewer pixels, lighter smoothing and scenery, so the race stays smooth and the battery lasts. */
  setLite(on) { if (this.lite === on) return; this.lite = on; this.post.main.dispose(); this.post.main.samples = on || this.safe ? 2 : 4; this.resize(); }
  resize() { this.W = innerWidth; this.H = innerHeight; const dpr = Math.min(devicePixelRatio || 1, this.H > 1100 ? 1 : 2), cap = Math.min(1, (this.lite ? 900 : 1440) / (Math.min(this.H, this.lite ? this.W : 1e9) * dpr)); this.pr = Math.max(0.4, dpr * cap * this.scale); this.r.setPixelRatio(this.pr); this.r.setSize(this.W, this.H, false); }
  /** Lower the internal resolution when frames run long, raise it again when there is room. */
  govern(ms) {
    if (this.quality !== 'auto') { const s = Math.min(this.top ?? 1, this.quality === 'fast' ? 0.67 : 1); if (s !== this.scale) { this.scale = s; this.resize(); } return; }
    if (ms > 250) return; this.acc = (this.acc ?? 0) + ms; this.cnt = (this.cnt ?? 0) + 1; if (this.acc < 1500) return; const avg = this.acc / this.cnt; this.acc = this.cnt = 0;
    if (avg > 19.5 && this.scale > 0.55) { this.scale = Math.max(0.55, this.scale - 0.12); this.good = 0; this.resize(); } else if (avg < 17.2 && this.scale < (this.top ?? 1)) { if (++this.good >= 6) { this.scale = Math.min(this.top ?? 1, this.scale + 0.08); this.good = 0; this.resize(); } } else this.good = 0;
  }
  rects(n) { const { W, H } = this; if (n <= 1) return [[0, 0, W, H]]; if (n === 2) return W / H > 1.2 ? [[0, 0, W / 2, H], [W / 2, 0, W / 2, H]] : [[0, 0, W, H / 2], [0, H / 2, W, H / 2]]; return [[0, 0, W / 2, H / 2], [W / 2, 0, W / 2, H / 2], [0, H / 2, W / 2, H / 2], [W / 2, H / 2, W / 2, H / 2]].slice(0, n); }

  /** Point the first camera at another racer (Watch a Race). */
  look(id) { const c = this.cams[0], k = this.race.karts[id]; this.follow = [id]; Object.assign(c, { id, a: k.a, y: null, shake: 0, roll: 0 }); }
  load(race, follow) {
    this.unload(); this.race = race; this.scene = new THREE.Scene(); 
    this.world = new World(this.scene, race.track, this.quality === 'fast' || this.lite ? 'low' : 'high'); this.fx = new Fx(this.scene); this.skids = new Skids(this.scene); this.gear = new GearFx(this.scene); this.reflect();
    const bg = new THREE.CircleGeometry(1.35, 20).rotateX(-Math.PI / 2); this.blobMat = new THREE.MeshBasicMaterial({ color: '#0a1020', transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
    this.karts = race.karts.map((k) => { const m = kartModel(k.kart, k.driver, k.parts); this.scene.add(m.root); const b = new THREE.Mesh(bg, this.blobMat); this.scene.add(b); return { ...m, blob: b, prev: this.pose(k), roll: 0, squash: 0, spin: 0, pitch: 0, flip: 0 }; });
    this.beams(race); this.few = null; this.pool = Object.fromEntries(Object.keys(SHOT).map((q) => [q, []])); this.dropPool = []; this.follow = follow; this.cams = follow.map((id) => ({ id, cam: new THREE.PerspectiveCamera(62, 1, 0.3, 1100), a: race.karts[id]?.a ?? 0, y: null, fov: 62, shake: 0, roll: 0 })); this.time = 0; this.tour = 0;
    this.post.theme(race.track.def.theme); this.post.size(this.W * this.pr, this.H * this.pr); this.r.setRenderTarget(this.post.main); this.r.compile(this.scene, this.cams[0].cam); this.r.setRenderTarget(null);
  }
  /** Glow is the first thing to go when frames run long; the colour pass always stays, so the look and the compiled shaders don't change mid-race. */
  glow() { return this.quality === 'high' || (this.quality === 'auto' && this.scale > 0.7); }
  /** Paint and chrome reflect this course's own sky, with soft studio panels kept in for the toy shine. */
  reflect() {
    if (!this.scene) return; this.skyEnv?.dispose(); const th = this.world.th; this.scene.environmentIntensity = th.env ?? 0.6; if (!this.world.skyMat) { this.scene.environment = this.env; this.skyEnv = null; return; }
    const s = new THREE.Scene(), ball = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 20), this.world.skyMat), C = (c, k) => new THREE.Color(c).multiplyScalar(k), panel = (w, h, p, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); }; s.add(ball); panel(14, 14, [0, 13, 0], C('#ffffff', th.night || th.molten ? 5 : 8)); panel(5, 9, [11, 5, 6], C(th.sun, 9)); panel(4, 9, [-11, 4, -5], C(th.sky[1], 7)); panel(40, 40, [0, -7, 0], C(th.ground[0], 0.55));
    const pm = new THREE.PMREMGenerator(this.r); this.skyEnv = pm.fromScene(s, 0.03).texture; pm.dispose(); this.scene.environment = this.skyEnv; s.traverse((o) => { o.geometry?.dispose(); if (o !== ball) o.material?.dispose(); });
  }
  /** Headlights on the darker courses: a soft fan of light lying on the road in front of every kart. */
  beams(race) {
    if (!this.world.th.beams) return; const g = new THREE.PlaneGeometry(6.4, 12, 1, 6).rotateX(-Math.PI / 2).translate(0, 0.16, 7.6), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, side: THREE.DoubleSide, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ float d=v.y, w=mix(.5,.16,d), a=0.; for(int i=0;i<2;i++){ float c=i==0?-.14:.14; a+=smoothstep(w,0.,abs(v.x-.5-c*(1.6-d))); } a*=smoothstep(0.,.3,d)*smoothstep(1.,.35,d); gl_FragColor=vec4(vec3(1.,.86,.55)*a*.34,1.); }' });
    this.lamps = this.karts.map((k) => { const b = new THREE.Mesh(g, m); k.root.add(b); return b; });
  }
  unload() { if (!this.scene) return; this.lamps = null; this.world.dispose(); this.scene.traverse((o) => { if (o.geometry && !this.keep?.has(o.geometry)) o.geometry.dispose(); }); this.scene = null; this.race = null; }
  pose(k) { return { x: k.x, y: k.y, z: k.z, a: k.a, lean: k.lean }; }
  /** Tilt to open ground, tumble with the crash, or swing in a giant's grip. */
  wildPose(k, m, g, a, lean, dt) {
    if (k.tilt && k.out && !k.air) { const [x, y, z] = k.tilt, s = Math.sin(a), c = Math.cos(a), p = Math.atan2(-(x * s + z * c), y) * -1, r = Math.atan2(-(x * c - z * s), y); m.pitch += (p - m.pitch) * Math.min(1, 9 * dt); m.roll += (r - m.roll) * Math.min(1, 9 * dt); g.rotation.set(m.pitch, a - lean, m.roll); }
    if (k.held) { g.rotation.set((k.roll3 ?? 0) * (k.held.t > 0.95 ? 0.5 : 1), a, k.roll3 ?? 0); return; }
    if (k.q) { const Q = (this._q ??= new THREE.Quaternion()); Q.set(...k.q); m.qt ??= new THREE.Quaternion(); if (k.fall > 0) { m.qt.slerp(Q, m.right ? Math.min(1, 30 * dt) : 1); m.right = 1; } else { this._u ??= new THREE.Quaternion(); this._u.setFromEuler(g.rotation); m.right = Math.max(0, m.right - dt * 3.2); const u = 1 - m.right; m.qt.slerp(this._u, u * u); if (m.right <= 0) { k.q = null; return; } } g.quaternion.copy(m.qt); }
  }
  snapshot() { this.race.karts.forEach((k, i) => { const p = this.karts[i].prev; p.x = k.x; p.y = k.y; p.z = k.z; p.a = k.a; p.lean = k.lean; }); }

  onEvent(e) {
    const f = this.fx, k = e.k, m = k && this.karts[k.id], c = this.cams.filter((q) => q.id === k?.id), shake = (s) => c.forEach((q) => (q.shake = Math.max(q.shake, s)));
    this.gear.onEvent(e, f, shake); switch (e.type) {
      case 'hop': m.hop = 0.24; break;
      case 'dodge': case 'block': f.burst(22, k.x, k.y + 1, k.z, { color: e.type === 'dodge' ? ['#3fe0d0', '#ffffff'] : ['#ffd92e', '#ffffff'], glow: 1.5, size: 0.5, life: 0.5, spread: 7 }); break;
      case 'use': if (!['soda', 'soda3', 'bubble', 'comet'].includes(e.item)) { m.act = 'throw'; m.actT = 0; m.actBack = (e.item.startsWith('banana') && !k.in.fwd) || !!k.in.back; }
        if (e.item.startsWith('soda')) f.burst(26, k.x, k.y + 1.1, k.z, { color: ['#ffffff', '#ffd6e8', '#e8322c'], size: 0.4, life: 0.6, spread: 6, g: 7, vy: 5 }); if (e.item === 'boom') { shake(0.5); for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.283; f.puff(k.x + Math.cos(a) * 2, k.y + 0.7, k.z + Math.sin(a) * 2, { color: ['#3fd0ff', '#ff4fc3', '#ffd21f'][i % 3], glow: 2, size: 0.9, life: 0.45, vx: Math.cos(a) * 24, vz: Math.sin(a) * 24, drag: 0.5 }); } } break;
      case 'land': m.squash = clamp(e.t * 0.5, 0.08, 0.32); if (e.t > 0.35) { shake(0.25); f.burst(14, k.x, k.y + 0.2, k.z, { color: this.dust(), size: 0.9, life: 0.5, spread: 5, flat: 0.3, drag: 3, a: 0.7 }); } break;
      case 'trick': m.flip = 0.55; m.flipKind = (this.race.uid + k.id) % 2; f.burst(16, k.x, k.y + 1, k.z, { color: ['#ffd21f', '#ffffff', '#3fe0d0'], size: 0.4, life: 0.5, spread: 6 }); break;
      case 'mini': case 'pad': case 'slip': case 'launch': case 'trickBoost': f.burst(10, k.x, k.y + 0.6, k.z, { color: e.tier ? TIER_COLOR[e.tier] : '#ffb52e', size: 0.7, life: 0.4, spread: 5 }); break;
      case 'spin': m.spin = 1; if (e.by && e.by !== k) { const b = this.karts[e.by.id]; b.act = 'cheer'; b.actT = 0; } shake(0.5); f.burst(18, k.x, k.y + 1, k.z, { color: ['#ffffff', '#ffd21f'], size: 0.5, life: 0.6, spread: 7, g: 8, vy: 4 }); break;
      case 'burst': f.burst(24, k.x, k.y + 1, k.z, { color: { snow: '#ffffff', stone: ['#b9c2cd', '#ffffff'], missile: ['#ff7a2e', '#ffd21f', '#ffffff', '#555a66'] }[e.kind] ?? ['#fffaf0', '#f0e0c0', '#e8432e'], size: e.kind === 'missile' ? 0.95 : 0.55, life: 0.8, spread: 7, g: 9, vy: 4 }); break;
      case 'pop': f.burst(18, k.x, k.y + 1, k.z, { color: '#a8f0ff', size: 0.5, life: 0.5, spread: 6 }); break;
      case 'wall': shake(0.3 * e.f + 0.1); f.burst(8, k.x, k.y + 0.5, k.z, { color: '#ffe08a', size: 0.25, life: 0.35, spread: 6 }); break;
      case 'bump': shake(0.15); m.squash = 0.1; break;
      case 'box': f.burst(20, e.x, e.y + 1.2, e.z, { color: ['#29c7b8', '#ffd21f', '#fff3d6', '#e8432e'], size: 0.45, life: 0.7, spread: 7, g: 10, vy: 3 }); break;
      case 'ring': shake(0.1); f.burst(26, k.x, k.y + 1, k.z, { color: ['#ffd21f', '#fff6d0', '#ff9d1f'], glow: 1.8, size: 0.45, life: 0.6, spread: 8 }); break;
      case 'fold': { const w = e.form === 'boat' || e.was === 'boat'; m.squash = 0.2; for (const q of this.cams) if (q.id === k.id) q.pull = 1; f.burst(w ? 30 : 18, k.x, k.y + 0.5, k.z, { color: w ? ['#ffffff', '#bfe9f7', '#7fd0ea'] : ['#ffffff', '#ffe28a', k.kart.color], size: 0.42, life: 0.6, spread: w ? 6 : 5, vy: w ? 5 : 2, g: 9 }); break; }
      case 'bounce': m.squash = 0.3; shake(0.12); this.world.features.onEvent(e); f.burst(22, k.x, k.y + 0.3, k.z, { color: ['#5fe07a', '#ff9a3c', '#b06cf0', '#ffffff'], size: 0.4, life: 0.7, spread: 6, vy: 5, g: 11 }); break;
      case 'warp': { m.prev = this.pose(k); for (const q of c) { q.a = k.a; q.y = k.y; q.flash = 1; q.dist = 11; } for (const p of [e.from, k]) f.burst(34, p.x, p.y + 1.2, p.z, { color: ['#d08cff', '#8affc0', '#ffffff'], glow: 2, size: 0.5, life: 0.8, spread: 7 }); break; }
      case 'coin': f.burst(5, k.x, k.y + 1.2, k.z, { color: '#ffd21f', size: 0.35, life: 0.4, spread: 3, vy: 3 }); break;
      case 'finish': for (let i = 0; i < (c.length ? 90 : 0); i++) f.puff(k.x, k.y + 5, k.z, { color: ['#e8432e', '#f5b81f', '#29c7b8', '#f06ba8', '#ffffff'][i % 5], size: 0.4, life: 2.4, spread: 9, g: 6, vy: 6, drag: 0.8 }); break;
    }
  }
  dust() { return this.world.dustC ?? this.world.th.dust; }

  poseKart(k, m, al, dt) {
    const p = m.prev, x = lerp(p.x, k.x, al), y = lerp(p.y, k.y, al), z = lerp(p.z, k.z, al), a = p.a + wrapAngle(k.a - p.a) * al, lean = lerp(p.lean, k.lean, al), T = k.path, g = m.root; m.pos = m.pos ?? new V(); m.pos.set(x, y, z); m.a = a;
    const TT = this.race.track, tm = this.race.time, da = a - k.loc.a, up = (TT.surface(T, k.loc.s + 1.6, k.loc.lat, tm) - TT.surface(T, k.loc.s - 1.6, k.loc.lat, tm)) / 3.2, fly = k.form === 'plane', wet = k.form === 'boat', bank = T.sample(T.bank, k.loc.s); let tp, tr; if (fly) { tp = clamp(-k.valt * 0.06, -0.4, 0.4) - Math.atan(up) * 0.5; tr = k.st * 0.5; } else if (k.air) { tp = clamp(-k.vy * 0.035, -0.35, 0.35); tr = 0; } else { tp = -Math.atan(up * Math.cos(da) - bank * -Math.sin(da)); tr = Math.atan(bank * Math.cos(da)); }
    m.pitch += (tp - m.pitch) * Math.min(1, 14 * dt); m.roll += (tr - m.roll) * Math.min(1, 14 * dt); g.rotation.order = 'YXZ'; g.position.copy(m.pos); g.rotation.set(m.pitch, a - lean, m.roll);
    if (m.hop > 0) { m.hop -= dt; g.position.y += Math.sin(clamp(1 - m.hop / 0.24, 0, 1) * Math.PI) * 0.55; }
    if (k.spin > 0 && !k.q && !k.held) { m.spinA = (m.spinA ?? 0) + dt * 11; g.rotation.y += m.spinA; } else m.spinA = 0;
    m.body.rotation.set(0, 0, 0); if (m.flip > 0) { m.flip -= dt; const u = 1 - clamp(m.flip / 0.55, 0, 1), an = u * Math.PI * 2; if (m.flipKind) m.body.rotation.y = an; else m.body.rotation.x = -an; }
    m.squash = Math.max(0, m.squash - dt * 1.4); const s = m.squash * Math.cos(m.squash * 30), bob = Math.sin(this.time * 38 + k.id) * 0.012; m.body.scale.set(1 + s * 0.5, 1 - s + bob, 1 + s * 0.5); m.body.rotation.z += k.in.steer * 0.05 * (k.drift ? 0.4 : 1);
    const sm = k.comet > 0 ? 1.25 : k.slow > 0 && this.race.time > 2 ? 0.72 : 1; g.scale.setScalar(lerp(g.scale.x, sm, Math.min(1, 10 * dt)));
    m.wr = (m.wr ?? 0) + (k.v * dt) / m.r; const st = -k.in.steer * 0.42 + lean * 0.8; for (const w of m.front) w.rotation.set(m.wr, st, 0); m.rear.rotation.x = m.wr;
    if (m.fold) { const form = k.form, u = 1 - k.foldT / 0.45, lo = form === 'kart' ? m.sit : form === 'boat' ? 0.5 : 0.52; m.fold.pose(form, u, this.time, clamp(k.v / 30, 0, 1)); for (const q of m.kartOnly) q.visible = form === 'kart'; m.seat = (m.seat ?? m.sit) + (lo - (m.seat ?? m.sit)) * Math.min(1, 12 * dt); m.driver.position.y = m.seat; if (k.foldT > 0) { m.body.rotation.y += form === 'plane' ? 0 : (1 - u) ** 2 * 6.283; g.position.y += Math.sin(u * Math.PI) * 0.5; } if (wet) { m.body.rotation.x += Math.sin(this.time * 3.1 + k.id) * 0.05; m.fold.root.rotation.copy(m.body.rotation); } else m.fold.root.rotation.set(0, 0, 0); }
    if (m.act) { m.actT += dt / (m.act === 'throw' ? 0.38 : 1.1); if (m.actT >= 1) m.act = null; }
    let look = 0; if (!k.drift && k.v > 8) for (const o of this.race.karts) { const g = o.prog - k.prog, l = o.loc.lat - k.loc.lat; if (o !== k && o.path === k.path && Math.abs(g) < 2.6 && Math.abs(l) < 4.5) look = l > 0 ? -1.1 : 1.1; } // glance at whoever is alongside
    if (!m.isFar) pose(m.rig, { steer: k.in.steer, speed: k.v / this.race.cls.speed, drift: k.drift, boost: k.boost > 0 || k.comet > 0, air: (k.air && k.airT > 0.12) || (fly && k.valt > 4), hit: k.spin > 0, act: m.act, u: m.actT, back: m.actBack, look, lookBack: k.lookBack, idle: this.race.state === 'count', done: k.done ? (k.rank <= 3 ? 'win' : k.rank >= 6 ? 'lose' : 'ok') : null }, dt, this.time + k.id * 1.7);
    m.stars.visible = k.spin > 0; if (k.spin > 0) m.stars.rotation.y -= dt * 7;
    const b = k.boost > 0 || k.comet > 0; m.flames.visible = b; if (b) { m.flames.scale.set(1, 1, 0.8 + Math.random() * 0.7); m.flames.userData.mat.color.set(k.comet > 0 ? ['#ff4fc3', '#ffd21f', '#3fd0ff'][Math.floor(this.time * 12) % 3] : '#ffb52e').multiplyScalar(2.4); }
    m.bub.visible = k.bubble > 0 && (k.bubble > 2 || Math.sin(this.time * 18) > 0); m.root.visible = !(k.safe > 0 && !k.held && !k.q && k.spin <= 0 && k.comet <= 0 && Math.sin(this.time * 34) < -0.3);
    const h = TT.surface(T, k.loc.s, k.loc.lat, tm); m.blob.position.set(x, h + 0.09, z); m.blob.rotation.set(m.pitch * 0.9, a, m.roll); m.blob.scale.setScalar(clamp(1.1 - (y - h) * 0.12, 0.3, 1.1)); if (this.race.live) this.wildPose(k, m, g, a, lean, dt);
    // trails
    if (!k.air && !fly && !wet && (k.drift || k.slick > 0 || (k.spin > 0 && k.v > 4) || (k.in.brake > 0.5 && k.v > 14))) { const w = 0.86, c0 = Math.cos(a - lean), s0 = Math.sin(a - lean), hh = (lat) => T.height(k.loc.s, k.loc.lat + lat) + 0.05; for (const s of [-1, 1]) this.skids.mark(k.id * 2 + (s > 0 ? 1 : 0), x - s0 * 0.86 - c0 * s * w, hh(s * w * Math.cos(da)), z - c0 * 0.86 + s0 * s * w, a - lean, this.time); }
    const f = this.fx, sn = Math.sin(a - lean), cs = Math.cos(a - lean), back = (side, d = 1.05) => [x - sn * d - cs * side, y + 0.15, z - cs * d + sn * side];
    if (k.drift && !k.air) for (const s2 of [-0.8, 0.8]) { const q = back(s2); if (k.tier || Math.random() < 0.4) f.puff(...q, { color: TIER_COLOR[k.tier], glow: k.tier ? 3 : 1, size: 0.16 + k.tier * 0.07, life: 0.28, spread: 3.2, vy: 2.4, g: 8 }); if (Math.random() < 0.35) f.puff(...q, { color: this.dust(), size: 0.6, life: 0.4, vy: 0.8, spread: 0.6, grow: 1.4, a: 0.4 }); }
    if (wet && !k.air && k.v > 6) { for (const s2 of [-1, 1]) if (Math.random() < 0.75) f.puff(x - sn * 0.6 - cs * s2 * 1.15, h + 0.15, z - cs * 0.6 + sn * s2 * 1.15, { color: Math.random() < 0.6 ? '#ffffff' : '#c6ecf8', size: 0.3 + (k.drift ? 0.2 : 0), life: 0.55, vx: -cs * s2 * 3.2, vz: sn * s2 * 3.2, vy: 1.6 + (k.drift ? 2 : 0), spread: 0.7, g: 7, grow: 0.8, a: 0.85 }); if (Math.random() < 0.5) f.puff(...back((Math.random() - 0.5) * 0.7, 2.6), { color: '#ffffff', size: 0.45, life: 0.9, vy: 0.2, spread: 0.4, grow: 1.6, a: 0.45 }); }
    if (fly && k.v > 8 && Math.random() < 0.7) for (const s2 of [-2.7, 2.7]) f.puff(x - sn * 2 - cs * s2, y + 0.9, z - cs * 2 + sn * s2, { color: '#ffffff', size: 0.18, life: 0.5, a: 0.5 });
    if (k.off && k.form === 'kart' && k.v > 6 && Math.random() < 0.6) f.puff(...back((Math.random() - 0.5) * 1.6), { color: this.dust(), size: 0.7, life: 0.5, vy: 2.2, spread: 1.4, g: 4, grow: 1, a: 0.7 });
    if (b) f.puff(...back((Math.random() - 0.5) * 0.8, 1.8), { color: k.comet > 0 ? ['#ff4fc3', '#ffd21f', '#3fd0ff', '#7fe04a'][(Math.random() * 4) | 0] : k.trailC ? k.trailC[(Math.random() * k.trailC.length) | 0] : Math.random() < 0.5 ? '#ffcf4a' : '#ff7a2e', glow: 2, size: k.comet > 0 ? 0.9 : 0.45, life: 0.35, spread: 1.2, vy: 0.6 });
    if (k.slow > 0 && this.race.time < 2 && Math.random() < 0.3) f.puff(...back(0, 1.4), { color: '#555a66', size: 0.8, life: 0.8, vy: 1.6, spread: 0.6, grow: 1.5, a: 0.6 });
  }
  syncPools(dt) {
    const use = {}, fx = this.fx; for (const q of this.race.shots) { if (!SHOT[q.kind]) continue; const l = this.pool[q.kind], i = (use[q.kind] = (use[q.kind] ?? 0) + 1) - 1; if (!l[i]) { l[i] = SHOT[q.kind](); this.scene.add(l[i]); } const o = l[i], t = this.time, h = q.kind === 'hen'; o.visible = true; o.position.set(q.x, q.y + (q.up ?? 0) + (h ? 0.5 + Math.sin(t * 20) * 0.15 : 0.1), q.z); o.rotation.set(0, (q.a ?? 0) + (q.v < 0 ? Math.PI : 0), h ? Math.sin(t * 24) * 0.12 : q.kind === 'missile' ? t * 5 : 0); const y = o.position.y;
      if (h) fx.puff(q.x, y + 0.8, q.z, { color: Math.random() < 0.6 ? '#ff9d1f' : '#ffffff', size: 0.45, life: 0.4, spread: 1 }); else if (q.kind === 'missile') { fx.puff(q.x - Math.sin(q.a) * 0.9, y + 0.9, q.z - Math.cos(q.a) * 0.9, { color: Math.random() < 0.5 ? '#ffb52e' : '#ff5f2e', glow: 2, size: 0.55, life: 0.25, spread: 0.8 }); if (Math.random() < 0.6) fx.puff(q.x - Math.sin(q.a) * 1.4, y + 0.9, q.z - Math.cos(q.a) * 1.4, { color: '#e8edf2', size: 0.6, life: 0.7, spread: 0.6, grow: 1.4, a: 0.5 }); } else fx.puff(q.x, y + 0.5, q.z, { color: '#ffffff', size: q.kind === 'stone' ? 0.25 : 0.4, life: 0.35, spread: 1 }); }
    for (const [i, m] of this.karts.entries()) { const on = this.race.karts[i].trail; if (on && !m.shield) { m.shield = banana(); m.shield.position.set(0, 0.1, -2.1); m.root.add(m.shield); } if (m.shield) m.shield.visible = on; }
    for (const k in this.pool) for (let i = use[k] ?? 0; i < this.pool[k].length; i++) this.pool[k][i].visible = false;
    this.race.drops.forEach((g, i) => { const o = (this.dropPool[i] ??= this.scene.add(banana()).children.at(-1)); o.visible = true; o.rotation.set(0, g.id, 0); if (g.fly > 0) { const u = 1 - g.fly / 0.55; o.position.set(lerp(g.sx, g.x, u), lerp(g.sy, g.y, u) + Math.sin(u * Math.PI) * 3.2, lerp(g.sz, g.z, u)); o.rotation.set(u * 9, g.id, 0); } else o.position.set(g.x, g.y + 0.03, g.z); }); for (let i = this.race.drops.length; i < this.dropPool.length; i++) this.dropPool[i].visible = false;
  }
  aim(c, rect, dt) {
    const race = this.race, k = race.karts[c.id], m = this.karts[c.id], cam = c.cam, asp = rect[2] / rect[3]; let pos, look, fov = 62;
    if (this.attract) { // slow fly-by behind the menus
      this.tour += dt * 11; const T = race.track, s = this.tour, p = T.point(s, Math.sin(s * 0.012) * 6), q = T.point(s + 26, 0); pos = new V(p.x, p.y + 5.2 + Math.sin(s * 0.02) * 1.4, p.z); look = new V(q.x, q.y + 1.8, q.z); c.sm = c.sm ?? look.clone(); c.sm.lerp(look, Math.min(1, 2 * dt)); look = c.sm; fov = 58;
    } else if (k.done) { c.orb = (c.orb ?? 0) + dt * 0.5; const an = m.a + Math.PI - 0.4 + Math.sin(c.orb) * 0.9; pos = new V(m.pos.x - Math.sin(an) * 7.8, m.pos.y + 2.9, m.pos.z - Math.cos(an) * 7.8); look = m.pos.clone().add(new V(0, 1.2, 0)); c.last = (c.last ?? pos.clone()).lerp(pos, Math.min(1, 3 * dt)); pos = c.last; fov = 52; }
    else {
      const back = k.lookBack; c.sw = lerp(c.sw ?? 0, k.drift ? k.drift * 0.24 * (k.deep ?? 1) : k.st * 0.05, 1 - Math.exp(-5 * dt)); let want = m.a - c.sw; const hd = k.held, up = hd && hd.t < 1.5; if (up) { const p = k.path.point(hd.s, 0); want = Math.atan2(-Math.cos(p.a) * hd.side, Math.sin(p.a) * hd.side) + 0.45; } c.grab = lerp(c.grab ?? 0, hd ? (up ? 1 : 0.5) : 0, 1 - Math.exp(-5 * dt)); c.a += wrapAngle(want - c.a) * (1 - Math.exp(-(hd ? 9 : 7.5) * dt)); if (c.y === null) c.y = m.pos.y; c.y += (m.pos.y - c.y) * (1 - Math.exp(-(k.air ? 5 : 13) * dt));
      const an = c.a + (back ? Math.PI : 0), b = (k.boost > 0 || k.comet > 0) && !k.spin; c.pull = Math.max(0, (c.pull ?? 0) - dt * 1.1); const fly = k.form === 'plane'; let D = 6.6 + (fly ? 2.6 : k.form === 'boat' ? 0.9 : 0) + c.pull * 1.2 + (asp < 1 ? 1.4 : 0), h = 3.0 + (fly ? 0.5 : 0) + (asp < 1 ? 0.7 : 0); fov = b ? 80 : 62 + clamp(k.v / race.cls.speed, 0, 1) * 5; c.dist = lerp(c.dist ?? D, D + (b ? 1.3 : 0), Math.min(1, 6 * dt)); let aa = an, dd = c.dist + c.grab * 7, hh = h + c.grab * 1.2;
      if (race.state === 'count') { const u = clamp((-race.clock - 0.7) / 2.9, 0, 1), e = u * u * (3 - 2 * u); aa += e * 2.6; dd += e * 5; hh += e * 3.5; }
      pos = new V(m.pos.x - Math.sin(aa) * dd, c.y + hh, m.pos.z - Math.cos(aa) * dd); const T = k.path, gh = T.height(k.loc.s - dd * (back ? -1 : 1), clamp(k.loc.lat, -T.limit, T.limit)); pos.y = Math.max(pos.y, (k.out || k.held ? race.live.floor(k, pos.x, pos.z) : gh) + 1.4); look = new V(m.pos.x + Math.sin(an) * 5, c.y + 1.35, m.pos.z + Math.cos(an) * 5); if (race.state === 'count') { const u = clamp((-race.clock - 0.7) / 2.9, 0, 1); look.lerp(m.pos.clone().add(new V(0, 1, 0)), u); }
    }
    c.shake = Math.max(0, c.shake - dt * 1.4); const s = c.shake * c.shake * 1.6; pos.x += (Math.random() - 0.5) * s; pos.y += (Math.random() - 0.5) * s; c.fov += (fov - c.fov) * Math.min(1, 6 * dt);
    cam.position.copy(pos); cam.lookAt(look); c.bank = lerp(c.bank ?? 0, !this.attract && k.form === 'plane' && !k.done ? -k.st * 0.13 : 0, Math.min(1, 5 * dt)); if (Math.abs(c.bank) > 1e-3) cam.rotateZ(c.bank); const hf = Math.tan((c.fov * Math.PI) / 360) * (asp >= 1.5 ? 1 : asp >= 1 ? 1.06 : 1.28); cam.fov = (Math.atan(hf) * 360) / Math.PI; cam.aspect = asp; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  render(al, dt) {
    if (!this.race || this.lost) return; this.time += dt; const race = this.race, r = this.r; race.karts.forEach((k, i) => this.poseKart(k, this.karts[i], al, dt)); if (!this.paused) { this.syncPools(dt); this.gear.update(race, this.karts, this.time, dt, this.fx); this.world.update(race.time, dt, this.fx); this.ambient(); this.party(dt); this.fx.update(dt); this.skids.update(this.time); }
    const n = this.attract ? 1 : this.cams.length, rs = this.rects(n), pr = this.pr; r.info.reset(); this.post.size(this.W * pr, this.H * pr); r.setRenderTarget(this.post.main); r.setScissorTest(false); r.setClearColor('#0d3b45'); r.clear(); r.setScissorTest(true); const sh = n <= 2 || (this.scale > 0.9 && this.quality !== 'fast'); this.world.sun.castShadow = sh; if (this.few !== n > 2) { this.few = n > 2; for (const q of [...(this.world.tuftM ?? []), ...(this.lamps ?? [])]) q.visible = !this.few; } // three or four pictures at once: leave out the small stuff this.blobMat.opacity = sh ? 0.18 : 0.34;
    for (let i = 0; i < n; i++) { const c = this.cams[i], [x, y, w, h] = rs[i]; this.aim(c, rs[i], dt); const fwd = (this._fw ??= new V()); c.cam.getWorldDirection(fwd); fwd.y = 0; fwd.normalize(); if (sh) { this.world.aimSun(this.attract ? c.cam.position : this.karts[c.id].pos, fwd); r.shadowMap.needsUpdate = true; } this.fx.mat.uniforms.h.value = h * this.pr; // karts beyond this camera's detail range switch to the one-piece version
      const lim = n > 2 ? 8.5 : n > 1 ? 13 : this.lite ? 15 : 24; for (const m of this.karts) { 
        const own = m === this.karts[c.id] && !this.attract, dx = m.pos.x - c.cam.position.x, dy = m.pos.y + 0.8 - c.cam.position.y, dz = m.pos.z - c.cam.position.z, dist = Math.hypot(dx, dy, dz); let mode = dist * (c.cam.fov / 62) > lim ? 1 : 0;
        if (!own && !this.attract && dist < 9) { const t = this.karts[c.id].pos, ax = t.x - c.cam.position.x, ay = t.y + 0.8 - c.cam.position.y, az = t.z - c.cam.position.z, L = Math.hypot(ax, ay, az), f = (dx * ax + dy * ay + dz * az) / L, off = Math.sqrt(Math.max(0, dist * dist - f * f)); if (dist < 4.8 || (f > 0 && f < L - 1.4 && off < 2.3)) mode = 2; } // someone is blocking the view: show them as a ghost
        if (m.mode !== mode) { m.mode = mode; m.isFar = mode === 1; m.far.visible = mode > 0; m.far.material = mode === 2 ? GHOST : MODEL; m.far.castShadow = mode !== 2; for (const o of m.near) o.visible = mode === 0; } }
      { const t = this.post.main; const fx = this.post.w / this.W, fy = this.post.h / this.H, x0 = Math.round(x * fx), y0 = Math.round((this.H - y - h) * fy); t.viewport.set(x0, y0, Math.round((x + w) * fx) - x0, Math.round((this.H - y) * fy) - y0); /* whole pixels, so no gap at the edges */ t.scissor.copy(t.viewport); t.scissorTest = true; r.setRenderTarget(t); }
      r.render(this.scene, c.cam); }
    { this.post.main.scissorTest = false; this.post.main.viewport.set(0, 0, this.post.w, this.post.h); { const c = this.cams[0], k = race.karts[c.id], one = n === 1, sun = (this._sn ??= new V()); let sx = 0.5, sy = 0.5, sh2 = 0; if (one && this.world.skyMat && !this.over) { sun.copy(this.world.skyMat.uniforms.sd.value).multiplyScalar(400).add(c.cam.position).project(c.cam); if (sun.z < 1 && Math.abs(sun.x) < 1.5 && Math.abs(sun.y) < 1.6) { sx = sun.x * 0.5 + 0.5; sy = sun.y * 0.5 + 0.5; sh2 = 0.5 * clamp(1.6 - Math.max(Math.abs(sun.x), Math.abs(sun.y)), 0, 1); } } const want = one && !this.attract && k && (k.boost > 0 || k.comet > 0) && !k.done ? 1 : 0; this.rush = lerp(this.rush ?? 0, want, 0.12); c.flash = Math.max(0, (c.flash ?? 0) - dt * 2.6); this.post.set(sx, sy, sh2, this.lite ? 0 : this.rush, one ? c.flash : 0); }
      this.post.finish(n === 1 ? 1 : n === 2 && this.W / this.H <= 1.2 ? 1 : 2, n > 2 || (n === 2 && this.W / this.H <= 1.2) ? 2 : 1, this.glow(), this.over); } r.setScissorTest(false); r.setRenderTarget(null);
  }
  /** Fireworks over the start line once somebody has won. */
  party(dt) { if (this.attract || !this.race.finishers.length || this.race.time > this.race.finishers[0].finish + 14) return; this.boomT = (this.boomT ?? 0) - dt; if (this.boomT > 0) return; this.boomT = 0.35 + Math.random() * 0.5; const p = this.race.track.point((Math.random() - 0.3) * 90, (Math.random() - 0.5) * 90), y = p.y + 22 + Math.random() * 16, cs = ['#ff5f6e', '#ffd21f', '#3fd0ff', '#ff6fd0', '#8be04e'], c = cs[(Math.random() * 5) | 0]; for (let i = 0; i < 46; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - u * u) * 15; this.fx.puff(p.x, y, p.z, { color: Math.random() < 0.25 ? '#ffffff' : c, glow: 2.6, size: 0.85, life: 1.3, vx: Math.cos(a) * q, vy: u * 15, vz: Math.sin(a) * q, g: 7, drag: 1.5 }); } }
  ambient() { const sp = this.world.th.speck; if (!sp) return; for (const c of this.cams.slice(0, this.attract ? 1 : 4)) for (let i = 0; i < (this.race.track.def.theme === 'snow' ? 3 : this.world.th.molten ? 2 : 1); i++) { const p = c.cam.position, d = (this._am ??= new V()); c.cam.getWorldDirection(d); const snow = this.race.track.def.theme === 'snow'; this.fx.puff(p.x + d.x * 18 + (Math.random() - 0.5) * 34, p.y + (snow ? 7 : 1) + Math.random() * 6, p.z + d.z * 18 + (Math.random() - 0.5) * 34, { color: sp, size: snow ? 0.13 : 0.16, life: snow ? 2 : 2.6, vy: snow ? -3.5 : 0.5, spread: 0.8, a: 0.85 }); } }
}

/** Little turntable used on the garage screen: one kart + driver per player, drawn over the menu. */
export class Garage {
  constructor(view) { this.v = view; view.garage = this; this.slots = []; this.scene = new THREE.Scene(); this.scene.environment = view.env; this.scene.environmentIntensity = 0.7; const s = new THREE.DirectionalLight('#fff3d6', 2.6); s.position.set(3, 6, 5); this.scene.add(s, new THREE.HemisphereLight('#e8fbff', '#c98a5a', 1.4)); const k = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.3, 0.3, 40), new THREE.MeshStandardMaterial({ color: '#f5b81f', roughness: 0.5 })); k.position.y = -0.15; this.base = k; this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60); this.cam.position.set(0, 2.5, 6.9); this.cam.lookAt(0, 1.2, 0); this.scene.add(k); this.t = 0; }
  /** On their feet for the character select, or at the wheel for the workshop. */
  set(i, kart, drv, parts = {}, stand = false) { if (stand && !this.ready) { stand = false; this.want = true; loadStanding().then(() => { this.ready = true; this.onReady?.(); }).catch(() => {}); } const key = stand ? 'stand' + drv.id : kart.id + drv.id + Object.values(parts).join(); if (this.slots[i]?.key === key) return; if (this.slots[i]) { const o = this.slots[i].m.root; this.scene.remove(o); o.traverse((q) => q.geometry?.dispose()); } /* hand the old model's memory back */ const m = stand ? standing(drv) : kartModel(kart, drv, parts); m.root.visible = false; this.scene.add(m.root); this.slots[i] = { key, m, stand, pop: 1, turn: this.slots[i]?.turn ?? 0 }; }
  draw(rects, dt) { this.t += dt; const r = this.v.r, t = this.v.post.main, fx = this.v.post.w / this.v.W, fy = this.v.post.h / this.v.H; r.shadowMap.needsUpdate = false; r.setScissorTest(true); rects.forEach((b, i) => { const s = this.slots[i]; if (!b || !s) return; this.slots.forEach((q) => q && (q.m.root.visible = false)); s.m.root.visible = true; s.pop = Math.max(0, s.pop - dt * 3); s.m.root.position.y = Math.sin(s.pop * Math.PI) * (s.stand ? 0.22 : 0.5) - (s.stand ? 0.42 : 0); this.base.position.y = s.stand ? -0.57 : -0.15; this.base.scale.set(s.stand ? 0.62 : 1, 1, s.stand ? 0.62 : 1); if (s.stand) { s.m.root.rotation.y = Math.sin(this.t * 0.4 + i) * 0.22; s.m.act(dt); } else { s.m.root.rotation.y = Math.sin(this.t * 0.5 + i) * 0.95 + 0.15; s.m.flames.visible = s.m.bub.visible = false; pose(s.m.rig, { idle: true }, dt, this.t + i * 2.3); } this.cam.aspect = b.w / b.h; this.cam.fov = this.cam.aspect < 1.2 ? 30 * Math.min(1.7, 1.2 / this.cam.aspect) : 30; this.cam.updateProjectionMatrix(); t.viewport.set(Math.round(b.x * fx), Math.round((this.v.H - b.y - b.h) * fy), Math.round(b.w * fx), Math.round(b.h * fy)); t.scissor.copy(t.viewport); t.scissorTest = true; r.setRenderTarget(t); r.clearDepth(); r.render(this.scene, this.cam); }); t.scissorTest = false; t.viewport.set(0, 0, this.v.post.w, this.v.post.h); }
}
export { KARTS, DRIVERS };
View.prototype.addGhost = function (kart, drv, parts) { const m = kartModel(kart, drv, parts), mat = new THREE.MeshStandardMaterial({ color: '#d8f6ff', transparent: true, opacity: 0.3, depthWrite: false, emissive: '#5fd0ff', emissiveIntensity: 0.35 }); m.root.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = false; } }); m.flames.visible = m.bub.visible = false; this.scene.add(m.root); this.ghost = m.root; };
View.prototype.moveGhost = function (p, f) { const g = this.ghost; if (!g) return; const i = Math.min(p.length - 2, Math.floor(f)), a = p[i], b = p[i + 1]; if (!b) return; const u = Math.min(1, f - i); g.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)); g.rotation.y = a[3] + wrapAngle(b[3] - a[3]) * u; g.visible = f < p.length; };
