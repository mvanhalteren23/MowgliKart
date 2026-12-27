import { test } from 'node:test'; import assert from 'node:assert/strict';
import { Race, blank } from '../src/sim/race.js'; import { TRACKS } from '../src/sim/tracks.js'; import { PAGES } from '../src/sim/pages.js'; import { KARTS, DRIVERS, CLASSES, ITEMS, ITEM_IDS } from '../src/sim/roster.js'; import { ARENAS, BOSSES, Battle, Hunt, brawl, flyShots } from '../src/sim/modes.js'; import { TRICKS, FUSE, swapFor } from '../src/sim/tricks.js';
const grid = (n, o = () => ({})) => Array.from({ length: n }, (_, i) => ({ kart: KARTS[i % 10], driver: DRIVERS[i % DRIVERS.length], parts: {}, ...o(i) }));
/** Some racers on a straight with nothing else going on. gaps = how far ahead of the last one each stands. */
const line = (gaps, def = TRACKS[0], more = () => ({})) => {
  const r = new Race({ def, cls: CLASSES[1], entries: grid(gaps.length, more), seed: 5 }); r.clock = -0.01; r.step([]); const T = r.track; T.boxes = []; T.rows = []; T.hazards = []; T.pads = [];
  r.karts.forEach((k, i) => { const s = 40 + gaps[i], p = T.point(s, 0); Object.assign(k, { x: p.x, y: p.y, z: p.z, a: p.a, ga: p.a, v: 28, ms: s, prog: s, item: null, roll: 0, safe: 0, boost: 0, slow: 0, spin: 0, lap: 1 }); k.loc.i = T.I(Math.round(s / T.ds)); T.locate(p.x, p.z, k.loc.i, k.loc); k.ai.use = 1e9; }); r.rankKarts(); r.events.length = 0; return r;
};
const run = (r, sec, f = () => {}) => { const seen = []; for (let i = 0; i < sec * 60; i++) { f(r, i); r.step([]); seen.push(...r.events.map((e) => ({ ...e, at: i / 60 }))); r.events.length = 0; } return seen; }, use = (r, k, it, back) => { k.item = it; k.uses = 1; r.useItem(k, back); };

test('hot potato: sticks to the racer in front, ticks, and goes off with everyone beside it', () => {
  const r = line([0, 24, 60]), [a, b, c] = r.karts; use(r, a, 'potato'); const seen = run(r, FUSE + 1.2); assert.equal(seen.find((e) => e.type === 'stuck').k, b); assert.ok(seen.filter((e) => e.type === 'tick').length > 8); const boom = seen.find((e) => e.type === 'kaboom'); assert.ok(boom && Math.abs(boom.at - FUSE - 0.65) < 0.2); assert.ok(seen.some((e) => e.type === 'spin' && e.k === b && e.why === 'potato')); assert.ok(!seen.some((e) => e.type === 'spin' && e.k === c)); assert.equal(r.bombs.length, 0);
});
test('hot potato: a bump passes it on, a bubble shakes it off, a lid sends it home', () => {
  { const r = line([0, 24, 60]), [a, b] = r.karts; use(r, a, 'potato'); run(r, 1); a.x = b.x + 1; a.z = b.z; a.y = b.y; a.path.locate(a.x, a.z, b.loc.i, a.loc); const s = run(r, 0.2); assert.equal(s.find((e) => e.type === 'passed')?.k, a); assert.equal(r.bombs[0].on, a); }
  { const r = line([0, 24]), [a, b] = r.karts; b.bubble = 9; use(r, a, 'potato'); const s = run(r, 1); assert.ok(s.some((e) => e.type === 'pop')); assert.equal(r.bombs.length, 0); }
  { const r = line([0, 24]), [a, b] = r.karts; b.lid = 9; use(r, a, 'potato'); run(r, 1); assert.equal(r.bombs[0].on, a); }
});
test('stampede: four sheep and always one open lane', () => {
  let hit = 0; const N = 60; for (let n = 0; n < N; n++) { const r = line([0, 20]); for (let i = 0; i < n; i++) r.rnd(); const [a, b] = r.karts; use(r, a, 'sheep'); const l = r.shots.map((q) => Math.round(q.lane * 10) / 10); assert.equal(l.length, 4); assert.equal(new Set(l).size, 4); if (run(r, 5).some((e) => e.type === 'spin' && e.k === b)) hit++; assert.equal(r.shots.length, 0); }
  console.log(`   caught ${hit} of ${N} times`); assert.ok(hit > N * 0.2 && hit < N * 0.85, 'neither harmless nor certain');
});
test('bees: sting whoever comes close, stop a missile, and never touch their owner', () => {
  const r = line([0, 4]), [a, b] = r.karts; use(r, a, 'bees'); const s = run(r, 1.2); assert.ok(s.some((e) => e.type === 'spin' && e.k === b && e.why === 'bee')); assert.ok(!s.some((e) => e.type === 'spin' && e.k === a)); assert.equal(a.bees, 2);
  const q = line([0, 40]), [c, d] = q.karts; use(q, d, 'bees'); use(q, c, 'missile'); const t = run(q, 5); assert.ok(t.some((e) => e.type === 'sting') && !t.some((e) => e.type === 'spin' && e.k === d)); run(q, 8); assert.equal(d.bees, 0);
});
test('time bubble: slows everybody but its owner', () => {
  const r = line([0, 12]), [a, b] = r.karts; use(r, a, 'clock'); let slow = 99, own = 99; const s = run(r, 4, () => { if (b.mud > 0) slow = Math.min(slow, b.v); if (r.domes.some((d) => d.fly <= 0 && Math.hypot(a.x - d.x, a.z - d.z) < d.r)) own = Math.min(own, a.v); }); assert.ok(s.some((e) => e.type === 'slowed' && e.k === b)); assert.ok(slow < 20, `slowest ${slow}`); assert.ok(own > 24, `owner ${own}`); run(r, 5); assert.equal(r.domes.length, 0); assert.ok(b.v > 24);
});
test('switcheroo: places really change hands, on every course and across the finish line, and nobody loses a lap', () => {
  for (const def of [...TRACKS, ...PAGES]) for (const at of [0, 'line']) { const r = line([0, 40, 90], def), T = r.track, [a, b] = r.karts; if (at) for (const k of r.karts) { const s = T.length - 60 + (k.id * 40), p = T.point(s, 0); Object.assign(k, { x: p.x, y: p.y, z: p.z, a: p.a, ga: p.a, ms: T.wrap(s), prog: s }); k.loc.i = T.I(Math.round(s / T.ds)); T.locate(p.x, p.z, k.loc.i, k.loc); }
    r.rankKarts(); if (!swapFor(r, a)) continue; const pa = a.prog, pb = swapFor(r, a).prog, o = swapFor(r, a), ox = o.x; use(r, a, 'swap'); assert.equal(a.prog, pb); assert.equal(o.prog, pa); assert.equal(a.x, ox); assert.notEqual(a.loc, o.loc); const lap = o.lap; run(r, 2); assert.ok(o.lap >= lap); const slow = T.loops.some((q) => q.s < 200) ? 0.2 : 1; /* a loop counts for only a few metres of the lap */ assert.ok(a.prog > pb + 20 * slow && o.prog > pa + 10 * slow, def.id); assert.ok(Math.abs(a.loc.lat) < a.path.limit + 1); }
  { const r = line([0, 40]), [, b] = r.karts; b.item = 'swap'; b.uses = 1; r.useItem(b); assert.equal(b.item, 'swap', 'kept when there is nobody in front'); }
});
test('the new items turn up, get used and never break a race, in every way of playing', () => {
  const got = {}, used = {}, scan = (r, max) => { let n = 0; while (r.state !== 'over' && n++ < max * 60) { r.step([]); for (const e of r.events) { if (e.type === 'item') got[e.item] = (got[e.item] ?? 0) + 1; if (e.type === 'use') used[e.item] = (used[e.item] ?? 0) + 1; } r.events.length = 0; for (const k of r.karts) assert.ok(Number.isFinite(k.x + k.y + k.z + k.v + k.prog), `${k.driver.id} is nowhere`); } return n < max * 60; };
  for (const [i, def] of [...TRACKS, ...PAGES].entries()) { const r = new Race({ def, cls: CLASSES[1], entries: grid(10), seed: 40 + i }); assert.ok(scan(r, 420), def.id); assert.ok(r.bombs.length < 6 && r.domes.length < 8); }
  for (const def of ARENAS) { const r = new Race({ def, cls: CLASSES[1], entries: grid(8), seed: 3 }); r.extra = new Battle(r); r.mind = brawl; r.fly = flyShots; assert.ok(scan(r, 200), def.id); }
  { const r = new Race({ def: TRACKS[0], cls: CLASSES[1], entries: grid(6), seed: 3 }); r.extra = new Hunt(r, BOSSES.yeti, { people: 2 }); assert.ok(scan(r, 220)); }
  console.log('   used', JSON.stringify(Object.fromEntries(TRICKS.map((t) => [t, `${used[t] ?? 0}/${got[t] ?? 0}`])))); for (const t of TRICKS) assert.ok(used[t] > 3 && used[t] > got[t] * 0.6, `${t}: ${used[t]} of ${got[t]}`); assert.equal(ITEM_IDS.length, 18); for (const t of TRICKS) assert.ok(ITEMS[t].note.length < 64);
});
