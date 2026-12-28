// The big moment of each course. When the leader starts the last lap and comes near, something enormous happens to the road ahead, and it stays that way:
// one side is buried behind a ramp you can fly from, the other becomes a narrow way round, or fresh boosters lie in the wake of whatever passed.
// This file decides where, when and what it does to karts. native/js/moments.js shows it.
import { clamp } from './track.js';
/** warn = seconds between the first rumble and the blow. ramp = [length, height]. after = what lies behind the ramp: how long, how fast you can cross it, and what else it does. */
export const MOMENTS = {
  snow: { name: 'Avalanche!', line: 'Jump the drift, or squeeze round it', warn: 2.7, ramp: [11, 2.5], after: { len: 13, slow: 0.5 } },
  beach: { name: 'Monster wave!', line: 'Let it carry you!', warn: 3, ramp: [10, 2.3], after: { len: 12, slow: 0.7, push: 3 }, surf: 34 },
  jungle: { name: 'The temple falls!', line: 'Drive up the fallen giant', warn: 2.6, ramp: [12, 2.6], after: { len: 11, slow: 0.5 } },
  night: { name: 'The great dragon wakes!', line: 'Follow his fire', warn: 2.4, pads: 7 },
  robot: { name: 'Loose gear!', line: 'The big one makes a fine ramp', warn: 2.6, ramp: [11, 2.5], after: { len: 9, slow: 0.55 } },
  lava: { name: 'Eruption!', line: 'Watch the sky, and mind the lava', warn: 2.8, ramp: [11, 2.6], after: { len: 11, hot: true }, bombs: [16, 0.8] },
  candy: { name: 'The gumball machine burst!', line: 'Jump the syrup', warn: 2.6, ramp: [10, 2.4], after: { len: 14, slow: 0.45 }, bombs: [9, 0.9] },
  moon: { name: 'Meteor strike!', line: 'Use the crater’s edge', warn: 2.9, ramp: [12, 2.4], after: { len: 14, slow: 0.6 }, bombs: [14, 0.9] },
  witch: { name: 'The old oak walks!', line: 'Over his roots, or round his toes', warn: 2.8, ramp: [11, 2.4], after: { len: 10, slow: 0.5 } },
  canyon: { name: 'Flash flood!', line: 'The log jam is a ramp', warn: 2.8, ramp: [10, 2.4], after: { len: 16, slow: 0.7, push: 5 } },
  harbour: { name: 'The paper whale!', line: 'Ride her wave', warn: 2.6, surf: 60, water: true },
  coast: { name: 'The whale pod!', line: 'Ride their wave', warn: 2.8, surf: 60, water: true },
  grumble: { name: 'The Big One!', line: 'Follow the glowing rings', warn: 2.4, pads: 7 },
  sketch: { name: 'The giant pencil!', line: 'It is drawing you boosters', warn: 2.2, pads: 7 },
};
/** The later pages of the picture book borrow from the first ones: a whale where there is water to swim in, otherwise the pencil that draws boosters. */
const AS = { castle: 'harbour', reef: 'harbour', dino: 'sketch', rocket: 'sketch', circus: 'sketch', snowy: 'sketch', garden: 'sketch', whale: 'sketch', bath: 'harbour', kite: 'sketch', bean: 'sketch', shadow: 'sketch', party: 'sketch', clock: 'sketch', treasure: 'harbour', volcano: 'grumble' };
/** A calm, fairly straight stretch of the lap with room before and after it. */
export function stage(T, def, rnd = Math.random) {
  const len = (def.ramp?.[0] ?? 0) + (def.after?.len ?? 0) + (def.pads ? def.pads * 10 : 0), out = [];
  if (def.water) { const l = T.zones.filter((q) => q.form === 'boat' && T.height(q.s0 + 20, 0) < 1), end = T.length * (T.def.sprint ?? 1), mid = (q) => (q.s0 + q.s1) / 2, z = (T.def.sprint && l.find((q) => mid(q) > end * 0.36 && mid(q) < end * 0.66)) || l[0]; return z ? mid(z) : null; /* on a journey, somewhere in the stormy part */ }
  for (const strict of [2, 1, 0, -1]) { const m = strict < 0 ? 0.5 : 1; /* a crowded course: closer to what is there already, but never on top of it */
    const end = T.length * (T.def.sprint ?? 1); for (let s = end * 0.22; s < end * 0.93 - len; s += 6) {
      let bad = 0, ok = true; for (let u = def.pads ? -12 : -34 * m; u <= len + (def.pads ? 0 : 26 * m) && ok; u += 6) { const i = T.I(Math.round((s + u) / T.ds)); if (T.near[i].length || T.taken(s + u, 6) || T.wl[i]) ok = false; bad += Math.abs(T.k[i]); if (u >= -12 && u <= len && Math.abs(T.k[i]) > (def.pads ? 0.05 : strict ? 0.016 : 0.03)) ok = false; }
      if (!ok) continue; const clear = (l, a, b) => l.every((o) => { const d = T.delta(s, o.s0 ?? o.s); return d < -a * m || d > len + b * m; }); if (!clear(T.ramps, 40, 34) || !clear(T.jets, 16, 24) || !clear(T.trains, 24, 24) || !clear(T.doors, 20, 20) || !clear(T.goo, 24, 24)) continue;
      if (strict && !clear(T.hazards, 14, 26)) continue; if (strict > 1 && (!clear(T.rows.filter((r) => r.path === T), 5, 6) || !clear(T.pads.filter((p) => p.path === T), 8, 12))) continue; out.push([bad, s]);
    }
    if (out.length) break;
  }
  if (!out.length) return null; out.sort((a, b) => a[0] - b[0]); return out[Math.floor(rnd() * Math.min(5, out.length))][1];
}
export class Moment {
  constructor(live, theme) {
    theme = AS[theme] ?? theme; const T = (this.T = live.T), d = (this.def = MOMENTS[theme]); this.live = live; this.race = live.race; this.id = theme; this.t = -1; this.bombs = []; this.pads = []; this.s = d ? stage(T, d, live.rnd) : null; if (this.s === null) return;
    this.side = live.rnd() < 0.5 ? -1 : 1; this.len = d.ramp?.[0] ?? 0; this.end = this.len + (d.after?.len ?? 0); if (d.ramp) this.bump = { s: T.wrap(this.s), len: d.ramp[0], h: d.ramp[1], lat: this.side * T.HW(this.s) * 0.52, w: T.HW(this.s) * 0.5 + 1, k: 0 }; this.gap = -this.side * T.HW(this.s) * 0.55;
    const p = T.point(this.s, this.bump?.lat ?? 0); this.x = p.x; this.y = p.y; this.z = p.z; this.a = p.a;
  }
  /** The lap on which it happens: the last one, or in the book the page it belongs to. */
  due(k) { const T = this.T, r = this.race; if (this.def.water) return T.chapters[T.chapter].id === 'storm' || (k.lap >= r.laps && !T.chapters.some((c) => c.id === 'storm')); return r.laps > 1 ? k.lap >= r.laps : r.time > 9; }
  step(dt) {
    if (this.s === null) return; const { T, race, def: d } = this;
    if (this.t < 0) { const far = 30 + race.cls.speed * d.warn, near = far * 0.55; for (const k of [race.order?.find((q) => !q.done), ...race.karts.filter((q) => q.human >= 0)]) if (k && !k.done && this.due(k)) { const g = T.delta(k.ms, this.s); if (g > near && g < far) { this.t = 0; race.emit('moment', null, { id: this.id, name: d.name, line: d.line, s: this.s, x: this.x, y: this.y, z: this.z }); this.live.volcano?.roar(); break; } } if (this.t < 0) return; }
    const was = this.t; this.t += dt; const u = this.t - d.warn;
    if (was < d.warn && u >= 0) this.blow(); if (u < 0) return; if (this.bump) this.bump.k = clamp(u / 0.45, 0, 1);
    if (d.pads) for (let i = this.pads.length; i < d.pads && u > i * 0.24; i++) { const s = T.wrap(this.s + i * 10), lat = Math.sin(i * 1.15) * T.HW(this.s) * 0.5, p = T.point(s, lat), q = { path: T, s, lat, x: p.x, y: p.y, z: p.z, a: p.a, new: this.t }; this.pads.push(q); T.pads.push(q); race.emit('newpad', null, { x: p.x, y: p.y, z: p.z }); }
    if (d.bombs && u < d.bombs[0]) { this.next = (this.next ?? 0.4) - dt; if (this.next < 0) { this.next = d.bombs[1] * (0.7 + 0.6 * this.live.rnd()); this.aim(); } }
    for (const b of this.bombs) { b.t -= dt; if (b.t > 0) continue; b.gone = true; race.emit('drop', null, { x: b.x, y: b.y, z: b.z, id: this.id }); for (const k of race.karts) if (Math.hypot(k.x - b.x, k.z - b.z) < 2.5 && Math.abs(k.y - b.y) < 2.5) k.assist === 'little' ? (k.v *= 0.7) : race.hit(k, null, 'stone', b); } this.bombs = this.bombs.filter((b) => !b.gone);
    const a = d.after; if (a) for (const k of race.karts) { if (k.path !== T || k.air || k.held || k.fall > 0 || k.done) continue; const g = T.delta(this.s, k.loc.s); if (g < this.len || g > this.end || Math.abs(k.loc.lat - this.bump.lat) > this.bump.w) continue;
      if (a.hot && k.assist !== 'little') { race.hit(k, null, 'jet'); continue; } const lim = race.cls.speed * (k.assist === 'little' ? 0.8 : a.slow ?? 0.6) * (k.boost > 0 || k.comet > 0 ? 1.7 : 1); if (k.v > lim) k.v -= (k.v - lim) * 4 * dt; const c = Math.cos(k.loc.a), n = Math.sin(k.loc.a), q = -this.side * (a.push ?? 2) * 6 * dt; k.kx -= c * q; k.kz += n * q; } // everything behind the ramp nudges you back to the open side
  }
  /** A marked spot on the road a little way in front of somebody, a second and a half before something lands on it. */
  aim() { const T = this.T, r = this.live.rnd, l = this.race.karts.filter((k) => !k.done && k.path === T && k.form === 'kart'); if (!l.length) return; const k = l[Math.floor(r() * l.length)], s = T.wrap(k.loc.s + Math.max(8, k.v) * 1.5 + r() * 22), lat = (r() - 0.5) * 1.7 * T.HW(this.s); if (T.form(T, s) !== 'kart') return; const p = T.point(s, lat); this.bombs.push({ s, lat, x: p.x, y: p.y, z: p.z, t: 1.6, r: 2.5, n: (this.n = (this.n ?? 0) + 1) }); }
  blow() {
    const { T, race, def: d } = this; race.emit('moment2', null, { id: this.id, x: this.x, y: this.y, z: this.z, s: this.s });
    for (const k of race.karts) { if (k.path !== T || k.done || k.held || k.fall > 0) continue; const g = T.delta(this.s, k.loc.s);
      if (d.surf && Math.abs(g) < d.surf) { race.boost(k, 1.7, 1.42); if (k.form !== 'plane') { k.air = true; k.airT = 0; k.trick = 1; k.vy = 8.5; k.y += 0.05; } race.emit('surf', k); }
      else if (d.ramp && g > -1 && g < this.end && Math.abs(k.loc.lat - this.bump.lat) < this.bump.w) { if (k.assist === 'little') { k.air = true; k.airT = 0; k.trick = 0; k.vy = 9; k.y += 0.05; } else race.hit(k, null, 'bang', { x: this.x, z: this.z }); } }
  }
  /** Which way a computer driver goes: some take the ramp, the rest go round. Little drivers are taken to whichever is nearer. */
  way(k, g, quiet) { if (!this.bump || this.t < this.def.warn - 0.6 || g > 62 || g < -this.end) return null; if (g < -this.len && !quiet && Math.abs(k.loc.lat - this.bump.lat) > this.bump.w) return this.gap; const up = quiet ? Math.abs(k.loc.lat - this.bump.lat) < Math.abs(k.loc.lat - this.gap) : (k.id * 7 + k.lap) % 5 < 2; return up && g > -this.len - 2 ? this.bump.lat : up && quiet ? null : this.gap; }
}
