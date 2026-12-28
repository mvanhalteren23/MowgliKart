import test from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS } from '../src/sim/tracks.js';
import { Track } from '../src/sim/track.js';
import { Race, blank, STEP } from '../src/sim/race.js';
import { KARTS, DRIVERS, CLASSES } from '../src/sim/roster.js';
import { think } from '../src/sim/ai.js';
import { GADGETS, GADGET_IDS, addGear, preview, fire } from '../src/sim/gadgets.js';

const grid = (n, f = () => ({})) => Array.from({ length: n }, (_, i) => ({ kart: KARTS[i], driver: DRIVERS[i], human: -1, ...f(i) }));
function run(race, input = () => [], max = 400) { const seen = {}; while (race.state !== 'over' && race.time < max) { race.step(input(race)); for (const e of race.events) seen[e.type] = (seen[e.type] ?? 0) + 1; race.events.length = 0; } return seen; }

for (const def of TRACKS) for (const mirror of [false, true]) test(`${def.id}${mirror ? ' mirrored' : ''}: bends are drivable and the road only crosses itself with headroom`, () => {
  const T = new Track(def, mirror); let kmax = 0, grade = 0;
  for (let i = 0; i < T.n; i++) { kmax = Math.max(kmax, Math.abs(T.k[i])); grade = Math.max(grade, Math.abs(T.y[T.I(i + 1)] - T.y[i]) / T.ds); }
  assert.ok(1 / kmax > T.limit + 1.5, `tightest radius ${(1 / kmax).toFixed(1)} m`); assert.ok(grade < 0.42, `steepest ${grade.toFixed(2)}`);
  for (let i = 0; i < T.n; i++) for (let j = i + 20; j < T.n; j++) { if (Math.min(j - i, T.n - j + i) * T.ds < 70) continue; const d = Math.hypot(T.x[i] - T.x[j], T.z[i] - T.z[j]); if (d < 2 * T.limit + 4) assert.ok(Math.abs(T.y[i] - T.y[j]) > 8, `roads ${d.toFixed(0)} m apart at ${i}/${j}, height gap ${Math.abs(T.y[i] - T.y[j]).toFixed(1)}`); }
  for (const r of T.ramps) for (let d = -5; d < 45; d += 5) assert.ok(Math.abs(T.sample(T.k, r.s + d)) < 0.017, `ramp at ${(r.s / T.length).toFixed(3)} lands in a bend (${T.sample(T.k, r.s + d).toFixed(3)} at +${d})`);
});

for (const def of TRACKS) for (const cls of CLASSES) test(`${def.id} ${cls.id}: ten computer drivers finish a clean race`, () => {
  const race = new Race({ def, cls, entries: grid(10), seed: 5 }), seen = run(race);
  assert.equal(race.finishers.length, 10); assert.ok(race.karts.filter((k) => !k.est).length === 10, 'someone never made it round');
  const t = race.finishers.map((k) => k.finish); console.log(`   ${def.id}/${cls.id} ${race.track.length.toFixed(0)} m, first ${t[0].toFixed(1)} s, last ${t[9].toFixed(1)} s, spins ${seen.spin}, wall ${seen.wall ?? 0}, minis ${seen.mini ?? 0}, jumps ${seen.jump}, tricks ${seen.trickBoost}`);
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
  for (const id of ['missile', 'hen', 'roar', 'soda', 'bubble', 'comet', 'banana', 'banana3', 'sling', 'snow', 'soda3', 'boom', 'missile3']) {
    const r = mk(), k = r.order[3]; k.spin = 0; k.item = id; k.uses = 1; for (const o of r.karts) { o.safe = 0; o.bubble = 0; o.comet = 0; if (o !== k) { o.item = null; o.roll = 0; } } for (const b of r.track.boxes) b.off = 999; /* nobody else may answer back */ r.useItem(k, false);
    if (id === 'hen' || id === 'missile') { const seen = {}, lead = r.order[0]; for (let i = 0; i < 900; i++) { r.step([]); for (const e of r.events) if (e.kind === id) seen.hit = e.k; r.events.length = 0; } assert.ok(seen.hit, id + ' never landed'); }
    if (id === 'roar') assert.ok(r.order.slice(0, 3).every((o) => o.slow > 0)); if (id.startsWith('soda')) assert.ok(k.boost > 0.9); if (id === 'comet') assert.ok(k.comet > 3 && !r.hit(k)); if (id.startsWith('banana')) assert.equal(r.drops.length, 1); if (id === 'snow' || id === 'sling' || id === 'missile3') assert.equal(r.shots.length, 1);
    if (id === 'boom') { const o = r.karts.find((q) => q !== k); o.x = k.x + 4; o.z = k.z; o.y = k.y; o.safe = 0; k.item = 'boom'; k.uses = 1; r.useItem(k); assert.ok(o.spin > 0, 'boom box missed'); }
    if (id === 'bubble') { assert.equal(r.hit(k), false); assert.equal(k.bubble, 0); k.safe = 0; assert.equal(r.hit(k), true); }
  }
});

const gains = {};
for (const def of TRACKS) for (const mirror of [false, true]) test(`${def.id}${mirror ? ' mirrored' : ''}: every side road can be driven, joins smoothly and shortcuts really save time`, () => {
  const T = new Track(def, mirror); assert.ok(T.branches.length >= (def.id === 'robot' ? 1 : ['moon', 'canyon'].includes(def.id) ? 2 : 3));
  for (const b of T.branches.filter((q) => !q.loft)) {
    let kmax = 0, step = 0; for (let i = 0; i < b.n; i++) { kmax = Math.max(kmax, Math.abs(b.k[i])); if (i) step = Math.max(step, Math.abs(b.y[i] - b.y[i - 1]) / b.ds); if (i) assert.ok(b.map[i] >= b.map[i - 1]); }
    assert.ok(1 / kmax > b.limit + 1.5, `side road ${b.id} radius ${(1 / kmax).toFixed(1)}`); assert.ok(step < 0.45, `side road ${b.id} steepness ${step.toFixed(2)}`);
    for (const s of [1, b.length - 1]) { const p = b.point(s, 0), l = T.locate(p.x, p.z, T.nearest(p.x, p.z)[0], {}); assert.ok(Math.abs(p.y - T.height(l.s, l.lat)) < 0.25, 'step in the road where they join'); assert.ok(Math.abs(l.lat) < T.hw, 'starts on the road'); }
  }
  const lap = (which) => { // one driver, no traffic, no items: main road only, then this side road only
    const r = new Race({ def, mirror, cls: CLASSES[1], mode: 'trial', laps: 1, entries: grid(1, () => ({ driver: { ...DRIVERS[3], st: {}, ai: { wob: 0, short: 0, split: 0 } } })) }), k = r.karts[0]; k.item = null; if (r.track.stunts) r.track.stunts.kart = () => {}; /* nothing throws it up onto a high road past the turning being timed */ let used = false, wall = 0, off = 0; const at = []; k.ai.ask = new Proxy({}, { get: () => k.lap, set: () => true });
    while (!k.done && r.time < 200) { if (which >= 0 && k.path === r.track) { const b = r.track.branches[which], g = r.track.delta(k.loc.s, b.from); if (g > 0 && g < 40) k.ai.take = b; } k.warp = 9; /* no portals: one of them can carry a kart straight past the turning being timed */ r.step([]); at[Math.max(0, Math.floor(k.prog))] ??= r.time; if (k.path !== r.track && k.path.id === which && k.loc.i > k.path.z0) used = true; if (k.off) off++; for (const e of r.events) if (e.type === 'wall') wall++; r.events.length = 0; }
    const time = (m) => { while (at[m] === undefined) m++; return at[m]; }; return { over: (b) => time(Math.round(b.from + b.span + 50)) - time(Math.round(b.from - 40)), used, wall, off: off * STEP, laps: k.lapTimes.length }; };
  const bad = [], main = lap(-1), need = (ok, why) => { if (!ok) bad.push(why); }; T.branches.forEach((b, i) => { if (b.loft) return; /* nobody turns onto those */ const v = lap(i), gain = v.over(b) - main.over(b); console.log(`   ${def.id} ${b.kind} ${i}: ${gain.toFixed(2)} s against the main road, off ${v.off.toFixed(1)}`); need(v.used, `side road ${i} not taken`); need(v.wall === 0 && v.off < 1.2, `side road ${i}: walls ${v.wall}, off ${v.off.toFixed(1)}`); need(v.laps === 1, 'lap not counted'); if (b.belt) need(Math.abs(gain) < 2, `conveyor should only pay with a boost (${gain.toFixed(1)} s)`); else if (b.kind === 'short') { const both = [...(gains[def.id + i] ?? []), gain]; gains[def.id + i] = both; need(gain < 0.5 && (both.length < 2 || (both[0] + both[1]) / 2 < -0.45), `shortcut ${i} is no quicker`); } /* judged over both directions: one lucky drift is worth a second */ else need(Math.abs(gain) < 1.6, `second route ${i} differs by ${gain.toFixed(1)} s`); }); assert.deepEqual(bad, []);
});

test('every driver can win, and no two race alike', () => {
  const wins = {}, places = {}; for (let n = 0; n < 60; n++) { const ds = DRIVERS.map((d, i) => DRIVERS[(i + n) % DRIVERS.length]).slice(0, 10), r = new Race({ def: TRACKS[n % TRACKS.length], cls: CLASSES[1], seed: n * 7 + 1, laps: 1, entries: ds.map((driver, i) => ({ driver, kart: KARTS[(i * 3 + n) % 10], human: -1 })).sort((a, b) => ((a.driver.id.length * 31 + n * 17) % 13) - ((b.driver.id.length * 31 + n * 17) % 13)) }); run(r); r.finishers.forEach((k, i) => (places[k.driver.id] ??= []).push(i + 1)); }
  const avg = Object.fromEntries(Object.entries(places).map(([k, v]) => [k, +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)])); console.log('   average place', JSON.stringify(avg)); assert.equal(Object.keys(avg).length, DRIVERS.length); assert.ok(Object.values(avg).every((v) => v > 2.8 && v < 8.2), JSON.stringify(avg));
});

test('points: ten scoring places, each worth more than the next', async () => { const { POINTS } = await import('../src/sim/roster.js'); assert.equal(POINTS.length, 10); assert.equal(KARTS.length, 10); POINTS.forEach((p, i) => assert.ok(!i || p < POINTS[i - 1])); });

test('sounds: every clip the game asks for exists', async () => {
  const { BANK } = await import('../src/soundbank.js'), { ITEMS } = await import('../src/sim/roster.js'), all = { ...BANK.sprite, ...BANK.cast, ...BANK.more, ...BANK.gear, ...BANK.talk, ...BANK.item }, miss = [];
  for (const g of ['g_hook', 'g_clang', 'g_oil', 'g_pogo', 'g_vac']) if (!all[g]) miss.push(g);
  for (const d of DRIVERS) for (const l of ['dog', 'rex', 'hen', 'fish', 'horse'].includes(d.voice) ? ['yay', 'yay2', 'sad'] : ['woohoo', 'yeah', 'whoa', 'ohno', 'gotcha', 'didit', 'pick']) if (!all[`${d.voice}_${l}`]) miss.push(`${d.voice}_${l}`);
  for (const i of Object.keys(ITEMS)) { const n = i.replace('3', ''); if (n !== 'bubble' && !all[n]) miss.push(n); } for (const t of TRACKS) if (!BANK.music[t.id]) miss.push(t.id); assert.deepEqual(miss, []);
});

const solo = (id, over = {}) => { const r = new Race({ def: TRACKS[0], cls: CLASSES[1], entries: grid(2, (i) => (i === 1 ? { human: 0, ...over } : {})), seed: 4 }); r.clock = -0.01; const b = blank(); b.gas = 1; for (let i = 0; i < 90; i++) { r.karts[1].assist = 'smart'; r.step([b]); } r.karts[1].assist = 'off'; const k = r.karts[1]; k.item = id; k.uses = 1; k.safe = 0; k.spin = 0; r.events.length = 0; return [r, k, b]; };
const fireAt = (r, k) => r.shots.push({ id: 999, kind: 'missile', by: r.karts[0], tgt: k, life: 5, age: 1, v: 55, path: k.path, s: k.loc.s - 12, ms: k.ms - 12, prog: k.prog - 12, lat: k.loc.lat, vl: 0, x: 0, y: 0, z: 0 });
test('skill moves: hopping dodges a missile, a held banana blocks one, and perfect timing beats an early release', () => {
  for (const mode of ['hop', 'shield', 'none']) { const [r, k, b] = solo(mode === 'shield' ? 'banana' : null), seen = {}; fireAt(r, k); if (mode === 'shield') { b.item = true; b.itemP = true; }
    for (let i = 0; i < 90; i++) { const near = r.shots.some((q) => k.prog - q.prog < 5); r.step([{ ...b, driftP: mode === 'hop' && near && k.hop <= 0 }]); b.itemP = false; for (const e of r.events) if (e.k === k) seen[e.type] = 1; r.events.length = 0; }
    if (mode === 'hop') assert.ok(seen.dodge && !seen.spin, JSON.stringify(seen)); if (mode === 'shield') { assert.ok(seen.block && !seen.spin, JSON.stringify(seen)); assert.equal(k.item, null); } if (mode === 'none') assert.ok(seen.spin); }
  const release = (t) => { const [r, k, b] = solo(null); k.drift = 1; k.driftT = t; k.tier = 1; k.hop = 0; r.step([{ ...b, drift: false }]); return k.boost; }; assert.ok(release(0.72) > release(1.3) * 1.2);
});
test('Little Driver keeps up at every speed without running away with it, and good driving still wins', () => {
  const places = (cls, assist, act, seeds = [2, 9]) => { let sum = 0, n = 0; for (let t = 0; t < TRACKS.length; t++) for (const seed of seeds) { const r = new Race({ def: TRACKS[t], cls, seed: seed + t, laps: 2, entries: Array.from({ length: 10 }, (_, i) => ({ kart: KARTS[(i * 3 + seed) % 10], driver: DRIVERS[(i + seed + t) % DRIVERS.length], human: i === 9 ? 0 : -1, assist: i === 9 ? assist : 'off' })) }), k = r.karts[9], g = blank(); while (r.state !== 'over' && r.time < 300) { r.step([act(r, k, g)]); r.events.length = 0; } sum += k.rank; n++; } return sum / n; };
  const out = CLASSES.map((c) => places(c, 'little', () => blank())); console.log('   Little Driver average place', out.map((v) => v.toFixed(1)).join(' / ')); for (const v of out) assert.ok(v > 1.8 && v < 6.5, String(out));
  const pro = places(CLASSES[1], 'off', (r, k, g) => { k.ai.per = { wob: 0, short: 0.7, split: 0.2 }; think(r, k, g, STEP); return { ...g }; }, [2, 9, 4, 15, 23, 31]); console.log('   good driver average place', pro.toFixed(1)); assert.ok(pro < Math.min(3.6, out[1]), String(pro));
});

const alone = (id, f) => { const r = new Race({ def: TRACKS.find((t) => t.id === id), cls: CLASSES[1], entries: grid(1, () => ({ human: 0 })) }); r.clock = -0.01; r.step([blank()]); return f(r, r.karts[0], r.track); };
const place = (r, k, s, lat, v = 30) => { const T = r.track, p = T.point(s, lat); Object.assign(k, { x: p.x, y: p.y, z: p.z, a: p.a, v, vy: 0, dy: 0, air: false, path: T, spin: 0, safe: 0, warp: 0, boost: 0 }); T.locate(k.x, k.z, T.I(Math.round(s / T.ds)), k.loc); k.ms = k.loc.s; };
const go = (r, k, n, inp = { gas: 1 }) => { const seen = {}; for (let i = 0; i < n; i++) { r.step([{ ...blank(), ...inp }]); for (const e of r.events) seen[e.type] = (seen[e.type] ?? 0) + 1; r.events.length = 0; } return seen; };
test('each new course does its own trick', () => {
  alone('candy', (r, k, T) => { const j = T.jelly[1]; place(r, k, j.s - 6, j.lat); const top = []; const seen = {}; let syrup = 0; for (let i = 0; i < 60; i++) { Object.assign(seen, go(r, k, 1)); top.push(k.y - T.height(k.loc.s, k.loc.lat)); if (k.goo) syrup++; } assert.ok(seen.bounce && Math.max(...top) > 1.7, 'no bounce'); assert.equal(syrup, 0, 'jelly should clear the syrup'); place(r, k, T.goo[0].s + 1, 0); k.air = false; go(r, k, 15); assert.ok(k.goo && k.v < 26, 'syrup should slow you'); });
  alone('ember', (r, k, T) => { const j = T.jets[0], v = j.vents[1]; const hitAt = (on) => { while (T.jetOn(j, v, r.time + 0.1) !== on || T.jetOn(j, v, r.time) !== on) { place(r, k, 5, 0, 0); r.step([blank()]); } r.events.length = 0; place(r, k, j.s - 1, v.lat); return go(r, k, 3).spin; }; assert.ok(hitAt(true)); assert.ok(!hitAt(false)); for (let t = 0; t < 30; t += 0.05) assert.ok(T.jets.every((q) => q.vents.some((w) => !T.jetOn(q, w, t))), 'there is always a safe lane'); });
  alone('witch', (r, k, T) => { const d = T.doors[0]; place(r, k, d.s - 1.2, d.lat); const was = k.prog, seen = go(r, k, 6); assert.ok(seen.warp); assert.ok(k.prog - was > 45 && k.prog - was < 70, String(k.prog - was)); });
  alone('canyon', (r, k, T) => { const q = T.trains[0]; let i = 0; for (;;) { const t = T.trainAt(q, r.time); if (t.on && t.lo < -2 && t.hi > 2) break; place(r, k, 5, 0, 0); r.step([blank()]); if (++i > 3000) assert.fail('no train'); } r.events.length = 0; place(r, k, q.s - 1, 0); assert.ok(go(r, k, 3).spin); });
  const air = (id) => alone(id, (r, k, T) => { const q = T.ramps[0]; place(r, k, q.s - 2, 0); let n = 0; for (let i = 0; i < 240; i++) { r.step([{ ...blank(), gas: 1 }]); if (k.air) n++; } return n / 60; }); assert.ok(air('moon') > air('yeti') * 1.5, 'the Moon should float');
});

/* ---------- Grand Prix upgrades */
const duel = (id, gap, over = {}) => { const r = new Race({ def: TRACKS.find((t) => t.id === 'surf'), cls: CLASSES[1], entries: grid(2, (i) => ({ human: i, gear: i ? over.gear ?? [] : [{ id, lv: 1 }], ...(i ? { assist: over.assist ?? 'off' } : {}) })) }); r.clock = -0.01; r.step([blank(), blank()]); for (const b of r.track.boxes) b.off = 999; const [k, o] = r.karts; place(r, k, 60, 0); place(r, o, 60 + gap, 0); k.prog = 60; o.prog = 60 + gap; k.boost = 0; k.safe = o.safe = 0; r.events.length = 0; k.gear[0].c = 1; return [r, k, o]; };
const roll = (r, n, mine = {}, theirs = {}) => { const seen = {}; for (let i = 0; i < n; i++) { r.step([{ ...blank(), gas: 1, ...(i ? {} : mine) }, { ...blank(), gas: 1, ...(typeof theirs === 'function' ? theirs(i) : theirs) }]); for (const e of r.events) (seen[e.type] ??= []).push(e.k?.id); r.events.length = 0; } return seen; };
test('upgrades: picks add up, two at most, and a swap never costs a level', () => {
  let g = addGear([], 'hook'); assert.deepEqual(g, [{ id: 'hook', lv: 1 }]); g = addGear(addGear(g, 'hook'), 'oil'); assert.deepEqual(g, [{ id: 'hook', lv: 2 }, { id: 'oil', lv: 1 }]); assert.equal(preview(g, 'vac').out, 'oil'); assert.deepEqual(addGear(g, 'vac'), [{ id: 'hook', lv: 2 }, { id: 'vac', lv: 1 }]);
  for (let i = 0; i < 5; i++) g = addGear(g, 'hook'); assert.equal(g[0].lv, 3); assert.equal(preview(g, 'hook').kind, 'max'); assert.equal(GADGET_IDS.length, 5); for (const id of GADGET_IDS) assert.ok(GADGETS[id].cd[0] > GADGETS[id].cd[1] && GADGETS[id].cd[1] > GADGETS[id].cd[2] && GADGETS[id].cd[2] >= 14, id);
});
test('upgrades: gadgets recharge slowly and keep their charge when there is nothing to use them on', () => {
  const [r, k] = duel('hook', -30); roll(r, 3, { g1P: true }); assert.equal(k.gear[0].c, 1, 'a miss should not cost the charge'); k.gear = [{ id: 'lid', lv: 1, c: 1 }]; roll(r, 2, { g1P: true }); assert.ok(k.lid > 0 && k.gear[0].c < 0.01); k.lid = 0; let t = 0; while (k.gear[0].c < 1 && t < 60) { r.step([blank(), blank()]); t += STEP; } assert.ok(Math.abs(t - GADGETS.lid.cd[0]) < 0.5, String(t));
});
test('upgrades: the sticky hand pulls the racer in front back, a bubble or a hop stops it', () => {
  const after = (id) => { const [r, k, o] = duel('hook', 30); if (!id) k.gear[0].c = 0; roll(r, 110, { g1P: true }); return o.prog - k.prog; }; assert.ok(after(null) - after('hook') > 8, `${after(null)} ${after('hook')}`);
  { const [r, , o] = duel('hook', 25); o.bubble = 9; const s = roll(r, 60, { g1P: true }); assert.ok(s.pop && !s.grab); } { const [r] = duel('hook', 25); const s = roll(r, 60, { g1P: true }, () => ({ driftP: r.hooks.some((h) => h.fly - h.age < 0.1) })); assert.ok(s.dodge && !s.grab); }
  { const [r, k, o] = duel('hook', 25, { gear: [{ id: 'lid', lv: 1 }] }); o.gear[0].c = 1; const s = roll(r, 60, { g1P: true }, (i) => ({ g1P: !i })); assert.ok(s.reflect && s.grab[0] === k.id, 'the lid should turn the hand round'); }
});
test('upgrades: the bin lid sends every kind of shot back to whoever fired it', () => {
  for (const [item, gap] of [['missile', 30], ['sling', 12], ['snow', 9], ['hen', 30]]) { const [r, k, o] = duel('lid', gap); k.gear = []; o.gear = [{ id: 'lid', lv: 3, c: 1 }]; fire(r, o, o.gear[0]); o.lid = 9; k.item = item; k.uses = 1; r.rankKarts(); r.useItem(k, false, false); k.ai.x = 0; const s = roll(r, 300); assert.ok(s.reflect?.includes(o.id), item + ' not reflected'); assert.ok(s.spin?.includes(k.id) && !s.spin.includes(o.id), item + ' did not come back: ' + JSON.stringify(s)); }
  { const [r, k, o] = duel('lid', -25); k.lid = 9; o.item = 'sling'; o.uses = 1; r.useItem(o, false, false); const s = roll(r, 200); assert.ok(s.reflect && s.spin?.includes(o.id) && !s.spin.includes(k.id), 'from behind'); }
});
test('upgrades: oil takes away grip for a few seconds, jumping it is safe', () => {
  const run = (hop) => { const [r, , o] = duel('oil', -22), seen = {}; let slip = 0, time = 0; r.step([{ ...blank(), gas: 1, g1P: true }, blank()]); assert.equal(r.slicks.length, 1); for (let i = 0; i < 200; i++) { const near = Math.hypot(o.x - r.slicks[0]?.x, o.z - r.slicks[0]?.z) < 5; r.step([{ ...blank(), gas: 1 }, { ...blank(), gas: 1, driftP: hop && near }]); for (const e of r.events) seen[e.type] = 1; r.events.length = 0; if (o.slick > 0) time += STEP; slip = Math.max(slip, Math.abs(Math.sin(o.a - o.ga))); } return [seen.oiled, slip, time]; };
  const [hit, slip, time] = run(false); assert.ok(hit && slip > 0.2 && time > 1.4 && time < 2.5, `${hit} ${slip} ${time}`); assert.ok(!run(true)[0]);
});
test('upgrades: pogo springs clear a banana and pay a boost, the vacuum takes the item and coins', () => {
  { const [r, k] = duel('pogo', -60), T = r.track, p = T.point(78, 0); r.drops.push({ id: 5, by: r.karts[1], path: T, s: 78, lat: 0, x: p.x, y: p.y, z: p.z, life: 60, arm: 0, fly: 0 }); const s = roll(r, 100, { g1P: true }); assert.ok(!s.spin && s.trickBoost, JSON.stringify(s)); assert.ok(!k.pogo); }
  { const [r, k, o] = duel('vac', 12); o.item = 'missile3'; o.uses = 2; o.coins = 5; k.coins = 0; roll(r, 1, { g1P: true }); assert.ok(k.item === 'missile3' && k.uses === 2 && !o.item && o.coins === 2 && k.coins >= 3); }
});
test('upgrades: one-button players get their gadgets through the item button', () => { const [r, k, o] = duel('hook', 25); r.rankKarts(); roll(r, 1, { itemP: true }); assert.equal(r.hooks.length, 0); roll(r, 1, { itemP: true, one: true }); assert.equal(r.hooks.length, 1); assert.equal(o, r.hooks[0].tgt); });
test('upgrades: every course still finishes cleanly with ten fully kitted karts, and Little Driver copes', () => {
  for (const [n, def] of TRACKS.entries()) { const ids = GADGET_IDS, r = new Race({ def, cls: CLASSES[2], seed: 11, entries: grid(10, (i) => ({ gear: [{ id: ids[i % 5], lv: 3 }, { id: ids[(i + 1 + (n % 4)) % 5], lv: 3 }], ...(i === 9 ? { human: 0, assist: 'little' } : {}) })) }), k = r.karts[9]; let off = 0; const s = run(r, () => { if (k.off) off++; return [{ ...blank(), itemP: Math.floor(r.time * 60) % 40 === 0 }]; }); assert.ok(r.karts.every((q) => q.done && Number.isFinite(q.x)), def.id); assert.ok(k.done && !k.est && off * STEP < 14, `${def.id} little off ${(off * STEP).toFixed(1)}`); assert.ok(s.gadget > 15 && s.spin < 90, `${def.id} ${s.gadget} ${s.spin}`); }
});
test('upgrades: a race without them is exactly the race it was', () => { const go = (gear) => { const r = new Race({ def: TRACKS[1], cls: CLASSES[1], entries: grid(10, () => (gear ? { gear } : {})), seed: 3 }); run(r); return r.karts.map((k) => k.finish); }; assert.deepEqual(go(null), go([])); });

test('phone drifting: a wobble as DRIFT is pressed does not pick the wrong way, it builds up gently, and it can be changed early', () => {
  const run = (soft, thumb, n = 90) => { const r = new Race({ def: TRACKS.find((t) => t.id === 'surf'), cls: CLASSES[1], entries: grid(1, () => ({ human: 0 })) }); r.clock = -0.01; r.step([blank()]); const k = r.karts[0]; place(r, k, 60, 0); const a0 = k.a, turned = []; let first = 0, last = 0; for (let i = 0; i < n; i++) { r.step([{ ...blank(), gas: 1, soft, steer: thumb(i / 60), drift: true, driftP: i === 0 }]); if (k.drift && !first) first = k.drift; last = k.drift; turned.push(Math.abs(k.a - a0)); } return { first, last, turned }; };
  const wobble = (t) => (t < 0.2 ? -0.45 : 0.8); assert.equal(run(true, wobble).first, 1, 'should wait for the thumb to settle');
  const mild = (t) => 0.5, pad = run(false, mild), phone = run(true, mild); assert.equal(phone.first, 1); console.log('   turned after 0.4 s: pad', pad.turned[24].toFixed(2), 'phone', phone.turned[24].toFixed(2), '· after 1.5 s:', pad.turned[89].toFixed(2), phone.turned[89].toFixed(2)); assert.ok(phone.turned[24] < 0.55 && pad.turned[24] < 0.55 && phone.turned[89] > pad.turned[89] * 0.6 && pad.turned[89] > 1.1);
  const change = (t) => (t < 0.45 ? 0.7 : -0.8); assert.equal(run(true, change).last, -1, 'should follow a change of mind');
});
test('kart workshop: every build adds up to the same total and nothing drops off the scale', async () => {
  const { PARTS, points, combine, TOTAL } = await import('../src/sim/roster.js'); let n = 0; for (const k of KARTS) for (const d of DRIVERS) for (const w of PARTS.wheels.list) for (const e of PARTS.engine.list) for (const x of PARTS.extra.list) { const parts = { wheels: w.id, engine: e.id, extra: x.id }, p = points(k, d, parts); assert.equal(p.reduce((a, b) => a + b), TOTAL); assert.ok(Math.min(...p) >= 1, `${k.id} ${d.id} ${Object.values(parts)}: ${p}`); if (n++ % 97 === 0) { const c = combine(k, d, parts); assert.ok(c.speed / c.w.speed > 0.93 && c.speed / c.w.speed < 1.07 && c.accel / c.w.accel > 0.5 && c.turn / c.w.turn > 0.8 && c.weight / c.w.shove >= 0.299); } } assert.equal(n, 10 * DRIVERS.length * 216);
});
test('character select: everybody has a move, a line and a body to stand on', async () => { const fs = await import('node:fs'), src = fs.readFileSync(new URL('../src/view/moves.js', import.meta.url), 'utf8'), zlib = await import('node:zlib'), b = zlib.gunzipSync(fs.readFileSync(new URL('../src/assets/stand.bin', import.meta.url))), head = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()); for (const d of DRIVERS) { assert.ok(d.catch, d.id); assert.match(src, new RegExp(`\\n  ${d.id}: \\(t\\)`)); for (const q of ['stand', 'leg', 'foot']) assert.ok(head[`${d.id}.${q}`], d.id + q); } });

test('voices: seven extra lines each, dealt out so nothing repeats back to back', async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem() {} }; const { BANK } = await import('../src/soundbank.js'), { Audio } = await import('../src/audio.js'), a = new Audio(), all = { ...BANK.sprite, ...BANK.cast, ...BANK.more, ...BANK.gear, ...BANK.talk }; for (const d of DRIVERS) a.buf['say-' + d.voice] = { ready: {} };
  for (const d of DRIVERS) { for (let i = 0; i < 7; i++) assert.ok(BANK.talk[`${d.voice}_x${i}`], `${d.id} line ${i}`); const heard = new Set(); for (const l of ['woohoo', 'yeah', 'whoa', 'ohno', 'gotcha', 'didit']) { let was = ''; for (let i = 0; i < 40; i++) { const n = a.next(d.voice, l); assert.ok(all[n], n); assert.notEqual(n, was, d.id + ' repeats ' + n); was = n; heard.add(n); } } assert.ok(heard.size >= 10, `${d.id} only ${heard.size}`); }
const fs = await import('node:fs'), { createHash } = await import('node:crypto'), dir = new URL('../public/audio/', import.meta.url);
  for (const f of fs.readdirSync(dir)) assert.equal(BANK.v[f.slice(0, -4)], createHash('sha1').update(fs.readFileSync(new URL(f, dir))).digest('hex').slice(0, 8), `${f} changed: update its mark in soundbank.js`); for (const d of DRIVERS) { assert.ok(BANK.v['say-' + d.voice]); const l = Object.entries(BANK.talk).filter(([k]) => k.startsWith(d.voice + '_')).map(([, c]) => c).sort((x, y) => x[0] - y[0]); l.forEach((c, i) => assert.ok(!i || c[0] >= l[i - 1][0] + l[i - 1][1], 'clips overlap')); }
});

test('Helper goes by itself: a child who only steers, never steers, or squeezes every trigger still gets round', () => {
  for (const def of TRACKS) for (const how of ['nothing', 'wiggle', 'brake']) {
    const race = new Race({ def, cls: CLASSES[0], entries: grid(4, (i) => (i === 3 ? { human: 0, assist: 'smart' } : {})), seed: 3 }), me = race.karts[3]; let slow = 0;
    run(race, (r) => { const b = blank(); if (how === 'wiggle') b.steer = Math.sin(r.time * 1.3) > 0 ? 1 : -1; if (how === 'brake') { b.brake = 1; b.gas = 1; } if (r.time > 5 && !me.done && me.v < 1 && !me.spin) slow++; return [b]; }, 400);
    assert.ok(me.done && !me.est, `${def.id} ${how} got to ${(me.prog / race.track.length).toFixed(2)} laps`); assert.ok(slow * STEP < 4, `${def.id} ${how} stood still for ${(slow * STEP).toFixed(1)} s`); if (process.env.SAY) console.log(def.id, how, me.finish.toFixed(0), race.finishers[0].finish.toFixed(0), slow);
  }
});
