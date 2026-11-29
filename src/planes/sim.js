import * as THREE from 'three';
import { wrap, CLASSES } from './course.js';

const V = THREE.Vector3;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

/* ------------------------------------------------------------------ tuning (all gameplay numbers live here) */
export const TUNE = {
  speed: 40,              // cruise speed at 100cc, m/s (144 km/h)
  bank: 0.78, bankSharp: 1.2,       // max bank angle (rad): normal / sharp turn
  turn: 0.92, turnSharp: 1.3,       // yaw rate per radian of bank (1/s)
  bankRate: 5.5, pitchRate: 4,      // how quickly the plane follows the stick
  pitchMax: 0.5,          // max climb / dive angle (rad)
  diveGain: 0.22,         // speed gained in a full dive (and lost in a full climb), fraction
  sharpDrag: 0.94,        // speed factor while holding a sharp turn
  assist: 0.55,           // steering help: pulls the heading toward the canyon when the stick is centred (1/s) - race only
  wallSoft: 5,            // metres from a wall where the cushion starts pushing back
  planeR: 1.6,            // collision radius of a plane
  charge: [1.0, 2.0, 3.2], chargeBoost: [[1.25, 0.8], [1.35, 1.4], [1.5, 2.0]], // sharp-turn charge tiers (s) -> [speed x, seconds]
  ringBoost: [1.45, 1.2], balloonBoost: [1.55, 2.0], draftBoost: [1.2, 1.5], startBoost: [1.5, 1.5], thermalBoost: [1.15, 0.8],
  stun: 1.3, stunSpeed: 0.5,
  shield: 6, balloonRespawn: 5,
  thermalLift: 10, moverStun: 0.9,
  countdown: 3.2,
  // dogfight
  gunRange: 120, gunCone: Math.cos((9 * Math.PI) / 180), gunCore: Math.cos((4 * Math.PI) / 180), gunDps: 34, gunDpsEdge: 12, gunHeat: 3.2, gunCool: 1.6,
  respawn: 3, invuln: 2.5, repair: 35, hitStunDogfight: 0.55,
  // barrel roll: dodge projectiles for `roll` seconds, sidestep, short cooldown
  roll: 0.6, rollCd: 2.6, rollSide: 11, rollGunFactor: 0.35,
  // daredevil meter (0..1): earned by skimming walls / floor / ceiling, threading tunnels and near misses; full = big boost + recharge
  dare: { wall: 0.16, floor: 0.13, ceil: 0.13, underBridge: 0.3, tunnel: 0.22, nearMiss: 0.07, scrapeKeep: 0.6, boost: [1.6, 2.5] },
  lockRange: 150,          // incoming-rocket warning distance (m)
};

/**
 * Selectable weapons (one per pilot, chosen in the lobby, recharges). Every number here was tuned with
 * scripts/balance-planes.mjs (hundreds of AI-vs-AI races) so that no weapon wins consistently - see README for the table.
 *   cd      recharge seconds        dmg   dogfight damage
 *   stun    race-mode stun seconds  (shields block every weapon once)
 */
export const WEAPONS = {
  rocket: { name: 'Homing Rocket', icon: '🎯', desc: 'Locks on to the nearest plane in front and chases it.', cd: 7.5, stun: 1.3, dmg: 40, speed: 80, range: 240 },
  flak: { name: 'Flak Cannon', icon: '💥', desc: 'Short-range shell that bursts near a target and catches everyone close by.', cd: 6, stun: 0.9, dmg: 34, speed: 95, range: 48, blast: 8 },
  mine: { name: 'Storm Mine', icon: '🌩', desc: 'Drops a cloud mine behind you. Lasts 18 s.', cd: 6, stun: 1.6, dmg: 44, life: 18, r: 5.5 },
  emp: { name: 'EMP Pulse', icon: '⚡', desc: 'Jams every plane within 25 m: sluggish controls, lower speed, boosts cancelled.', cd: 12, jam: 1.5, dmg: 22, r: 25 },
  grapple: { name: 'Grapple Hook', icon: '🪝', desc: 'Hooks the plane ahead: you are towed toward them, they are slowed.', cd: 13, dur: 1.8, pull: 1.2, slow: 0.75, dmg: 33, range: 85 },
  smoke: { name: 'Smoke Bomb', icon: '💨', desc: 'Trails a thick smoke cloud: anyone behind is blinded and slowed; guns cannot lock through it.', cd: 7, puffs: 8, life: 7, r: 6.5, blind: 1.6, slowF: 0.8, slowT: 1.0, dmg: 18 },
};
export const WEAPON_IDS = Object.keys(WEAPONS);
export const BALLOONS = ['boost', 'shield', 'charge'];  // balloons now take effect instantly (no second button): boost / shield / instant recharge (+repair in dogfight)
export const BALLOON_ICON = { boost: '🚀', shield: '🛡', charge: '🔋', repair: '🔧' };
export const blankInput = () => ({ turn: 0, pitch: 0, sharp: false, fire: false, roll: 0 });

/** One aeroplane. Position/heading are world-space; (d, lat, h) are its track coordinates, refreshed every step. */
export class Plane {
  constructor(id, { name = 'P' + (id + 1), color = 0xd92b2b, human = false, local = true, skill = 1, owner = null, weapon = 'rocket' } = {}) {
    Object.assign(this, { id, name, color, human, local, skill, owner });
    this.weapon = WEAPONS[weapon] ? weapon : 'rocket'; this.wcd = 2;
    this.puppet = !local;
    this.pos = new V(); this.prev = new V(); this.yaw = 0; this.pitch = 0; this.bank = 0; this.speed = 0;
    this.prevYaw = 0; this.prevPitch = 0; this.prevBank = 0;
    this.d = 0; this.lat = 0; this.h = 10; this.hint = -1; this.lap = 0; this.progress = 0; this.halfW = 20; this.ceil = 30; this.trackYaw = 0;
    this.input = blankInput();
    this.boosts = []; this.charge = 0; this.tier = 0; this.sharpT = 0;
    this.stun = 0; this.stall = 0; this.shield = 0; this.draftT = 0; this.wallT = 0; this.spin = 0; this.jam = 0; this.blind = 0; this.towed = 0; this.slowT = 0;
    this.finished = false; this.finishTime = 0; this.rank = 1; this.hold = true; this.trigSince = null;
    // dogfight
    this.route = null; this.rhint = -1; this.rt = 0; this.dare = 0; this.rollT = 0; this.rollDir = 0; this.rollCd = 0; this.threat = Infinity; this.threatKind = null;
    this.hp = 100; this.maxHp = 100; this.dead = false; this.respawnT = 0; this.inv = 0; this.kills = 0; this.deaths = 0; this.heat = 0; this.overheat = 0; this.firing = false; this.gunTarget = null; this.lastBy = -1; this.underFire = 0;
  }
  get boosting() { return this.boosts.length > 0; }
  get boostMult() { let m = 1; for (const b of this.boosts) m = Math.max(m, b[0]); return m; }
  addBoost([mult, dur], src) { if (this.puppet) return; const b = this.boosts.find((x) => x[2] === src); if (b) { b[0] = Math.max(b[0], mult); b[1] = Math.max(b[1], dur); } else this.boosts.push([mult, dur, src]); }
  forward(out = new V()) { const cp = Math.cos(this.pitch); return out.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp); }
  /** +1 when flying the lap direction, -1 when flying it backwards (dogfight). */
  get dir() { return Math.cos(this.yaw - this.trackYaw) >= 0 ? 1 : -1; }
}

/**
 * The whole race: planes, laps, weapons, obstacles, AI - and the dogfight mode. Pure logic (no rendering, no DOM) so it
 * runs headless in tests and identically on every device. `events` is drained by the view / audio / network layers each frame.
 */
export class Race {
  constructor(course, entries, { seed = 1, hold = false, cls = 100 } = {}) {
    this.course = course; this.time = 0; this.raceTime = 0; this.mode = course.mode;
    this.cls = CLASSES[cls] ? cls : 100; this.speedK = CLASSES[this.cls].speed;
    this.state = hold ? 'GRID' : 'COUNT'; this.count = TUNE.countdown;
    this.events = []; this.rockets = []; this.mines = []; this.shells = []; this.smoke = []; this.links = []; this.nextId = 1;
    this.gunDamage = new Map(); // dogfight: damage dealt to planes another device owns; the network layer forwards and clears it
    let s = seed >>> 0; this.rand = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    this.planes = entries.map((e, i) => new Plane(e.id ?? i, e));
    this.byId = new Map(this.planes.map((p) => [p.id, p]));
    this.balloons = course.balloons.map((b) => ({ ...b, t: 0 }));
    this.ai = new Map();
    const dog = this.mode === 'dogfight', hp = course.def.hp ?? 100;
    this.planes.forEach((p, slot) => {
      p.hp = p.maxHp = hp;
      if (dog) { // spread around the ring, alternating directions so the first pass is head-on
        const d = (slot / this.planes.length) * course.length, lat = (slot % 2 ? 1 : -1) * 8;
        this.place(p, d, lat, 16); if (slot % 2) { p.yaw = p.prevYaw = p.yaw + Math.PI; }
      } else {
        const row = Math.floor(slot / 2), d = 46 - row * 11, lat = (slot % 2 ? 5 : -5); // 2-wide grid, pole furthest ahead
        this.place(p, d, lat, 9);
      }
      p.progress = p.d;
      if (!p.human && p.local) this._aiState(p);
    });
    this.done = false; this.results = null; this.endTimer = null; this.referee = true;
    this.timeLeft = course.def.timeLimit ?? 0;
    this.rank();
  }

  emit(type, p, data) { this.events.push({ type, id: p?.id ?? -1, ...data }); }
  _aiState(p) { const a = { lane: p.lat, laneT: 0, hT: 12, startAt: TUNE.countdown - 0.05 - this.rand() * 0.5, useT: 1 + this.rand() * 3, skill: p.skill, fork: new Map(), tgt: null }; this.ai.set(p.id, a); return a; }
  _locate(p) {
    const before = p.d;
    if (p.route) { // inside a shortcut tunnel: tunnel coordinates, main-course distance mapped for laps and ranking
      const o = p.route.locate(p.pos, p.rhint, (this._loc2 ??= {}));
      p.rhint = o.i; p.rt = o.d; p.d = p.route.mainD(o.d); p.lat = o.lat; p.h = o.h; p.halfW = o.halfW; p.ceil = o.ceil; p.trackYaw = o.trackYaw;
      return before;
    }
    const o = this.course.locate(p.pos, p.hint, (this._loc ??= {}));
    p.hint = o.i; p.d = o.d; p.lat = o.lat; p.h = o.h; p.halfW = o.halfW; p.ceil = o.ceil; p.trackYaw = o.trackYaw;
    return before;
  }
  /** Frame vectors (right / tangent) at the plane, from the tunnel it is in or the canyon. */
  _R(p) { return p.route ? p.route.R[p.rhint] : this.course.R[p.hint]; }
  _T(p) { return p.route ? p.route.T[p.rhint] : this.course.T[p.hint >= 0 ? p.hint : 0]; }
  /** Is the plane in a shortcut mouth (the canyon wall has an opening here)? */
  _mouth(p) {
    if (p.route) return null;
    for (const sc of this.course.shortcuts) {
      const g0 = this.course.gap(sc.d0, p.d);
      if (g0 > -12 && g0 < 50 && Math.sign(p.lat) === sc.side && (Math.abs(p.lat) > p.halfW - 2 || (p.h > sc.openH[0] - 1 && p.h < sc.openH[1] + 1))) return sc;
    }
    return null;
  }
  rank() {
    const L = this.course.length;
    if (this.mode === 'dogfight') {
      for (const p of this.planes) p.progress = p.kills * 1000 - p.deaths;
      const order = [...this.planes].sort((a, b) => b.kills - a.kills || a.deaths - b.deaths || a.id - b.id);
      order.forEach((p, i) => { p.rank = i + 1; });
      return order;
    }
    for (const p of this.planes) if (!p.puppet || !p.finished) p.progress = p.lap * L + p.d;
    const order = [...this.planes].sort((a, b) => (a.finished && b.finished ? a.finishTime - b.finishTime : a.finished ? -1 : b.finished ? 1 : b.progress - a.progress));
    order.forEach((p, i) => { p.rank = i + 1; });
    return order;
  }
  /** Put a plane at track coordinates, flying along the canyon. */
  place(p, d, lat, h) {
    this.course.point(d, lat, h, p.pos); p.prev.copy(p.pos); p.hint = -1; this._locate(p);
    p.yaw = p.prevYaw = p.trackYaw; p.pitch = p.prevPitch = Math.asin(clamp(this.course.T[p.hint].y, -1, 1)); p.bank = p.prevBank = 0;
  }
  /** Leave the grid hold (multiplayer: host says go). */
  go() { if (this.state === 'GRID') this.state = 'COUNT'; }

  step(dt) {
    if (this.state === 'GRID') return;
    this.time += dt;
    if (this.state === 'COUNT') {
      this.count -= dt;
      for (const p of this.planes) { // rocket start: squeeze the trigger just before GO (too early = engine sputter)
        const held = p.human ? p.input.sharp : this.time >= (this.ai.get(p.id)?.startAt ?? 9);
        if (held && p.trigSince == null) p.trigSince = this.time; else if (!held) p.trigSince = null;
      }
      if (this.count <= 0) {
        this.state = 'RACE';
        for (const p of this.planes) {
          p.hold = false; p.speed = TUNE.speed * this.speedK * 0.6;
          if (p.puppet || p.trigSince == null) continue;
          const early = this.time - p.trigSince;
          if (early <= 0.45) { p.addBoost(TUNE.startBoost, 'start'); this.emit('startBoost', p); } else if (early > 1.2) { p.stall = 1.0; this.emit('stall', p); }
        }
        this.emit('go', null);
      }
      return;
    }
    this.raceTime += dt;
    if (this.mode === 'dogfight') this.timeLeft = Math.max(0, (this.course.def.timeLimit ?? 180) - this.raceTime);
    for (const p of this.planes) {
      if (p.puppet) { this._puppet(p, dt); continue; }
      if (p.dead) { this._dead(p, dt); continue; }
      if (!p.human || p.finished) this._ai(p, dt);
      this._fly(p, dt);
      if (this.mode === 'dogfight') this._guns(p, dt);
    }
    this._collide();
    this._weapons(dt);
    this.rank();
    this._checkEnd(dt);
  }

  /* ------------------------------------------------------------------ flight model */
  _fly(p, dt) {
    const T = TUNE, inp = p.input, c = this.course, dog = this.mode === 'dogfight';
    p.prev.copy(p.pos); p.prevYaw = p.yaw; p.prevPitch = p.pitch; p.prevBank = p.bank;
    for (const b of p.boosts) b[1] -= dt;
    p.boosts = p.boosts.filter((b) => b[1] > 0);
    for (const k of ['stun', 'stall', 'shield', 'wallT', 'jam', 'blind', 'towed', 'slowT', 'inv', 'wcd', 'underFire', 'rollT', 'rollCd']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt);
    if (inp.roll) { if (p.rollCd <= 0 && p.stun <= 0) { p.rollT = T.roll; p.rollDir = Math.sign(inp.roll); p.rollCd = T.rollCd; this.emit('roll', p, { dir: p.rollDir }); } inp.roll = 0; }
    const ctl = p.stun > 0 ? 0.25 : p.jam > 0 ? 0.45 : 1;
    const turn = clamp(inp.turn, -1, 1) * ctl, pit = clamp(inp.pitch, -1, 1) * ctl, sharp = inp.sharp && p.stun <= 0;

    // bank -> turn. Sharp turn (trigger): steeper bank, tighter radius, a little slower, charges a mini-boost
    const bankT = turn * (sharp ? T.bankSharp : T.bank);
    p.bank += (bankT - p.bank) * Math.min(1, T.bankRate * dt);
    let yawRate = -p.bank * (sharp ? T.turnSharp : T.turn);
    // canyon assist (race): with the stick near centre the nose eases toward the canyon direction
    const off = angDiff(p.trackYaw, p.yaw);
    if (!dog) yawRate += off * T.assist * (1 - Math.min(1, Math.abs(turn) * 1.6));
    if (p.route && (p.rt < 30 || p.rt > p.route.length - 30)) yawRate += off * 2.4; // tunnel mouths: guided in and out
    // wall cushion: close to a wall the air pushes the plane back toward the middle (forgiving for imprecise remotes)
    const mouth = this._mouth(p), edge = p.halfW - T.planeR - Math.abs(p.lat);
    let push = 0;
    if (edge < T.wallSoft && !mouth) { push = -Math.sign(p.lat) * (1 - Math.max(0, edge) / T.wallSoft); yawRate += -push * 0.9 * Math.cos(off); }
    p.yaw += yawRate * dt;

    // pitch -> climb/dive, limited near floor and ceiling so you skim instead of crash
    let pitchT = pit * T.pitchMax;
    const floorGap = p.h - 2.2, ceilGap = p.ceil - 1.8 - p.h;
    if (floorGap < 6) pitchT = Math.max(pitchT, (1 - Math.max(0, floorGap) / 6) * 0.42 - 0.06);
    if (ceilGap < 6) pitchT = Math.min(pitchT, -(1 - Math.max(0, ceilGap) / 6) * 0.42 + 0.06);
    // follow the canyon's own slope (in the direction of travel) so "level stick" means "level with the canyon"
    const slope = Math.asin(clamp(this._T(p).y, -1, 1)) * (dog ? p.dir : 1);
    p.pitch += (pitchT + slope - p.pitch) * Math.min(1, T.pitchRate * dt);

    // speed: cruise x class x boosts, dive faster / climb slower, penalties
    let target = T.speed * this.speedK * p.skill * p.boostMult * (1 - T.diveGain * Math.sin(p.pitch - slope) / Math.sin(T.pitchMax));
    if (sharp && Math.abs(turn) > 0.3) target *= T.sharpDrag;
    if (p.stun > 0) target *= T.stunSpeed;
    if (p.stall > 0) target *= 0.35;
    if (p.wallT > 0) target *= 0.8;
    if (p.jam > 0) target *= 0.75;
    if (p.towed > 0) target *= WEAPONS.grapple.slow;
    if (p.slowT > 0) target *= WEAPONS.smoke.slowF;
    if (p.finished) target *= 0.7;
    p.speed += (target - p.speed) * Math.min(1, (p.boosting ? 3.2 : 1.3) * dt);

    // sharp-turn charge -> mini-boost on release (Mario-Kart drift rules)
    if (sharp && Math.abs(turn) > 0.3) {
      p.sharpT += dt; p.charge += dt * (1 + 0.5 * Math.abs(turn));
      let tier = 0; for (let i = 0; i < 3; i++) if (p.charge >= T.charge[i]) tier = i + 1;
      if (tier !== p.tier) { p.tier = tier; this.emit('tier', p, { tier }); }
    } else {
      if (p.tier > 0 && !inp.sharp && p.stun <= 0) { p.addBoost(T.chargeBoost[p.tier - 1], 'turn'); this.emit('miniBoost', p, { tier: p.tier }); }
      if (!inp.sharp || p.stun > 0) { p.charge = 0; p.tier = 0; p.sharpT = 0; }
    }

    // integrate
    const cp = Math.cos(p.pitch), v = p.speed * dt;
    p.pos.x += -Math.sin(p.yaw) * cp * v; p.pos.y += Math.sin(p.pitch) * v; p.pos.z += -Math.cos(p.yaw) * cp * v;
    const r0 = this._R(p);
    if (push) { p.pos.x += r0.x * push * 9 * dt; p.pos.z += r0.z * push * 9 * dt; }
    if (p.rollT > 0) { const k = T.rollSide * p.rollDir * (p.rollT / T.roll) * dt, fx = Math.cos(p.yaw), fz = -Math.sin(p.yaw); p.pos.x += fx * k; p.pos.z += fz * k; p.speed *= 1 - 0.15 * dt; } // barrel roll sidestep
    // crosswinds (gusting) and thermals (rising air)
    if (!p.route) for (const w of c.winds) if (p.d >= w.d0 && p.d <= w.d1) { const g = w.push * (0.65 + 0.35 * Math.sin(this.time * 2.3 + w.d0 * 0.01)); p.pos.x += r0.x * g * dt; p.pos.z += r0.z * g * dt; if (!p._windT || this.time - p._windT > 4) { p._windT = this.time; this.emit('wind', p); } }
    if (!p.route) for (const th of c.thermals) {
      if (Math.abs(c.gap(th.d, p.d)) < th.r && Math.abs(p.lat - th.lat) < th.r) { p.pos.y += T.thermalLift * dt; p.addBoost(T.thermalBoost, 'thermal'); if (!p._thT || this.time - p._thT > 2) { p._thT = this.time; this.emit('thermal', p); } }
    }

    const lastD = this._locate(p), L = c.length;
    // shortcut tunnels: enter through the mouth in the canyon wall, leave at the far end
    if (!p.route && mouth) {
      const o = mouth.locate(p.pos, -1, (this._ml ??= {}));
      const lined = o.d < 55 && Math.abs(o.lat) < mouth.w - 0.6 && o.h > 0.6 && o.h < mouth.top - 0.6 && Math.cos(p.yaw - o.trackYaw) > 0.3 && Math.abs(p.lat) > p.halfW - 5;
      const pastWall = Math.abs(p.lat) > p.halfW + 0.5 && o.d < 80 && Math.abs(o.lat) < mouth.w + 3; // already beyond the canyon wall: you are in the tunnel
      if (Math.sign(p.lat) === mouth.side && (lined || pastWall)) {
        p.route = mouth; p.rhint = o.i; this._locate(p); this.emit('shortcut', p);
      }
    } else if (p.route && p.rt >= p.route.length - 2.5) { p.route = null; p.hint = -1; this._locate(p); this.emit('shortcutOut', p); }
    if (!dog) { if (lastD > L * 0.75 && p.d < L * 0.25) { p.lap++; if (!p.finished) { if (p.lap >= c.laps) { p.finished = true; p.finishTime = this.raceTime; this.emit('finish', p); } else this.emit('lap', p, { lap: p.lap + 1 }); } } else if (lastD < L * 0.25 && p.d > L * 0.75) p.lap--; }

    // hard limits: walls, floor, ceiling (scrape: bounce back in, lose speed)
    const r = this._R(p), lim = (this._mouth(p) ? p.halfW + 7 : p.halfW) - T.planeR;
    if (Math.abs(p.lat) > lim) {
      const over = Math.abs(p.lat) - lim, s = Math.sign(p.lat);
      p.pos.x -= r.x * s * (over + 0.4); p.pos.z -= r.z * s * (over + 0.4);
      const along = dog && p.dir < 0 ? p.trackYaw + Math.PI : p.trackYaw; // nose back along the canyon (whichever way you were going)
      p.yaw += angDiff(along, p.yaw) * 0.5 + s * 0.12 * (dog ? p.dir : 1);
      this._scrape(p, 0.72);
    }
    if (p.h < 1.2) { p.pos.y += 1.2 - p.h + 0.3; p.pitch = Math.max(p.pitch, slope + 0.22); this._scrape(p, 0.8); }
    if (p.h > p.ceil - 0.8) { p.pos.y -= p.h - (p.ceil - 0.8) + 0.3; p.pitch = Math.min(p.pitch, slope - 0.2); this._scrape(p, 0.85); }
    { const m = this._mouth(p); if (m && Math.abs(p.lat) > p.halfW - T.planeR) { const top = m.openH[1] - 0.6; if (p.h > top) { p.pos.y -= p.h - top + 0.2; p.pitch = Math.min(p.pitch, slope - 0.1); this._scrape(p, 0.9); } } } // inside a tunnel mouth: its roof is the ceiling
    // daredevil meter: skim walls / floor / ceiling without touching, thread tunnels, near misses
    this._dare(p, dt);
    // rock pillars: circles in the (d, lat) plane, full height
    if (!p.route) for (const pl of c.pillars) {
      const dd = c.gap(pl.d, p.d); if (Math.abs(dd) > 12) continue;
      const dl = p.lat - pl.lat, q = Math.hypot(dd, dl), min = pl.r + T.planeR;
      if (q < min) {
        const nx = dl / (q || 1), k = min - q + 0.5;
        p.pos.x += r.x * nx * k; p.pos.z += r.z * nx * k;
        const t = c.T[p.hint]; p.pos.x += t.x * (dd / (q || 1)) * k; p.pos.z += t.z * (dd / (q || 1)) * k;
        p.yaw += (nx >= 0 ? -1 : 1) * 0.25;
        this._scrape(p, 0.6);
      } else if (q < min + 2.4 && Math.abs(dd) < 2 && !(p._nearPillar === pl)) { p._nearPillar = pl; this._dareAdd(p, T.dare.nearMiss, 'pillar'); }
    }
    // rock dividers (forks) and shelves (bridges / tunnels): boxes in track coordinates, pushed out along the shallowest side
    if (!p.route) for (const b of c.blocks) {
      const dd = c.gap(b.mid, p.d), R = T.planeR;
      if (Math.abs(dd) > b.half + R) continue;
      if (p.lat < b.lat0 - R || p.lat > b.lat1 + R || p.h < b.h0 - R || p.h > b.h1 + R) continue;
      const pen = [[p.lat - (b.lat0 - R), 'latL'], [(b.lat1 + R) - p.lat, 'latR'], [p.h - (b.h0 - R), 'hB'], [(b.h1 + R) - p.h, 'hT'], [dd + b.half + R, 'dF'], [b.half + R - dd, 'dB']];
      if (b.kind === 'divider') pen.splice(2, 2); // dividers stand on the floor and reach the rim: only sides / faces
      if (b.lat0 <= -90) pen.splice(0, 2), pen.unshift([1e9, 'x'], [1e9, 'x']); // full-width shelf: no side gaps
      let best = pen[0]; for (const e of pen) if (e[0] < best[0]) best = e;
      const k = best[0] + 0.3, t = c.T[p.hint];
      if (best[1] === 'latL') { p.pos.x -= r.x * k; p.pos.z -= r.z * k; } else if (best[1] === 'latR') { p.pos.x += r.x * k; p.pos.z += r.z * k; }
      else if (best[1] === 'hB') { p.pos.y -= k; p.pitch = Math.min(p.pitch, slope - 0.15); } else if (best[1] === 'hT') { p.pos.y += k; p.pitch = Math.max(p.pitch, slope + 0.15); }
      else if ((best[1] === 'dB' && p.dir > 0) || (best[1] === 'dF' && p.dir < 0)) { const sgn = best[1] === 'dF' ? -1 : 1; p.pos.x += t.x * sgn * k; p.pos.z += t.z * sgn * k; continue; } // brushing the far end on the way out
      else { // head-on into the rock face: glance off into the nearer channel (divider) or over/under (bridge) - never a dead stop
        const side = b.kind === 'divider' ? (p.lat - b.lat0 < b.lat1 - p.lat ? -(p.lat - (b.lat0 - R)) : (b.lat1 + R) - p.lat) : 0;
        if (b.kind === 'divider') { p.pos.x += r.x * (side + 0.3 * Math.sign(side)); p.pos.z += r.z * (side + 0.3 * Math.sign(side)); }
        else { const down = p.h - (b.h0 - R), up = (b.h1 + R) - p.h; if (down < up) p.pos.y -= down + 0.3; else p.pos.y += up + 0.3; }
        if (!(p._crashT && this.time - p._crashT < 1)) { p._crashT = this.time; p.speed *= 0.6; this.emit('crash', p); }
        p.wallT = 0.5; p.charge = 0; p.tier = 0; continue;
      }
      this._scrape(p, 0.78);
    }
    // timed obstacles: swinging boulders, windmills, geysers
    if (!p.route) for (const m of c.movers) {
      const dd = c.gap(m.d, p.d); if (Math.abs(dd) > 6) continue;
      const s = c.moverAt(m, this.time); let hitIt = false;
      if (m.kind === 'swing') hitIt = Math.hypot(dd, p.lat - s.lat, p.h - m.h) < m.r + T.planeR;
      else if (m.kind === 'spinner') {
        if (Math.abs(dd) < 2.2) for (const sg of [1, -1]) { // two blades from the hub
          const ex = Math.cos(s.angle) * m.len * sg, ey = Math.sin(s.angle) * m.len * sg, px = p.lat - m.lat, py = p.h - m.h;
          const u = clamp((px * ex + py * ey) / (m.len * m.len), 0, 1);
          if (Math.hypot(px - ex * u, py - ey * u) < m.r + T.planeR) hitIt = true;
        }
      } else if (m.kind === 'cannon') { for (const sh of s.shots) if (Math.hypot(dd, p.lat - sh.lat, p.h - sh.h) < m.r + T.planeR) hitIt = true; }
      else hitIt = s.active && Math.hypot(dd, p.lat - m.lat) < m.r + T.planeR && p.h < p.ceil;
      if (!hitIt && Math.abs(dd) < 2.5 && m.kind !== 'geyser' && !(p._nearMover === m && this.time - p._nearMoverT < 2)) { // near miss: within a few metres of the boulder / blade
        const near = m.kind === 'swing' ? Math.hypot(p.lat - s.lat, p.h - m.h) < m.r + T.planeR + 3 : m.kind === 'cannon' ? s.shots.some((sh) => Math.hypot(p.lat - sh.lat, p.h - sh.h) < m.r + T.planeR + 3) : Math.abs(Math.hypot(p.lat - m.lat, p.h - m.h) - m.len * 0.5) < m.len * 0.5 + 2.5;
        if (near) { p._nearMover = m; p._nearMoverT = this.time; this._dareAdd(p, T.dare.nearMiss * 1.6, 'mover'); }
      }
      if (hitIt && !(p._moverT && this.time - p._moverT < 1.2)) {
        p._moverT = this.time;
        if (m.kind === 'geyser') p.pos.y += 3;
        this.hit(p, m.kind, -1, dog ? 14 : 0, TUNE.moverStun);
      }
    }
    // boost rings (and the two inside every shortcut tunnel)
    if (p.route) for (const g of p.route.rings) { if (Math.abs(p.rt - g.t) < Math.max(1.5, p.speed * dt) && Math.hypot(p.lat - g.lat, p.h - g.h) < g.r && !(p._ring === g && this.raceTime - p._ringT < 1)) { p._ring = g; p._ringT = this.raceTime; p.addBoost(T.ringBoost, 'ring'); this.emit('ring', p); } }
    if (!p.route) for (const g of c.rings) {
      const dd = c.gap(g.d, p.d);
      if (Math.abs(dd) < Math.max(1.5, p.speed * dt) && Math.hypot(p.lat - g.lat, p.h - g.h) < g.r) { if (!(p._ring === g && this.raceTime - p._ringT < 1)) { p._ring = g; p._ringT = this.raceTime; p.addBoost(T.ringBoost, 'ring'); this.emit('ring', p); } }
    }
    // balloons: take effect instantly
    if (!p.route) for (const b of this.balloons) {
      if (b.t > 0) continue;
      const dd = c.gap(b.d, p.d);
      if (Math.abs(dd) < Math.max(2.5, p.speed * dt) && Math.hypot(p.lat - b.lat, p.h - b.h) < b.r + T.planeR) { b.t = T.balloonRespawn; this._pickup(p); break; }
    }
    // slipstream: sit in someone's wake for 1.5 s -> slingshot
    let inWake = false;
    for (const o of this.planes) {
      if (o === p || o.dead) continue;
      const g = c.gap(p.d, o.d) * (dog ? p.dir : 1);
      if (g > 4 && g < 26 && Math.abs(o.lat - p.lat) < 3.5 && Math.abs(o.h - p.h) < 3.5 && (!dog || o.dir === p.dir)) { inWake = true; break; }
    }
    p.draftT = inWake ? p.draftT + dt : Math.max(0, p.draftT - dt);
    if (p.draftT >= 1.5) { p.draftT = 0; p.addBoost(T.draftBoost, 'draft'); this.emit('draft', p); }
    // smoke clouds: blind + slow whoever flies through (not the one who laid it)
    for (const sm of this.smoke) if (sm.owner !== p.id && Math.abs(c.gap(sm.d, p.d)) < sm.r && Math.hypot(p.lat - sm.lat, p.h - sm.h) < sm.r) { if (p.blind <= 0.2) { this.emit('smoked', p, { by: sm.owner }); if (this.mode === 'dogfight') this.damage(p, WEAPONS.smoke.dmg, sm.owner, 'smoke'); } p.blind = WEAPONS.smoke.blind; p.slowT = WEAPONS.smoke.slowT; }

    if (inp.fire) { inp.fire = false; this.fire(p); }
  }
  _scrape(p, f) { if (p.wallT <= 0) { p.speed *= f; p.dare *= TUNE.dare.scrapeKeep; this.emit('scrape', p); } p.wallT = 0.5; p.charge = 0; p.tier = 0; }

  /** Daredevil meter: continuous skimming plus one-off bonuses. */
  _dare(p, dt) {
    const D = TUNE.dare, k = dt * clamp(p.speed / (TUNE.speed * this.speedK), 0.5, 1.5);
    if (p.wallT > 0 || p.stun > 0 || p.finished) return;
    const edge = p.halfW - TUNE.planeR - Math.abs(p.lat);
    let gain = 0, why = null;
    if (edge > 0 && edge < 2.5 && !this._mouth(p)) { gain += D.wall; why = 'wall'; }
    if (p.h > 1.3 && p.h < 3.4) { gain += D.floor; why ??= 'floor'; }
    if (p.ceil - p.h > 0.9 && p.ceil - p.h < 2.6) { gain += D.ceil; why ??= 'ceiling'; }
    if (p.route) { gain += D.tunnel; why ??= 'tunnel'; }
    else for (const b of this.course.blocks) if (b.kind === 'shelf' && Math.abs(this.course.gap(b.mid, p.d)) < b.half && p.h < b.h0) { gain += D.underBridge; why ??= 'bridge'; break; }
    if (gain) this._dareAdd(p, gain * k, why);
  }
  _dareAdd(p, x, why) {
    if (p.puppet || p.finished) return;
    p.dare = Math.min(1, p.dare + x); p.dareWhy = why; p.dareT = this.time;
    if (p.dare >= 1) { p.dare = 0; p.addBoost(TUNE.dare.boost, 'dare'); p.wcd = 0; this.emit('daredevil', p); }
  }

  _collide() { // planes bump each other apart (only planes this device owns are moved)
    const ps = this.planes, min = TUNE.planeR * 2.1;
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j]; if (a.dead || b.dead) continue;
      const dx = b.pos.x - a.pos.x, dy = b.pos.y - a.pos.y, dz = b.pos.z - a.pos.z, q = Math.hypot(dx, dy, dz);
      if (q >= min || q < 1e-4) continue;
      const k = (min - q) / q / 2;
      if (!a.puppet) { a.pos.x -= dx * k; a.pos.y -= dy * k; a.pos.z -= dz * k; }
      if (!b.puppet) { b.pos.x += dx * k; b.pos.y += dy * k; b.pos.z += dz * k; }
      if (!a._bumpT || this.raceTime - a._bumpT > 0.6) { a._bumpT = this.raceTime; this.emit('bump', a); this.emit('bump', b); }
    }
  }

  /* ------------------------------------------------------------------ balloons, weapons, damage */
  _pickup(p) {
    const dog = this.mode === 'dogfight', f = this.planes.length > 1 ? (p.rank - 1) / (this.planes.length - 1) : 0;
    const w = dog ? { boost: 1, shield: 1, charge: 1, repair: p.hp < p.maxHp * 0.7 ? 2.5 : 0.4 } : { boost: 1 + 2 * f, shield: 1.4 - 0.6 * f, charge: 1 };
    const keys = Object.keys(w); let x = this.rand() * keys.reduce((a, k) => a + w[k], 0), kind = 'boost';
    for (const k of keys) { x -= w[k]; if (x <= 0) { kind = k; break; } }
    if (kind === 'boost') p.addBoost(TUNE.balloonBoost, 'balloon');
    else if (kind === 'shield') p.shield = TUNE.shield;
    else if (kind === 'charge') p.wcd = 0;
    else if (kind === 'repair') p.hp = Math.min(p.maxHp, p.hp + TUNE.repair);
    this.emit('pickup', p, { item: kind });
  }

  /** Nearest live rival in front of `p` (within range, inside a cone of cos >= minCos), or null. */
  targetAhead(p, range, minCos = 0.5) {
    const f = p.forward(this._tf ??= new V()); let best = null, bd = range;
    for (const o of this.planes) {
      if (o === p || o.dead || o.finished || (o.inv > 0 && this.mode === 'dogfight')) continue;
      const dx = o.pos.x - p.pos.x, dy = o.pos.y - p.pos.y, dz = o.pos.z - p.pos.z, d = Math.hypot(dx, dy, dz);
      if (d < 2 || d > bd || (dx * f.x + dy * f.y + dz * f.z) / d < minCos) continue;
      bd = d; best = o;
    }
    return best;
  }

  /** Fire the plane's weapon. `forced` replays a network player's shot (weapon id + target id) on mirror devices. */
  fire(p, forced = null) {
    const id = forced?.w ?? p.weapon, W = WEAPONS[id], c = this.course;
    if (!forced && (p.wcd > 0 || p.finished || p.dead || this.state !== 'RACE')) return false;
    const dir = p.dir, at = (k) => wrap(p.d + dir * k, c.length);
    let tgt = forced ? this.byId.get(forced.tgt) ?? null : null;
    if (id === 'rocket') { tgt = forced ? tgt : this.targetAhead(p, W.range, 0.45); this.rockets.push({ id: this.nextId++, owner: p.id, target: tgt?.id ?? -1, d: at(5), lat: p.lat, h: p.h, dir, travelled: 0 }); }
    else if (id === 'flak') { tgt = forced ? tgt : this.targetAhead(p, W.range * 1.4, 0.8); this.shells.push({ id: this.nextId++, owner: p.id, target: tgt?.id ?? -1, d: at(4), lat: p.lat, h: p.h, dir, travelled: 0 }); }
    else if (id === 'mine') this.mines.push({ id: this.nextId++, owner: p.id, d: at(-7), lat: p.lat, h: p.h, t: W.life, arm: 0.6 });
    else if (id === 'emp') {
      for (const o of this.planes) if (o !== p && !o.dead && o.pos.distanceTo(p.pos) < W.r) this.hit(o, 'emp', p.id, W.dmg, 0, W.jam);
      this.emit('empBlast', p);
    } else if (id === 'grapple') {
      tgt = forced ? tgt : this.targetAhead(p, W.range, 0.75);
      if (!tgt) return false; // nothing to hook: keep the charge
      this.links.push({ from: p.id, to: tgt.id, t: W.dur });
      if (!p.puppet) p.addBoost([W.pull, W.dur], 'grapple');
      this.hit(tgt, 'grapple', p.id, W.dmg, 0, 0, W.dur);
    } else if (id === 'smoke') { p._smokeLeft = W.puffs; p._smokeD = p.d; }
    if (!forced) p.wcd = W.cd;
    this.emit('fire', p, { w: id, tgt: tgt?.id ?? -1 });
    return true;
  }

  /**
   * Something hit plane `p`. Only the device that owns the plane decides (shield, stun, damage); mirrors just show it.
   * stun = race-mode stun seconds (0 = the weapon's default), jam / towed = EMP / grapple effects, dmg = dogfight damage.
   */
  hit(p, kind, by = -1, dmg = 0, stun = 0, jam = 0, towed = 0) {
    if (p.puppet || p.dead) return false;
    if (this.mode === 'dogfight' && p.inv > 0) return false;
    if (p.rollT > 0 && ['rocket', 'flak', 'mine', 'grapple', 'cannon'].includes(kind)) { this.emit('dodged', p, { kind }); return false; } // barrel roll: projectiles miss
    if (p.shield > 0) { p.shield = 0; this.emit('blocked', p, { kind }); return false; }
    const W = WEAPONS[kind];
    if (jam) { p.jam = Math.max(p.jam, jam); p.boosts.length = 0; p.charge = 0; p.tier = 0; } // EMP also kills any boost / charge
    if (towed) p.towed = Math.max(p.towed, towed);
    const st = stun || (jam || towed ? 0 : W?.stun ?? TUNE.stun);
    if (st) { const s = this.mode === 'dogfight' ? Math.min(st, TUNE.hitStunDogfight) : st; p.stun = Math.max(p.stun, s); p.speed *= TUNE.stunSpeed + (1 - TUNE.stunSpeed) * (1 - s / 1.4) * 0.5; p.charge = 0; p.tier = 0; p.boosts.length = 0; p.spin = 1; }
    this.emit('hit', p, { kind, by });
    if (this.mode === 'dogfight' && dmg) this.damage(p, dmg, by, kind);
    return true;
  }
  /** Dogfight health. Planes another device owns are only queued (the network layer forwards the damage to their owner). */
  damage(p, dmg, by = -1, kind = 'gun') {
    if (p.dead || dmg <= 0 || this.mode !== 'dogfight') return;
    if (p.puppet) { const g = this.gunDamage.get(p.id); this.gunDamage.set(p.id, [(g?.[0] ?? 0) + dmg, by]); return; }
    if (p.inv > 0) return;
    if (kind === 'gun' && p.shield > 0) { p.shield = Math.max(0, p.shield - dmg * 0.08); return; } // a shield soaks bullets for a while
    p.hp -= dmg; p.lastBy = by; p.underFire = 0.6;
    if (p.hp <= 0) this.down(p, by);
  }
  /** A plane is knocked out (owner device decides; mirrors get it as a replayed 'down' event). */
  down(p, by) {
    if (p.dead) return;
    p.hp = 0; p.dead = true; p.respawnT = TUNE.respawn; p.deaths++; p.stun = 0; p.boosts.length = 0;
    const k = this.byId.get(by); if (k && k !== p) k.kills++;
    this.emit('down', p, { by });
  }
  /** Mirror side of a knock-out decided on another device. */
  remoteDown(id, by) { const p = this.byId.get(id); if (!p || !p.puppet) return; p.deaths++; p.dead = true; const k = this.byId.get(by); if (k && k !== p) k.kills++; this.emit('down', p, { by }); }

  _dead(p, dt) {
    p.prev.copy(p.pos); p.respawnT -= dt;
    if (p.respawnT > 0) return;
    // respawn somewhere quiet: the spot (of 8) furthest from every rival
    const c = this.course; let bestD = 0, bestS = -1;
    for (let k = 0; k < 8; k++) {
      const d = ((k + this.rand() * 0.5) / 8) * c.length, q = c.point(d, 0, 18, this._rp ??= new V());
      let near = Infinity; for (const o of this.planes) if (o !== p && !o.dead) near = Math.min(near, o.pos.distanceTo(q));
      if (near > bestS) { bestS = near; bestD = d; }
    }
    this.place(p, bestD, 0, 18); if (this.rand() < 0.5) p.yaw = p.prevYaw = p.yaw + Math.PI;
    p.dead = false; p.hp = p.maxHp; p.inv = TUNE.invuln; p.speed = TUNE.speed * this.speedK * 0.8; p.heat = 0; p.overheat = 0; p.wcd = Math.min(p.wcd, 2);
    this.emit('respawn', p);
  }

  /** Dogfight machine guns: fire automatically while a rival sits in the gunsight (VR-friendly: no aiming button). */
  _guns(p, dt) {
    const T = TUNE; p.firing = false; p.gunTarget = null;
    if (p.overheat > 0) { p.overheat = Math.max(0, p.overheat - dt); if (!p.overheat) p.heat = 0; return; }
    const f = p.forward(this._gf ??= new V()); let best = null, bc = T.gunCone, bd = 0;
    for (const o of this.planes) {
      if (o === p || o.dead || o.inv > 0) continue;
      const dx = o.pos.x - p.pos.x, dy = o.pos.y - p.pos.y, dz = o.pos.z - p.pos.z, d = Math.hypot(dx, dy, dz);
      if (d > T.gunRange || d < 3) continue;
      if (this.smoke.some((s) => Math.abs(this.course.gap(s.d, o.d)) < s.r && Math.hypot(o.lat - s.lat, o.h - s.h) < s.r)) continue; // hidden in smoke
      const cs = (dx * f.x + dy * f.y + dz * f.z) / d; if (cs > bc) { bc = cs; best = o; bd = d; }
    }
    if (!best) { p.heat = Math.max(0, p.heat - dt * 0.8); return; }
    p.firing = true; p.gunTarget = best.id; p.heat += dt;
    if (p.heat >= T.gunHeat) { p.overheat = T.gunCool; this.emit('overheat', p); }
    const dps = (bc > T.gunCore ? T.gunDps : T.gunDpsEdge) * (1 - 0.35 * bd / T.gunRange) * (best.rollT > 0 ? T.rollGunFactor : 1);
    best.underFire = 0.5;
    this.damage(best, dps * dt, p.id, 'gun');
    if (!p._hitT || this.time - p._hitT > 0.25) { p._hitT = this.time; this.emit('gunHit', p, { target: best.id }); }
  }

  _weapons(dt) {
    const c = this.course, dog = this.mode === 'dogfight';
    // incoming-rocket warning: distance from every plane to the nearest rocket / flak shell homing on it
    for (const p of this.planes) { p.threat = Infinity; p.threatKind = null; }
    for (const [list, kind] of [[this.rockets, 'rocket'], [this.shells, 'flak']]) for (const r of list) {
      const tg = this.byId.get(r.target); if (!tg) continue;
      const q = c.point(r.d, r.lat, r.h, this._tp ??= new V()).distanceTo(tg.pos);
      if (q < tg.threat) { tg.threat = q; tg.threatKind = kind; const k = Math.round(Math.atan2(r.lat - tg.lat, c.gap(tg.d, r.d)) / (Math.PI / 6)); tg.threatClock = ((k % 12) + 12) % 12 || 12; } // where it comes from, as a clock position (12 ahead, 6 behind)
      if (!r.warned && q < TUNE.lockRange) { r.warned = true; this.emit('lockon', tg, { kind, by: r.owner }); }
    }
    for (const b of this.balloons) if (b.t > 0) b.t -= dt;
    const live = (o) => !o.dead;
    for (const m of this.mines) {
      m.t -= dt; m.arm -= dt; if (m.arm > 0) continue;
      for (const p of this.planes) if (live(p) && (p.id !== m.owner || m.arm < -2) && Math.abs(c.gap(m.d, p.d)) < WEAPONS.mine.r && Math.hypot(p.lat - m.lat, p.h - m.h) < WEAPONS.mine.r) { this.hit(p, 'mine', m.owner, WEAPONS.mine.dmg); this.emit('boom', null, { d: m.d, lat: m.lat, h: m.h, big: true }); m.t = 0; break; }
    }
    this.mines = this.mines.filter((m) => m.t > 0);
    const fly = (r, W, kind, done) => {
      const step = W.speed * this.speedK * dt; r.d = wrap(r.d + step * r.dir, c.length); r.travelled += step;
      const tg = this.byId.get(r.target);
      if (tg && !tg.dead) { const k = Math.min(1, (kind === 'rocket' ? 2.6 : 4) * dt); r.lat += (tg.lat - r.lat) * k; r.h += (tg.h - r.h) * k; }
      const f = c.frame(r.d, (this._rf ??= {})); r.lat = clamp(r.lat, -f.halfW + 1, f.halfW - 1); r.h = clamp(r.h, 1.5, f.ceil - 1.5);
      for (const b of c.blocks) if (Math.abs(c.gap(b.mid, r.d)) < b.half && r.lat > b.lat0 && r.lat < b.lat1 && r.h > b.h0 && r.h < b.h1) { r.travelled = 1e9; this.emit('boom', null, { d: r.d, lat: r.lat, h: r.h }); return; }
      for (const p of this.planes) {
        if (p.id === r.owner || !live(p)) continue;
        const prox = kind === 'flak' ? 6 : 3.2;
        if (Math.abs(c.gap(r.d, p.d)) < Math.max(prox, step) && Math.hypot(p.lat - r.lat, p.h - r.h) < prox) { done(r); r.travelled = 1e9; return; }
      }
      if (kind === 'flak' && r.travelled >= W.range) { done(r); r.travelled = 1e9; }
    };
    for (const r of this.rockets) fly(r, WEAPONS.rocket, 'rocket', () => { const p = this.planes.find((q) => q.id !== r.owner && live(q) && Math.abs(c.gap(r.d, q.d)) < 4 && Math.hypot(q.lat - r.lat, q.h - r.h) < 3.6); if (p) this.hit(p, 'rocket', r.owner, WEAPONS.rocket.dmg); this.emit('boom', null, { d: r.d, lat: r.lat, h: r.h, big: true }); });
    for (const r of this.shells) fly(r, WEAPONS.flak, 'flak', () => { // airburst: everyone in the blast
      const W = WEAPONS.flak;
      for (const q of this.planes) if (q.id !== r.owner && live(q) && Math.abs(c.gap(r.d, q.d)) < W.blast && Math.hypot(q.lat - r.lat, q.h - r.h) < W.blast) this.hit(q, 'flak', r.owner, W.dmg);
      this.emit('boom', null, { d: r.d, lat: r.lat, h: r.h, flak: true });
    });
    this.rockets = this.rockets.filter((r) => r.travelled < WEAPONS.rocket.range * 1.6);
    this.shells = this.shells.filter((r) => r.travelled < WEAPONS.flak.range * 1.2);
    // smoke: the firer lays a puff every 6 m until the bomb is spent
    for (const p of this.planes) if (p._smokeLeft > 0 && Math.abs(c.gap(p._smokeD, p.d)) >= 6) { p._smokeLeft--; p._smokeD = p.d; this.smoke.push({ owner: p.id, d: wrap(p.d - p.dir * 3, c.length), lat: p.lat, h: p.h, r: WEAPONS.smoke.r, t: WEAPONS.smoke.life }); }
    for (const s of this.smoke) s.t -= dt;
    this.smoke = this.smoke.filter((s) => s.t > 0);
    // grapple tows: the hooked plane is slowed (on its own device) while the hooker is reeled toward it
    for (const l of this.links) {
      l.t -= dt; const a = this.byId.get(l.from), b = this.byId.get(l.to);
      if (!a || !b || a.dead || b.dead || a.pos.distanceTo(b.pos) > WEAPONS.grapple.range * 1.4) { l.t = 0; continue; }
      if (!a.puppet) { const k = Math.min(1, 1.5 * dt); a.yaw += angDiff(Math.atan2(-(b.pos.x - a.pos.x), -(b.pos.z - a.pos.z)), a.yaw) * k; }
    }
    this.links = this.links.filter((l) => l.t > 0);
  }

  /* ------------------------------------------------------------------ AI pilots */
  _ai(p, dt) {
    const a = this.ai.get(p.id) ?? this._aiState(p);
    if (this.mode === 'dogfight') return this._aiDogfight(p, dt, a);
    const c = this.course, inp = p.input;
    a.laneT -= dt;
    const look = 30 + p.speed * 0.35, f = c.frame(p.d + look, (this._af ??= {}));
    if (a.laneT <= 0) { // new lane every few seconds; sometimes aim for the next boost ring or balloon
      a.laneT = 1.6 + this.rand() * 2.2;
      a.lane = (this.rand() * 2 - 1) * (f.halfW - 7); a.hT = 6 + this.rand() * (f.ceil - 14);
      let bestG = 150, goal = null;
      for (const g of c.rings) { const gp = c.gap(p.d, g.d); if (gp > 25 && gp < bestG) { bestG = gp; goal = g; } }
      for (const b of this.balloons) { const gp = c.gap(p.d, b.d); if (b.t <= 0 && gp > 25 && gp < bestG && this.rand() < 0.5) { bestG = gp; goal = b; } }
      if (goal && this.rand() < 0.75) { a.lane = goal.lat; a.hT = goal.h; a.laneT = Math.min(3.5, bestG / p.speed + 0.2); }
    }
    this._aiDodge(p, a);
    // shortcut tunnels: decide once per lap whether to try the narrow way; inside, fly the tunnel's centre line
    if (p.route) return this._aiSteer(p, p.route.point(Math.min(p.route.length, p.rt + 16 + p.speed * 0.3), 0, 5.5, this._v2 ??= new V()), a, dt);
    for (const sc of c.shortcuts) {
      const g = c.gap(p.d, sc.d0); if (g < -8 || g > 400) continue;
      const key = sc.id + ':' + p.lap; if (!a.fork.has(key)) a.fork.set(key, this.rand() < 0.35 + 0.3 * (a.skill - 0.9) / 0.15);
      if (!a.fork.get(key) || g > 150) continue;
      if (g < 45) return this._aiSteer(p, sc.point(Math.min(40, 18 + Math.max(0, -g)), 0, 5.5, this._v2 ??= new V()), a, dt); // line up with the mouth
      a.lane = sc.side * (f.halfW - 3); a.hT = 6; a.laneT = 0.5;
    }
    let lane = a.lane, hT = Math.min(a.hT, f.ceil - 6);
    // forks and bridges: commit to a side / to over-or-under well before the rock
    for (const b of c.blocks) {
      const g = c.gap(p.d, b.mid); if (g < -b.half - 4 || g > 170) continue;
      if (!a.fork.has(b)) { // heading for a shortcut just past this fork? take the channel on the tunnel's side
        const sc = b.kind === 'divider' && c.shortcuts.find((q) => { const gg = c.gap(b.mid, q.d0); return gg > 0 && gg < b.half + 90 && a.fork.get(q.id + ':' + p.lap) !== false; });
        a.fork.set(b, sc ? sc.side : this.rand() < 0.5 ? -1 : 1);
      }
      const side = a.fork.get(b);
      if (b.kind === 'divider') { const fr = c.frame(b.mid, this._bf ??= {}); const inner = side < 0 ? b.lat0 : b.lat1; lane = (inner + side * fr.halfW) / 2; }
      else hT = side < 0 ? b.h0 * 0.5 : Math.min(b.h1 + 5, c.frame(b.mid, this._bf ??= {}).ceil - 4);
    }
    for (const pl of c.pillars) { // swerve around the next pillar
      const g = c.gap(p.d, pl.d);
      if (g > -4 && g < 70 && Math.abs(lane - pl.lat) < pl.r + 4.5) lane = pl.lat + (lane >= pl.lat ? 1 : -1) * (pl.r + 5.5);
    }
    for (const m of c.movers) { // time the obstacle: where will it be when I get there?
      const g = c.gap(p.d, m.d); if (g < -3 || g > 90) continue;
      const s = c.moverAt(m, this.time + g / Math.max(10, p.speed));
      if (m.kind === 'swing') { if (Math.abs(lane - s.lat) < m.r + 4) lane = s.lat + (lane >= s.lat ? 1 : -1) * (m.r + 5); if (Math.abs(hT - m.h) < 5) hT = m.h + (hT > m.h ? 6 : -6); }
      else if (m.kind === 'spinner') { if (Math.abs(lane - m.lat) < m.len + 3) lane = m.lat + (lane >= m.lat ? 1 : -1) * (m.len + 4.5); }
      else if (m.kind === 'cannon') { for (const sh of s.shots) if (Math.abs(hT - sh.h) < 5) hT = sh.h + (sh.h > 9 ? -6.5 : 6.5); if (s.charge > 0.3 && Math.abs(hT - s.nextH) < 5) hT = s.nextH + (s.nextH > 9 ? -6.5 : 6.5); }
      else if (s.active || s.rising * m.on > m.period - 1.4) { if (Math.abs(lane - m.lat) < m.r + 4) lane = m.lat + (lane >= m.lat ? 1 : -1) * (m.r + 5); }
    }
    lane = clamp(lane, -f.halfW + 5.5, f.halfW - 5.5);
    this._aiSteer(p, (this._v2 ??= new V()).set(f.P.x + f.R.x * lane, f.P.y + hT, f.P.z + f.R.z * lane), a, dt);
  }
  /** Fly toward a world point (shared by canyon, tunnel and mouth steering). */
  _aiSteer(p, tgt, a, dt) {
    const c = this.course, inp = p.input;
    const dx = tgt.x - p.pos.x, dy = tgt.y - p.pos.y, dz = tgt.z - p.pos.z, hd = Math.hypot(dx, dz);
    const err = angDiff(Math.atan2(-dx, -dz), p.yaw);
    inp.turn = clamp(-err * 2.4, -1, 1);
    const slope = Math.asin(clamp(this._T(p).y, -1, 1));
    inp.pitch = clamp((Math.atan2(dy, hd) - slope) * 2.6, -1, 1);
    const tight = !p.route && Math.abs(c.kappa[c.idx(p.d + 25)]) > 0.007;
    inp.sharp = Math.abs(err) > 0.42 || (tight && Math.abs(err) > 0.16) ? true : (p.tier >= 1 && Math.abs(err) > 0.1 && inp.sharp);
    // rubber band: ease off when far ahead of the best human, push when far behind
    const humans = this.planes.filter((o) => o.human && !o.finished);
    if (humans.length) { const lead = Math.max(...humans.map((o) => o.progress)), gap = p.progress - lead; p.skill = a.skill * clamp(1 - gap / 1400, 0.9, 1.07); }
    this._aiWeapon(p, dt, a);
  }
  /** AI barrel-roll dodge: a decent pilot spots ~half of the rockets in time. */
  _aiDodge(p, a) {
    if (p.threat > 24 || p.rollCd > 0) { if (p.threat > 60) a.dodgeTry = null; return; }
    if (a.dodgeTry == null) a.dodgeTry = this.rand() < 0.5 * clamp(a.skill, 0.85, 1.1);
    if (a.dodgeTry) { p.input.roll = this.rand() < 0.5 ? -1 : 1; a.dodgeTry = false; }
  }

  /** When should an AI pilot fire its weapon? Each rule is "use it when it can actually land". */
  _aiWeapon(p, dt, a) {
    a.useT -= dt;
    if (p.wcd > 0 || a.useT > 0) return;
    const c = this.course, W = WEAPONS[p.weapon], dog = this.mode === 'dogfight';
    const near = (fn) => this.planes.some((o) => o !== p && !o.dead && !o.finished && fn(o));
    const ahead = (o, lo, hi) => { const g = c.gap(p.d, o.d) * p.dir; return g > lo && g < hi; };
    const inLane = (o, w) => Math.abs(o.lat - p.lat) < w && Math.abs(o.h - p.h) < w;
    let go = false;
    if (p.weapon === 'rocket') go = !!this.targetAhead(p, W.range * 0.8, 0.6);
    else if (p.weapon === 'flak') go = !!this.targetAhead(p, W.range * 1.1, 0.9);
    else if (p.weapon === 'mine') go = near((o) => ahead(o, -45, -6) && inLane(o, 6)) || (dog && near((o) => o.pos.distanceTo(p.pos) < 40 && o.underFire <= 0 && o.gunTarget === p.id));
    else if (p.weapon === 'emp') go = near((o) => o.pos.distanceTo(p.pos) < W.r * 0.85);
    else if (p.weapon === 'grapple') go = !!this.targetAhead(p, W.range * 0.9, 0.8) && !!near((o) => ahead(o, 20, W.range));
    else if (p.weapon === 'smoke') go = near((o) => ahead(o, -60, -8)) || (dog && p.underFire > 0);
    if (go) { p.input.fire = true; a.useT = 0.4 + this.rand() * 1.2; }
  }

  _aiDogfight(p, dt, a) {
    const c = this.course, inp = p.input, T = TUNE;
    a.laneT -= dt;
    // pick a target: whoever is shooting me, else the nearest rival roughly in front, else the nearest
    if (a.laneT <= 0 || !a.tgt || this.byId.get(a.tgt)?.dead) {
      a.laneT = 2 + this.rand() * 2;
      let best = null, bs = Infinity; const f = p.forward(this._af2 ??= new V());
      for (const o of this.planes) {
        if (o === p || o.dead) continue;
        const dx = o.pos.x - p.pos.x, dy = o.pos.y - p.pos.y, dz = o.pos.z - p.pos.z, d = Math.hypot(dx, dy, dz);
        const score = d * (1.6 - (dx * f.x + dy * f.y + dz * f.z) / d) * (o.id === p.lastBy && p.underFire > 0 ? 0.4 : 1) * (0.8 + this.rand() * 0.4);
        if (score < bs) { bs = score; best = o; }
      }
      a.tgt = best?.id ?? null;
    }
    const t = this.byId.get(a.tgt);
    let tx, ty, tz;
    if (t) { // lead pursuit: aim where the target will be
      const lead = Math.min(1.2, t.pos.distanceTo(p.pos) / 90), tf = t.forward(this._af3 ??= new V());
      tx = t.pos.x + tf.x * t.speed * lead; ty = t.pos.y + tf.y * t.speed * lead; tz = t.pos.z + tf.z * t.speed * lead;
    } else { const f = c.frame(p.d + p.dir * 40, this._af ??= {}); tx = f.P.x; ty = f.P.y + 16; tz = f.P.z; }
    // keep the target point inside the canyon so we do not chase into a wall
    const tl = c.locate(this._v1 ??= new V(tx, ty, tz).set(tx, ty, tz), p.hint, this._tl ??= {});
    const lim = tl.halfW - 6; if (Math.abs(tl.lat) > lim) { const k = (Math.abs(tl.lat) - lim) * Math.sign(tl.lat), r = c.R[tl.i]; tx -= r.x * k; tz -= r.z * k; }
    ty = clamp(ty, c.P[tl.i].y + 5, c.P[tl.i].y + tl.ceil - 5);
    for (const pl of c.pillars) { const g = c.gap(p.d, pl.d) * p.dir; if (g > 0 && g < 40 && Math.abs(p.lat - pl.lat) < pl.r + 4) { const r = c.R[p.hint]; const s = p.lat >= pl.lat ? 1 : -1; tx += r.x * s * 12; tz += r.z * s * 12; } }
    const dx = tx - p.pos.x, dy = ty - p.pos.y, dz = tz - p.pos.z, hd = Math.hypot(dx, dz);
    const err = angDiff(Math.atan2(-dx, -dz), p.yaw);
    inp.turn = clamp(-err * 2.2, -1, 1);
    inp.pitch = clamp(Math.atan2(dy, hd) * 2.4, -1, 1);
    inp.sharp = Math.abs(err) > 0.5;
    // jink when someone is on my tail
    if (p.underFire > 0 && this.rand() < 0.5) inp.turn = clamp(inp.turn + Math.sin(this.time * 3 + p.id) * 0.9, -1, 1);
    this._aiDodge(p, a);
    p.skill = a.skill;
    this._aiWeapon(p, dt, a);
  }

  /* ------------------------------------------------------------------ network mirrors */
  _puppet(p, dt) {
    p.prev.copy(p.pos); p.prevYaw = p.yaw; p.prevPitch = p.pitch; p.prevBank = p.bank;
    const n = p.net;
    if (n) {
      n.age += dt; const e = Math.min(0.25, n.age), k = Math.min(1, 12 * dt);
      const tx = n.x + n.vx * e, ty = n.y + n.vy * e, tz = n.z + n.vz * e, far = (tx - p.pos.x) ** 2 + (ty - p.pos.y) ** 2 + (tz - p.pos.z) ** 2 > 900;
      const q = far ? 1 : k;
      if (!far) { p.pos.x += n.vx * dt; p.pos.y += n.vy * dt; p.pos.z += n.vz * dt; } // dead-reckon with the owner's velocity, then ease out the remaining error (no steady lag)
      p.pos.x += (tx - p.pos.x) * q; p.pos.y += (ty - p.pos.y) * q; p.pos.z += (tz - p.pos.z) * q;
      p.yaw += angDiff(n.yaw, p.yaw) * q; p.pitch += (n.pitch - p.pitch) * q; p.bank += (n.bank - p.bank) * q; p.speed = n.speed;
    }
    for (const k of ['stun', 'shield', 'jam', 'blind', 'towed', 'inv', 'rollT']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt);
    this._locate(p);
    if (n?.d != null && p.inTunnel) p.d = wrap(n.d + n.speed * Math.min(0.25, n.age), this.course.length); // in a shortcut tunnel: use the owner's lap distance
  }

  _checkEnd(dt) {
    if (this.done || !this.referee) return;
    if (this.mode === 'dogfight') {
      const target = this.course.def.killTarget ?? 12;
      if (this.timeLeft <= 0 || this.planes.some((p) => p.kills >= target)) this.finish(this.rank().map((p) => p.id));
      return;
    }
    const humans = this.planes.filter((p) => p.human);
    const humansDone = humans.length > 0 && humans.every((p) => p.finished);
    if (humansDone && this.endTimer == null) this.endTimer = 6;
    if (this.endTimer != null) this.endTimer -= dt;
    if (this.planes.every((p) => p.finished) || (this.endTimer != null && this.endTimer <= 0) || this.raceTime > 600) this.finish(this.rank().map((p) => p.id));
  }
  finish(order) { this.done = true; this.results = order; this.state = 'DONE'; }
}
