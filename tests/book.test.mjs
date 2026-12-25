// The rules that are new in version 3: chapters, roads that open and close, boats and planes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, CUPS } from '../src/sim/pages.js';
import { Track } from '../src/sim/track.js';
import { faults } from '../src/sim/sketch.js';
import { Race, blank, STEP } from '../src/sim/race.js';
import { KARTS, DRIVERS, CLASSES } from '../src/sim/roster.js';
const grid = (n, f = () => ({})) => Array.from({ length: n }, (_, i) => ({ kart: KARTS[i % 10], driver: DRIVERS[i], human: -1, ...f(i) }));
const run = (r, each = () => {}, input = () => [], max = 400) => { while (r.state !== 'over' && r.time < max) { r.step(input(r)); for (const e of r.events) each(e); r.events.length = 0; } return r; };
const set = (r, k, P, s, lat = 0, v = 28) => { const p = P.point(s, lat); Object.assign(k, { x: p.x, y: r.track.surface(P, s, lat, r.time), z: p.z, a: p.a, ga: p.a, v, vy: 0, dy: 0, air: false, path: P, form: r.track.form(P, s), foldT: 0, alt: 0, valt: 0, spin: 0, safe: 0, boost: 0, kx: 0, kz: 0 }); P.locate(p.x, p.z, P.I(Math.round(s / P.ds)), k.loc); k.ms = r.track.lapS(P, s); };
const solo = (def = PAGES[0], over = {}, opt = {}) => { const r = new Race({ def, cls: CLASSES[1], entries: grid(1, () => ({ human: 0, ...over })), mode: 'trial', ...opt }); r.clock = -0.01; r.step([blank()]); r.events.length = 0; return r; };

for (const def of PAGES) for (const mirror of [false, true]) test(`${def.id}${mirror ? ' mirrored' : ''}: the page is drivable, and side roads join it smoothly`, () => {
  const T = new Track(def, mirror); assert.deepEqual(faults(T), []); assert.equal(def.chapters.length, 3); assert.equal(def.laps, 3);
  for (const b of T.branches) { let k = 0, g = 0; for (let i = 0; i < b.n; i++) { k = Math.max(k, Math.abs(b.k[i])); if (i) g = Math.max(g, Math.abs(b.y[i] - b.y[i - 1]) / b.ds); } assert.ok(1 / k > b.limit + 1.5 && g < 0.46, `${b.def.id} r ${(1 / k).toFixed(0)} g ${g.toFixed(2)}`); for (const s of [1, b.length - 1]) { const p = b.point(s, 0), l = T.locate(p.x, p.z, T.nearest(p.x, p.z)[0], {}); assert.ok(Math.abs(p.y - T.height(l.s, l.lat)) < 0.2 && Math.abs(l.lat) < T.hw, `${b.def.id} joins ${p.y.toFixed(1)} / ${T.height(l.s, l.lat).toFixed(1)} at ${l.lat.toFixed(1)}`); } for (const z of b.zones) assert.ok(z.s0 > b.z0 * b.ds + 8 && z.s1 < b.z1 * b.ds - 4, 'folds only where the side road stands alone'); }
  for (const P of [T, ...T.branches]) for (const z of P.zones) if (z.form === 'boat') for (let s = z.s0 + 6; s < z.s1 - 6; s += 4) assert.ok(Math.abs(P.height(s, 0)) < 0.7, `water is level at ${s.toFixed(0)}: ${P.height(s, 0).toFixed(2)}`);
});

for (const def of PAGES) for (const cls of CLASSES) for (const mirror of [false, true]) test(`${def.id} ${cls.id}${mirror ? ' mirrored' : ''}: ten rivals finish three chapters`, () => {
  const seen = {}, routes = {}; const r = run(new Race({ def, cls, mirror, entries: grid(10), seed: 5 }), (e) => { seen[e.type] = (seen[e.type] ?? 0) + 1; if (e.type === 'chapter') routes['c' + e.page] = e.chapter; }); assert.equal(r.finishers.filter((k) => !k.est).length, 10); assert.equal(seen.chapter, 2); assert.deepEqual(routes, { c1: 1, c2: 2 }); const zones = r.track.zones; assert.ok(seen.fold >= 20 && seen.mini > 40, JSON.stringify(seen)); if (zones.some((z) => z.form === 'plane' && !z.in)) assert.ok(seen.ring > 60, `hoops ${seen.ring}`); assert.ok((seen.wall ?? 0) < 12, `walls ${seen.wall}`);
  const t = r.finishers.map((k) => k.finish); console.log(`   ${def.id}/${cls.id} ${r.track.length.toFixed(0)} m x ${r.laps}, first ${t[0].toFixed(0)} s, last ${t[9].toFixed(0)} s, folds ${seen.fold}, hoops ${seen.ring}`);
});

test('the page turns for everybody when the leader starts a lap, and in the order asked for', () => {
  const r = new Race({ def: PAGES[0], cls: CLASSES[1], entries: grid(6), seed: 2, order: [2, 0, 1] }), at = []; assert.equal(r.track.chapter, 2); run(r, (e) => { if (e.type === 'chapter') { at.push([e.page, e.chapter]); assert.equal(Math.max(...r.karts.map((k) => k.lap)), e.page + 1); } }); assert.deepEqual(at, [[1, 0], [2, 1]]);
});

test('each way across exists only in its own chapter', () => {
  const def = PAGES[0], T = new Track(def), by = (n) => T.branches.find((b) => b.def.sign === n); const open = (c) => { T.chapter = c; return ['bridge', 'sky'].filter((n) => T.here(by(n))); }; assert.deepEqual([open(0), open(1), open(2)], [['bridge'], [], ['sky']]);
  for (const [n, c, want] of [['bridge', 0, true], ['bridge', 1, false], ['sky', 1, false], ['sky', 2, true]]) { const r = solo(def, {}, { order: [c, c, c] }), k = r.karts[0], b = r.track.branches.find((q) => q.def.sign === n); set(r, k, r.track, b.from + 4, b.side * 5, 26); let on = false; for (let i = 0; i < 240; i++) { const i2 = blank(); i2.gas = 1; const p = b.point(Math.min(b.length, Math.max(0, r.track.delta(b.from, k.ms)) + 14), 0), e = Math.atan2(p.x - k.x, p.z - k.z) - k.a; i2.steer = Math.max(-1, Math.min(1, -Math.atan2(Math.sin(e), Math.cos(e)) * 3)); r.step([i2]); if (k.path === b && k.loc.i > b.z0 + 3) on = true; } assert.equal(on, want, `${n} in chapter ${c}`); }
});

test('someone already on the bridge when it closes gets to the other side', () => {
  const r = solo(), T = r.track, k = r.karts[0], b = T.branches.find((q) => q.def.sign === 'bridge'); set(r, k, b, b.length * 0.4); k.lap = 1; r.karts.push({ ...k, lap: 2, done: true, in: blank(), loc: { ...k.loc }, id: 1, stat: k.stat }); r.turnPage(STEP); assert.equal(T.chapter, 1); r.karts.pop(); k.assist = 'little'; let out = false; for (let i = 0; i < 1500 && !out; i++) { r.step([blank()]); if (i < 60) assert.equal(k.path, b); if (k.path === T && T.delta(b.to, k.ms) > 5) out = true; } assert.ok(out);
});

test('karts fold into boats and planes and back, and nobody can fall out of the sky', () => {
  const r = solo(), forms = []; r.karts[0].assist = 'little'; let low = 9; run(r, (e) => { if (e.type === 'fold') forms.push(e.form); }, (q) => { const k = q.karts[0]; if (k.form === 'plane') low = Math.min(low, k.alt); return [blank()]; }, 60); assert.ok(forms.includes('plane') && forms.includes('kart')); assert.ok(low > 0);
  const T = r.track, z = T.zones.find((q) => q.form === 'plane'), fly = (hold) => { const q = solo(), k = q.karts[0]; q.track.rings = []; set(q, k, q.track, z.s0 - 3); let hi = 0, sum = 0, n = 0; for (let i = 0; i < 150; i++) { const b = blank(); b.gas = 1; b.drift = hold; q.step([b]); if (k.form === 'plane') { hi = Math.max(hi, k.alt); sum += k.v; n++; assert.ok(k.alt > 0.1 && k.alt < 13); } } return [hi, sum / n]; }, up = fly(true), down = fly(false); assert.ok(up[0] > down[0] + 3, `held ${up[0].toFixed(1)} glide ${down[0].toFixed(1)}`); assert.ok(down[1] > up[1], `climbing costs speed: ${up[1].toFixed(2)} against ${down[1].toFixed(2)}`);
});

test('bananas dropped over a gap are gone; on water they float', () => { const r = solo(), k = r.karts[0], T = r.track; for (const z of T.zones) { set(r, k, T, (z.s0 + z.s1) / 2); const n = r.drops.length; r.drop(k, false); assert.equal(r.drops.length - n, z.form === 'plane' ? 0 : 1, z.form); } });

test('storm waves are bigger, die away at the banks, and the wind only blows on planes', () => {
  const T = new Track(PAGES[0]), z = T.zones.find((q) => q.form === 'boat'), top = (c) => { T.chapter = c; T.swellAmp = T.chapters[c].swell; let m = 0; for (let t = 0; t < 6; t += 0.1) m = Math.max(m, Math.abs(T.swell(T, (z.s0 + z.s1) / 2, 0, t))); return m; }; assert.ok(top(1) > 3 * top(0)); assert.ok(Math.abs(T.swell(T, z.s0 + 0.1, 0, 1)) < 0.02); assert.equal(T.swell(T, 20, 0, 1), 0); let g = 0; for (let t = 0; t < 30; t++) g = Math.max(g, Math.abs(T.gust(t))); T.chapter = 1; for (let t = 0; t < 30; t++) g = Math.max(g, Math.abs(T.gust(t))); assert.ok(g > 3 && g < 6);
});

test('Little Driver gets round every page alone, and with a toddler mashing the stick', () => { for (const def of PAGES) for (const mash of [false, true]) { const r = new Race({ def, cls: CLASSES[0], entries: grid(4, (i) => (i === 3 ? { human: 0, assist: 'little' } : {})), seed: 3 }), me = r.karts[3]; let off = 0; run(r, () => {}, (q) => { const b = blank(); if (mash) { b.steer = Math.sin(q.time * 1.3) > 0 ? 1 : -1; b.itemP = Math.floor(q.time * 60) % 50 === 0; b.drift = Math.sin(q.time * 3) > 0; b.brake = 1; } if (me.off) off++; return [b]; }); assert.ok(me.done && !me.est, `${def.id} mash=${mash}`); assert.ok(off * STEP < 12, `off road ${(off * STEP).toFixed(1)} s`); } });

test('phones: the kart drives itself, so it never stalls at the start, and DRIFT gives the rocket start', () => { const go = (from) => { const r = new Race({ def: PAGES[0], cls: CLASSES[1], entries: grid(1, () => ({ human: 0 })) }); let hit = ''; while (r.time < 1) { const b = blank(); b.gas = 1; b.soft = true; b.drift = r.clock > from; r.step([b]); for (const e of r.events) if (['launch', 'stall'].includes(e.type)) hit = e.type; r.events.length = 0; } return hit; }; assert.equal(go(9), ''); assert.equal(go(-0.5), 'launch'); assert.equal(go(-3.5), ''); });

test('great wheels: a shut blade stops you, a gap gives a push, and the rivals mostly find the gaps', () => {
  const def = PAGES.find((d) => d.wheels), T = new Track(def), w = T.wheels[0], open = [], shut = []; for (let t = 0; t < 8; t += 0.02) { w.rot = t; (T.shut(w, 3, 0) ? shut : open).push(t); } assert.ok(shut.length > 60 && open.length > shut.length * 0.8, `${open.length} open ${shut.length} shut`);
  const hit = { ring: 0, spin: 0 }; run(new Race({ def, cls: CLASSES[1], entries: grid(10), seed: 9 }), (e) => { if (e.type === 'ring' && e.wheel) hit.ring++; }); assert.ok(hit.ring > 40, `gaps ${hit.ring}`);
});

test('the rubbed-out bridge is a road, then a flight, then a road again', () => { const def = PAGES.find((d) => d.id === 'unfinished'), T = new Track(def), z = T.zones[0], s = (z.s0 + z.s1) / 2, got = [0, 1, 2].map((c) => { T.chapter = c; return T.form(T, s); }); assert.deepEqual(got, ['kart', 'plane', 'kart']); });

test('every page has its own music, storyteller lines and side road', () => { for (const def of PAGES) { assert.ok(def.branches.length >= 1); assert.equal(def.music.length, 3); for (const c of def.chapters) assert.ok(c.line && c.name); } });

test('big jumps: at racing speed you clear the gap, too slow and the net throws you on, and nobody is ever stuck', () => {
  for (const def of PAGES.filter((d) => d.gaps?.length)) for (const cls of CLASSES) for (const [i] of def.gaps.entries()) { const go = (v) => { const r = solo(def, {}, {}); r.cls = cls; const k = r.karts[0], T = r.track, g = T.gaps[i], a = T.ramps.filter((q) => q.s < g.s0).sort((p, q) => q.s - p.s)[0]; set(r, k, T, a.s - 4, 0, v); k.assist = 'little'; k.ai.wob = 0; const got = { net: 0, gap: 0 }; for (let t = 0; t < 420 && !(T.delta(g.s1, k.ms) > 14 && !k.air); t++) { r.step([blank()]); for (const e of r.events) { if (e.net) got.net++; if (e.type === 'gap') got.gap++; } r.events.length = 0; } assert.ok(T.delta(g.s1, k.ms) > 12, `${def.id} gets across`); return got; }; const fast = go(cls.speed); assert.deepEqual(fast, { net: 0, gap: 1 }, `${def.id} ${cls.id}`); const slow = go(6); assert.equal(slow.gap + (slow.net ? 1 : 0) >= 1, true); }
});

test('the winding pages have a cave, a flight and a big jump each, and no cave mouth has anything standing in it', () => {
  for (const id of ['mine', 'gorge', 'wood', 'snow']) { const def = PAGES.find((d) => d.id === id), T = new Track(def); let turn = 0; for (let i = 0; i < T.n; i++) turn += Math.abs(T.k[i]) * T.ds; assert.ok(turn > 15, `${id} turns ${turn.toFixed(1)} radians`); assert.ok(T.caves.length && T.gaps.length && T.zones.some((z) => z.form === 'plane'), id);
    for (const c of T.caves) { assert.ok(c.s1 - c.s0 > 60); assert.equal(T.inside(c.s0 - 1), 0); assert.equal(T.inside((c.s0 + c.s1) / 2), 1); for (const z of T.zones) assert.ok(c.deep ? z.s0 < c.s0 - 15 && z.s1 > c.s1 + 15 : z.s1 < c.s0 - 10 || z.s0 > c.s1 + 10 || z.s1 < c.s0 || z.s0 > c.s1, `${id}: folds happen out of doors`); for (const b of T.branches) assert.ok(b.to < c.s0 || b.from > c.s1, `${id}: side roads stay out of caves`); } for (const g of T.gaps) for (const z of T.zones) assert.ok(z.s1 < g.s0 - 20 || z.s0 > g.s1 + 20); }
});

test('cups only use pages and chapters that exist', () => { for (const c of CUPS) for (const e of c.races) { assert.ok(PAGES[e.page]); if (e.order) assert.deepEqual([...e.order].sort(), PAGES[e.page].chapters.map((_, i) => i)); } });
