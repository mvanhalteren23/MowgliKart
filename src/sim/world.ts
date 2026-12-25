import { ENEMIES, HEROES, noMods, type HeroDef } from './content';
import { pick, rand, range } from './rng';
import type { Elem, Enemy, EnemyId, HeroId, Input, Mods, PoolKind, Reaction, Rock, Tele, World } from './types';

export const DT = 1 / 60;
export const WAKE_NEED = 100;
const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);
const angDiff = (a: number, b: number) => Math.abs(((((a - b) % TAU) + TAU * 1.5) % TAU) - Math.PI);
const POOL_OF: Partial<Record<Elem, PoolKind>> = { fire: 'fire', water: 'water', frost: 'ice', storm: 'volt', sap: 'sap' };
const ELEM_OF: Record<PoolKind, Elem> = { fire: 'fire', water: 'water', ice: 'frost', volt: 'storm', sap: 'sap' };

export interface WorldSetup { seed: number; region: number; depth: number; night?: number; party: HeroId[]; mods?: Mods; hp?: number; wake?: number; revives?: number; waves: EnemyId[][]; elite?: boolean; active?: number; assist?: boolean }
export const maxHpFor = (m: Mods) => Math.round(100 + m.maxHp);

export function createWorld(s: WorldSetup): World {
  const mods = s.mods ?? noMods(), max = maxHpFor(mods);
  const w: World = {
    rng: s.seed >>> 0, time: 0, w: 860, h: 620, region: s.region, depth: s.depth, night: s.night ?? 0, assist: !!s.assist, party: s.party, active: s.active ?? 0, mods,
    p: { x: 430, y: 380, hp: Math.min(s.hp ?? max, max), max, face: 1, ang: 0, atk: 0, anim: 'idle', animT: 0, dash: 0, dvx: 0, dvy: 0, charges: 2 + mods.dashes, recharge: 0, inv: 0.6, swapCd: 0, skillCd: s.party.map(() => 0), spin: 0, wake: s.wake ?? 0, wakeT: 0, perfectCd: 0, vx: 0, vy: 0, combo: 0, revives: s.revives ?? 0, moving: false },
    foes: [], tele: [], shots: [], pools: [], coils: [], rocks: [], waves: s.waves, wave: 0, gap: 0.7, elite: !!s.elite, nextId: 1, hitSeq: 1, slow: 0,
    chain: 0, chainT: 0, best: 0, embers: 0, kills: 0, reacts: 0, perfects: 0, reactSeen: { steam: 0, arc: 0, freeze: 0, shatter: 0, inferno: 0, firestorm: 0, crack: 0 }, damageTaken: 0, state: 'fight', ev: [],
  };
  const arts: Rock['art'][] = s.region === 0 ? ['oak', 'pine', 'bush'] : s.region === 1 ? ['rune', 'pine', 'rune'] : ['rune'];
  for (let i = 0, tries = 0; i < 4 + Math.floor(rand(w) * 3) && tries < 60; tries++) {
    const x = range(w, 110, w.w - 110), y = range(w, 110, w.h - 80);
    if (dist(x, y, w.p.x, w.p.y) < 130 || w.rocks.some((r) => dist(r.x, r.y, x, y) < 150)) continue;
    w.rocks.push({ x, y, r: 20, art: pick(w, arts) }); i++;
  }
  return w;
}
export const hero = (w: World): HeroDef => HEROES[w.party[w.active]!];
export const alive = (w: World) => w.foes.filter((f) => f.hp > 0 && f.spawn <= 0);
export function nearest(w: World, x: number, y: number, max = 1e9, skip?: number[]): Enemy | undefined {
  let b: Enemy | undefined, bd = max;
  for (const f of w.foes) { if (f.hp <= 0 || f.spawn > 0 || skip?.includes(f.id)) continue; const d = dist(x, y, f.x, f.y) - f.r; if (d < bd) { bd = d; b = f; } }
  return b;
}

/* ── spawning ─────────────────────────────────────────────────────────── */
export const hpScale = (depth: number, night: number) => (1.3 + depth * 0.2 + depth * depth * 0.014) * (1 + night * 0.22);
export const dmgScale = (depth: number, night: number) => (0.85 + depth * 0.05) * (1 + night * 0.14);
export function spawn(w: World, def: EnemyId, x?: number, y?: number, elite = false): Enemy {
  const d = ENEMIES[def], boss = d.from === 99;
  if (x === undefined || y === undefined) {
    for (let i = 0; i < 12; i++) { x = range(w, 50, w.w - 50); y = range(w, 60, w.h - 40); if (dist(x, y, w.p.x, w.p.y) > 190) break; }
    if (boss) { x = w.w / 2; y = 150; }
  }
  const max = Math.round(d.hp * (boss ? 1 + w.night * 0.25 : hpScale(w.depth, w.night)) * (elite ? 2.6 : 1));
  const e: Enemy = { id: w.nextId++, def, x: x!, y: y!, vx: 0, vy: 0, hp: max, max, r: d.r * (elite ? 1.25 : 1), face: 1, wet: 0, burn: 0, sap: 0, frozen: 0, chill: 0, crack: 0, stun: 0, icd: 0, burnTick: 0, ai: range(w, 0.4, 1.3), mode: 'move', ang: rand(w) * TAU, step: 0, spawn: boss ? 1.4 : 0.75, elite, boss, flash: 0, hitId: 0, phase: 0 };
  w.foes.push(e); return e;
}

/* ── damage & chemistry ───────────────────────────────────────────────── */
function outMul(w: World, el: Elem): number {
  const m = w.mods; let k = 1 + m.dmg + m[el];
  if (m.lowHp && w.p.hp < w.p.max / 2) k += m.lowHp;
  if (m.chainDmg) k += Math.min(20, w.chain) * m.chainDmg;
  return Math.max(0.1, k);
}
function hurtFoe(w: World, e: Enemy, dmg: number, el: Elem, heavy = false, crit = false): void {
  if (e.hp <= 0 || e.spawn > 0) return;
  const d = ENEMIES[e.def];
  if (d.armor && e.crack <= 0 && e.frozen <= 0) dmg *= 1 - d.armor;
  if (d.immune === el) dmg *= 0.25;
  if (e.crack > 0) dmg *= 1.3;
  e.hp -= dmg; e.flash = 0.09;
  w.ev.push({ k: 'hit', x: e.x, y: e.y - e.r, dmg, crit, elem: el, heavy });
  if (w.mods.execute && !e.boss && e.hp > 0 && e.hp < e.max * w.mods.execute) e.hp = 0;
  if (e.hp <= 0) kill(w, e);
}
function kill(w: World, e: Enemy): void {
  e.hp = 0; w.kills++;
  const n = Math.round(ENEMIES[e.def].embers * (e.elite ? 4 : 1) * (1 + w.mods.embers) * (1 + w.night * 0.25) + rand(w) * 0.6);
  w.embers += n; if (n) w.ev.push({ k: 'ember', x: e.x, y: e.y, n });
  w.ev.push({ k: 'die', x: e.x, y: e.y, def: e.def, boss: e.boss });
  if (w.mods.killHeal) heal(w, w.mods.killHeal);
  if (e.burn > 0 && w.mods.spread >= 0.4) for (const f of w.foes) if (f !== e && f.hp > 0 && dist(f.x, f.y, e.x, e.y) < 110 * (1 + w.mods.spread * 0.4)) f.burn = Math.max(f.burn, 3);
  if (e.boss) { for (const f of w.foes) if (f !== e && f.hp > 0) { f.hp = 0; w.ev.push({ k: 'die', x: f.x, y: f.y, def: f.def, boss: false }); } w.tele = []; w.shots = w.shots.filter((s) => !s.foe); }
}
export function heal(w: World, n: number): void { if (w.p.hp <= 0) return; const b = w.p.hp; w.p.hp = Math.min(w.p.max, w.p.hp + n); if (w.p.hp - b >= 0.5) w.ev.push({ k: 'heal', n: w.p.hp - b }); }
function wakeUp(w: World, n: number): void { if (w.p.wakeT <= 0) w.p.wake = Math.min(WAKE_NEED, w.p.wake + n * (1 + w.mods.wakeGain)); }

function react(w: World, r: Reaction, x: number, y: number): number {
  w.chain++; w.chainT = 3; w.best = Math.max(w.best, w.chain); w.reacts++; w.reactSeen[r]++;
  wakeUp(w, 3.6);
  const m = w.mods;
  const rad = { steam: 92, arc: 150, freeze: 0, shatter: 95 * (1 + m.shatterR), inferno: 105 * (1 + m.infernoR), firestorm: 135 * (1 + m.spread * 0.6), crack: 0 }[r];
  w.ev.push({ k: 'react', r, x, y, rad, chain: w.chain });
  return rad;
}
const reactDmg = (w: World, base: number) => base * (1 + w.depth * 0.075) * (1 + w.mods.react + w.mods.dmg * 0.5 + Math.min(20, w.chain) * w.mods.chainDmg);
function burst(w: World, x: number, y: number, rad: number, dmg: number, el: Elem, fn?: (e: Enemy) => void, kb = 120): void {
  for (const f of [...w.foes]) {
    if (f.hp <= 0 || f.spawn > 0) continue; const d = dist(f.x, f.y, x, y); if (d > rad + f.r) continue;
    push(f, f.x - x, f.y - y, kb); hurtFoe(w, f, dmg, el, true); if (f.hp > 0) fn?.(f);
  }
}
function push(e: Enemy, dx: number, dy: number, n: number): void { const d = Math.hypot(dx, dy) || 1, k = n * (e.boss ? 0.08 : e.elite ? 0.4 : 1); e.vx += (dx / d) * k; e.vy += (dy / d) * k; }

/** Elements leave a mark; a second, different element sets the mark off. */
export function applyElem(w: World, e: Enemy, el: Elem): void {
  if (e.hp <= 0 || e.spawn > 0) return;
  const m = w.mods, ready = e.icd <= 0;
  const go = () => { e.icd = 0.35; if (ENEMIES[e.def].armor) e.crack = Math.max(e.crack, 5); };
  switch (el) {
    case 'fire':
      if (e.sap > 0 && ready) { go(); e.sap = 0; inferno(w, e.x, e.y); e.burn = 4; }
      else if (e.wet > 0 && ready) { go(); e.wet = 0; steam(w, e.x, e.y); }
      else if (e.frozen > 0) { e.frozen = 0; e.wet = 3; }
      else if (ENEMIES[e.def].immune !== 'fire') e.burn = Math.max(e.burn, 4);
      break;
    case 'water':
      if (e.burn > 0 && ready) { go(); e.burn = 0; steam(w, e.x, e.y); } else e.wet = 6;
      break;
    case 'storm':
      if (e.wet > 0 && ready) { go(); e.wet = Math.min(e.wet, 1.5); arc(w, e); }
      else if (e.sap > 0 && ready) { go(); e.sap = 0; inferno(w, e.x, e.y); }
      break;
    case 'frost':
      if (e.wet > 0 && ready) { go(); e.wet = 0; e.frozen = (e.boss ? 0.7 : 1.9) * (1 + m.freezeDur); if (!e.boss) dropTele(w, e); react(w, 'freeze', e.x, e.y); }
      else if (e.burn > 0 && ready) { go(); e.burn = 0; e.crack = 6; react(w, 'crack', e.x, e.y); hurtFoe(w, e, reactDmg(w, 18), 'frost', true); }
      else e.chill = 3;
      break;
    case 'wind':
      if (e.burn > 0 && ready) { go(); const r = react(w, 'firestorm', e.x, e.y); burst(w, e.x, e.y, r, reactDmg(w, 15), 'fire', (f) => { f.burn = Math.max(f.burn, 4); }, 60); }
      break;
    case 'sap':
      if (e.burn > 0 && ready) { go(); inferno(w, e.x, e.y); } else e.sap = 7;
      break;
    case 'stone': if (!e.boss) e.stun = Math.max(e.stun, 0.35); break;
  }
}
function steam(w: World, x: number, y: number): void { const r = react(w, 'steam', x, y); burst(w, x, y, r, reactDmg(w, 24), 'water'); if (w.mods.steamHeal) heal(w, w.mods.steamHeal); }
function inferno(w: World, x: number, y: number): void { const r = react(w, 'inferno', x, y); addPool(w, 'fire', x, y, 52, 2.6, false); burst(w, x, y, r, reactDmg(w, 30) * (1 + w.mods.infernoR * 0.6), 'fire', (f) => { f.burn = Math.max(f.burn, 3); }, 170); }
function arc(w: World, from: Enemy): void {
  react(w, 'arc', from.x, from.y); const seen = [from.id]; let cur = from; hurtFoe(w, from, reactDmg(w, 18), 'storm', true);
  for (let i = 0; i < 4 + w.mods.arcJumps; i++) { const n = nearest(w, cur.x, cur.y, 190, seen); if (!n) break; seen.push(n.id); w.ev.push({ k: 'arc', x: cur.x, y: cur.y - 14, x2: n.x, y2: n.y - 14 }); hurtFoe(w, n, reactDmg(w, 14), 'storm'); if (!n.boss) n.stun = Math.max(n.stun, 0.3); cur = n; }
}
const dropTele = (w: World, e: Enemy) => { w.tele = w.tele.filter((t) => t.owner !== e.id); e.mode = 'rest'; e.ai = 0.4; };

/** A landed hero hit: damage, true strikes, shatter, then the element's mark. */
function strike(w: World, e: Enemy, base: number, el: Elem, heavy: boolean, mult = 1): void {
  if (e.hp <= 0 || e.spawn > 0) return;
  const crit = rand(w) < 0.04 + w.mods.crit;
  let d = base * outMul(w, el) * mult * range(w, 0.92, 1.08) * (crit ? 2 + w.mods.critDmg : 1);
  if (e.frozen > 0 && el !== 'frost' && el !== 'water') {
    e.frozen = 0; e.chill = 2; e.icd = 0.35; const r = react(w, 'shatter', e.x, e.y), big = heavy ? 1.6 : 1; d *= 1.5 * big;
    burst(w, e.x, e.y, r, reactDmg(w, 26) * big * (1 + w.mods.shatterR * 0.6), 'frost', (f) => { f.chill = 2.5; }, 140);
  }
  hurtFoe(w, e, d, el, heavy, crit); applyElem(w, e, el); wakeUp(w, 0.16);
}

/* ── ground pools ─────────────────────────────────────────────────────── */
export function addPool(w: World, kind: PoolKind, x: number, y: number, r: number, t: number, foe: boolean): void {
  if (!foe) { r *= 1 + w.mods.poolR; t *= 1 + w.mods.poolDur; }
  x = clamp(x, 30, w.w - 30); y = clamp(y, 40, w.h - 20);
  for (const p of w.pools) {
    if (p.t <= 0 || dist(p.x, p.y, x, y) > p.r + r * 0.6) continue;
    const a = p.kind;
    if (a === kind && p.foe === foe) { p.t = Math.max(p.t, t); p.r = Math.max(p.r, r); return; }
    if (a === 'water' && kind === 'volt') { p.kind = 'volt'; p.t = Math.max(p.t, 3.5); return; }
    if (a === 'water' && kind === 'ice') { p.kind = 'ice'; p.t = Math.max(p.t, 5); return; }
    if ((a === 'sap' && (kind === 'fire' || kind === 'volt')) || (a === 'fire' && kind === 'sap')) { p.t = 0; inferno(w, p.x, p.y); if (kind === 'sap') return; }
    else if ((a === 'fire' && kind === 'water') || (a === 'water' && kind === 'fire')) { p.t = 0; steam(w, p.x, p.y); return; }
    else if (a === 'ice' && kind === 'fire') { p.kind = 'water'; p.t = 4; return; }
  }
  w.pools.push({ kind, x, y, r, t, foe, tick: 0.1 }); if (w.pools.length > 26) w.pools.shift();
}
function stepPools(w: World, dt: number): void {
  for (const p of w.pools) {
    p.t -= dt; p.tick -= dt; if (p.tick > 0 || p.t <= 0) continue; p.tick = 0.4;
    if (p.foe) { if (dist(p.x, p.y, w.p.x, w.p.y) < p.r * 0.85) hurtHero(w, 5 * dmgScale(w.depth, w.night), true); continue; }
    for (const f of [...w.foes]) if (f.hp > 0 && f.spawn <= 0 && ((f.x - p.x) / p.r) ** 2 + ((f.y - p.y) / (p.r * 0.62)) ** 2 < 1.15) {
      applyElem(w, f, ELEM_OF[p.kind]);
      if (p.kind === 'volt' || p.kind === 'fire') hurtFoe(w, f, 5 * outMul(w, ELEM_OF[p.kind]) * (1 + w.depth * 0.06), ELEM_OF[p.kind]);
    }
  }
  w.pools = w.pools.filter((p) => p.t > 0);
}

/* ── the hero ─────────────────────────────────────────────────────────── */
function hurtHero(w: World, dmg: number, quiet = false): void {
  const p = w.p; if (p.hp <= 0 || w.state !== 'fight') return;
  if (p.inv > 0 || p.wakeT > 0) {
    if (p.dash > 0 && p.perfectCd <= 0 && !quiet) {
      p.perfectCd = 0.9; w.slow = 0.55; w.perfects++; w.ev.push({ k: 'perfect' }); wakeUp(w, 9);
      if (w.mods.perfect) { heal(w, 4 * w.mods.perfect); burst(w, p.x, p.y, 120, 28 * outMul(w, 'stone'), 'stone'); }
    }
    return;
  }
  dmg *= Math.max(0.25, 1 - w.mods.armor) * (w.assist ? 0.5 : 1);
  p.hp -= dmg; w.damageTaken += dmg; if (!quiet) p.inv = 0.7; w.ev.push({ k: 'hurt', dmg });
  if (p.hp <= 0) {
    if (p.revives > 0) { p.revives--; p.hp = p.max * 0.5; p.inv = 2; w.ev.push({ k: 'revive' }); burst(w, p.x, p.y, 190, 50 * outMul(w, 'fire'), 'fire', undefined, 420); w.shots = w.shots.filter((s) => !s.foe); }
    else { p.hp = 0; w.state = 'dead'; w.ev.push({ k: 'dead' }); }
  }
}
function shoot(w: World, ang: number, h: HeroDef, dmg: number, speed: number, over: Partial<World['shots'][0]> = {}): void {
  w.shots.push({ x: w.p.x + Math.cos(ang) * 16, y: w.p.y - 12 + Math.sin(ang) * 16, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, r: 9, dmg, elem: h.elem, foe: false, life: (h.atk.range / speed) * 1.25, pierce: w.mods.pierce, hit: [], skill: false, poolT: 0, kind: h.id, ...over });
}
function meleeHit(w: World, ang: number, rng: number, arcW: number, dmg: number, h: HeroDef, heavy = false): number {
  let n = 0;
  for (const f of [...w.foes]) {
    if (f.hp <= 0 || f.spawn > 0) continue; const dx = f.x - w.p.x, dy = f.y - w.p.y, d = Math.hypot(dx, dy);
    if (d - f.r > rng || (d > f.r + 14 && angDiff(Math.atan2(dy, dx), ang) > arcW / 2)) continue;
    push(f, dx, dy, h.atk.kb ?? 60); strike(w, f, dmg, h.elem, heavy); n++;
  }
  return n;
}
function useSkill(w: World, ang: number): void {
  const h = hero(w), s = h.skill, p = w.p, k = 1 + w.mods.skillDmg, near = nearest(w, p.x, p.y);
  p.skillCd[w.active] = s.cd * Math.max(0.35, 1 - w.mods.skillCd); p.anim = 'skill'; p.animT = 0.45; p.inv = Math.max(p.inv, 0.18);
  w.ev.push({ k: 'skill', hero: h.id, x: p.x, y: p.y });
  switch (s.kind) {
    case 'crescent': shoot(w, ang, h, s.dmg * k, 340, { r: 34, life: 1.15, pierce: 99, skill: true, pool: 'fire', poolT: 0.05 }); break;
    case 'undertow': {
      const x = near ? near.x : p.x + Math.cos(ang) * 120, y = near ? near.y : p.y + Math.sin(ang) * 120;
      for (const f of w.foes) if (f.hp > 0 && f.spawn <= 0 && dist(f.x, f.y, x, y) < 190) push(f, x - f.x, y - f.y, Math.min(520, dist(f.x, f.y, x, y) * 5));
      for (const f of [...w.foes]) if (dist(f.x, f.y, x, y) < 190 + f.r) strike(w, f, s.dmg * k, 'water', false);
      addPool(w, 'water', x, y, 96, 7, false); break;
    }
    case 'strikes': { const t = alive(w).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y)); if (t.length) for (let i = 0; i < 6; i++) { const f = t[i % t.length]!; w.ev.push({ k: 'arc', x: f.x + range(w, -20, 20), y: f.y - 260, x2: f.x, y2: f.y }); strike(w, f, s.dmg * k, 'storm', true); addPool(w, 'volt', f.x, f.y, 26, 0.5, false); } break; }
    case 'volley': for (let i = -3; i <= 3; i++) shoot(w, ang + i * 0.16, h, s.dmg * k, 620, { pierce: 99, skill: true, life: 0.8 }); break;
    case 'sapburst': for (let i = -1; i <= 1; i++) { const a = ang + i * 0.7, x = p.x + Math.cos(a) * 105, y = p.y + Math.sin(a) * 105; addPool(w, 'sap', x, y, 58, 7, false); for (const f of [...w.foes]) if (dist(f.x, f.y, x, y) < 66 + f.r) { strike(w, f, s.dmg * k, 'sap', false); if (!f.boss) f.stun = Math.max(f.stun, 0.8); } } break;
    case 'blink': {
      const L = 175, x0 = p.x, y0 = p.y; p.x = clamp(p.x + Math.cos(ang) * L, 24, w.w - 24); p.y = clamp(p.y + Math.sin(ang) * L, 40, w.h - 16); p.inv = 0.4;
      for (const f of [...w.foes]) { const t = clamp(((f.x - x0) * (p.x - x0) + (f.y - y0) * (p.y - y0)) / (L * L), 0, 1); if (dist(f.x, f.y, x0 + (p.x - x0) * t, y0 + (p.y - y0) * t) < 40 + f.r) strike(w, f, s.dmg * k, 'frost', true); }
      for (let i = 0; i < 3; i++) addPool(w, 'ice', x0 + (p.x - x0) * (i / 2), y0 + (p.y - y0) * (i / 2), 40, 4, false); break;
    }
    case 'whirl': p.spin = 1.7; break;
    case 'coil': w.coils.push({ x: p.x, y: p.y, t: 6, cd: 0.1 }); if (w.coils.length > 3) w.coils.shift(); break;
    case 'slam': for (const f of [...w.foes]) if (dist(f.x, f.y, p.x, p.y) < 135 + f.r) { push(f, f.x - p.x, f.y - p.y, 300); strike(w, f, s.dmg * k, 'stone', true); if (!f.boss) f.stun = 1.4; } w.ev.push({ k: 'boom', x: p.x, y: p.y, r: 135, foe: false }); break;
  }
}
function stepHero(w: World, inp: Input, dt: number): void {
  const p = w.p, h = hero(w), m = w.mods;
  let mx = inp.mx, my = inp.my; const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  p.moving = ml > 0.15; p.inv -= dt; p.perfectCd -= dt; p.swapCd -= dt; p.atk -= dt; p.animT -= dt;
  if (p.animT <= 0) p.anim = 'idle';
  for (let i = 0; i < p.skillCd.length; i++) p.skillCd[i] = Math.max(0, p.skillCd[i]! - dt * (i === w.active ? 1 : 1.35));
  if (p.charges < 2 + m.dashes) { p.recharge += dt; if (p.recharge > 1.15) { p.recharge = 0; p.charges++; } }
  const near = nearest(w, p.x, p.y, 420);
  const aim = inp.ax !== undefined ? Math.atan2(inp.ay! - p.y, inp.ax - p.x) : near ? Math.atan2(near.y - p.y, near.x - p.x) : p.moving ? Math.atan2(my, mx) : p.ang;

  if (p.wakeT > 0) {                                     // the drake: untouchable, breathing the active hero's element
    p.wakeT -= dt; p.ang = p.moving ? Math.atan2(my, mx) : aim; p.x += mx * 270 * dt; p.y += my * 270 * dt; p.face = Math.cos(aim) < 0 ? -1 : 1; p.ang = aim; p.atk -= dt;
    if (p.atk <= 0) {
      p.atk = 0.2; const el = h.elem;
      for (const f of [...w.foes]) { const dx = f.x - p.x, dy = f.y - p.y; if (Math.hypot(dx, dy) < 210 + f.r && (angDiff(Math.atan2(dy, dx), aim) < 0.65 || Math.hypot(dx, dy) < 60)) strike(w, f, 15 + w.depth * 1.1, el, true); }
      const pk = POOL_OF[el]; if (pk && rand(w) < 0.5) addPool(w, pk, p.x + Math.cos(aim) * 130, p.y + Math.sin(aim) * 130, 44, 3, false);
    }
    if (p.wakeT <= 0) { p.wake = 0; p.inv = 1; w.ev.push({ k: 'wake', on: false }); }
  } else {
    if (inp.swap && p.swapCd <= 0 && w.party.length > 1) {
      w.active = (w.active + 1) % w.party.length; p.swapCd = 1.1 * Math.max(0.4, 1 - m.swapCd); p.atk = 0; p.spin = 0; p.inv = Math.max(p.inv, 0.25);
      const n = hero(w); w.ev.push({ k: 'swap', hero: n.id }); let hit = 0;
      for (const f of [...w.foes]) if (f.hp > 0 && f.spawn <= 0 && dist(f.x, f.y, p.x, p.y) < 98 + f.r) { hit++; push(f, f.x - p.x, f.y - p.y, 140); strike(w, f, 15 * (1 + m.swapDmg), n.elem, n.atk.heavy ?? false); }
      if (hit && m.swapHeal) heal(w, m.swapHeal); return;
    }
    if (inp.wake && p.wake >= WAKE_NEED) { p.wakeT = 5.5 + m.wakeDur; p.spin = 0; p.atk = 0; w.ev.push({ k: 'wake', on: true }); burst(w, p.x, p.y, 170, 40, h.elem, undefined, 420); return; }
    if (inp.dash && p.charges > 0 && p.dash <= 0) {
      const a = p.moving ? Math.atan2(my, mx) : aim + Math.PI; p.charges--; p.dash = 0.19; p.dvx = Math.cos(a) * 640; p.dvy = Math.sin(a) * 640; p.inv = Math.max(p.inv, 0.3); w.ev.push({ k: 'dash' }); w.hitSeq++;
      if (m.dashPool && POOL_OF[h.elem]) addPool(w, POOL_OF[h.elem]!, p.x, p.y, 40, 4, false);
    }
    if (p.dash > 0) {
      p.dash -= dt; p.x += p.dvx * dt; p.y += p.dvy * dt;
      if (m.dashDmg) for (const f of [...w.foes]) if (f.hitId !== w.hitSeq && dist(f.x, f.y, p.x, p.y) < 30 + f.r) { f.hitId = w.hitSeq; strike(w, f, m.dashDmg, h.elem, false); }
    } else {
      const sp = 172 * (1 + m.speed) * (p.atk > 0 && h.atk.kind === 'arc' ? 0.82 : 1); p.vx += (mx * sp - p.vx) * Math.min(1, dt * 16); p.vy += (my * sp - p.vy) * Math.min(1, dt * 16); p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.moving && p.anim === 'idle' && Math.abs(mx) > 0.1) p.face = mx < 0 ? -1 : 1;
      if (p.spin > 0) {
        p.spin -= dt; p.anim = 'attack'; p.animT = 0.1; p.face = Math.floor(p.spin * 9) % 2 ? 1 : -1;
        if (p.atk <= 0) { p.atk = 0.17; w.ev.push({ k: 'swing', hero: h.id, ang: p.spin * 14 }); meleeHit(w, 0, 96, TAU, h.skill.dmg * (1 + m.skillDmg), h); }
      } else if (inp.skill && p.skillCd[w.active]! <= 0 && w.state === 'fight') { p.ang = aim; p.face = Math.cos(aim) < 0 ? -1 : 1; useSkill(w, aim); }
      else if (inp.attack && p.atk <= 0) {
        p.ang = aim; p.face = Math.cos(aim) < 0 ? -1 : 1; p.combo = (p.combo + 1) % 3; p.anim = 'attack';
        const third = p.combo === 0, A = h.atk; p.atk = A.cd / (1 + m.atkRate); p.animT = Math.min(0.26, p.atk + 0.04); w.ev.push({ k: 'swing', hero: h.id, ang: aim });
        if (A.kind === 'arc') { if (near && dist(near.x, near.y, p.x, p.y) - near.r > 26) { p.vx += Math.cos(aim) * 110; p.vy += Math.sin(aim) * 110; } meleeHit(w, aim, A.range * (1 + m.shots * 0.18), A.arc!, A.dmg * (third ? 1.5 : 1), h, A.heavy || third); }
        else if (A.kind === 'bolt') { const n = 1 + m.shots + (third ? 1 : 0); for (let i = 0; i < n; i++) shoot(w, aim + (i - (n - 1) / 2) * 0.13, h, A.dmg, A.speed!); }
        else { let cur = nearest(w, p.x, p.y, A.range + 40), px = p.x, py = p.y - 14; const seen: number[] = []; for (let i = 0; i < 2 + m.shots + (third ? 1 : 0) && cur; i++) { seen.push(cur.id); w.ev.push({ k: 'arc', x: px, y: py, x2: cur.x, y2: cur.y - 12 }); const c = cur; px = c.x; py = c.y - 12; strike(w, c, A.dmg * (i ? 0.75 : 1), 'storm', false); cur = nearest(w, c.x, c.y, 150, seen); } }
      }
    }
  }
  if (p.wakeT <= 0) for (const r of w.rocks) { const d = dist(p.x, p.y, r.x, r.y), min = r.r + 9; if (d < min && d > 0) { p.x = r.x + ((p.x - r.x) / d) * min; p.y = r.y + ((p.y - r.y) / d) * min; } }
  p.x = clamp(p.x, 24, w.w - 24); p.y = clamp(p.y, 44, w.h - 14);
}

/* ── enemies ──────────────────────────────────────────────────────────── */
const tele = (w: World, e: Enemy, t: Partial<Tele> & Pick<Tele, 'shape' | 'dur'>, dmgK = 1) => { w.tele.push({ x: e.x, y: e.y, r: 60, ang: 0, w: 30, t: 0, owner: e.id, dmg: ENEMIES[e.def].dmg * (e.boss ? 1 + w.night * 0.14 : dmgScale(w.depth, w.night)) * dmgK, ...t }); };
const orb = (w: World, e: Enemy, a: number, sp: number, k = 0.8, r = 9) => { w.shots.push({ x: e.x, y: e.y - 14, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r, dmg: ENEMIES[e.def].dmg * (e.boss ? 1 + w.night * 0.14 : dmgScale(w.depth, w.night)) * k, elem: 'storm', foe: true, life: 4, pierce: 0, hit: [], skill: false, poolT: 0, kind: 'orb' }); };
function wind(e: Enemy, t: number, ang: number): void { e.mode = 'wind'; e.ai = t; e.ang = ang; }

function stepFoe(w: World, e: Enemy, dt: number): void {
  if (e.hp <= 0) return;
  if (e.spawn > 0) { e.spawn -= dt; return; }
  const d = ENEMIES[e.def], p = w.p;
  e.flash -= dt; e.icd -= dt; e.wet -= dt; e.sap -= dt; e.chill -= dt; e.crack -= dt;
  if (e.burn > 0) { e.burn -= dt; e.burnTick -= dt; if (e.burnTick <= 0) { e.burnTick = 0.5; hurtFoe(w, e, 4 * (1 + w.mods.burn + w.mods.fire) * (1 + w.depth * 0.07) * (e.boss ? 1.5 : 1), 'fire'); if (e.hp <= 0) return; } }
  e.x += e.vx * dt; e.y += e.vy * dt; const fr = Math.exp(-dt * (e.mode === 'act' ? 0 : 7)); e.vx *= fr; e.vy *= fr;
  if (e.frozen > 0) { e.frozen -= dt; if (!e.boss) return; }
  if (e.stun > 0 && !e.boss) { e.stun -= dt; if (e.mode !== 'act') return; }
  const dx = p.x - e.x, dy = p.y - e.y, D = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), slow = (e.chill > 0 ? 0.62 : 1) * (e.sap > 0 ? 0.6 : 1) * (e.boss ? 1 : 1);
  const spd = d.speed * Math.max(e.boss ? 0.8 : 0.3, slow) * (e.elite ? 1.12 : 1) * (1 + w.night * 0.04);
  if (e.mode !== 'act') e.face = dx < 0 ? -1 : 1;
  e.ai -= dt * (e.mode === 'move' ? Math.max(0.5, slow) : 1);
  const go = (ang: number, k = 1) => { e.x += Math.cos(ang) * spd * k * dt; e.y += Math.sin(ang) * spd * k * dt; };
  if (e.boss) stepBoss(w, e, dt, D, a, go);
  else if (e.mode === 'rest') { if (e.ai <= 0) { e.mode = 'move'; e.ai = range(w, 0.3, 0.9); } }
  else switch (e.def) {
    case 'hound':
      if (e.mode === 'move') { if (D > 150) go(a); else go(a + 1.35 * (e.id % 2 ? 1 : -1), 0.8); if (e.ai <= 0 && D < 190) { wind(e, 0.5, a); tele(w, e, { shape: 'line', dur: 0.5, r: 175, w: 28, ang: a, dmg: 0 }); } }
      else if (e.mode === 'wind') { if (e.ai <= 0) { e.mode = 'act'; e.ai = 0.3; e.vx = Math.cos(e.ang) * 560; e.vy = Math.sin(e.ang) * 560; } }
      else { if (D < e.r + 13) hurtHero(w, d.dmg * dmgScale(w.depth, w.night)); if (e.ai <= 0) { e.mode = 'rest'; e.ai = 0.75; e.vx *= 0.1; e.vy *= 0.1; } }
      break;
    case 'snuffer':
      if (e.mode === 'move') { if (D < 150) go(a + Math.PI, 0.9); else if (D > 250) go(a); else go(a + 1.57 * (e.id % 2 ? 1 : -1), 0.6); if (e.ai <= 0 && D < 340) wind(e, 0.55, a); }
      else if (e.ai <= 0) { const n = e.elite ? 5 : w.depth > 7 ? 3 : 1; for (let i = 0; i < n; i++) orb(w, e, a + (i - (n - 1) / 2) * 0.28, 175); e.mode = 'rest'; e.ai = 1.3; }
      break;
    case 'gloom':
      if (e.mode === 'move') { go(a + Math.sin(w.time * 2 + e.id) * 0.7); if (D < 74 && e.ai <= 0.6) { wind(e, 0.6, a); tele(w, e, { shape: 'circle', dur: 0.6, r: 82 }); } }
      else if (e.ai <= 0) { e.mode = 'rest'; e.ai = 1.1; }
      break;
    case 'shell':
      if (e.mode === 'move') { go(a); if (D < 92 && e.ai <= 0) { wind(e, 0.75, a); tele(w, e, { shape: 'circle', dur: 0.75, r: 88, x: e.x + Math.cos(a) * 34, y: e.y + Math.sin(a) * 34 }); } }
      else if (e.ai <= 0) { e.mode = 'rest'; e.ai = 1.2; }
      break;
    case 'warden':
      if (e.mode === 'move') { go(a); if (D < 104 && e.ai <= 0) { wind(e, 0.72, a); tele(w, e, { shape: 'cone', dur: 0.72, r: 125, ang: a, w: 1.9 }); } }
      else if (e.ai <= 0) { if (e.step++ % 2 === 0 && D < 170) { wind(e, 0.5, a); tele(w, e, { shape: 'cone', dur: 0.5, r: 125, ang: a, w: 1.9 }); } else { e.mode = 'rest'; e.ai = 1.2; } }
      break;
    case 'brute':
      if (e.mode === 'move') { go(a); if (D < 210 && e.ai <= 0) { wind(e, 0.7, a); tele(w, e, { shape: 'line', dur: 0.7, r: 215, w: 46, ang: a, pool: 'fire' }); } }
      else if (e.ai <= 0) { e.mode = 'rest'; e.ai = 1.5; }
      break;
  }
  if (!(e.mode === 'act')) for (const r of w.rocks) { if (e.def === 'gloom' || e.boss) break; const q = dist(e.x, e.y, r.x, r.y), min = r.r + e.r * 0.6; if (q < min && q > 0) { e.x = r.x + ((e.x - r.x) / q) * min; e.y = r.y + ((e.y - r.y) / q) * min; } }
  e.x = clamp(e.x, 26, w.w - 26); e.y = clamp(e.y, 46, w.h - 14);
}
function stepBoss(w: World, e: Enemy, dt: number, D: number, a: number, go: (a: number, k?: number) => void): void {
  const f = e.hp / e.max, ph = f < 0.33 ? 2 : f < 0.66 ? 1 : 0, fast = 1 - ph * 0.13;
  if (ph > e.phase) { e.phase = ph; w.ev.push({ k: 'phase', def: e.def }); w.tele = w.tele.filter((t) => t.owner !== e.id); e.mode = 'rest'; e.ai = 0.9; e.vx = e.vy = 0; const adds: EnemyId[] = e.def === 'briar' ? ['hound', 'hound'] : e.def === 'priest' ? ['gloom', 'gloom', 'snuffer'] : ['brute', 'hound', 'hound']; adds.forEach((x) => spawn(w, x)); return; }
  if (e.mode === 'move') { if (e.def === 'priest') { if (D < 170) go(a + Math.PI); else go(a + 1.4, 0.7); } else if (D > 70) go(a); if (e.ai <= 0) choose(); return; }
  if (e.mode === 'rest') { if (e.ai <= 0) { e.mode = 'move'; e.ai = range(w, 0.35, 0.8) * fast; } return; }
  if (e.mode === 'act') { if (D < e.r + 14) hurtHero(w, ENEMIES[e.def].dmg * (1 + w.night * 0.14)); if (e.ai <= 0) { e.vx = e.vy = 0; if (e.step > 0) { e.step--; charge(); } else { e.mode = 'rest'; e.ai = 1.25 * fast; } } return; }
  if (e.ai <= 0) { if (e.step >= 100) { e.mode = 'act'; e.ai = 0.42; e.step -= 100; e.vx = Math.cos(e.ang) * 760; e.vy = Math.sin(e.ang) * 760; } else { e.mode = 'rest'; e.ai = 1.05 * fast; } }
  else if (e.def === 'priest' && e.step === 1) { if (Math.floor(e.ai / 0.13) !== Math.floor((e.ai + dt) / 0.13)) { e.ang += 0.39; for (let i = 0; i < 2 + ph; i++) orb(w, e, e.ang + (i * TAU) / (2 + ph), 150, 0.7); } }

  function charge(): void { const an = Math.atan2(w.p.y - e.y, w.p.x - e.x), t = 0.58 * fast; wind(e, t, an); e.step += 100; tele(w, e, { shape: 'line', dur: t, r: 340, w: 64, ang: an, dmg: 0 }); }
  function choose(): void {
    const r = rand(w), P = w.p; e.step = 0;
    if (e.def === 'briar') {
      if (r < 0.5) { e.step = ph; charge(); }
      else if (r < 0.8 || D < 100) { wind(e, 0.8 * fast, a); tele(w, e, { shape: 'circle', dur: 0.8 * fast, r: 128 }); }
      else { wind(e, 1, a); for (let i = 0; i < 4 + ph * 2; i++) tele(w, e, { shape: 'circle', dur: 0.8 + i * 0.12, r: 50, x: clamp(P.x + range(w, -130, 130), 40, w.w - 40), y: clamp(P.y + range(w, -110, 110), 60, w.h - 30) }, 0.8); }
    } else if (e.def === 'priest') {
      if (r < 0.36) { e.step = 1; wind(e, 1.5 + ph * 0.4, rand(w) * TAU); }
      else if (r < 0.68) { wind(e, 1.1, a); for (let i = 0; i < 6 + ph * 2; i++) tele(w, e, { shape: 'circle', dur: 0.85 + i * 0.13, r: 54, x: clamp(P.x + (i ? range(w, -170, 170) : 0), 40, w.w - 40), y: clamp(P.y + (i ? range(w, -140, 140) : 0), 60, w.h - 30) }, 0.85); }
      else if (r < 0.84) { e.x = clamp(P.x + (rand(w) < 0.5 ? -1 : 1) * 210, 60, w.w - 60); e.y = clamp(P.y + range(w, -90, 90), 80, w.h - 40); w.ev.push({ k: 'boom', x: e.x, y: e.y, r: 60, foe: true }); wind(e, 0.65, a); for (let i = 0; i < 9 + ph * 3; i++) orb(w, e, (i * TAU) / (9 + ph * 3), 125, 0.7); }
      else { wind(e, 0.7, a); spawn(w, 'gloom'); if (ph) spawn(w, 'gloom'); }
    } else {
      if (r < 0.3) { wind(e, 0.95 * fast, a); for (let i = -1; i <= 1; i++) tele(w, e, { shape: 'line', dur: 0.95 * fast, r: 560, w: 52, ang: a + i * (0.42 - ph * 0.04), pool: ph ? 'fire' : undefined }); }
      else if (r < 0.52) { e.step = 1 + ph; charge(); }
      else if (r < 0.72 || D < 90) { wind(e, 0.85 * fast, a); tele(w, e, { shape: 'circle', dur: 0.85 * fast, r: 155 }); }
      else { wind(e, 1.3, a); for (let i = 0; i < 9 + ph * 3; i++) tele(w, e, { shape: 'circle', dur: 0.8 + i * 0.13, r: 58, x: i % 3 ? range(w, 50, w.w - 50) : clamp(P.x + range(w, -40, 40), 40, w.w - 40), y: i % 3 ? range(w, 70, w.h - 40) : clamp(P.y + range(w, -40, 40), 60, w.h - 30), pool: i % 4 === 0 ? 'fire' : undefined }, 0.85); }
    }
  }
}
export function teleHits(t: Tele, x: number, y: number, pad = 8): boolean {
  const dx = x - t.x, dy = y - t.y, d = Math.hypot(dx, dy);
  if (t.shape === 'circle') return d < t.r + pad * 0.5;
  if (t.shape === 'cone') return d < t.r + pad && (d < 20 || angDiff(Math.atan2(dy, dx), t.ang) < t.w / 2);
  const along = dx * Math.cos(t.ang) + dy * Math.sin(t.ang), off = Math.abs(-dx * Math.sin(t.ang) + dy * Math.cos(t.ang));
  return along > -10 && along < t.r + pad && off < t.w / 2 + pad;
}

/* ── one tick ─────────────────────────────────────────────────────────── */
export function step(w: World, inp: Input): void {
  w.time += DT; if (w.state === 'dead') return;
  w.slow -= DT; const edt = w.slow > 0 ? DT * 0.3 : DT;
  if (w.chainT > 0) { w.chainT -= DT; if (w.chainT <= 0) w.chain = 0; }
  stepHero(w, inp, DT);
  for (const f of [...w.foes]) stepFoe(w, f, edt);
  for (let i = 0; i < w.foes.length; i++) for (let j = i + 1; j < w.foes.length; j++) { const a = w.foes[i]!, b = w.foes[j]!; if (a.hp <= 0 || b.hp <= 0) continue; const d = dist(a.x, a.y, b.x, b.y), min = (a.r + b.r) * 0.85; if (d < min && d > 0.01) { const k = (min - d) * 0.25, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d; if (!a.boss) { a.x -= ux * k; a.y -= uy * k; } if (!b.boss) { b.x += ux * k; b.y += uy * k; } } }
  for (const t of w.tele) { t.t += edt; if (t.t >= t.dur) { if (t.dmg > 0) { w.ev.push({ k: 'boom', x: t.shape === 'circle' ? t.x : t.x + Math.cos(t.ang) * t.r * 0.5, y: t.shape === 'circle' ? t.y : t.y + Math.sin(t.ang) * t.r * 0.5, r: t.shape === 'circle' ? t.r : t.w, foe: true }); if (teleHits(t, w.p.x, w.p.y)) hurtHero(w, t.dmg); if (t.pool) for (let i = t.shape === 'line' ? 1 : 0; i <= (t.shape === 'line' ? 3 : 0); i++) addPool(w, t.pool, t.x + Math.cos(t.ang) * t.r * i * 0.3, t.y + Math.sin(t.ang) * t.r * i * 0.3, 40, 3.2, true); } } }
  w.tele = w.tele.filter((t) => t.t < t.dur);
  for (const s of w.shots) {
    const dt = s.foe ? edt : DT; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    if (s.pool) { s.poolT -= dt; if (s.poolT <= 0) { s.poolT = 0.17; addPool(w, s.pool, s.x, s.y + 12, 34, 2.4, false); } }
    if (s.foe) { if (dist(s.x, s.y, w.p.x, w.p.y - 10) < s.r + 10) { hurtHero(w, s.dmg); s.life = 0; } }
    else for (const f of w.foes) if (f.hp > 0 && f.spawn <= 0 && !s.hit.includes(f.id) && dist(s.x, s.y, f.x, f.y - 10) < s.r + f.r) { s.hit.push(f.id); push(f, s.vx, s.vy, HEROES[s.kind as HeroId]?.atk.kb ?? 40); strike(w, f, s.dmg, s.elem, s.skill); if (s.pierce-- <= 0) { s.life = 0; break; } }
    if (s.x < 0 || s.y < 0 || s.x > w.w || s.y > w.h) s.life = 0;
  }
  w.shots = w.shots.filter((s) => s.life > 0);
  for (const c of w.coils) { c.t -= DT; c.cd -= DT; if (c.cd <= 0) { c.cd = 0.5; const seen: number[] = []; for (let i = 0; i < 3; i++) { const n = nearest(w, c.x, c.y, 170, seen); if (!n) break; seen.push(n.id); w.ev.push({ k: 'arc', x: c.x, y: c.y - 30, x2: n.x, y2: n.y - 12 }); strike(w, n, HEROES.pim.skill.dmg * (1 + w.mods.skillDmg), 'storm', false); } } }
  w.coils = w.coils.filter((c) => c.t > 0);
  stepPools(w, DT);
  w.foes = w.foes.filter((f) => f.hp > 0);
  if (w.state === 'fight' && !w.foes.length) {
    w.gap -= DT;
    if (w.gap <= 0) {
      if (w.wave < w.waves.length) { const wv = w.waves[w.wave++]!; wv.forEach((e, i) => spawn(w, e, undefined, undefined, w.elite && w.wave === w.waves.length && i === 0)); const boss = wv.some((e) => ENEMIES[e].from === 99); w.ev.push({ k: 'wave', n: w.wave, of: w.waves.length }); if (boss) w.ev.push({ k: 'warn', boss }); w.gap = 0.8; }
      else { w.state = 'clear'; w.shots = []; w.tele = []; w.pools = w.pools.filter((p) => !p.foe); if (w.mods.roomHeal) heal(w, w.mods.roomHeal); w.ev.push({ k: 'clear' }); }
    }
  }
}
