import { clamp, wrapAngle } from './track.js';
/**
 * Five items that change the race instead of just hitting somebody:
 *   potato  a ticking bomb that sticks to the next racer. Bump into anybody and it is theirs. Whoever holds it at the end goes up with everyone beside them
 *   sheep   a flock charging up the road, with gaps to steer through
 *   bees    three guards round your kart: they sting whoever comes too close and dive in front of shots
 *   clock   a dome of slow time laid across the road; only its owner drives through at full speed
 *   swap    you and the racer in front change places
 */
export const TRICKS = ['potato', 'sheep', 'bees', 'clock', 'swap'];
export const FUSE = 6.5, DOME = 9.5, HIVE = 10, STING = 6.2;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), busy = (o) => o.done || o.out2 || o.held || o.fall > 0;
const popped = (race, o) => { if (!(o.bubble > 0)) return false; o.bubble = 0; o.safe = Math.max(o.safe, 0.6); race.emit('pop', o); return true; };
/** Who gets the potato: the next racer in front, or the nearest behind for whoever leads. In an arena, simply the nearest. */
export function potatoFor(race, k) {
  if (race.extra?.boss) return race.extra.mark; const l = race.karts.filter((o) => o !== k && !busy(o) && !race.bombs.some((b) => b.on === o)); if (!l.length) return null;
  if (race.extra) return l.sort((a, b) => flat(a, k) - flat(b, k))[0]; const up = l.filter((o) => o.prog > k.prog && o.prog - k.prog < 130).sort((a, b) => a.prog - b.prog)[0]; return up ?? l.filter((o) => o.prog <= k.prog && k.prog - o.prog < 60).sort((a, b) => b.prog - a.prog)[0] ?? null;
}
/** Who you would change places with: the racer straight ahead, if there is one within reach. */
export function swapFor(race, k) { if (race.extra || k.out || k.fall > 0 || k.held) return null; return race.karts.filter((o) => o !== k && !busy(o) && !o.out && !(o.comet > 0) && o.prog - k.prog > 2 && o.prog - k.prog < 170).sort((a, b) => a.prog - b.prog)[0] ?? null; }
/** Is there anything to use it on? If not, it stays in your hand. */
export const ready = (race, k, it) => (it === 'swap' ? !!swapFor(race, k) : it === 'potato' ? !!potatoFor(race, k) : it === 'sheep' ? k.form !== 'plane' : true);

const WHERE = ['x', 'y', 'z', 'a', 'ga', 'v', 'vy', 'dy', 'kx', 'kz', 'loc', 'path', 'ms', 'prog', 'air', 'airT', 'alt', 'valt', 'form', 'shotV', 'ring8', 'lu', 'loff', 'lgo', 'ldy', 'lda', 'loopV', 'th', 'foldT', 'also', 'alsoOn', '_o', 'pass', 'onSide', 'lean', 'rough', 'goo', 'swap', 'st', 'wob', 'wobD', 'hangT', 'arc'];
export function trick(race, k, it, back) {
  const T = race.track;
  if (it === 'potato') { const o = potatoFor(race, k); race.bombs.push({ id: race.uid++, by: k, on: o, t: FUSE, fly: 0.65, x: k.x, y: k.y + 1.6, z: k.z, sx: k.x, sy: k.y + 1.6, sz: k.z, cool: 0 }); return; }
  if (it === 'sheep') {
    const P = k.path, w = Math.max(3.6, (P.hw * 2 - 1.5) / 5), v = Math.max(k.v, race.cls.speed * 0.55) + 12, gap = Math.floor(race.rnd() * 5); // five lanes, one of them always left open
    for (let i = 0, n = 0; i < 5; i++) { if (i === gap) continue; const s = k.loc.s + 3 + (n++ % 2) * 3.4 + race.rnd(), lat = clamp((i - 2) * w, 1 - P.hw, P.hw - 1), p = P.point(P.wrap(s), lat); race.shots.push({ id: race.uid++, by: k, kind: 'sheep', life: 4.6, path: P, s: P.wrap(s), ms: k.ms + s - k.loc.s, prog: k.prog + s - k.loc.s, lat, lane: lat, v, vl: 0, r2: 2.3, x: p.x, y: p.y, z: p.z, a: p.a, fan: (i - 2) * 0.24 }); }
    return;
  }
  if (it === 'bees') { k.bees = 3; k.beeT = HIVE; k.beeC = 0.5; return; }
  if (it === 'clock') {
    let x, y, z, P = k.path, s = k.loc.s; if (race.extra && !race.extra.boss) { x = k.x + Math.sin(k.a) * (back ? -5 : 15); z = k.z + Math.cos(k.a) * (back ? -5 : 15); y = k.y; } else { [P, s] = back ? [P, P.wrap(s - 5)] : race.ahead(k, 36); s = P.wrap(s); const p = P.point(s, 0); x = p.x; y = p.y; z = p.z; }
    race.domes.push({ id: race.uid++, by: k, path: P, s, x, y, z, r: DOME, t: 6, fly: back ? 0.15 : 0.6, sx: k.x, sy: k.y + 1.5, sz: k.z }); return;
  }
  if (it === 'swap') {
    const o = swapFor(race, k); race.boost(k, 0.6, 1.3); if (popped(race, o)) return; if (o.lid > 0) { race.emit('reflect', o, { by: k }); return; }
    const from = { x: k.x, y: k.y, z: k.z }, to = { x: o.x, y: o.y, z: o.z }; for (const f of WHERE) { const q = k[f]; k[f] = o[f]; o[f] = q; }
    for (const q of [k, o]) { q.drift = 0; q.driftT = 0; q.tier = 0; q.trail = false; q.hop = 0; q.ai.take = null; q.ai.door = null; q.tilt = null; q.v = Math.max(q.v, race.cls.speed * 0.6); } if (k.spin > 0) k.spin = 0; k.safe = Math.max(k.safe, 0.8); o.safe = Math.max(o.safe, 1.2);
    race.emit('swapped', k, { from, o }); race.emit('swapped', o, { from: to, o: k, by: k }); void T;
  }
}
/** Two karts have touched: anything ticking changes hands. */
export function pass(race, a, b) { for (const q of race.bombs) { if (q.fly > 0 || q.cool > 0) continue; const to = q.on === a ? b : q.on === b ? a : null; if (!to || busy(to) || to.comet > 0 || to.safe > 1.5) continue; q.on = to; q.cool = 0.8; q.t = Math.max(q.t, 0.9); race.emit('passed', to, { from: to === a ? b : a }); } }
export const holds = (race, k) => race.bombs.find((q) => q.on === k && q.fly <= 0);
/** Is this spot inside slow time laid by somebody else? */
export const slowed = (race, q, by) => race.domes.some((d) => d.fly <= 0 && d.by !== by && Math.hypot(d.x - q.x, d.z - q.z) < d.r && Math.abs(d.y - q.y) < 7);

export function stepTricks(race, dt) {
  for (const q of race.bombs) {
    const o = q.on, y = (o.y ?? 0) + (o.hunt ? 5 : 1.9); q.cool -= dt;
    if (q.fly > 0) { q.fly -= dt; const u = 1 - Math.max(0, q.fly) / 0.65; q.x = q.sx + (o.x - q.sx) * u; q.z = q.sz + (o.z - q.sz) * u; q.y = q.sy + (y - q.sy) * u + Math.sin(u * Math.PI) * 4; if (q.fly > 0) continue; if (!o.hunt) { if (busy(o) || o.comet > 0) { q.gone = true; continue; } if (popped(race, o)) { q.gone = true; continue; } if (o.lid > 0) { race.emit('reflect', o, { by: q.by }); if (!busy(q.by)) q.on = q.by; else q.gone = true; } } race.emit('stuck', o.hunt ? null : q.on, { by: q.by }); }
    if (!o.hunt && (q.on.done || q.on.out2)) { q.gone = true; continue; } q.x = q.on.x; q.z = q.on.z; q.y = (q.on.y ?? 0) + (o.hunt ? 5 : 1.9); const was = q.t; q.t -= dt; const beat = q.t > 3 ? 0.6 : q.t > 1.3 ? 0.3 : 0.14; if (Math.floor(was / beat) !== Math.floor(q.t / beat)) race.emit('tick', q.on.hunt ? null : q.on, { left: q.t });
    if (q.t > 0) continue; q.gone = true; const at = { x: q.x, y: (q.on.y ?? 0) + 0.8, z: q.z }; race.emit('kaboom', null, { ...at, kind: 'potato', size: 1.5 }); race.live?.boom(at.x, at.y, at.z, 13, 17);
    if (q.on.hunt) { race.extra.hurt(4, q.by); continue; } const h = q.on; if (h.safe > 0 && h.safe < 0.9) h.safe = 0; race.hit(h, q.by === h ? null : q.by, 'potato', { x: at.x - Math.sin(h.a), z: at.z - Math.cos(h.a) }); for (const k of race.karts) if (k !== h && flat(k, at) < 7 && Math.abs(k.y - h.y) < 4) race.hit(k, q.by === k ? null : q.by, 'potato', at);
  }
  race.bombs = race.bombs.filter((q) => !q.gone);
  for (const d of race.domes) { if (d.fly > 0) { d.fly -= dt; if (d.fly <= 0) race.emit('dome', null, { x: d.x, y: d.y, z: d.z }); continue; } d.t -= dt; for (const k of race.karts) { if (k === d.by || k.comet > 0 || Math.hypot(k.x - d.x, k.z - d.z) > d.r || Math.abs(k.y - d.y) > 7) continue; if (k.bubble > 0) { popped(race, k); k.noslow = d.id; } if (k.noslow === d.id) continue; if (!(k.mud > 0)) race.emit('slowed', k, { by: d.by }); k.mud = 0.12; } }
  race.domes = race.domes.filter((d) => d.t > 0);
  for (const k of race.karts) {
    if (!(k.bees > 0)) continue; k.beeT -= dt; k.beeC -= dt; if (k.beeT <= 0 || k.done || k.out2) { k.bees = 0; race.emit('beesgone', k); continue; }
    for (const q of race.shots) { if (q.by === k || q.life <= 0 || q.kind === 'hen' || flat(q, k) > 6.5 || Math.abs(q.y - k.y) > 3) continue; if (q.tgt !== k && !((k.prog - q.prog) * Math.sign(q.v) > -1 && Math.abs(q.lat - k.loc.lat) < 3.2)) continue; q.life = 0; k.bees--; race.emit('sting', k, { x: q.x, y: q.y + 0.8, z: q.z }); if (k.bees <= 0) break; }
    if (k.bees > 0 && k.beeC <= 0) for (const o of race.karts) { if (o === k || busy(o) || o.safe > 0 || o.comet > 0 || flat(o, k) > STING || Math.abs(o.y - k.y) > 3 || race.extra?.boss) continue; k.beeC = 1.3; k.bees--; race.emit('sting', k, { x: o.x, y: o.y + 1.2, z: o.z, o }); race.hit(o, k, 'bee'); break; }
    if (k.bees <= 0) race.emit('beesgone', k);
  }
}
/** How a computer driver decides. */
export function wise(race, k, id, near) {
  switch (id) {
    case 'bees': return near(-16, -2, 7) || near(-2, 7, 5) || race.shots.some((q) => q.tgt === k);
    case 'sheep': return k.form !== 'plane' && near(6, 48, 9);
    case 'potato': return !!potatoFor(race, k) && (k.rank > 1 || near(-20, -4, 8));
    case 'clock': return near(22, 70, 12) || near(-24, -5, 9);
    case 'swap': { const o = swapFor(race, k); return !!o && o.prog - k.prog > 14; }
  } return undefined;
}
void wrapAngle;
