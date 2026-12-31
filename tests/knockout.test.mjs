import test from 'node:test';
import assert from 'node:assert/strict';
import { Race, blank, STEP } from '../src/sim/race.js';
import { Knockout } from '../src/sim/knockout.js';
import { DRIVERS, KARTS, CLASSES } from '../src/sim/roster.js';
import { TRACKS } from '../src/sim/tracks.js';
import { WILDSIDE } from '../src/sim/tracks2.js';
import { PAGES } from '../src/sim/pages.js';
import { TESTS } from '../src/sim/tracks-test.js';
import { HOME } from '../src/sim/tracks-home.js';
const grid = (n, f = () => ({})) => Array.from({ length: n }, (_, i) => ({ kart: KARTS[i % 10], driver: DRIVERS[(i * 5) % DRIVERS.length], ...f(i) }));
const make = (def, f, n = 10, seed = 5, cls = 1) => { const r = new Race({ def, cls: CLASSES[cls], entries: grid(n, f), seed }); r.ko = new Knockout(r); return r; };
const drive = (r, input = () => [], secs = 420) => { const log = []; for (let i = 0; i < secs / STEP && r.state !== 'over'; i++) { r.step(input(r)); for (const e of r.events) log.push(e); r.events.length = 0; } return log; };

test('knockout: one goes at every line, the last one left wins, and everybody has a place', () => {
  for (const def of [...TRACKS, ...WILDSIDE, ...PAGES, ...TESTS, ...HOME]) {
    const r = make(def), log = drive(r), outs = log.filter((e) => e.type === 'ko'); assert.equal(r.state, 'over', def.id + ' never ended'); assert.equal(outs.length, 9, def.id); assert.deepEqual(outs.map((e) => e.place), [10, 9, 8, 7, 6, 5, 4, 3, 2], def.id);
    assert.deepEqual(r.finishers.map((k) => k.rank), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], def.id); assert.equal(new Set(r.finishers).size, 10, def.id); assert.ok(!r.finishers[0].ko && r.finishers[1].ko === 2, def.id); assert.equal(log.filter((e) => e.type === 'finish').length, 1, def.id);
    for (const e of outs) assert.ok(e.k.finish > 3 && e.k.finish <= r.time, def.id); if (process.env.SAY) console.log(def.id, r.time.toFixed(0), outs.map((e) => e.k.finish.toFixed(0)).join(' '));
  }
});
test('knockout: a Little Driver has one more life than everybody else', () => {
  const little = (i) => (i === 9 ? { human: 0, assist: 'little' } : {}); let spared = 0;
  for (let seed = 1; seed < 7; seed++) { const r = make(TRACKS[0], little, 10, seed), me = r.karts[9]; me.stat = { ...me.stat, speed: 0.4 }; const log = drive(r, () => [{ ...blank(), gas: 0 }]), a = log.findIndex((e) => e.type === 'spared'), b = log.findIndex((e) => e.type === 'ko' && e.k === me); assert.ok(b < 0 || (a >= 0 && a < b)); spared += a >= 0; assert.equal(r.finishers.length, 10); assert.equal(r.ko.gates.length, 10); }
  assert.ok(spared >= 5, `only spared ${spared}`);
});
test('knockout: whoever is out floats over the race and can hit somebody with a pie, and never blocks the road', () => {
  for (const assist of ['off', 'smart', 'little']) {
    let pies = 0, hits = 0; for (let seed = 1; seed < 4; seed++) { const r = make(TRACKS[seed], (i) => (i === 9 ? { human: 0, assist } : {}), 10, seed), me = r.karts[9]; let high = 99; if (me.life) me.life = 0; r.ko.i = 0; const real = me.stat.speed; me.stat = { ...me.stat, speed: 0.35 };
      const log = drive(r, (q) => { const b = { ...blank(), gas: 0 }; if (me.sky && !assist.startsWith('l')) { const t = me.sky.tgt; if (t) { b.steer = Math.max(-1, Math.min(1, (t.loc.lat - me.sky.lat) * 0.6)); b.brake = me.sky.off > 1 ? 1 : 0; } b.itemP = q.uid % 1 === 0 && Math.round(q.time / STEP) % 20 === 0; } if (me.sky?.t > 3) high = Math.min(high, me.y - me.sky.gy); return [b]; }); void real;
      assert.ok(me.ko, 'the slow one went out'); assert.ok(high > 4, `${assist} came down to ${high}`); pies += log.filter((e) => e.type === 'pie').length; hits += log.filter((e) => e.type === 'pied').length; for (const e of log) if (e.type === 'bump' || e.type === 'box' || e.type === 'coin') assert.ok(!(e.k === me && me.sky && e.late)); }
    assert.ok(pies >= 6 && hits >= 2, `${assist}: ${pies} pies, ${hits} hits`);
  }
});
test('knockout: when nobody at the controls is left, they can go straight to the end', () => {
  const r = make(TRACKS[2], (i) => (i === 9 ? { human: 0 } : {}), 10, 3), me = r.karts[9]; me.stat = { ...me.stat, speed: 0.2 }; let n = 0; while (!me.ko && n++ < 60 / STEP) { r.step([blank()]); r.events.length = 0; } assert.equal(me.ko, 10); r.ko.hurry(); drive(r, () => [blank()], 5); assert.equal(r.state, 'over'); assert.deepEqual(r.finishers.map((k) => k.rank), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});
