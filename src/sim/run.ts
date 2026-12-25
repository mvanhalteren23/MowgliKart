import { BOONS, BOON, ENEMIES, FEATS, HEROES, LANTERNS, REGIONS, addMods, noMods, type Boon } from './content';
import { hash, pick, rand } from './rng';
import type { Elem, EnemyId, HeroId, Mods, World } from './types';
import { createWorld, maxHpFor } from './world';

/** A run: 3 regions × (4 rooms + a boss). Plain JSON, so it can be saved between any two rooms. */
export type DoorKind = Elem | 'any' | 'spring' | 'embers' | 'elite' | 'boss';
export interface Door { kind: DoorKind }
export interface Run {
  seed: number; rng: number; daily: string | null; night: number; region: number; room: number; depth: number; party: HeroId[]; active: number; boons: Record<string, number>; hp: number; wake: number; revives: number; embers: number;
  door: Door; kills: number; best: number; reacts: number; perfects: number; seen: Record<string, number>; bosses: number; time: number; cleanBoss: boolean; rerolls: number; over: null | 'won' | 'lost'; pending: 'fight' | 'boon' | 'doors';
}
export const ROOMS = 4;
export interface Save {
  v: 1; embers: number; lanterns: Record<string, number>; heroes: HeroId[]; party: HeroId[]; feats: string[]; run: Run | null; scene: number; runs: number; wins: number; night: number; nightMax: number; kills: number; bestTime: number; bestDepth: number;
  daily: { day: string; score: number } | null; seenTut: boolean; opt: { music: number; sfx: number; shake: boolean; assist: boolean };
}
export const freshSave = (): Save => ({ v: 1, embers: 0, lanterns: {}, heroes: ['kael', 'orla'], party: ['orla', 'kael'], feats: [], run: null, scene: 0, runs: 0, wins: 0, night: 0, nightMax: 0, kills: 0, bestTime: 0, bestDepth: 0, daily: null, seenTut: false, opt: { music: 0.6, sfx: 0.8, shake: true, assist: false } });
/** Accepts anything (old, partial, corrupt) and always returns a usable save. */
export function parseSave(text: string | null): Save {
  const f = freshSave(); if (!text) return f;
  try {
    const s = JSON.parse(text) as Partial<Save>; if (!s || typeof s !== 'object' || s.v !== 1) return f;
    const out = { ...f, ...s, opt: { ...f.opt, ...s.opt } };
    out.heroes = [...new Set([...f.heroes, ...(Array.isArray(s.heroes) ? s.heroes : [])])].filter((h) => h in HEROES);
    out.party = (Array.isArray(s.party) ? s.party : []).filter((h) => out.heroes.includes(h)).slice(0, 2); if (new Set(out.party).size < 2) out.party = f.party;
    if (!Number.isFinite(out.embers) || out.embers < 0) out.embers = 0;
    if (out.run && (!Array.isArray(out.run.party) || !out.run.party.every((h) => h in HEROES) || !Number.isFinite(out.run.hp) || out.run.over)) out.run = null;
    if (out.run) out.run.boons = Object.fromEntries(Object.entries(out.run.boons ?? {}).filter(([k]) => k in BOON));
    return out;
  } catch { return f; }
}
export function metaMods(s: Pick<Save, 'lanterns'>): Mods { const m = noMods(); for (const l of LANTERNS) addMods(m, l.mods, Math.min(l.max, s.lanterns[l.id] ?? 0)); return m; }
export function runMods(s: Pick<Save, 'lanterns'>, r: Run): Mods { const m = metaMods(r.daily ? { lanterns: {} } : s); for (const id in r.boons) addMods(m, BOON[id]!.mods, r.boons[id]); return m; }
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function startRun(s: Save, seed: number, daily: string | null = null): Run {
  const g = { rng: seed >>> 0 }; let party = [...s.party];
  if (daily) { const all = Object.keys(HEROES) as HeroId[]; const a = pick(g, all); party = [a, pick(g, all.filter((h) => HEROES[h].elem !== HEROES[a].elem))]; }
  const r: Run = { seed, rng: g.rng, daily, night: daily ? 0 : s.night, region: 0, room: 0, depth: 0, party, active: 0, boons: {}, hp: 0, wake: 0, revives: 0, embers: 0, door: { kind: 'any' }, kills: 0, best: 0, reacts: 0, perfects: 0, seen: {}, bosses: 0, time: 0, cleanBoss: false, rerolls: 1, over: null, pending: 'fight' };
  const m = runMods(s, r); r.hp = maxHpFor(m); r.revives = m.revive; return r;
}
export function makeWaves(r: Run): EnemyId[][] {
  if (r.door.kind === 'boss') return [[REGIONS[r.region]!.boss]];
  const pool = (Object.keys(ENEMIES) as EnemyId[]).filter((e) => ENEMIES[e].from <= r.depth), n = r.depth === 0 ? 2 : r.depth < 5 ? 2 : 3, out: EnemyId[][] = [];
  for (let i = 0; i < n; i++) { let b = 3 + r.depth * 0.55 + i * 0.7 + r.night * 0.5; const wv: EnemyId[] = []; while (b > 0.6 && wv.length < 9) { const e = pick(r, pool); if (ENEMIES[e].cost > b + 0.6) { wv.push('hound'); b -= 1; } else { wv.push(e); b -= ENEMIES[e].cost; } } out.push(wv); }
  return out;
}
export function enterRoom(s: Save, r: Run): World {
  r.pending = 'fight';
  return createWorld({ seed: hash(`${r.seed}:${r.depth}:${r.door.kind}`), region: r.region, depth: r.depth, night: r.night, party: r.party, active: r.active, mods: runMods(s, r), hp: r.hp, wake: r.wake, revives: r.revives, waves: makeWaves(r), elite: r.door.kind === 'elite', assist: s.opt.assist });
}
/** Fold a finished fight back into the run. */
export function leaveRoom(r: Run, w: World): void {
  r.hp = w.p.hp; r.wake = w.p.wakeT > 0 ? 0 : w.p.wake; r.revives = w.p.revives; r.active = w.active; r.embers += w.embers + (r.door.kind === 'embers' && w.state === 'clear' ? 14 + r.depth * 2 : 0); r.kills += w.kills; r.best = Math.max(r.best, w.best); r.reacts += w.reacts; r.perfects += w.perfects; r.time += w.time;
  for (const k in w.reactSeen) r.seen[k] = (r.seen[k] ?? 0) + w.reactSeen[k as keyof World['reactSeen']];
  if (w.state === 'dead') { r.over = 'lost'; return; }
  if (r.door.kind === 'boss') { r.bosses++; if (w.damageTaken === 0) r.cleanBoss = true; if (r.region === REGIONS.length - 1) { r.over = 'won'; return; } r.hp = Math.min(maxHpOf(w), r.hp + maxHpOf(w) * 0.35); }
  r.pending = 'boon';
}
const maxHpOf = (w: World) => w.p.max;

export function boonChoices(r: Run, luck: number, n = 3): Boon[] {
  const elems = r.party.map((h) => HEROES[h].elem), want = r.door.kind, rare = want === 'elite' || want === 'boss', out: Boon[] = [];
  const ok = BOONS.filter((b) => (r.boons[b.id] ?? 0) < b.max && (b.need ? b.need.every((e) => elems.includes(e)) : !(['fire', 'water', 'frost', 'storm', 'wind', 'sap', 'stone'] as string[]).includes(b.tag) || elems.includes(b.tag as Elem)));
  for (let i = 0; i < n; i++) {
    const left = ok.filter((b) => !out.includes(b)); if (!left.length) break;
    const wt = (b: Boon) => [rare ? 1 : 10, 4 * (1 + luck * 2) * (rare ? 2 : 1), 1.1 * (1 + luck * 3) * (rare ? 3.5 : 1)][b.rar]! * (b.need ? 3 : 1) * (i === 0 && b.tag === want ? 40 : b.tag === want ? 3 : 1);
    let t = left.reduce((a, b) => a + wt(b), 0) * rand(r); out.push(left.find((b) => (t -= wt(b)) <= 0) ?? left[left.length - 1]!);
  }
  return out;
}
export function takeBoon(s: Save, r: Run, id: string | null): void {
  if (id) { r.boons[id] = (r.boons[id] ?? 0) + 1; const h = BOON[id]!.mods.maxHp; if (h) r.hp += h; } else r.embers += 8;
  r.hp = Math.min(r.hp, maxHpFor(runMods(s, r)));
  if (r.door.kind === 'boss') { r.region++; r.room = 0; } else r.room++;
  r.depth++; r.pending = 'doors';
}
export function doorChoices(r: Run): Door[] {
  if (r.room >= ROOMS) return [{ kind: 'boss' }];
  const g = { rng: hash(`${r.seed}:door:${r.depth}`) }, el = r.party.map((h) => HEROES[h].elem), kinds: DoorKind[] = [...new Set<DoorKind>([...el, 'any'])], extra: DoorKind[] = [];
  if (r.depth >= 2) extra.push('elite'); if (r.room >= 1) extra.push('spring'); extra.push('embers');
  const a = pick(g, kinds), bb = pick(g, extra), c = pick(g, [...kinds, ...extra].filter((k) => k !== a && k !== bb));
  return [a, bb, c].map((kind) => ({ kind }));
}
/** Springs are a breather: no fight, straight to the next fork. */
export function chooseDoor(s: Save, r: Run, d: Door): 'fight' | 'rest' {
  r.door = d;
  if (d.kind === 'spring') { const max = maxHpFor(runMods(s, r)); r.hp = Math.min(max, r.hp + max * 0.4); r.room++; r.depth++; r.pending = 'doors'; return 'rest'; }
  r.pending = 'fight'; return 'fight';
}
export const score = (r: Run) => r.kills * 10 + r.best * 40 + r.reacts * 3 + r.bosses * 500 + (r.over === 'won' ? Math.max(0, 3000 - Math.round(r.time) * 2) : 0);

/** Bank a finished run; returns newly earned feats. Losing always moves you forward. */
export function finishRun(s: Save, r: Run): string[] {
  s.embers += r.embers; s.runs++; s.kills += r.kills; s.bestDepth = Math.max(s.bestDepth, r.depth); s.run = null; s.scene++;
  if (r.over === 'won' && !r.daily) { s.wins++; s.bestTime = s.bestTime ? Math.min(s.bestTime, r.time) : r.time; if (r.night >= s.nightMax && s.nightMax < 6) s.nightMax++; }
  if (r.daily) { const n = score(r); if (!s.daily || s.daily.day !== r.daily || n > s.daily.score) s.daily = { day: r.daily, score: n }; }
  const c = { kills: s.kills, best: r.best, perfects: r.perfects, seen: r.seen, bosses: r.bosses, won: r.over === 'won', night: r.night, untouchedBoss: r.cleanBoss, reacts: r.reacts, runs: s.runs, heroes: s.heroes.length, time: r.time };
  const got = FEATS.filter((f) => !s.feats.includes(f.id) && f.test(c)); for (const f of got) { s.feats.push(f.id); s.embers += f.reward; }
  return got.map((f) => f.id);
}
export function buyLantern(s: Save, id: string): boolean { const l = LANTERNS.find((x) => x.id === id), n = s.lanterns[id] ?? 0; if (!l || n >= l.max || s.embers < l.costs[n]!) return false; s.embers -= l.costs[n]!; s.lanterns[id] = n + 1; return true; }
export function buyHero(s: Save, id: HeroId): boolean { const h = HEROES[id]; if (s.heroes.includes(id) || s.embers < h.cost) return false; s.embers -= h.cost; s.heroes.push(id); return true; }
