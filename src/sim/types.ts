/** Shared simulation types. The sim is plain data + pure rules: no DOM, no timers, no Math.random. */
export const ELEMENTS = ['fire', 'water', 'frost', 'storm', 'wind', 'sap', 'stone'] as const;
export type Elem = (typeof ELEMENTS)[number];
export type HeroId = 'kael' | 'orla' | 'quill' | 'tobin' | 'moss' | 'sable' | 'vesna' | 'pim' | 'hadrik';
export type EnemyId = 'hound' | 'snuffer' | 'gloom' | 'shell' | 'warden' | 'brute' | 'briar' | 'priest' | 'wyrm';
export type Reaction = 'steam' | 'arc' | 'freeze' | 'shatter' | 'inferno' | 'firestorm' | 'crack';
export type PoolKind = 'water' | 'sap' | 'fire' | 'ice' | 'volt';

/** Every number a boon or village upgrade can change. 0 = no change. */
export const MOD_KEYS = [
  'dmg', 'atkRate', 'crit', 'critDmg', 'fire', 'water', 'frost', 'storm', 'wind', 'sap', 'stone',
  'react', 'burn', 'arcJumps', 'freezeDur', 'shatterR', 'infernoR', 'steamHeal', 'spread', 'poolR', 'poolDur',
  'maxHp', 'armor', 'speed', 'dashes', 'dashDmg', 'dashPool', 'skillCd', 'skillDmg', 'swapDmg', 'swapCd', 'swapHeal',
  'wakeGain', 'wakeDur', 'embers', 'killHeal', 'roomHeal', 'shots', 'pierce', 'execute', 'lowHp', 'perfect', 'luck', 'revive', 'chainDmg',
] as const;
export type ModKey = (typeof MOD_KEYS)[number];
export type Mods = Record<ModKey, number>;

export interface Input { mx: number; my: number; attack: boolean; skill: boolean; dash: boolean; swap: boolean; wake: boolean; ax?: number; ay?: number }

export interface Enemy {
  id: number; def: EnemyId; x: number; y: number; vx: number; vy: number; hp: number; max: number; r: number; face: 1 | -1;
  wet: number; burn: number; sap: number; frozen: number; chill: number; crack: number; stun: number; icd: number; burnTick: number;
  ai: number; mode: 'move' | 'wind' | 'act' | 'rest'; ang: number; step: number; spawn: number; elite: boolean; boss: boolean; flash: number; hitId: number; phase: number;
}
/** A telegraphed enemy attack: always drawn before it lands, so every hit is avoidable. */
export interface Tele { shape: 'circle' | 'line' | 'cone'; x: number; y: number; r: number; ang: number; w: number; t: number; dur: number; dmg: number; owner: number; pool?: PoolKind; ox?: number; oy?: number }
export interface Shot { x: number; y: number; vx: number; vy: number; r: number; dmg: number; elem: Elem; foe: boolean; life: number; pierce: number; hit: number[]; skill: boolean; pool?: PoolKind; poolT: number; kind: string }
export interface Pool { kind: PoolKind; x: number; y: number; r: number; t: number; foe: boolean; tick: number }
export interface Coil { x: number; y: number; t: number; cd: number }
export interface Rock { x: number; y: number; r: number; art: 'rune' | 'pine' | 'oak' | 'bush' }

export type Ev =
  | { k: 'hit'; x: number; y: number; dmg: number; crit: boolean; elem: Elem; heavy: boolean }
  | { k: 'react'; r: Reaction; x: number; y: number; rad: number; chain: number }
  | { k: 'arc'; x: number; y: number; x2: number; y2: number }
  | { k: 'die'; x: number; y: number; def: EnemyId; boss: boolean }
  | { k: 'hurt'; dmg: number } | { k: 'dash' } | { k: 'perfect' } | { k: 'swap'; hero: HeroId } | { k: 'swing'; hero: HeroId; ang: number }
  | { k: 'skill'; hero: HeroId; x: number; y: number } | { k: 'heal'; n: number } | { k: 'wake'; on: boolean } | { k: 'wave'; n: number; of: number }
  | { k: 'clear' } | { k: 'dead' } | { k: 'revive' } | { k: 'warn'; boss: boolean } | { k: 'boom'; x: number; y: number; r: number; foe: boolean } | { k: 'phase'; def: EnemyId } | { k: 'ember'; x: number; y: number; n: number };

export interface World {
  rng: number; time: number; w: number; h: number; region: number; depth: number; night: number; assist: boolean;
  party: HeroId[]; active: number; mods: Mods;
  p: { x: number; y: number; hp: number; max: number; face: 1 | -1; ang: number; atk: number; anim: 'idle' | 'attack' | 'skill'; animT: number; dash: number; dvx: number; dvy: number; charges: number; recharge: number; inv: number; swapCd: number; skillCd: number[]; spin: number; wake: number; wakeT: number; perfectCd: number; vx: number; vy: number; combo: number; revives: number; moving: boolean };
  foes: Enemy[]; tele: Tele[]; shots: Shot[]; pools: Pool[]; coils: Coil[]; rocks: Rock[];
  waves: EnemyId[][]; wave: number; gap: number; elite: boolean; nextId: number; hitSeq: number; slow: number;
  chain: number; chainT: number; best: number; embers: number; kills: number; reacts: number; perfects: number; reactSeen: Record<Reaction, number>; damageTaken: number;
  state: 'fight' | 'clear' | 'dead'; ev: Ev[];
}
