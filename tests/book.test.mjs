// The rules that are new in version 3: chapters, roads that open and close, boats and planes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, CUPS, ONEWAY } from '../src/sim/pages.js';
import { Track } from '../src/sim/track.js';
import { wrong } from '../native/tools/pages.mjs';
import { Race, blank, STEP } from '../src/sim/race.js';
import { KARTS, DRIVERS, CLASSES } from '../src/sim/roster.js';
const grid = (n, f = () => ({})) => Array.from({ length: n }, (_, i) => ({ kart: KARTS[i % 10], driver: DRIVERS[i], human: -1, ...f(i) }));
const run = (r, each = () => {}, input = () => [], max = 400) => { while (r.state !== 'over' && r.time < max) { r.step(input(r)); for (const e of r.events) each(e); r.events.length = 0; } return r; };
const set = (r, k, P, s, lat = 0, v = 28) => { const p = P.point(s, lat); Object.assign(k, { x: p.x, y: r.track.surface(P, s, lat, r.time), z: p.z, a: p.a, ga: p.a, v, vy: 0, dy: 0, air: false, path: P, form: r.track.form(P, s), foldT: 0, alt: 0, valt: 0, spin: 0, safe: 0, boost: 0, kx: 0, kz: 0 }); P.locate(p.x, p.z, P.I(Math.round(s / P.ds)), k.loc); k.ms = r.track.lapS(P, s); };
const solo = (def = PAGES[0], over = {}, opt = {}) => { const r = new Race({ def, cls: CLASSES[1], entries: grid(1, () => ({ human: 0, ...over })), mode: 'trial', ...opt }); r.clock = -0.01; r.step([blank()]); r.events.length = 0; return r; };

for (const def of PAGES) for (const mirror of [false, true]) test(`${def.id}${mirror ? ' mirrored' : ''}: the page is drivable, and side roads join it smoothly`, () => {
  const T = new Track(def, mirror); assert.deepEqual(wrong(T), []); assert.equal(def.chapters.length, 3); assert.equal(def.laps, def.sprint ? 1 : 3); /* a journey is driven once */
  for (const b of T.branches) { if (b.loft) continue; /* you are thrown up onto those */ let k = 0, g = 0; for (let i = 0; i < b.n; i++) { k = Math.max(k, Math.abs(b.k[i])); if (i) g = Math.max(g, Math.abs(b.y[i] - b.y[i - 1]) / b.ds); } assert.ok(1 / k > b.limit + 1.5 && g < 0.46, `${b.def.id} r ${(1 / k).toFixed(0)} g ${g.toFixed(2)}`); for (const s of [1, b.length - 1]) { const p = b.point(s, 0), l = T.locate(p.x, p.z, T.nearest(p.x, p.z)[0], {}); assert.ok(Math.abs(p.y - T.height(l.s, l.lat)) < 0.2 && Math.abs(l.lat) < T.hw, `${b.def.id} joins ${p.y.toFixed(1)} / ${T.height(l.s, l.lat).toFixed(1)} at ${l.lat.toFixed(1)}`); } for (const z of b.zones) assert.ok(z.s0 > b.z0 * b.ds + 8 && z.s1 < b.z1 * b.ds - 4, 'folds only where the side road stands alone'); }
  for (const P of [T, ...T.branches]) for (const z of P.zones) if (z.form === 'boat') { const river = P.height(z.s0 + 6, 0) > 3; for (let s = z.s0 + 6; s < z.s1 - 6; s += 4) if (river) assert.ok(P.height(s + 4, 0) < P.height(s, 0) + 0.05 && P.height(s, 0) - P.height(s + 4, 0) < 1, `a river runs downhill at ${s.toFixed(0)}`); else assert.ok(Math.abs(P.height(s, 0)) < 0.7, `water is level at ${s.toFixed(0)}: ${P.height(s, 0).toFixed(2)}`); }
});

for (const def of PAGES) for (const cls of CLASSES) for (const mirror of [false, true]) test(`${def.id} ${cls.id}${mirror ? ' mirrored' : ''}: ten rivals finish three chapters`, () => {
  const seen = {}, routes = {}; const r = run(new Race({ def, cls, mirror, entries: grid(10), seed: 5 }), (e) => { seen[e.type] = (seen[e.type] ?? 0) + 1; if (e.type === 'chapter') routes['c' + e.page] = e.chapter; }); assert.equal(r.finishers.filter((k) => !k.est).length, 10); assert.equal(seen.chapter, 2); assert.deepEqual(routes, { c1: 1, c2: 2 }); const F = def.folds.filter((f) => f.form !== 'none'), z = F.length - F.filter((f) => F.some((q) => q !== f && Math.abs(q.b - f.a) < 1e-3)).length / 2; /* two shapes back to back share one change */ assert.ok((seen.fold ?? 0) >= z * 16 * def.laps && seen.mini > (def.sprint ? 14 : 40), JSON.stringify(seen)); if (def.hoops.length) assert.ok(seen.ring > (def.sprint ? 14 : 40), `hoops ${seen.ring}`); assert.ok((seen.wall ?? 0) < 32, `walls ${seen.wall}`);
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

test('cups only use pages and chapters that exist', () => { for (const c of CUPS) for (const e of c.races) { assert.ok(PAGES[e.page]); if (e.order) assert.deepEqual([...e.order].sort(), PAGES[e.page].chapters.map((_, i) => i)); } });

test('Helper goes by itself in the book too: boats, planes and all', () => { for (const def of PAGES) for (const mash of [false, true]) { const r = new Race({ def, cls: CLASSES[0], entries: grid(4, (i) => (i === 3 ? { human: 0, assist: 'smart' } : {})), seed: 3 }), me = r.karts[3]; run(r, () => {}, (q) => { const b = blank(); if (mash) { b.steer = Math.sin(q.time * 1.3) > 0 ? 1 : -1; b.brake = 1; } return [b]; }); assert.ok(me.done && !me.est, `${def.id} mash=${mash} got to ${(me.prog / r.track.length).toFixed(2)}`); } });

test('the seven later pages are all different, and each twists and climbs more than any of the ten first courses', async () => {
  const { TRACKS } = await import('../src/sim/tracks.js'), { lively } = await import('../native/tools/pages.mjs'), plain = TRACKS.map((t) => lively(new Track({ ...t, hills: [], wide: [] }))), turns = Math.max(...plain.map((v) => v.turns)), climb = Math.max(...plain.map((v) => v.climb)), more = PAGES.slice(1, 8); assert.equal(more.length, 7); assert.equal(new Set(more.map((p) => p.theme)).size, 7); assert.equal(new Set(more.flatMap((p) => p.chapters.map((c) => c.name))).size, 21);
  for (const p of more) { const v = lively(new Track(p)); assert.ok(v.turns > turns, `${p.id} turns ${v.turns.toFixed(2)} against ${turns.toFixed(2)}`); assert.ok(v.climb > climb, `${p.id} climbs ${v.climb.toFixed(0)} against ${climb.toFixed(0)}`); }
});
test('the second half of the book: nine more pages, no two alike, some of them journeys from one place to another', () => {
  const more = PAGES.slice(8); assert.equal(more.length, 9); assert.equal(new Set(PAGES.map((p) => p.theme)).size, 17); assert.equal(new Set(PAGES.flatMap((p) => p.chapters.map((c) => c.name))).size, 51); assert.equal(more.filter((p) => p.sprint).length, 4); assert.deepEqual([...ONEWAY].sort(), more.map((p) => p.id).sort());
  for (const p of more) { const T = new Track(p); assert.ok(p.folds.length + (T.stunts?.beats.length ?? 0) + (T.stunts?.hops.length ?? 0) >= 4, `${p.id} has something of its own`); if (p.sprint) assert.ok(T.length * p.sprint > 2000, p.id); }
});
test('the water and the air last long enough to get used to', () => { for (const def of PAGES) { const T = new Track(def); for (const z of T.zones) if (z.form === 'boat' || z.form === 'plane') assert.ok(z.s1 - z.s0 > 125, `${def.id} ${z.form} ${(z.s1 - z.s0).toFixed(0)} m`); } });
