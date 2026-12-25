import { Track, clamp, lerp, wrapAngle } from './track.js';
import { ITEMS, ITEM_IDS, combine } from './roster.js';
import { rng } from './random.js';
import { think, moment } from './ai.js';
import { LEAN, AIM } from './pair.js';
import { newBoss, stepBoss, hitBoss } from './boss.js';
import { gear, stepGadgets, reflect, rebound, START } from './gadgets.js';

export const STEP = 1 / 60;
const GRIP = 0.0085; // how much of a bend's speed one point of grip is worth
const GRAV = 28, R = 1.25; // kart radius for bumps
export const TIERS = [{ t: 0.7, boost: 0.75 }, { t: 1.5, boost: 1.3 }, { t: 2.6, boost: 2.1 }];
/** Drift turning: `hold` with the stick centred, plus or minus `play`. Close it right up or run wide with the stick. */
export const SLIDE = { hold: 1.0, play: 0.86 };
export const blank = () => ({ steer: 0, gas: 0, brake: 0, drift: false, driftP: false, item: false, itemP: false, back: false, fwd: false, g1P: false, g2P: false, one: false, soft: false, aim: 0, swapP: false });

const b_mouth = (P) => P.z0 * 0.8;
export { rng };

/**
 * One race. entries: [{ kart, driver, human: playerIndex|-1, assist }] in grid order (front first).
 * step(inputs) advances 1/60 s. Things worth showing or hearing are pushed to `events`.
 */
export class Race {
  constructor({ def, cls, entries, seed = 1, mode = 'race', laps, mirror = false, order, boss, ease, cut = 0, roll = false }) {
    this.track = new Track(def, mirror); this.cls = cls; this.mode = mode; this.laps = laps ?? def.laps; this.rnd = rng(seed);
    this.grav = def.grav ?? GRAV; this.time = 0; this.clock = -3.6; this.state = 'count'; this.events = []; this.shots = []; this.drops = []; this.hooks = []; this.slicks = []; this.finishers = []; this.uid = 1; this.countN = 4; this.page = 0; this.order3 = order ?? this.track.chapters.map((_, i) => i); this.track.chapter = this.order3[0]; this.track.swellAmp = this.track.chapters[this.track.chapter].swell ?? 0;
    this.cut = cut; /* knockout: only this many go through */ let from = -7;
    if (mode === 'trial') { this.track.boxes = []; this.track.rows = []; }
    this.karts = entries.map((e, i) => {
      if (i) from -= roll ? (e.carry?.gap ?? 0.5) * cls.speed * 0.8 : 3.3; const s = from, lat = (i % 2 ? 1 : -1) * 3.6, p = this.track.point(s, lat);
      const k = {
        id: i, ...e, stat: combine(e.kart, e.driver, e.parts), human: e.human ?? -1, assist: e.assist ?? 'off', in: blank(),
        x: p.x, y: p.y, z: p.z, a: p.a, v: 0, vy: 0, kx: 0, kz: 0, loc: { i: this.track.I(Math.round(s / this.track.ds)), s: this.track.wrap(s), lat, a: p.a }, path: this.track, form: 'kart', foldT: 0, alt: 0, valt: 0, ms: this.track.wrap(s), prog: s, st: 0,
        air: false, airT: 0, trick: 0, hop: 0, drift: 0, driftT: 0, tier: 0, lean: 0,
        boost: 0, boostMul: 1, trail: false, help: 1, spin: 0, safe: 0, crest: 0, bubble: 0, slow: 0, comet: 0, draft: 0, pad: 0,
        sure: 0, slideT: 9, deep: 1, lid: 0, slick: 0, tug: 0, vacT: 0, ga: p.a, gear: (e.gear ?? []).map((g) => ({ id: g.id, lv: g.lv, c: START })),
        coins: 0, item: null, uses: 0, roll: 0, rank: i + 1, lap: 0, lapStart: 0, lapTimes: [], done: false, finish: 0, revT: 0, wrong: 0, off: false, wall: 0, stuck: 0,
        ai: { off: (this.rnd() - 0.5) * 5, wob: this.rnd() * 9, skill: cls.ai * (1.012 - 0.0065 * this.rnd() * i), use: 0, take: null, ask: {}, ...{ per: e.driver.ai ?? {} } },
      };
      if (mode === 'trial') { k.item = 'soda3'; k.uses = 3; } k.item2 = null; k.uses2 = 0; k.roll2 = 0; k.coop = 2; k.heave = 0; if (e.carry) { Object.assign(k, { coins: e.carry.coins, item: e.carry.item, uses: e.carry.uses, item2: e.carry.item2 ?? null, uses2: e.carry.uses2 ?? 0 }); delete k.carry; } if (roll) k.v = cls.speed * 0.75;
      return k;
    });
    if (roll) { this.state = 'race'; this.clock = 0; this.emit('go', null, { roll: true }); }
    if (boss) this.boss = newBoss(this, boss, ease);
    this.rankKarts();
  }
  emit(type, k, extra) { this.events.push({ type, k, ...extra }); }

  step(inputs) {
    const dt = STEP; this.clock += dt;
    if (this.state === 'count') {
      const n = Math.ceil(-this.clock); if (n !== this.countN && n <= 3 && n >= 1) { this.countN = n; this.emit('count', null, { n }); }
      for (const k of this.karts) {
        const inp = k.human >= 0 ? inputs[k.human] : null;
        if (inp?.soft ? inp.drift : inp?.gas > 0.3) k.revT += dt; else k.revT = 0;
      }
      if (this.clock >= 0) {
        this.state = 'race'; this.emit('go');
        for (const k of this.karts) { // press gas just before GO for a rocket start; holding it far too long stalls
          const t = k.human >= 0 && k.assist !== 'little' ? k.revT : 0.1 + this.rnd() * 0.9;
          if (t > 0.03 && t < 0.85) { this.boost(k, 1.1, 1.32); this.emit('launch', k); } else if (t > 2.2 && !inputs[k.human]?.soft) { k.slow = 1.4; this.emit('stall', k); }
        }
      }
      return;
    }
    this.time += dt; this.turnPage(dt);
    for (const w of this.track.wheels) w.rot += w.speed * (this.track.chapters[this.track.chapter].spin ?? 1) * dt;
    for (const h of this.track.hazards) h.lat = this.track.hazardLat(h, this.time);
    for (const d of this.track.doors) d.lat = this.track.hazardLat(d, this.time); for (const r of this.track.rings) if (r.off > 0) r.off -= dt;
    for (const j of this.track.jets) for (const v of j.vents) { const on = this.track.jetOn(j, v, this.time); if (on && !v.was) this.emit('jet', null, { s: j.s, lat: v.lat }); v.was = on; }
    for (const q of this.track.trains) { const n = this.track.trainAt(q, this.time).nose, near = n > -52 && n < 0; if (near && !q.was) this.emit('train', null, { s: q.s }); q.was = near; }
    for (const k of this.karts) this.drive(k, k.human >= 0 && !k.done ? inputs[k.human] ?? blank() : null, dt);
    this.bump(); this.pickups(dt); this.stepShots(dt); if (this.boss) stepBoss(this, dt); if (this.hooks.length || this.slicks.length) stepGadgets(this, dt); this.rankKarts();
    if (this.state === 'race' && this.isOver()) { this.state = 'over'; this.closeOut(); this.emit('over'); }
  }
  /** The page turns for everybody the moment the leader starts a new lap. Anyone already on a road that closes may finish it. */
  turnPage(dt) {
    const T = this.track, n = T.chapters.length; if (n < 2) return; T.swellAmp += clamp((T.chapters[T.chapter].swell ?? 0) - T.swellAmp, -0.4 * dt, 0.4 * dt);
    const lap = Math.max(1, ...this.karts.map((k) => k.lap)), page = this.laps <= n ? Math.min(lap, n) - 1 : (lap - 1) % n; if (page === this.page) return;
    const was = T.chapter; this.page = page; T.chapter = this.order3[page];
    for (const k of this.karts) { if (k.path === T) { const o = T.near[k.loc.i].find(({ b }) => T.here(b, was) && !T.here(b)); k.pass = o && T.delta(o.b.from, k.loc.s) < o.b.z0 * o.b.ds + 6 && k.ai.take === o.b ? o.b : null; } if (k.ai.take && !T.here(k.ai.take) && k.path !== k.ai.take && k.pass !== k.ai.take) k.ai.take = null; }
    this.emit('chapter', null, { page, chapter: T.chapter });
  }
  /** Crossing the edge of a page folds a kart into a boat or a paper plane, and back. */
  fold(k, form, h) {
    const was = k.form; k.form = form; k.foldT = 0.45; k.drift = 0; k.driftT = 0; k.tier = 0; k.trick = 0;
    if (form === 'plane') { k.alt = Math.max(0, k.y - h); k.valt = 7; k.air = false; this.boost(k, 0.7, 1.25); } else if (was === 'plane') { k.air = true; k.airT = 0; k.vy = clamp(k.valt, -5, 3); }
    this.emit('fold', k, { form, was });
  }
  isOver() {
    const hum = this.karts.filter((k) => k.human >= 0), all = this.karts.every((k) => k.done);
    if (all) return true;
    if (this.cut) { const f = this.finishers; return f.length >= this.cut ? this.time > f[this.cut - 1].finish + (this.cut === 1 ? 2.6 : 1.4) : hum.length > 0 && hum.every((k) => k.done) && this.time > Math.max(...hum.map((k) => k.finish)) + 2.2; }
    if (this.boss?.done && !hum.some((k) => k.done)) return this.time > this.boss.finish + 3.5; // beaten: no need to drive on to the line
    if (hum.length && hum.every((k) => k.done)) return this.time > Math.max(...hum.map((k) => k.finish)) + 3;
    return this.finishers.length >= 1 && this.time > this.finishers[0].finish + (this.patience ?? 75); // nobody waits forever
  }
  /** Give everyone still driving a believable time in their current order. */
  closeOut() {
    let t = this.time;
    for (const k of [...this.karts].filter((q) => !q.done).sort((a, b) => a.rank - b.rank)) {
      t = Math.max(t + 0.4, this.time + (this.laps * this.track.length - k.prog) / (this.cls.speed * 0.95)); k.done = true; k.finish = t; k.est = true; this.finishers.push(k);
    }
    this.finishers.forEach((k, i) => (k.rank = i + 1));
  }

  boost(k, dur, mul = 1.35) { dur *= 1 + 1.1 * (k.stat.accel - 1); /* good pickup makes the most of every boost */ k.boost = Math.max(k.boost, dur); k.boostMul = k.boost > dur ? Math.max(k.boostMul, mul) : mul; if (k.spin <= 0) k.v = Math.max(k.v, Math.min(k.v + 5, this.cls.speed * k.stat.speed * 1.12)); }
  hit(k, by, why = 'hit') {
    if (k.safe > 0 || k.comet > 0 || k.done) return false;
    if (k.lid > 0 && by && by !== k && why !== 'comet') { rebound(this, k, by, why); return false; }
    if (k.bubble > 0) { k.bubble = 0; k.safe = 0.6; this.emit('pop', k); return false; }
    k.spin = k.assist === 'little' ? 0.7 : why === 'stone' ? 0.75 : 1.0; k.trail = false; k.spin *= clamp(1 - 0.6 * (k.stat.weight - 1), 0.55, 1.5); k.safe = 2.6; k.drift = 0; k.driftT = 0; k.tier = 0; k.boost = 0; k.v *= 0.3; k.coins = Math.max(0, k.coins - 2);
    if (by && by !== k && !by.done) { by.coins = Math.min(10, by.coins + 2); if (why !== 'banana' && !by.spin) this.boost(by, 0.7, 1.27); } // landing a hit pays: two coins and a nudge forward
    this.emit('spin', k, { by, why }); return true;
  }

  drive(k, raw, dt) {
    const T = this.track, inp = k.in, base = this.cls.speed * k.stat.speed;
    if (raw) Object.assign(inp, raw); else think(this, k, inp, dt);
    if (k.comet > 0) { think(this, k, inp, dt); inp.gas = 1; }
    else if (raw && k.assist !== 'off') this.assist(k, inp, dt);
    for (const f of ['foldT', 'warp', 'spin', 'safe', 'slow', 'boost', 'pad', 'wall', 'bubble', 'comet', 'hop', 'crest', 'lid', 'slick', 'tug', 'vacT']) if (k[f] > 0) k[f] = Math.max(0, k[f] - dt);
    if (k.roll > 0) { k.roll -= dt; if (k.roll <= 0) this.giveItem(k); }
    if (k.duo) this.sidecar(k, inp, dt);

    { const f = T.form(k.path, k.loc.s); if (f !== k.form) this.fold(k, f, T.surface(k.path, k.loc.s, k.loc.lat, this.time)); } const fly = k.form === 'plane', boat = k.form === 'boat';
    /* speed */
    const boosting = k.boost > 0 || k.comet > 0;
    k.off = !k.air && k.form === 'kart' && Math.abs(k.loc.lat) > k.path.hw + 0.6 && !k.alsoOn; k.rough = k.path.rough && !k.alsoOn && !k.air;
    let max = base * (1 + 0.006 * k.coins);
    if (k.human < 0 || k.done) max *= k.ai.skill * k.ai.band; else if (k.assist === 'little') max *= k.help;
    if (k.slow > 0) max *= this.time < 1.5 ? 0.15 : 0.6;
    if (k.comet > 0) max *= 1.38; else if (k.boost > 0) max *= k.boostMul; else if (k.off) max *= 0.58 + 0.022 * k.stat.grip; else if (k.path.def?.lift && k.path !== T && !k.alsoOn && !k.air) max *= k.path.def.lift; else if (boat || fly) max *= boat ? 1 : 1.04 - 0.014 * k.valt; /* climbing costs speed, diving gives it back */ else if (k.path.belt && !k.alsoOn && !k.air) max *= k.assist === 'little' ? 0.85 : k.path.belt; else if (k.rough) max *= 0.96 + 0.004 * k.stat.grip;
    k.goo = !k.air && k.path === T && T.goo.some((g) => { const d = T.delta(g.s, k.loc.s); return d > 0 && d < g.len; }); if (k.goo) max *= 0.5 + 0.022 * k.stat.grip; // syrup
    if (!k.air) max *= 1 + (k.drift ? 0.46 * (k.stat.turn - 1) : GRIP * k.stat.grip * Math.min(1, Math.abs(k.st) * 1.4)); // good tyres hold speed while steering, a nimble kart holds it while sliding
    if (k.done) max *= 0.7; if (k.tug > 0) max *= 0.62; if (k.slick > 0) max *= 0.8;
    const acc = 21 * k.stat.accel * (boosting ? 3.4 : 1);
    if (k.spin > 0) k.v *= Math.exp(-1.2 * dt);
    else if (k.air) k.v -= k.v * 0.05 * dt;
    else {
      if (inp.gas > 0.05 || boosting) { const m = max * (boosting ? 1 : 0.35 + 0.65 * inp.gas); if (k.v < m) k.v = Math.min(m, k.v + acc * (1.15 - 0.85 * Math.max(0, k.v / m)) * dt); }
      else k.v -= Math.sign(k.v) * Math.min(Math.abs(k.v), 7 * dt);
      if (k.v > max) k.v -= (k.v - max) * (k.off || k.goo || k.tug > 0 ? 3.6 : 1.5) * dt;
      if (inp.brake > 0.1 && !boosting) { if (k.v > 0.5) k.v -= 34 * inp.brake * dt; else k.v = Math.max(-8, k.v - 10 * inp.brake * dt); }
      const i = k.loc.i, W = k.path, grade = (W.y[W.I(i + 2)] - W.y[W.I(i - 2)]) / (4 * W.ds); if (!fly) k.v -= 7 * grade * Math.cos(k.a - k.loc.a) * dt; if (boat) k.v -= 13 * (T.swell(W, k.loc.s + 1.5, k.loc.lat, this.time) - T.swell(W, k.loc.s - 1.5, k.loc.lat, this.time)) / 3 * dt; /* waves carry you down their fronts */
    }

    /* steering + drift */
    const sp = Math.abs(k.v) / this.cls.speed, want = k.spin > 0 ? 0 : clamp(inp.steer, -1, 1); k.st += clamp(want - k.st, -9.5 * dt, 9.5 * dt); const st = k.st; // the wheels take a moment to turn, which gives the kart some weight
    if (inp.driftP && !k.spin && !fly) {
      if (k.air) { if (!k.trick && k.airT > 0.02) { k.trick = 1; this.emit('trick', k); } }
      else if (!k.drift && k.hop <= 0) { k.hop = 0.24; this.emit('hop', k); }
    }
    // Phones and tilting (`soft`): a thumb wanders as DRIFT is pressed, so the slide waits until the steering has clearly settled on a side, builds up gently,
    // and early on can still be steered out of and into the other direction. Pads and keys commit at once, as before.
    if (!inp.soft || !inp.drift || k.drift) k.sure = 0; else k.sure = k.sure * st < 0 ? 0 : k.sure + st * dt;
    if (k.drift && inp.soft && k.slideT < 0.6 && st * k.drift < -0.35) { k.drift = 0; k.driftT = 0; k.tier = 0; k.sure = 0; }
    if (inp.drift && !k.drift && !k.air && !fly && !k.slick && k.hop <= 0.06 && Math.abs(st) > (inp.soft ? 0.35 : 0.25) && (!inp.soft || Math.abs(k.sure) > 0.11) && k.v > this.cls.speed * 0.42 && !k.spin && !k.off) { k.drift = Math.sign(st); k.driftT = 0; k.slideT = 0; k.slide = inp.soft ? 0.3 : 1; k.tier = 0; this.emit('drift', k); }
    if (k.drift) {
      if (!k.air) k.driftT += dt * (1 + 2 * (k.stat.turn - 1)) * (0.7 + 0.6 * Math.max(0, st * k.drift)) * (1 + LEAN * Math.max(0, k.heave * k.drift));
      const t = TIERS.filter((q) => k.driftT >= q.t).length; if (t > k.tier) { k.tier = t; this.emit('tier', k, { tier: t }); }
      if (!inp.drift || k.v < this.cls.speed * 0.3 || k.off && k.boost <= 0) {
        if (k.tier && !k.off) { const perfect = k.driftT - TIERS[k.tier - 1].t < 0.24; this.boost(k, TIERS[k.tier - 1].boost * (perfect ? 1.35 : 1), perfect ? 1.36 : 1.3); this.emit('mini', k, { tier: k.tier, perfect }); /* let go just as the sparks change colour for a bigger kick */ }
        k.drift = 0; k.tier = 0; k.driftT = 0;
      }
    }
    let turn = 0; k.slideT += dt; const deep = k.drift && inp.soft ? clamp(0.15 + k.slideT / 0.6, 0, 1) : 1; k.deep = deep;
    if (k.drift) turn = inp.soft ? k.drift * 0.86 + st * 0.94 : k.drift * SLIDE.hold + st * SLIDE.play;
    if (!k.drift) { turn = st * lerp(2.3, 1.3, clamp(sp, 0, 1)) * clamp(sp * 5, 0, 1); if (!k.air && !boosting && sp > 0.8 && Math.abs(st) > 0.75) k.v -= 2.4 * dt; } else if (deep < 1) turn = lerp(st * lerp(2.3, 1.3, clamp(sp, 0, 1)), turn, deep); // full lock scrubs a little speed: long bends are for drifting
    if (fly) turn = st * 1.75; else if (boat && !k.drift) turn *= 1.12;
    turn *= k.stat.turn * Math.sqrt(this.cls.speed / 30) * (k.air ? (this.grav < 20 ? 0.8 : 0.5) : 1);
    if (k.slick > 0) turn = turn * 0.55 + k.swing * Math.sin((k.slick + 0.4) * 5.2) * 0.9; // on oil the wheel does little and the back end swings about
    k.a = wrapAngle(k.a - turn * dt * (k.v < 0 ? -1 : 1));
    if (k.slick > 0) k.slid = 0.5; if (k.slid > 0) { k.slid -= dt; k.ga += wrapAngle(k.a - k.ga) * Math.min(1, (k.slick > 0 ? 1.5 : 7) * dt); } else if (boat || fly) k.ga += wrapAngle(k.a - k.ga) * Math.min(1, (boat ? 5.5 : 7) * dt); /* water and air let you slide a little */ else k.ga = k.a; // no grip: the kart keeps going the way it was, whatever way it points
    k.lean += ((k.drift ? k.drift * 0.5 * deep + st * 0.16 : st * (fly ? 0.3 : 0.1) * Math.min(1, sp)) - k.lean) * Math.min(1, 9 * dt);

    /* move, then snap to the course */
    const px = k.x, pz = k.z;
    k.slide = (k.slide ?? 0) * Math.exp(-3.5 * dt); const out = k.drift && !k.air ? k.drift * k.slide * 3.2 : 0; // the back end steps out as a slide begins
    k.x += (Math.sin(k.ga) * k.v + Math.cos(k.a) * out + k.kx) * dt; k.z += (Math.cos(k.ga) * k.v - Math.sin(k.a) * out + k.kz) * dt;
    const f = Math.exp(-4.5 * dt); k.kx *= f; k.kz *= f;
    if (fly) { const g = T.gust(this.time) * (k.assist === 'little' ? 0.4 : 1); k.x -= Math.cos(k.loc.a) * g * dt; k.z += Math.sin(k.loc.a) * g * dt; }
    k.path.locate(k.x, k.z, k.loc.i, k.loc); this.roads(k);
    const R2 = k.path, L = R2.limit - 1.1;
    if (Math.abs(k.loc.lat) > L && !k.also) {
      const side = Math.sign(k.loc.lat), p = R2.point(k.loc.s, side * L), da = wrapAngle(k.a - k.loc.a), into = Math.max(0, -Math.sin(da) * side * Math.sign(k.v || 1));
      k.x = p.x; k.z = p.z; k.loc.lat = side * L;
      if (into > 0.05) {
        if (k.wall <= 0 && Math.abs(k.v) > 6 && !fly) this.emit('wall', k, { f: into }); k.wall = 0.4;
        k.v *= 1 - Math.min(0.5, into * 0.7) * (k.assist === 'off' ? 1 : 0.4) * (fly ? 0.15 : boat ? 0.6 : 1);
        if (Math.abs(da) < 1.7) k.a = wrapAngle(k.a - da * Math.min(1, 7 * dt)); if (k.slid > 0) k.ga = k.a; // slide along the barrier instead of sticking to it
        const q = 5 * into * side; k.kx += Math.cos(k.loc.a) * q; k.kz -= Math.sin(k.loc.a) * q; k.drift = 0; k.driftT = 0; k.tier = 0;
      }
    }
    const ms = T.lapS(k.path, k.loc.s); k.prog += T.delta(k.ms, ms); k.ms = ms;

    /* up and down */
    const h = T.surface(R2, k.loc.s, k.loc.lat, this.time);
    if (fly) { // hold DRIFT to climb, let go to glide down; a breath of wind always keeps you off the ground
      const up = inp.drift && !k.spin, top = clamp((10.5 - k.alt) / 2.5, 0, 1), low = clamp((k.alt - 1.5) / 2.5, 0, 1), want = up ? 8.5 * top : -4.2 * low + 3 * clamp(1.5 - k.alt, 0, 1);
      k.valt += (want - k.valt) * Math.min(1, 5 * dt); k.alt = Math.max(0.2, k.alt + k.valt * dt); k.dy = 0; k.y = h + k.alt; k.vy = k.valt; k.swap = false;
    } else if (!k.air) {
      const next = k.y + k.vy * dt;
      const crest = k.v > this.cls.speed * 0.7 && !k.drift && !k.spin ? R2.crest(k.loc.s) : 0;
      if (crest > 0.02 && k.v * k.v * crest > this.grav * 1.12 && k.crest <= 0) { k.crest = 0.9; k.air = true; k.airT = 0; k.trick = 0; k.vy = Math.max(3.4, k.v * ((R2.sample(R2.y, k.loc.s + 1) - R2.sample(R2.y, k.loc.s - 1)) / 2) + 3); k.y = h + 0.02; this.emit('jump', k, { crest: true }); }
      else if (next - h > 0.35 && (k.v > 8 || k.y - h > 1.2)) { k.air = true; k.airT = 0; k.trick = 0; k.vy = k.v > 8 ? clamp(k.vy, 3, 11) : 0; k.y += k.vy * dt; this.emit('jump', k); }
      else { k.vy = lerp(k.vy, (h - k.y) / dt, 0.5); k.vy = clamp(k.vy, -14, 14); if (k.swap && Math.abs(k.y - h) > 0.3) k.dy = k.y - h; k.dy = (k.dy ?? 0) * 0.86; k.y = h + k.dy; } k.swap = false;
    } else {
      k.airT += dt; k.vy -= this.grav * dt; k.y += k.vy * dt;
      if (k.y <= h) {
        k.y = h; k.vy = 0; k.air = false; this.emit('land', k, { t: k.airT }); if (k.over && !T.gap(k.loc.s)) { this.emit('gap', k); k.over = false; } if (!T.gap(k.loc.s)) k.netted = false;
        if (k.trick || (k.assist === 'little' && k.airT > 0.3)) { this.boost(k, k.pogo || 0.9, 1.3); this.emit('trickBoost', k); } k.trick = 0; k.pogo = 0;
      }
    }

    /* things on the road */
    if (!k.air && !fly) for (const p of T.pads) if (k.pad <= 0 && p.path === k.path && Math.abs(R2.delta(p.s, k.loc.s)) < 3.2 && Math.abs(k.loc.lat - p.lat) < 2.6) { k.pad = 0.8; this.boost(k, 1.0, 1.38); this.emit('pad', k); }
    for (const z of T.hazards) if (k.path === T && T.here(z) && Math.abs(T.delta(z.s, k.loc.s)) < z.r + 0.7 && Math.abs(k.loc.lat - z.lat) < z.r + 0.9 && k.y - h < 2.5) this.hit(k, null, z.kind);

    this.features(k, h); if (k.gear.length) gear(this, k, inp, dt);

    /* slipstream */
    if (k.v > this.cls.speed * 0.6 && !k.drift && !k.done) {
      const lead = this.karts.some((o) => { if (o === k) return false; const g = o.prog - k.prog; return g > 2.5 && g < 14 && o.path === k.path && Math.abs(o.loc.lat - k.loc.lat) < 2; });
      k.draft = lead ? k.draft + dt : Math.max(0, k.draft - 2 * dt);
      if (k.draft > 1.2) { k.draft = 0; this.boost(k, 1.0, 1.25); this.emit('slip', k); }
    } else k.draft = 0;

    if (inp.itemP && !k.done) { // hold the button to trail a banana as a shield, let go to drop it
      if (k.human >= 0 && k.assist !== 'little' && inp.item && k.item?.startsWith('banana') && !k.spin) k.trail = true; else this.useItem(k, inp.back, inp.fwd);
    } else if (k.trail && (!inp.item || !k.item || k.spin > 0)) { k.trail = false; if (k.item && !k.spin) this.useItem(k, inp.back, inp.fwd); }

    /* wrong way and laps */
    k.wrong = Math.cos(k.a - k.loc.a) < -0.3 && k.v > 3 ? k.wrong + dt : 0;
    const lap = Math.floor(k.prog / T.length) + 1;
    if (lap > k.lap && !k.done) {
      if (k.lap > 0) { k.lapTimes.push(this.time - k.lapStart); }
      k.lap = lap; k.lapStart = this.time;
      if (lap > this.laps) { k.done = true; k.lap = this.laps; k.finish = this.time; k.keep = [k.item, k.uses]; k.item = null; this.finishers.push(k); this.emit('finish', k, { rank: this.finishers.length }); }
      else if (lap > 1) this.emit('lap', k, { lap });
    }
  }

  /** What makes the newer courses different: jelly, lava jets, trains, portals, and the gold rings over every jump. */
  features(k, h) {
    const T = this.track, s = k.loc.s, lat = k.loc.lat, up = k.y - h;
    for (const r of T.rings) if (r.path === k.path && (k.ring !== r || this.time > k.ringT) && Math.abs(r.path.delta(r.s, s)) < 1.6 && T.here(r) && (r.fly ? k.form === 'plane' && Math.hypot(lat - r.lat, k.y + 0.8 - r.y) < (k.assist === 'little' ? 4 : 3.3) : Math.abs(lat - r.lat) < 2.7 && k.air && Math.abs(k.y + 0.6 - r.y) < 2.5)) { k.ring = r; k.ringT = this.time + 5; if (k.coins < 10) k.coins++; this.boost(k, 0.8, 1.32); this.emit('ring', k); r.off = 0.6; }
    if (k.path !== T) return;
    for (const w of T.wheels) if (T.here(w) && k.wheel !== w && Math.abs(T.delta(w.s, s)) < 1.4 && up < 6) { k.wheel = w; k.wheelT = this.time + 3; if (T.shut(w, lat)) this.hit(k, null, 'stone'); else { this.boost(k, 0.7, 1.3); if (k.coins < 10) k.coins++; this.emit('ring', k, { wheel: true }); } } if (k.wheel && this.time > k.wheelT) k.wheel = null;
    if (k.air && T.gaps.length && T.gap(s) && !k.netted) k.over = true;
    if (!k.air && k.form === 'kart' && T.gaps.length && T.gap(s)) { k.over = false; k.netted = true; k.air = true; k.airT = 0; k.trick = 0; k.vy = 9.5; k.y = h + 0.05; k.drift = 0; k.driftT = 0; k.tier = 0; if (!k.spin) k.v = Math.max(k.v, this.cls.speed * 0.7); this.emit('bounce', k, { s, net: true }); }
    if (!k.air) for (const j of T.jelly) if (Math.abs(T.delta(j.s, s)) < j.r && Math.abs(lat - j.lat) < j.r + 0.4) { k.air = true; k.airT = 0; k.trick = 0; k.vy = 11.8; k.y = h + 0.05; k.drift = 0; k.driftT = 0; k.tier = 0; if (!k.spin) k.v = Math.max(k.v, this.cls.speed * 0.8); this.emit('bounce', k, { s: j.s }); break; }
    for (const j of T.jets) if (Math.abs(T.delta(j.s, s)) < 2 && up < 4) for (const v of j.vents) if (Math.abs(lat - v.lat) < j.r && T.jetOn(j, v, this.time)) this.hit(k, null, 'jet');
    for (const q of T.trains) if (Math.abs(T.delta(q.s, s)) < 2.5 && up < 3.4) { const t = T.trainAt(q, this.time); if (t.on && lat > t.lo - 0.9 && lat < t.hi + 0.9) this.hit(k, null, 'train'); }
    for (const d of T.doors) if (!(k.warp > 0) && !k.done && Math.abs(T.delta(d.s, s)) < 1.7 && Math.abs(lat - d.lat) < 2.4 && up < 3 && k.v > 4 && Math.cos(k.a - k.loc.a) > 0.2) {
      const from = { x: k.x, y: k.y, z: k.z }, rel = wrapAngle(k.a - k.loc.a), to = T.wrap(d.s + d.to), p = T.point(to, lat * 0.3); k.x = p.x; k.z = p.z; k.y = p.y; k.vy = 0; k.dy = 0; k.air = false; k.a = k.ga = wrapAngle(p.a + rel * 0.3); k.kx = k.kz = 0; k.drift = 0; k.driftT = 0; k.tier = 0; k.warp = 1.2;
      T.locate(k.x, k.z, T.I(Math.round(to / T.ds)), k.loc); k.prog += T.delta(k.ms, k.loc.s); k.ms = k.loc.s; k.ai.door = null; this.boost(k, 0.6, 1.25); this.emit('warp', k, { from }); break;
    }
  }

  assist(k, inp, dt) {
    const T = this.track, little = k.assist === 'little', ai = k.ai;
    if (little) for (const b of T.branches) if (T.here(b)) { // pushing the stick towards a side road just before it is how a small child picks the way
      const g = T.delta(k.ms, b.from); if (k.path === T && g < 26 && g > -b.z0 * b.ds * 0.45 && Math.abs(inp.steer) > 0.3) ai.take = Math.sign(inp.steer) === b.side ? b : ai.take === b ? null : ai.take;
    }
    const g = k._auto ?? (k._auto = blank()); think(this, k, g, dt, true);
    const edge = (from, span) => { // how soon the kart would leave the road on its present heading, 0..1
      const P = k.path, ahead = k.loc.lat - Math.sin(wrapAngle(k.a - k.loc.a)) * Math.max(0, k.v) * 0.7 - P.sample(P.k, k.loc.s + 10) * 45;
      return clamp((Math.abs(ahead) - P.hw * from) / (P.hw * span), 0, 1);
    };
    if (little) {
      const w = Math.abs(inp.steer) > 0.2 ? Math.max(edge(0.3, 0.45), clamp((Math.abs(k.loc.lat) - k.path.hw * 0.6) / 2, 0, 1)) : 1;
      inp.steer = lerp(inp.steer * 0.6 + g.steer * 0.4, g.steer, w); inp.gas = g.wait ? 0.2 : 1; inp.brake = 0; inp.drift = k.form === 'plane' && g.drift;
    } else { // only leans in when the kart is heading off the road
      const w = k.also ? 0 : edge(0.75, 0.5) * 0.8; inp.steer = lerp(inp.steer, g.steer, w);
    }
  }

  bump() {
    const ks = this.karts;
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      const a = ks[i], b = ks[j], dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz, W = 2 * R + (a.duo ? 0.45 : 0) + (b.duo ? 0.45 : 0); // a sidecar needs elbow room
      if (d2 > W * W || Math.abs(a.y - b.y) > 2 || d2 < 1e-6) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, wa = a.stat.weight, wb = b.stat.weight, pa = wb / (wa + wb), pb = 1 - pa, o = W - d;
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
      b.off = 2.2; this.emit('box', k, { x: b.x, y: b.y, z: b.z }); if (!k.item && k.roll <= 0 && !k.done) k.roll = k.human >= 0 ? 1.1 : 0.6; else if (k.duo && !k.item2 && k.roll2 <= 0 && !k.done) k.roll2 = k.human >= 0 ? 1.1 : 0.6; break;
    }
    for (const c of T.coins) if (c.off > 0) c.off -= dt; else for (const k of this.karts) {
      const dx = k.x - c.x, dz = k.z - c.z; if (dx * dx + dz * dz > (k.assist === 'little' ? 9 : 3.6) || Math.abs(k.y - c.y) > 3) continue;
      c.off = 9; if (k.coins < 10) k.coins++; this.emit('coin', k); break;
    }
  }
  giveItem(k, second) {
    if (second) { const a = k.item, b = k.uses; k.roll2 = 0; this.giveItem(k); k.item2 = k.item; k.uses2 = k.uses; k.item = a; k.uses = b; return; }
    k.roll = 0; const n = this.karts.length, f = n > 1 ? (k.rank - 1) / (n - 1) : 0.5; // 0 = leading, 1 = last
    const w = ITEM_IDS.map((id) => { const a = ITEMS[id].w; return f < 0.5 ? lerp(a[0], a[1], f * 2) : lerp(a[1], a[2], f * 2 - 1); });
    let r = this.rnd() * w.reduce((a, b) => a + b, 0), i = 0; while ((r -= w[i]) > 0) i++;
    k.item = ITEM_IDS[i]; k.uses = ITEMS[k.item].uses ?? 1; k.ai.use = (0.8 + this.rnd() * 3) * (k.ai.per.hold ?? 1); this.emit('item', k, { item: k.item });
  }
  /** Two in a kart: a second item in the sidecar, a thrower who can swap them, aim and lean, and a computer partner for people on their own. */
  sidecar(k, inp, dt) {
    const want = k.cop || k.human < 0 ? k.drift || k.st * 0.4 : inp.aim ?? 0; k.heave += clamp(want - k.heave, -7 * dt, 7 * dt);
    if (k.roll2 > 0) { k.roll2 -= dt; if (k.roll2 <= 0) this.giveItem(k, true); }
    const turn = () => { [k.item, k.item2] = [k.item2, k.item]; [k.uses, k.uses2] = [k.uses2, k.uses]; };
    if (k.item2 && !k.trail && k.roll <= 0 && (!k.item && !k.cop || inp.swapP)) { turn(); this.emit('swap', k); }
    if (k.cop && k.item2 && !k.done && !k.trail && k.spin <= 0) { k.coop -= dt; if (k.coop <= 0) { if (moment(this, k, k.item2, k.coop)) { const fire = () => { turn(); this.useItem(k, k.item === 'banana' || k.item === 'banana3', false); turn(); }; fire(); this.emit('cop', k); k.coop = k.item2 === 'sling' ? 0.4 : 1.6; } } } else if (!k.item2) k.coop = 1 + this.rnd() * 1.5;
  }
  /** Which road is this kart on? Where two overlap it belongs to whichever it is nearer the middle of. */
  roads(k) {
    const T = this.track, o = T.beside(k.path, k.loc.i, k.x, k.z, (k._o ??= {}), k.pass); k.also = k.alsoOn = false; if (!o) { if (k.pass && k.path !== T) k.pass = null; return; }
    const end = o === T && (k.loc.s < 1 || k.loc.s > k.path.length - 1); if (!end && Math.abs(k._o.lat) > o.limit - 1.1) return; // past either end of a side road there is only the lap
    const cur = Math.abs(k.loc.lat) / k.path.hw, oth = Math.abs(k._o.lat) / o.hw; k.also = true; k.alsoOn = Math.abs(k._o.lat) < o.hw + 0.6;
    if (end || oth < cur - 0.08) { const l = k.loc; k.path = o; k.swap = true; k.loc = k._o; k._o = l; k.alsoOn = Math.abs(l.lat) < T.hw; if (o !== T && !k.onSide) { k.onSide = true; this.emit('side', k, { kind: o.kind }); } }
    if (k.path === T && k.onSide && k.loc.i && Math.abs(T.delta(k.ms, k.loc.s)) < 60) k.onSide = false;
  }
  /** The spot `d` metres further along, following the kart's chosen road: [road, position on it]. */
  ahead(k, d) {
    const T = this.track, P = k.path, s = k.loc.s, b = k.ai.take;
    if (P === T) { if (b) { const g = T.delta(b.from, s + d); if (g > 0 && T.delta(b.from, s) < b.z0 * b.ds + 4) return [b, Math.min(g, b.length)]; } return [T, s + d]; }
    if (k.loc.i < b_mouth(P) && b !== P) return [T, T.lapS(P, s) + d];
    return s + d > P.length ? [T, P.to + s + d - P.length] : [P, s + d];
  }
  drop(k, fwd) { // a banana: laid behind, or lobbed 24 m up the road
    const T0 = this.track;
    const [P, s] = fwd ? this.ahead(k, 26) : [k.path, k.loc.s - 3.4], lat = clamp(k.loc.lat, 1 - P.hw, P.hw - 1), p = P.point(P.wrap(s), lat); if (T0.form(P, P.wrap(s)) === 'plane') return this.emit('lost', k); /* over a gap it just falls */
    this.drops.push({ id: this.uid++, by: k, path: P, s: P.wrap(s), lat, x: p.x, y: p.y, z: p.z, life: 60, arm: 0.5, fly: fwd ? 0.55 : 0, sx: k.x, sy: k.y + 1.4, sz: k.z }); if (this.drops.length > 24) this.drops.shift();
  }
  useItem(k, back, fwd) {
    const it = k.item; if (!it || k.spin > 0 || k.comet > 0) return;
    if (--k.uses <= 0) k.item = null; this.emit('use', k, { item: it });
    const shot = (o) => this.shots.push({ id: this.uid++, by: k, life: 6, path: k.path, s: k.loc.s, ms: k.ms, prog: k.prog, lat: k.loc.lat, vl: 0, x: k.x, y: k.y, z: k.z, ...o }), aim = -Math.sin(wrapAngle(k.a - k.loc.a)) + (k.duo ? k.heave * AIM : 0), rest = this.karts.filter((o) => o !== k && !o.done), foe = this.boss && k.human >= 0 && !this.boss.done && this.boss.prog > k.prog; // in a boss race a player's missiles and hens go for the boss
    switch (it) {
      case 'soda': this.boost(k, 1.5, 1.45); break;
      case 'soda3': this.boost(k, 0.95, 1.4); break; // three smaller cans
      case 'banana': case 'banana3': this.drop(k, fwd); break;
      case 'sling': shot({ kind: 'stone', v: back ? -34 : Math.max(k.v, 10) + 40, vl: back ? 0 : aim * (k.v + 40), life: 1.6, mark: rest.filter((o) => { const g = o.prog - k.prog; return o.path === k.path && (back ? g < -3 && g > -45 : g > 3 && g < 50) && Math.abs(o.loc.lat - k.loc.lat - (back ? 0 : aim * g)) < 3.2; }).sort((a, b) => Math.abs(a.prog - k.prog) - Math.abs(b.prog - k.prog))[0] }); break; // a fair shot curls in slightly; a wild one misses
      case 'snow': shot({ kind: 'snow', v: back ? -18 : Math.max(k.v, 10) + 24, vl: back ? 0 : aim * (k.v + 24) }); break;
      case 'missile': case 'missile3': shot({ kind: 'missile', v: this.cls.speed * 1.85, tgt: foe ? null : rest.filter((o) => o.rank < k.rank).sort((a, b) => b.rank - a.rank)[0], foe, life: 9 }); break;
      case 'hen': shot({ kind: 'hen', v: this.cls.speed * 2.3, tgt: foe ? null : rest.sort((a, b) => a.rank - b.rank)[0], foe, life: 22 }); break;
      case 'bubble': k.bubble = 10; this.boost(k, 0.5, 1.25); break;
      case 'boom': if (this.boss && k.human >= 0 && Math.abs(this.boss.prog - k.prog) < 18) hitBoss(this, k, 'boom'); this.boost(k, 0.7, 1.28); for (const o of rest) if (Math.hypot(o.x - k.x, o.z - k.z) < 13 && Math.abs(o.y - k.y) < 5) this.hit(o, k, 'boom'); for (const q of this.shots) if (q.by !== k && Math.hypot(q.x - k.x, q.z - k.z) < 16) q.life = 0; for (const g of this.drops) if (Math.hypot(g.x - k.x, g.z - k.z) < 13) g.life = 0; break;
      case 'comet': k.comet = 3.4; k.safe = 3.9; k.spin = 0; break;
      case 'roar': if (foe) hitBoss(this, k, 'roar'); for (const o of rest) if (o.rank < k.rank) { if (o.bubble > 0) { o.bubble = 0; this.emit('pop', o); } else if (!o.comet) { o.slow = o.assist === 'little' ? 0.8 : 2.0; o.drift = 0; o.driftT = 0; this.emit('roared', o); } } break;
    }
  }
  /** Slide something along the road, taking the same fork as its target and rejoining the lap at the end. */
  roll(q, d) {
    const T = this.track, tb = q.tgt && q.tgt.path !== T ? q.tgt.path : null;
    if (q.path === T) { const was = q.s; q.s += d; if (tb) { const g = T.delta(tb.from, q.s); if (g >= 0 && T.delta(tb.from, was) < 0) { q.path = tb; q.s = g; q.lat = 0; } } q.s = q.path.wrap(q.s); }
    else { q.s += d; if (q.s > q.path.length) { const b = q.path; q.path = T; q.s = T.wrap(b.to + q.s - b.length); q.lat += b.sideOut * (T.hw - b.hw - 0.4); } else if (q.s < 0) { const b = q.path; q.path = T; q.s = T.wrap(b.from + q.s); q.lat += b.side * (T.hw - b.hw - 0.4); } }
    const ms = T.lapS(q.path, q.s); q.prog += T.delta(q.ms, ms); q.ms = ms;
  }
  stepShots(dt) {
    for (const q of this.shots) {
      q.life -= dt; q.age = (q.age ?? 0) + dt; const t = q.kind === 'hen' ? q.tgt : null; if (q.dive && t.done) { q.life = 0; continue; }
      if (t && !t.done && (q.dive || (q.age > 0.4 && t.prog - q.prog < 34 && Math.hypot(t.x - q.x, t.z - q.z) < 60))) { // close enough: she stops following the road and dives straight at the leader
        q.dive = true; const dx = t.x - q.x, dz = t.z - q.z, d = Math.hypot(dx, dz) || 1, m = Math.min(d, q.v * dt); q.x += (dx / d) * m; q.z += (dz / d) * m; q.y += (t.y - q.y) * Math.min(1, 6 * dt); q.up = (q.up ?? 0) * Math.exp(-4 * dt); q.a = Math.atan2(dx, dz); q.prog = t.prog - d;
        if (d < 2.4 && t.lid > 0 && !(t.safe > 0)) { reflect(this, q, t); continue; }
        if (d < 2.4) { this.hit(t, q.by, 'hen'); for (const o of this.karts) if (o !== t && o !== q.by && Math.hypot(o.x - t.x, o.z - t.z) < 7) this.hit(o, q.by, 'hen'); q.life = 0; this.emit('burst', t, { kind: 'hen' }); } continue;
      }
      this.roll(q, q.v * dt); const P = q.path;
      if (!q.tgt && q.kind !== 'missile') { if (q.mark && q.mark.path === P) q.lat += clamp(q.mark.loc.lat - q.lat, -7 * dt, 7 * dt); q.lat += q.vl * dt; const L = P.limit - 1; if (Math.abs(q.lat) > L) { q.lat = clamp(q.lat, -L, L); q.vl *= -0.8; q.bounce = (q.bounce ?? 0) + 1; if ((q.kind === 'stone' && !this.boss) || q.bounce > 4) q.life = 0; } }
      else if (q.tgt && !q.tgt.done) { const g = q.tgt.prog - q.prog; q.lat += clamp((g < 30 && q.tgt.path === P ? q.tgt.loc.lat : P.sample(P.line, q.s)) - q.lat, -12 * dt, 12 * dt); if (g * Math.sign(q.v) < -8) q.life = 0; }
      else { q.lat += clamp(P.sample(P.line, q.s) - q.lat, -8 * dt, 8 * dt); if (!q.foe) q.life = Math.min(q.life, 3); }
      const p = P.point(q.s, q.lat); q.x = p.x; q.y = p.y; q.z = p.z; q.a = p.a;
      const high = q.kind === 'hen' && (!q.tgt || q.tgt.prog - q.prog > 26); q.up = (q.up ?? 0) + ((high ? 4.5 : 0) - (q.up ?? 0)) * Math.min(1, 5 * dt); // the hen flies over everyone until she reaches the leader
      if (!high) for (const k of this.karts) {
        if (q.miss === k || (k === q.by && q.age < (q.kind === 'missile' ? 0.8 : 3)) || (q.kind === 'hen' && k !== q.tgt)) continue; const dx = k.x - q.x, dz = k.z - q.z;
        if (dx * dx + dz * dz < 5.6 && Math.abs(k.y - q.y) < 2.4) {
          if (k.lid > 0 && !(k.safe > 0) && !(k.comet > 0)) { reflect(this, q, k); break; }
          if (k.trail && Math.sin(k.a) * dx + Math.cos(k.a) * dz > 0) { k.trail = false; if (--k.uses <= 0) k.item = null; k.safe = Math.max(k.safe, 0.5); q.life = 0; this.emit('block', k); break; } // came from behind, hit the banana
          if (k.hop > 0 && k.human >= 0 && q.kind !== 'hen') { if (q.life > 0.25) { q.life = 0.25; this.boost(k, 0.6, 1.28); this.emit('dodge', k); } q.miss = k; continue; } /* a well-timed hop jumps clean over it */ this.hit(k, q.by, q.kind); if (q.kind === 'hen') for (const o of this.karts) if (o !== k && o !== q.by && Math.hypot(o.x - k.x, o.z - k.z) < 7) this.hit(o, q.by, 'hen'); q.life = 0; this.emit('burst', k, { kind: q.kind }); break; }
      }
      if (q.life > 0 && q.kind !== 'hen') for (const g of this.drops) if (g.fly <= 0 && Math.hypot(g.x - q.x, g.z - q.z) < 2 && Math.abs(g.y - q.y) < 2) { g.life = 0; q.life = 0; break; }
    }
    this.shots = this.shots.filter((q) => q.life > 0);
    for (const g of this.drops) { g.life -= dt; g.arm -= dt; if (g.fly > 0) { g.fly -= dt; continue; } for (const k of this.karts) if (!(k === g.by && g.arm > 0) && !k.air && !(k.hop > 0 && k.human >= 0) && Math.hypot(g.x - k.x, g.z - k.z) < 1.75 && Math.abs(g.y - k.y) < 2) { this.hit(k, g.by, 'banana'); g.life = 0; break; } }
    this.drops = this.drops.filter((g) => g.life > 0);
  }
  rankKarts() {
    const o = [...this.karts].sort((a, b) => (a.done && b.done ? a.finish - b.finish : a.done ? -1 : b.done ? 1 : b.prog - a.prog));
    o.forEach((k, i) => (k.rank = i + 1)); this.order = o;
    const hum = this.karts.filter((k) => k.human >= 0 && !k.done), ref = hum.length ? Math.max(...hum.map((k) => k.prog)) : null;
    for (const k of this.karts) k.ai.band = ref === null ? 1 : 1 + clamp((ref - k.prog) / this.cls.ease, -this.cls.band[0], this.cls.band[1]); // rivals ease off when far ahead, push when behind
    const field = o.filter((k) => k.assist !== 'little' && !k.done), pace = this.boss && !this.boss.done ? this.boss : field[Math.min(2, field.length - 1)];
    for (const k of this.karts) if (k.assist === 'little') k.help = !pace ? 1 : clamp(1.05 + (pace.prog - k.prog) / 110, 0.93, 1.24); // the autopilot aims for a place near the front, never a runaway win
  }
}
