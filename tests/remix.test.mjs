// The five first courses that were built up: hills, jumps, wide roads and gaps in the barrier.
import test from 'node:test'; import assert from 'node:assert/strict';
import { TRACKS } from '../src/sim/tracks.js'; import { PAGES } from '../src/sim/pages.js'; import { REMIXED } from '../src/sim/remix.js'; import { Track } from '../src/sim/track.js'; import { faults } from '../src/sim/sketch.js'; import { openLand } from '../src/sim/live.js'; import { Race, blank } from '../src/sim/race.js'; import { KARTS, DRIVERS, CLASSES } from '../src/sim/roster.js';
const grid = (over = {}, n = 10) => Array.from({ length: n }, (_, i) => ({ kart: KARTS[i % KARTS.length], driver: DRIVERS[i % DRIVERS.length], human: -1, ...(i === n - 1 ? over : {}) })), defs = TRACKS.filter((t) => REMIXED.includes(t.id));
test('half of the ten first courses have hills, wide stretches and gaps in the barrier, and no course loops the loop', () => {
  assert.equal(defs.length, 5); for (const def of defs) for (const m of [false, true]) { const T = new Track(def, m); assert.ok(def.hills.length >= 3 && def.wide.length >= 2, def.id); assert.deepEqual(faults(T).filter((f) => f.why !== 'tight'), [], def.id); const o = openLand(T); assert.ok(o.length >= 3 && o.reduce((a, z) => a + z.e - z.s, 0) > 240, `${def.id} ${o.length} gaps`); }
  for (const def of [...TRACKS, ...PAGES]) { assert.ok(!def.loops?.length, def.id); assert.doesNotMatch(def.blurb ?? '', /loop|upside down/i, def.id); }
});
test('ten drivers finish them both ways round', () => {
  for (const def of defs) for (const mirror of [false, true]) { const r = new Race({ def, cls: CLASSES[1], seed: 11, mirror, entries: grid() }); while (r.state !== 'over' && r.time < 400) { r.step([]); for (const e of r.events) assert.notEqual(e.type, 'mend'); r.events.length = 0; } assert.equal(r.finishers.filter((k) => !k.est).length, 10, def.id); }
});
test('Little Driver, Helper and a full-speed player all get round them', () => {
  for (const def of defs) for (const assist of ['little', 'smart', 'off']) { const r = new Race({ def, cls: CLASSES[2], seed: 3, entries: grid({ human: 0, assist }) }), me = r.karts[9]; if (assist === 'off') me.human = -1; while (!me.done && r.time < 420) { r.step([blank()]); r.events.length = 0; } assert.ok(me.done, `${def.id} ${assist}`); }
});
test('on a wide stretch there is more road, and the barrier stands further out', () => {
  for (const def of defs) { const T = new Track(def), w = def.wide[0], s = w.t * T.length; assert.ok(T.HW(s) > T.hw + w.w - 0.5 && T.LIM(s) - T.HW(s) > 4); assert.equal(T.HW(0), T.hw); const r = new Race({ def, cls: CLASSES[1], entries: grid({ human: 0 }, 1) }); r.clock = -0.01; r.step([blank()]); const k = r.karts[0], lat = T.hw + w.w - 1.2, p = T.point(s, lat); Object.assign(k, { x: p.x, y: p.y, z: p.z, a: p.a, ga: p.a, v: 20, ms: s, prog: s }); k.loc.i = T.I(Math.round(s / T.ds)); T.locate(p.x, p.z, k.loc.i, k.loc); const b = blank(); b.gas = 1; r.step([b]); assert.equal(k.off, false, def.id); }
});
