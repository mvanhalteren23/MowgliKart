// The course changes between laps: from the second lap on, a stretch of road breaks up and falls away, or water comes over it and everybody floats.
// `Deck` is the breaking road itself (its slabs, which of them fall and when); `Shift` decides the moment and what it does to karts. native/js/shifts.js shows it.
import { clamp } from './track.js';
export const SHIFTS = {
  yeti: [{ kind: 'break', a: 0.617, b: 0.655, pat: 'side', name: 'The ice gives way!', line: 'Keep to the ice that holds' }],
  surf: [{ kind: 'flood', a: 0.262, b: 0.318, name: 'The tide is in!', line: 'Float across' }],
  jungle: [{ kind: 'break', a: 0.223, b: 0.262, pat: 'spine', name: 'The old bridge is falling!', line: 'Stay in the middle' }],
  dragon: [{ kind: 'break', a: 0.061, b: 0.097, pat: 'spine', name: 'The causeway crumbles!', line: 'Stay in the middle' }, { kind: 'flood', a: 0.56, b: 0.63, name: 'The canal is over its banks!', line: 'Float across' }],
  robot: [{ kind: 'flood', a: 0.235, b: 0.285, name: 'The coolant tank burst!', line: 'Float across' }],
  ember: [{ kind: 'break', a: 0.112, b: 0.155, pat: 'gap', name: 'The crust cracks!', line: 'Jump it, or take the edge' }, { kind: 'break', a: 0.832, b: 0.866, pat: 'spine', name: 'More of it is going!', line: 'Stay in the middle' }],
  candy: [{ kind: 'flood', a: 0.284, b: 0.348, name: 'Syrup flood!', line: 'Float across' }],
  moon: [{ kind: 'break', a: 0.753, b: 0.81, pat: 'weave', name: 'Moonquake!', line: 'Left, then right' }, { kind: 'break', a: 0.884, b: 0.93, pat: 'gap', name: 'Another quake!', line: 'Jump it, or take the edge' }],
  witch: [{ kind: 'break', a: 0.33, b: 0.367, pat: 'side', name: 'The planks are rotten!', line: 'Keep to the side that holds' }, { kind: 'flood', a: 0.617, b: 0.665, name: 'The bog is rising!', line: 'Float across' }],
  canyon: [{ kind: 'break', a: 0.738, b: 0.78, pat: 'ring', name: 'The trestle is going!', line: 'Go round the hole' }],
};
export const FALL = { warn: 1.5, sink: 0.22, edge: 1.4, gap: 3 };
/** A stretch of road made of slabs, four across. Before anything happens it is simply road, right out to the barrier. */
export class Deck {
  constructor(T, d, i) {
    Object.assign(this, { ...d, form: 'break', s0: d.a * T.length, s1: d.b * T.length, id: i, t: -1, drop: 9 }); const L = T.limit, n = (this.n = Math.round((this.s1 - this.s0) / 5.4)), e = L - FALL.edge; this.T = T; this.len = (this.s1 - this.s0) / n;
    this.cut = [-e, -T.hw * 0.55, 0, T.hw * 0.55, e]; const h = (r, c) => { const q = Math.sin(r * 127.1 + c * 311.7 + i * 74.7) * 43758.5453; return q - Math.floor(q); }, R = n - 1, mid = Math.floor(n / 2) - 1, f = { side: (r, c) => c < 2 && r > 1 && r < R - 1, ring: (r, c) => (c === 1 || c === 2) && r > 1 && r < R - 1, spine: (r, c) => (c === 0 || c === 3) && r > 0 && r < R, weave: (r, c) => (c < 2 ? r > 0 && r < 5 : r > R - 5 && r < R), gap: (r, c) => c < 3 && r >= mid && r < mid + FALL.gap }[d.pat];
    this.slabs = []; for (let r = 0; r < n; r++) for (let c = 0; c < 4; c++) { const k = T.flip < 0 ? 3 - c : c; this.slabs.push({ r, c, l0: this.cut[c], l1: this.cut[c + 1], s: this.s0 + r * this.len, falls: f(r, k), at: FALL.warn + (r / n) * 1.1 + h(r, c) * 0.5, tip: h(c, r) - 0.5, roll: h(r + 9, c) - 0.5 }); }
    if (d.pat === 'gap') { const q = this.cut, a = T.flip < 0 ? q[1] : q[0], b = T.flip < 0 ? q[4] : q[3]; this.bump = { s: this.s0 + mid * this.len - 11, len: 11, h: 2.5, lat: (a + b) / 2, w: (b - a) / 2, k: 0 }; }
  }
  slab(s, lat) { const r = Math.floor((s - this.s0) / this.len); if (r < 0 || r >= this.n) return null; for (let c = 0; c < 4; c++) if (lat >= this.cut[c] && lat < this.cut[c + 1]) return this.slabs[r * 4 + c]; return null; }
  hole(s, lat) { if (this.t < FALL.warn) return null; const q = this.slab(s, lat); return q?.falls && this.t > q.at + FALL.sink ? q : null; }
  /** The nearest way across that stays up all the way from s to e, as a place across the road; null when nothing does. `edge` = how far to keep from a drop. */
  lane(s, e, lat, edge = 1.5) {
    const ok = [0, 1, 2, 3].map((c) => { for (const q of this.slabs) if (q.c === c && q.falls && q.s + this.len > s && q.s < e) return false; return true; }); let best = null; for (let c = 0; c < 4; c++) { if (!ok[c]) continue; let d = c; while (d < 3 && ok[d + 1]) d++; const a = this.cut[c] + edge, b = this.cut[d + 1] - edge, l = clamp(lat, a, b); if (best === null || Math.abs(l - lat) < Math.abs(best - lat)) best = l; c = d; }
    return best;
  }
}
export class Shift {
  constructor(live) { this.live = live; this.T = live.T; this.race = live.race; this.list = [...this.T.breaks.map((d) => ({ d, kind: 'break' })), ...this.T.floods.map((d) => ({ d, kind: 'flood' }))].sort((a, b) => a.d.s0 - b.d.s0); this.list.forEach((q, i) => { q.d.t = -1; q.lap = Math.min(2 + i, this.race.laps); q.zone = null; }); this.T.zones = this.T.zones.filter((z) => !z.flood); }
  step(dt) {
    const { T, race } = this; if (race.laps < 2) return; let wet = 0;
    for (const q of this.list) { const d = q.d;
      if (d.t < 0) { for (const k of [race.order?.find((o) => !o.done), ...race.karts.filter((o) => o.human >= 0)]) if (k && !k.done && k.lap >= q.lap) { const g = T.delta(k.ms, d.s0); if (g > 40 && g < 40 + race.cls.speed * 2.6) { d.t = 0; const p = T.point((d.s0 + d.s1) / 2, 0); race.emit('shift', null, { id: q.kind, name: d.name, line: d.line, x: p.x, y: p.y, z: p.z }); break; } } if (d.t < 0) continue; }
      const was = d.t; d.t += dt;
      if (q.kind === 'break') { if (d.bump) { if (!T.bumps.includes(d.bump)) T.bumps.push(d.bump); d.bump.k = clamp((d.t - 0.3) / 0.9, 0, 1); } if (was < d.slabs.reduce((a, o) => Math.max(a, o.at), 0) + 1) for (const o of d.slabs) if (o.falls && was < o.at && d.t >= o.at) { const p = T.point(o.s + d.len / 2, (o.l0 + o.l1) / 2); race.emit('slab', null, { x: p.x, y: p.y, z: p.z }); for (const c of T.coins) if (c.path === T && d.slab(c.s, c.lat) === o) c.off = 1e9; /* nothing to pick up over a hole */ }
        for (const g of race.drops) if (g.path === T && !(g.fly > 0) && d.hole(g.s, g.lat)) g.life = 0; for (const k of race.karts) this.fall(k, d); }
      else { d.level = clamp(d.t / 2.6, 0, 1); wet = Math.max(wet, d.level); if (d.level > 0.55 && !q.zone) T.zones.push((q.zone = { s0: d.s0, s1: d.s1, form: 'boat', flood: true })); }
    }
    if (wet) T.swellAmp = 0.24 * wet;
  }
  /** Over a hole with nothing under the wheels. Little ones bounce across on a puff of air; everybody else drops and is lifted back in a bubble. */
  fall(k, d) {
    const T = this.T; if (k.path !== T || k.air || k.held || k.fall > 0 || k.comet > 0 || k.form !== 'kart' || !d.hole(k.loc.s, k.loc.lat)) return;
    if (k.assist !== 'off' || k.done) { k.air = true; k.airT = 0; k.trick = 0; k.vy = 9; k.y += 0.05; k.drift = 0; this.race.emit('puff', k); return; }
    let s = k.loc.s + 7; while (s < d.s1 && d.lane(s - 3, s + 16, k.loc.lat) === null) s += 3; const to = T.wrap(Math.min(s, d.s1 + 2)); k.held = { hole: true, t: 0, x: k.x, y: k.y, z: k.z, a: k.a, s: to, lat: d.lane(to - 3, to + 16, k.loc.lat, 2.4) ?? 0, side: Math.sign(k.loc.lat) || 1, v: k.v }; k.spin = 0; k.drift = 0; k.driftT = 0; k.tier = 0; k.boost = 0; k.wallT = 0; k.safe = 9; k.trail = false; this.race.emit('fell', k);
  }
  /** Down, a moment out of sight, then up again on the road that is left. Called while a kart is in one of these holes. */
  carry(k, dt) {
    const h = k.held, T = this.T, p = T.point(h.s, h.lat), end = 2.1, dn = 0.75; h.t += dt; if (h.t < dn) { const u = h.t, v = h.v * 0.35; k.x = h.x + Math.sin(h.a) * v * u; k.z = h.z + Math.cos(h.a) * v * u; k.y = h.y - 2 * u - 13 * u * u; k.roll3 = u * 2.2; h.bx = k.x; h.by = k.y; h.bz = k.z; }
    else { if (h.t - dt < dn) this.race.emit('bubbled', k); const u = clamp((h.t - dn) / (end - dn), 0, 1), e = u * u * (3 - 2 * u); k.x = h.bx + (p.x - h.bx) * e; k.z = h.bz + (p.z - h.bz) * e; k.y = h.by + (p.y - h.by) * e + Math.sin(u * Math.PI) * 4.5; k.a = h.a + Math.atan2(Math.sin(p.a - h.a), Math.cos(p.a - h.a)) * u; k.roll3 = 1.65 * (1 - e); }
    k.v = 0; if (h.t >= end) { Object.assign(k, { held: null, roll3: 0, tilt: null, out: false, air: false, vy: 0, dy: 0, x: p.x, y: p.y, z: p.z, a: p.a, ga: p.a, v: this.race.cls.speed * 0.6, safe: 1.6, coins: Math.max(0, k.coins - 1) }); k.loc.i = T.I(Math.round(h.s / T.ds)); this.race.emit('back', k, { hole: true }); }
  }
  /** Where across the road a driver should be: the part that stays up. */
  way(k, s, e, lat) {
    const T = this.T; for (const { d, kind } of this.list) { if (kind !== 'break' || d.t < 0) continue; const g = T.delta(s, d.s0); if (g > e - s + 30 || T.delta(s, d.s1) < 0) continue; const a = d.s0 - g; /* where this kart is, on the same count as the slabs */
      if (d.bump && k.assist === 'off' && (k.id * 5 + k.lap) % 3 && k.v > this.race.cls.speed * 0.72) { const to = d.bump.s + d.bump.len; if (T.delta(s, to) > -FALL.gap * d.len) return { lat: clamp(lat, d.bump.lat - d.bump.w + 2.5, d.bump.lat + d.bump.w - 2.5) }; }
      const wide = 0.34 * (e - s) ** 2 * T.sample(T.k, (s + e) / 2); /* aim to the outside of a bend, because a driver heading for a place round it cuts the corner */
      for (const far of [e - s + 8, 26, 16, 8]) { const l = d.lane(a, a + Math.max(far, g + 14), lat, 2.8); if (l !== null) return { lat: l - wide, tight: true }; } }
    return null;
  }
}
