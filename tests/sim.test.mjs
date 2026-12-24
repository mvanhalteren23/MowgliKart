import test from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS } from '../src/sim/tracks.js';
import { Track } from '../src/sim/track.js';
import { Race, blank, STEP } from '../src/sim/race.js';
import { KARTS, DRIVERS, CLASSES } from '../src/sim/roster.js';

const grid = (n, f = () => ({})) => Array.from({ length: n }, (_, i) => ({ kart: KARTS[i], driver: DRIVERS[i], human: -1, ...f(i) }));
function run(race, input = () => [], max = 400) { const seen = {}; while (race.state !== 'over' && race.time < max) { race.step(input(race)); for (const e of race.events) seen[e.type] = (seen[e.type] ?? 0) + 1; race.events.length = 0; } return seen; }

for (const def of TRACKS) for (const mirror of [false, true]) test(`${def.id}${mirror ? ' mirrored' : ''}: bends are drivable and the road only crosses itself with headroom`, () => {
  const T = new Track(def, mirror); let kmax = 0, grade = 0;
  for (let i = 0; i < T.n; i++) { kmax = Math.max(kmax, Math.abs(T.k[i])); grade = Math.max(grade, Math.abs(T.y[T.I(i + 1)] - T.y[i]) / T.ds); }
  assert.ok(1 / kmax > T.limit + 1.5, `tightest radius ${(1 / kmax).toFixed(1)} m`); assert.ok(grade < 0.42, `steepest ${grade.toFixed(2)}`);
  for (let i = 0; i < T.n; i++) for (let j = i + 20; j < T.n; j++) { if (Math.min(j - i, T.n - j + i) * T.ds < 70) continue; const d = Math.hypot(T.x[i] - T.x[j], T.z[i] - T.z[j]); if (d < 2 * T.limit + 4) assert.ok(Math.abs(T.y[i] - T.y[j]) > 8, `roads ${d.toFixed(0)} m apart at ${i}/${j}, height gap ${Math.abs(T.y[i] - T.y[j]).toFixed(1)}`); }
  for (const r of T.ramps) for (let d = -5; d < 45; d += 5) assert.ok(Math.abs(T.sample(T.k, r.s + d)) < 0.017, `ramp at ${(r.s / T.length).toFixed(3)} lands in a bend (${T.sample(T.k, r.s + d).toFixed(3)} at +${d})`);
});

for (const def of TRACKS) for (const cls of CLASSES) test(`${def.id} ${cls.id}: eight computer drivers finish a clean race`, () => {
  const race = new Race({ def, cls, entries: grid(8), seed: 5 }), seen = run(race);
  assert.equal(race.finishers.length, 8); assert.ok(race.karts.filter((k) => !k.est).length === 8, 'someone never made it round');
  const t = race.finishers.map((k) => k.finish); console.log(`   ${def.id}/${cls.id} ${race.track.length.toFixed(0)} m, first ${t[0].toFixed(1)} s, last ${t[7].toFixed(1)} s, spins ${seen.spin}, wall ${seen.wall ?? 0}, minis ${seen.mini ?? 0}, jumps ${seen.jump}, tricks ${seen.trickBoost}`);
  assert.ok(seen.mini > 5 && seen.jump > 5 && seen.use > 10);
});

test('Little Driver gets round every course with no input at all, and with a toddler mashing the stick', () => {
  for (const def of TRACKS) for (const mash of [false, true]) {
    const race = new Race({ def, cls: CLASSES[0], entries: grid(4, (i) => (i === 3 ? { human: 0, assist: 'little' } : {})), seed: 3 }); const me = race.karts[3]; let off = 0;
    const seen = run(race, (r) => { const b = blank(); if (mash) { b.steer = Math.sin(r.time * 1.3) > 0 ? 1 : -1; b.itemP = Math.floor(r.time * 60) % 50 === 0; b.brake = 1; } if (me.off) off++; return [b]; }, 260);
    assert.ok(me.done && !me.est, `${def.id} mash=${mash} got to ${(me.prog / race.track.length).toFixed(2)} laps`); assert.ok(off * STEP < 12, `${def.id} off road ${(off * STEP).toFixed(1)} s`);
  }
});

test('rocket start needs timing, and holding the gas far too long stalls', () => {
  const go = (from) => { const r = new Race({ def: TRACKS[0], cls: CLASSES[1], entries: grid(1, () => ({ human: 0 })) }); let hit = ''; while (r.time < 1.5) { const b = blank(); b.gas = r.clock > from ? 1 : 0; r.step([b]); for (const e of r.events) if (['launch', 'stall'].includes(e.type)) hit = e.type; r.events.length = 0; } return [hit, r.karts[0].prog]; };
  assert.equal(go(-0.5)[0], 'launch'); assert.equal(go(-3.5)[0], 'stall'); assert.equal(go(0.1)[0], ''); assert.ok(go(-0.5)[1] > go(0.1)[1] && go(0.1)[1] > go(-3.5)[1]);
});

test('driving backwards over the line does not earn a lap', () => {
  const r = new Race({ def: TRACKS[0], cls: CLASSES[1], entries: grid(1, () => ({ human: 0 })) }); const k = r.karts[0];
  while (r.time < 20) { const b = blank(); b.brake = 1; r.step([b]); } assert.ok(k.lap === 0 && k.prog < -20);
});

test('every item does its job and the bubble blocks one hit', () => {
  const mk = () => { const r = new Race({ def: TRACKS[0], cls: CLASSES[1], entries: grid(4), seed: 9 }); r.clock = -0.01; for (let i = 0; i < 500; i++) r.step([]); r.events.length = 0; return r; };
  for (const id of ['hen', 'roar', 'juice', 'bubble', 'comet', 'goo', 'snow', 'juice3']) {
    const r = mk(), k = r.order[3]; k.spin = 0; k.item = id; k.uses = 1; for (const o of r.karts) { o.safe = 0; o.bubble = 0; o.comet = 0; } r.useItem(k, false);
    if (id === 'hen') { const seen = {}; for (let i = 0; i < 500; i++) { r.step([]); for (const e of r.events) if (e.why === 'hen' || e.kind === 'hen') seen.hit = 1; r.events.length = 0; } assert.ok(seen.hit, 'hen never landed'); }
    if (id === 'roar') assert.ok(r.order.slice(0, 3).every((o) => o.slow > 0)); if (id.startsWith('juice')) assert.ok(k.boost > 1); if (id === 'comet') assert.ok(k.comet > 4 && !r.hit(k)); if (id === 'goo') assert.equal(r.goo.length, 1); if (id === 'snow') assert.equal(r.shots.length, 1);
    if (id === 'bubble') { assert.equal(r.hit(k), false); assert.equal(k.bubble, 0); k.safe = 0; assert.equal(r.hit(k), true); }
  }
});
