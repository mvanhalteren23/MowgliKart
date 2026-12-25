// Draw your own course: any loop a child draws has to end up as a road that ten karts can race on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { encode, decode, course, doodle, rename, nameOf } from '../src/sim/draw.js';
import { Track } from '../src/sim/track.js';
import { faults } from '../src/sim/sketch.js';
import { Race, blank } from '../src/sim/race.js';
import { KARTS, DRIVERS, CLASSES } from '../src/sim/roster.js';
const loop = (f, n = 90) => Array.from({ length: n }, (_, i) => f((i / n) * 6.2832).map((v) => 200 + v * 100));
const SHAPES = { circle: loop((t) => [Math.cos(t), Math.sin(t)]), eight: loop((t) => [Math.sin(t), Math.sin(t * 2) * 0.55]), star: loop((t) => { const q = 1 + 0.45 * Math.cos(5 * t); return [Math.cos(t) * q, Math.sin(t) * q]; }), square: loop((t) => { const m = Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))); return [Math.cos(t) / m, Math.sin(t) / m]; }), sliver: loop((t) => [Math.cos(t) * 2, Math.sin(t) * 0.1]), clover: loop((t) => [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t)], 120), open: loop((t) => [Math.cos(t * 0.8), Math.sin(t * 0.8)]) };

test('a drawing survives being turned into a link and back', () => { const c = encode(SHAPES.star, 37), d = decode(c); assert.match(c, /^[\w-]{130}$/); assert.equal(d.name, 37); assert.equal(d.pts.length, 48); assert.equal(rename(c, 37), c); assert.deepEqual(decode(rename(c, 200)).pts, d.pts); assert.equal(course(c), course(c)); });
test('nonsense links are turned away', () => { for (const s of ['', 'hello', null, undefined, 42, 'A'.repeat(129), '!'.repeat(130), '<img src=x>'.padEnd(130, 'x')]) assert.equal(decode(s), null); assert.ok(course('A'.repeat(130)).why, 'a dot is not a course'); assert.equal(encode([[1, 1], [2, 2]]), null); assert.equal(new Set(Array.from({ length: 256 }, (_, i) => nameOf(i))).size, 256); });
for (const [n, pts] of Object.entries(SHAPES)) test(`drawn ${n}: becomes a sound road and ten karts finish on it, both ways round`, () => {
  const { def, why } = course(encode(pts, 5)); assert.ok(def, why); for (const mirror of [false, true]) { const T = new Track(def, mirror); assert.deepEqual(faults(T, { grade: 0.37 }), []); assert.ok(T.length > 850 && T.length < 2700, `${T.length}`);
    const r = new Race({ def, mirror, cls: CLASSES[1], seed: 3, laps: 3, entries: Array.from({ length: 10 }, (_, i) => ({ kart: KARTS[i], driver: DRIVERS[i], human: -1 })) }); while (r.state !== 'over' && r.time < 400) { r.step([blank()]); r.events.length = 0; } assert.equal(r.finishers.filter((k) => !k.est).length, 10); }
});
test('eighty surprise drawings all work, with water to sail and a gap to fly nearly every time', () => { let folds = 0; for (let i = 0; i < 80; i++) { const { def, why } = course(doodle(i * 7919)); assert.ok(def, `${i}: ${why}`); folds += def.folds.length; } assert.ok(folds > 120, `${folds}`); });
