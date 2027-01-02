// The living course: weather, open land beyond the barriers, catchers, falling hazards and tumbling crashes. A race without it behaves exactly as before.
// `px` is the physical world (see native/js/physics.js). It knows nothing about the rules; everything it reports is judged here.
import { clamp, lerp, wrapAngle } from './track.js';
import { Moment } from './moments.js';
import { Shift } from './shift.js';
import { Volcano } from './volcano.js';
export const WEATHER = {
  clear: { name: 'Clear', note: 'Dry road, full grip' }, rain: { name: 'Rain', note: 'Puddles slide. Dodge the shiny patches' }, storm: { name: 'Storm', note: 'Wind, lightning and blocked roads' },
  snow: { name: 'Snow', note: 'It settles as you race' }, fog: { name: 'Fog', note: 'Follow the lights' }, power: { name: 'Power cuts', note: 'Lights out, and the conveyor stops' },
  change: { name: 'Changing', note: 'It starts one way and ends another' }, ash: { name: 'Ash fall', note: 'The volcano is smoking' }, dust: { name: 'Dust storm', note: 'Strong wind, and hard to see' },
};
const BOOKLAND = ['castle', 'dino', 'rocket', 'circus', 'reef', 'snowy', 'garden', 'whale', 'bath', 'kite', 'bean', 'shadow', 'party', 'clock', 'treasure', 'volcano'];
export const SKY = { snow: ['change', 'clear', 'snow', 'storm', 'fog'], beach: ['change', 'clear', 'rain', 'storm', 'fog'], coast: ['change', 'clear', 'rain', 'fog'], jungle: ['change', 'clear', 'rain', 'storm', 'fog'], night: ['change', 'clear', 'rain', 'storm', 'fog'], robot: ['change', 'clear', 'power'],
  lava: ['change', 'clear', 'ash', 'fog'], candy: ['change', 'clear', 'snow', 'rain', 'storm'], moon: ['clear'], witch: ['change', 'clear', 'fog', 'rain', 'storm'], canyon: ['change', 'clear', 'dust', 'rain', 'storm'], harbour: ['clear'], sketch: ['clear'] };
for (const id of BOOKLAND) SKY[id] = ['clear']; // the picture book tells its own weather
/** How the weather can turn during one race: three parts, the second from about a quarter of the way, the third from about two thirds. */
export const PLANS = {
  snow: [['clear', 'snow', 'storm'], ['snow', 'clear', 'snow'], ['fog', 'snow', 'clear']], beach: [['clear', 'rain', 'clear'], ['clear', 'storm', 'clear'], ['rain', 'clear', 'rain']], coast: [['fog', 'clear', 'clear'], ['clear', 'rain', 'clear'], ['clear', 'clear', 'rain']], jungle: [['clear', 'rain', 'storm'], ['fog', 'rain', 'clear'], ['rain', 'clear', 'storm']], night: [['clear', 'rain', 'clear'], ['fog', 'clear', 'storm'], ['clear', 'storm', 'rain']],
  robot: [['clear', 'power', 'power'], ['clear', 'power', 'clear']], lava: [['clear', 'ash', 'clear'], ['clear', 'fog', 'ash'], ['ash', 'clear', 'ash']], candy: [['clear', 'snow', 'clear'], ['clear', 'rain', 'snow'], ['snow', 'clear', 'rain']], witch: [['fog', 'storm', 'clear'], ['clear', 'rain', 'storm'], ['clear', 'fog', 'rain']], canyon: [['clear', 'dust', 'clear'], ['dust', 'rain', 'clear'], ['clear', 'dust', 'storm']],
};
const PART = [0.24, 0.62];
export const HOURS = { dawn: 6.4, day: 11, sunset: 17.7, night: 21.5 };
/** What lives beyond the barriers, what comes tumbling down, and what is stacked beside the road. */
export const LAND = {
  snow: { giant: 'yeti', who: 'The yeti', slide: 'snowball', warn: 'Avalanche!', props: [['snowman', 5], ['crate', 3], ['tyre', 3], ['cone', 2], ['tnt', 1]] },
  beach: { giant: 'octo', who: 'The octopus', slide: 'beachball', warn: 'Runaway beach balls!', props: [['melon', 4], ['crate', 3], ['drum', 3], ['ball', 3], ['cone', 2], ['tnt', 1]] },
  coast: { giant: 'octo', who: 'The octopus', slide: 'rock', warn: 'Rockslide!', props: [['crate', 4], ['drum', 3], ['cone', 3], ['ball', 2], ['tyre', 2]] },
  jungle: { giant: 'gorilla', who: 'The gorilla', slide: 'rock', warn: 'Rockslide!', tree: true, props: [['pot', 5], ['crate', 4], ['melon', 2], ['drum', 2], ['tnt', 1]] },
  night: { giant: 'dragon', who: 'The dragon', slide: 'barrel', warn: 'Runaway barrels!', props: [['lantern', 5], ['pot', 4], ['crate', 3], ['drum', 1], ['tnt', 2]] },
  robot: { giant: 'crane', who: 'The crane', slide: 'marble', warn: 'Marbles loose!', props: [['block', 6], ['pin', 4], ['tyre', 2], ['ball', 2], ['tnt', 1]] },
  lava: { giant: 'dragon', who: 'The dragon', slide: 'rock', warn: 'Falling rocks!', props: [['crate', 3], ['drum', 4], ['tyre', 3], ['cone', 2], ['tnt', 3]] },
  candy: { giant: 'gorilla', who: 'The gorilla', slide: 'beachball', warn: 'Runaway gumballs!', props: [['ball', 6], ['block', 4], ['melon', 2], ['pin', 2], ['cone', 2]] },
  moon: { giant: 'crane', who: 'The crane', slide: 'marble', warn: 'Meteors!', props: [['drum', 4], ['crate', 4], ['ball', 2], ['tyre', 2], ['cone', 2]] },
  witch: { giant: 'yeti', who: 'The yeti', slide: 'barrel', warn: 'Runaway barrels!', props: [['pot', 5], ['lantern', 4], ['crate', 3], ['tnt', 1]] },
  harbour: { giant: 'crane', who: 'The crane', slide: 'marble', warn: '', props: [['carton', 5], ['wad', 4], ['cup', 4]] }, sketch: { giant: 'crane', who: 'The crane', slide: 'marble', warn: '', props: [['carton', 4], ['wad', 5], ['cup', 4]] },
  canyon: { giant: 'gorilla', who: 'The gorilla', slide: 'rock', warn: 'Rockslide!', props: [['crate', 4], ['drum', 3], ['pot', 3], ['tnt', 3], ['tyre', 1]] },
};
/** Some places have only one hour: the Moon has no weather or dusk, and the wood is always at midnight. */
const FIXED = { moon: 11, witch: 22.5 };
/** mass decides how much a hit slows you; danger = it knocks you over when it is moving. */
for (const id of BOOKLAND) LAND[id] = LAND.harbour;
export const THING = { carton: { m: 6, box: 1 }, wad: { m: 1.5 }, cup: { m: 1.5 }, crate: { m: 16, box: 1 }, drum: { m: 24 }, tnt: { m: 14, bang: 1 }, cone: { m: 2 }, tyre: { m: 9 }, snow1: { m: 14 }, snow2: { m: 9 }, snow3: { m: 5 }, ball: { m: 2 }, pot: { m: 8, box: 1 }, melon: { m: 4 }, blockA: { m: 7 }, blockM: { m: 7 }, blockK: { m: 7 }, lantern: { m: 2 }, pin: { m: 3 }, fence: { m: 30 }, log: { m: 180, danger: 1 }, snowball: { m: 400, danger: 1, r: 1.45 }, rock: { m: 500, danger: 1, r: 1.35 }, barrel: { m: 120, danger: 1, r: 1.2 }, marble: { m: 200, danger: 1, r: 1.1 }, beachball: { m: 14, r: 1.6, shove: 1 } };

/** Stretches of the lap where the barrier can come down: open, fairly level land with no other road close by. */
export function openLand(T) {
  const { n: most = 3, len: long = 66 } = T.def.open ?? {}, more = !!T.def.open, low = Math.min(...T.y), all = [], l = []; for (const P of [T, ...T.branches]) for (let i = 0; i < P.n; i += 3) all.push([P.x[i], P.z[i], P === T ? i * P.ds : -1, P.limit]);
  for (const len of more ? [long, 88, 66] : [long]) { // the longest gaps first, then shorter ones wherever there is still room
    if (l.length >= most) break; const out = []; for (const side of [-1, 1]) for (let s = 60; s < T.length - len - 44; s += 12) {
      let ok = true, room = 60; for (let u = 0; u <= len && ok; u += 11) { const i = T.I(Math.round((s + u) / T.ds)); if (T.near[i].length || T.y[i] - low > (more ? 26 : 15) || T.odd(s + u, more ? 12 : 30) || T.stunts?.beats.some((o) => o.zone && Math.abs(T.delta(o.s, s + u)) < 14) || T.wd[i] > 0 || T.wl[i] * side > 0.2) { ok = false; break; } for (const d of [8, 20, 32, 44]) { const p = T.point(s + u, side * (T.limit + d)); for (const [x, z, q, lim] of all) { if (q >= 0 && Math.abs(T.delta(s + u, q)) < 26 + d) continue; const g = Math.hypot(p.x - x, p.z - z) - lim; if (g < 7) { if (d < 32) { ok = false; break; } room = Math.min(room, d - 6); } } if (!ok) break; } }
      if (ok) out.push({ s, e: s + len, side, room: Math.max(26, room), v: room - Math.abs(T.y[T.I(Math.round(s / T.ds))] - low) });
    }
    out.sort((a, b) => b.v - a.v); for (const z of out) if (l.length < most && l.every((q) => Math.abs(T.delta((q.s + q.e) / 2, (z.s + z.e) / 2)) > (q.e - q.s + len) / 2 + (more && q.side !== z.side ? 10 : 44))) l.push(z);
  }
  return l;
}

export class Live {
  constructor(race, { sky = 'clear', hour = 11, rate = 1 / 26, px = null, wild = true, slides = true, stars = [], moments = slides } = {}) {
    this.race = race; const T = (this.T = race.track); this.theme = T.def.theme; this.land = LAND[this.theme]; this.px = px; this.rnd = race.rnd; this.book = !!T.def.chapters; this.parts = sky === 'change' && PLANS[this.theme] ? PLANS[this.theme][Math.floor(this.rnd() * PLANS[this.theme].length)] : [sky === 'change' ? 'clear' : sky]; this.part = 0; this.sky = sky = this.parts[0]; this.seen = new Set([sky]); const damp = this.book || this.parts.some((q) => q === 'rain' || q === 'storm'); this.hour = FIXED[this.theme] ?? hour; this.rate = FIXED[this.theme] ? 0 : rate; this.t = 0;
    this.w = { rain: 0, snow: 0, fog: 0, wet: sky === 'rain' ? 0.45 : sky === 'storm' && this.theme !== 'snow' ? 0.6 : 0, white: sky === 'snow' ? 0.35 : 0, wind: 0, gust: 0, flash: 0, power: 1, bow: 0, ash: 0, dim: 0, dust: 0 }; this.since = 9; this.bolt = 5 + this.rnd() * 5; this.cut = 9 + this.rnd() * 6;
    this.things = []; this.giants = []; this.moving = []; this.puddles = []; this.stars = []; this.trees = new Map(); this.solid = []; this.warned = {}; this.props = [];
    if (damp) for (let s = 40; s < T.length - 20; s += 38 + this.rnd() * 40) if (!T.odd(s, 12)) this.puddles.push(this.pool(T, s)); if (!this.book) for (const b of T.branches) if (!b.loft && this.puddles.length && b.length > 80) this.puddles.push(this.pool(b, b.length * 0.5));
    if (this.book) wild = slides = false; if (T.def.test || T.def.home) wild = slides = false; // the test tracks have barriers all the way round and side roads of their own
    T.land = this.zones = wild && px ? openLand(T) : []; for (const b of T.branches) b.shut = !!b.gate;
    if (px) { this.IN = new Float32Array(16 * 8); this.OUT = new Float32Array(16 * 8); this.EV = new Float32Array(48 * 8); this.Q = new Float32Array(8); this.N3 = new Float32Array(3); }
    this.slides = slides && px ? [0.36, 0.72].map((t, i) => ({ s: this.calm(t * T.length), lap: 0, tree: this.land.tree && i === 1 })) : [];
    this.routes = slides ? this.plan() : []; this.want = stars; this.moment = moments ? new Moment(this, this.theme) : null; if (this.moment?.s === null) this.moment = null; this.volcano = T.def.volcano ? new Volcano(this, T.def.volcano) : null; this.shift = moments && !this.book && (T.breaks.length || T.floods.length) ? new Shift(this) : null; const mo = this.moment; if (mo?.bump) { T.bumps.push(mo.bump); this.slides = this.slides.filter((q) => Math.abs(T.delta(q.s, mo.s)) > 70); }
  }
  pool(path, s) { const lat = (this.rnd() - 0.5) * path.hw * 1.2, p = path.point(s, lat); return { path, s, lat, r: 2 + this.rnd() * 1.5, x: p.x, y: p.y, z: p.z }; }
  calm(s) { const T = this.T; for (let q = 0; q < T.length; q += 8) { const u = T.wrap(s + q), i = T.I(Math.round(u / T.ds)); if (!T.near[i].length && !T.near[T.I(i + 8)].length && u > 80 && !T.taken(u, 40) && !T.bowl(u, 0, 24)) return u; } return s; }
  /** Weather changes the map: a storm shuts one side road, and another only opens once the leader starts the second lap. */
  plan() { const b = [...this.T.branches].filter((q) => !q.belt), l = []; if (this.T.def.test || this.T.def.home) return l; if (b.length < 3) { if (b.length === 2 && this.race.laps > 1 && !this.parts.some((q) => q === 'storm' || q === 'snow')) { const c = b[Math.floor(this.rnd() * 2)]; c.shut = true; l.push({ b: c, kind: 'open' }); } return l; } const take = () => b.splice(Math.floor(this.rnd() * b.length), 1)[0]; if (this.parts.some((q) => q === 'storm' || q === 'snow')) l.push({ b: take(), kind: 'shut', at: 14 }); if (this.race.laps > 1) { const c = take(); c.shut = true; l.push({ b: c, kind: 'open' }); } return l; }

  /** Fill the course once its surfaces exist: stacks by the road, treasure out in the open. */
  furnish(trees = []) {
    const { T, px, rnd } = this; if (!px) return; for (const [x, z, r] of trees) { const k = `${Math.floor(x / 12)},${Math.floor(z / 12)}`; if (!this.trees.has(k)) this.trees.set(k, []); this.trees.get(k).push([x, z, r]); }
    const pick = () => { const l = this.land.props, n = l.reduce((a, q) => a + q[1], 0); let r = rnd() * n; for (const q of l) if ((r -= q[1]) <= 0) return q[0]; return l[0][0]; };
    for (const P of [T, ...T.branches.filter((b) => !b.loft && !b.def.gamble)]) for (let s = P === T ? 34 : 16; s < P.length - 16; s += 15 + rnd() * 15) {
      const i = P.I(Math.round(s / P.ds)); if (P === T ? T.near[i].length : P.mi[i] >= 0) continue; if ((this.book && (P !== T || !this.dry(s))) || (P === T && T.odd(s, 6))) continue; const side = (P === T && T.wl[i] ? -Math.sign(T.wl[i]) : 0) || (rnd() < 0.5 ? -1 : 1), lat = side * (P.HW(s) + 1.5 + rnd() * Math.max(0, P.limit - P.hw - 3.2)); this.stack(pick(), P, s, lat);
    }
    if (T.def.arena) { for (let i = 0; i < 30; i++) { const s = rnd() * T.length, lat = (rnd() - 0.5) * T.hw * 1.5; if (T.ramps.some((q) => Math.abs(T.delta(q.s + 6, s)) < 11) || T.boxes.some((b) => { const p = T.point(s, lat); return Math.hypot(p.x - b.x, p.z - b.z) < 4; })) continue; this.stack(pick(), T, s, lat); } return; }
    for (const r of T.rows.slice(0, 5)) if (r.path === T) { const s = T.wrap(r.s + 46), i = T.I(Math.round(s / T.ds)); if (T.offGrid(s) !== s /* never in the line-up */ || T.near[i].length || T.ramps.some((q) => Math.abs(T.delta(q.s, s)) < 24) || T.taken(s, 14) || T.bowl(s, 0, 14)) continue; const side = rnd() < 0.5 ? -1 : 1; for (let q = 0; q < 3; q++) this.stack(this.book ? 'carton' : { robot: 'block', candy: 'block', jungle: 'pot', night: 'pot', witch: 'pot' }[this.theme] ?? 'crate', T, s, side * (T.HW(s) * 0.28 + q * 1.6), 1); } // a wall across half the road, asking to be driven through
    for (const z of this.zones) {
      const m = (z.s + z.e) / 2; for (let i = 0; i < 7; i++) this.coin(m - 18 + i * 6, z.side * (T.limit + 7 + Math.sin((i / 6) * Math.PI) * (z.room - 12))); for (const q of [-4, 4]) { const p = this.spot(m + q, z.side * (T.limit + z.room * 0.62)); if (p) T.boxes.push({ path: T, s: T.wrap(m), lat: 0, off: 0, wild: true, x: p.x, y: p.y, z: p.z }); }
      for (const q of [z.s + 3, z.e - 3]) this.stack('cone', T, q, z.side * (T.limit - 0.6), 1); for (let i = 0; i < 4; i++) { const p = this.spot(z.s + rnd() * (z.e - z.s), z.side * (T.limit + 12 + rnd() * (z.room - 14))); if (p) this.put(pick(), p.x, p.y, p.z, rnd() * 6, 3); }
    }
    this.want.forEach((id, i) => { const z = this.zones[i % Math.max(1, this.zones.length)]; if (!z) return; const p = this.spot(z.s + (i ? 14 : 50), z.side * (T.limit + z.room - 2)); if (p) this.stars.push({ id, x: p.x, y: p.y, z: p.z, got: false }); });
    for (const r of this.routes) if (r.kind === 'open') this.bar(r.b);
  }
  /** Solid road here, with room to spare before the next page edge? */
  dry(s) { return this.T.zones.every((z) => s < z.s0 - 14 || s > z.s1 + 14); }
  coin(s, lat) { const p = this.spot(s, lat); if (p) this.T.coins.push({ path: this.T, s: this.T.wrap(s), lat, off: 0, wild: true, x: p.x, y: p.y, z: p.z }); }
  spot(s, lat) { const p = this.T.point(this.T.wrap(s), lat), h = this.px.height(p.x, p.y + 30, p.z, null); return h > -100 ? { x: p.x, y: Math.max(h, this.sea()), z: p.z } : null; }
  sea() { return this.theme === 'beach' || this.theme === 'coast' ? 0.35 : -1e9; }
  put(kind, x, y, z, a = 0, n = 0) { // one group of things standing on the ground
    const P = this.px, add = (k, dx, dy, dz, r = 0) => this.props.push(P.add(k, x + Math.cos(a) * dx + Math.sin(a) * dz, y + dy, z - Math.sin(a) * dx + Math.cos(a) * dz, a + r)), r = () => this.rnd() * 6;
    if (kind === 'carton') { add('carton', 0, 0.51, 0); if (n !== 1) { add('carton', 1.1, 0.51, 0.1, 0.2); add('carton', 0.5, 1.52, 0, 0.4); } else add('carton', 0, 1.52, 0, 0.3); } else if (kind === 'wad') { add('wad', 0, 0.42, 0, r()); add('wad', 0.9, 0.42, 0.2, r()); add('wad', 0.4, 1.1, 0.1, r()); } else if (kind === 'cup') { for (const [i, h] of [[0, 0.42], [0.8, 0.42], [1.6, 0.42], [0.4, 1.27], [1.2, 1.27], [0.8, 2.12]]) add('cup', i - 0.8, h, 0); } else if (kind === 'snowman') { add('snow1', 0, 0.62, 0); add('snow2', 0, 1.62, 0); add('snow3', 0, 2.36, 0); } else if (kind === 'crate') { add('crate', 0, 0.51, 0); if (n !== 1) { add('crate', 1.1, 0.51, 0.1, 0.2); add('crate', 0.5, 1.52, 0, 0.4); } else add('crate', 0, 1.52, 0, 0.3); }
    else if (kind === 'tyre') for (let i = 0; i < 4; i++) add('tyre', 0, 0.17 + i * 0.33, 0, i); else if (kind === 'block') { const l = ['blockA', 'blockM', 'blockK']; const o = Math.floor(this.rnd() * 3); add(l[o], 0, 0.46, 0); add(l[(o + 1) % 3], 0, 1.37, 0, 0.3); if (n !== 1) add(l[(o + 2) % 3], 1.05, 0.46, 0, 0.2); }
    else if (kind === 'pin') for (const [i, j] of [[0, 0], [-0.4, 0.7], [0.4, 0.7], [-0.8, 1.4], [0, 1.4], [0.8, 1.4]]) add('pin', i, 0.56, j - 0.7); else if (kind === 'melon') for (const [i, h, j] of [[0, 0.35, 0], [0.85, 0.35, 0], [0.42, 0.35, 0.75], [0.42, 1, 0.3]]) add('melon', i, h, j, r()); else if (kind === 'pot') { add('pot', 0, 0.46, 0); if (n !== 1) add('pot', 0.95, 0.46, 0.2); else add('pot', 0, 1.38, 0); }
    else if (kind === 'drum') { add('drum', 0, 0.56, 0); add('drum', 0.95, 0.56, 0.1); } else if (kind === 'lantern') { add('lantern', 0, 0.75, 0); add('lantern', 0.8, 0.75, 0.3); } else add(kind, 0, kind === 'cone' ? 0.44 : kind === 'ball' ? 0.5 : 0.56, 0);
  }
  stack(kind, P, s, lat, n) { const p = P.point(s, lat); this.put(kind, p.x, p.y + 0.03, p.z, p.a, n); }
  bar(b) { b.bars = []; for (const lat of [-2.4, 0, 2.4]) { const p = b.point(b.z0 * b.ds, lat); b.bars.push(this.px?.add('fence', p.x, p.y + 0.58, p.z, p.a) ?? -1); } }

  /* ---------- weather */
  weather(dt) {
    if (this.book) return this.page(dt);
    this.turn(); const w = this.w, s = this.sky, k = Math.min(1, this.since / 9), wave = 0.72 + 0.28 * Math.sin(this.t * 0.11), cold = this.theme === 'snow', go = (n, v, r) => (w[n] += clamp(v - w[n], -r * dt, r * dt)); this.since += dt; this.hour = (this.hour + this.rate * dt) % 24; { const d = this.T.def.day; if (d) { const r = this.race, u = clamp(Math.max(0, ...r.karts.map((k) => k.prog)) / r.goal, 0, 1); this.hour += (lerp(d[0], d[1], u ** 1.3) - this.hour) * Math.min(1, dt * 0.5 + (this.t < 0.1 ? 1 : 0)); } } /* down the mountain the day goes by with the road */
    go('rain', !cold && (s === 'rain' ? 0.65 * wave * k : s === 'storm' ? wave * k : 0) || 0, 0.2); go('snow', s === 'snow' ? 0.8 * wave * k : cold && s === 'storm' ? k : s === 'ash' ? 0.7 * k : 0, 0.2); go('fog', s === 'fog' ? 1 : s === 'dust' ? 0.72 : s === 'storm' ? 0.35 : s === 'snow' || s === 'ash' ? 0.25 : 0, 0.15); go('ash', s === 'ash' ? 1 : 0, s === 'ash' ? 9 : 0.12); go('dust', s === 'dust' ? 1 : 0, 0.15);
    const flakes = w.snow * (1 - w.ash); w.wet = clamp(w.wet + (w.rain > 0.1 ? w.rain * 0.05 : -0.016) * dt, 0, 1); w.white = clamp(w.white + (flakes > 0.05 ? flakes * 0.024 : cold ? 0 : -0.012) * dt, 0, 1); w.gust = s === 'storm' ? Math.sin(this.t * 0.37) * Math.sin(this.t * 0.83) : s === 'dust' ? 0.75 * Math.sin(this.t * 0.31) * k : 0; w.wind = w.gust * 5.5; w.flash = Math.max(0, w.flash - dt * 1.6);
    go('bow', w.wet > 0.12 && w.rain < 0.2 && this.part > 0 && !cold && this.hour > 6 && this.hour < 18.4 ? 1 : 0, 0.22); // the sun is back while the road is still wet
    if (s === 'storm' && (this.bolt -= dt) < 0) { this.bolt = 7 + this.rnd() * 9; w.flash = 1; this.race.emit('thunder'); }
    if (s === 'power') { this.cut -= dt; if (this.cut < 0) { this.off = !this.off; this.cut = this.off ? 8 : 15 + this.rnd() * 8; this.race.emit(this.off ? 'dark' : 'light'); } go('power', this.off ? 0 : 1, 3); }
  }
  /** On to the next part of the weather when the leader has come far enough. */
  turn() { if (this.parts.length < 2 || this.part >= this.parts.length - 1) return; const r = this.race, T = this.T, far = r.extra || r.laps > 20 ? this.t / 100 : Math.max(0, ...r.karts.map((k) => k.prog)) / (r.laps * T.length); if (far < PART[this.part]) return; const was = this.sky; this.sky = this.parts[++this.part]; if (this.sky === was) return; this.seen.add(this.sky); this.since = 0; if (was === 'power') { this.off = false; } if (this.sky === 'power') this.cut = 1.5; this.race.emit('sky', null, { sky: this.sky, was }); }
  /** How far the puddles have filled, as a share of their full size. */
  get pond() { return 0.42 + 0.58 * clamp(this.w.wet * 1.3, 0, 1); }
  /** In the pop-up book the chapter decides the weather, and it moves on inside the chapter too: clouds gather over the sunny morning, the storm blows itself out, and snow falls on the lanterns. */
  page(dt) {
    { const T = this.T, w = this.w, id = T.chapters[T.chapter].id, r = this.race, lead = r.order?.find((k) => !k.done), u = lead && lead.prog > 0 ? (lead.prog / T.length) % 1 : 0, go = (n, v, q) => (w[n] += clamp(v - w[n], -q * dt, q * dt)), sm = (a, b) => clamp((u - a) / (b - a), 0, 1); if (!id) { w.dim = 0; } else {
      const storm = id === 'storm' ? 0.35 + 0.65 * sm(0.05, 0.3) - 0.8 * sm(0.72, 0.95) : id === 'sun' ? 0.22 * sm(0.72, 0.9) : 0; go('dim', id === 'sun' ? 0.55 * sm(0.55, 0.9) : 0, 0.12); go('rain', storm, 0.3); go('wet', id === 'storm' ? 0.25 + 0.4 * sm(0.05, 0.5) : 0, id === 'storm' ? 0.12 : 0.03); go('snow', this.volcano ? 0.25 + 0.05 * this.volcano.level : id === 'night' ? 0.75 * sm(0.3, 0.45) : 0, 0.15); /* ash, round a volcano */ go('white', id === 'night' && !this.volcano ? 0.8 * sm(0.32, 0.95) : 0, id === 'night' ? 0.05 : 0.3); go('bow', id === 'storm' ? sm(0.78, 0.92) : 0, 0.3);
      if (id === 'night' && !this.volcano && w.snow > 0.05 && !this.told) { this.told = true; r.emit('sky', null, { sky: 'snow', was: 'clear' }); } if (id !== 'night') this.told = false; w.gust = id === 'storm' ? Math.sin(this.t * 0.37) * Math.sin(this.t * 0.83) : 0; w.wind = id === 'storm' ? (3 + w.gust * 4) * (0.3 + 0.7 * storm) : 0; w.flash = Math.max(0, w.flash - dt * 1.6); if (storm > 0.5 && (this.bolt -= dt) < 0) { this.bolt = 6 + this.rnd() * 7; w.flash = 1; r.emit('thunder'); } return; } }
    const w = this.w, T = this.T, st = T.chapters[T.chapter].id === 'storm', go = (n, v, r) => (w[n] += clamp(v - w[n], -r * dt, r * dt)); go('rain', st ? 1 : 0, 0.5); go('wet', st ? 0.5 : 0, 0.12); w.gust = st ? Math.sin(this.t * 0.37) * Math.sin(this.t * 0.83) : 0; w.wind = st ? 3 + w.gust * 4 : 0; w.flash = Math.max(0, w.flash - dt * 1.6); if (st && (this.bolt -= dt) < 0) { this.bolt = 6 + this.rnd() * 7; w.flash = 1; this.race.emit('thunder'); }
  }
  /** 1 = dry. Little drivers never notice the weather. */
  grip(k) { if (k.assist === 'little' || k.comet > 0) return 1; const w = this.w; let g = 1 - 0.13 * w.wet - 0.12 * w.white * (k.off || k.out ? 1.6 : 1); /* snow lies deepest where nobody drives */ if (w.white > 0.3 && k.path && Math.abs(k.loc.lat) > k.path.hw * 0.68) g -= 0.2 * w.white; if (k.aqua > 0) g *= 0.35; return k.assist === 'smart' ? lerp(g, 1, 0.5) : g; }
  belt(P) { return this.w.power < 0.5 ? 1 : P.belt; }
  soak(k, dt) { // puddles and wind
    k.aqua = Math.max(0, (k.aqua ?? 0) - dt); if (k.air || k.held || k.fall > 0) return; if (this.w.wet > 0.3 && k.aqua <= 0 && k.v > 12) for (const p of this.puddles) if (p.path === k.path && Math.abs(p.path.delta(p.s, k.loc.s)) < p.r && Math.hypot(k.x - p.x, k.z - p.z) < p.r * this.pond) { k.aqua = 0.55; if (k.assist !== 'little') k.v *= 0.95; this.race.emit('splash', k, { x: p.x, y: p.y, z: p.z }); break; }
    if (this.w.wind && !this.book && k.assist !== 'little') k.kx += this.w.wind * dt * (2 - Math.min(1.5, k.stat.weight)); if (k.out && this.theme === 'beach' && k.y < 0.6 && k.v > 4 && this.rnd() < 0.2) this.race.emit('wade', k);
  }

  /* ---------- beyond the barriers */
  open(s, side) { for (const z of this.zones) if (z.side === side && s > z.s && s < z.e) return z; return null; }
  floor(k, x = k.x, z = k.z) { const h = this.px.height(x, k.y + 4, z, this.N3); return h < -100 ? k.y : Math.max(h, this.sea()); }
  /** True while a kart is driving on open land. */
  roam(k, dt, px, pz) {
    const T = this.T, race = this.race; if (!this.zones.length || k.path !== T) { k.out = false; return false; } const lat = k.loc.lat, a = Math.abs(lat), side = Math.sign(lat), z = this.open(k.loc.s, side);
    if (!k.out) { k.meter = Math.max(0, (k.meter ?? 0) - dt * 0.25); if (a < T.limit - 1.1 || !z) return false; k.out = true; race.emit('out', k); }
    if (a < T.limit - 1.3) { k.out = false; k.tilt = null; race.emit('in', k); return false; }
    if (!z && a < T.limit + 1.6) { const p = T.point(k.loc.s, side * (T.limit + 1.6)); k.x = p.x; k.z = p.z; k.loc.lat = side * (T.limit + 1.6); k.v *= 1 - 1.5 * dt; } // the barrier stands again here: find the gap you came through
    const cx = Math.floor(k.x / 12), cz = Math.floor(k.z / 12); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [x, zz, r] of this.trees.get(`${cx + i},${cz + j}`) ?? []) { const dx = k.x - x, dz = k.z - zz, d = Math.hypot(dx, dz), R = r + 0.9; if (d < R && d > 0.01) { k.x = x + (dx / d) * R; k.z = zz + (dz / d) * R; if (k.v > 9) { race.emit('wall', k, { f: 0.6 }); k.v *= 0.45; } } }
    const h = this.floor(k); if (h - k.y > 1.5 && !k.air) { k.x = px; k.z = pz; k.v *= 0.4; } else { const n = this.N3; k.tilt = [n[0], n[1], n[2]]; }
    const d = a - T.limit; k.meter = (k.meter ?? 0) + dt * (d > 62 ? 1.2 : 0.075 + 0.0035 * d); if (k.meter >= 1 && !(k.fall > 0)) this.grab(k); return true;
  }
  grab(k) { k.held = { t: 0, x: k.x, y: k.y, z: k.z, a: k.a, s: k.loc.s, side: Math.sign(k.loc.lat) }; k.meter = 0; k.spin = 0; k.drift = 0; k.boost = 0; k.safe = 9; k.trail = false; this.race.emit('caught', k, { who: this.land.who }); }
  /** Carried by a giant, or tumbling through a crash: somebody else is moving this kart. */
  move(k, dt) {
    if (k.held) {
      const h = k.held, T = this.T, p = T.point(h.s, 0); h.t += dt; const lift = 0.95, end = 2.5; if (h.t < lift) { const u = h.t / lift, e = u * u * (3 - 2 * u); k.x = h.x; k.z = h.z; k.y = h.y + e * 5.5; k.roll3 = Math.sin(u * 9) * 0.2; }
      else { const u = clamp((h.t - lift) / (end - lift), 0, 1); k.x = lerp(h.x, p.x, u); k.z = lerp(h.z, p.z, u); k.y = lerp(h.y + 5.5, p.y, u) + Math.sin(u * Math.PI) * 7; k.a = h.a + wrapAngle(p.a - h.a) * u; k.roll3 = u * Math.PI * 4; if (h.t - dt < lift) this.race.emit('thrown', k); }
      k.v = 0; if (h.t >= end) { k.held = null; k.roll3 = 0; k.tilt = null; k.out = false; k.air = false; k.vy = 0; k.y = p.y; k.a = p.a; k.v = this.race.cls.speed * 0.35; k.safe = 2; k.coins = Math.max(0, k.coins - 3); k.loc.i = T.I(Math.round(h.s / T.ds)); this.race.emit('back', k); } return;
    }
    const o = this.OUT, i = k.id * 8; if (o[i + 7] > 0) { const x = k.x, z = k.z; k.x = o[i]; k.y = o[i + 1]; k.z = o[i + 2]; k.q = [o[i + 3], o[i + 4], o[i + 5], o[i + 6]]; k.fv = Math.hypot(k.x - x, k.z - z) / dt; }
    k.fall -= dt; if (k.fall <= 0) { k.fall = 0; k.vy = 0; k.v = clamp((k.fv ?? 0) * 0.6, 0, this.race.cls.speed * 0.45); k.air = true; k.airT = 0; k.righting = 1; }
  }
  /** Turn a big hit into a real tumble. Returns false when this kart should just spin. */
  crash(k, dx, dz, power) {
    if (this.book && (k.form !== 'kart' || k.path !== this.T || !this.dry(k.loc.s))) return false; // nobody tumbles into the harbour
    if (k.form !== 'kart' || k.arc || (k.path !== this.T && (k.path.loft || k.path.def.gamble)) || (k.path === this.T && this.T.deck(k.loc.s))) return false; if (!this.px || k.assist === 'little' || k.held || k.fall > 0 || k.done) return false; const l = Math.hypot(dx, dz) || 1, r = () => this.rnd() * 2 - 1, v = k.v * 0.62, s = clamp(1.25 - k.stat.weight * 0.22, 0.65, 1.2) * power; dx /= l; dz /= l;
    this.px.tumble(k.id, [k.x, k.y + 0.12, k.z, k.a, Math.sin(k.a) * v + dx * 5 * s, 5.2 * s, Math.cos(k.a) * v + dz * 5 * s, dz * 6.5 * s + r() * 2, r() * 3.5, -dx * 6.5 * s + r() * 2]); k.fall = 1.15; k.fv = v; k.out ||= false; k.air = false; return true;
  }

  /* ---------- hazards that come down as the pack arrives */
  run(dt) {
    const T = this.T, race = this.race, px = this.px, lead = race.order?.find((k) => !k.done); if (!lead) return;
    for (const q of this.slides) { const g = T.delta(lead.ms, q.s); if (lead.path === T && g > 60 && g < 84 && q.lap !== lead.lap && race.time > 8) { q.lap = lead.lap; q.t = 0; race.emit(q.tree ? 'timber' : 'slide', null, { s: q.s }); }
      if (q.t === undefined || q.t > 4) continue; const was = q.t; q.t += dt; const side = (q.side ??= this.rnd() < 0.5 ? -1 : 1);
      if (q.tree) { if (was < 1.1 && q.t >= 1.1) { const p = T.point(q.s, side * (T.limit - 1.2)), a = p.a, y = p.y; if (q.id >= 0) px.remove(q.id); q.id = px.log(p.x, y, p.z, a, side); this.track(q.id, 'log', 2.6, 45); } }
      else for (let n = 0; n < 7; n++) { const at = 1.1 + n * 0.3; if (was < at && q.t >= at) { const s = q.s + (this.rnd() - 0.3) * 34, p = T.point(s, side * (T.limit - 1.4)), c = Math.cos(p.a), n2 = Math.sin(p.a), v = -side * (7 + this.rnd() * 5), id = px.add(this.land.slide, p.x, p.y + 7 + this.rnd() * 3, p.z, p.a, [-c * v + n2 * (this.rnd() - 0.3) * 8, -4, n2 * v + c * (this.rnd() - 0.3) * 8]); this.track(id, this.land.slide, THING[this.land.slide].r + 0.6, 13); } } }
    for (const r of this.routes) { if (r.done) continue; if (r.kind === 'shut') { if (this.t > r.at && race.karts.every((k) => k.path !== r.b)) { r.done = true; r.b.shut = true; if (px) this.bar(r.b); race.emit('shut', null, { b: r.b }); } } else if (lead.lap > 1) { r.done = true; r.b.shut = false; if (px) { const p = r.b.point(r.b.z0 * r.b.ds, 0); px.blast(p.x, p.y, p.z, 9, 17); race.emit('bang', null, { x: p.x, y: p.y, z: p.z }); } race.emit('opened', null, { b: r.b }); } }
    for (const m of this.moving) m.life -= dt; for (const m of this.moving) if (m.life <= 0) px.remove(m.id); this.moving = this.moving.filter((m) => m.life > 0);
    if ((this.n = (this.n ?? 0) + 1) % 6 === 0) this.things = this.moving.flatMap((m) => { if (!px.where(m.id, this.Q)) return []; const [x, y, z] = this.Q; if (m.kind === 'log' && m.up !== false) m.up = y > m.y; const [i] = T.nearest(x, z), o = (this._l ??= {}); T.locate(x, z, i, o); return Math.abs(o.lat) < T.limit && Math.abs(y - T.y[o.i]) < 9 ? [{ path: T, s: o.s, lat: o.lat, r: m.r }] : []; });
  }
  track(id, kind, r, life) { if (id >= 0) this.moving.push({ id, kind, r, life, y: 1e9 }); }
  boom(x, y, z, r, power, by) { this.px?.blast(x, y, z, r, power); }
  explode(x, y, z, by) { const race = this.race; this.boom(x, y, z, 10, 17); race.emit('bang', null, { x, y, z }); for (const k of race.karts) if (Math.hypot(k.x - x, k.z - z) < 5.2 && Math.abs(k.y - y) < 4) race.hit(k, by, 'bang', { x, z }); }

  step(dt) {
    this.t += dt; this.weather(dt); const { race, px } = this; if (race.state === 'race') { this.moment?.step(dt); this.volcano?.step(dt); } if (race.state === 'race') this.shift?.step(dt); for (const k of race.karts) this.soak(k, dt); if (!px) return; if (race.state === 'race') this.run(dt);
    const I = this.IN, n = race.karts.length; race.karts.forEach((k, i) => { const o = i * 8; I[o] = k.x; I[o + 1] = k.y; I[o + 2] = k.z; I[o + 3] = k.a; I[o + 4] = 0; I[o + 5] = 0; I[o + 6] = k.fall > 0 ? 2 : k.held || k.air && k.y > 60 ? 0 : 1; });
    for (const q of race.shots) if (((this.n ?? 0) + q.id) % 4 === 0) px.blast(q.x, q.y + 0.4, q.z, 2.1, q.kind === 'stone' ? 9 : 13);
    const c = px.step(dt, I, n, this.OUT, this.EV); for (let i = 0; i < c; i++) this.judge(i * 8);
    for (const s of this.stars) if (!s.got) for (const k of race.karts) if (k.human >= 0 && (k.x - s.x) ** 2 + (k.z - s.z) ** 2 < 9 && Math.abs(k.y - s.y) < 4) { s.got = true; race.emit('star', k, { id: s.id }); break; }
  }
  judge(o) {
    const E = this.EV, race = this.race, ty = E[o], k = race.karts[E[o + 1]], sp = E[o + 3], x = E[o + 4], y = E[o + 5], z = E[o + 6], kind = this.px.names[E[o + 7]], t = THING[kind]; if (!t) return;
    if (ty === 2) { race.emit('smash', k ?? null, { kind, x, y, z }); if (t.bang) this.explode(x, y, z, k); else if (t.box && k && this.rnd() < 0.4 && k.coins < 10 && !k.done) { k.coins++; race.emit('coin', k); } } else if (sp > 4) race.emit('knock', k ?? null, { kind, x, y, z, v: sp });
    if (!k || k.fall > 0 || k.held) return; if (t.danger && sp > 6) return void race.hit(k, null, kind === 'log' ? 'log' : 'stone', { x, z }); if (t.shove && sp > 5) { const dx = k.x - x, dz = k.z - z, l = Math.hypot(dx, dz) || 1; k.kx += (dx / l) * 9; k.kz += (dz / l) * 9; }
    if (!(k.boost > 0) && !(k.comet > 0) && k.v > 6) k.v *= 1 - Math.min(0.28, t.m / (t.m + 210 * k.stat.weight)) * (k.assist === 'little' ? 0.4 : 1);
  }
}
