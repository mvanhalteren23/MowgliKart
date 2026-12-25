import { clamp, wrapAngle } from './track.js';
import { SLIDE } from './race.js';

/**
 * Computer driver: aims at a point up its chosen road, drifts through long bends, dodges trouble and uses items.
 * `ai.per` is the driver's personality (see roster.js). `quiet` = steering only (assist modes).
 */
export function think(race, k, inp, dt, quiet = false) {
  const T = race.track, P = k.path, s = k.loc.s, ai = k.ai, per = quiet ? {} : ai.per, look = 9 + Math.max(0, k.v) * 0.42;
  if (P === T) {
    const b0 = ai.take; if (b0 && (T.delta(b0.from, s) > b0.z0 * b0.ds + 4 || (k.wall > 0 && !k.also && T.delta(b0.from, s) > 0))) ai.take = null; // missed the turning, or up against the barrier beside it
    if (ai.take && !T.here(ai.take) && k.pass !== ai.take) ai.take = null; if (!quiet) for (const b of T.branches) if (T.here(b)) { const g = T.delta(s, b.from); if (g > 0 && g < 45 && ai.ask[b.id] !== k.lap) { ai.ask[b.id] = k.lap; const want = b.def.want !== undefined ? b.def.want + 0.35 * ((per.split ?? 0.4) - 0.4) : b.kind === 'short' ? (per.short ?? 0.4) * (k.item === 'soda' || k.item === 'soda3' ? 1.4 : b.belt ? 0.5 : 1) : per.split ?? 0.4; ai.take = race.rnd() < want ? b : null; } }
  }
  const [R, rs] = race.ahead(k, look), here = (o) => (o.path ?? T) === R; let lat = R.sample(R.line, rs) + (quiet ? 0 : (ai.off * 0.55 * (R.hw / T.hw) + Math.sin(race.time * (0.5 + (per.wob ?? 1) * 0.22) + ai.wob) * 1.1 * Math.min(R.hw / 6, 1)) * (per.wob ?? 1) * (per.wob === 0 ? 0 : 1));
  const see = 34 * (per.dodge ?? 1), dodge = (o, ol, r) => { const g = R.delta(rs - look, o.s); if (g > 1 && g < see && Math.abs(ol - lat) < r) lat = ol + (Math.abs(ol) > 1.5 ? -Math.sign(ol) : k.loc.lat >= ol ? 1 : -1) * r; };
  if (!quiet && k.v > 10) for (const o of race.karts) { // temperament: what this driver does about the kart next to, in front of or behind it
    if (o === k || o.path !== P) continue; const g = o.prog - k.prog, l = o.loc.lat - k.loc.lat;
    if (per.bully && Math.abs(g) < 3.2 && Math.abs(l) < 5 && o.safe <= 0) lat = o.loc.lat + Math.sign(l) * 1.2; else if (per.tail && g > 4 && g < 24) lat += (o.loc.lat - lat) * 0.75; else if (per.block && g < -3 && g > -13 && Math.abs(P.sample(P.k, s + 14)) < 0.012) lat += (o.loc.lat - lat) * 0.7 * per.block;
  }
  if (!quiet && !k.item && k.roll <= 0) for (const r of T.rows) if (here(r)) { const g = R.delta(rs - look, r.s); if (g > 4 && g < 45) { const b = r.boxes[(k.id * 7) % r.boxes.length]; if (b.off <= 0) lat = b.lat; } }
  if (per.coin && k.coins < 10) { let best = 40; for (const c of T.coins) if (c.off <= 0 && here(c)) { const g = R.delta(rs - look, c.s); if (g > 3 && g < best) { best = g; lat = c.lat; } } }
  if (R === T) for (const h of T.hazards) if (T.here(h)) { const g = T.delta(rs - look, h.s); if (g > 1 && g < see + 6) dodge(h, T.hazardLat(h, race.time + g / Math.max(12, k.v)), h.r + 2.4); }
  if (race.boss && R === T) for (const q of race.boss.slams) if (q.t < 0.3 && q.t > -q.warn + 0.35) dodge(q, q.lat, q.r + 1.6); // everybody takes a moment to notice the ring
  for (const g of race.drops) if (here(g)) dodge(g, g.lat, 2.6);
  for (const g of race.slicks) if (here(g) && (g.id * 7 + k.id) % 5 < 2) dodge(g, g.lat, g.r + 1.4); // only some spot the oil in time
  inp.wait = false;
  if (R === T && P === T) { // course features
    const eta = (g) => race.time + g / Math.max(12, k.v);
    for (const j of T.jelly) { const g = T.delta(s, j.s); if (g > 2 && g < 42 && Math.abs(j.lat - k.loc.lat) < 3.2) lat = j.lat; }
    for (const j of T.jets) { const g = T.delta(s, j.s); if (g > 1 && g < 46) { const t = eta(g), safe = j.vents.filter((v) => ![-0.18, 0, 0.18].some((e) => T.jetOn(j, v, t + e))); if (safe.length) lat = safe.sort((a, b) => Math.abs(a.lat - k.loc.lat) - Math.abs(b.lat - k.loc.lat))[0].lat; } }
    for (const w of T.wheels) if (T.here(w)) { const g = T.delta(s, w.s); if (g > 0.5 && g < 58) { const t = g / Math.max(12, k.v), L = R.hw * 0.55, ok = (e) => ![-0.12, 0, 0.12].some((q) => T.shut(w, e, t + q)), a = k.loc.lat >= 0 ? L : -L; if (ok(a)) lat = a; else if (ok(-a) && g > 14) lat = -a; else { lat = a; if (g < 30 && g > 3) inp.wait = true; } } }
    for (const q of T.trains) { const g = T.delta(s, q.s); if (g > 1 && g < 60) { const t = T.trainAt(q, eta(g)), lo = t.lo - 3.4, hi = t.hi + 3.4; if (t.on && lat > lo && lat < hi) { const L = R.hw - 1.6, a = lo > -L ? lo : null, b = hi < L ? hi : null; if (a !== null && (b === null || Math.abs(a - k.loc.lat) < Math.abs(b - k.loc.lat))) lat = a; else if (b !== null) lat = b; else if (g < 30) inp.wait = true; } } }
    for (const [i, d] of T.doors.entries()) { const g = T.delta(s, d.s); if (g > 0 && g < 60) { if (ai.ask['d' + i] !== k.lap) { ai.ask['d' + i] = k.lap; ai.door = race.rnd() < (quiet ? 0.7 : 0.25 + 0.5 * (per.short ?? 0.4)) ? d : null; } if (ai.door === d) lat = T.hazardLat(d, eta(g)); } }
  }
  if (T.form(R, rs) === 'plane') for (const r of T.rings) if (r.fly && r.path === R && T.here(r)) { const g = r.s - rs + look * 0.6; if (g > 0 && g < 60) { if ((k.id * 5 + Math.round(r.s)) % 3) lat = r.lat; break; } }
  lat = clamp(lat, -R.hw + 1.6, R.hw - 1.6);
  const p = R.point(rs, lat, (k._p ??= {})), want = Math.atan2(p.x - k.x, p.z - k.z), err = -wrapAngle(want - k.a); // + = steer right
  inp.steer = clamp(err * 3.2, -1, 1); inp.gas = 1; inp.brake = 0; inp.driftP = false; inp.itemP = false; inp.back = false; inp.fwd = false; inp.g1P = inp.g2P = false;
  if (Math.abs(err) > 0.9 && k.v > 14) inp.gas = 0.4; if (inp.wait) { inp.gas = 0.15; inp.brake = k.v > 12 ? 0.5 : 0; }
  if (k.form === 'plane') { // aim for the next hoop, otherwise keep a comfortable height
    let up = 3.5 + (k.id % 4) * 0.8; for (const r of T.rings) if (r.fly && r.path === P && T.here(r)) { const g = r.s - s; if (g > 0 && g < 75) { up = r.up; break; } } inp.drift = k.alt + k.valt * 0.35 < up - 0.8; if (quiet) return;
  } else if (quiet) { inp.drift = false; return; }

  const bend = (d) => { const [Q, q] = race.ahead(k, d); return Q.sample(Q.k, q); }, c = bend(14), c2 = bend(34), eager = per.drift ?? 1;
  if (k.form === 'plane') { /* no drifting up here */ } else if (k.drift) {
    inp.steer = clamp((err * 3.4 * 1.32 - k.drift * SLIDE.hold) / SLIDE.play, -1, 1);
    inp.drift = !(err * k.drift < -0.13 || (Math.abs(c) < 0.006 && Math.abs(bend(5)) < 0.009));
  } else {
    const dir = Math.sign(c), go = Math.abs(c) > 0.0125 / eager && c * c2 > 0 && Math.abs(c2) > 0.008 / eager && k.v > race.cls.speed * 0.6 && !k.air && Math.sign(err) === dir && Math.abs(k.loc.lat) < P.hw - 1.5 && !k.also && !k.done;
    if (go && !inp.drift) { inp.driftP = true; inp.drift = true; } else if (!go) inp.drift = false;
    if (inp.drift) inp.steer = dir * Math.max(0.4, Math.abs(inp.steer));
  }
  if (k.air && k.form !== 'plane' && !k.trick && k.airT > 0.12 && ((k.id + race.cls.speed) % 3 > 0.5 || eager > 1)) inp.driftP = true;

  if (k.item && !k.done && k.roll <= 0) {
    ai.use -= dt; if (ai.use <= 0) { const id = k.item; if (moment(race, k, id, ai.use, per) || (per.wild && race.rnd() < 0.02)) { inp.itemP = true; inp.fwd = !!per.wild && race.rnd() < 0.5; ai.use = (id === 'sling' ? 0.35 : 1.2 + race.rnd() * 2) * Math.min(1.3, per.hold ?? 1); } }
  }
}
/** Is this a good moment to use that item? `wait` counts down below zero the longer it has been held. */
export function moment(race, k, id, wait = 0, per = {}) {
  const P = k.path, long = -6 * (per.hold ?? 1), [Q, q] = race.ahead(k, 14), c = Q.sample(Q.k, q);
  const near = (lo, hi, w) => race.karts.some((o) => { const g = o.prog - k.prog; return o !== k && !o.done && g > lo && g < hi && o.path === P && Math.abs(o.loc.lat - k.loc.lat) < w; });
  const straight = Math.abs(c) < 0.008 || k.rough || P.belt, threat = race.shots.some((s) => (s.tgt === k || s.v > 0) && s.by !== k && k.prog - s.prog > 0 && k.prog - s.prog < 40 && (s.tgt === k || s.path === P)), foe = race.boss && k.human >= 0 && !race.boss.done && race.boss.prog - k.prog > 0 && race.boss.prog - k.prog < 60;
  return { soda: straight, soda3: straight, banana: near(-25, -3, 9) || threat, banana3: near(-25, -3, 9), sling: near(4, 38, 2.2) || foe, snow: near(5, 45, 3) || foe, missile: k.rank > 1 || foe, missile3: k.rank > 1 || foe, hen: k.rank > 2 || foe, bubble: threat || wait < long, boom: threat || near(-9, 9, 9), roar: k.rank > 2 || foe, comet: true }[id] || wait < long - 4;
}
