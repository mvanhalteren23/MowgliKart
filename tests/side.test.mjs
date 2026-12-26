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
  const def = WILDSIDE.find((t) => t.sprint), r = new Race({ def, cls: CLASSES[1], seed: 2, entries: grid() }), y0 = r.karts[0].y; finish(r); const k = r.finishers[0]; assert.equal(def.id, 'yeti2'); assert.ok(y0 - k.y > 90, `dropped ${y0 - k.y}`); assert.ok(k.finish > 35 && k.finish < 90, `took ${k.finish}`);
});
test('karts are a fifth smaller, and the slingshot ball bounces instead of chasing', () => {
  assert.equal(SIZE, 0.8); const seen = {}; for (const seed of [1, 2, 3, 4]) finish(new Race({ def: WILDSIDE[4], cls: CLASSES[1], seed, entries: grid() }), 420, (r) => { for (const e of r.events) seen[e.type] = (seen[e.type] ?? 0) + 1; }); assert.ok(seen.boing > 5, `only ${seen.boing} bounces`);
});
