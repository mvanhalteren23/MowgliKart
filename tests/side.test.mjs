import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync } from 'node:fs';
import { Race, SIZE } from '../src/sim/race.js'; import { WILDSIDE, twin } from '../src/sim/tracks2.js'; import { TRACKS } from '../src/sim/tracks.js'; import { KARTS, DRIVERS, CLASSES } from '../src/sim/roster.js';
const grid = (over = {}, n = 10) => Array.from({ length: n }, (_, i) => ({ kart: KARTS[i % KARTS.length], driver: DRIVERS[i % DRIVERS.length], human: -1, ...(i === n - 1 ? over : {}) }));
const finish = (r, max = 420, each) => { while (r.state !== 'over' && r.time < max) { r.step([]); each?.(r); r.events.length = 0; } return r; };
const blank = () => ({ steer: 0, gas: 0, brake: 0, drift: false, item: false, look: 0, back: false });

test('every course has a second version of its own', () => {
  assert.equal(WILDSIDE.length, TRACKS.length); for (const t of TRACKS) { const w = twin(t.id); assert.ok(w, t.id); assert.equal(w.theme, t.theme); }
  assert.equal(WILDSIDE.filter((t) => t.folds?.some((f) => f.form === 'shot') || t.id === 'witch2').length, 6, 'a launch on just over half of them');
  for (const t of WILDSIDE) for (const m of ['', '_m']) assert.ok(existsSync(new URL(`../native/assets/course_${t.id}${m}.bin`, import.meta.url)), `${t.id}${m} is not baked`);
});
test('ten drivers finish every Wild Side course both ways, and fly where they should', () => {
  for (const def of WILDSIDE) for (const mirror of [false, true]) {
    let shot = 0, fly = 0, hidden = 0; const r = finish(new Race({ def, cls: CLASSES[1], seed: 5, mirror, entries: grid() }), 420, (q) => { for (const k of q.karts) { if (k.form === 'shot') shot++; if (k.form === 'plane') fly++; if (k.form === 'none') hidden++; assert.ok(Number.isFinite(k.x + k.y + k.z), def.id); } });
    assert.equal(r.finishers.filter((k) => !k.est).length, 10, def.id); const has = (f) => def.folds?.some((q) => q.form === f); assert.equal(shot > 0, !!has('shot'), def.id); assert.equal(fly > 0, !!has('plane'), def.id); assert.equal(hidden, 0, def.id);
  }
});
test('Little Driver gets round every one with no buttons at all', () => {
  for (const def of WILDSIDE) { const r = new Race({ def, cls: CLASSES[0], seed: 3, entries: grid({ human: 0, assist: 'little' }) }), me = r.karts[9]; let off = 0; while (!me.done && r.time < 420) { r.step([blank()]); if (me.fall > 0) off++; r.events.length = 0; } assert.ok(me.done, `${def.id} not finished`); assert.equal(off, 0, `${def.id} fell off`); }
});
test('the summit sprint is one run: it starts high, ends at the bottom and never comes round again', () => {
  const def = WILDSIDE.find((t) => t.id === 'yeti2'), r = new Race({ def, cls: CLASSES[1], seed: 2, entries: grid() }), y0 = r.karts[0].y; finish(r); const k = r.finishers[0]; assert.ok(def.sprint); assert.ok(y0 - k.y > 90, `dropped ${y0 - k.y}`); assert.ok(k.finish > 35 && k.finish < 90, `took ${k.finish}`);
});
test('karts are a good quarter smaller than they first were, and the slingshot ball bounces instead of chasing', () => {
  assert.equal(SIZE, 0.72); const seen = {}; for (const seed of [1, 2, 3, 4]) finish(new Race({ def: WILDSIDE[4], cls: CLASSES[1], seed, entries: grid() }), 420, (r) => { for (const e of r.events) seen[e.type] = (seen[e.type] ?? 0) + 1; }); assert.ok(seen.boing > 5, `only ${seen.boing} bounces`);
});
test('swapping places with someone in mid-launch never spoils the race', () => {
  const def = WILDSIDE.find((t) => t.id === 'surf2'); let swaps = 0, mended = 0; for (const seed of [5, 6, 7]) { const r = finish(new Race({ def, cls: CLASSES[1], seed, entries: grid() }), 420, (q) => { for (const e of q.events) { if (e.type === 'swapped') swaps++; if (e.type === 'mend') mended++; } }); assert.equal(r.finishers.filter((k) => !k.est).length, 10); }
  assert.equal(mended, 0); assert.ok(swaps > 0);
});
test('a kart whose numbers go wrong is put back on the road and the race goes on', () => {
  const r = new Race({ def: TRACKS[0], cls: CLASSES[1], seed: 1, entries: grid() }); for (let i = 0; i < 900; i++) r.step([]); r.karts[3].x = NaN; r.karts[3].v = NaN; for (let i = 0; i < 30; i++) r.step([]); for (const k of r.karts) assert.ok(Number.isFinite(k.x + k.v + k.prog), String(k.id)); finish(r); assert.equal(r.finishers.filter((k) => !k.est).length, 10);
});
test('drifting on a pad: the side is locked as the button goes down, it starts at once, and nothing the stick does turns it round', () => {
  const run = (steer, held) => { const r = new Race({ def: TRACKS[1], cls: CLASSES[1], entries: grid({ human: 0 }, 1) }); r.clock = -0.01; r.step([blank()]); const k = r.karts[0], T = r.track, p = T.point(60, 0); Object.assign(k, { x: p.x, z: p.z, y: p.y, a: p.a, ga: p.a, v: r.cls.speed * 0.9, ms: 60, prog: 60 }); k.loc = { i: T.I(Math.round(60 / T.ds)), s: 60, lat: 0, a: p.a }; const a0 = k.a, o = { t: null, turn: [], sides: new Set(), all: [] }; for (let i = 0; i < 70; i++) { r.step([{ ...blank(), gas: 1, steer: steer(i / 60), drift: i / 60 < held, driftP: i === 0 }]); if (k.drift && o.t === null) { o.t = i / 60; o.a = k.a; } if (k.drift) o.sides.add(k.drift); o.all.push(Math.atan2(Math.sin(a0 - k.a), Math.cos(a0 - k.a))); if (o.t !== null) o.turn.push(Math.abs(Math.atan2(Math.sin(k.a - o.a), Math.cos(k.a - o.a)))); } void a0; return o; };
  assert.equal(run(() => 0.8, 0.1).t, null, 'a tap only hops'); 
  for (const side of [1, -1]) for (const later of [0, -0.4, -1]) for (const when of [0.04, 0.1, 0.2, 0.5]) { const q = run((t) => side * (t < when ? 0.7 : later), 2); assert.deepEqual([...q.sides], [side], `locked ${side}, then ${later} after ${when}`); assert.ok(q.all[55] * side > 0.25, `turned ${q.all[55].toFixed(2)}`); for (let i = 12; i < 56; i++) assert.ok((q.all[i] - q.all[i - 1]) * side > 0, 'never turns the other way'); }
  assert.deepEqual([...run((t) => (t < 0.3 ? 0 : -0.8), 2).sides], [-1], 'button first, stick after');
  const d = run(() => 0.7, 2); assert.ok(d.t < 0.13, `started after ${d.t}`); assert.ok(d.turn[9] < 0.32, `turned ${d.turn[9]} in the first sixth of a second`); assert.ok(d.turn[42] > 0.6, `only ${d.turn[42]}`);
});
