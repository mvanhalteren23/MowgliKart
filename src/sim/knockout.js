// Knockout: at each line across the road the last racer still to cross it is out, until one is left.
// Whoever is out floats up under three balloons and throws cream pies at the ones still racing.
import { clamp, lerp, wrapAngle } from './track.js';
export const PIE = { every: 2.1, fall: 0.85, r: 3, high: 8.5 };
const FIRST = 0.13; // how much of the race is run before the first line

export class Knockout {
  constructor(race) {
    this.race = race; this.over = false; this.pies = []; this.i = 0; this.gone = 0; let extra = 0; for (const k of race.karts) { k.ko = 0; if (k.assist === 'little') { k.life = 1; extra++; } }
    const n = race.karts.length - 1 + extra; this.gates = Array.from({ length: n }, (_, i) => race.goal * (n < 2 ? 1 : FIRST + ((1 - FIRST) * i) / (n - 1))); // a line for everybody who has to go, and one more for each second chance
  }
  get alive() { return this.race.karts.filter((k) => !k.ko); }
  /** Where the next line is, in metres from the start. */
  get gate() { return this.gates[Math.min(this.i, this.gates.length - 1)]; }
  /** Is this one last at the moment, with the line coming up? */
  risk(k) { return !k.ko && k.rank === this.race.karts.length - this.gone && this.gate - k.prog < 170 && this.race.time > 4; }
  step(dt, inputs = []) {
    const race = this.race; if (this.over || race.state !== 'race') return; for (const k of race.karts) if (k.sky) this.float(k, dt, inputs[k.human]);
    this.fly(dt); const l = this.alive, back = l.filter((k) => k.prog < this.gate); if (back.length > 1) return; const k = back[0] ?? l.reduce((a, b) => (b.prog < a.prog ? b : a)); this.i++;
    if (k.life > 0) { k.life--; race.emit('spared', k); return; } this.out(k);
  }
  out(k) {
    const race = this.race, l = this.alive; k.ko = l.length; k.rank = l.length; this.gone++; k.done = true; k.out2 = true; k.finish = race.time; race.finishers.unshift(k); for (const f of ['drift', 'driftT', 'tier', 'boost', 'spin', 'wob', 'comet', 'bees', 'slow', 'fall', 'uses', 'roll', 'meter']) k[f] = 0; Object.assign(k, { q: null, held: null, arc: null, item: null, trail: false, bubble: 0, out: false, safe: 0, form: 'kart', foldT: 0, in: { ...k.in, gas: 0, brake: 0, steer: 0 }, sky: { t: 0, lat: k.path === race.track ? k.loc.lat : 0, off: 6, cool: 1.2, x: k.x, y: k.y, z: k.z, tgt: null, gone: false } });
    race.emit('ko', k, { place: l.length, left: l.length - 1 }); if (l.length === 2) this.end();
  }
  /** One left: that is the winner. */
  end() { const race = this.race, w = this.alive[0]; this.over = true; w.rank = 1; w.done = true; w.finish = race.time; race.finishers.unshift(w); race.emit('finish', w, { rank: 1 }); }
  /** Nobody at the controls is left in it and they would like to see the end: whoever is ahead now stays ahead. */
  hurry() { while (!this.over) this.out(this.alive.reduce((a, b) => (b.prog < a.prog ? b : a))); }
  /** Under the balloons: up into the air first, then above whichever racer you follow. */
  float(k, dt, inp) {
    const race = this.race, q = k.sky; q.t += dt; k.air = true; k.airT = 1; k.vy = 0; k.v = 0; if (k.human < 0) { k.y += dt * (2 + q.t * 5); if (q.t > 3.2) q.gone = true; return; }
    const l = this.alive.sort((a, b) => a.rank - b.rank); if (!l.length) return; let i = l.indexOf(q.tgt); if (i < 0) { q.tgt = l.at(-1); i = l.length - 1; } if (inp?.driftP && l.length > 1) { q.tgt = l[(i - 1 + l.length) % l.length]; race.emit('follow', k, { o: q.tgt }); }
    const o = q.tgt, P = o.path, self = k.assist !== 'off', st = inp?.steer ?? 0; k.in.steer = st; if (self && Math.abs(st) < 0.3) q.lat += clamp(o.loc.lat - q.lat, -5 * dt, 5 * dt); else q.lat = clamp(q.lat + st * 15 * dt, -P.hw - 2, P.hw + 2); q.off = clamp(q.off + ((inp?.gas ?? 0) > 0.3 && !self ? 9 : (inp?.brake ?? 0) > 0.3 ? -11 : (self ? 1.5 : 3) - q.off) * dt * ((inp?.gas ?? 0) > 0.3 && !self ? 1 : 1.2), -6, 18);
    const s = o.loc.s + q.off, p = P.point(P === race.track ? P.wrap(s) : clamp(s, 0, P.length), q.lat), f = 1 - Math.exp(-(2 + Math.min(6, q.t * 2)) * dt), y = Math.max(o.y, p.y) + PIE.high; k.x += (p.x - k.x) * f; k.z += (p.z - k.z) * f; k.y = Math.max(k.y + (y - k.y) * Math.min(f, 2.6 * dt), p.y + 5 * clamp(q.t / 2 - 0.2, 0, 1)); k.a += wrapAngle(p.a - k.a) * Math.min(1, 4 * dt); k.st = lerp(k.st, st, Math.min(1, 6 * dt)); k.path = P; k.loc.s = P === race.track ? P.wrap(s) : clamp(s, 0, P.length); k.loc.lat = q.lat; k.loc.a = p.a; if (P === race.track) k.loc.i = P.I(Math.round(k.loc.s / P.ds)); q.gy = p.y; q.vx = (o.v * Math.sin(p.a)); q.vz = o.v * Math.cos(p.a); q.cool -= dt;
    const hit = self && l.some((o2) => Math.hypot(o2.x - k.x, o2.z - k.z) < 3.4); if (q.t > 1.6 && q.cool <= 0 && (inp?.itemP || hit || (self && (inp?.item || inp?.driftP)))) { q.cool = PIE.every; const v = PIE.fall; this.pies.push({ id: race.uid++, by: k, x: k.x, y: k.y - 0.4, z: k.z, y0: k.y - 0.4, y1: p.y, t: 0, T: v, vx: q.vx, vz: q.vz }); race.emit('pie', k); }
  }
  /** Pies keep the speed they were thrown at, lean a little towards whoever is under them, and splat. */
  fly(dt) {
    const race = this.race; for (const q of this.pies) {
      q.t += dt; let near = null, d = 5.5; for (const o of this.alive) { const e = Math.hypot(o.x - q.x, o.z - q.z); if (e < d && Math.abs(o.y - q.y1) < 7) { d = e; near = o; } } q.x += q.vx * dt; q.z += q.vz * dt; if (near) { const u = 1 - Math.exp(-3.2 * dt); q.x += (near.x - q.x) * u; q.z += (near.z - q.z) * u; q.y1 = near.y + 0.6; }
      const u = q.t / q.T; q.y = lerp(q.y0, q.y1, u * u); if (u < 1) continue; q.gone = true; let any = false; for (const o of this.alive) if (Math.hypot(o.x - q.x, o.z - q.z) < PIE.r) any = this.splat(o, q.by) || any; race.emit('splotch', null, { x: q.x, y: q.y1, z: q.z, hit: any });
    } this.pies = this.pies.filter((q) => !q.gone);
  }
  /** Cream everywhere: a wobble and a moment's slowing, never a spin. */
  splat(o, by) { const race = this.race; if (o.safe > 0 || o.comet > 0 || o.held || o.fall > 0 || o.arc || o.form === 'shot') return false; if (o.bubble > 0) { o.bubble = 0; o.safe = 0.6; race.emit('pop', o); return false; } o.v *= o.assist === 'little' ? 0.9 : 0.72; o.safe = 1.4; if (!o.air && o.form === 'kart') { o.wob = 0.6; o.wobD = race.rnd() < 0.5 ? -1 : 1; } o.boost = 0; race.emit('pied', o, { by }); return true; }
}
