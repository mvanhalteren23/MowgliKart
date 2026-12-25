// Extra ways to play, bolted on to a race as `race.extra`: balloon battles in an arena, and hunts against a giant.
import { clamp, lerp, wrapAngle } from './track.js';
import { ITEMS, ITEM_IDS } from './roster.js';
/** Arenas are ordinary closed courses with a very wide road, so everything else (scenery, physics, weather) just works. */
const ring = (rx, rz, wob = 0, n = 30, y = 8) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [Math.sin(a) * (rx + wob * Math.sin(a * 3)), Math.cos(a) * (rz + wob * Math.cos(a * 2)), y]; });
export const ARENAS = [
  { id: 'arenaS', name: 'Snow Globe', place: 'Battle arena', theme: 'snow', music: 0, hw: 17, verge: 3, laps: 1, points: ring(27, 27), ramps: [{ t: 0.12, len: 13, h: 2.3 }, { t: 0.62, len: 13, h: 2.3 }], pads: [{ t: 0.37, lat: 9 }, { t: 0.87, lat: -9 }], boxes: [0.05, 0.3, 0.55, 0.8], coins: [], hazards: [] },
  { id: 'arenaB', name: 'Sandcastle Bay', place: 'Battle arena', theme: 'beach', music: 1, hw: 17, verge: 3, laps: 1, points: ring(38, 33), ramps: [{ t: 0.22, len: 13, h: 2.3 }, { t: 0.72, len: 13, h: 2.3 }], pads: [{ t: 0, lat: 0 }, { t: 0.5, lat: 0 }], boxes: [0.1, 0.36, 0.6, 0.86], coins: [], hazards: [{ kind: 'crab', t: 0.25, amp: 13, speed: 0.6, r: 1.6 }] },
  { id: 'arenaR', name: 'Toy Box', place: 'Battle arena', theme: 'robot', music: 5, hw: 16, verge: 3, laps: 1, points: ring(31, 31, 1.2), ramps: [{ t: 0.05, len: 13, h: 2.3 }, { t: 0.38, len: 13, h: 2.3 }, { t: 0.71, len: 13, h: 2.3 }], pads: [{ t: 0.2, lat: 8 }, { t: 0.55, lat: -8 }, { t: 0.88, lat: 0 }], boxes: [0.15, 0.32, 0.5, 0.66, 0.96], coins: [], hazards: [{ kind: 'gear', t: 0.45, amp: 12, speed: 0.6, r: 1.8 }] },
];
export const BOSSES = {
  yeti: { giant: 'yeti', name: 'Frostbite', course: 'yeti', throws: 'snowball', line: 'The biggest yeti on the mountain', size: 1.15 }, surf: { giant: 'octo', name: 'Inky', course: 'surf', throws: 'beachball', line: 'Eight arms and a bad temper', size: 1.05 }, jungle: { giant: 'gorilla', name: 'Thumper', course: 'jungle', throws: 'rock', line: 'Do not touch his bananas', size: 1.15 },
  dragon: { giant: 'dragon', name: 'Ember', course: 'dragon', throws: 'barrel', line: 'Guardian of the wall', size: 1.2 }, robot: { giant: 'crane', name: 'Magnus', course: 'robot', throws: 'marble', line: 'Everything sticks to him', size: 0.8 },
};
const pickFrom = (race, w) => { let r = race.rnd() * Object.values(w).reduce((a, b) => a + b, 0); for (const k in w) if ((r -= w[k]) <= 0) return k; return 'sling'; };

for (const a of ARENAS) a.arena = true;

export class Battle {
  constructor(race, { time = 150, lives = 3 } = {}) { this.race = race; this.endless = true; this.left = time; this.lives = lives; race.karts.forEach((k, i) => { const T = race.track, n = race.karts.length, s = (i / n) * T.length, p = T.point(s, (i % 2 ? 1 : -1) * 7); Object.assign(k, { x: p.x, z: p.z, y: p.y, a: p.a + (i % 2 ? 0.6 : -0.6), balloons: lives, score: 0, out2: false, lap: 1 }); k.loc.i = T.I(Math.round(s / T.ds)); T.locate(k.x, k.z, k.loc.i, k.loc); k.ms = k.loc.s; k.prog = 0; }); }
  items = { sling: 5, snow: 4, missile: 4, banana: 3, banana3: 2, bubble: 3, boom: 3, soda: 3, potato: 3, bees: 2.5, clock: 1.8, sheep: 1.6, comet: 0.7 };
  pick() { return pickFrom(this.race, this.items); }
  struck(k, by) { if (k.balloons <= 0 || this.race.state !== 'race') return; k.balloons--; this.race.emit('popped', k, { by }); if (by && by !== k) by.score++; if (k.balloons <= 0) { k.out2 = true; this.race.emit('ghosted', k); } }
  standing() { return [...this.race.karts].sort((a, b) => (b.balloons > 0) - (a.balloons > 0) || b.balloons + b.score - a.balloons - a.score || b.score - a.score || a.id - b.id); }
  step(dt) {
    const race = this.race; if (race.state !== 'race') return; this.left -= dt; const l = this.standing(); l.forEach((k, i) => (k.rank = i + 1)); race.order = l; const alive = l.filter((k) => k.balloons > 0); for (const k of race.karts) { k.wrong = 0; k.draft = 0; if (k.out2) { k.item = null; k.roll = 0; k.safe = 1; } }
    if (this.left <= 0 || alive.length <= 1 || (race.karts.some((k) => k.human >= 0) && alive.every((k) => k.human < 0) && (this.wait = (this.wait ?? 6) - dt) < 0)) { race.finishers = l; l.forEach((k) => { k.done = true; k.finish = race.time; race.emit('finish', k, { rank: k.rank }); }); race.state = 'over'; race.emit('over'); }
  }
}
/** How a computer driver behaves when there is no lap to drive: fetch an item, then hunt. */
export function brawl(race, k, inp, dt, quiet = false) {
  const T = race.track, ai = k.ai, lim = T.hw - 1; ai.think = (ai.think ?? 0) - dt; const armed = k.item && k.roll <= 0, foes = race.karts.filter((o) => o !== k && o.balloons > 0 && !o.held);
  if (ai.think <= 0 || !ai.goal) { ai.think = 0.5 + race.rnd() * 0.4; let best = 1e9; ai.goal = null; if (!armed && k.roll <= 0) for (const b of T.boxes) if (b.off <= 0) { const d = Math.hypot(b.x - k.x, b.z - k.z); if (d > 3 && d < best) { best = d; ai.goal = b; } } if (!ai.goal) for (const o of foes) { const d = Math.hypot(o.x - k.x, o.z - k.z) * (o.human >= 0 ? 1.15 : 1); if (d < best) { best = d; ai.goal = o; } } ai.goal ??= { x: k.x + Math.sin(k.a) * 10, z: k.z + Math.cos(k.a) * 10 }; }
  let gx = ai.goal.x, gz = ai.goal.z; const q = (ai._l ??= {}); T.locate(gx, gz, T.nearest(gx, gz)[0], q); const ds = T.delta(k.loc.s, q.s); if (Math.abs(ds) > 26) { const p = T.point(k.loc.s + Math.sign(ds) * 16, clamp(lerp(k.loc.lat, q.lat, 0.4), -lim, lim)); gx = p.x; gz = p.z; } // go round the middle, not through it
  const p = T.point(k.loc.s, clamp(k.loc.lat, -lim, lim)); if (Math.abs(k.loc.lat) > lim - 1) { gx = (gx + p.x * 2) / 3; gz = (gz + p.z * 2) / 3; }
  const want = Math.atan2(gx - k.x, gz - k.z), err = -wrapAngle(want - k.a); inp.steer = clamp(err * 2.6, -1, 1); inp.gas = Math.abs(err) > 1.5 ? 0.45 : 0.9; inp.brake = 0; inp.driftP = inp.itemP = inp.back = inp.fwd = inp.drift = false; ai.rev = Math.max(0, (ai.rev ?? 0) - dt); if (k.wall > 0 && Math.abs(k.v) < 5 && ai.rev <= 0) ai.rev = 0.9; if (ai.rev > 0) { inp.gas = 0; inp.brake = 1; inp.steer = -inp.steer; } if (quiet) return;
  if (armed && !k.done) { ai.use -= dt; if (ai.use < 0) { const see = (lo, hi, w) => foes.some((o) => { const dx = o.x - k.x, dz = o.z - k.z, f = dx * Math.sin(k.a) + dz * Math.cos(k.a), s = Math.abs(dx * Math.cos(k.a) - dz * Math.sin(k.a)); return f > lo && f < hi && s < w; }); const id = k.item, ok = { sling: see(3, 32, 2.6), snow: see(3, 32, 3), missile: foes.length > 0, banana: see(-18, -2, 6), banana3: see(-18, -2, 8), boom: foes.some((o) => Math.hypot(o.x - k.x, o.z - k.z) < 11), bubble: true, soda: see(4, 30, 4), comet: true, potato: foes.length > 0, bees: foes.some((o) => Math.hypot(o.x - k.x, o.z - k.z) < 14), clock: see(8, 26, 7), sheep: see(4, 34, 6) }[id]; if (ok || ai.use < -7) { inp.itemP = true; ai.use = 0.5 + race.rnd() * 1.6; } } }
}
/** Shots in an arena fly where they are aimed instead of following the road. */
export function flyShots(race, dt) {
  const T = race.track; for (const q of race.shots) {
    if (q.vx === undefined) { const a = q.by.a + (q.v < 0 ? Math.PI : 0) + (q.fan ?? 0), v = Math.abs(q.v) * (q.kind === 'missile' ? 0.62 : 0.8); q.vx = Math.sin(a) * v; q.vz = Math.cos(a) * v; q.sp = v; q.x += Math.sin(a) * 1.8; q.z += Math.cos(a) * 1.8; q.li = q.by.loc.i; q.loc = {}; q.life = q.kind === 'missile' ? 6 : q.kind === 'stone' ? 1.5 : q.kind === 'sheep' ? 3 : 7; q.tgt = null; q.age = 0; }
    q.life -= dt; q.age += dt; if (q.kind === 'missile') { let best = 60; let t = null; for (const o of race.karts) if (o !== q.by && o.balloons > 0) { const d = Math.hypot(o.x - q.x, o.z - q.z); if (d < best) { best = d; t = o; } } q.tgt = t; if (t) { const a = Math.atan2(q.vx, q.vz), w = Math.atan2(t.x - q.x, t.z - q.z), n = a + clamp(wrapAngle(w - a), -2.6 * dt, 2.6 * dt); q.vx = Math.sin(n) * q.sp; q.vz = Math.cos(n) * q.sp; } }
    const lz = race.domes.some((d) => d.by !== q.by && Math.hypot(d.x - q.x, d.z - q.z) < d.r) ? 0.35 : 1; q.x += q.vx * dt * lz; q.z += q.vz * dt * lz; q.a = Math.atan2(q.vx, q.vz); T.locate(q.x, q.z, q.li, q.loc); q.li = q.loc.i; q.y = T.height(q.loc.s, q.loc.lat); q.s = q.loc.s; q.lat = q.loc.lat; const L = T.limit - 0.8; if (Math.abs(q.lat) > L) { if (q.kind !== 'snow') { q.life = 0; continue; } const p = T.point(q.s, Math.sign(q.lat) * L), nx = -Math.cos(p.a) * -Math.sign(q.lat), nz = Math.sin(p.a) * -Math.sign(q.lat), d = q.vx * nx + q.vz * nz; q.x = p.x; q.z = p.z; if (d < 0) { q.vx -= 2 * d * nx; q.vz -= 2 * d * nz; } if ((q.bounce = (q.bounce ?? 0) + 1) > 4) q.life = 0; }
    for (const k of race.karts) { if ((k === q.by && q.age < 0.7) || q.miss === k || k.balloons <= 0) continue; if ((k.x - q.x) ** 2 + (k.z - q.z) ** 2 < (q.r2 ?? 5.2) && Math.abs(k.y - q.y) < 2.6) { if (k.hop > 0 && k.human >= 0) { q.miss = k; race.boost(k, 0.6, 1.28); race.emit('dodge', k); continue; } race.hit(k, q.by, q.kind, { x: q.x, z: q.z }); q.life = 0; race.emit('burst', k, { kind: q.kind }); break; } }
  } race.shots = race.shots.filter((q) => q.life > 0);
}

/** A giant runs ahead of the pack throwing things. Everybody works together to wear it down before the time is up. */
export class Hunt {
  constructor(race, boss, { time = 165, people = 1 } = {}) { this.race = race; this.endless = false; this.boss = boss; this.left = time; const T = race.track; this.mark = { hunt: true, path: T, loc: { lat: 0 }, done: false, rank: 0 }; this.max = this.hp = 22 + people * 9; this.s = 60; this.lat = 0; this.prog = 60; this.v = 0; this.mood = 'roar'; this.t = 0; this.next = 3; this.daze = 0; this.a = 0; this.lapsRun = 99; race.laps = 99; race.patience = 1e9; const p = T.point(60, 0); Object.assign(this, { x: p.x, y: p.y, z: p.z, a: p.a }); }
  items = { sling: 6, snow: 5, missile: 5, missile3: 1.5, soda: 3, soda3: 1.5, bubble: 2.5, boom: 1.5, potato: 2.2, sheep: 1.4, comet: 1 };
  pick() { return pickFrom(this.race, this.items); }
  hurt(n, by) { if (this.hp <= 0) return; if (by && by.human < 0) n *= 0.6; this.hp = Math.max(0, this.hp - n); this.daze = Math.min(1.6, this.daze + 0.35 * n); if (by) by.score = (by.score ?? 0) + n; this.flash = 1; this.race.emit('bosshit', by ?? null, { n }); if (this.hp <= 0) this.end(true); else if (this.hp / this.max < 0.5 && !this.angry) { this.angry = true; this.next = 0.8; this.race.emit('angry'); } }
  end(won) { const race = this.race; this.won = won; const l = [...race.karts].sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || b.prog - a.prog); race.finishers = l; l.forEach((k, i) => { k.rank = i + 1; k.done = true; k.finish = race.time; }); race.state = 'over'; race.emit(won ? 'won' : 'escaped'); race.emit('over'); }
  step(dt) {
    const race = this.race, T = race.track; this.t += dt; if (race.state !== 'race') return; this.left -= dt; this.daze = Math.max(0, this.daze - dt); if (this.left <= 0) return void this.end(false);
    const lead = Math.max(...race.karts.map((k) => k.prog)), gap = this.prog - lead, want = this.daze > 0 ? race.cls.speed * 0.35 : clamp(race.cls.speed * (1.02 + (30 - gap) * 0.016), race.cls.speed * 0.45, race.cls.speed * 1.35); this.v += clamp(want - this.v, -40 * dt, 24 * dt); this.prog += this.v * dt; this.s = T.wrap(this.s + this.v * dt); this.lat += (T.sample(T.line, this.s) + Math.sin(this.t * 0.7) * 2.6 - this.lat) * Math.min(1, 1.2 * dt); const p = T.point(this.s, this.lat); this.x = p.x; this.y = p.y; this.z = p.z; this.a = p.a; Object.assign(this.mark, { x: p.x, y: p.y, z: p.z, prog: this.prog, v: this.v }); this.mark.loc.lat = this.lat;
    for (const q of race.shots) if (q.life > 0 && q.age > 0.05 && Math.hypot(q.x - this.x, q.z - this.z) < 4.2 && Math.abs(q.y - this.y) < 6) { q.life = 0; race.emit('burst', { x: q.x, y: q.y + 1.5, z: q.z }, { kind: q.kind }); this.hurt({ missile: 2, stone: 1, snow: 1.5, sheep: 1 }[q.kind] ?? 1, q.by); if (this.hp <= 0) return; }
    for (const k of race.karts) if (!k.fall && !k.held && Math.hypot(k.x - this.x, k.z - this.z) < 3.6) { if (k.boost > 0 || k.comet > 0) { if ((k.ram ?? 0) < this.t) { k.ram = this.t + 1.2; this.hurt(k.comet > 0 ? 3 : 2, k); if (this.hp <= 0) return; } } else race.hit(k, null, 'boom', this); }
    if ((this.next -= dt) < 0 && this.daze <= 0) { this.next = (this.angry ? 1.5 : 2.5) + race.rnd() * 1.2; this.mood = 'throw'; this.at = this.t; const px = race.live?.px, B = this.boss; if (px) for (let i = 0; i < (this.angry ? 2 : 1); i++) { const side = (race.rnd() - 0.5) * T.hw * 1.5, q = T.point(this.s - 7, clamp(this.lat + (i ? -side : side) * 0.5, -T.hw, T.hw)), back = this.v - 13 - race.rnd() * 6; const id = px.add(B.throws, q.x, q.y + 4, q.z, q.a, [Math.sin(q.a) * back - Math.cos(q.a) * side * 0.6, 1, Math.cos(q.a) * back + Math.sin(q.a) * side * 0.6]); race.live.track(id, B.throws, 2, 9); } race.emit('bossthrow'); }
    if (this.mood === 'throw' && this.t - this.at > 0.7) this.mood = 'walk'; if (this.t > 2.4 && this.mood === 'roar') this.mood = 'walk';
  }
}
export { ITEMS, ITEM_IDS };
