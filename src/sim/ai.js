import { clamp, wrapAngle } from './track.js';

/** Computer driver: aims at a point up the road, drifts through long bends, dodges hazards and uses items. `quiet` = steering only (assist modes). */
export function think(race, k, inp, dt, quiet = false) {
  const T = race.track, s = k.loc.s, ai = k.ai, look = 9 + Math.max(0, k.v) * 0.42;
  let lat = T.sample(T.line, s + look) + (quiet ? 0 : ai.off * 0.55 + Math.sin(race.time * 0.5 + ai.wob) * 1.1);
  const dodge = (os, ol, r) => { const g = T.delta(s, os); if (g > 1 && g < 34 && Math.abs(ol - lat) < r) lat = ol + (Math.abs(ol) > 1.5 ? -Math.sign(ol) : k.loc.lat >= ol ? 1 : -1) * r; };
  for (const h of T.hazards) { const g = T.delta(s, h.s); if (g > 1 && g < 40) dodge(h.s, T.hazardLat(h, race.time + g / Math.max(12, k.v)), h.r + 2.4); }
  for (const g of race.goo) dodge(g.s, g.lat, 3);
  if (!quiet && !k.item && k.roll <= 0) for (let i = 0; i < T.boxes.length; i += 4) { const g = T.delta(s, T.boxes[i].s); if (g > 4 && g < 45) { const b = T.boxes[i + ((k.id * 7) % 4)]; if (b.off <= 0) lat = b.lat; } }
  lat = clamp(lat, -T.hw + 1.6, T.hw - 1.6);
  const p = T.point(s + look, lat, (k._p ??= {})), want = Math.atan2(p.x - k.x, p.z - k.z), err = -wrapAngle(want - k.a); // + = steer right
  inp.steer = clamp(err * 3.2, -1, 1); inp.gas = 1; inp.brake = 0; inp.driftP = false; inp.itemP = false; inp.back = false;
  if (Math.abs(err) > 0.9 && k.v > 14) inp.gas = 0.4;
  if (quiet) { inp.drift = false; return; }

  const c = T.sample(T.k, s + 14), c2 = T.sample(T.k, s + 34);
  if (k.drift) {
    inp.steer = clamp((err * 3.4 * 1.32 - k.drift * 0.98) / 0.78, -1, 1);
    inp.drift = !(err * k.drift < -0.13 || (Math.abs(c) < 0.006 && Math.abs(T.sample(T.k, s + 5)) < 0.009));
  } else {
    const dir = Math.sign(c), go = Math.abs(c) > 0.0125 && c * c2 > 0 && Math.abs(c2) > 0.008 && k.v > race.cls.speed * 0.6 && !k.air && Math.sign(err) === dir && Math.abs(k.loc.lat) < T.hw - 1.5 && !k.done;
    if (go && !inp.drift) { inp.driftP = true; inp.drift = true; } else if (!go) inp.drift = false;
    if (inp.drift) inp.steer = dir * Math.max(0.4, Math.abs(inp.steer));
  }
  if (k.air && !k.trick && k.airT > 0.12 && (k.id + race.cls.speed) % 3 > 0.5) inp.driftP = true;

  if (k.item && !k.done && k.roll <= 0) {
    ai.use -= dt;
    if (ai.use <= 0) {
      const ahead = race.karts.some((o) => o !== k && o.prog - k.prog > 5 && o.prog - k.prog < 45 && Math.abs(o.loc.lat - k.loc.lat) < 3), behind = race.karts.some((o) => o !== k && k.prog - o.prog > 3 && k.prog - o.prog < 25);
      const straight = Math.abs(c) < 0.008, threat = race.shots.some((q) => q.tgt === k && k.prog - q.s < 40);
      const ok = { juice: straight, juice3: straight, snow: ahead, hen: k.rank > 1, goo: behind, bubble: threat || ai.use < -6, roar: k.rank > 2, comet: true }[k.item];
      if (ok || ai.use < -10) { inp.itemP = true; ai.use = 1.2 + race.rnd() * 2; }
    }
  }
}
