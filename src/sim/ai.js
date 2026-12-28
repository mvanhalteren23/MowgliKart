import { wise } from './tricks.js';
import { clamp, wrapAngle } from './track.js';
import { SLIDE } from './race.js';

/**
 * Computer driver: aims at a point up its chosen road, drifts through long bends, dodges trouble and uses items.
 * `ai.per` is the driver's personality (see roster.js). `quiet` = steering only (assist modes).
 */
export function think(race, k, inp, dt, quiet = false) {
  const T = race.track, P = k.path, s = k.loc.s, ai = k.ai, per = quiet ? {} : ai.per, look = 9 + Math.max(0, k.v) * 0.42;
  if (P === T) {
    const b0 = ai.take; if (b0 && b0.shut) ai.take = null; else if (b0 && (T.delta(b0.from, s) > b0.z0 * b0.ds + 4 || (k.wall > 0 && !k.also && T.delta(b0.from, s) > 0))) ai.take = null; // missed the turning, or up against the barrier beside it
    if (ai.take && !T.here(ai.take) && k.pass !== ai.take) ai.take = null;
    if (!quiet) for (const b of T.branches) { if (b.shut || !T.here(b) || b.loft) continue; const g = T.delta(s, b.from); if (g > 0 && g < 45 && ai.ask[b.id] !== k.lap) { ai.ask[b.id] = k.lap; if (b.def.gamble) { ai.take = T.stunts.dare(race, k, b, g) ? b : null; continue; } const want = b.def.want !== undefined ? b.def.want + 0.35 * ((per.split ?? 0.4) - 0.4) : b.kind === 'short' ? (per.short ?? 0.4) * (k.item === 'soda' || k.item === 'soda3' ? 1.4 : b.belt ? 0.5 : 1) : per.split ?? 0.4; ai.take = race.rnd() < want ? b : null; } }
  }
  const [R, rs] = race.ahead(k, look), here = (o) => (o.path ?? T) === R; let lat = R.sample(R.line, rs) + (quiet ? 0 : (ai.off * 0.55 * (R.HW(rs) / T.hw) + Math.sin(race.time * (0.5 + (per.wob ?? 1) * 0.22) + ai.wob) * 1.1 * Math.min(R.hw / 6, 1)) * (per.wob ?? 1) * (per.wob === 0 ? 0 : 1));
  const see = 34 * (per.dodge ?? 1), dodge = (o, ol, r) => { const g = R.delta(rs - look, o.s); if (g > 1 && g < see && Math.abs(ol - lat) < r) lat = ol + (Math.abs(ol) > 1.5 ? -Math.sign(ol) : k.loc.lat >= ol ? 1 : -1) * r; };
  if (!quiet && k.v > 10) for (const o of race.karts) { // temperament: what this driver does about the kart next to, in front of or behind it
    if (o === k || o.path !== P) continue; const g = o.prog - k.prog, l = o.loc.lat - k.loc.lat;
    if (per.bully && Math.abs(g) < 3.2 && Math.abs(l) < 5 && o.safe <= 0) lat = o.loc.lat + Math.sign(l) * 1.2; else if (per.tail && g > 4 && g < 24) lat += (o.loc.lat - lat) * 0.75; else if (per.block && g < -3 && g > -13 && Math.abs(P.sample(P.k, s + 14)) < 0.012) lat += (o.loc.lat - lat) * 0.7 * per.block;
  }
  if (!quiet && !k.item && k.roll <= 0) for (const r of T.rows) if (here(r)) { const g = R.delta(rs - look, r.s); if (g > 4 && g < 45) { const b = r.boxes[(k.id * 7) % r.boxes.length]; if (b.off <= 0) lat = b.lat; } }
  if (per.coin && k.coins < 10) { let best = 40; for (const c of T.coins) if (c.off <= 0 && !c.wild && here(c)) { const g = R.delta(rs - look, c.s); if (g > 3 && g < best) { best = g; lat = c.lat; } } }
  if (R === T) for (const h of T.hazards) if (T.here(h)) { const g = T.delta(rs - look, h.s); if (g > 1 && g < see + 6) dodge(h, T.hazardAt(h, race.time + g / Math.max(12, k.v)), h.r + 2.4); }
  { const m = race.live?.moment; if (m?.t >= 0 && R === T) { const w = m.way(k, T.delta(s, m.s), quiet); if (w !== null) lat = w; for (const b of m.bombs) dodge(b, b.lat, b.r + 1.6); } const f = race.live?.volcano; if (f && R === T) for (const b of f.bombs) if (b.t > 0 && b.t < 1.5) dodge(b, b.lat, b.r + 1.8); }
  if (race.live) { for (const o of race.live.things) if (o.path === R) dodge(o, o.lat, o.r + 1.8); if (!quiet && race.live.w.wet > 0.4) for (const o of race.live.puddles) if (o.path === R) dodge(o, o.lat, o.r * race.live.pond * 0.9); }
  for (const g of race.drops) if (here(g)) dodge(g, g.lat, 2.6);
  const foe = race.extra?.mark; if (foe && !quiet && k.item && R === T && foe.prog - k.prog > 3 && foe.prog - k.prog < 60) lat = foe.loc.lat;
  for (const g of race.slicks) if (here(g) && (g.id * 7 + k.id) % 5 < 2) dodge(g, g.lat, g.r + 1.4); // only some spot the oil in time
  inp.wait = false;
  if (R === T && P === T) { // course features
    const eta = (g) => race.time + g / Math.max(12, k.v);
    for (const j of T.jelly) { const g = T.delta(s, j.s); if (g > 2 && g < 42 && Math.abs(j.lat - k.loc.lat) < 3.2) lat = j.lat; }
    for (const j of T.jets) { const g = T.delta(s, j.s); if (g > 1 && g < 46) { const t = eta(g), safe = j.vents.filter((v) => ![-0.18, 0, 0.18].some((e) => T.jetOn(j, v, t + e))); if (safe.length) lat = safe.sort((a, b) => Math.abs(a.lat - k.loc.lat) - Math.abs(b.lat - k.loc.lat))[0].lat; } }
    for (const q of T.trains) { const g = T.delta(s, q.s); if (g > 1 && g < 60) { const t = T.trainAt(q, eta(g)), lo = t.lo - 3.4, hi = t.hi + 3.4; if (t.on && lat > lo && lat < hi) { const L = R.hw - 1.6, a = lo > -L ? lo : null, b = hi < L ? hi : null; if (a !== null && (b === null || Math.abs(a - k.loc.lat) < Math.abs(b - k.loc.lat))) lat = a; else if (b !== null) lat = b; else if (g < 30) inp.wait = true; } } }
    for (const [i, d] of T.doors.entries()) { const g = T.delta(s, d.s); if (g > 0 && g < 60) { if (ai.ask['d' + i] !== k.lap) { ai.ask['d' + i] = k.lap; ai.door = race.rnd() < (quiet ? 0.7 : 0.25 + 0.5 * (per.short ?? 0.4)) ? d : null; } if (ai.door === d) lat = T.hazardLat(d, eta(g)); } }
  }
  if (T.form(R, rs) === 'plane') for (const r of T.rings) if (r.fly && r.path === R && T.here(r)) { const g = r.s - rs + look * 0.6; if (g > 0 && g < 60) { if ((k.id * 5 + Math.round(r.s)) % 3) lat = r.lat; break; } }
  let hi = R.HW(rs) - 1.6, lo = -hi; ai.wall = false; if (P === T && R === T && T.walls) { const q = T.bowl(s, 0, 26); if (q && !k.also && T.delta(s, q.s1) > 12 && (k.id * 3 + k.lap + Math.round(q.s0)) % 5 < 2) { ai.wall = true; lat = q.side * (T.LIM(rs) * 0.72 + 0.42 * look * look * Math.abs(T.sample(T.k, s + look * 0.5))); if (q.side > 0) hi = lat; else lo = lat; /* aim wide of it: the straight line to a place round a bend cuts the corner */ } } // some drivers like the wall
  inp.tight = false; if (R === T && T.breaks.length && race.live?.shift) { const w = race.live.shift.way(k, s, s + look, lat); if (w) { lat = w.lat; hi = T.LIM(rs) - 1.5; lo = -hi; inp.tight = !!w.tight; } } // keep to the part of the road that is still there
  if (T.stunts && (k.form === 'kart' || k.form === 'boat')) { const w = T.stunts.way(race, k, s, look, lat, quiet); if (w !== null) { lat = w; if (quiet && k.assist === 'little') inp.tight = true; } }
  if (P.loft && R === T) lat = P.lands * hi; // straight off the end first, then find the middle
  lat = clamp(lat, lo, hi);
  const p = R.point(rs, lat, (k._p ??= {})), want = Math.atan2(p.x - k.x, p.z - k.z), err = -wrapAngle(want - k.a); // + = steer right
  inp.steer = clamp(err * 3.2, -1, 1); inp.gas = 1; inp.brake = 0; inp.driftP = false; inp.itemP = false; inp.back = false; inp.fwd = false; inp.g1P = inp.g2P = false;
  if (Math.abs(err) > 0.9 && k.v > 14) inp.gas = 0.4;
  // a hairpin tighter than a kart can steer at speed: lift off before it, and touch the brakes when much too fast
  if (T.stunts && ai.hold) inp.wait = true; inp.slow = false; if (k.form === 'kart' && !ai.wall) { let q = 0; for (const d of k.air ? [6, 14, 22, k.v * 0.8] : [6, 14, 22]) { const [Q, u] = race.ahead(k, d); q = Math.max(q, Math.abs(Q.sample(Q.k, u))); } if (q > 0.042) { const top = ((k.drift ? 1.55 : 1.12) * k.stat.turn * Math.sqrt(race.cls.speed / 30)) / q; if (k.v > top) { inp.slow = true; inp.gas = 0; inp.brake = clamp((k.v - top) / 6, 0, 0.8); } } } if (inp.wait) { inp.gas = 0.15; inp.brake = k.v > 12 ? 0.5 : 0; }
  if (k.form === 'plane') { // aim for the next hoop, otherwise keep a comfortable height
    let up = 3.5 + (k.id % 4) * 0.8; for (const r of T.rings) if (r.fly && r.path === P && T.here(r)) { const g = r.s - s; if (g > 0 && g < 75) { up = r.up; break; } } inp.drift = k.alt + k.valt * 0.35 < up - 0.8; if (quiet) return;
  } else if (quiet) { inp.drift = false; return; }

  const bend = (d) => { const [Q, q] = race.ahead(k, d); return Q.sample(Q.k, q); }, c = bend(14), c2 = bend(34), eager = per.drift ?? 1;
  if (k.form === 'plane') { /* no drifting up here */ } else if (k.drift) {
    { const w = err * 3.4 * 1.32 - k.drift * SLIDE.hold; inp.steer = clamp(w / (w * k.drift < 0 ? SLIDE.ease : SLIDE.play), -1, 1); }
    inp.drift = !(err * k.drift < -0.13 || (Math.abs(c) < 0.006 && Math.abs(bend(5)) < 0.009));
  } else {
    const dir = Math.sign(c), go = Math.abs(c) > 0.0125 / eager && c * c2 > 0 && Math.abs(c2) > 0.008 / eager && k.v > race.cls.speed * 0.6 && !k.air && Math.sign(err) === dir && Math.abs(k.loc.lat) < P.HW(s) - 1.5 && !k.also && !P.loft && !P.def?.ledge && !k.done && !ai.wall;
    if (go && !inp.drift) { inp.driftP = true; inp.drift = true; } else if (!go) inp.drift = false;
    if (inp.drift) inp.steer = dir * Math.max(0.4, Math.abs(inp.steer));
  }
  if (k.air && !inp.slow && k.form !== "plane" && !k.trick && k.airT > 0.12 && ((k.id + race.cls.speed) % 3 > 0.5 || eager > 1)) inp.driftP = true;

  if (k.item && !k.done && k.roll <= 0) {
    ai.use -= dt;
    if (ai.use <= 0) {
      const near = (lo, hi, w) => race.karts.some((o) => { const g = o.prog - k.prog; return o !== k && !o.done && g > lo && g < hi && o.path === P && Math.abs(o.loc.lat - k.loc.lat) < w; });
      const ahead = near(5, 45, 3), behind = near(-25, -3, 9), straight = Math.abs(c) < 0.008 || k.rough || P.belt, threat = race.shots.some((q) => (q.tgt === k || q.v > 0) && q.by !== k && k.prog - q.prog > 0 && k.prog - q.prog < 40 && (q.tgt === k || q.path === P)), id = k.item, long = -6 * (per.hold ?? 1);
      const ok = { soda: straight, soda3: straight, banana: behind || threat, banana3: behind, sling: near(4, 38, 2.2), snow: ahead, missile: k.rank > 1, missile3: k.rank > 1, hen: k.rank > 2, bubble: threat || ai.use < long, boom: threat || near(-9, 9, 9), roar: k.rank > 2, comet: true }[id] || wise(race, k, id, near) || (foe && foe.prog - k.prog > 3 && foe.prog - k.prog < 42 && (['missile', 'missile3'].includes(id) || (['sling', 'snow'].includes(id) && Math.abs(foe.loc.lat - k.loc.lat) < 3.4) || (id === 'boom' && foe.prog - k.prog < 14) || (id.startsWith('soda') && Math.abs(foe.loc.lat - k.loc.lat) < 3)));
      if (ok || (per.wild && race.rnd() < 0.02) || ai.use < long - 4) { inp.itemP = true; inp.fwd = !!per.wild && race.rnd() < 0.5; ai.use = (id === 'sling' ? 0.35 : 1.2 + race.rnd() * 2) * Math.min(1.3, per.hold ?? 1); }
    }
  }
}
