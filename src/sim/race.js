import { Track, clamp, lerp, wrapAngle } from './track.js';
import { ITEMS, ITEM_IDS } from './roster.js';
import { think } from './ai.js';

export const STEP = 1 / 60;
const GRAV = 28, R = 1.25; // kart radius for bumps
export const TIERS = [{ t: 0.75, boost: 0.7 }, { t: 1.6, boost: 1.25 }, { t: 2.7, boost: 2.0 }];
export const blank = () => ({ steer: 0, gas: 0, brake: 0, drift: false, driftP: false, item: false, itemP: false, back: false });

/** Small seeded generator so races can be replayed exactly in tests. */
export const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/**
 * One race. entries: [{ kart, driver, human: playerIndex|-1, assist }] in grid order (front first).
 * step(inputs) advances 1/60 s. Things worth showing or hearing are pushed to `events`.
 */
export class Race {
  constructor({ def, cls, entries, seed = 1, mode = 'race', laps, mirror = false }) {
    this.track = new Track(def, mirror); this.cls = cls; this.mode = mode; this.laps = laps ?? def.laps; this.rnd = rng(seed);
    this.time = 0; this.clock = -3.6; this.state = 'count'; this.events = []; this.shots = []; this.goo = []; this.finishers = []; this.uid = 1; this.countN = 4;
    if (mode === 'trial') { this.track.boxes = []; }
    this.karts = entries.map((e, i) => {
      const s = -7 - i * 4.2, lat = (i % 2 ? 1 : -1) * 3.6, p = this.track.point(s, lat);
      const k = {
        id: i, ...e, human: e.human ?? -1, assist: e.assist ?? 'off', in: blank(),
        x: p.x, y: p.y, z: p.z, a: p.a, v: 0, vy: 0, kx: 0, kz: 0, loc: { i: this.track.I(Math.round(s / this.track.ds)), s: this.track.wrap(s), lat, a: p.a }, prog: s,
        air: false, airT: 0, trick: 0, hop: 0, drift: 0, driftT: 0, tier: 0, lean: 0,
        boost: 0, boostMul: 1, spin: 0, safe: 0, crest: 0, bubble: 0, slow: 0, comet: 0, draft: 0, pad: 0,
        coins: 0, item: null, uses: 0, roll: 0, rank: i + 1, lap: 0, lapStart: 0, lapTimes: [], done: false, finish: 0, revT: 0, wrong: 0, off: false, wall: 0, stuck: 0,
        ai: { off: (this.rnd() - 0.5) * 5, wob: this.rnd() * 9, skill: cls.ai * (1.012 - 0.0065 * this.rnd() * i), hold: 0, use: 0 },
      };
      if (mode === 'trial') { k.item = 'juice3'; k.uses = 3; }
      return k;
    });
    this.rankKarts();
  }
  emit(type, k, extra) { this.events.push({ type, k, ...extra }); }

  step(inputs) {
    const dt = STEP; this.clock += dt;
    if (this.state === 'count') {
      const n = Math.ceil(-this.clock); if (n !== this.countN && n <= 3 && n >= 1) { this.countN = n; this.emit('count', null, { n }); }
      for (const k of this.karts) {
        const inp = k.human >= 0 ? inputs[k.human] : null;
        if (inp?.gas > 0.3) k.revT += dt; else k.revT = 0;
      }
      if (this.clock >= 0) {
        this.state = 'race'; this.emit('go');
        for (const k of this.karts) { // press gas just before GO for a rocket start; holding it far too long stalls
          const t = k.human >= 0 && k.assist !== 'little' ? k.revT : 0.1 + this.rnd() * 0.9;
          if (t > 0.03 && t < 0.85) { this.boost(k, 1.1, 1.32); this.emit('launch', k); } else if (t > 2.2) { k.slow = 1.4; this.emit('stall', k); }
        }
      }
      return;
    }
    this.time += dt;
    for (const h of this.track.hazards) h.lat = this.track.hazardLat(h, this.time);
    for (const k of this.karts) this.drive(k, k.human >= 0 && !k.done ? inputs[k.human] ?? blank() : null, dt);
    this.bump(); this.pickups(dt); this.stepShots(dt); this.rankKarts();
    if (this.state === 'race' && this.isOver()) { this.state = 'over'; this.closeOut(); this.emit('over'); }
  }
  isOver() {
    const hum = this.karts.filter((k) => k.human >= 0), all = this.karts.every((k) => k.done);
    if (all) return true;
    if (hum.length && hum.every((k) => k.done)) return this.time > Math.max(...hum.map((k) => k.finish)) + 3;
    return this.finishers.length >= 1 && this.time > this.finishers[0].finish + 75; // nobody waits forever
  }
  /** Give everyone still driving a believable time in their current order. */
  closeOut() {
    let t = this.time;
    for (const k of [...this.karts].filter((q) => !q.done).sort((a, b) => a.rank - b.rank)) {
      t = Math.max(t + 0.4, this.time + (this.laps * this.track.length - k.prog) / (this.cls.speed * 0.95)); k.done = true; k.finish = t; k.est = true; this.finishers.push(k);
    }
    this.finishers.forEach((k, i) => (k.rank = i + 1));
  }

  boost(k, dur, mul = 1.35) { k.boost = Math.max(k.boost, dur); k.boostMul = k.boost > dur ? Math.max(k.boostMul, mul) : mul; }
  hit(k, by, why = 'hit') {
    if (k.safe > 0 || k.comet > 0 || k.done) return false;
    if (k.bubble > 0) { k.bubble = 0; k.safe = 0.6; this.emit('pop', k); return false; }
    k.spin = k.assist === 'little' ? 0.7 : 1.05; k.safe = 2.6; k.drift = 0; k.driftT = 0; k.tier = 0; k.boost = 0; k.v *= 0.3; k.coins = Math.max(0, k.coins - 2);
    this.emit('spin', k, { by, why }); return true;
  }

  drive(k, raw, dt) {
    const T = this.track, inp = k.in, base = this.cls.speed * k.kart.speed;
    if (raw) Object.assign(inp, raw); else think(this, k, inp, dt);
    if (k.comet > 0) { think(this, k, inp, dt); inp.gas = 1; }
    else if (raw && k.assist !== 'off') this.assist(k, inp, dt);
    for (const f of ['spin', 'safe', 'slow', 'boost', 'pad', 'wall', 'bubble', 'comet', 'hop', 'crest']) if (k[f] > 0) k[f] = Math.max(0, k[f] - dt);
    if (k.roll > 0) { k.roll -= dt; if (k.roll <= 0) this.giveItem(k); }

    /* speed */
    const boosting = k.boost > 0 || k.comet > 0;
    k.off = !k.air && Math.abs(k.loc.lat) > T.hw + 0.6;
    let max = base * (1 + 0.006 * k.coins);
    if (k.human < 0 || k.done) max *= k.ai.skill * k.ai.band;
    if (k.slow > 0) max *= this.time < 1.5 ? 0.15 : 0.6;
    if (k.comet > 0) max *= 1.45; else if (k.boost > 0) max *= k.boostMul; else if (k.off) max *= 0.62;
    if (k.done) max *= 0.7;
    const acc = 17 * k.kart.accel * (boosting ? 2.6 : 1);
    if (k.spin > 0) k.v *= Math.exp(-1.2 * dt);
    else if (k.air) k.v -= k.v * 0.05 * dt;
    else {
      if (inp.gas > 0.05 || boosting) { const m = max * (boosting ? 1 : 0.35 + 0.65 * inp.gas); if (k.v < m) k.v = Math.min(m, k.v + acc * (1.15 - 0.85 * Math.max(0, k.v / m)) * dt); }
      else k.v -= Math.sign(k.v) * Math.min(Math.abs(k.v), 7 * dt);
      if (k.v > max) k.v -= (k.v - max) * (k.off ? 3.2 : 1.7) * dt;
      if (inp.brake > 0.1 && !boosting) { if (k.v > 0.5) k.v -= 34 * inp.brake * dt; else k.v = Math.max(-8, k.v - 10 * inp.brake * dt); }
      const i = k.loc.i, grade = (T.y[T.I(i + 2)] - T.y[T.I(i - 2)]) / (4 * T.ds); k.v -= 7 * grade * Math.cos(k.a - k.loc.a) * dt;
    }

    /* steering + drift */
    const sp = Math.abs(k.v) / this.cls.speed, st = k.spin > 0 ? 0 : clamp(inp.steer, -1, 1);
    if (inp.driftP && !k.spin) {
      if (k.air) { if (!k.trick && k.airT > 0.02) { k.trick = 1; this.emit('trick', k); } }
      else if (!k.drift && k.hop <= 0) { k.hop = 0.24; this.emit('hop', k); }
    }
    if (inp.drift && !k.drift && !k.air && k.hop <= 0.06 && Math.abs(st) > 0.25 && k.v > this.cls.speed * 0.42 && !k.spin && !k.off) { k.drift = Math.sign(st); k.driftT = 0; k.tier = 0; this.emit('drift', k); }
    if (k.drift) {
      if (!k.air) k.driftT += dt * (0.72 + 0.5 * Math.max(0, st * k.drift));
      const t = TIERS.filter((q) => k.driftT >= q.t).length; if (t > k.tier) { k.tier = t; this.emit('tier', k, { tier: t }); }
      if (!inp.drift || k.v < this.cls.speed * 0.3 || k.off && k.boost <= 0) {
        if (k.tier && !k.off) { this.boost(k, TIERS[k.tier - 1].boost, 1.27); this.emit('mini', k, { tier: k.tier }); }
        k.drift = 0; k.tier = 0; k.driftT = 0;
      }
    }
    let turn;
    if (k.drift) turn = k.drift * 0.98 + st * 0.78;
    else turn = st * lerp(2.15, 1.32, clamp(sp, 0, 1)) * clamp(sp * 5, 0, 1);
    turn *= k.kart.turn * Math.sqrt(this.cls.speed / 30) * (k.air ? 0.35 : 1);
    k.a = wrapAngle(k.a - turn * dt * (k.v < 0 ? -1 : 1));
    k.lean += ((k.drift ? k.drift * 0.42 + st * 0.12 : st * 0.10 * Math.min(1, sp)) - k.lean) * Math.min(1, 9 * dt);

    /* move, then snap to the course */
    const px = k.x, pz = k.z;
    k.x += (Math.sin(k.a) * k.v + k.kx) * dt; k.z += (Math.cos(k.a) * k.v + k.kz) * dt;
    const f = Math.exp(-4.5 * dt); k.kx *= f; k.kz *= f;
    const s0 = k.loc.s; T.locate(k.x, k.z, k.loc.i, k.loc);
    const L = T.limit - 1.1;
    if (Math.abs(k.loc.lat) > L) {
      const side = Math.sign(k.loc.lat), p = T.point(k.loc.s, side * L), da = wrapAngle(k.a - k.loc.a), into = Math.max(0, -Math.sin(da) * side * Math.sign(k.v || 1));
      k.x = p.x; k.z = p.z; k.loc.lat = side * L;
      if (into > 0.05) {
        if (k.wall <= 0 && Math.abs(k.v) > 6) this.emit('wall', k, { f: into }); k.wall = 0.4;
        k.v *= 1 - Math.min(0.5, into * 0.7) * (k.assist === 'off' ? 1 : 0.4);
        if (Math.abs(da) < 1.7) k.a = wrapAngle(k.a - da * Math.min(1, 7 * dt)); // slide along the barrier instead of sticking to it
        const q = 5 * into * side; k.kx += Math.cos(k.loc.a) * q; k.kz -= Math.sin(k.loc.a) * q; k.drift = 0; k.driftT = 0; k.tier = 0;
      }
    }
    k.prog += T.delta(s0, k.loc.s);

    /* up and down */
    const h = T.height(k.loc.s, k.loc.lat);
    if (!k.air) {
      const next = k.y + k.vy * dt;
      const crest = k.v > this.cls.speed * 0.7 && !k.drift && !k.spin ? T.crest(k.loc.s) : 0;
      if (crest > 0.02 && k.v * k.v * crest > GRAV * 1.12 && k.crest <= 0) { k.crest = 0.9; k.air = true; k.airT = 0; k.trick = 0; k.vy = Math.max(3.4, k.v * ((T.sample(T.y, k.loc.s + 1) - T.sample(T.y, k.loc.s - 1)) / 2) + 3); k.y = h + 0.02; this.emit('jump', k, { crest: true }); }
      else if (next - h > 0.35 && k.v > 8) { k.air = true; k.airT = 0; k.trick = 0; k.vy = clamp(k.vy, 3, 11); k.y += k.vy * dt; this.emit('jump', k); }
      else { k.vy = lerp(k.vy, (h - k.y) / dt, 0.5); k.vy = clamp(k.vy, -14, 14); k.y = h; }
    } else {
      k.airT += dt; k.vy -= GRAV * dt; k.y += k.vy * dt;
      if (k.y <= h) {
        k.y = h; k.vy = 0; k.air = false; this.emit('land', k, { t: k.airT });
        if (k.trick || (k.assist === 'little' && k.airT > 0.3)) { this.boost(k, 0.9, 1.3); this.emit('trickBoost', k); } k.trick = 0;
      }
    }

    /* things on the road */
    if (!k.air) for (const p of T.pads) if (k.pad <= 0 && Math.abs(T.delta(p.s, k.loc.s)) < 3.2 && Math.abs(k.loc.lat - p.lat) < 2.6) { k.pad = 0.8; this.boost(k, 1.0, 1.38); this.emit('pad', k); }
    for (const z of T.hazards) if (Math.abs(T.delta(z.s, k.loc.s)) < z.r + 0.7 && Math.abs(k.loc.lat - z.lat) < z.r + 0.9 && k.y - h < 2.5) this.hit(k, null, z.kind);

    /* slipstream */
    if (k.v > this.cls.speed * 0.6 && !k.drift && !k.done) {
      const lead = this.karts.some((o) => { if (o === k) return false; const g = o.prog - k.prog; return g > 2.5 && g < 13 && Math.abs(o.loc.lat - k.loc.lat) < 1.8; });
      k.draft = lead ? k.draft + dt : Math.max(0, k.draft - 2 * dt);
      if (k.draft > 1.3) { k.draft = 0; this.boost(k, 1.0, 1.25); this.emit('slip', k); }
    } else k.draft = 0;

    if (inp.itemP && !k.done) this.useItem(k, inp.back);

    /* wrong way and laps */
    k.wrong = Math.cos(k.a - k.loc.a) < -0.3 && k.v > 3 ? k.wrong + dt : 0;
    const lap = Math.floor(k.prog / T.length) + 1;
    if (lap > k.lap && !k.done) {
      if (k.lap > 0) { k.lapTimes.push(this.time - k.lapStart); }
      k.lap = lap; k.lapStart = this.time;
      if (lap > this.laps) { k.done = true; k.lap = this.laps; k.finish = this.time; k.item = null; this.finishers.push(k); this.emit('finish', k, { rank: this.finishers.length }); }
      else if (lap > 1) this.emit('lap', k, { lap });
    }
  }

  assist(k, inp, dt) {
    const T = this.track, little = k.assist === 'little';
    const g = k._auto ?? (k._auto = blank()); think(this, k, g, dt, true);
    const edge = (from, span) => { // how soon the kart would leave the road on its present heading, 0..1
      const ahead = k.loc.lat - Math.sin(wrapAngle(k.a - k.loc.a)) * Math.max(0, k.v) * 0.7 - T.sample(T.k, k.loc.s + 10) * 45;
      return clamp((Math.abs(ahead) - T.hw * from) / (T.hw * span), 0, 1);
    };
    if (little) {
      const w = Math.abs(inp.steer) > 0.2 ? Math.max(edge(0.3, 0.45), clamp((Math.abs(k.loc.lat) - T.hw * 0.6) / 2, 0, 1)) : 1;
      inp.steer = lerp(inp.steer * 0.6 + g.steer * 0.4, g.steer, w); inp.gas = 1; inp.brake = 0; inp.drift = false;
    } else { // only leans in when the kart is heading off the road
      const w = edge(0.75, 0.5) * 0.8; inp.steer = lerp(inp.steer, g.steer, w);
    }
  }

  bump() {
    const ks = this.karts;
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      const a = ks[i], b = ks[j], dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz;
      if (d2 > 4 * R * R || Math.abs(a.y - b.y) > 2 || d2 < 1e-6) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, wa = a.kart.weight, wb = b.kart.weight, pa = wb / (wa + wb), pb = 1 - pa, o = 2 * R - d;
      a.x -= nx * o * pa; a.z -= nz * o * pa; b.x += nx * o * pb; b.z += nz * o * pb;
      const rel = (Math.sin(a.a) * a.v - Math.sin(b.a) * b.v) * nx + (Math.cos(a.a) * a.v - Math.cos(b.a) * b.v) * nz, q = clamp(rel, 0, 12) * 0.55 + 1.5;
      a.kx -= nx * q * pa; a.kz -= nz * q * pa; b.kx += nx * q * pb; b.kz += nz * q * pb;
      if (rel > 2.5) this.emit('bump', a, { o: b });
      if (a.comet > 0) this.hit(b, a, 'comet'); else if (b.comet > 0) this.hit(a, b, 'comet');
    }
  }

  pickups(dt) {
    const T = this.track;
    for (const b of T.boxes) if (b.off > 0) b.off -= dt; else for (const k of this.karts) {
      const dx = k.x - b.x, dz = k.z - b.z; if (dx * dx + dz * dz > 5.5 || Math.abs(k.y - b.y) > 3) continue;
      b.off = 2.2; this.emit('box', k, { x: b.x, y: b.y, z: b.z }); if (!k.item && k.roll <= 0 && !k.done) k.roll = k.human >= 0 ? 1.1 : 0.6; break;
    }
    for (const c of T.coins) if (c.off > 0) c.off -= dt; else for (const k of this.karts) {
      const dx = k.x - c.x, dz = k.z - c.z; if (dx * dx + dz * dz > (k.assist === 'little' ? 9 : 3.6) || Math.abs(k.y - c.y) > 3) continue;
      c.off = 9; if (k.coins < 10) k.coins++; this.emit('coin', k); break;
    }
  }
  giveItem(k) {
    k.roll = 0; const n = this.karts.length, f = n > 1 ? (k.rank - 1) / (n - 1) : 0.5; // 0 = leading, 1 = last
    const w = ITEM_IDS.map((id) => { const a = ITEMS[id].w; return f < 0.5 ? lerp(a[0], a[1], f * 2) : lerp(a[1], a[2], f * 2 - 1); });
    let r = this.rnd() * w.reduce((a, b) => a + b, 0), i = 0; while ((r -= w[i]) > 0) i++;
    k.item = ITEM_IDS[i]; k.uses = k.item === 'juice3' ? 3 : 1; k.ai.use = 0.8 + this.rnd() * 3; this.emit('item', k, { item: k.item });
  }
  useItem(k, back) {
    const it = k.item; if (!it || k.spin > 0 || k.comet > 0) return;
    if (--k.uses <= 0) k.item = null; this.emit('use', k, { item: it });
    const shot = (o) => this.shots.push({ id: this.uid++, by: k, life: 6, s: k.prog, lat: k.loc.lat, ...o });
    switch (it) {
      case 'juice': case 'juice3': this.boost(k, 1.5, 1.42); break;
      case 'snow': shot({ kind: 'snow', v: back ? -18 : Math.max(k.v, 10) + 24, s: k.prog + (back ? -3 : 3), vl: back ? 0 : -Math.sin(wrapAngle(k.a - k.loc.a)) * (k.v + 24) }); break;
      case 'hen': { const tgt = this.karts.filter((o) => o !== k && !o.done && o.rank < k.rank).sort((a, b) => b.rank - a.rank)[0]; shot({ kind: 'hen', v: this.cls.speed * 1.75, s: k.prog + 3, tgt, life: 9 }); break; }
      case 'goo': this.goo.push({ id: this.uid++, by: k, s: k.prog - 4, lat: k.loc.lat, life: 40, arm: 0.4 }); if (this.goo.length > 18) this.goo.shift(); break;
      case 'bubble': k.bubble = 9; break;
      case 'comet': k.comet = 5; k.safe = 5.5; k.spin = 0; break;
      case 'roar': for (const o of this.karts) if (o !== k && o.rank < k.rank && !o.done) { if (o.bubble > 0) { o.bubble = 0; this.emit('pop', o); } else if (!o.comet) { o.slow = o.assist === 'little' ? 0.8 : 2.0; o.drift = 0; o.driftT = 0; this.emit('roared', o); } } break;
    }
  }
  stepShots(dt) {
    const T = this.track;
    for (const q of this.shots) {
      q.life -= dt; q.s += q.v * dt; q.age = (q.age ?? 0) + dt;
      if (q.kind === 'snow') { q.lat += q.vl * dt; if (Math.abs(q.lat) > T.limit - 1) { q.lat = clamp(q.lat, 1 - T.limit, T.limit - 1); q.vl *= -0.8; q.bounce = (q.bounce ?? 0) + 1; if (q.bounce > 4) q.life = 0; } }
      else if (q.tgt && !q.tgt.done) { const g = q.tgt.prog - q.s; q.lat += clamp((g < 30 ? q.tgt.loc.lat : T.sample(T.line, q.s)) - q.lat, -11 * dt, 11 * dt); if (g < -6) q.life = 0; }
      else { q.lat += clamp(T.sample(T.line, q.s) - q.lat, -8 * dt, 8 * dt); q.life = Math.min(q.life, 3); }
      for (const k of this.karts) {
        if (k === q.by && q.age < 0.8) continue;
        if (Math.abs(T.delta(q.s, k.prog)) < 2.1 && Math.abs(k.loc.lat - q.lat) < 1.9 && k.y - T.height(k.loc.s, k.loc.lat) < 2.4) { this.hit(k, q.by, q.kind); q.life = 0; this.emit('burst', k, { kind: q.kind }); break; }
      }
      for (const g of this.goo) if (q.life > 0 && q.kind === 'snow' && Math.abs(T.delta(q.s, g.s)) < 2 && Math.abs(g.lat - q.lat) < 1.8) { g.life = 0; q.life = 0; }
    }
    this.shots = this.shots.filter((q) => q.life > 0);
    for (const g of this.goo) { g.life -= dt; g.arm -= dt; for (const k of this.karts) if (!(k === g.by && g.arm > 0) && !k.air && Math.abs(T.delta(g.s, k.prog)) < 1.7 && Math.abs(k.loc.lat - g.lat) < 1.8) { this.hit(k, g.by, 'goo'); g.life = 0; } }
    this.goo = this.goo.filter((g) => g.life > 0);
  }
  rankKarts() {
    const o = [...this.karts].sort((a, b) => (a.done && b.done ? a.finish - b.finish : a.done ? -1 : b.done ? 1 : b.prog - a.prog));
    o.forEach((k, i) => (k.rank = i + 1)); this.order = o;
    const hum = this.karts.filter((k) => k.human >= 0 && !k.done), ref = hum.length ? Math.max(...hum.map((k) => k.prog)) : null;
    for (const k of this.karts) k.ai.band = ref === null ? 1 : 1 + clamp((ref - k.prog) / 900, -0.07, 0.05); // rivals ease off when far ahead, push when behind
  }
}
