import { Track, clamp, lerp, wrapAngle } from './track.js';
import { ITEMS, ITEM_IDS, combine } from './roster.js';
import { TRICKS, ready, trick, stepTricks, pass, slowed } from './tricks.js';
import { think } from './ai.js';
import { gear, stepGadgets, reflect, rebound, START } from './gadgets.js';

export const STEP = 1 / 60;
const GRIP = 0.0085; // how much of a bend's speed one point of grip is worth
/** Seconds a kart may be up in the air without getting anywhere before it is helped down. */
export const HANG = 2.4;
/** Seconds a kart takes to fold itself into a boat or a plane, and back. */
export const FOLD = 0.7;
export const SIZE = 0.72; // karts against the size they were modelled at
const GRAV = 28, R = 1.25 * SIZE; // kart radius for bumps
export const TIERS = [{ t: 0.69, boost: 0.75 }, { t: 1.725, boost: 1.3 }, { t: 2.99, boost: 2.1 }];
/** Drift turning: `hold` with the stick centred, plus or minus `play`. Close it right up or run wide with the stick. */
export const SLIDE = { hold: 0.94, play: 0.97, ease: 0.64 }; // how hard a slide turns by itself, what leaning into it adds, and what leaning away takes off: never enough to turn it round
export const blank = () => ({ steer: 0, gas: 0, brake: 0, drift: false, driftP: false, item: false, itemP: false, back: false, fwd: false, g1P: false, g2P: false, one: false, soft: false });

const b_mouth = (P) => P.z0 * 0.8;
/** Small seeded generator so races can be replayed exactly in tests. */
export const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/**
 * One race. entries: [{ kart, driver, human: playerIndex|-1, assist }] in grid order (front first).
 * step(inputs) advances 1/60 s. Things worth showing or hearing are pushed to `events`.
 */
export class Race {
  constructor({ def, cls, entries, seed = 1, mode = 'race', laps, mirror = false, order }) {
    this.track = new Track(def, mirror); this.cls = cls; this.mode = mode; this.laps = def.sprint ? 1 : laps ?? def.laps; this.goal = (def.sprint ?? this.laps) * this.track.length; /* a sprint is one run from top to bottom: the finish is part of the way round */ this.rnd = rng(seed);
    this.grav = def.grav ?? GRAV; this.time = 0; this.clock = -3.6; this.state = 'count'; this.events = []; this.shots = []; this.drops = []; this.hooks = []; this.slicks = []; this.bombs = []; this.domes = []; this.finishers = []; this.uid = 1; this.countN = 4; this.page = 0; this.order3 = order ?? this.track.chapters.map((_, i) => i); this.track.chapter = this.order3[0]; this.track.swellAmp = this.track.chapters[this.track.chapter].swell ?? 0;
    if (mode === 'trial') { this.track.boxes = []; this.track.rows = []; }
    this.karts = entries.map((e, i) => {
      const s = -7 - i * 3.3, lat = (i % 2 ? 1 : -1) * 3.6, p = this.track.point(s, lat);
      const k = {
        id: i, ...e, stat: combine(e.kart, e.driver, e.parts), human: e.human ?? -1, assist: e.assist ?? 'off', in: blank(),
        x: p.x, y: p.y, z: p.z, a: p.a, v: 0, vy: 0, kx: 0, kz: 0, loc: { i: this.track.I(Math.round(s / this.track.ds)), s: this.track.wrap(s), lat, a: p.a }, path: this.track, form: 'kart', foldT: 0, alt: 0, valt: 0, ms: this.track.wrap(s), prog: s, st: 0,
        air: false, airT: 0, trick: 0, hop: 0, drift: 0, driftT: 0, tier: 0, lean: 0,
        boost: 0, boostMul: 1, trail: false, help: 1, spin: 0, safe: 0, crest: 0, bubble: 0, slow: 0, comet: 0, draft: 0, pad: 0,
        sure: 0, lock: 0, held0: 0, arc: null, iced: 0, tow: 0, wob: 0, wobD: 1, hangT: 0, puffs: 0, slideT: 9, deep: 1, lid: 0, bees: 0, beeT: 0, beeC: 0, mud: 0, slick: 0, tug: 0, vacT: 0, ga: p.a, gear: (e.gear ?? []).map((g) => ({ id: g.id, lv: g.lv, c: START })),
        coins: 0, item: null, uses: 0, roll: 0, rank: i + 1, lap: 0, lapStart: 0, lapTimes: [], done: false, finish: 0, revT: 0, wrong: 0, off: false, wall: 0, stuck: 0,
        ai: { off: (this.rnd() - 0.5) * 5, wob: this.rnd() * 9, skill: cls.ai * (1.012 - 0.0065 * this.rnd() * i), use: 0, take: null, ask: {}, ...{ per: e.driver.ai ?? {} } },
      };
      if (mode === 'trial') { k.item = 'soda3'; k.uses = 3; }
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
        if (inp?.soft ? inp.drift : inp?.gas > 0.3) k.revT += dt; else k.revT = 0;
      }
      if (this.clock >= 0) {
        this.state = 'race'; this.emit('go');
        for (const k of this.karts) { // press gas just before GO for a rocket start; holding it far too long stalls
          const t = k.human >= 0 && k.assist !== 'little' ? k.revT : 0.1 + this.rnd() * 0.9;
          if (t > 0.03 && t < 0.85) { this.boost(k, 1.1, 1.32); this.emit('launch', k); } else if (t > 2.2 && !inputs[k.human]?.soft && k.assist === 'off') { k.slow = 1.4; this.emit('stall', k); }
        }
      }
      return;
    }
    this.time += dt; this.turnPage(dt);
    for (const h of this.track.hazards) this.track.steer(h, this.time, dt);
    for (const d of this.track.doors) d.lat = this.track.hazardLat(d, this.time); for (const r of this.track.rings) if (r.off > 0) r.off -= dt;
    for (const j of this.track.jets) for (const v of j.vents) { const on = this.track.jetOn(j, v, this.time); if (on && !v.was) this.emit('jet', null, { s: j.s, lat: v.lat }); v.was = on; }
    for (const q of this.track.trains) { const n = this.track.trainAt(q, this.time).nose, near = n > -52 && n < 0; if (near && !q.was) this.emit('train', null, { s: q.s }); q.was = near; }
    for (const k of this.karts) { this.drive(k, k.human >= 0 && !k.done ? inputs[k.human] ?? blank() : null, dt); if (!Number.isFinite(k.x + k.y + k.z + k.a + k.v + k.prog + k.kx + k.kz + k.ga + k.vy)) this.mend(k); else { k.okP = k.prog; k.okS = k.ms; } }
    this.bump(); this.pickups(dt); this.stepShots(dt); if (this.hooks.length || this.slicks.length) stepGadgets(this, dt); stepTricks(this, dt); this.track.stunts?.step(this, dt); this.live?.step(dt); this.rankKarts(); this.ko?.step(dt, inputs); this.extra?.step(dt, inputs);
    if (this.state === 'race' && this.isOver()) { this.state = 'over'; this.closeOut(); this.emit('over'); }
  }
  /** The page turns for everybody the moment the leader starts a new lap, or on a journey from one place to another, a third and two thirds of the way there. Anyone already on a road that closes may finish it. */
  turnPage(dt) {
    const T = this.track, n = T.chapters.length; if (n < 2) return; T.swellAmp += clamp((T.chapters[T.chapter].swell ?? 0) - T.swellAmp, -0.4 * dt, 0.4 * dt);
    const lap = Math.max(1, ...this.karts.map((k) => k.lap)), page = T.def.sprint ? clamp(Math.floor((Math.max(...this.karts.map((k) => k.prog)) / this.goal) * n), this.page, n - 1) : this.laps <= n ? Math.min(lap, n) - 1 : (lap - 1) % n; if (page === this.page) return;
    const was = T.chapter; this.page = page; T.chapter = this.order3[page];
    for (const k of this.karts) { if (k.path === T) { const o = T.near[k.loc.i].find(({ b }) => T.here(b, was) && !T.here(b)); k.pass = o && T.delta(o.b.from, k.loc.s) < o.b.z0 * o.b.ds + 6 && k.ai.take === o.b ? o.b : null; } if (k.ai.take && !T.here(k.ai.take) && k.path !== k.ai.take && k.pass !== k.ai.take) k.ai.take = null; }
    this.emit('chapter', null, { page, chapter: T.chapter });
  }
  /** Crossing the edge of a page folds a kart into a boat or a paper plane, and back. */
  fold(k, form, h) {
    const was = k.form; k.form = form; k.foldT = FOLD; k.drift = 0; k.driftT = 0; k.tier = 0; k.trick = 0;
    if (form === 'shot') { k.air = false; k.boost = 0; k.shotV = Math.max(k.v, this.cls.speed); } if (form === 'plane') { k.alt = Math.max(0, k.y - h); k.valt = was === 'shot' ? 3 : 7; k.air = false; this.boost(k, 0.7, 1.25); } else if (was === 'plane') { k.air = true; k.airT = 0; k.vy = clamp(k.valt, -5, 3); }
    this.emit('fold', k, { form, was });
  }
  isOver() {
    if (this.extra) return false; if (this.ko) return this.ko.over && this.time > this.finishers[0].finish + 1.6;
    const hum = this.karts.filter((k) => k.human >= 0), all = this.karts.every((k) => k.done);
    if (all) return true;
    if (hum.length && hum.every((k) => k.done)) return this.time > Math.max(...hum.map((k) => k.finish)) + 3;
    return this.finishers.length >= 1 && this.time > this.finishers[0].finish + (this.patience ?? 75 * Math.max(1, this.laps / 2)); // nobody waits forever
  }
  /** Give everyone still driving a believable time in their current order. */
  closeOut() {
    if (this.ko) return this.finishers.forEach((k, i) => (k.rank = i + 1));
    let t = this.time;
    for (const k of [...this.karts].filter((q) => !q.done).sort((a, b) => a.rank - b.rank)) {
      t = Math.max(t + 0.4, this.time + (this.goal - k.prog) / (this.cls.speed * 0.95)); k.done = true; k.finish = t; k.est = true; this.finishers.push(k);
    }
    this.finishers.forEach((k, i) => (k.rank = i + 1));
  }

  boost(k, dur, mul = 1.35) { dur *= 1 + 1.1 * (k.stat.accel - 1); /* good pickup makes the most of every boost */ k.boost = Math.max(k.boost, dur); k.boostMul = k.boost > dur ? Math.max(k.boostMul, mul) : mul; k.wind = 0; if (k.spin <= 0) k.v = Math.max(k.v, Math.min(k.v + 5, this.cls.speed * k.stat.speed * 1.12)); }
  hit(k, by, why = 'hit', at = null) {
    if (this.extra?.boss && by && by !== k) return false; // on the same side
    if (k.held || k.fall > 0 || k.safe > 0 || k.comet > 0 || k.done || k.form === 'shot') return false;
    if (k.lid > 0 && by && by !== k && why !== 'comet') { rebound(this, k, by, why); return false; }
    if (k.bubble > 0) { k.bubble = 0; k.safe = 0.6; this.emit('pop', k); return false; }
    if (!by && k.assist === 'little') { if (this.time < k.mercy) return false; k.mercy = this.time + 45; } // the course knocks the smallest drivers over now and then, never again and again
    const W = k.stat.w, aloft = k.air || k.form === 'plane';
    k.spin = k.assist === 'little' ? 0.7 : why === 'stone' || why === 'bee' ? 0.75 : 1.0; k.trail = false; k.spin *= clamp(1 - 0.6 * (k.stat.weight / W.shove - 1), 0.55, 1.5) * W.dizzy; k.safe = 2.6; k.drift = 0; k.driftT = 0; k.tier = 0; k.boost = 0; k.coins = Math.max(0, k.coins - 2);
    if (by && by !== k && !by.done) { by.coins = Math.min(10, by.coins + 2); if (why !== 'banana' && !by.spin) this.boost(by, 0.7, 1.27); } // landing a hit pays: two coins and a nudge forward
    if (aloft) { // nothing under the wheels to stop it: it rocks about, keeps nearly all its speed and starts coming down. Taking the speed away up here used to leave a kart hanging
      k.wob = Math.max(0.55, k.spin); k.wobD = this.rnd() < 0.5 ? -1 : 1; k.spin = 0; k.v *= k.assist === 'little' ? 0.94 : 0.86; if (k.form === 'plane') k.valt = Math.min(k.valt, -5); else k.vy = Math.min(k.vy, 1.5);
      this.extra?.struck?.(k, by, why); this.emit('spin', k, { by, why, air: true }); return true;
    }
    k.v *= 0.3; if (this.live && !['banana', 'hit', 'bee'].includes(why)) { const f = at ?? (by && by !== k ? by : { x: k.x - Math.sin(k.a), z: k.z - Math.cos(k.a) }); k.v /= 0.3; if (this.live.crash(k, k.x - f.x, k.z - f.z, { stone: 1, snow: 0.9, missile: 1.15, hen: 1.25, boom: 1.1, bang: 1.35, potato: 1.35, sheep: 0.9, comet: 1.15, log: 0.9 }[why] ?? 0.85)) k.spin = k.fall; k.v *= 0.3; }
    this.extra?.struck?.(k, by, why); this.emit('spin', k, { by, why }); return true;
  }

  drive(k, raw, dt) {
    if (k.sky) return; // knocked out, and up in the air under three balloons: knockout.js moves it
    const T = this.track, inp = k.in, base = this.cls.speed * k.stat.speed;
    const mind = this.mind ?? think; if (raw) Object.assign(inp, raw); else mind(this, k, inp, dt);
    if (k.comet > 0) { mind(this, k, inp, dt); inp.gas = 1; }
    else if (raw && k.assist !== 'off') this.assist(k, inp, dt);
    for (const f of ['wob', 'wind', 'foldT', 'warp', 'spin', 'safe', 'slow', 'boost', 'pad', 'wall', 'bubble', 'comet', 'hop', 'crest', 'lid', 'mud', 'slick', 'tug', 'vacT', 'merge']) if (k[f] > 0) k[f] = Math.max(0, k[f] - dt);
    if (k.roll > 0) { k.roll -= dt; if (k.roll <= 0) this.giveItem(k); }
    if (k.held?.save) return this.lower(k, dt); this.hang(k, dt); if (k.held?.save) return;
    if (k.held?.hole) { this.carry(k, dt); const m = this.track.lapS(k.path, k.path.locate(k.x, k.z, k.loc.i, k.loc).s); k.prog += this.track.delta(k.ms, m); k.ms = m; this.laps1(k); return; } if (k.arc) return this.arcing(k, inp, dt);
    const live = this.live; if (live && (k.held || k.fall > 0)) { live.move(k, dt); k.path.locate(k.x, k.z, k.loc.i, k.loc); const m = T.lapS(k.path, k.loc.s); k.prog += T.delta(k.ms, m); k.ms = m; this.laps1(k); return; }
    k.iced = T.stunts && !k.air && k.form === 'kart' ? T.stunts.icy(k) : 0; const gr = (live ? live.grip(k) : 1) * (k.iced > 0 && k.assist !== 'little' && !(k.comet > 0) ? 1 - (k.assist === 'smart' ? 0.3 : 0.52) * k.iced : 1);

    { const f = T.form(k.path, k.loc.s); if (f !== k.form) this.fold(k, f, T.surface(k.path, k.loc.s, k.loc.lat, this.time)); } if (k.form === 'shot') return this.fired(k, inp, dt); const fly = k.form === 'plane', boat = k.form === 'boat';
    /* speed */
    const boosting = k.boost > 0 || k.comet > 0;
    const slope = k.path === T && T.walls && k.form === 'kart' && !k.also ? T.steep(k.loc.s, k.loc.lat) : 0, high = slope > 0.18 && !k.air && Math.cos(k.a - k.loc.a) > 0.3; this.wallRide(k, high && k.v > this.cls.speed * 0.5 ? slope : 0, dt);
    k.off = !k.air && !(k.merge > 0) && k.form === 'kart' && Math.abs(k.loc.lat) > k.path.HW(k.loc.s) + 0.6 && !k.alsoOn && !high && !(k.path === T && T.breaks.length && T.deck(k.loc.s)); k.rough = k.path.rough && !k.alsoOn && !k.air;
    let max = base * (1 + 0.006 * k.coins);
    if (k.human < 0 || k.done) max *= k.ai.skill * k.ai.band; else if (k.assist === 'little') max *= k.help;
    if (k.slow > 0) max *= this.time < 1.5 ? 0.15 : 0.6;
    if (k.comet > 0) max *= 1.38; else if (k.boost > 0) max *= k.boostMul; else if (k.off) max *= (k.out ? 0.7 : 0.58) + 0.022 * k.stat.grip; else if (boat || fly) max *= boat ? 1 : 1.04 - 0.014 * k.valt; /* climbing costs speed, diving gives it back */ else if (k.path.belt && !k.alsoOn && !k.air) max *= k.assist === 'little' ? 0.85 : live ? live.belt(k.path) : k.path.belt; else if (k.rough) max *= 0.96 + 0.004 * k.stat.grip;
    k.goo = !k.air && k.path === T && T.goo.some((g) => { const d = T.delta(g.s, k.loc.s); return d > 0 && d < g.len; }); if (k.goo) max *= 0.5 + 0.022 * k.stat.grip; // syrup
    if (!k.air) max *= 1 + (k.drift ? 0.46 * (k.stat.turn - 1) : GRIP * k.stat.grip * Math.min(1, Math.abs(k.st) * 1.4)); // good tyres hold speed while steering, a nimble kart holds it while sliding
    if (k.done) max *= this.track.def.sprint ? clamp((this.goal + 78 - k.id * 5 - k.prog) / 45, 0, 0.7) : 0.7; /* a sprint ends in a run-out, where everybody rolls to a stop */ if (k.tug > 0) max *= 0.62; if (k.mud > 0) max *= k.assist === 'little' ? 0.7 : 0.45; /* slow time */ if (this.bombs.length && this.bombs.some((q) => q.on === k && q.fly <= 0)) max *= 1.05; /* nothing makes you hurry like a hot potato */ if (k.slick > 0) max *= 0.8;
    if (high) max *= 1 + 0.24 * Math.min(1, slope / 0.6); // the long way round the wall is also the fast way
    if (gr < 1 && !k.iced) max *= 1 - (1 - gr) * 0.12; if (k.iced > 0) max *= 1 + 0.09 * k.iced; /* nothing slows you down on bare ice, or holds you on it */
    const acc = 21 * k.stat.accel * (0.5 + 0.5 * gr) * (boosting ? 3.4 : 1);
    if (k.spin > 0 && !k.air && !fly) k.v *= Math.exp(-1.2 * dt);
    else if (k.air) { const m = max * (boosting ? 1 : 0.35 + 0.65 * inp.gas); if ((inp.gas > 0.05 || boosting) && k.v < m) k.v = Math.min(m, k.v + acc * 0.6 * (1.15 - 0.85 * Math.max(0, k.v / m)) * dt); else k.v -= (k.v * 0.05 + 10 * inp.brake * (k.v > 12)) * dt; } // a kart in the air can still get going again
    else {
      if (inp.gas > 0.05 || boosting) { const m = max * (boosting ? 1 : 0.35 + 0.65 * inp.gas); if (k.v < m) k.v = Math.min(m, k.v + acc * (1.15 - 0.85 * Math.max(0, k.v / m)) * dt); }
      else k.v -= Math.sign(k.v) * Math.min(Math.abs(k.v), 7 * dt);
      if (k.v > max) k.v -= (k.v - max) * (k.off || k.goo || k.tug > 0 || k.mud > 0 ? 3.6 : 1.5 / k.stat.w.keep) * dt;
      if (inp.brake > 0.1 && !boosting) { if (k.v > 0.5) k.v -= 34 * inp.brake * dt; else k.v = Math.max(-8, k.v - 10 * inp.brake * dt); }
      const i = k.loc.i, W = k.path, grade = (W.y[W.I(i + 2)] - W.y[W.I(i - 2)]) / (4 * W.ds); if (!fly) k.v -= 7 * grade * Math.cos(k.a - k.loc.a) * dt; if (boat) k.v -= 13 * (T.swell(W, k.loc.s + 1.5, k.loc.lat, this.time) - T.swell(W, k.loc.s - 1.5, k.loc.lat, this.time)) / 3 * dt; /* waves carry you down their fronts */
    }

    if (fly && k.v < this.cls.speed * 0.55) k.v = Math.min(this.cls.speed * 0.55, Math.max(0, k.v) + 34 * dt); // a glider that stops flying forward is not gliding any more
    /* steering + drift */
    const sp = Math.abs(k.v) / this.cls.speed, want = k.spin > 0 ? 0 : k.wob > 0 ? clamp(inp.steer * 0.6 + k.wobD * 0.35 * Math.sin(k.wob * 13), -1, 1) : clamp(inp.steer, -1, 1); const quick = k.stat.w.steer * (k.drift ? 0.78 : 1); k.st += clamp(want - k.st, -quick * dt, quick * dt); const st = k.st; // the wheels take a moment to turn, which gives the kart some weight: a light one darts, a heavy one leans into it
    if (inp.driftP && !k.spin && !fly) {
      if (k.air) { if (!k.trick && k.airT > 0.02) { k.trick = 1; this.emit('trick', k); } }
      else if (!k.drift && k.hop <= 0) { k.hop = 0.24; this.emit('hop', k); }
    }
    // Phones and tilting (`soft`): a thumb wanders, so the slide waits until the steering has settled on a side, and early on it can still be steered out of.
    // On a controller the side is settled the moment the button goes down, from where the stick is, and holds until the button is let go: leaning the other way
    // opens the line up but never turns the slide round. A light touch the wrong way in front of a clear bend counts as meaning the bend.
    if (!inp.drift) { k.lock = 0; k.held0 = 0; k.sure = 0; } else { k.held0 += dt; if (k.drift) k.sure = 0; else k.sure = k.sure * st < 0 ? 0 : k.sure + st * dt; }
    if (inp.soft) {
      if (k.drift && k.slideT < 0.6 && st * k.drift < -0.35) { k.drift = 0; k.driftT = 0; k.tier = 0; k.sure = 0; }
      k.lock = k.drift || (Math.abs(st) > 0.35 && Math.abs(k.sure) > 0.11 && k.hop <= 0.06 ? Math.sign(st) : 0);
    } else if (inp.drift && !k.lock && !k.air && !fly && !k.spin && Math.abs(want) > (k.held0 < 0.02 ? 0.15 : 0.3)) { const b = k.path.sample(k.path.k, k.path.wrap ? k.path.wrap(k.loc.s + 12) : k.loc.s + 12); k.lock = Math.abs(want) < 0.5 && Math.abs(b) > 0.01 && b * want < 0 ? Math.sign(b) : Math.sign(want); }
    if (k.lock && !k.drift && !k.air && !fly && !k.slick && k.held0 > 0.1 && k.slideT > 0.3 && st * k.lock > (k.held0 < 0.25 ? -2 : -0.35) && k.v > this.cls.speed * 0.42 && !k.spin && !k.off) { k.drift = k.lock; k.driftT = 0; k.slideT = 0; k.slide = inp.soft ? 0.5 : 0.95; k.tier = 0; k.flow = 0; this.emit('drift', k); }
    if (k.drift) {
      { // a good line: sliding the way the road goes, pointing along it, on the inside half. The better it is held, the faster the boost builds
        const P = k.path, bend = P.sample(P.k, k.loc.s + 6) * k.drift, on = clamp((bend - 0.002) / 0.008, 0, 1), along = clamp(1.5 - Math.abs(wrapAngle(k.a - k.loc.a)) / 0.3, 0, 1), inside = clamp(0.55 + (k.loc.lat * k.drift) / P.HW(k.loc.s), 0, 1); k.flow = (k.flow ?? 0) + (on * along * (0.35 + 0.65 * inside) - (k.flow ?? 0)) * Math.min(1, 5 * dt); }
      if (!k.air) k.driftT += dt * (0.5 + 0.5 * (k.deep ?? 1)) * (1 + 2 * (k.stat.turn - 1)) * (0.56 + 0.34 * Math.max(0, st * k.drift) + 0.62 * k.flow);
      const t = TIERS.filter((q) => k.driftT >= q.t).length; if (t > k.tier) { k.tier = t; this.emit('tier', k, { tier: t }); }
      if (!inp.drift || k.v < this.cls.speed * 0.3 || k.off && k.boost <= 0) {
        if (k.tier && !k.off) { const perfect = k.driftT - TIERS[k.tier - 1].t < 0.24; this.boost(k, TIERS[k.tier - 1].boost * (perfect ? 1.35 : 1), perfect ? 1.36 : 1.3); this.emit('mini', k, { tier: k.tier, perfect }); /* let go just as the sparks change colour for a bigger kick */ }
        k.drift = 0; k.tier = 0; k.driftT = 0;
      }
    }
    let turn = 0; k.slideT += dt; const ease = clamp(k.slideT / (inp.soft ? 0.55 : 0.26), 0, 1), deep = !k.drift ? 1 : inp.soft ? clamp(0.15 + ease, 0, 1) : 0.35 + 0.65 * ease * ease * (3 - 2 * ease); /* the back end snaps out at once, the line follows a quarter of a second later */ k.deep = deep;
    if (k.drift) turn = inp.soft ? k.drift * 0.86 + st * 0.94 : k.drift * SLIDE.hold + st * (st * k.drift < 0 ? SLIDE.ease : SLIDE.play);
    if (!k.drift) { turn = st * lerp(2.3, 1.3, clamp(sp, 0, 1)) * clamp(sp * 5, 0, 1); if (!k.air && !boosting && sp > 0.8 && Math.abs(st) > 0.75) k.v -= 2.4 * dt; } else if (deep < 1) turn = lerp((st * k.drift < 0 && !inp.soft ? 0 : st) * lerp(2.3, 1.3, clamp(sp, 0, 1)), turn, deep); // full lock scrubs a little speed: long bends are for drifting
    if (fly) turn = st * 1.75; else if (boat && !k.drift) turn *= 1.12;
    turn *= k.stat.turn * Math.sqrt(this.cls.speed / 30) * (k.air ? (this.grav < 20 ? 0.8 : 0.5) : 1) * (0.35 + 0.65 * gr);
    if (k.slick > 0) turn = turn * 0.55 + k.swing * Math.sin((k.slick + 0.4) * 5.2) * 0.9; // on oil the wheel does little and the back end swings about
    k.a = wrapAngle(k.a - turn * dt * (k.v < 0 ? -1 : 1)); if (high) { const hug = Math.min(1, slope / 0.4); k.a = wrapAngle(k.a - 0.95 * hug * k.v * T.sample(T.k, k.loc.s) * dt + wrapAngle(k.loc.a - k.a) * Math.min(1, 2.2 * hug * (1 - Math.abs(st)) * dt)); const pull = 9 * slope * Math.sign(T.sample(T.wl, k.loc.s)) * dt; k.kx += Math.cos(k.loc.a) * pull; k.kz -= Math.sin(k.loc.a) * pull; } else if (k.leave > 0 && k.path === T && !k.air) { k.leave -= dt; const e = Math.abs(k.loc.lat) - T.HW(k.loc.s) + 3; k.a = wrapAngle(k.a - 0.8 * (1 - 0.5 * Math.abs(st)) * k.v * T.sample(T.k, k.loc.s) * dt); if (e > 0) { const q = Math.sign(k.loc.lat) * Math.min(1, e / 2) * 26 * dt; k.kx += Math.cos(k.loc.a) * q; k.kz -= Math.sin(k.loc.a) * q; } } // the wall carries a kart round and gently lets it slide back down, and off the end of it back onto the road
    if (k.slick > 0) k.slid = 0.5; if (k.slid > 0) { k.slid -= dt; k.ga += wrapAngle(k.a - k.ga) * Math.min(1, (k.slick > 0 ? 1.5 : 7) * dt); } else if (boat || fly) k.ga += wrapAngle(k.a - k.ga) * Math.min(1, (boat ? 5.5 : 7) * dt); /* water and air let you slide a little */ else k.ga = k.a; // no grip: the kart keeps going the way it was, whatever way it points
    k.lean += ((k.drift ? k.drift * 0.5 * deep + st * 0.16 : st * (fly ? 0.3 : 0.1) * Math.min(1, sp)) - k.lean) * Math.min(1, (k.drift && k.slideT < 0.3 ? 15 : 9) * dt);

    /* move, then snap to the course */
    const px = k.x, pz = k.z;
    k.slide = (k.slide ?? 0) * Math.exp(-3.5 * dt); const out = k.drift && !k.air ? k.drift * k.slide * 3.2 * k.stat.w.wide + k.drift * (1 - gr) * 5 + k.drift * (k.stat.w.wide - 1) * 2.2 * deep : k.air || gr === 1 ? 0 : st * sp * (1 - gr) * 13; // the back end steps out as a slide begins
    k.x += (Math.sin(k.ga) * k.v + Math.cos(k.a) * out + k.kx) * dt; k.z += (Math.cos(k.ga) * k.v - Math.sin(k.a) * out + k.kz) * dt;
    const f = Math.exp(-4.5 * dt); k.kx *= f; k.kz *= f;
    if (fly) { const g = T.gust(this.time) * (k.assist === 'little' ? 0.4 : 1); k.x -= Math.cos(k.loc.a) * g * dt; k.z += Math.sin(k.loc.a) * g * dt; }
    k.path.locate(k.x, k.z, k.loc.i, k.loc); this.roads(k);
    const R2 = k.path, L = R2.LIM(k.loc.s) - 0.9, wild = live ? live.roam(k, dt, px, pz) : false; if (k.held) return;
    if (!wild && Math.abs(k.loc.lat) > L && !k.also && !(R2 !== T && k.assist !== 'little' && (R2.def.edge === 'open' || (R2.def.ledge && k.loc.i > R2.z0 + 7 && k.loc.i < R2.z1 - 4)))) {
      const side = Math.sign(k.loc.lat), p = R2.point(k.loc.s, side * L), da = wrapAngle(k.a - k.loc.a), into = Math.max(0, -Math.sin(da) * side * Math.sign(k.v || 1));
      k.x = p.x; k.z = p.z; k.loc.lat = side * L;
      if (into > 0.05) { // a glance scrapes off a little speed and turns the kart along the barrier; only driving straight into it really hurts
        const head = clamp((into - 0.6) / 0.3, 0, 1), soft = (k.assist === 'off' ? 1 : 0.4) * (fly ? 0.15 : boat ? 0.6 : 1), fresh = k.wall <= 0;
        if (fresh && Math.abs(k.v) > 6 && !fly) this.emit('wall', k, { f: into, head: head > 0.35 }); if (!fly && !boat && into > 0.8 && fresh && Math.abs(k.v) > this.cls.speed * 0.72 && live?.crash(k, -Math.cos(k.loc.a) * -side, Math.sin(k.loc.a) * -side, 0.8)) { k.spin = k.fall; this.emit('spin', k, { why: 'wall' }); } k.wall = 0.4;
        if (fresh) k.v *= 1 - (0.03 + 0.14 * into + 0.42 * head) * soft; k.v -= k.v * into * (0.9 + 5 * head) * soft * dt;
        if (Math.abs(da) < 1.7) k.a = wrapAngle(k.a - da * Math.min(1, (10 - 4 * head) * dt)); if (k.slid > 0) k.ga = k.a; // slide along the barrier instead of sticking to it
        const q = (2.2 + 3.4 * head) * into * side; k.kx += Math.cos(k.loc.a) * q; k.kz -= Math.sin(k.loc.a) * q; if (into > 0.35) { k.drift = 0; k.driftT = 0; k.tier = 0; }
      }
    }
    const ms = T.lapS(k.path, k.loc.s); k.prog += T.delta(k.ms, ms); k.ms = ms;

    /* up and down */
    const h = wild ? live.floor(k) : T.surface(R2, k.loc.s, k.loc.lat, this.time);
    if (fly) { // hold DRIFT to climb, let go to glide down; a breath of wind always keeps you off the ground
      const up = inp.drift && !k.spin && !(k.wob > 0), top = clamp((10.5 - k.alt) / 2.5, 0, 1), low = clamp((k.alt - 1.5) / 2.5, 0, 1), want = up ? 8.5 * top : -4.2 * low + 3 * clamp(1.5 - k.alt, 0, 1);
      k.valt += (want - k.valt) * Math.min(1, 5 * dt); k.alt = Math.max(0.2, k.alt + k.valt * dt); k.dy = 0; k.y = h + k.alt; k.vy = k.valt; k.swap = false;
    } else if (!k.air) {
      const next = k.y + k.vy * dt;
      const crest = !wild && k.v > this.cls.speed * 0.7 && !k.drift && !k.spin ? R2.crest(k.loc.s) : 0;
      if (crest > 0.02 && k.v * k.v * crest > this.grav * 1.12 && k.crest <= 0) { k.crest = 0.9; k.air = true; k.airT = 0; k.trick = 0; k.vy = Math.max(3.4, k.v * ((R2.sample(R2.y, k.loc.s + 1) - R2.sample(R2.y, k.loc.s - 1)) / 2) + 3); k.y = h + 0.02; this.emit('jump', k, { crest: true }); }
      else if (next - h > 0.35 && (k.v > 8 || k.y - h > 1.2)) { k.air = true; k.airT = 0; k.trick = 0; k.vy = k.v > 8 ? clamp(k.vy, 3, 11) : 0; k.y += k.vy * dt; this.emit('jump', k); }
      else { k.vy = lerp(k.vy, (h - k.y) / dt, 0.5); k.vy = clamp(k.vy, -14, 14); if (k.swap && Math.abs(k.y - h) > 0.3) k.dy = k.y - h; k.dy = (k.dy ?? 0) * 0.86; k.y = h + k.dy; } k.swap = false;
    } else {
      k.airT += dt; k.vy -= this.grav * (k.vy < 0 ? k.stat.w.fall : 1) * dt; k.y += k.vy * dt;
      if (k.y <= h) {
        k.y = h; k.vy = 0; k.air = false; this.emit('land', k, { t: k.airT }); if (k.airT > 0.5 && k.stat.w.stamp) this.stamp(k);
        if (k.trick || (k.assist === 'little' && k.airT > 0.3)) { this.boost(k, k.pogo || 0.9, 1.3); this.emit('trickBoost', k); } k.trick = 0; k.pogo = 0;
      }
    }

    /* things on the road */
    if (!k.air && !fly) for (const p of T.pads) if (k.pad <= 0 && p.path === k.path && Math.abs(R2.delta(p.s, k.loc.s)) < 3.2 && Math.abs(k.loc.lat - p.lat) < 2.6) { k.pad = 0.8; this.boost(k, 1.0, 1.38); this.emit('pad', k); }
    for (const z of T.hazards) if (k.path === T && !wild && T.here(z) && Math.abs(T.delta(z.s, k.loc.s)) < z.r + 0.7 && Math.abs(k.loc.lat - z.lat) < z.r + 0.75 && k.y - h < (z.up ?? 0) + 2.5) { if (z.kind === 'shopper') { if (!(k.shop > this.time) && !(k.safe > 0)) { k.shop = this.time + 2; z.spill = this.time; k.v *= k.assist === 'little' ? 0.85 : 0.62; k.coins = Math.min(10, k.coins + 3); this.emit('spill', k, { x: k.x, y: k.y, z: k.z }); } } else if (this.hit(k, null, z.kind)) z.got = this.time; /* and it is rather pleased with itself */ }

    this.features(k, h); if (T.stunts && !k.done) { T.stunts.kart(this, k, h, dt); if (k.held || k.arc) return; } if (k.gear.length) gear(this, k, inp, dt);

    /* slipstream */
    if (k.v > this.cls.speed * 0.6 && !k.drift && !k.done) {
      const lead = this.karts.some((o) => { if (o === k) return false; const g = o.prog - k.prog; return g > 2.5 && g < 14 && o.path === k.path && Math.abs(o.loc.lat - k.loc.lat) < 2; });
      k.draft = lead ? k.draft + dt : Math.max(0, k.draft - 2 * dt);
      if (k.draft > 1.2) { k.draft = 0; if (!(k.boost > 0)) { const v = k.v; this.boost(k, 0.85, 1.18); k.v = Math.min(k.v, v + 2); /* a push from the wind, not a kick */ k.wind = k.boost; } this.emit('slip', k); }
    } else k.draft = 0;

    if (inp.itemP && !k.done) { // hold the button to trail a banana as a shield, let go to drop it
      if (k.human >= 0 && k.assist !== 'little' && inp.item && k.item?.startsWith('banana') && !k.spin) k.trail = true; else this.useItem(k, inp.back, inp.fwd);
    } else if (k.trail && (!inp.item || !k.item || k.spin > 0)) { k.trail = false; if (k.item && !k.spin) this.useItem(k, inp.back, inp.fwd); }

    /* wrong way and laps */
    k.wrong = Math.cos(k.a - k.loc.a) < -0.3 && k.v > 3 ? k.wrong + dt : 0;
    this.laps1(k);
  }
  /** A sum gone wrong must never spread from one kart to the whole race: back on the road where it last made sense. */
  /** Safety net: a kart that is off the ground and getting nowhere for a couple of seconds is taken down to the road in a bubble, whatever put it there. Bouncing on one spot counts as well. */
  hang(k, dt) {
    if (k.done || k.arc || k.out2 || k.held || k.fall > 0 || k.form === 'shot') { k.hangT = 0; return; }
    if (k.air || k.form === 'plane') k.footT = 0; else if ((k.footT = (k.footT ?? 0) + dt) > 0.35) { k.hangT = 0; return; }
    const o = (k.hangO ??= { x: k.x, y: k.y, z: k.z }); if (!(k.hangT > 0) || Math.hypot(k.x - o.x, k.z - o.z) > 7) { o.x = k.x; o.y = k.y; o.z = k.z; k.hangT = 1e-6; }
    k.hangT += dt; if (k.hangT < HANG || (this.extra?.endless && k.hangT < HANG * 1.6)) return;
    const T = k.path, D = T === this.track ? T.deck(k.loc.s) : null; let s = k.loc.s, lat = clamp(k.loc.lat, 1.5 - T.HW(s), T.HW(s) - 1.5); if (D && D.t >= 0) { while (s < D.s1 && D.lane(s - 3, s + 16, lat) === null) s += 3; lat = D.lane(s - 3, s + 16, lat, 2.4) ?? 0; }
    k.hangT = 0; k.held = { save: true, hole: true, t: 0, x: k.x, y: k.y, z: k.z, a: k.a, s: T.wrap(s), lat, side: Math.sign(k.loc.lat) || 1 }; Object.assign(k, { spin: 0, wob: 0, drift: 0, driftT: 0, tier: 0, boost: 0, trail: false, safe: 3, vy: 0 }); this.emit('bubbled', k, { save: true });
  }
  lower(k, dt) {
    const h = k.held, T = k.path, p = T.point(h.s, h.lat), end = 0.9; h.t += dt; const u = clamp(h.t / end, 0, 1), e = u * u * (3 - 2 * u), y = T.form(T, h.s) === 'plane' ? p.y + 4 : p.y; k.x = lerp(h.x, p.x, e); k.z = lerp(h.z, p.z, e); k.y = lerp(h.y, y, e); k.a = h.a + wrapAngle(p.a - h.a) * e; k.v = 0; k.roll3 = 0;
    T.locate(k.x, k.z, k.loc.i, k.loc); if (u < 1) return; Object.assign(k, { held: null, tilt: null, air: false, airT: 0, vy: 0, dy: 0, kx: 0, kz: 0, ga: p.a, alt: y - p.y, valt: 0, out: false, v: this.cls.speed * 0.6, safe: 1.6 }); k.loc.i = T.I(Math.round(h.s / T.ds)); T.locate(k.x, k.z, k.loc.i, k.loc); const m = this.track.lapS(T, k.loc.s); k.prog += this.track.delta(k.ms, m); k.ms = m; this.emit('back', k, { hole: true, save: true });
  }
  /** Down, a moment out of sight, then up again on the road that is left. Called while a kart has fallen off something. */
  carry(k, dt) {
    const h = k.held, T = h.path ?? this.track, p = T.point(h.s, h.lat), end = h.far ? 3.4 : h.cold ? 2.2 : 2.1, dn = 0.75; h.t += dt; if (h.t < dn) { const u = h.t, v = h.v * 0.35; k.x = h.x + Math.sin(h.a) * v * u; k.z = h.z + Math.cos(h.a) * v * u; k.y = h.y - 2 * u - 13 * u * u; k.roll3 = u * 2.2; h.bx = k.x; h.by = k.y; h.bz = k.z; }
    else { if (h.t - dt < dn) this.emit('bubbled', k); const u = clamp((h.t - dn) / (end - dn), 0, 1), e = u * u * (3 - 2 * u); k.x = h.bx + (p.x - h.bx) * e; k.z = h.bz + (p.z - h.bz) * e; k.y = h.by + (p.y - h.by) * e + Math.sin(u * Math.PI) * 4.5; k.a = h.a + Math.atan2(Math.sin(p.a - h.a), Math.cos(p.a - h.a)) * u; k.roll3 = 1.65 * (1 - e); }
    k.v = 0; if (h.t >= end) { Object.assign(k, { held: null, also: false, form: T.form?.(T, h.s) === 'boat' ? 'boat' : 'kart', roll3: 0, tilt: null, out: false, air: false, vy: 0, dy: 0, x: p.x, y: p.y, z: p.z, a: p.a, ga: p.a, v: this.cls.speed * (h.cold ? 0.55 : 0.6), safe: 1.6, coins: Math.max(0, k.coins - 1) }); k.path = T; k.loc.i = T.I(Math.round(h.s / T.ds)); T.locate(k.x, k.z, k.loc.i, k.loc); this.emit('back', k, { hole: true }); }
  }
  /** Off an edge, or through the ice: down, then back up on the road at `s` in a bubble. `cold` = into water. */
  plunge(k, path, s, lat, cold = false, far = false) { if (k.held || k.fall > 0) return; k.held = { hole: true, path, cold, far, t: 0, x: k.x, y: k.y, z: k.z, a: k.a, s: path.wrap(s), lat, side: Math.sign(k.loc.lat) || 1, v: k.v }; Object.assign(k, { spin: 0, wob: 0, arc: null, air: false, drift: 0, driftT: 0, tier: 0, boost: 0, wallT: 0, safe: 9, trail: false }); this.emit('fell', k, { cold }); }
  /** Thrown from here to a place on any road: always lands, whatever happens on the way. dur = seconds in the air, h = how much higher than a straight line. */
  fling(k, to, dur, h, then = null) {
    const T = this.track, m1 = T.lapS(to.path, to.s); Object.assign(k, { air: true, airT: 0, trick: 0, vy: 0, dy: 0, drift: 0, driftT: 0, tier: 0, kx: 0, kz: 0, spin: 0, also: false }); const p = to.path.point(to.s, to.lat), d = Math.max(0.35, dur), v = Math.min(Math.abs(k.v), (1.3 * Math.hypot(p.x - k.x, p.z - k.z)) / d) * d; /* leaves the way it was going, arrives the way the road goes */ k.arc = { t: 0, d, h, x: k.x, y: k.y, z: k.z, a: k.a, tx: Math.sin(k.a) * v, tz: Math.cos(k.a) * v, v, path: to.path, s: to.s, lat: to.lat, m0: k.ms, dm: T.delta(k.ms, m1), then };
  }
  arcing(k, inp, dt) {
    const A = k.arc, T = this.track, P = A.path, w = P.HW(A.s) - 1.2; A.t += dt; const u = Math.min(1, A.t / A.d); k.st += clamp(clamp(inp.steer, -1, 1) - k.st, -9 * dt, 9 * dt); A.lat = clamp(A.lat + k.st * 5 * dt, -w, w); if (inp.driftP && !k.trick && k.airT > 0.05) { k.trick = 1; this.emit('trick', k); }
    const p = P.point(A.s, A.lat, (k._sp ??= {})), y = lerp(A.y, p.y, u) + 4 * A.h * u * (1 - u); k.vy = (y - k.y) / dt; const u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2; k.x = h0 * A.x + h1 * A.tx + h2 * p.x + h3 * Math.sin(p.a) * A.v; k.z = h0 * A.z + h1 * A.tz + h2 * p.z + h3 * Math.cos(p.a) * A.v; k.y = y; k.a = k.ga = wrapAngle(A.a + wrapAngle(p.a - A.a) * u * u * (3 - 2 * u)); k.air = true; k.airT += dt; k.lean += (k.st * 0.25 - k.lean) * Math.min(1, 6 * dt); k.off = k.rough = k.goo = k.iced = false; k.wrong = 0; k.hangT = 0; k.draft = 0;
    if (u > 0.5 && k.path !== P) { k.path = P; k.loc.i = P.I(Math.round(A.s / P.ds)); } P === k.path && P.locate(k.x, k.z, k.loc.i, k.loc);
    const m = T.wrap(A.m0 + A.dm * u); k.prog += T.delta(k.ms, m); k.ms = m; if (u >= 1) { const then = A.then; k.arc = null; k.y = p.y; k.vy = 0; k.air = false; k.loc.i = P.I(Math.round(A.s / P.ds)); P.locate(k.x, k.z, k.loc.i, k.loc); k.v = Math.max(k.v, this.cls.speed * 0.7); if (then) return then(); this.emit('land', k, { t: k.airT }); if (k.airT > 0.5 && k.stat.w.stamp) this.stamp(k); if (k.trick || k.assist === 'little') { this.boost(k, 0.8, 1.3); this.emit('trickBoost', k); } k.trick = 0; } this.laps1(k);
  }
  /** Off the end, or over the side, of a road in the air: nothing carries the kart from here on but its own speed and its weight. The road below takes over as the one it is on. */
  leave(k, end = false) {
    const T = this.track, b = k.path, up = b.length ? (b.height(k.loc.s, 0) - b.height(Math.max(0, k.loc.s - 2), 0)) / 2 : 0, m = k.ms; T.locate(k.x, k.z, T.I(Math.round(T.wrap(m) / T.ds)), k.loc); k.path = T; k.loc.i = T.I(Math.round(k.loc.s / T.ds)); const n = k.loc.s; k.prog += T.delta(m, n); k.ms = n;
    Object.assign(k, { air: true, airT: 0, trick: 0, vy: clamp(up * k.v, -9, 4), dy: 0, swap: false, also: false, alsoOn: false, merge: 1.6 }); this.emit('down', k, { end }); this.laps1(k);
  }
  /** Something heavy has come down: the ground shakes, and anybody close by is pushed aside. */
  stamp(k) { this.emit('stamp', k); for (const o of this.karts) { if (o === k || o.air || o.held || o.fall > 0 || o.form !== 'kart' || o.assist === 'little') continue; const dx = o.x - k.x, dz = o.z - k.z, d = Math.hypot(dx, dz); if (d > 6 || Math.abs(o.y - k.y) > 2.5) continue; const q = (6 * (1 - d / 6) + 1.5) / o.stat.weight, l = d || 1; o.kx += (dx / l) * q; o.kz += (dz / l) * q; } }
  mend(k) { const T = this.track, s = k.okS ?? 0, p = T.point(s, 0); Object.assign(k, { x: p.x, y: p.y, z: p.z, a: p.a, ga: p.a, v: this.cls.speed * 0.6, vy: 0, dy: 0, kx: 0, kz: 0, st: 0, wob: 0, held: null, arc: null, lean: 0, slide: 0, shotV: 0, drift: 0, driftT: 0, tier: 0, air: false, path: T, form: 'kart', ms: s, prog: k.okP ?? s, loc: { i: T.I(Math.round(s / T.ds)), s, lat: 0, a: p.a } }); this.emit('mend', k); }
  /** Shot out of something: everybody flies the same line at the same speed, faster and faster to the top, and can only lean a little. */
  fired(k, inp, dt) {
    const T = k.path, s = k.loc.s, g = (T.height(s + 1, 0) - T.height(s - 1, 0)) / 2, top = this.cls.speed * 1.75; if (!(k.shotV > 0)) k.shotV = Math.max(k.v || 0, this.cls.speed); k.shotV += (top - k.shotV) * Math.min(1, 2.6 * dt); k.st += clamp(clamp(inp.steer, -1, 1) - k.st, -6 * dt, 6 * dt); const n = T.wrap(s + (k.shotV * dt) / Math.hypot(1, g)), lat = clamp(k.loc.lat * Math.exp(-0.5 * dt) + k.st * 5 * dt, -T.hw * 0.6, T.hw * 0.6), p = T.point(n, lat, (k._sp ??= {}));
    k.x = p.x; k.z = p.z; k.y = p.y + 0.35; k.a = k.ga = p.a; k.v = k.shotV / Math.hypot(1, g * 0.5); k.vy = 0; k.dy = 0; k.kx = k.kz = 0; k.drift = 0; k.air = false; k.lean += (k.st * 0.25 - k.lean) * Math.min(1, 6 * dt); k.off = k.rough = k.goo = false; k.wrong = 0;
    T.locate(k.x, k.z, T.I(Math.round(n / T.ds)), k.loc); const m = this.track.lapS(T, k.loc.s); k.prog += this.track.delta(k.ms, m); k.ms = m; this.laps1(k);
  }
  /** Up on a banked wall: stay there a moment and it pays when you come down. */
  wallRide(k, slope, dt) {
    if (slope > 0.3) { const was = k.wallT ?? 0; k.wallT = was + dt; if (was < 0.35 && k.wallT >= 0.35) this.emit('wallride', k); }
    else if (k.wallT > 0) { if (k.wallT > 0.7 && !k.spin && slope < 0.2) { this.boost(k, Math.min(1.5, 0.6 + 0.35 * k.wallT), 1.34); this.emit('wallboost', k); k.wallT = 0; k.leave = 1; } else if (slope < 0.2) k.wallT = 0; }
  }
  laps1(k) {
    const T = this.track, lap = T.def.sprint ? (k.prog < 0 ? 0 : k.prog < this.goal ? 1 : 2) : Math.floor(k.prog / T.length) + 1; if (this.extra?.endless) return;
    if (lap > k.lap && !k.done) {
      if (k.lap > 0) { k.lapTimes.push(this.time - k.lapStart); }
      k.lap = lap; k.lapStart = this.time;
      if (lap > this.laps && !this.ko) { k.done = true; k.lap = this.laps; k.finish = this.time; k.item = null; this.finishers.push(k); this.emit('finish', k, { rank: this.finishers.length }); }
      else if (lap > 1) this.emit('lap', k, { lap });
    }
  }

  /** What makes the newer courses different: jelly, lava jets, trains, portals, and the gold rings over every jump. */
  features(k, h) {
    const T = this.track, s = k.loc.s, lat = k.loc.lat, up = k.y - h;
    for (const r of T.rings) if (r.path === k.path && (k.ring !== r || this.time > k.ringT) && Math.abs(r.path.delta(r.s, s)) < 1.6 && T.here(r) && (r.fly ? k.form === 'plane' && Math.hypot(lat - r.lat, k.y + 0.8 - r.y) < (k.assist === 'little' ? 4 : 3.3) : Math.abs(lat - r.lat) < 2.7 && k.air && Math.abs(k.y + 0.6 - r.y) < 2.5)) { k.ring = r; k.ringT = this.time + 5; if (k.coins < 10) k.coins++; this.boost(k, 0.8, 1.32); this.emit('ring', k); r.off = 0.6; }
    if (k.path !== T) return;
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
    if (little) for (const b of T.branches) { if (b.shut || !T.here(b) || b.loft || b.def.gamble) continue; if (b.def.safe) { const g = T.delta(k.ms, b.from); if (k.path === T && g < 45 && g > 0) ai.take = b; continue; } // pushing the stick towards a side road just before it is how a small child picks the way
      const g = T.delta(k.ms, b.from); if (k.path === T && g < 26 && g > -b.z0 * b.ds * 0.45 && Math.abs(inp.steer) > 0.3) ai.take = Math.sign(inp.steer) === b.side ? b : ai.take === b ? null : ai.take;
    }
    const g = k._auto ?? (k._auto = blank()); (this.mind ?? think)(this, k, g, dt, true);
    const edge = (from, span) => { // how soon the kart would leave the road on its present heading, 0..1
      const P = k.path, ahead = k.loc.lat - Math.sin(wrapAngle(k.a - k.loc.a)) * Math.max(0, k.v) * 0.7 - P.sample(P.k, k.loc.s + 10) * 45;
      const w = P === T && T.bowl(k.loc.s, Math.sign(ahead)) ? P.LIM(k.loc.s) : P.HW(k.loc.s); return clamp((Math.abs(ahead) - w * from) / (w * span), 0, 1);
    };
    if (little) {
      const w = Math.abs(inp.steer) > 0.2 && !g.tight ? Math.max(edge(0.3, 0.45), clamp((Math.abs(k.loc.lat) - k.path.hw * 0.6) / 2, 0, 1)) : 1;
      inp.steer = lerp(inp.steer * 0.6 + g.steer * 0.4, g.steer, w); inp.gas = g.wait ? 0.2 : g.gas; inp.brake = g.slow ? g.brake : 0; inp.drift = k.form === 'plane' && g.drift;
    } else { // goes by itself, so a small child only has to steer. Leans in when the kart is heading off the road, and turns it round when it faces the wrong way
      const lost = clamp((k.wrong - 0.4) * 2, 0, 1), off = Math.abs(wrapAngle(k.a - k.loc.a)), w = Math.max(k.also ? 0 : Math.max(edge(0.68, 0.45) * 0.9, clamp((off - 0.5) * 1.8, 0, 0.92)), g.tight ? 0.8 : 0, lost); inp.steer = lerp(inp.steer, g.steer, w);
      k.squeeze = inp.brake > 0.1 ? (k.squeeze ?? 0) + dt : 0; if (!this.extra && (k.v < this.cls.speed * 0.3 || k.squeeze > 1.5)) inp.brake = 0; // the brake slows you down, but never stops or reverses, and a small hand that just hangs on to it is ignored
      inp.gas = Math.max(inp.gas, inp.brake > 0.1 ? 0 : g.wait ? 0.2 : 1);
    }
  }

  bump() {
    const ks = this.karts;
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      const a = ks[i], b = ks[j], dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz;
      if (d2 > 4 * R * R || Math.abs(a.y - b.y) > 2 || d2 < 1e-6 || a.held || b.held || a.arc || b.arc || a.out2 || b.out2) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, wa = a.stat.weight, wb = b.stat.weight, pa = wb / (wa + wb), pb = 1 - pa, o = 2 * R - d;
      a.x -= nx * o * pa; a.z -= nz * o * pa; b.x += nx * o * pb; b.z += nz * o * pb;
      const rel = (Math.sin(a.a) * a.v - Math.sin(b.a) * b.v) * nx + (Math.cos(a.a) * a.v - Math.cos(b.a) * b.v) * nz, q = clamp(rel, 0, 12) * 0.55 + 1.5;
      a.kx -= nx * q * pa; a.kz -= nz * q * pa; b.kx += nx * q * pb; b.kz += nz * q * pb;
      if (this.bombs.length) pass(this, a, b); if (rel > 2.5) this.emit('bump', a, { o: b }); if (rel > 9 && this.live?.px) { const w = wa < wb ? a : b; if (!w.air && !w.fall && !w.held && w.assist !== 'little') { w.air = true; w.airT = 0; w.trick = 0; w.vy = 4.5; w.y += 0.05; } }
      if (a.comet > 0) this.hit(b, a, 'comet'); else if (b.comet > 0) this.hit(a, b, 'comet');
    }
  }

  pickups(dt) {
    const T = this.track;
    for (const b of T.boxes) if (b.off > 0) b.off -= dt; else for (const k of this.karts) {
      if (k.out2) continue; const dx = k.x - b.x, dz = k.z - b.z; if (dx * dx + dz * dz > 5.5 || Math.abs(k.y - b.y) > 3) continue;
      b.off = 2.2; this.emit('box', k, { x: b.x, y: b.y, z: b.z }); if (!k.item && k.roll <= 0 && !k.done) k.roll = k.human >= 0 ? 1.1 : 0.6; break;
    }
    for (const c of T.coins) if (c.off > 0) c.off -= dt; else for (const k of this.karts) {
      const dx = k.x - c.x, dz = k.z - c.z; if (dx * dx + dz * dz > (k.assist === 'little' ? 9 : 3.6) || Math.abs(k.y - c.y) > 3) continue;
      c.off = 9; if (k.coins < 10) k.coins++; this.emit('coin', k); break;
    }
  }
  giveItem(k) {
    k.roll = 0; if (this.extra?.pick) { k.item = this.extra.pick(k); k.uses = ITEMS[k.item].uses ?? 1; k.ai.use = 0.4 + this.rnd() * 1.6; this.emit('item', k, { item: k.item }); return; } const n = this.karts.length, f = n > 1 ? (k.rank - 1) / (n - 1) : 0.5; // 0 = leading, 1 = last
    const w = ITEM_IDS.map((id) => { const a = ITEMS[id].w; return f < 0.5 ? lerp(a[0], a[1], f * 2) : lerp(a[1], a[2], f * 2 - 1); });
    let r = this.rnd() * w.reduce((a, b) => a + b, 0), i = 0; while ((r -= w[i]) > 0) i++;
    k.item = ITEM_IDS[i]; k.uses = ITEMS[k.item].uses ?? 1; k.ai.use = (0.8 + this.rnd() * 3) * (k.ai.per.hold ?? 1); this.emit('item', k, { item: k.item });
  }
  /** Which road is this kart on? Where two overlap it belongs to whichever it is nearer the middle of. */
  roads(k) {
    const T = this.track, o = T.beside(k.path, k.loc.i, k.x, k.z, (k._o ??= {}), k.pass, k.assist === 'little' || k.human < 0 ? k.ai.take ?? true : null); k.also = k.alsoOn = false; if (!o) { if (k.pass && k.path !== T) k.pass = null; return; }
    const end = o === T && (k.loc.s < 1 || k.loc.s > k.path.length - 1); if (!end && Math.abs(k._o.lat) > o.limit - 1.1) return; // past either end of a side road there is only the lap
    const cur = Math.abs(k.loc.lat) / k.path.hw, oth = Math.abs(k._o.lat) / o.hw; k.also = true; k.alsoOn = Math.abs(k._o.lat) < o.hw + 0.6;
    if (end || oth < cur - 0.08) { const l = k.loc; k.path = o; k.swap = true; k.loc = k._o; k._o = l; k.alsoOn = Math.abs(l.lat) < T.hw; if (o !== T && !k.onSide) { k.onSide = true; this.emit('side', k, { kind: o.kind }); } }
    if (k.path === T && k.onSide && k.loc.i && Math.abs(T.delta(k.ms, k.loc.s)) < 60) k.onSide = false;
  }
  /** The spot `d` metres further along, following the kart's chosen road: [road, position on it]. */
  ahead(k, d) {
    const T = this.track, P = k.path, s = k.loc.s, b = k.ai.take;
    if (P === T) { if (b && !b.loft) { const g = T.delta(b.from, s + d); if (g > 0 && T.delta(b.from, s) < b.z0 * b.ds + 4) return [b, Math.min(g, b.length)]; } return [T, s + d]; }
    if (k.loc.i < b_mouth(P) && b !== P) return [T, T.lapS(P, s) + d];
    return s + d > P.length ? [T, P.to + s + d - P.length] : [P, s + d];
  }
  drop(k, fwd) { // a banana: laid behind, or lobbed 24 m up the road
    const T0 = this.track;
    const [P, s] = fwd ? this.ahead(k, 26) : [k.path, k.loc.s - 3.4], lat = clamp(k.loc.lat, 1 - P.hw, P.hw - 1), p = P.point(P.wrap(s), lat); if (T0.form(P, P.wrap(s)) === 'plane') return this.emit('lost', k); /* over a gap it just falls */
    this.drops.push({ id: this.uid++, by: k, path: P, s: P.wrap(s), lat, x: p.x, y: p.y, z: p.z, life: 60, arm: 0.5, fly: fwd ? 0.55 : 0, sx: k.x, sy: k.y + 1.4, sz: k.z }); if (this.drops.length > 24) this.drops.shift();
  }
  useItem(k, back, fwd) {
    const it = k.item; if (!it || k.spin > 0 || k.comet > 0) return; const own = TRICKS.includes(it); if (own && !ready(this, k, it)) { this.emit('nobody', k, { item: it }); return; }
    if (--k.uses <= 0) k.item = null; this.emit('use', k, { item: it }); if (own) return trick(this, k, it, back);
    const shot = (o) => this.shots.push({ id: this.uid++, by: k, life: 6, path: k.path, s: k.loc.s, ms: k.ms, prog: k.prog, lat: k.loc.lat, vl: 0, x: k.x, y: k.y, z: k.z, ...o }), aim = -Math.sin(wrapAngle(k.a - k.loc.a)), foe = this.extra?.mark, rest = foe ? [foe] : this.karts.filter((o) => o !== k && !o.done);
    switch (it) {
      case 'soda': this.boost(k, 1.5, 1.45); break;
      case 'soda3': this.boost(k, 0.95, 1.4); break; // three smaller cans
      case 'banana': case 'banana3': this.drop(k, fwd); break;
      case 'sling': { const a = k.a + (back ? Math.PI : 0) + (this.rnd() - 0.5) * 0.06, v = back ? 30 : Math.max(k.v, 10) + 30; shot({ kind: 'stone', v: back ? -v : v, wx: Math.sin(a) * v, wz: Math.cos(a) * v, i: k.loc.i, life: 3.4, r2: 3.4 }); break; } // it flies dead straight and bounces off the barriers until it hits something or runs out of puff
      case 'snow': shot({ kind: 'snow', v: back ? -18 : Math.max(k.v, 10) + 24, vl: back ? 0 : aim * (k.v + 24) }); break;
      case 'missile': case 'missile3': shot({ kind: 'missile', v: this.cls.speed * 1.85, tgt: foe ?? rest.filter((o) => o.rank < k.rank).sort((a, b) => b.rank - a.rank)[0], life: 9 }); break;
      case 'hen': shot({ kind: 'hen', v: this.cls.speed * 2.3, tgt: rest.sort((a, b) => a.rank - b.rank)[0], life: 22 }); break;
      case 'bubble': k.bubble = 10; this.boost(k, 0.5, 1.25); break;
      case 'boom': this.live?.boom(k.x, k.y + 0.5, k.z, 14, 16); this.boost(k, 0.7, 1.28); if (foe) { if (Math.hypot(foe.x - k.x, foe.z - k.z) < 17) this.extra.hurt(2, k); break; } for (const o of rest) if (Math.hypot(o.x - k.x, o.z - k.z) < 13 && Math.abs(o.y - k.y) < 5) this.hit(o, k, 'boom'); for (const q of this.shots) if (q.by !== k && Math.hypot(q.x - k.x, q.z - k.z) < 16) q.life = 0; for (const g of this.drops) if (Math.hypot(g.x - k.x, g.z - k.z) < 13) g.life = 0; break;
      case 'comet': k.comet = 3.4; k.safe = 3.9; k.spin = 0; break;
      case 'roar': for (const o of rest) if (o.rank < k.rank) { if (o.bubble > 0) { o.bubble = 0; this.emit('pop', o); } else if (!o.comet) { o.slow = o.assist === 'little' ? 0.8 : 2.0; o.drift = 0; o.driftT = 0; this.emit('roared', o); } } break;
    }
  }
  /** Slide something along the road, taking the same fork as its target and rejoining the lap at the end. */
  roll(q, d) {
    const T = this.track, tb = q.tgt && q.tgt.path !== T ? q.tgt.path : null;
    if (q.path === T) { const was = q.s; q.s += d; if (tb) { const g = T.delta(tb.from, q.s); if (g >= 0 && T.delta(tb.from, was) < 0) { q.path = tb; q.s = g; q.lat = 0; } } q.s = q.path.wrap(q.s); }
    else { q.s += d; if (q.s > q.path.length) { const b = q.path; q.path = T; q.s = T.wrap(b.to + q.s - b.length); q.lat += b.sideOut * (T.hw - b.hw - 0.4); } else if (q.s < 0) { const b = q.path; q.path = T; q.s = T.wrap(b.from + q.s); q.lat += b.side * (T.hw - b.hw - 0.4); } }
    const ms = T.lapS(q.path, q.s); q.prog += T.delta(q.ms, ms); q.ms = ms;
  }
  /** A slingshot ball: straight on until a barrier, off it at the angle it came, and on again. */
  ricochet(q, dt) {
    const P = q.path, T = this.track, L = P.limit - 0.5, o = (q.o ??= {}); q.x += q.wx * dt; q.z += q.wz * dt; P.locate(q.x, q.z, q.i, o); q.i = o.i;
    if (Math.abs(o.lat) > L) { const e = Math.sign(o.lat), nx = -Math.cos(o.a) * e, nz = Math.sin(o.a) * e, d = q.wx * nx + q.wz * nz; if (d > 0) { q.wx -= 1.92 * d * nx; q.wz -= 1.92 * d * nz; q.bounce = (q.bounce ?? 0) + 1; this.emit('boing', null, { x: q.x, y: q.y, z: q.z, n: q.bounce }); } const over = Math.abs(o.lat) - L; q.x -= nx * over; q.z -= nz * over; o.lat = e * L; if (q.bounce > 9) { q.life = 0; return false; } }
    if (!P.closed && (o.s < 0.6 || o.s > P.length - 0.6)) { q.life = 0; return false; } q.s = o.s; q.lat = o.lat; q.a = Math.atan2(q.wx, q.wz); q.v = Math.hypot(q.wx, q.wz); const m = T.lapS(P, q.s); q.prog += T.delta(q.ms, m); q.ms = m; return true;
  }
  stepShots(dt) {
    if (this.fly) this.fly(this, dt); else for (const q of this.shots) {
      q.life -= dt; q.age = (q.age ?? 0) + dt; const t = q.kind === 'hen' ? q.tgt : null; if (q.dive && t.done) { q.life = 0; continue; }
      if (t && !t.done && (q.dive || (q.age > 0.4 && t.prog - q.prog < 34 && Math.hypot(t.x - q.x, t.z - q.z) < 60))) { // close enough: she stops following the road and dives straight at the leader
        q.dive = true; const dx = t.x - q.x, dz = t.z - q.z, d = Math.hypot(dx, dz) || 1, m = Math.min(d, q.v * dt); q.x += (dx / d) * m; q.z += (dz / d) * m; q.y += (t.y - q.y) * Math.min(1, 6 * dt); q.up = (q.up ?? 0) * Math.exp(-4 * dt); q.a = Math.atan2(dx, dz); q.prog = t.prog - d;
        if (d < 2.4 && t.lid > 0 && !(t.safe > 0)) { reflect(this, q, t); continue; }
        if (d < 2.4) { this.hit(t, q.by, 'hen'); for (const o of this.karts) if (o !== t && o !== q.by && Math.hypot(o.x - t.x, o.z - t.z) < 7) this.hit(o, q.by, 'hen'); q.life = 0; this.emit('burst', t, { kind: 'hen' }); } continue;
      }
      const lazy = this.domes.length && slowed(this, q, q.by) ? 0.35 : 1; if (q.wx !== undefined) { if (!this.ricochet(q, dt * lazy)) continue; } else { const o = q.kind === 'missile' ? q.tgt : null, g = o ? o.prog - q.prog : 99; /* it waits under somebody who is in the air instead of shooting past */ this.roll(q, (o && !o.done && g > -4 && g < 5 && o.y - q.y > 1.6 ? Math.min(q.v, Math.max(8, o.v + g)) : q.v) * dt * lazy); } const P = q.path;
      if (q.wx !== undefined) { /* already moved */ } else if (!q.tgt && q.kind !== 'missile') { q.lat += q.vl * dt; if (q.lane !== undefined) q.lat = clamp(q.lane + Math.sin(q.age * 2.6 + q.id * 1.7) * 0.8, 1 - P.hw, P.hw - 1); const L = P.limit - 1; if (Math.abs(q.lat) > L) { q.lat = clamp(q.lat, -L, L); q.vl *= -0.8; q.bounce = (q.bounce ?? 0) + 1; if (q.bounce > 4) q.life = 0; } }
      else if (q.tgt && !q.tgt.done) { const g = q.tgt.prog - q.prog; q.lat += clamp((g < 30 && q.tgt.path === P ? q.tgt.loc.lat : P.sample(P.line, q.s)) - q.lat, -(g < 14 ? 24 : 12) * dt, (g < 14 ? 24 : 12) * dt); if (g * Math.sign(q.v) < -8) q.life = 0; }
      else { q.lat += clamp(P.sample(P.line, q.s) - q.lat, -8 * dt, 8 * dt); q.life = Math.min(q.life, 3); }
      const p = P.point(q.s, q.lat); if (q.wx === undefined) { q.x = p.x; q.z = p.z; q.a = p.a; } q.y = p.y;
      const high = q.kind === 'hen' && (!q.tgt || q.tgt.prog - q.prog > 26); q.up = (q.up ?? 0) + ((high ? 4.5 : 0) - (q.up ?? 0)) * Math.min(1, 5 * dt); // the hen flies over everyone until she reaches the leader
      if (!high && !this.extra?.boss) for (const k of this.karts) {
        if (q.miss === k || (k === q.by && q.age < (q.kind === 'missile' ? 0.8 : 3)) || (q.kind === 'hen' && k !== q.tgt)) continue; const dx = k.x - q.x, dz = k.z - q.z;
        if (dx * dx + dz * dz < (q.r2 ?? 5.6) && Math.abs(k.y - q.y) < 2.4) {
          if (k.lid > 0 && !(k.safe > 0) && !(k.comet > 0)) { reflect(this, q, k); break; }
          if (k.trail && Math.sin(k.a) * dx + Math.cos(k.a) * dz > 0) { k.trail = false; if (--k.uses <= 0) k.item = null; k.safe = Math.max(k.safe, 0.5); q.life = 0; this.emit('block', k); break; } // came from behind, hit the banana
          if (k.hop > 0 && k.human >= 0 && q.kind !== 'hen') { if (q.life > 0.25) { q.life = 0.25; this.boost(k, 0.6, 1.28); this.emit('dodge', k); } q.miss = k; continue; } /* a well-timed hop jumps clean over it */ this.hit(k, q.by, q.kind); if (q.kind === 'hen') for (const o of this.karts) if (o !== k && o !== q.by && Math.hypot(o.x - k.x, o.z - k.z) < 7) this.hit(o, q.by, 'hen'); q.life = 0; this.emit('burst', k, { kind: q.kind }); break; }
      }
      if (q.life > 0 && q.kind !== 'hen') for (const g of this.drops) if (g.fly <= 0 && Math.hypot(g.x - q.x, g.z - q.z) < 2 && Math.abs(g.y - q.y) < 2) { g.life = 0; q.life = 0; break; }
    }
    this.shots = this.shots.filter((q) => q.life > 0);
    for (const g of this.drops) { g.life -= dt; g.arm -= dt; if (g.fly > 0) { g.fly -= dt; continue; } for (const k of this.karts) if (!(k === g.by && g.arm > 0) && !k.air && !(k.hop > 0 && k.human >= 0) && Math.hypot(g.x - k.x, g.z - k.z) < 1.6 && Math.abs(g.y - k.y) < 2) { this.hit(k, g.by, 'banana'); g.life = 0; break; } }
    this.drops = this.drops.filter((g) => g.life > 0);
  }
  rankKarts() {
    if (this.extra && this.state === 'over') return;
    const o = [...this.karts].sort((a, b) => a.ko || b.ko ? (a.ko || 0) - (b.ko || 0) : (a.done && b.done ? a.finish - b.finish : a.done ? -1 : b.done ? 1 : b.prog - a.prog));
    o.forEach((k, i) => (k.rank = i + 1)); this.order = o;
    const hum = this.karts.filter((k) => k.human >= 0 && !k.done), ref = hum.length ? Math.max(...hum.map((k) => k.prog)) : null;
    for (const k of this.karts) k.ai.band = ref === null ? 1 : 1 + clamp((ref - k.prog) / this.cls.ease, -this.cls.band[0], this.cls.band[1]); // rivals ease off when far ahead, push when behind
    const field = o.filter((k) => k.assist !== 'little' && !k.done), pace = field[Math.min(2, field.length - 1)];
    for (const k of this.karts) if (k.assist === 'little') k.help = !pace ? 1 : clamp(1.05 + (pace.prog - k.prog) / 110, 0.93, 1.24); // the autopilot aims for a place near the front, never a runaway win
  }
}
