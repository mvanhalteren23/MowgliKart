import { clamp, wrapAngle } from './track.js';
/**
 * Grand Prix upgrades. After each race everybody, computer drivers too, picks one gadget. It charges by itself during the next races.
 * Picking one you already own raises its level: it charges faster and does a little more. Two can be carried.
 * cd = seconds to charge at each level. These come from `node art/balance.mjs`, which races them all against each other.
 */
export const GADGETS = {
  hook: { name: 'Sticky Hand', job: 'Grab', note: 'A stretchy hand that yanks back the racer in front', up: 'Longer reach, longer pull', cd: [20, 17, 15], reach: [44, 52, 60], hold: [0.9, 1.05, 1.2] },
  lid: { name: 'Bin Lid Shield', job: 'Defend', note: 'Bounces shots back at whoever fired them', up: 'Stays up longer', cd: [25, 20, 16], time: [3.6, 4.2, 4.8] },
  oil: { name: 'Oil Slick', job: 'Trap', note: 'Racers who cross it lose their grip for a few seconds', up: 'Bigger puddle, longer slide', cd: [32, 28.5, 26], size: [2.4, 2.6, 2.8], slide: [1.6, 1.7, 1.8] },
  pogo: { name: 'Pogo Springs', job: 'Jump', note: 'Leap over trouble and land with a boost', up: 'Bigger landing boost', cd: [21, 17.5, 15], land: [1.1, 1.35, 1.6] },
  vac: { name: 'Super Vacuum', job: 'Steal', note: 'Sucks the item and coins off the nearest racer', up: 'Reaches further, takes more coins', cd: [34, 30, 27], reach: [24, 29, 34], coins: [3, 4, 5] },
};
export const GADGET_IDS = Object.keys(GADGETS), MAX_GEAR = 2, MAX_LV = 3, START = 0.5;

/** What picking `id` would do to this set of gadgets: { kind: 'new' | 'up' | 'max' | 'swap', lv, out }. */
export function preview(gear, id) {
  const own = gear.find((g) => g.id === id); if (own) return own.lv < MAX_LV ? { kind: 'up', lv: own.lv + 1 } : { kind: 'max', lv: own.lv };
  if (gear.length < MAX_GEAR) return { kind: 'new', lv: 1 }; const out = gear.reduce((a, b) => (b.lv < a.lv ? b : a)); return { kind: 'swap', lv: out.lv, out: out.id }; // a swap keeps the level, so nobody loses earlier picks
}
export function addGear(gear, id) {
  const p = preview(gear, id), l = gear.map((g) => ({ id: g.id, lv: g.lv })); if (p.kind === 'new') l.push({ id, lv: 1 }); else if (p.kind === 'up') l.find((g) => g.id === id).lv = p.lv; else if (p.kind === 'swap') l.find((g) => g.id === p.out).id = id; return l;
}
/** A computer driver's pick: anything that moves it forward, now and then a swap. */
export function autoPick(gear, rnd = Math.random) { const ok = GADGET_IDS.filter((id) => ['new', 'up'].includes(preview(gear, id).kind)), l = ok.length ? ok : GADGET_IDS; return l[Math.floor(rnd() * l.length)]; }

const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const open = (o) => !o.done && !(o.comet > 0) && !(o.safe > 0);
/** Who the sticky hand would reach: the closest racer in front, on the same bit of road. */
export function hookTarget(race, k, g) { const r = GADGETS.hook.reach[g.lv - 1]; let best = null, d = 1e9; for (const o of race.karts) { const q = o.prog - k.prog; if (o === k || !open(o) || q < 4 || q > r || q >= d || near(o, k) > r || Math.abs(o.y - k.y) > 9 || race.hooks.some((h) => h.tgt === o)) continue; d = q; best = o; } return best; }
export function vacTarget(race, k, g) { const r = GADGETS.vac.reach[g.lv - 1]; let best = null, d = 1e9; for (const o of race.karts) { const q = near(o, k) - (o.item ? 100 : 0); if (o === k || !open(o) || near(o, k) > r || Math.abs(o.y - k.y) > 6 || q >= d) continue; d = q; best = o; } return best; }
const incoming = (race, k, d) => race.shots.some((q) => { if (q.by === k) return false; const g = (k.prog - q.prog) * Math.sign(q.v); return g > 0 && g < d && (q.tgt === k || (q.path === k.path && !q.tgt && Math.abs(q.lat - k.loc.lat) < 3)); });
/** Would it do any good right now? Used by computer drivers, and by the one-button controls. */
export function useful(race, k, g) {
  if (g.c < 1 || k.spin > 0 || k.comet > 0 || k.done) return false; const P = k.path, s = k.loc.s, flat = Math.abs(P.sample(P.k, s + 12)) < 0.009 && Math.abs(P.sample(P.k, s + 34)) < 0.012;
  switch (g.id) {
    case 'hook': return k.rank > 1 && !!hookTarget(race, k, g);
    case 'lid': return incoming(race, k, 30);
    case 'oil': return !k.air && k.form !== 'plane' && race.karts.some((o) => { const q = k.prog - o.prog; return o !== k && !o.done && q > 5 && q < 32 && o.path === P && Math.abs(o.loc.lat - k.loc.lat) < 5; });
    case 'pogo': return !k.air && k.form !== 'plane' && !k.drift && !k.also && k.v > race.cls.speed * 0.7 && !(k.boost > 0.3) && (flat || (incoming(race, k, 12) && Math.abs(P.sample(P.k, s + 12)) < 0.02));
    case 'vac': { const o = vacTarget(race, k, g); return !!o && ((!!o.item && !k.item && k.roll <= 0) || (o.coins >= 3 && k.coins < 6)); }
  }
}
/** Pull the trigger. Returns false, and keeps the charge, when there is nothing to use it on. */
export function fire(race, k, g) {
  if (!g || g.c < 1 || k.spin > 0 || k.comet > 0 || k.done) { if (g) race.emit('dud', k, { id: g.id }); return false; } const D = GADGETS[g.id], i = g.lv - 1;
  if (g.id === 'hook') { const o = hookTarget(race, k, g); if (!o) { race.emit('dud', k, { id: g.id, why: 'far' }); return false; } race.hooks.push({ id: race.uid++, by: k, tgt: o, age: 0, fly: clamp(near(o, k) / 85, 0.2, 0.55), hold: D.hold[i], on: false }); }
  else if (g.id === 'lid') k.lid = D.time[i];
  else if (g.id === 'oil' && k.form === 'plane') { race.emit('dud', k, { id: g.id }); return false; }
  else if (g.id === 'oil') { const P = k.path, s = P.wrap(k.loc.s - 4.5), lat = clamp(k.loc.lat, 1.5 - P.hw, P.hw - 1.5), p = P.point(s, lat); race.slicks.push({ id: race.uid++, by: k, path: P, s, lat, x: p.x, y: p.y, z: p.z, a: p.a, r: D.size[i], slide: D.slide[i], life: 14, arm: 1.2 }); }
  else if (g.id === 'pogo') { if (k.air || k.form === 'plane') { race.emit('dud', k, { id: g.id }); return false; } k.air = true; k.airT = 0; k.trick = 1; k.vy = 13.5 * Math.sqrt(race.grav / 28); k.drift = 0; k.driftT = 0; k.tier = 0; k.pogo = D.land[i]; race.boost(k, 0.5, 1.2); }
  else if (g.id === 'vac') {
    const o = vacTarget(race, k, g); let got = null, n = 0; if (o) { if (o.lid > 0) race.emit('reflect', o, { by: k }); else if (o.bubble > 0) { o.bubble = 0; race.emit('pop', o); } else { n = Math.min(o.coins, D.coins[i]); o.coins -= n; k.coins = Math.min(10, k.coins + n); if (o.item && !k.item && k.roll <= 0) { got = o.item; k.item = o.item; k.uses = o.uses; k.ai.use = 1 + race.rnd() * 2; o.item = null; o.uses = 0; o.trail = false; } race.emit('robbed', o, { by: k, item: got }); } }
    for (const c of race.track.coins) if (c.off <= 0 && Math.hypot(c.x - k.x, c.z - k.z) < 16 && Math.abs(c.y - k.y) < 3) { c.off = 9; if (k.coins < 10) k.coins++; } k.vacT = 0.7; race.boost(k, 0.35, 1.2); race.emit('gadget', k, { id: 'vac', tgt: o, item: got, coins: n }); g.c = 0; return true;
  }
  g.c = 0; race.emit('gadget', k, { id: g.id }); return true;
}
/** One kart: charge up, then act on the buttons. */
export function gear(race, k, inp, dt) {
  for (const g of k.gear) if (g.c < 1 && !k.done) { g.c = Math.min(1, g.c + dt / GADGETS[g.id].cd[g.lv - 1]); if (g.c >= 1) race.emit('ready', k, { id: g.id }); }
  if (k.done || !k.gear.length) return; if (inp.g1P) fire(race, k, k.gear[0]); if (inp.g2P && k.gear[1]) fire(race, k, k.gear[1]);
  if (inp.itemP && !k.item && k.roll <= 0 && !k.trail && (inp.one || (k.human >= 0 && k.assist === 'little'))) { const g = k.gear.find((q) => useful(race, k, q)); if (g) fire(race, k, g); } // one-button players: the item button also works the gadgets
  if (k.human < 0) { k.ai.gt = (k.ai.gt ?? 0) - dt; if (k.ai.gt <= 0) { k.ai.gt = 0.25; for (const g of k.gear) if (useful(race, k, g) && race.rnd() < (g.id === 'lid' ? 0.6 : 0.3)) { fire(race, k, g); break; } } }
}
/** Hands in flight and oil on the road. */
export function stepGadgets(race, dt) {
  for (const h of race.hooks) {
    h.age += dt; const { by, tgt } = h; if (tgt.done || by.done || tgt.comet > 0 || by.spin > 0) { h.end = true; continue; }
    if (!h.on) { if (h.age < h.fly) continue; h.on = true; h.age = 0;
      if (tgt.safe > 0) { h.end = true; continue; } if (tgt.bubble > 0) { tgt.bubble = 0; tgt.safe = 0.6; race.emit('pop', tgt); h.end = true; continue; }
      if (tgt.hop > 0 && tgt.human >= 0) { race.boost(tgt, 0.6, 1.28); race.emit('dodge', tgt); h.end = true; continue; }
      if (tgt.lid > 0) { h.by = tgt; h.tgt = by; h.back = true; race.emit('reflect', tgt, { by }); } race.emit('grab', h.tgt, { by: h.by }); continue; }
    if (h.age > h.hold * (tgt.assist === 'little' ? 0.6 : 1) || near(by, tgt) > 90) { h.end = true; tgt.safe = Math.max(tgt.safe, 1); race.emit('snap', tgt, { by }); if (!h.back) race.boost(by, 0.6, 1.3); continue; /* the band snaps back and flings its owner forward */ }
    tgt.tug = 0.1; tgt.drift = 0; tgt.driftT = 0; tgt.tier = 0; if (!h.back) race.boost(by, 0.1, 1.3);
  }
  race.hooks = race.hooks.filter((h) => !h.end);
  for (const o of race.slicks) { o.life -= dt; o.arm -= dt; for (const k of race.karts) {
    if ((k === o.by && o.arm > 0) || k.air || k.done || k.safe > 0 || k.comet > 0 || k.slick > 0 || (k.hop > 0 && k.human >= 0) || Math.abs(k.y - o.y) > 2 || Math.hypot(k.x - o.x, k.z - o.z) > o.r + 0.3) continue;
    if (k.bubble > 0) { k.bubble = 0; k.safe = 1; race.emit('pop', k); continue; }
    k.slick = (k.assist === 'little' ? 0.7 : o.slide) * clamp(1 - 0.06 * k.stat.grip, 0.6, 1.4); k.safe = k.slick + 0.5; k.swing = race.rnd() < 0.5 ? -1 : 1; k.drift = 0; k.driftT = 0; k.tier = 0; k.boost = 0; k.trail = false; o.life = Math.min(o.life, 9); race.emit('oiled', k, { by: o.by }); if (o.by !== k && !o.by.done) { o.by.coins = Math.min(10, o.by.coins + 1); if (!o.by.spin && !o.by.slick) race.boost(o.by, 0.4, 1.25); } // a catch pays, like any other hit
      } }
  race.slicks = race.slicks.filter((o) => o.life > 0);
}
/** The bin lid at work: a shot changes owner and heads back to whoever sent it. */
export function reflect(race, q, k) {
  const old = q.by; race.emit('reflect', k, { by: old, kind: q.kind }); race.boost(k, 0.7, 1.28); q.back = (q.back ?? 0) + 1; if (old === k || old.done || q.back > 3) { q.life = 0; return; }
  Object.assign(q, { by: k, tgt: old, age: 0, miss: null, mark: null, vl: 0, wx: undefined, life: 6 }); if (q.kind === 'hen') { q.dive = true; return; }
  const d = old.prog >= k.prog ? 1 : -1; Object.assign(q, { v: d > 0 ? race.cls.speed * 1.9 : -race.cls.speed * 0.9, path: k.path, s: k.path.wrap(k.loc.s + d * 2.6), lat: k.loc.lat }); q.ms = race.track.lapS(q.path, q.s); q.prog = k.prog + d * 2.6;
}
/** Same for things that are not flying: a banana is flicked onto the road in front of its owner, a blast comes straight back. */
export function rebound(race, k, by, why) {
  race.emit('reflect', k, { by, kind: why }); if (why !== 'banana') { if (!(by.lid > 0)) race.hit(by, k, why); return; }
  if (by.done || Math.abs(by.prog - k.prog) > 140) return; const [P, s] = race.ahead(by, by.v * 0.75 + 5), p = P.point(P.wrap(s), by.loc.lat); race.drops.push({ id: race.uid++, by: k, path: P, s: P.wrap(s), lat: by.loc.lat, x: p.x, y: p.y, z: p.z, life: 20, arm: 0.5, fly: 0.55, sx: k.x, sy: k.y + 1.4, sz: k.z });
}
