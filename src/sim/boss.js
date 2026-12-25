import { clamp } from './track.js';
/**
 * Boss races. A boss runs the lap like everybody else, a little faster than you, and strikes at the road round the players.
 * Every strike is announced by a ring on the road first; side roads and the air are safe. Items slow a boss down, and so does a banana left in the way.
 * You win when any player crosses the line before the boss does.
 *   every   seconds between attacks    n   strikes in one attack    warn   seconds of warning    r   radius of a strike
 */
export const BOSSES = {
  octopus: { id: 'octopus', name: 'Captain Inkling', kind: 'The giant octopus', pace: 1.03, every: 6.4, n: 2, warn: 1.35, r: 3.1, wide: 3.4, high: 0 },
  kite: { id: 'kite', name: 'Old Flutterwick', kind: 'The dragon kite', pace: 1.04, every: 5.8, n: 3, warn: 1.25, r: 2.7, wide: 0, high: 3.6 },
  librarian: { id: 'librarian', name: 'Miss Quillfeather', kind: 'The cross librarian', pace: 1.035, every: 5.2, n: 3, warn: 1.15, r: 3.3, wide: 2.6, high: 0 },
};
export const STRIKE = 0.3, LINGER = 0.75; // a strike hits for this long, then stays in view a moment
export const newBoss = (race, id, ease = 0) => { const T = race.track; return { ...BOSSES[id], prog: 24, s: 24, lat: 0, v: 0, slow: 0, safe: 0, cool: 4, slams: [], hits: 0, done: false, finish: 0, ease, y: T.height(24, 0), n0: 0 }; };
const humans = (r) => r.karts.filter((k) => k.human >= 0);

export function hitBoss(race, by, why) {
  const b = race.boss; if (!b || b.done || b.safe > 0) return false; b.slow = why === 'banana' ? 1.6 : 2.6; b.safe = b.slow + 1.4; b.hits++; b.cool = Math.max(b.cool, b.slow + 0.6); if (by) { by.coins = Math.min(10, by.coins + 2); race.boost(by, 0.8, 1.3); }
  race.emit('bosshit', by, { why }); return true;
}
export function stepBoss(race, dt) {
  const b = race.boss, T = race.track, goal = race.laps * T.length; if (!b) return; for (const f of ['slow', 'safe']) if (b[f] > 0) b[f] = Math.max(0, b[f] - dt);
  const on = humans(race).filter((k) => !k.done), ref = on.length ? Math.max(...on.map((k) => k.prog)) : b.prog, gap = ref - b.prog; // + = somebody is in front of the boss
  const home = b.prog > goal - 260 ? 0.4 : 1, band = 1 + clamp(gap / 420, -0.17, 0.05) * home, want = race.cls.speed * (b.pace - 0.02 * b.ease) * band * (b.slow > 0 ? 0.42 : 1) * (b.done ? 0.5 : 1);
  b.v += clamp(want - b.v, -26 * dt, 13 * dt); const was = b.prog; b.prog += b.v * dt; b.s = T.wrap(b.prog); b.lat = Math.sin(race.time * 0.55) * (T.hw - b.wide - 2) * 0.7; b.y = T.surface(T, b.s, clamp(b.lat, -T.hw, T.hw), race.time); b.form = T.form(T, b.s);
  if (!b.done && b.prog >= goal) { b.done = true; b.finish = race.time; race.emit('bossdone', null, { won: race.finishers.some((k) => k.human >= 0) }); }
  /* items */
  for (const q of race.shots) if (q.by?.human >= 0 && q.life > 0) { const d = b.prog - q.prog; if (q._b !== undefined && q._b * d <= 0 && Math.abs(d) < 12 && q.by.id >= 0) { if (hitBoss(race, q.by, q.kind)) q.life = 0; } q._b = d; }
  if (b.high === 0) for (const g of race.drops) if (!(g.fly > 0) && g.path === T && g.by?.human >= 0) { const d = T.delta(b.s, g.s); if (d > -(b.prog - was) - 1 && d < 1.5 && Math.abs(g.lat - b.lat) < b.wide + 1 && hitBoss(race, g.by, 'banana')) g.life = 0; }
  for (const k of race.karts) { const d = k.prog - b.prog; if (k.path !== T || Math.abs(d) > 5) continue; if (k.comet > 0) { hitBoss(race, k, 'comet'); continue; } if (b.wide && k.form === b.form && k.y - b.y < 4) { const l = k.loc.lat - b.lat, r = b.wide + 1.2; if (Math.hypot(d, l) < r) { const s = Math.sign(l) || 1, f = (r - Math.abs(l)) * 9; k.kx += Math.cos(k.loc.a) * s * f * dt * 6; k.kz -= Math.sin(k.loc.a) * s * f * dt * 6; } } } // squeezed aside, never knocked over
  /* strikes */
  if (race.state === 'race' && !b.done && b.slow <= 0) { b.cool -= dt; if (b.cool <= 0) attack(race, b, on); }
  for (const q of b.slams) {
    q.t += dt; if (q.t >= 0 && !q.hit) { q.hit = true; race.emit('slam', null, { x: q.x, y: q.y, z: q.z, boss: b.id }); }
    if (q.t >= 0 && q.t < STRIKE) for (const k of race.karts) { const e = k.x - q.x, f = k.z - q.z; if (!k.air && k.form !== 'plane' && !(k.hop > 0 && k.human >= 0) && e * e + f * f < (q.r + 0.5) ** 2 && Math.abs(k.y - q.y) < 3) { if (race.hit(k, null, 'slam')) k.calm = race.time + 11; } }
  }
  if (b.slams.length) b.slams = b.slams.filter((q) => q.t < LINGER);
}
/** Two or three rings: one where a player is heading, the others beyond it and towards the nearer edge, so the wide side is always open. */
function attack(race, b, on) {
  const T = race.track, near = on.filter((k) => k.path === T && k.form !== 'plane' && Math.abs(k.prog - b.prog) < 130 && !(k.calm > race.time)); // somebody just hit is left alone for a while
  b.cool = b.every * (30 / race.cls.speed) * (0.85 + 0.3 * race.rnd()) * (1 + 0.15 * b.ease); if (!near.length) { b.cool = 1; return; }
  const k = near[b.n0++ % near.length], n = b.n, lim = T.hw - 2, d0 = Math.max(14, k.v * b.warn); let made = 0;
  for (let i = 0; i < n; i++) { const s = T.wrap(k.loc.s + d0 + i * 9), way = k.loc.lat > 0 ? 1 : -1, lat = clamp(clamp(k.loc.lat, -lim, lim) + way * i * 4.5, -lim, lim); // the wide side always stays open
    if (T.form(T, s) === 'plane') continue; const p = T.point(s, lat); b.slams.push({ s, lat, x: p.x, y: T.surface(T, s, lat, race.time + b.warn), z: p.z, a: p.a, r: b.r, t: -b.warn - i * 0.22, warn: b.warn + i * 0.22, id: b.n0 * 8 + i, side: lat > 0 ? 1 : -1 }); made++; }
  if (made) race.emit('warn', null, { boss: b.id });
}
/** Did the players get home first? */
export const beaten = (race) => { const b = race.boss, f = race.finishers.find((k) => k.human >= 0 && !k.est); return !!b && !!f && (!b.done || f.finish <= b.finish); };
