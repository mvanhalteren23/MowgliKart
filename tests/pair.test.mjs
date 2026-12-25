// Knockout drives and two in a kart.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, pageById } from '../src/sim/pages.js';
import { Race, blank, STEP } from '../src/sim/race.js';
import { KARTS, DRIVERS, CLASSES } from '../src/sim/roster.js';
import { ROUTES, begin, cuts, cutNow, settle, places, pack, unpack } from '../src/sim/knockout.js';
import { pair, couples, swapped, LEAN } from '../src/sim/pair.js';
const field = (duo, me) => Array.from({ length: duo ? 8 : 10 }, (_, i) => ({ kart: KARTS[i], driver: DRIVERS[i], human: -1, ...(duo ? { duo: true, cop: true, mate: DRIVERS[i + 8] } : {}), ...(i === 7 ? me : {}) }));
const stage = (ko, cls, seed) => { const l = ko.legs[ko.i]; return new Race({ def: pageById(l.page), cls, entries: ko.grid, seed, order: [l.chapter], laps: 1, cut: cutNow(ko) ?? 1, roll: ko.i > 0 }); };
const run = (r, ins = [], each) => { let t = 0; while (r.state !== 'over' && t < 260) { r.step(ins); t += STEP; each?.(r); r.events.length = 0; } return t; };

test('every drive visits five real pages and chapters', () => { for (const q of ROUTES) for (let n = 0; n < 5; n++) { const ko = begin(q, PAGES); assert.equal(ko.legs.length, 5); assert.equal(new Set(ko.legs.map((l) => l.page)).size, 5); for (const l of ko.legs) assert.ok(pageById(l.page).chapters[l.chapter], q.id); } });

for (const duo of [false, true]) for (const cls of CLASSES) test(`knockout ${cls.id}${duo ? ', two to a kart' : ''}: karts drop out page by page until one wins`, () => {
  for (const q of ROUTES.slice(0, 3)) { const ko = begin(q, PAGES); ko.grid = field(duo); ko.size = ko.grid.length; let total = 0, last;
    for (let i = 0; i < 5; i++) { const r = stage(ko, cls, 11 + i), n = r.karts.length; if (i) { assert.equal(r.state, 'race'); assert.ok(r.karts.every((k) => k.v > 0), 'rolls straight on'); } const t = run(r); assert.ok(t < 130, `${q.id} page ${i + 1} took ${t}`); total += t; last = settle(ko, r); assert.equal(last.on.length, i < 4 ? cuts(ko.size)[i] : 2); assert.equal(last.on.length + last.off.length, n); assert.ok(last.on.every((k, j) => !j || k.rank > last.on[j - 1].rank)); }
    assert.ok(total > 150 && total < 420, `${q.id} ${total}`); assert.equal(places(ko, last.on).length, ko.size); }
});

test('coins and items ride along to the next page, and a drive survives being saved', () => {
  const ko = begin(ROUTES[0], PAGES); ko.grid = field(true, { human: 0, mh: 1, cop: false, assist: 'little' }); ko.size = 8; const r = stage(ko, CLASSES[0], 3); run(r); for (const k of r.karts) { k.coins = 7; k.keep = ['hen', 1]; k.item2 = 'snow'; k.uses2 = 1; } settle(ko, r);
  const back = unpack(JSON.parse(JSON.stringify(pack(ko))), KARTS, DRIVERS); assert.equal(back.grid.length, 6); const n = stage(back, CLASSES[0], 4); for (const k of n.karts) { assert.equal(k.coins, 7); assert.equal(k.item, 'hen'); assert.equal(k.item2, 'snow'); assert.ok(k.mate?.name && k.duo); }
});

test('a player who does nothing is knocked out, and the page ends without them', () => { const ko = begin(ROUTES[0], PAGES); ko.grid = field(false, { human: 0 }); ko.size = 10; const r = stage(ko, CLASSES[1], 5); assert.ok(run(r, [blank()]) < 130); const { off } = settle(ko, r); assert.ok(off.some((k) => k.human === 0)); });
test('a small child with full help gets through the first page most times', () => { let ok = 0; for (let i = 0; i < 6; i++) { const ko = begin(ROUTES[i % 3], PAGES); ko.grid = field(false, { human: 0, assist: 'little' }); ko.size = 10; const r = stage(ko, CLASSES[0], 20 + i); run(r, [{ ...blank(), itemP: true }]); if (settle(ko, r).on.some((k) => k.human === 0)) ok++; } assert.ok(ok >= 4, `${ok} of 6`); });

const one = (over = {}) => { const r = new Race({ def: PAGES[0], cls: CLASSES[1], entries: [{ kart: KARTS[0], driver: DRIVERS[0], mate: DRIVERS[1], duo: true, human: 0, mh: 1, assist: 'none', ...over }, { kart: KARTS[1], driver: DRIVERS[2], human: -1 }], seed: 2 }); while (r.state === 'count') r.step([blank()]); return r; };
test('the driver drives and the partner throws', () => { const a = { ...blank(), steer: 0.5, gas: 1, itemP: true, drift: true }, b = { ...blank(), steer: -1, gas: 0, itemP: false, brake: 1, driftP: true }, o = pair(a, b); assert.equal(o.steer, 0.5); assert.equal(o.gas, 1); assert.equal(o.brake, 0); assert.equal(o.itemP, false); assert.equal(o.aim, -1); assert.equal(o.swapP, true); assert.equal(pair(b, a).itemP, true); });
test('two items are held, used one after the other, and can be swapped', () => { const r = one(), k = r.karts[0]; k.item = 'soda'; k.uses = 1; k.item2 = 'hen'; k.uses2 = 1; r.step([{ ...blank(), gas: 1, swapP: true }]); assert.deepEqual([k.item, k.item2], ['hen', 'soda']); r.step([{ ...blank(), gas: 1, itemP: true }]); r.step([{ ...blank(), gas: 1 }]); assert.deepEqual([k.item, k.item2], ['soda', null]); });
test('leaning aims a throw to that side, the same side the kart would turn to', () => {
  const side = (aim) => { const r = one(), k = r.karts[0]; for (let i = 0; i < 40; i++) r.step([{ ...blank(), gas: 1, aim }]); k.item = 'snow'; k.uses = 1; r.step([{ ...blank(), gas: 1, aim, itemP: true }]); return r.shots.find((q) => q.by === k).vl; };
  const turn = (steer) => { const r = one(), k = r.karts[0], l0 = k.loc.lat; for (let i = 0; i < 50; i++) r.step([{ ...blank(), gas: 1, steer }]); return k.loc.lat - l0; }; for (const d of [-1, 1]) assert.ok(side(d) * turn(d) > 0, `aim ${side(d)} turn ${turn(d)}`); assert.ok(Math.abs(side(0)) < Math.abs(side(1)) / 3);
});
test('leaning into a drift charges it faster', () => { const t = (aim) => { const r = one(), k = r.karts[0]; for (let i = 0; i < 120; i++) r.step([{ ...blank(), gas: 1 }]); r.step([{ ...blank(), gas: 1, steer: 1, drift: true, driftP: true, aim }]); for (let i = 0; i < 34; i++) r.step([{ ...blank(), gas: 1, steer: 1, drift: true, aim }]); return k.driftT; }; assert.ok(t(0) > 0); assert.ok(t(1) > t(0) * (1 + LEAN * 0.5), `${t(1)} ${t(0)}`); assert.ok(Math.abs(t(-1) - t(0)) < 0.05); });
test('changing places needs both, once per hold', () => { const c = {}, y = { look: true }, n = { look: false }; let k = 0; for (let i = 0; i < 60; i++) if (swapped(c, y, n, STEP)) k++; assert.equal(k, 0); for (let i = 0; i < 90; i++) if (swapped(c, y, y, STEP)) k++; assert.equal(k, 1); swapped(c, n, y, STEP); for (let i = 0; i < 90; i++) if (swapped(c, y, y, STEP)) k++; assert.equal(k, 2); });
test('a computer partner throws the second item by itself', () => { const r = one({ mh: undefined, cop: true, assist: 'little' }); let n = 0; for (let i = 0; i < 60 * 40; i++) { if (!r.karts[0].item2) { r.karts[0].item2 = 'soda'; r.karts[0].uses2 = 1; } r.step([blank()]); n += r.events.filter((e) => e.type === 'cop').length; r.events.length = 0; } assert.ok(n >= 4, `${n} throws`); });
test('rivals pair up with nobody left over or doubled', () => { const l = couples(DRIVERS.slice(0, 14)); assert.equal(l.length, 7); assert.equal(new Set(l.flat()).size, 14); assert.equal(couples(DRIVERS.slice(0, 5)).length, 2); });
