// What happens round the edges of a race: the tape that remembers it, the photo at the line, the highlights, the podium, and the look of a knockout.
import * as THREE from 'three';
import { mesh } from './models3d.js';
import { kartModel } from '../../src/view/models.js';
import { pose } from '../../src/view/characters.js';
import { standing, DANCES } from '../../src/view/moves.js';
import { SIZE } from '../../src/sim/race.js';
import { clamp, lerp, wrapAngle } from '../../src/sim/track.js';
const sin = Math.sin, cos = Math.cos, soft = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, rnd = Math.random, pick = (l) => l[(rnd() * l.length) | 0];

/* ---------- the tape: where everybody was, twenty times a second */
const W = 21, EVERY = 3, FORMS = ['kart', 'boat', 'plane', 'shot', 'none'], B = { air: 1, spin: 2, dl: 4, dr: 8, boost: 64, comet: 128, trail: 2048, q: 4096, held: 8192, done: 32768, bubble: 65536, sky: 131072, slow: 262144, gone: 524288 };
const SEEN = new Set(['spin', 'trick', 'hop', 'mini', 'box', 'land', 'burst', 'bounce', 'drift', 'bump', 'wall', 'pop', 'dodge', 'block', 'finish', 'launch', 'pied', 'ring']), LIVE = new Set(['smash', 'bang', 'splash', 'back', 'star']);
export class Tape {
  constructor(r) { this.r = r; this.paths = [r.track, ...r.track.branches]; this.n = 0; this.step = 0; this.rows = []; this.t = []; this.shots = []; this.ev = []; this.best = {}; this.ranks = []; this.size = r.karts.length * W; this.per = 600; }
  /** Called after every step of the race. */
  record() {
    if (this.step++ % EVERY || this.n > 12000) return; const r = this.r, c = Math.floor(this.n / this.per); if (!this.rows[c]) this.rows[c] = new Float32Array(this.per * this.size); const a = this.rows[c]; let o = (this.n % this.per) * this.size;
    for (const k of r.karts) {
      a[o] = k.x; a[o + 1] = k.y; a[o + 2] = k.z; a[o + 3] = k.a; a[o + 4] = k.lean; a[o + 5] = k.v; a[o + 6] = k.in.steer; a[o + 8] = k.loc.s; a[o + 9] = k.loc.lat; a[o + 10] = Math.max(0, this.paths.indexOf(k.path)); a[o + 11] = k.vy; a[o + 12] = k.st; a[o + 13] = k.wob; a[o + 14] = k.valt; a[o + 15] = k.rank;
      a[o + 7] = (k.air ? B.air : 0) + (k.spin > 0 ? B.spin : 0) + (k.drift > 0 ? B.dl : k.drift < 0 ? B.dr : 0) + (k.tier << 4) + (k.boost > 0 ? B.boost : 0) + (k.comet > 0 ? B.comet : 0) + (Math.max(0, FORMS.indexOf(k.form)) << 8) + (k.trail ? B.trail : 0) + (k.q ? B.q : 0) + (k.held ? B.held : 0) + (k.done ? B.done : 0) + (k.bubble > 0 ? B.bubble : 0) + (k.sky ? B.sky : 0) + (k.slow > 0 ? B.slow : 0) + (k.sky?.gone ? B.gone : 0); if (k.q) { a[o + 16] = k.q[0]; a[o + 17] = k.q[1]; a[o + 18] = k.q[2]; a[o + 19] = k.q[3]; } o += W;
    }
    this.t.push(r.time); this.shots.push(r.shots.length ? r.shots.slice(0, 10).map((q) => ({ id: q.id, kind: q.kind, x: q.x, y: q.y, z: q.z, a: q.a, v: q.v, up: q.up, by: q.by, life: 1, age: 1, path: q.path, s: q.s, lat: q.lat })) : null); this.n++; this.watch();
  }
  row(i, id) { const c = Math.floor(i / this.per); return [this.rows[c], (i % this.per) * this.size + id * W]; }
  get(i, id, f) { const [a, o] = this.row(i, id); return a[o + f]; }
  /** The two pictures either side of a moment, and how far between them it is. */
  find(t) { let lo = 0, hi = this.n - 1; if (hi < 1) return [0, 0, 0]; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (this.t[m] <= t) lo = m; else hi = m; } return [lo, hi, clamp((t - this.t[lo]) / Math.max(1e-4, this.t[hi] - this.t[lo]), 0, 1)]; }
  where(t, id) { const [i, j, u] = this.find(t), [a, o] = this.row(i, id), [b, p] = this.row(j, id), m = (f) => lerp(a[o + f], b[p + f], u); return { x: m(0), y: m(1), z: m(2), a: a[o + 3] + wrapAngle(b[p + 3] - a[o + 3]) * u, lean: m(4), v: m(5), steer: m(6), s: a[o + 8], lat: m(9), path: this.paths[a[o + 10]], flags: a[o + 7] }; }
  /** Put the whole race back to how it was at a moment. */
  show(t) {
    const r = this.r, [i, j, u] = this.find(t); r.time = t; for (const k of r.karts) {
      const [a, o] = this.row(i, k.id), [b, p] = this.row(j, k.id), jump = Math.hypot(b[p] - a[o], b[p + 2] - a[o + 2]) > 9, w = jump ? 0 : u, m = (f) => lerp(a[o + f], b[p + f], w), F = a[o + 7] | 0; k.x = m(0); k.y = m(1); k.z = m(2); k.a = a[o + 3] + wrapAngle(b[p + 3] - a[o + 3]) * w; k.lean = m(4); k.v = m(5); k.in.steer = m(6); k.in.brake = 0; k.in.gas = 1; k.path = this.paths[a[o + 10]] ?? r.track; k.loc.s = a[o + 8]; k.loc.lat = m(9); k.loc.a = k.path.point(k.loc.s, 0).a; k.vy = a[o + 11]; k.st = m(12); k.wob = a[o + 13]; k.valt = a[o + 14]; k.rank = a[o + 15];
      k.air = !!(F & B.air); k.airT = k.air ? 1 : 0; k.spin = F & B.spin ? 0.5 : 0; k.drift = F & B.dl ? 1 : F & B.dr ? -1 : 0; k.tier = (F >> 4) & 3; k.boost = F & B.boost ? 0.5 : 0; k.comet = F & B.comet ? 0.5 : 0; k.form = FORMS[(F >> 8) & 7]; k.foldT = 0; k.trail = !!(F & B.trail); k.bubble = F & B.bubble ? 3 : 0; k.slow = F & B.slow ? 1 : 0; k.done = false; k.held = null; k.out = false; k.meter = 0; k.safe = 0; k.wind = 0; k.draft = 0; k.lookBack = false; k.sky = F & B.sky ? { gone: !!(F & B.gone) } : null; k.out2 = !!(F & B.sky);
      if (F & B.q) { k.fall = 1; k.q = [a[o + 16], a[o + 17], a[o + 18], a[o + 19]]; } else { k.fall = 0; k.q = null; }
    }
    r.shots = this.shots[i] ?? []; for (const h of r.track.hazards) r.track.steer(h, t, 0); for (const d of r.track.doors) d.lat = r.track.hazardLat(d, t);
  }
  /** Everything that made a noise or a spark between two moments. */
  between(a, b, f) { for (const q of this.ev) if (q.t > a && q.t <= b) f(q.e, q.live); }
  keep(kind, score, t, k, o = {}) { const l = (this.best[kind] ??= []), c = { kind, score, t, id: k.id, k, ...o }, i = l.findIndex((q) => Math.abs(q.t - t) < 2.5); if (i >= 0) { if (score > l[i].score) l[i] = c; } else l.push(c); l.sort((a, b) => b.score - a.score); if (l.length > 6) l.length = 6; }
  /** Each thing that happens, as it happens: is it one of the best so far? */
  note(e) {
    const r = this.r, k = e.k, t = r.time; if (r.state === 'count') return; if (SEEN.has(e.type) || LIVE.has(e.type)) this.ev.push({ t, e, live: LIVE.has(e.type) }); if (!k) return; const me = k.human >= 0, by = e.by && e.by !== k ? e.by : null;
    if (e.type === 'spin') { const lots = this.ev.filter((q) => q.e.type === 'spin' && t - q.t < 0.7).length; this.keep('crash', 2 + (k.fall > 0 ? 2 * Math.min(2, k.fall) : 0) + (me ? 1.6 : 0) + (by?.human >= 0 ? 1.4 : 0) + 1.3 * (lots - 1) + (k.rank === 1 ? 0.8 : 0) + rnd() * 0.3, t, k, { by, lots }); }
    else if (e.type === 'pied') this.keep('crash', 2.6 + (me ? 1.5 : 0), t, k, { by, pie: true }); else if (e.type === 'dodge' || e.type === 'block') this.keep('close', 4 + (me ? 2 : 0) + rnd() * 0.2, t, k, { why: e.type }); else if (e.type === 'fell') this.keep('crash', 3 + (me ? 1.6 : 0), t, k, { hole: true });
    if (e.type === 'finish') { const l = r.finishers, g = l.length > 1 && !r.ko ? k.finish - l.at(-2).finish : 99; if (l[0] === k) this.keep('finish', 1, t, k); if (g < 0.5) this.keep('close', 5 + (me || l.at(-2).human >= 0 ? 2.5 : 0) + (0.5 - g) * 3 - l.length * 0.1, k.finish - g, l.at(-2), { gap: g, o: k }); }
  }
  /** Overtaking and near misses are seen by comparing pictures. */
  watch() {
    const r = this.r, i = this.n - 1, back = 50; if (r.state !== 'race' || r.time < 6) return; const late = Math.max(0, r.order[0].prog / r.goal - 0.75) * 6;
    for (const k of r.karts) {
      const me = k.human >= 0; if (i % 5 === 0 && i > back && !k.done && !k.sky) { const was = this.get(i - back, k.id, 15), g = was - k.rank; if (g > 0 && k.v > 8 && k.rank < 8) this.keep('pass', g * 1.3 + (k.rank === 1 ? 2.2 : k.rank < 4 ? 0.8 : 0) + (me ? 2.2 : 0) + late, r.time - 0.55, k, { from: was, to: k.rank }); }
      if (!me || k.done || k.sky || k.air || k.spin > 0 || k.path !== r.track || k.v < r.cls.speed * 0.75) continue; for (const h of r.track.hazards) if (Math.abs(r.track.delta(h.s, k.loc.s)) < 0.9) { const d = Math.abs(h.lat - k.loc.lat) - (h.r ?? 1); if (d > 0.5 && d < 1.5) this.keep('close', 3 + (1.5 - d) + rnd() * 0.2, r.time, k, { why: 'near' }); }
    }
  }
  /** Up to four clips in the order they happened, never two of the same moment. */
  clips() {
    const l = [], ok = (c) => c && c.t > 2.2 && this.n > 60 && l.every((q) => Math.abs(q.t - c.t) > 2.6), hurt = (c) => this.ev.some((q) => q.e.type === 'spin' && q.e.k?.id === c.id && q.t > c.t && q.t < c.t + 0.9);
    for (const n of ['finish', 'crash', 'pass', 'close']) { const c = (this.best[n] ?? []).find((q) => ok(q) && !(((n === 'close' && q.why === 'near') || n === 'pass') && hurt(q))); if (c) l.push(c); } return l.sort((a, b) => (a.kind === 'finish') - (b.kind === 'finish') || a.t - b.t);
  }
}
const pl = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]}`;
/** What to call a clip: [what it is, who]. */
export const title = (c) => { const n = c.k.driver.name; return c.kind === 'crash' ? ['Biggest crash', c.pie ? `${n} gets a pie from ${c.by?.driver.name ?? 'above'}` : c.hole ? `${n} finds the hole` : c.lots > 2 ? `${n} and friends` : c.by ? `${c.by.driver.name} catches ${n}` : n] : c.kind === 'pass' ? ['Best overtake', `${n}, ${pl(c.from)} to ${pl(c.to)}`] : c.kind === 'close' ? ['Closest call', c.gap !== undefined ? `${n} beats ${c.o.driver.name} by ${Math.max(0.01, c.gap).toFixed(2)} s` : c.why === 'dodge' ? `${n} hops clear` : c.why === 'block' ? `${n} blocks it` : `${n} squeezes past`] : ['The winner', n]; };
const PRE = 1.8, POST = 1.4, SLOW = 0.45;
/** Plays the clips one after another. The camera stands by the road where it happens, or runs ahead looking back. */
export class Replay {
  constructor(tape, clips) { this.tape = tape; this.l = clips; this.i = 0; this.t = clips[0].t - PRE; this.age = 0; this.end = false; const r = tape.r; this.was = { time: r.time, shots: r.shots, k: r.karts.map((k) => ({ ...k, loc: { ...k.loc }, in: { ...k.in } })) }; r.drops = []; this.place(); }
  get clip() { return this.l[this.i]; }
  place() { const c = this.clip, p = this.tape.where(c.t, c.id), P = p.path, main = P === this.tape.r.track, T = this.tape.r.track, S = (d) => (main ? P.wrap(p.s + d) : clamp(p.s + d, 0, P.length - 1)), W = (z) => P.hw + (P.wd ? P.sample(P.wd, z) : 0), clear = (z, l) => !main || (!T.ramps.some((r) => { const g = T.delta(r.s, z); return g > -4 && g < (r.len ?? 14) + 4 && Math.abs((r.lat ?? 0) - l) < (r.hw ?? T.hw) + 1.5; }) && !T.hazards.some((h) => Math.abs(T.delta(h.s, z)) < 4 && Math.abs(h.lat - l) < 3) && !(T.stunts?.levers ?? []).some((h) => Math.abs(T.delta(h.s, z)) < 4) && T.sample(T.y, z) > p.y - 9); let s = S(8), side = p.lat > 0 ? -1 : 1, good = false; /* stand where there is nothing in the way */ for (const [d, e] of [[8, 1], [12, 1], [8, -1], [4, 1], [16, 1], [12, -1], [-6, 1], [-10, -1]]) if (clear(S(d), side * e * W(S(d)) * 0.92)) { s = S(d); side *= e; good = true; break; } const hw = W(s), q = P.point(s, side * hw * 0.92); this.spot = [q.x, Math.max(P.height(s, 0), p.y - 1) + 2.3, q.z]; this.how = !good || c.kind === 'pass' || c.kind === 'finish' || c.gap !== undefined ? 'ahead' : 'side'; this.eye = null; }
  /** Move on. Returns what the camera should do, or null when it is all over. */
  tick(dt, sound) {
    const c = this.clip, d = this.t - c.t, rate = d > -0.3 && d < 0.4 ? SLOW : 1, a = this.t; this.t += dt * rate; this.age += dt; if (this.t > c.t + POST || this.t > this.tape.t.at(-1)) { if (++this.i >= this.l.length) return null; this.t = this.clip.t - PRE; this.age = 0; this.place(); return this.tick(1e-3, sound); }
    this.tape.show(this.t); this.tape.between(a, this.t, sound); const k = this.tape.r.karts[this.clip.id], F = [sin(k.a), cos(k.a)], look = [k.x, k.y + 0.9, k.z]; let eye, fov;
    if (this.how === 'side') { eye = this.spot; const D = Math.hypot(eye[0] - k.x, eye[2] - k.z); fov = clamp((Math.atan(4.6 / Math.max(3, D)) * 360) / Math.PI, 26, 64); }
    else { const P = k.path, s = k.loc.s + 8, y = P.height(P === this.tape.r.track ? P.wrap(s) : clamp(s, 0, P.length - 1), clamp(k.loc.lat, -P.hw, P.hw)); eye = [k.x + F[0] * 8.6 - F[1] * 2.6, Math.max(k.y + 2.1, y + 1.5), k.z + F[1] * 8.6 + F[0] * 2.6]; look[0] -= F[0] * 2.5; look[2] -= F[1] * 2.5; fov = 50; }
    const u = this.eye ? 1 - Math.exp(-7 * dt) : 1; this.eye = this.eye && this.how !== 'side' ? this.eye.map((v, i) => v + (eye[i] - v) * u) : eye; this.look = this.look && this.age > 0.05 ? this.look.map((v, i) => v + (look[i] - v) * (1 - Math.exp(-11 * dt))) : look; return { eye: [...this.eye, ...this.look], fov, slow: rate < 1, first: this.age < 0.04 };
  }
  restore() { const r = this.tape.r; r.time = this.was.time; r.shots = this.was.shots; r.karts.forEach((k, i) => { const w = this.was.k[i]; Object.assign(k, w); for (const f of ['sky', 'out2', 'q']) if (!(f in w)) k[f] = undefined; }); }
}

/* ---------- the photo at the finish: copies of the karts, frozen, that only one part of the screen can see */
export const GAP = 0.35;
export class Photo {
  /** l: who is in it, first across the line first. at: when. s: where the line is. */
  constructor(tape, l, at, s) {
    this.l = l; const T = tape.r.track, all = tape.r.karts.map((k) => [k, tape.where(at, k.id)]).filter(([k, p]) => l.includes(k) || (Math.abs(T.delta(s, T.lapS(p.path, p.s))) < 5 && !(p.flags & B.sky))).sort((a, b) => l.includes(b[0]) - l.includes(a[0])).slice(0, Math.max(6, l.length)) /* whoever it is about first: with a crowd on the line the winner was once left out, and there was no photo */, first = all.find(([k]) => k === l[0])[1], side = first.lat > 0 ? -1 : 1;
    this.m = all.map(([k, p]) => { const m = kartModel(k.kart, k.driver, k.parts), g = m.root, up = Math.atan((p.path.height(p.s + 1.5, p.lat) - p.path.height(Math.max(0, p.s - 1.5), p.lat)) / 3); m.flames.visible = m.bub.visible = m.far.visible = m.stars.visible = false; m.driver.visible = true; g.rotation.order = 'YXZ'; g.position.set(p.x, p.y, p.z); g.rotation.set(p.flags & B.air ? 0 : -up, p.a - p.lean, 0); g.scale.setScalar(SIZE); for (const w of m.front) w.rotation.set(0, -p.steer * 0.42, 0); pose(m.rig, { steer: p.steer, speed: 1, done: k === l[0] ? 'win' : null, drift: 0, boost: false, air: false, hit: false, act: null, u: 0, back: false, look: 0, lookBack: false, idle: false }, 1, at); return g; });
    const hw = T.hw + (T.wd ? T.sample(T.wd, T.wrap(s)) : 0), two = all.filter(([k]) => l.includes(k)), avg = (f) => two.reduce((a, [, p]) => a + p[f], 0) / two.length, mid = { x: avg('x'), z: avg('z') }, e = T.point(T.wrap(s + 3.4), side * Math.min(hw - 0.6, Math.abs(first.lat) + 8.5)), y = T.height(T.wrap(s), 0); this.eye = new THREE.Vector3(e.x, y + 1.9, e.z); this.look = new THREE.Vector3(mid.x, y + 0.85, mid.z); this.t = 0; this.long = 3.4;
  }
}

/* ---------- knockout: the line, the balloons and the pies */
export class Lines {
  constructor(view) { this.v = view; const two = () => [mesh('pd.gate.0'), mesh('pd.gate.0')]; this.posts = two(); this.strip = Array.from({ length: 14 }, () => mesh('pd.gate.1')); this.pies = []; this.cream = []; this.bal = {}; this.wave = 0; }
  draw(time, dt, { collect, light, all }) {
    const v = this.v, r = v.race, K = r.ko, T = r.track; if (!K) return;
    if (!K.over) { const s = T.wrap(K.gate - (T.def.sprint ? 0 : 0)), hw = T.hw + (T.wd ? T.sample(T.wd, s) : 0), p = T.point(s, 0), y = (l) => T.height(s, l); if (this.at !== K.i) { this.at = K.i; this.rise = 0; } this.rise = Math.min(1, this.rise + dt * 1.4); const u = soft(this.rise), n = Math.min(14, Math.ceil((hw * 2) / 4));
      this.posts.forEach((m, i) => { const l = (i ? -1 : 1) * (hw + 0.5), q = T.point(s, l); m.position.set(q.x, y(l) - 4.8 * (1 - u), q.z); m.rotation.y = p.a; collect(m, all, 0, null); const on = 0.6 + 0.4 * sin(time * 9 + i * 3); light(q.x, y(l) + 5, q.z, 10, 7 * on * u, 0.7 * on * u, 0.8 * on * u); });
      for (let i = 0; i < n; i++) { const l = ((i + 0.5) / n - 0.5) * 2 * hw, q = T.point(s, l), m = this.strip[i], g = Math.atan2(y(l + 1) - y(l - 1), 2); m.position.set(q.x, y(l) + 0.03, q.z); m.rotation.set(0, p.a, g, 'YXZ'); m.scale.set((hw * 2) / n / 4, 1, Math.max(0.02, u)); collect(m, all, 0, null); } }
    for (const k of r.karts) { if (!k.sky || k.sky.gone) continue; const m = v.karts[k.id].pos; if (!m) continue; for (let i = 0; i < 3; i++) { const b = (this.bal[k.id * 4 + i] ??= mesh('props.balloon', ['#e8432e', '#f5b81f', '#3fd0ff'][i])), a = (i / 3) * 6.283 + time * 0.3; b.position.set(m.x + sin(a) * 0.62, m.y + 2.7 + (i === 1 ? 0.35 : 0) + sin(time * 2 + i) * 0.08, m.z + cos(a) * 0.62); b.scale.setScalar(1.05); collect(b, all, 0, null); } }
    K.pies.forEach((q, i) => { const m = (this.pies[i] ??= mesh('pd.pie.0')); m.position.set(q.x, q.y, q.z); m.rotation.set(time * 5 + q.id, q.id, 0); m.scale.setScalar(1.35); collect(m, all, 0, null); });
    for (const c of this.cream) { c.t -= dt; c.m.scale.setScalar(clamp(c.t * 3, 0.01, 1) * 0.95); if (c.t <= 0) c.m.parent?.remove(c.m); } this.cream = this.cream.filter((c) => c.t > 0);
  }
  onEvent(e) { const f = this.v.fx, c = ['#ffffff', '#fff3dc', '#ffe9c0']; if (e.type === 'splotch') f.burst(e.hit ? 34 : 18, e.x, e.y + 0.3, e.z, { color: c, size: e.hit ? 0.5 : 0.38, life: 0.7, spread: 6.5, g: 13, vy: 5 }); if (e.type === 'pied') { const m = mesh('pd.pie.1'); m.position.set(0, 0.06, 0.4); this.v.karts[e.k.id].rig.head.add(m); this.cream.push({ m, t: 2.4 }); } if (e.type === 'ko') f.burst(36, e.k.x, e.k.y + 1, e.k.z, { color: ['#e8203a', '#ffffff', '#ffd23a'], glow: 1.5, size: 0.5, life: 0.8, spread: 8, vy: 5, g: 6 }); }
}

/* ---------- the podium */
const STEP3 = [[0, 1.72], [-2.75, 1.17], [2.75, 0.77]];
/** The first three on their steps and the rest of the players in front. Everybody can dance, tease and throw pies. */
export class Podium {
  /** l: everybody in order; hats: [{ human, hat }] by place. */
  constructor(race, l) {
    this.race = race; const T = race.track, s = T.wrap(-17), p = T.point(s, 0), y = Math.max(...[-4, -2, 0, 2, 4].map((q) => T.height(s, q))); this.a = p.a; this.p = p; this.y = y; this.time = 0; this.pies = []; this.stand = mesh('pd.podium.0'); this.stand.position.set(p.x, y, p.z); this.stand.rotation.y = p.a;
    const top = l.slice(0, 3), rest = l.slice(3).filter((k) => k.human >= 0), n = rest.length; this.l = [...top.map((k, i) => this.actor(k, STEP3[i][0], STEP3[i][1], 0, i + 1)), ...rest.map((k, i) => this.actor(k, (n === 1 ? -5.4 : [-5.4, 5.4, -7, 7][i]), 0, 1.6 + (i > 1 ? 1.2 : 0), l.indexOf(k) + 1))]; this.l.forEach((o, i) => (o.aim = this.l[i ? 0 : Math.min(1, this.l.length - 1)]));
  }
  at(x, y, z) { const c = cos(this.a), s = sin(this.a); return [this.p.x + x * c + z * s, this.y + y, this.p.z - x * s + z * c]; }
  actor(k, x, y, z, place) { const m = standing(k.driver), [X, Y, Z] = this.at(x, y, z), flat = y ? 0 : this.race.track.height(this.race.track.wrap(-17 + z), -x) - this.y; m.root.position.set(X, Y + flat, Z); m.root.rotation.y = this.a + (Math.abs(x) > 4 ? -Math.sign(x) * 0.35 : 0); return { k, m, x, y: y + flat, z, place, human: k.human, mode: null, t: 0, next: 2.5 + rnd() * 3, cream: 0, hits: 0, splat: null, dance: 0, cool: 0 }; }
  play(o, mode, t) { o.mode = mode; o.t = t; }
  dance(o) { if (o.mode === 'splat' && o.t > 0.7) return; o.dance = (o.dance + 1) % DANCES; this.play(o, 'dance' + o.dance, 3.6); return true; }
  tease(o) { if (o.mode === 'splat' && o.t > 0.7) return; this.play(o, 'tease', 1.7); return true; }
  turn(o, d) { const l = this.l.filter((q) => q !== o).sort((a, b) => a.x - b.x); if (l.length) o.aim = l[(l.indexOf(o.aim) + d + l.length) % l.length]; }
  /** Pull back, let go: it takes half a second to get there. */
  toss(o) { if (o.cool > 0 || !o.aim || (o.mode === 'splat' && o.t > 0.7)) return; o.cool = 0.75; this.play(o, 'toss', 0.8); this.pies.push({ by: o, to: o.aim, t: -0.28, m: mesh('pd.pie.0') }); return true; }
  tick(dt, fx, say) {
    this.time += dt; for (const o of this.l) {
      o.cool -= dt; if (o.t > 0 && (o.t -= dt) <= 0) o.mode = null; if (o.human < 0 && this.time > 2.4 && (o.next -= dt) < 0) { o.next = 2.2 + rnd() * 3.4; const q = rnd(); if (o.back && q < 0.7) { o.aim = o.back; o.back = null; this.toss(o); } else if (q < 0.3) { o.aim = pick(this.l.filter((w) => w !== o)); if (o.aim) this.toss(o); } else if (q < 0.65) this.dance(o); else this.tease(o); }
      o.m.act(dt, o.mode); if (o.splat) { o.cream -= dt; o.splat.position.y = 0.07 - Math.max(0, 2.4 - o.cream) * 0.1; o.splat.scale.setScalar(clamp(o.cream * 1.6, 0.01, 1.05)); if (o.cream <= 0) { o.splat.parent.remove(o.splat); o.splat = null; } }
    }
    for (const q of this.pies) { q.t += dt; const u = clamp(q.t / 0.5, 0, 1), a = this.at(q.by.x + 0.4, q.by.y + 2, q.by.z + 0.5), b = this.at(q.to.x, q.to.y + 2.05, q.to.z + 0.7); q.m.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + sin(u * Math.PI) * 1.5, lerp(a[2], b[2], u)); q.m.rotation.set(1.57 * u, this.a + q.t * 7, 0); q.m.scale.setScalar(q.t < 0 ? 0.01 : 0.95);
      if (u >= 1) { q.gone = true; const o = q.to; fx.burst(26, ...b, { color: ['#ffffff', '#fff3dc', '#ffe9c0'], size: 0.26, life: 0.7, spread: 4.5, g: 11, vy: 3 }); if (!o.splat) { o.splat = mesh('pd.pie.1'); o.splat.position.set(0, 0.07, 0.42); o.m.rig.head.add(o.splat); } o.cream = 3.6; q.by.hits++; o.back = q.by; this.play(o, 'splat', 1.4); say('splat', o, q.by); } } this.pies = this.pies.filter((q) => !q.gone);
    if (rnd() < dt * 26) { const [x, y, z] = this.at((rnd() - 0.5) * 13, 8 + rnd() * 2, (rnd() - 0.5) * 6 + 1); fx.puff(x, y, z, { color: pick(['#e8432e', '#f5b81f', '#29c7b8', '#f06ba8', '#ffffff']), size: 0.2, life: 3, spread: 1.6, g: 2.4, vy: -1, drag: 0.6 }); }
  }
  camera() { const t = this.time, u = soft(t / 2.6), a = sin(t * 0.22) * 0.12 * u + (1 - u) * 0.7, R = lerp(6.4, 11.6 + (this.l.length > 4 ? 1.2 : 0), u), h = lerp(3.4, 3.1, u); return [...this.at(sin(a) * R, h, cos(a) * R), ...this.at(0, lerp(3, 2.75, u), 0)]; }
  draw({ collect, light, all }) { collect(this.stand, all, 0, null); for (const o of this.l) collect(o.m.root, all, 0, null); for (const q of this.pies) if (q.t > 0) collect(q.m, all, 0, null); for (const q of [-4, 4]) { const [x, y, z] = this.at(q, 5.4, 6.5); light(x, y, z, 15, 3.4, 3.1, 2.6); } }
  /** Where somebody's head is, for the names above. */
  head(o) { const [x, y, z] = this.at(o.x, o.y + 3.25, o.z); return new THREE.Vector3(x, y, z); }
}
