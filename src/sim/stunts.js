// What the test tracks can do that the first courses cannot. A course asks for these by name in its own data, so any later course may use them too:
//   widths   [[place, metres from the middle to the edge], ...]   the road breathes in and out
//   lofts    roads up in the air that nobody drives onto: you are thrown up to them. At the end the road itself swings back beside the lap and slopes down to it (`down`: metres that takes, which side, how steep), and you drive off it. gaps = pieces that are missing
//   hops     something that throws a kart from the road to a loft: a mushroom, a ramp, a geyser
//   beats    things that come down or go off on a steady beat, with a warning every time: a stone foot, an icicle, a geyser
//   rollers  boulders rolling along the road at a steady distance from each other. Close behind one is out of the wind
//   levers   drive through one and something happens to whoever is behind, or for a few seconds a bridge comes up
//   traffic  lanes of things that drive (or sail) up and down one stretch of road all day long: { a, b, dir 1 with the race or -1 against it, lane as a share of the road's width, v, gap, kinds }. Close behind one is out of the wind, and a car carrier has its ramp down
//   isles    small islands in the water, or anything else that stands still in the way and is solid
//   hops may also have `far`: a kicker, which throws a kart that many metres down the same road. A loft with `rail` is a low box or rail to slide along: its foot is solid, and riding it to the end is worth a boost
//   ice      bare ice down the middle of the road: quick, but it does not hold. The snow at its edges does
// and side roads marked `gamble` (a ledge with nothing beside it, ice that opens, a leap that needs speed) or `safe` (the long way round).
// native/js/stunts.js draws all of it.
import { Path, clamp, lerp, wrapAngle } from './track.js';

/** The beat of each kind, as shares of its period: when the warning starts, when it lets go, when it has landed, when it is over. */
export const BEAT = { foot: [0.4, 0.58, 0.64, 0.92], icicle: [0.48, 0.68, 0.74, 0.9], geyser: [0.42, 0.6, 0.62, 0.86], wave: [0.3, 0.52, 0.7, 0.84], breath: [0.36, 0.58, 0.62, 0.86], splat: [0.36, 0.62, 0.7, 0.84], orca: [0.28, 0.4, 0.62, 0.74], tail: [0.34, 0.56, 0.6, 0.74] };
/** Animals in the sea never hurt anybody. An orca that lands beside you leaves a wave to ride; a humpback's tail under your boat throws it up. */
const KIND = { orca: 1, tail: 1 };
/** These come in from one side (`side` 1 = right) and cover a stretch of road `len` metres long, `reach` of its width: a wave carries karts across, fire is best left alone. */
const SIDEWAYS = { wave: 1, breath: 1 };
/** Everything that drives or sails about: half its length and half its width. */
export const RIDES = { car: [2, 1], camper: [2.4, 1.15], pickup: [2.6, 1.1], bus: [5, 1.3], logs: [6.3, 1.25], hauler: [5.6, 1.5], kayak: [2.6, 0.8], raft: [2.4, 1.8], sail: [3.6, 1.3], motor: [3.2, 1.4], tug: [4.7, 2.1], fishing: [4.1, 1.8] };
const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
/** How far a thing on a beat has got: warn 0..1, down 0..1 (1 = on the ground, or full blast), live = it does something to whoever is there. */
export function beatAt(o, time, out = {}) {
  const [w, f, d, e] = BEAT[o.kind], u = (((time / o.period + o.phase) % 1) + 1) % 1; out.u = u; out.warn = u > w && u < f ? (u - w) / (f - w) : u >= f && u < e ? 1 : 0;
  out.down = u < f ? 0 : u < d ? ((u - f) / (d - f)) ** 2 : u < e ? 1 : 1 - ease((u - e) / (1 - e)); out.live = u >= d && u < e; return out;
}
/** Is the ice on this crossing open? 0 = closed, up to 1 = wide open; warn = it is about to be. */
export function leadAt(o, time, out = {}) { const u = (((time / o.period + o.phase) % 1) + 1) % 1; out.u = u; out.warn = u > 0.5 && u < 0.64 ? (u - 0.5) / 0.14 : 0; out.open = u < 0.64 ? 0 : u < 0.7 ? ease((u - 0.64) / 0.06) : u < 0.93 ? 1 : 1 - ease((u - 0.93) / 0.07); return out; }

/** Where the train's own track runs, `u` metres along its roof road: beside it, then curving off to a tunnel at either end. D = how far the rails lie below the roof. */
export function rail(T, b, u, D) { const o = u < 0 ? -u : u > b.main ? u - b.main : 0; if (!o) { const p = b.point(u, 0); return [p.x, p.y - D, p.z]; } const s = u < 0 ? b.from + u : b.def.to * T.length + o, side = Math.sign(b.offLat), p = T.point(T.wrap(s), side * (18.5 + 30 * (o / 70) ** 1.7)); return [p.x, T.sample(T.y, T.wrap(s)), p.z]; }
export class Stunts {
  constructor(T, def, m) {
    this.T = T; const at = (t) => t * T.length; T.stunts = this; this.lofts = [];
    for (const d of def.lofts ?? []) this.lofts.push(this.loft(d, m));
    this.hops = (def.hops ?? []).map((h) => ({ ...h, s: at(h.t), lat: h.lat * m, to: this.lofts[h.to], w: h.w ?? 1.9 }));
    this.beats = (def.beats ?? []).map((o) => ({ ...o, s: at(o.t), lat: (o.lat ?? 0) * m, side: (o.side ?? 1) * m, zone: !!SIDEWAYS[o.kind], len: o.len ?? 9, reach: o.reach ?? 0.62, r: o.r ?? (o.len ?? 9) / 2, phase: o.phase ?? 0, was: false, hop: o.to === undefined ? null : this.lofts[o.to] }));
    this.rollers = (def.rollers ?? []).map((o) => ({ ...o, s0: at(o.a), s1: at(o.b), side: (o.side ?? 1) * m, phase: o.phase ?? 0, r: o.r ?? 2.1 }));
    this.traffic = (def.traffic ?? []).map((o, id) => ({ phase: 0, ...o, id, s0: at(o.a), s1: at(o.b), lane: o.lane * m, on: [] })); this.isles = (def.isles ?? []).map((o) => ({ ...o, s: at(o.t), lat: o.lat * m }));
    this.levers = (def.levers ?? []).map((o, id) => ({ ...o, id, s: at(o.t), lat: o.lat * m, cool: 0, puts: (o.puts ?? []).map(([t, lat]) => ({ s: at(t), lat: lat * m })) }));
    this.ice = (def.ice ?? []).map((z) => ({ s0: at(z.a), s1: at(z.b), core: z.core ?? 0.6 })); this.spills = []; this.uid = 1;
    for (const o of [...this.hops, ...this.beats, ...this.levers, ...this.levers.flatMap((l) => l.puts), ...this.isles]) { const p = T.point(o.s, o.lat); o.x = p.x; o.y = p.y; o.z = p.z; o.a = p.a; }
    T.busy = [...this.hops.map((o) => [o.s - 26, o.s + 8]), ...this.beats.map((o) => [o.s - o.r - 6, o.s + o.r + 6]), ...this.levers.flatMap((l) => [l, ...l.puts]).map((o) => [o.s - 6, o.s + 6]), ...this.isles.map((o) => [o.s - o.r - 4, o.s + o.r + 4]), ...this.rollers.map((o) => [o.s0 - 10, o.s1 + 10]), ...this.ice.map((z) => [z.s0, z.s1]), ...this.lofts.map((b) => [b.to - 14, b.to + 30])].map(([s0, s1]) => ({ s0, s1 })); // so that nothing else is put on top of all this
    for (const b of T.branches) { b.gate = !!b.def.gate; b.shut = b.gate; b.left = 0; b.leads = (b.def.leads ?? []).map((l) => ({ ...l, s0: l.a * b.length, s1: l.b * b.length, phase: l.phase ?? 0 })); b.leap = b.def.leap ? { s0: b.def.leap.a * b.length, s1: b.def.leap.b * b.length, need: b.def.leap.need } : null; }
  }
  /** A road that touches no other. It still has a place on the lap for every metre, so ranks and laps add up. */
  loft(d, m) {
    const T = this.T, way = this.wayDown(d, m), b = new Path(way.points, false, d.hw, d.verge ?? 1.2), id = T.branches.length; Object.assign(b, { id, def: d, kind: 'loft', loft: true, rough: false, belt: d.belt ?? 0, z0: 0, z1: b.n - 1, side: 0, sideOut: 0, zones: [], mi: new Int32Array(b.n).fill(-1) });
    b.from = d.from * T.length; b.to = way.to; b.main = way.main; b.lands = way.side; b.span = T.delta(b.from, b.to); b.saves = b.span - b.length; b.map = b.F(); for (let i = 0; i < b.n; i++) b.map[i] = (i / (b.n - 1)) * b.span;
    const u = (t) => t * b.main; b.gaps = (d.gaps ?? []).map(([a, c]) => ({ s0: u(a), s1: u(c) })); b.offLat = (d.offLat ?? 0) * m; for (const p of d.pads ?? []) T.pads.push({ path: b, s: u(p.t), lat: p.lat * m }); for (const t of d.boxes ?? []) T.rows.push(T.row(b, u(t), 2)); for (const c of d.coins ?? []) for (let i = 0; i < c.n; i++) T.coins.push({ path: b, s: u(c.t) + i * 3.4, lat: c.lat * m, off: 0 });
    b.up = new Uint8Array(b.n).fill(1); b.anyUp = true; T.branches.push(b); return b;
  }
  /** The rest of a road in the air: from its last point it eases over to the edge of the lap and runs down until it hangs a metre and a half above the verge, already heading in towards the road. */
  wayDown(d, m) {
    if (d.rail) { const pts = d.points.map((p) => [p[0] * m, p[1], p[2]]), e = pts.at(-1); return { points: pts, to: this.T.locate(e[0], e[1], this.T.nearest(e[0], e[1])[0], {}).s, main: new Path(pts, false, d.hw, 1).length, side: 0 }; } // a rail just stops
    const T = this.T, pts = d.points.map((p) => [p[0] * m, p[1], p[2]]), n = pts.length, e = pts[n - 1], q = pts[n - 2], L = T.locate(e[0], e[1], T.nearest(e[0], e[1], ...(d.near ? [Math.floor(d.near[0] * T.n), Math.floor(d.near[1] * T.n)] : []))[0], {}), o = d.down ?? {}, s0 = L.s, l0 = L.lat, h0 = e[2] - T.height(s0, clamp(l0, -T.LIM(s0), T.LIM(s0))), g0 = (e[2] - q[2]) / Math.hypot(e[0] - q[0], e[1] - q[1]);
    const side = (o.side ?? Math.sign(Math.abs(l0) > 2 ? l0 * m : 1)) * m, lip = o.lip ?? 1.5, D = o.len ?? Math.max(46, (h0 - lip) / (o.steep ?? 0.13), Math.sqrt(Math.abs(Math.abs(l0) - T.limit) * 5.8 * 46)), N = Math.max(5, Math.round(D / 7)), sm = (u) => u * u * u * (u * (u * 6 - 15) + 10);
    for (let i = 1; i <= N; i++) { const u = i / N, s = s0 + D * u, edge = side * (T.LIM(T.wrap(s)) - (o.in ?? 1.6)), w = Math.max(0, (D * (u - 1) + 24) / 24) ** 2 * 2.2, lat = l0 + (edge - l0) * sm(Math.min(1, u * 1.12)) - side * w, p = T.point(T.wrap(s), clamp(lat, -T.LIM(T.wrap(s)) * 3, T.LIM(T.wrap(s)) * 3)), y = T.height(T.wrap(s), clamp(lat, -T.LIM(T.wrap(s)), T.LIM(T.wrap(s)))), a = Math.min(1, u * 1.04), f = a * a * (3 - 2 * a), h = h0 + (lip - h0) * (0.35 * f + 0.65 * a) + g0 * D * u * (1 - u) ** 3; pts.push([p.x, p.z, y + h]); }
    const main = new Path(pts.slice(0, n), false, d.hw, 1).length; return { points: pts, to: s0 + D, main, side };
  }
  /** Bare ice under the wheels: 0 = snow or ordinary road, 1 = glassy. */
  icy(k) { if (!this.ice.length || k.path !== this.T) return 0; for (const z of this.ice) if (k.loc.s > z.s0 && k.loc.s < z.s1) return clamp((z.core * this.T.HW(k.loc.s) - Math.abs(k.loc.lat)) / 0.8, 0, 1); return 0; }
  /** Everything in one lane at this moment. They pull out of a side road at one end and turn off at the other. */
  rides(o, time) { const T = this.T, L = o.s1 - o.s0, n = Math.max(1, Math.floor(L / o.gap)), G = L / n; for (let j = 0; j < n; j++) { const q = (o.on[j] ??= { j, id: o.id * 64 + j, kind: o.kinds[j % o.kinds.length], dir: o.dir, v: o.v }), [h, w] = RIDES[q.kind], u = (((j + 0.25 * Math.sin(j * 7.3) + o.phase) * G + o.v * time) % L + L) % L, s = T.wrap(o.dir > 0 ? o.s0 + u : o.s1 - u), e = ease(Math.min(u, L - u) / 30), l = o.lane * T.HW(s), out = Math.sign(l) * (T.LIM(s) + 5 + w); q.s = s; q.lat = lerp(out, l, e) + (o.sway ? Math.sin(time * 0.5 + j * 2) * o.sway : 0); q.h = h; q.w = w; q.e = e; } return o.on; }
  /** Every boulder on the road at this moment: how far along, how far across, and how long since it dropped in. */
  boulders(o, time, out) { out.length = 0; const T = this.T, L = o.s1 - o.s0, live = L / o.speed; for (let j = Math.max(0, Math.floor((time - o.phase - live) / o.period)); ; j++) { const t = time - o.phase - j * o.period; if (t < 0) break; if (t > live) continue; const u = t / live, s = o.s0 + u * L, w = T.HW(s), edge = clamp(Math.min(u, 1 - u) * live / 0.9, 0, 1), side = o.side * (j % 2 ? -1 : 1); out.push({ s, lat: side * ((1 - 2 * ease(u)) * 0.72 + Math.sin(u * 9) * 0.16) * w + side * (u < 0.5 ? 1 : -1) * (1 - edge) * (w * 0.3 + 4), up: (1 - edge) ** 2 * (u < 0.5 ? 7 : -1.5), t, u, j }); } return out; }

  step(race, dt) {
    const T = this.T, t = race.time; for (const l of this.levers) l.cool = Math.max(0, l.cool - dt);
    for (const b of T.branches) if (b.gate && !b.shut) { b.left -= dt; if (b.left <= 0 && race.karts.every((k) => k.path !== b || k.loc.i >= b.z1)) { b.shut = true; race.emit('gate', null, { b, open: false }); } }
    for (const o of this.beats) { const q = beatAt(o, t, (o.q ??= {})); if (q.live && !o.was) { race.emit('beat', null, { id: o.kind, look: o.look, x: o.x, y: o.y, z: o.z, s: o.s }); if (KIND[o.kind]) for (const k of race.karts) this.play(race, k, o); else if (o.kind !== 'geyser' && !o.zone) for (const k of race.karts) this.land(race, k, o); } else if (q.warn > 0 && !o.warned) race.emit('creak', null, { id: o.kind, x: o.x, y: o.y, z: o.z }); o.was = q.live; o.warned = q.warn > 0; }
    for (const o of this.rollers) { o.on ??= []; this.boulders(o, t, o.on); } for (const o of this.traffic) this.rides(o, t);
    for (const q of this.spills) q.t += dt; if (this.spills.length) this.spills = this.spills.filter((q) => q.t < 6.5 && !q.gone);
  }
  /** An animal has just splashed down (or up) near this boat. */
  play(race, k, o) {
    if (k.path !== this.T || k.held || k.done || k.form !== 'boat' || k.air) return; const g = this.T.delta(o.s, k.loc.s);
    if (o.kind === 'orca') { if (Math.abs(g) > 24) return; race.boost(k, 1.1, 1.32); k.air = true; k.airT = 0; k.trick = 0; k.vy = 5; k.y += 0.05; race.emit('surf', k); return; }
    if (Math.hypot(k.x - o.x, k.z - o.z) > o.r + 1) return; race.boost(k, 1.5, 1.38); k.air = true; k.airT = 0; k.trick = 0; k.vy = 12.5; k.y += 0.05; k.drift = 0; race.emit('hop', k, { id: 'tail', x: o.x, y: o.y, z: o.z });
  }
  /** Something heavy has just come down here. */
  land(race, k, o) {
    if (k.path !== this.T || k.held || k.fall > 0 || k.done || k.arc) return; const d = Math.hypot(k.x - o.x, k.z - o.z), up = k.y - o.y; if (up > 6) return;
    if (o.kind === 'splat') { if (d > o.r + 0.4 || up > 2.4) return; race.emit('splat', k, { x: o.x, y: o.y, z: o.z }); if (k.assist === 'little') k.v *= 0.75; else race.hit(k, null, 'snow', o); return; } if (d < o.r + 0.5) { if (k.assist === 'little') this.toss(race, k, 6); else race.hit(k, null, o.kind, o); } else if (o.kind === 'foot' && d < o.r + 6 && !k.air && k.form === 'kart') this.toss(race, k, 3.4); // the ground jumps
  }
  toss(race, k, vy) { if (k.air || k.form !== 'kart' || k.held || k.arc) return; k.air = true; k.airT = 0; k.trick = 0; k.vy = vy * Math.sqrt(race.grav / 28); k.y += 0.05; k.drift = 0; k.driftT = 0; k.tier = 0; }

  /** One kart against everything here. Called while it is on, or just over, the ground. */
  kart(race, k, h, dt) {
    const T = this.T, b = k.path, s = k.loc.s, lat = k.loc.lat, up = k.y - h, sp = race.cls.speed;
    if (b.loft) return this.aloft(race, k, b);
    if (b !== T) { if (!k.also && b.def.ledge && k.assist !== 'little' && k.loc.i > b.z0 + 7 && k.loc.i < b.z1 - 4 && Math.abs(lat) > b.hw + 0.55 && !k.air) { const n = Math.min(b.length - 1, s + 16); return race.plunge(k, b, n, 0); }
      for (const l of b.leads) if (s > l.s0 && s < l.s1 && !k.air && !(k.comet > 0) && leadAt(l, race.time, (this._l ??= {})).open > 0.35) return race.plunge(k, T, T.lapS(b, l.s0) - 6, 0, true); /* washed up on the shore */
      if (b.leap && s > b.leap.s0 && s < b.leap.s1 && !k.arc) { const ok = k.v >= b.leap.need * sp, d = b.leap.s1 - b.leap.s0, v = Math.max(k.v, sp * 0.7); race.emit(ok ? 'leap' : 'short', k); race.fling(k, { path: b, s: ok ? b.leap.s1 + 4 : lerp(b.leap.s0, b.leap.s1, 0.62), lat: clamp(lat, 1.5 - b.hw, b.hw - 1.5) }, (ok ? d : d * 0.62) / (v * 0.94) * (ok ? b.def.leap.float ?? 1 : 1), ok ? 7 + 6 * ((b.def.leap.float ?? 1) - 1) : 3, ok ? null : () => race.plunge(k, b, Math.min(b.length - 1, b.leap.s1 + 6), 0, false, true)); }
      return; }
    if (up < 1.5) for (const o of this.hops) if (!k.arc && Math.abs(T.delta(o.s, s)) < 1.9 && Math.abs(lat - o.lat) < o.w && !(o.cool > race.time - 0.05 && o.last === k)) { race.emit('hop', k, { id: o.kind, x: o.x, y: o.y, z: o.z }); if (o.far) { k.v = Math.max(k.v, sp * 0.85); race.fling(k, { path: T, s: T.wrap(o.s + o.far), lat: clamp(lat, 2 - T.HW(o.s + o.far), T.HW(o.s + o.far) - 2) }, o.dur ?? o.far / sp, o.h ?? 4); } else this.up(race, k, o.to, o.dur, o.h, o.at); return; }
    for (const o of this.beats) { const g = Math.abs(T.delta(o.s, s)); if (KIND[o.kind] || o.kind === 'splat' || g > o.r + 3 || up > 3.4) continue;
      if (o.zone) { const q = o.q ?? beatAt(o, race.time, (o.q = {})), W = T.LIM(s); if (q.down <= 0.05 || g > o.len / 2 || lat * o.side < W - 2 * W * o.reach * q.down || (o.kind === 'breath' && !q.live) || k.air || k.hop > 0) continue;
        if (o.kind === 'wave') { const p = (k.assist === 'little' ? 14 : 30) * dt; k.kx += Math.cos(k.loc.a) * o.side * p; k.kz -= Math.sin(k.loc.a) * o.side * p; k.v -= Math.max(0, k.v - sp * 0.72) * 2.2 * dt; if (!(k.splashT > race.time)) { k.splashT = race.time + 1.2; race.emit('soak', k); } }
        else if (k.assist === 'little') k.v = Math.min(k.v, Math.max(sp * 0.6, k.v - 14 * dt)); else race.hit(k, null, 'jet', { x: o.x, z: o.z }); continue; } const d = Math.hypot(k.x - o.x, k.z - o.z), q = o.q ?? beatAt(o, race.time, (o.q = {}));
      if (o.kind === 'geyser') { if (q.live && d < o.r && !k.air) { if (o.hop) { race.emit('hop', k, { id: 'geyser', x: o.x, y: o.y, z: o.z }); this.up(race, k, o.hop, o.dur, o.h); return; } this.toss(race, k, 13); if (k.assist !== 'little') race.hit(k, null, 'geyser'); return; } }
      else if (q.live && d < o.r + 0.7) { if (o.kind === 'icicle') { if (k.assist === 'little') { k.v *= 1 - 1.5 * dt; } else race.hit(k, null, 'icicle', o); } else { const e = Math.sign(lat - o.lat) || 1, c = Math.cos(k.loc.a), n = Math.sin(k.loc.a), over = o.r + 0.7 - d; k.x -= c * e * over; k.z += n * e * over; k.v -= Math.max(0, k.v - sp * 0.55) * 3 * dt; if (!(k.wall > 0)) race.emit('wall', k, { f: 0.4 }); k.wall = 0.4; } } }
    for (const o of this.rollers) { let near = false; for (const q of o.on ?? []) { const g = T.delta(s, q.s), l = Math.abs(lat - q.lat); if (q.up > 3) continue; if (Math.abs(g) < o.r + 0.6 && l < o.r + 0.7 && up < 3.4) { const p = T.point(q.s, q.lat, (this._p ??= {})); if (k.assist === 'little') { k.v = Math.min(k.v, o.speed); const e = Math.sign(lat - q.lat) || 1; k.kx -= Math.cos(k.loc.a) * e * 0.8; k.kz += Math.sin(k.loc.a) * e * 0.8; } else race.hit(k, null, 'stone', { x: p.x, z: p.z }); } else if (g > 2 && g < 17 && l < 2.9) near = true; }
      if (near) { k.tow = (k.tow ?? 0) + dt; if (k.tow > 0.55) { k.tow = 0; race.boost(k, 1.1, 1.34); race.emit('tow', k); } } else if (k.tow > 0) k.tow = Math.max(0, k.tow - 2 * dt); }
    for (const b of this.lofts) if (b.def.rail && up < 1.6) { const u = T.delta(b.from, s), e = lat - b.offLat, w = b.hw + 0.8; if (u > -0.5 && u < b.main + 0.5 && Math.abs(e) < w) { const f = Math.sign(e) || 1, c = Math.cos(k.loc.a), n = Math.sin(k.loc.a), over = w - Math.abs(e); k.x += c * f * over; k.z -= n * f * over; k.v -= Math.max(0, k.v - sp * 0.75) * 2 * dt; if (!(k.wall > 0)) race.emit('wall', k, { f: 0.25 }); k.wall = 0.4; } } // the foot of a rail
    for (const o of this.isles) if (up < 6) { const d = Math.hypot(k.x - o.x, k.z - o.z), R = o.r + 0.8; if (d < R && d > 0.01) { k.x = o.x + ((k.x - o.x) / d) * R; k.z = o.z + ((k.z - o.z) / d) * R; k.v -= Math.max(0, k.v - sp * 0.5) * 3 * dt; if (!(k.wall > 0)) race.emit('wall', k, { f: 0.4 }); k.wall = 0.4; } }
    for (const o of this.traffic) { if (s < o.s0 - 9 || s > o.s1 + 9) continue; let near = false; for (const q of o.on) { if (q.e < 0.05) continue; const g = T.delta(s, q.s), l = Math.abs(lat - q.lat), big = q.kind === 'hauler' ? 3.2 : 2.6; if (g > 30 || g < -9) continue;
        if (o.dir < 0 && g > 10 && l < 2.6 && !k.done && !(q.toot > race.time)) { q.toot = race.time + 3; race.emit('honk', k, { x: k.x, z: k.z, big: q.h > 4, wet: k.form === 'boat' }); }
        if (q.kind === 'hauler' && o.dir > 0 && g > q.h - 1 && g < q.h + 2.2 && l < q.w + 0.5 && up < 1.5 && k.v > q.v) { race.emit('hop', k, { id: 'hauler', x: k.x, y: k.y, z: k.z }); k.v = Math.max(k.v, sp * 0.9); const d = 1.35, n = T.wrap(s + Math.max(k.v, sp) * d); race.fling(k, { path: T, s: n, lat: clamp(lat, 2 - T.HW(n), T.HW(n) - 2) }, d, 5.2); return; } // up the ramp and over the cab
        if (Math.abs(g) < q.h + 0.8 && l < q.w + 0.75 && up < big) { const p = T.point(q.s, q.lat, (this._p ??= {})), f = Math.sign(lat - q.lat) || 1, c = Math.cos(k.loc.a), n = Math.sin(k.loc.a); if (k.assist === 'little') { k.v = Math.min(k.v, o.dir > 0 ? o.v : sp * 0.45); k.kx += c * f * 1.2; k.kz -= n * f * 1.2; } else { race.hit(k, null, k.form === 'boat' ? 'raft' : 'camper', { x: p.x, z: p.z }); k.kx += c * f * 5; k.kz -= n * f * 5; } }
        else if (o.dir > 0 && g > q.h && g < q.h + 13 && l < 1.8) near = true; }
      if (near) { k.tow = (k.tow ?? 0) + dt; if (k.tow > 0.6) { k.tow = 0; race.boost(k, 1.1, 1.34); race.emit('tow', k); } } else if (k.tow > 0) k.tow = Math.max(0, k.tow - 2 * dt); }
    for (const l of this.levers) if (l.cool <= 0 && Math.abs(T.delta(l.s, s)) < 1.7 && Math.abs(lat - l.lat) < 1.9 && up < 2 && !k.done) this.pull(race, k, l);
    for (const q of this.spills) if (q.t > 0.25 && !(k === q.by && q.t < 3) && Math.abs(T.delta(q.s, s)) < 2 && Math.abs(lat - q.lat) < q.r && up < 1.9 && k.v > 4) { q.gone = true; race.emit('smash', k, { kind: q.kind === 'log' ? 'crate' : 'pot', x: q.x, y: q.y, z: q.z }); if (k.assist === 'little') k.v *= 0.75; else race.hit(k, q.by === k ? null : q.by, q.kind, q); }
  }
  up(race, k, b, dur, h, at = 0) { const v = race.cls.speed; race.fling(k, { path: b, s: 3 + at * b.main, lat: 0 }, dur ?? 1.3, h ?? 6); k.v = Math.max(k.v, v * 0.85); }
  pull(race, k, l) {
    const T = this.T; l.cool = l.cool0 ?? 7; race.emit('lever', k, { id: l.act, x: l.x, y: l.y, z: l.z, l });
    if (l.act === 'bridge') { const b = T.branches.find((q) => q.gate); if (b) { b.shut = false; b.left = l.time ?? 7; race.emit('gate', k, { b, open: true }); k.ai.take = k.human < 0 || k.assist === 'little' ? b : k.ai.take; } return; }
    for (const q of l.puts) this.spills.push({ id: this.uid++, by: k, kind: l.act, look: l.look, s: q.s, lat: q.lat, x: q.x, y: q.y, z: q.z, a: q.a, r: l.act === 'log' ? 2.7 : 1.7, t: -0.1 * this.spills.length % 0.4 });
  }
  /** Up on a loft: over the edge or off the end means a hop down to the road below, never a stop. */
  aloft(race, k, b) {
    if (k.arc) return; const s = k.loc.s, lat = k.loc.lat;
    for (const g of b.gaps) if (s > g.s0 && s < g.s1) { const d = g.s1 - s; if (k.v > race.cls.speed * 0.62) { race.emit('jump', k); race.fling(k, { path: b, s: g.s1 + 2.5, lat: clamp(lat, 1 - b.hw, b.hw - 1) }, d / Math.max(k.v, 12), 1.2 + d * 0.13); } else this.over(race, k, b); return; }
    if (s > b.length - 0.9) { race.leave(k, true); if (b.def.rail) { race.boost(k, 0.9, 1.32); race.emit('trickBoost', k); } return; }
    if (b.def.edge === 'open' && s < b.main && Math.abs(lat) > b.hw + 0.5 && !(k.assist === 'little')) this.over(race, k, b);
  }
  /** Over the side: a long drop carries on forwards and lands wherever that is on the road below. */
  over(race, k, b) {
    const T = this.T, m = T.wrap(T.lapS(b, clamp(k.loc.s, 0, b.length))), g = race.grav, L = T.locate(k.x, k.z, T.I(Math.round(m / T.ds)), {}); if (Math.abs(L.lat) < T.LIM(L.s) - 1) return race.leave(k);
    const w = T.HW(m) - 1.5, y = k.y - T.height(L.s, clamp(L.lat, -w, w)), d = clamp((2 + Math.sqrt(4 + 2 * g * Math.max(0.5, y))) / g, 0.4, 1.4); race.emit('down', k, { end: false }); race.fling(k, { path: T, s: T.wrap(L.s + Math.max(k.v, 9) * d), lat: clamp(L.lat, -w, w) }, d, (g * d * d) / 8);
  }

  /** What a computer driver, or the helping hand of an assisted one, should do about all this: a place across the road to aim for, or null. */
  way(race, k, s, look, lat, quiet) {
    k.ai.hold = false; const T = this.T, ai = k.ai, v = Math.max(12, k.v), here = (o) => T.delta(s, o.s), ask = (id, f) => { const n = id + ':' + k.lap; if (ai.asked !== undefined && ai.askN?.[id] === n) return ai.asked[id]; (ai.askN ??= {})[id] = n; return ((ai.asked ??= {})[id] = f()); }, w = T.HW(s + look) - 1.5; let best = null, near = 1e9;
    if (k.path.loft) { const b = k.path; let l = 0; for (const c of T.coins) if (c.path === b && c.off <= 0) { const g = c.s - s; if (g > 3 && g < 30) { l = c.lat; break; } } return clamp(l, -b.hw + 1.2, b.hw - 1.2); }
    if (k.path !== T) { const b = k.path; if (b.leap && s < b.leap.s0) for (const p of T.pads) if (p.path === b && p.s > s + 1 && p.s < b.leap.s0) return p.lat; for (const l of b.leads) { const g = l.s0 - s; if (g > 1 && g < 26 && [0, 0.2, 0.45, (l.s1 - l.s0) / v].some((e) => leadAt(l, race.time + g / v + e, (this._l ??= {})).open > 0.05)) ai.hold = true; } return b.def.ledge ? clamp(lat, -b.hw * 0.25, b.hw * 0.25) : null; }
    const put = (g, l) => { if (g < near) { near = g; best = clamp(l, -w, w); } };
    for (const o of this.hops) { const g = here(o); if (g > 1 && g < 48 && ask('h' + o.s + o.lat, () => race.rnd() < (quiet ? (k.assist === 'little' ? 0.8 : 0) : 0.3 + 0.5 * (ai.per.split ?? 0.4)))) put(g, o.lat); else if (g > 1 && g < 30 && Math.abs(lat - o.lat) < o.w + 1) put(g, o.lat + (o.lat > 0 ? -1 : 1) * (o.w + 1.6)); }
    for (const o of this.beats) { const g = here(o); if (g < 1 || g > 44 || o.kind === 'orca') continue; if (o.kind === 'tail') { if (ask('w' + o.s, () => race.rnd() < 0.5)) put(g, o.lat); continue; } const t = race.time + (g - o.r) / v, bad = [0, 0.18, (2 * o.r) / v + 0.15].some((e) => { const q = beatAt(o, t + e, (this._b ??= {})); return o.kind === 'geyser' || o.kind === 'breath' ? q.live : q.down > 0.2; }); if (o.zone) { if (bad) put(g, -o.side * (T.LIM(o.s) * (2 * o.reach - 1) + 2.6)); continue; }
      if (o.hop) { if (bad && ask('g' + o.s, () => race.rnd() < (quiet ? 0.5 : 0.45))) put(g, o.lat); continue; } if (bad && Math.abs(lat - o.lat) < o.r + 1.9) put(g, o.lat + (o.lat > 0.5 ? -1 : o.lat < -0.5 ? 1 : k.loc.lat >= o.lat ? 1 : -1) * (o.r + 2.1)); }
    for (const o of this.rollers) for (const q of o.on ?? []) { const g = T.delta(s, q.s); if (g < 0.5 || g > 34) continue; const to = Math.min(3, g / Math.max(3, k.v - o.speed)), n = this.boulders(o, race.time + to, (this._r ??= [])).find((e) => e.j === q.j) ?? q, e = k.loc.lat >= n.lat ? 1 : -1, side = n.lat + e * (o.r + 2) > w ? -1 : n.lat + e * (o.r + 2) < -w ? 1 : e; if (Math.abs(lat - n.lat) < o.r + 2.2) put(g, g > 15 && ask('r' + o.s0 + q.j, () => race.rnd() < 0.4) ? n.lat : n.lat + side * (o.r + 2.1)); }
    for (const o of this.isles) { const g = here(o); if (g > -2 && g < 62 && Math.abs(lat - o.lat) < o.r + 2.4) put(Math.max(1, g), o.lat + (Math.abs(lat - o.lat) < 0.8 ? (o.lat > 0 ? -1 : 1) : Math.sign(lat - o.lat)) * (o.r + 3.2)); }
    for (const b of this.lofts) if (b.def.rail) { const g = T.delta(s, b.from); if (g > -b.main && g < 26 && Math.abs(lat - b.offLat) < b.hw + 1.3) put(Math.max(1, g), b.offLat + (lat >= b.offLat ? 1 : -1) * (b.hw + 1.9)); }
    for (const o of this.traffic) { if (s < o.s0 - 40 || s > o.s1 + 9) continue; for (const q of o.on) { const g = T.delta(s, q.s), c = v - o.dir * o.v; if (g < -1 || g > 70 || c < 2) continue; const t = Math.max(0, g - q.h) / c, m = g + o.dir * o.v * t; if (t > 1.7) continue; if (q.kind === 'hauler' && o.dir > 0 && !quiet && ask('t' + q.id, () => race.rnd() < 0.45)) { put(m, q.lat); continue; } if (Math.abs(lat - q.lat) < q.w + 1.5) { const room = w + 1, a = q.lat + q.w + 2.2, b = q.lat - q.w - 2.2, me = k.loc.lat; put(Math.max(1, m), a > room ? b : b < -room ? a : Math.abs(a - me) < Math.abs(b - me) ? a : b); } } }
    for (const l of this.levers) { const g = here(l); if (quiet || l.cool > 0 || g < 1 || g > 40) continue; if (ask('l' + l.id, () => race.rnd() < (l.act === 'bridge' ? 0.55 : race.karts.some((o) => k.prog - o.prog > 3 && k.prog - o.prog < 45) ? 0.65 : 0.15))) put(g, l.lat); }
    for (const q of this.spills) { const g = here(q); if (g > 1 && g < 34 && Math.abs(lat - q.lat) < q.r + 1.4) put(g, q.lat + (q.lat > 0 ? -1 : 1) * (q.r + 1.7)); }
    return best;
  }
  /** Would a computer driver chance this gamble now? */
  dare(race, k, b, g) {
    const v = Math.max(16, k.v); if (b.gate) return !b.shut && b.left > (g + b.z0 * b.ds) / v; for (const l of b.leads) for (const e of [-0.4, -0.1, 0.2, 0.5, 0.9, 1.2]) if (leadAt(l, race.time + (g + l.s0) / v + e, (this._l ??= {})).open > 0.1) return false; return race.rnd() < (b.def.want ?? 0.45);
  }
}
export { wrapAngle };
