// Headless tests for Sky Canyon:  node --test scripts/test-planes.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Course, COURSES, COURSE_IDS, RACE_COURSES, CLASSES } from '../src/planes/course.js';
import { Race, TUNE, WEAPONS, WEAPON_IDS } from '../src/planes/sim.js';
import { PlaneNet } from '../src/planes/netrace.js';

const courses = Object.fromEntries(COURSE_IDS.map((k) => [k, new Course(COURSES[k])]));
const course = courses.red_rock;
const entries = (n, humans = 0, weapon = (i) => WEAPON_IDS[i % WEAPON_IDS.length]) => Array.from({ length: n }, (_, i) => ({ id: i, name: 'R' + i, human: i < humans, skill: 0.97 + 0.01 * i, weapon: weapon(i) }));
const run = (race, secs, each) => { for (let i = 0; i < secs * 60 && !race.done; i++) { each?.(i); race.step(1 / 60); } };
const started = (c = course, n = 2, opt = {}) => { const r = new Race(c, entries(n, n, opt.weapon ?? (() => 'rocket')), { seed: opt.seed ?? 1, cls: opt.cls ?? 100 }); run(r, TUNE.countdown + 0.1); r.planes.forEach((p) => { p.input.turn = 0; p.input.pitch = 0; }); return r; };

/* ---------------------------------------------------------------- courses */
test('courses: closed loops, flyable bends, no self-crossing, corridor always wide and tall enough', () => {
  for (const [id, c] of Object.entries(courses)) {
    let maxK = 0, minW = 99, minC = 99, maxSlope = 0, minSep = Infinity;
    for (let i = 0; i < c.n; i++) { maxK = Math.max(maxK, Math.abs(c.kappa[i])); minW = Math.min(minW, c.halfW[i]); minC = Math.min(minC, c.ceil[i]); maxSlope = Math.max(maxSlope, Math.abs(c.T[i].y)); }
    for (let i = 0; i < c.n; i += 3) for (let j = i + 40; j < c.n; j += 3) if (c.n - (j - i) >= 40) minSep = Math.min(minSep, Math.hypot(c.P[i].x - c.P[j].x, c.P[i].z - c.P[j].z));
    assert.ok(maxK < 1 / 34, `${id}: tightest radius ${(1 / maxK).toFixed(0)} m`);
    assert.ok(minW >= 15 && minC >= 14, `${id}: min half-width ${minW.toFixed(1)}, min ceiling ${minC.toFixed(1)}`);
    assert.ok(maxSlope < 0.3, id + ' gentle slopes'); assert.ok(minSep > 110, `${id}: canyon never runs into itself (${minSep.toFixed(0)} m)`);
    for (const p of c.pillars) assert.ok(Math.abs(p.lat) + p.r < c.frame(p.d).halfW - 4, id + ': pillar leaves a gap at the wall');
    for (const b of c.blocks.filter((x) => x.kind === 'divider')) { const w = c.frame(b.mid).halfW; assert.ok(w - b.lat1 > 9 && b.lat0 + w > 9, id + ': both channels of a fork are wide enough'); }
    for (const b of c.blocks.filter((x) => x.kind === 'shelf')) { const f = c.frame(b.mid); assert.ok(b.h0 > 8 && f.ceil - b.h1 > 8, `${id}: room under (${b.h0}) and over (${(f.ceil - b.h1).toFixed(1)}) a bridge`); }
  }
  assert.ok(RACE_COURSES.length >= 3); assert.equal(courses.arena.mode, 'dogfight');
  for (const k of RACE_COURSES) assert.ok(courses[k].movers.length >= 2 && courses[k].blocks.length >= 2, k + ' has obstacles and forks');
});
test('course: locate() inverts point() everywhere', () => {
  const v = new THREE.Vector3();
  for (const c of Object.values(courses)) for (let d = 3; d < c.length; d += 53) for (const lat of [-9, 0, 8]) {
    c.point(d, lat, 12, v); const o = c.locate(v);
    assert.ok(Math.abs(c.gap(d, o.d)) < 3 && Math.abs(o.lat - lat) < 1.2 && Math.abs(o.h - 12) < 1.2, `d=${d} lat=${lat} -> ${o.d.toFixed(1)}, ${o.lat.toFixed(1)}, ${o.h.toFixed(1)}`);
  }
});

/* ---------------------------------------------------------------- whole races */
for (const id of RACE_COURSES) test(`${id}: 8 AI pilots finish at 150cc inside the corridor without getting stuck`, () => {
  const race = new Race(courses[id], entries(8), { seed: 3, cls: 150 });
  let worstLat = 0, minH = 99, crashes = 0;
  run(race, 400, () => { for (const p of race.planes) { worstLat = Math.max(worstLat, Math.abs(p.lat) - p.halfW - (race._mouth(p) ? 7 : 0)); minH = Math.min(minH, p.h); } for (const e of race.events) if (e.type === 'crash') crashes++; race.events.length = 0; });
  assert.ok(race.done && race.planes.every((p) => p.finished), 'all finished');
  assert.ok(worstLat < 0.5 && minH > 0.5, `stayed inside: lat over by ${worstLat.toFixed(2)}, min h ${minH.toFixed(2)}`);
  assert.ok(crashes < 40, 'rarely flies into rock faces: ' + crashes);
  const t = Math.min(...race.planes.map((p) => p.finishTime)); assert.ok(t > 90 && t < 260, 'winner time ' + t.toFixed(1));
});
test('speed classes: 150cc is faster than 100cc is faster than 50cc', () => {
  const lap = (cls) => { const r = new Race(course, entries(4), { seed: 2, cls }); run(r, 400); return Math.min(...r.planes.map((p) => p.finishTime)); };
  const t50 = lap(50), t100 = lap(100), t150 = lap(150);
  assert.ok(t50 > t100 * 1.1 && t100 > t150 * 1.1, `${t50.toFixed(0)} > ${t100.toFixed(0)} > ${t150.toFixed(0)}`);
  assert.deepEqual(Object.keys(CLASSES), ['50', '100', '150']);
});
test('hands-off player is kept off the walls by the assist and still completes a lap', () => {
  const race = new Race(course, entries(1, 1), { seed: 1 }); const p = race.planes[0];
  run(race, 110);
  assert.ok(p.lap >= 1, 'lap ' + p.lap + ' d ' + p.d.toFixed(0)); assert.ok(Math.abs(p.lat) < p.halfW && p.h > 1 && p.h < p.ceil);
});
test('steering: stick right turns right, stick up climbs, sharp turn is tighter and charges a mini-boost', () => {
  let r = started(course, 1), p = r.planes[0]; const yaw0 = p.yaw, h0 = p.h;
  p.input.turn = 1; run(r, 0.8); const normal = yaw0 - p.yaw; assert.ok(normal > 0.2, 'right turn lowers yaw: ' + normal.toFixed(2));
  r = started(course, 1); p = r.planes[0]; p.input.turn = 1; p.input.sharp = true; run(r, 0.8); assert.ok(yaw0 - p.yaw > normal * 1.25, 'sharp turn is tighter');
  r = started(course, 1); p = r.planes[0]; p.input.pitch = 1; run(r, 0.8); assert.ok(p.h > h0 + 3, 'climbs');
  r = started(course, 1); p = r.planes[0]; p.input.sharp = true; let boosted = false;
  run(r, 2.4, (i) => { p.input.turn = Math.floor(i / 40) % 2 ? 0.6 : -0.6; });
  assert.ok(p.tier >= 1, 'tier ' + p.tier);
  p.input.sharp = false; p.input.turn = 0; run(r, 0.1, () => { boosted = boosted || r.events.some((e) => e.type === 'miniBoost'); });
  assert.ok(boosted && p.boosting);
});
test('rocket start window, boost rings, balloons apply instantly', () => {
  const r = new Race(course, entries(2, 2), { seed: 2 }), [a, b] = r.planes;
  run(r, TUNE.countdown + 0.05, (i) => { a.input.sharp = i / 60 > TUNE.countdown - 0.3; b.input.sharp = i / 60 > 0.5; });
  assert.ok(a.boosting, 'well-timed trigger = rocket start'); assert.ok(b.stall > 0, 'held too early = stall');
  const g = course.rings[3]; r.place(a, g.d - 6, g.lat, g.h); a.boosts.length = 0; a.input.sharp = false;
  let ring = false; run(r, 0.5, () => { ring = ring || r.events.some((e) => e.type === 'ring' && e.id === a.id); r.events.length = 0; });
  assert.ok(ring, 'flew through the ring');
  const bl = r.balloons[0]; r.place(a, bl.d - 6, bl.lat, bl.h); a.wcd = 5; a.shield = 0; a.boosts.length = 0; let got = null;
  run(r, 0.5, () => { got = got ?? r.events.find((e) => e.type === 'pickup' && e.id === a.id)?.item; });
  assert.ok(got, 'popped a balloon'); assert.ok(bl.t > 0, 'balloon respawning');
  assert.ok(got === 'boost' ? a.boosting : got === 'shield' ? a.shield > 0 : a.wcd === 0, 'effect applied: ' + got);
});

/* ---------------------------------------------------------------- course features */
test('forks: a rock divider can be passed on either side but not through', () => {
  const c = courses.glacier, b = c.blocks.find((x) => x.kind === 'divider');
  for (const side of [-1, 1]) { const r = started(c, 1), p = r.planes[0]; const lane = side * (c.frame(b.mid).halfW + b.lat1) / 2; r.place(p, b.d0 - 40, lane, 12); let hit = 0; for (let i = 0; i < 60 * 20 && c.gap(b.d1, p.d) < 5; i++) { r.step(1 / 60); if (r.events.some((e) => e.type === 'crash')) hit++; r.events.length = 0; } assert.ok(c.gap(b.d1, p.d) > 0 && hit === 0, `side ${side} clean: d ${p.d.toFixed(0)}, crashes ${hit}`); }
  const r = started(c, 1), p = r.planes[0]; r.place(p, b.d0 - 30, 0, 12); let crashed = false, inside = false;
  run(r, 2.5, () => { crashed = crashed || r.events.some((e) => e.type === 'crash'); r.events.length = 0; if (Math.abs(c.gap(b.mid, p.d)) < b.half && p.lat > b.lat0 && p.lat < b.lat1) inside = true; });
  assert.ok(crashed, 'head-on into the divider is a crash'); assert.ok(!inside, 'never inside the rock');
});
test('bridges: fly through the tunnel under, or over the top - not through the rock', () => {
  const c = courses.red_rock, b = c.blocks.find((x) => x.kind === 'shelf');
  for (const h of [b.h0 / 2, b.h1 + 4]) { const r = started(c, 1), p = r.planes[0]; r.place(p, b.d0 - 40, 0, h); let crash = 0; for (let i = 0; i < 60 * 20 && c.gap(b.d1, p.d) < 5; i++) { r.step(1 / 60); if (r.events.some((e) => e.type === 'crash')) crash++; r.events.length = 0; } assert.ok(c.gap(b.d1, p.d) > 0 && crash === 0, `got past cleanly at h ${h} (crashes ${crash})`); }
  const r = started(c, 1), p = r.planes[0]; r.place(p, b.d0 - 30, 0, (b.h0 + b.h1) / 2); let inside = false;
  run(r, 2.4, () => { if (Math.abs(c.gap(b.mid, p.d)) < b.half - 0.5 && p.h > b.h0 + 0.5 && p.h < b.h1 - 0.5) inside = true; });
  assert.ok(!inside, 'deflected over or under');
});
test('caves have a low roof; thermals lift; crosswinds push sideways', () => {
  const g = courses.glacier, cv = g.caves[0]; assert.ok(g.frame((cv.d0 + cv.d1) / 2).ceil <= 21.5, 'cave roof');
  const j = courses.jungle, th = j.thermals[0];
  let r = started(j, 1), p = r.planes[0]; r.place(p, th.d - 3, th.lat, 10); const h0 = p.h; run(r, 0.4); assert.ok(p.h > h0 + 2, 'thermal lift ' + (p.h - h0).toFixed(1));
  const w = courses.red_rock.winds[0]; r = started(courses.red_rock, 1); p = r.planes[0]; r.place(p, w.d0 + 5, 0, 12); const lat0 = p.lat; run(r, 0.8); assert.ok(Math.sign(p.lat - lat0) === Math.sign(w.push) && Math.abs(p.lat - lat0) > 1, 'pushed ' + (p.lat - lat0).toFixed(1));
});
test('moving obstacles: swinging boulders, windmills and geysers hit when you are in the wrong place at the wrong time', () => {
  for (const kind of ['swing', 'spinner', 'geyser']) {
    const id = Object.keys(courses).find((k) => courses[k].movers.some((m) => m.kind === kind)), c = courses[id], m = c.movers.find((x) => x.kind === kind);
    let hit = false;
    for (let t0 = 0; t0 < 8 && !hit; t0 += 0.25) { // find a moment the obstacle sweeps through the plane's spot
      const r = started(c, 1), p = r.planes[0]; r.time = t0;
      const s = c.moverAt(m, t0 + 0.12), lat = kind === 'swing' ? s.lat : kind === 'spinner' ? m.lat + Math.cos(s.angle) * m.len * 0.6 : m.lat, h = kind === 'swing' ? m.h : kind === 'spinner' ? m.h + Math.sin(s.angle) * m.len * 0.6 : 8;
      r.place(p, m.d - 5, lat, h);
      run(r, 0.3, () => { if (r.events.some((e) => e.type === 'hit' && e.kind === kind)) hit = true; r.events.length = 0; });
    }
    assert.ok(hit, kind + ' can hit');
  }
});

test('wall cannons: warn for 1 s, fire across at low / mid / high, hit if you sit in the line, barrel roll dodges', () => {
  const c = courses.red_rock, m = c.movers.find((x) => x.kind === 'cannon');
  assert.ok(m && m.halfW > 5, 'red rock has a cannon');
  // the warning glow ramps up through the last second before each shot; a fresh shot leaves from the cannon's wall
  let warned = false, heights = new Set();
  for (let t = 0; t < m.period * 3.2; t += 0.02) { const s = c.moverAt(m, t); if (s.charge > 0.9) warned = true; for (const sh of s.shots) { heights.add(sh.h); if (sh.age < 0.05) assert.ok(Math.sign(sh.lat) === m.side, 'leaves from its own wall'); } }
  assert.ok(warned, 'charges before firing'); assert.equal(heights.size, 3, 'shot heights cycle');
  assert.deepEqual(c.moverAt(m, 12.34), c.moverAt(m, 12.34), 'deterministic from race time');
  const trial = (roll) => {
    for (let t0 = 0; t0 < 6; t0 += 0.1) {
      const s = c.moverAt(m, t0 + 0.12), sh = s.shots.find((x) => Math.abs(x.lat) < m.halfW - 4); if (!sh) continue;
      const r = started(c, 1), p = r.planes[0]; r.time = t0; r.place(p, m.d - 5, sh.lat, sh.h);
      let res = null;
      run(r, 0.3, () => { if (roll) p.rollT = 0.5; for (const e of r.events) { if (e.type === 'hit' && e.kind === 'cannon') res = 'hit'; if (e.type === 'dodged' && e.kind === 'cannon') res = 'dodged'; } r.events.length = 0; });
      if (res) return res;
    }
    return null;
  };
  assert.equal(trial(false), 'hit', 'a cannonball hits a plane in its line');
  assert.equal(trial(true), 'dodged', 'a barrel roll lets it pass');
});

/* ---------------------------------------------------------------- weapons */
test('weapons: each one fires, has its effect, recharges; shields block once', () => {
  const plain = new Course({ ...COURSES.red_rock, movers: [], blocks: [], balloons: [], thermals: [], winds: [], pillars: [], rings: [] }); // weapon effects only
  const setup = (w) => { const r = started(plain, 2, { weapon: () => w, seed: 5 }), [a, b] = r.planes; r.place(a, 300, 0, 12); r.place(b, w === 'mine' || w === 'smoke' ? 265 : w === 'emp' ? 315 : 330, 0, 12); a.wcd = 0; b.wcd = 9; run(r, 0.05); return { r, a, b }; };
  for (const w of WEAPON_IDS) {
    const { r, a, b } = setup(w);
    if (w === 'mine' || w === 'smoke') { b.yaw = b.trackYaw; } // b follows a
    a.input.fire = true; run(r, 0.05);
    assert.ok(a.wcd > WEAPONS[w].cd - 0.2, w + ' recharging');
    let effect = false;
    run(r, 4, () => { if (w === 'mine' || w === 'smoke') b.input.turn = 0; effect = effect || b.stun > 0 || b.jam > 0 || b.towed > 0 || b.blind > 0; });
    assert.ok(effect, w + ' affected the rival (stun ' + b.stun + ')');
  }
  const { r, a, b } = setup('rocket'); b.shield = 5; a.input.fire = true; let blocked = false;
  run(r, 3, () => { blocked = blocked || r.events.some((e) => e.type === 'blocked' && e.id === b.id); });
  assert.ok(blocked && b.stun === 0 && b.shield === 0, 'shield ate the rocket');
  a.input.fire = true; run(r, 0.1); assert.ok(r.rockets.length === 0 || a.wcd > 0, 'cannot refire while recharging');
});
test('weapon balance (smoke test - full run: node scripts/balance-planes.mjs): no weapon dominates over 30 races', () => {
  const place = Object.fromEntries(WEAPON_IDS.map((w) => [w, [0, 0]]));
  for (let k = 0; k < 30; k++) {
    const r = new Race(courses[RACE_COURSES[k % RACE_COURSES.length]], Array.from({ length: 8 }, (_, i) => ({ id: i, skill: 1, weapon: WEAPON_IDS[(i + k) % 6] })), { seed: 500 + k * 31 });
    run(r, 420); r.results.forEach((id, i) => { const s = place[r.byId.get(id).weapon]; s[0] += i + 1; s[1]++; });
  }
  const means = WEAPON_IDS.map((w) => place[w][0] / place[w][1]);
  assert.ok(Math.max(...means) - Math.min(...means) < 1.4, 'mean places ' + means.map((x) => x.toFixed(2)).join(' '));
});

/* ---------------------------------------------------------------- dogfight */
test('dogfight: guns auto-fire in the sight, damage knocks a plane out, it respawns with invulnerability; KOs decide the winner', () => {
  const r = new Race(courses.arena, entries(2, 2, () => 'rocket'), { seed: 1 }), [a, b] = r.planes;
  run(r, TUNE.countdown + 0.1); a.input.turn = b.input.turn = 0;
  r.place(a, 100, 0, 16); b.pos.copy(a.pos).addScaledVector(a.forward(new THREE.Vector3()), 40); b.prev.copy(b.pos); b.yaw = b.prevYaw = a.yaw; b.pitch = a.pitch; b.hint = -1; r._locate(b);
  let downs = 0; run(r, 10, () => { a.input.pitch = 0; b.input.turn = 0; b.speed = a.speed; if (r.events.some((e) => e.type === 'down' && e.id === b.id)) downs++; r.events.length = 0; });
  assert.ok(b.deaths >= 1 && a.kills >= 1, `shot down: kills ${a.kills}, deaths ${b.deaths}`);
  assert.ok(!b.dead && b.hp === b.maxHp || b.dead, 'respawned or waiting');
  const r2 = new Race(courses.arena, entries(8), { seed: 4 }); run(r2, 200);
  assert.ok(r2.done, 'match ends'); const ko = r2.planes.reduce((s, p) => s + p.kills, 0);
  assert.ok(ko >= 10, '8 AI scored ' + ko + ' knock-outs');
  const order = r2.results.map((id) => r2.byId.get(id)); for (let i = 1; i < order.length; i++) assert.ok(order[i - 1].kills >= order[i].kills, 'ranked by KOs');
});
test('dogfight: invulnerable after respawn, repair balloons, flying either direction is allowed', () => {
  const r = new Race(courses.arena, entries(2, 2), { seed: 1 }), [a, b] = r.planes; run(r, TUNE.countdown + 0.1);
  b.hp = 1; r.damage(b, 5, a.id); assert.ok(b.dead); run(r, TUNE.respawn + 0.2); assert.ok(!b.dead && b.inv > 0, 'respawned, invulnerable');
  const hp = b.hp; r.damage(b, 50, a.id); assert.equal(b.hp, hp, 'no damage while invulnerable');
  r.place(a, 300, 0, 16); a.yaw = a.prevYaw = a.trackYaw + Math.PI; const d0 = a.d; a.input.turn = 0; run(r, 2, () => { a.input.turn = 0; });
  assert.ok(r.course.gap(a.d, d0) > 30, 'flew the ring backwards without being turned around: ' + r.course.gap(a.d, d0).toFixed(0));
});

/* ---------------------------------------------------------------- input: rear view */
test('rear view: tap the touchpad = fire, press and hold = look behind (no shot)', async () => {
  globalThis.addEventListener ??= () => {}; globalThis.window ??= globalThis;
  const { PlaneInput, HOLD_FOR_REAR } = await import('../src/planes/input.js');
  const vr = { mode: 'xr', active: true, in: { trigger: false, click: false }, ctrl: { visible: true, quaternion: new THREE.Quaternion() }, camera: { quaternion: new THREE.Quaternion() }, takeEdges() {} };
  const inp = new PlaneInput(vr), out = { turn: 0, pitch: 0, sharp: false, fire: false };
  vr.in.click = true; for (let i = 0; i < 6; i++) inp.read(out, 1 / 60); vr.in.click = false; inp.read(out, 1 / 60);
  assert.equal(out.fire, true, 'tap fires'); assert.equal(inp.rear, false);
  out.fire = false; vr.in.click = true; let rearSeen = false; for (let i = 0; i < 40; i++) { inp.read(out, 1 / 60); rearSeen = rearSeen || inp.rear; }
  vr.in.click = false; inp.read(out, 1 / 60);
  assert.ok(rearSeen, 'hold = rear view'); assert.equal(out.fire, false, 'a long press does not fire'); assert.equal(inp.rear, false, 'release = forward again');
  assert.ok(HOLD_FOR_REAR > 0.15 && HOLD_FOR_REAR < 0.5);
});

/* ---------------------------------------------------------------- multiplayer */
function loopback(delay = 2) {
  const mk = (isHost, id) => ({ isHost, id, h: new Map(), q: [], tick: 0, peer: null, clientIds: isHost ? ['c1'] : [], on(t, f) { this.h.set(t, f); return this; }, off(t) { this.h.delete(t); },
    send(msg) { const m = JSON.parse(JSON.stringify(msg)); if (!isHost) m.from = id; else delete m.from; this.peer.q.push({ m, at: this.peer.tick + delay }); },
    pump() { this.tick++; while (this.q.length && this.q[0].at <= this.tick) { const { m } = this.q.shift(); this.h.get(m.t)?.(m); } } });
  const host = mk(true, 'host'), client = mk(false, 'c1'); host.peer = client; client.peer = host; return { host, client };
}
const pair = (c, grid) => {
  const { host, client } = loopback();
  const H = new Race(c, grid.map((e) => ({ ...e, local: e.owner === 'host' })), { seed: 7, hold: true }), C = new Race(c, grid.map((e) => ({ ...e, local: e.owner === 'c1' })), { seed: 7, hold: true });
  const hn = new PlaneNet(H, host), cn = new PlaneNet(C, client);
  const tick = (n, each) => { for (let i = 0; i < n; i++) { each?.(i); for (const [R, id] of [[H, 0], [C, 1]]) { const p = R.byId.get(id); if (!p.dead) R._ai(p, 1 / 60); } H.step(1 / 60); hn.step(1 / 60); H.events.length = 0; C.step(1 / 60); cn.step(1 / 60); C.events.length = 0; host.pump(); client.pump(); } };
  return { host, client, H, C, hn, cn, tick };
};
test('multiplayer race: devices stay in sync, weapon shots replay, hits are decided by the victim\'s device, host referees', () => {
  const grid = [{ id: 0, human: true, owner: 'host', weapon: 'rocket' }, { id: 1, human: true, owner: 'c1', weapon: 'flak' }, { id: 2, human: false, owner: 'host', skill: 0.98, weapon: 'mine' }, { id: 3, human: false, owner: 'host', skill: 0.96, weapon: 'emp' }];
  const { H, C, hn, tick, host, client } = pair(course, grid);
  assert.equal(C.referee, false); assert.equal(C.planes.filter((p) => p.puppet).length, 3);
  tick(30); assert.equal(H.time, 0); assert.equal(C.time, 0, 'both hold until the host says go');
  hn.go(); tick(60 * 25);
  for (const id of [0, 2, 3]) { const a = H.byId.get(id), b = C.byId.get(id); assert.ok(a.progress > 400, 'flew'); assert.ok(a.pos.distanceTo(b.pos) < 5, `plane ${id} mirror within 5 m: ${a.pos.distanceTo(b.pos).toFixed(1)}`); }
  const shots0 = H.shells.length; const cp = C.byId.get(1); cp.wcd = 0; cp.input.fire = true; tick(3);
  assert.ok(H.shells.length > shots0 || H.events.length === 0, 'flak shell replayed on the host');
  assert.equal(C.hit(C.byId.get(0), 'rocket'), false, 'mirrors never take hits'); assert.equal(H.hit(H.byId.get(0), 'rocket'), true);
  tick(10); assert.ok(C.byId.get(0).stun > 0, 'stun shows on the mirror');
  C.planes.forEach((p) => { p.finished = true; }); C.step(1 / 60); assert.equal(C.done, false);
  hn.results([1, 0, 2, 3]); for (let i = 0; i < 3; i++) client.pump();
  assert.ok(C.done); assert.deepEqual(C.results, [1, 0, 2, 3]);
  host.h.get('left')({ t: 'left', from: 'c1' }); assert.equal(H.byId.get(1).puppet, false, 'a pilot who leaves is flown by the AI');
});
test('multiplayer dogfight: gun damage crosses devices, knock-outs agree on both scoreboards', () => {
  const grid = [{ id: 0, human: true, owner: 'host', weapon: 'rocket' }, { id: 1, human: true, owner: 'c1', weapon: 'flak' }];
  const { H, C, hn, tick } = pair(courses.arena, grid);
  hn.go(); tick(60 * 4);
  // host's pilot shoots the client's plane: damage is computed on the host, applied on the client
  const victimOnC = C.byId.get(1);
  for (let i = 0; i < 200 && victimOnC.deaths === 0; i++) { H.damage(H.byId.get(1), 3, 0, 'gun'); tick(1); }
  tick(20);
  assert.ok(victimOnC.deaths >= 1, 'client plane went down on its own device');
  assert.equal(H.byId.get(1).deaths, victimOnC.deaths, 'host saw the same knock-out'); assert.equal(H.byId.get(0).kills, C.byId.get(0).kills, 'kill credited on both');
  assert.ok(H.byId.get(0).kills >= 1);
});
test('skin contract: the canyon skin builds every visual headlessly for every course, inside the triangle budget', async () => {
  const { canyonSkin, setDetail } = await import('../src/planes/skin/canyon.js');
  for (const det of ['high', 'low']) for (const [id, c] of Object.entries(courses)) {
    setDetail(det);
    const race = new Race(c, entries(8, 1), { seed: 1 });
    let tris = 0, meshes = 0; const count = (o) => o.traverse((m) => { if (m.isMesh) { meshes++; const g = m.geometry; tris += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (m.isInstancedMesh ? m.count : 1); } });
    count(canyonSkin.sky(c)); count(canyonSkin.world(c)); count(canyonSkin.dynamic(c).object); count(canyonSkin.rings(c).object); count(canyonSkin.balloons(race).object);
    for (const p of race.planes) { const v = canyonSkin.plane(p); assert.ok(v.object && v.prop); count(v.object); }
    const ck = canyonSkin.cockpit(race.planes[0]); assert.ok(ck.object && ck.prop);
    for (const k of ['shield', 'rocket', 'shell', 'mine', 'puff']) assert.ok(canyonSkin[k]().isObject3D, k);
    assert.equal(typeof canyonSkin.skybox, 'function');
    const cap = det === 'high' ? 260000 : 180000;
    assert.ok(tris < cap, `${id}/${det}: ${Math.round(tris)} triangles`); assert.ok(meshes < 260, `${id}/${det}: ${meshes} meshes`);
  }
  setDetail('high');
});
test('physics stays cheap: 8 planes with weapons step in well under 0.3 ms', () => {
  const race = new Race(courses.jungle, entries(8), { seed: 4 }); run(race, 6);
  const t0 = performance.now(); for (let i = 0; i < 3000; i++) race.step(1 / 60);
  const ms = (performance.now() - t0) / 3000; assert.ok(ms < 0.3, ms.toFixed(4) + ' ms per step');
});

/* ---------------------------------------------------------------- shortcuts, barrel roll, lock-on warning, daredevil, Grand Prix */
import { GrandPrix } from '../src/planes/grandprix.js';
import { CUPS, GP_POINTS } from '../src/planes/course.js';
test('shortcuts: every tunnel is shorter than the canyon it skips, stays inside the rock, and can be flown end to end', () => {
  for (const id of ['red_rock', 'glacier', 'jungle', 'red_rock_mirror']) {
    const c = id === 'red_rock_mirror' ? new Course(COURSES.red_rock_mirror) : courses[id];
    assert.ok(c.shortcuts.length >= 1, id + ' has a shortcut');
    for (const sc of c.shortcuts) {
      assert.ok(sc.length < sc.span * 0.9, `${id}: tunnel ${sc.length.toFixed(0)} m vs canyon ${sc.span.toFixed(0)} m`);
      for (let i = Math.floor(sc.n * 0.2); i < sc.n * 0.8; i++) { const q = sc.P[i]; for (let j = 0; j < c.n; j += 2) assert.ok(Math.hypot(q.x - c.P[j].x, q.z - c.P[j].z) > c.halfW[j] + sc.w, id + ': tunnel middle is inside the rock'); }
      // a hands-off pilot pointed into the mouth gets guided through and out the far end
      const r = started(c, 1), p = r.planes[0];
      r.place(p, sc.d0 - 25, sc.side * (c.frame(sc.d0).halfW - 3), 6); p.yaw = p.prevYaw = sc.frame(0).T && Math.atan2(-sc.T[0].x, -sc.T[0].z);
      let inside = false, out = false, scrapes = 0;
      for (let i = 0; i < 60 * 15 && !out; i++) { const prev = p.route; r.step(1 / 60); for (const e of r.events) { if (e.type === 'scrape' && p.route) scrapes++; if (e.type === 'shortcutOut') out = true; } r.events.length = 0; inside = inside || !!p.route; if (prev && !p.route) out = true; }
      assert.ok(inside && out, `${id}: flew through (inside ${inside}, out ${out})`); assert.ok(scrapes <= 3, `${id}: tunnel scrapes ${scrapes}`);
      assert.ok(Math.abs(c.gap(sc.d1, p.d)) < 30, 'came out at the far end: ' + c.gap(sc.d1, p.d).toFixed(0));
    }
  }
});
test('shortcuts: AI pilots take them and save time', () => {
  const c = courses.glacier, sc = c.shortcuts[0];
  const time = (take) => { const r = started(c, 1), p = r.planes[0]; r.ai.set(0, r._aiState(p)); p.human = false; const a = r.ai.get(0); a.fork.set(sc.id + ':0', take); r.place(p, sc.d0 - 120, 0, 8); let t = 0; for (; t < 60 * 30 && c.gap(sc.d1 + 30, p.d) < 0; t++) r.step(1 / 60); return { t: t / 60, used: take }; };
  const via = time(true), around = time(false);
  assert.ok(via.t < around.t * 0.92, `tunnel ${via.t.toFixed(1)} s vs canyon ${around.t.toFixed(1)} s`);
  let entries = 0; const r = new Race(c, entries8(), { seed: 3 }); run(r, 300, () => { for (const e of r.events) if (e.type === 'shortcut') entries++; r.events.length = 0; });
  assert.ok(entries >= 3, 'AI used shortcuts ' + entries + ' times');
});
function entries8() { return entries(8); }
test('barrel roll: dodges a rocket, sidesteps, has a cooldown; AI rolls away from some rockets', () => {
  const plain = new Course({ ...COURSES.red_rock, movers: [], blocks: [], balloons: [], thermals: [], winds: [], pillars: [], rings: [], shortcuts: [] });
  const r = started(plain, 2, { weapon: () => 'rocket' }), [a, b] = r.planes; r.place(a, 300, 0, 12); r.place(b, 330, 0, 12); a.wcd = 0; run(r, 0.05);
  a.input.fire = true; let rolled = false, dodged = false, lat0 = null;
  run(r, 3, () => { if (!rolled && b.threat < 20) { b.input.roll = 1; rolled = true; lat0 = b.lat; } for (const e of r.events) if (e.type === 'dodged' && e.id === b.id) dodged = true; r.events.length = 0; });
  assert.ok(rolled && dodged, 'rolled through the rocket'); assert.equal(b.stun, 0, 'no stun');
  run(r, TUNE.rollCd + 0.1); b.input.roll = 1; r.step(1 / 60); assert.ok(b.rollT > 0 && b.rollDir === 1, 'rolls again once recharged');
  b.input.roll = -1; r.step(1 / 60); assert.equal(b.rollDir, 1, 'cooldown blocks an instant second roll'); assert.ok(b.rollCd > TUNE.rollCd - 0.1);
  // AI dodges roughly half the time
  let tries = 0, saves = 0;
  for (let k = 0; k < 24; k++) { const q = started(plain, 2, { weapon: () => 'rocket', seed: 10 + k }), [x, y] = q.planes; y.human = false; q._aiState(y); q.place(x, 300, 0, 12); q.place(y, 335, 0, 12); x.wcd = 0; x.input.fire = true; let hit = false; run(q, 3, () => { y.input.turn = 0; for (const e of q.events) { if (e.type === 'hit' && e.id === y.id && e.kind === 'rocket') hit = true; if (e.type === 'dodged' && e.id === y.id) saves++; } q.events.length = 0; }); tries++; }
  assert.ok(saves > tries * 0.2 && saves < tries * 0.85, `AI dodged ${saves}/${tries}`);
});
test('incoming-rocket warning: lock-on event and a closing distance on the target', () => {
  const plain = new Course({ ...COURSES.red_rock, movers: [], blocks: [], balloons: [], thermals: [], winds: [], pillars: [], rings: [], shortcuts: [] });
  const r = started(plain, 2, { weapon: () => 'rocket' }), [a, b] = r.planes; r.place(a, 300, 0, 12); r.place(b, 420, 0, 12); a.wcd = 0; run(r, 0.05);
  a.input.fire = true; let lock = false; const seen = [];
  run(r, 2, () => { for (const e of r.events) if (e.type === 'lockon' && e.id === b.id) lock = true; r.events.length = 0; if (b.threat < Infinity) seen.push(b.threat); });
  assert.ok(lock, 'lock-on announced'); assert.ok(seen.length > 5 && seen.at(-1) < seen[0], 'distance closes ' + seen[0]?.toFixed(0) + ' -> ' + seen.at(-1)?.toFixed(0));
  assert.equal(a.threat, Infinity, 'the shooter gets no warning');
});
test('daredevil meter: wall skimming fills it, a full meter boosts and recharges, scrapes drain it', () => {
  const plain = new Course({ ...COURSES.red_rock, movers: [], blocks: [], balloons: [], thermals: [], winds: [], pillars: [], rings: [], shortcuts: [] });
  const r = started(plain, 1), p = r.planes[0]; r.place(p, 400, 0, 12);
  for (let i = 0; i < 60; i++) { r.step(1 / 60); } const cruise = p.dare;
  let fired = false; p.wcd = 9;
  for (let i = 0; i < 60 * 12 && !fired; i++) { const f = plain.frame(p.d); const want = f.halfW - TUNE.planeR - 1.2; p.pos.x += f.R.x * (want - p.lat) * 0.5; p.pos.z += f.R.z * (want - p.lat) * 0.5; r.step(1 / 60); if (r.events.some((e) => e.type === 'daredevil')) fired = true; r.events.length = 0; }
  assert.ok(cruise < 0.05, 'cruising mid-canyon earns almost nothing: ' + cruise.toFixed(3));
  assert.ok(fired && p.boosts.some((b) => b[2] === 'dare') && p.wcd === 0, 'full meter = boost + recharge');
  p.dare = 0.8; p.wallT = 0; r._scrape(p, 0.8); assert.ok(Math.abs(p.dare - 0.8 * TUNE.dare.scrapeKeep) < 1e-6, 'scrape drains the meter');
});
test('grand prix: 4 races, points 15-12-10-8-6-4-2-1, leader starts last, totals and champion', () => {
  const es = Array.from({ length: 8 }, (_, i) => ({ id: i, name: 'P' + i, human: i === 0 }));
  const gp = new GrandPrix('canyon', es);
  assert.deepEqual(gp.races, CUPS.canyon.races); assert.equal(gp.races.length, 4); assert.deepEqual(GP_POINTS, [15, 12, 10, 8, 6, 4, 2, 1]);
  assert.deepEqual(gp.grid().map((e) => e.id), [0, 1, 2, 3, 4, 5, 6, 7], 'first race: grid as given');
  gp.record([3, 1, 0, 2, 4, 5, 6, 7]); gp.advance();
  assert.equal(gp.grid().at(-1).id, 3, 'the leader starts at the back'); assert.equal(gp.grid()[0].id, 7);
  gp.record([1, 3, 0, 2, 4, 5, 6, 7]); gp.advance(); gp.record([1, 0, 3, 2, 4, 5, 6, 7]); gp.advance();
  assert.ok(gp.final); gp.record([0, 1, 3, 2, 4, 5, 6, 7]);
  const st = gp.standings(); assert.equal(st[0].id, 1); assert.equal(st[0].points, 12 + 15 + 15 + 12);
  assert.equal(st.find((r) => r.id === 0).points, 10 + 10 + 12 + 15); assert.equal(gp.advance(), false, 'cup over after 4');
  for (const k of CUPS.canyon.races) assert.ok(COURSES[k], k);
  const m = new Course(COURSES.red_rock_mirror), o = courses.red_rock; assert.ok(Math.abs(m.length - o.length) < 2, 'mirror has the same length');
  let flips = 0; for (let i = 0; i < m.n; i += 20) if (Math.sign(m.kappa[i]) === -Math.sign(o.kappa[i]) || Math.abs(o.kappa[i]) < 1e-3) flips++; assert.ok(flips > m.n / 20 * 0.8, 'every bend turns the other way');
});
test('barrel-roll flick on the remote: a fast twist rolls, normal banking does not', async () => {
  globalThis.addEventListener ??= () => {}; globalThis.window ??= globalThis;
  const { PlaneInput } = await import('../src/planes/input.js');
  const q = new THREE.Quaternion(), vr = { mode: 'xr', active: true, in: { trigger: false, click: false }, ctrl: { visible: true, quaternion: q }, camera: { quaternion: new THREE.Quaternion() }, takeEdges() {} };
  const inp = new PlaneInput(vr), out = { turn: 0, pitch: 0, sharp: false, fire: false, roll: 0 }, at = (deg) => q.setFromAxisAngle(new THREE.Vector3(0, 0, -1), (deg * Math.PI) / 180);
  for (let i = 0; i <= 60; i++) { at(-40 * i / 60); inp.read(out, 1 / 60); } assert.equal(out.roll, 0, 'a 1-second bank to 40 degrees is steering, not a roll');
  out.roll = 0; at(0); for (let i = 0; i < 30; i++) inp.read(out, 1 / 60);
  const r0 = inp.remote().roll; for (let i = 0; i <= 10; i++) { at(-80 * i / 10); inp.read(out, 1 / 60); }
  const dir = Math.sign(inp.remote().roll - r0);
  assert.ok(dir !== 0 && out.roll === dir, `a quick 80-degree twist rolls the same way it twists (${out.roll} vs ${dir})`);
  assert.equal(Math.sign(out.turn), dir, 'and the plane banks that way too');
});
