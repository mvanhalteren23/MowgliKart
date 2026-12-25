import { MOD_KEYS, type Elem, type EnemyId, type HeroId, type ModKey, type Mods } from './types';

export interface HeroDef {
  id: HeroId; name: string; role: string; elem: Elem; cost: number; line: string;
  atk: { kind: 'arc' | 'bolt' | 'chain'; dmg: number; cd: number; range: number; arc?: number; speed?: number; kb?: number; heavy?: boolean };
  skill: { kind: 'crescent' | 'undertow' | 'strikes' | 'volley' | 'sapburst' | 'blink' | 'whirl' | 'coil' | 'slam'; name: string; text: string; cd: number; dmg: number };
}
export const HEROES: Record<HeroId, HeroDef> = {
  kael: { id: 'kael', name: 'Kael', role: 'Wickbearer', elem: 'fire', cost: 0, line: 'I carried the last flame out. I’ll carry it back.',
    atk: { kind: 'arc', dmg: 13, cd: 0.36, range: 74, arc: 1.9, kb: 90 }, skill: { kind: 'crescent', name: 'Cinder Crescent', text: 'A blade of fire that cuts through everything and leaves the ground burning.', cd: 6, dmg: 34 } },
  orla: { id: 'orla', name: 'Orla', role: 'Tidecaller', elem: 'water', cost: 0, line: 'Water remembers every light it ever held.',
    atk: { kind: 'bolt', dmg: 10, cd: 0.34, range: 300, speed: 430, kb: 50 }, skill: { kind: 'undertow', name: 'Undertow', text: 'Drags foes together and floods the ground beneath them.', cd: 7, dmg: 18 } },
  quill: { id: 'quill', name: 'Quill', role: 'Stormreader', elem: 'storm', cost: 60, line: 'The sky is only a book nobody finished.',
    atk: { kind: 'chain', dmg: 9, cd: 0.48, range: 210 }, skill: { kind: 'strikes', name: 'Skyfall', text: 'Lightning strikes six foes, one after another.', cd: 7, dmg: 26 } },
  sable: { id: 'sable', name: 'Sable', role: 'Winter’s Knife', elem: 'frost', cost: 90, line: 'Cold is patient. So am I.',
    atk: { kind: 'arc', dmg: 9, cd: 0.24, range: 62, arc: 1.7, kb: 30 }, skill: { kind: 'blink', name: 'Hoarfrost Step', text: 'Vanish through your foes, cutting each one and leaving ice behind.', cd: 5, dmg: 24 } },
  moss: { id: 'moss', name: 'Moss', role: 'Grovekeeper', elem: 'sap', cost: 120, line: 'Everything that burns was once green.',
    atk: { kind: 'arc', dmg: 15, cd: 0.42, range: 104, arc: 1.2, kb: -40 }, skill: { kind: 'sapburst', name: 'Amber Bloom', text: 'Three bursts of sticky sap. They slow. They also burn beautifully.', cd: 7, dmg: 14 } },
  tobin: { id: 'tobin', name: 'Tobin', role: 'Fenwarden', elem: 'wind', cost: 150, line: 'Breathe out. Then loose.',
    atk: { kind: 'bolt', dmg: 12, cd: 0.38, range: 380, speed: 620, kb: 110 }, skill: { kind: 'volley', name: 'Galeflight', text: 'Seven piercing arrows that carry flame from foe to foe.', cd: 6, dmg: 16 } },
  vesna: { id: 'vesna', name: 'Vesna', role: 'Glaive Dancer', elem: 'fire', cost: 200, line: 'Stand closer. It’s warmer.',
    atk: { kind: 'arc', dmg: 10, cd: 0.32, range: 86, arc: 3.4, kb: 60 }, skill: { kind: 'whirl', name: 'Red Whirl', text: 'Spin freely through the fight, igniting all you touch.', cd: 7, dmg: 9 } },
  pim: { id: 'pim', name: 'Pim', role: 'Tinkerer', elem: 'storm', cost: 260, line: 'It’s only dangerous if it works!',
    atk: { kind: 'bolt', dmg: 5, cd: 0.17, range: 250, speed: 520, kb: 20 }, skill: { kind: 'coil', name: 'Spark Coil', text: 'Plants a coil that shocks nearby foes for six seconds.', cd: 8, dmg: 9 } },
  hadrik: { id: 'hadrik', name: 'Hadrik', role: 'Bellfounder', elem: 'stone', cost: 320, line: 'Hold still. This will only ring once.',
    atk: { kind: 'arc', dmg: 36, cd: 0.58, range: 92, arc: 2.2, kb: 120, heavy: true }, skill: { kind: 'slam', name: 'Bellstrike', text: 'A ringing blow that stuns all around. Frozen foes shatter.', cd: 7, dmg: 42 } },
};
export const HERO_LIST = Object.values(HEROES);

export interface EnemyDef { name: string; hp: number; speed: number; r: number; dmg: number; cost: number; from: number; armor?: number; immune?: Elem; scale: number; embers: number; tip: string }
export const ENEMIES: Record<EnemyId, EnemyDef> = {
  hound: { name: 'Duskhound', hp: 34, speed: 105, r: 17, dmg: 11, cost: 1, from: 0, scale: 0.8, embers: 1, tip: 'Lunges in a straight line. Step sideways.' },
  snuffer: { name: 'Snuffer', hp: 30, speed: 62, r: 14, dmg: 9, cost: 1.4, from: 1, scale: 0.85, embers: 1, tip: 'Keeps its distance. Close in fast.' },
  gloom: { name: 'Gloomlamp', hp: 26, speed: 88, r: 14, dmg: 12, cost: 1.3, from: 2, scale: 0.85, embers: 1, tip: 'Pulses when it gets close.' },
  shell: { name: 'Shellback', hp: 84, speed: 46, r: 23, dmg: 16, cost: 2.4, from: 4, armor: 0.55, scale: 1, embers: 2, tip: 'Armoured. Any reaction cracks the shell.' },
  warden: { name: 'Hollow Warden', hp: 100, speed: 58, r: 19, dmg: 20, cost: 3, from: 6, scale: 1, embers: 3, tip: 'Wide, slow swings. Get behind it.' },
  brute: { name: 'Cinderbrute', hp: 92, speed: 70, r: 19, dmg: 17, cost: 3, from: 9, immune: 'fire', scale: 1, embers: 3, tip: 'Fire feeds it. Try anything else.' },
  briar: { name: 'Old Briar', hp: 1300, speed: 78, r: 38, dmg: 18, cost: 0, from: 99, scale: 2.1, embers: 30, tip: 'The hound that ate the first lantern.' },
  priest: { name: 'The Dimming Priest', hp: 2900, speed: 60, r: 26, dmg: 17, cost: 0, from: 99, scale: 1.7, embers: 45, tip: 'He says the dark is kinder.' },
  wyrm: { name: 'Nightwyrm', hp: 5600, speed: 60, r: 44, dmg: 22, cost: 0, from: 99, scale: 2.4, embers: 80, tip: 'It swallowed the sun and has been hungry since.' },
};
export const REGIONS = [
  { name: 'The Lampless Wood', boss: 'briar' as EnemyId, text: 'Every lantern here went out on the same night.' },
  { name: 'The Drowned Road', boss: 'priest' as EnemyId, text: 'People walked this way to find the light. The bells still ring for them.' },
  { name: 'The Ashen Height', boss: 'wyrm' as EnemyId, text: 'The dark has a nest. You are standing in it.' },
];

export type Rarity = 0 | 1 | 2;
export interface Boon { id: string; name: string; text: string; tag: Elem | 'swift' | 'heart' | 'duo'; rar: Rarity; mods: Partial<Mods>; max: number; need?: Elem[] }
const b = (id: string, name: string, tag: Boon['tag'], rar: Rarity, mods: Partial<Mods>, text: string, max = 3, need?: Elem[]): Boon => ({ id, name, tag, rar, mods, text, max, need });
export const BOONS: Boon[] = [
  b('kindling', 'Kindling', 'fire', 0, { fire: 0.25 }, 'Fire damage +25%.'),
  b('slowburn', 'Slow Burn', 'fire', 0, { burn: 0.6 }, 'Burning hurts 60% more.'),
  b('backdraft', 'Backdraft', 'fire', 1, { spread: 0.4, burn: 0.3 }, 'Burning foes that die set others alight. Burn +30%.', 2),
  b('deeptide', 'Deep Tide', 'water', 0, { water: 0.25, poolR: 0.15 }, 'Water damage +25%. Pools 15% larger.'),
  b('warmrain', 'Warm Rain', 'water', 1, { steamHeal: 2 }, 'Steam bursts heal you for 2.', 2),
  b('floodmark', 'Floodmark', 'water', 0, { poolDur: 0.5, poolR: 0.15 }, 'Pools last 50% longer and spread wider.', 2),
  b('hardfrost', 'Hard Frost', 'frost', 0, { frost: 0.25, freezeDur: 0.4 }, 'Frost damage +25%. Freezes last longer.'),
  b('brittle', 'Brittle', 'frost', 1, { shatterR: 0.35, stone: 0.15 }, 'Shatters burst 35% wider and harder.', 2),
  b('live', 'Live Wire', 'storm', 0, { storm: 0.25 }, 'Storm damage +25%.'),
  b('forked', 'Forked', 'storm', 1, { arcJumps: 2 }, 'Lightning jumps to 2 more foes.', 2),
  b('tailwind', 'Tailwind', 'wind', 0, { wind: 0.25, speed: 0.06 }, 'Wind damage +25%. Move 6% faster.'),
  b('wildfire', 'Bellows', 'wind', 1, { spread: 0.5, react: 0.15 }, 'Firestorms reach further. Reactions +15%.', 2),
  b('resin', 'Old Resin', 'sap', 0, { sap: 0.25, poolDur: 0.25 }, 'Sap damage +25%. Pools last longer.'),
  b('pitch', 'Pitch Pine', 'sap', 1, { infernoR: 0.35 }, 'Infernos burst 35% wider and harder.', 2),
  b('bedrock', 'Bedrock', 'stone', 0, { stone: 0.3, armor: 0.05 }, 'Stone damage +30%. Take 5% less.'),
  b('chemist', 'Lamplighter’s Craft', 'swift', 0, { react: 0.3 }, 'All reactions deal 30% more.'),
  b('cascade', 'Cascade', 'swift', 1, { chainDmg: 0.05 }, 'Each step of a reaction chain adds 5% damage.', 2),
  b('quickhands', 'Quick Hands', 'swift', 0, { atkRate: 0.14 }, 'Attack 14% faster.'),
  b('keen', 'Keen Edge', 'swift', 0, { crit: 0.1 }, '+10% chance to strike true for double.'),
  b('mercy', 'No Mercy', 'swift', 1, { critDmg: 0.6, crit: 0.05 }, 'True strikes deal 60% more.', 2),
  b('fleet', 'Fleet', 'swift', 0, { speed: 0.1 }, 'Move 10% faster.'),
  b('twostep', 'Two-Step', 'swift', 1, { dashes: 1 }, 'One more dash.', 2),
  b('comet', 'Comet Trail', 'swift', 1, { dashDmg: 22 }, 'Dashing through foes strikes them with your element.', 3),
  b('spill', 'Spilled Oil', 'swift', 1, { dashPool: 1 }, 'Dashing leaves a pool of your element.', 1),
  b('oncemore', 'Once More', 'swift', 0, { skillCd: 0.14 }, 'Skills recover 14% faster.'),
  b('flourish', 'Flourish', 'swift', 0, { skillDmg: 0.35 }, 'Skills deal 35% more.'),
  b('handoff', 'Hand-Off', 'swift', 0, { swapDmg: 0.6, swapCd: 0.12 }, 'Swapping strikes harder and recovers faster.'),
  b('relief', 'Relief Watch', 'heart', 1, { swapHeal: 1.5 }, 'Swapping in the heat of battle heals 1.5.', 2),
  b('extra', 'Second String', 'swift', 2, { shots: 1 }, 'Bolts split into one more. Lightning hits one more. Swings reach further.', 2),
  b('through', 'Clean Through', 'swift', 0, { pierce: 1, dmg: 0.06 }, 'Bolts pierce one more foe. Damage +6%.', 2),
  b('hearth', 'Hearth', 'heart', 0, { maxHp: 22 }, '+22 max health, and heal that much.', 4),
  b('thick', 'Thick Coat', 'heart', 0, { armor: 0.09 }, 'Take 9% less damage.'),
  b('ember', 'Ember Feast', 'heart', 1, { killHeal: 0.8 }, 'Each foe felled heals 0.8.', 2),
  b('rest', 'Camp Song', 'heart', 0, { roomHeal: 7 }, 'Heal 7 after every fight.', 3),
  b('corner', 'Cornered', 'heart', 1, { lowHp: 0.4 }, 'Below half health, deal 40% more.', 2),
  b('close', 'Close Shave', 'heart', 1, { perfect: 1 }, 'Perfect dodges heal 4 and strike all nearby foes.', 2),
  b('wakeful', 'Wakeful', 'duo', 1, { wakeGain: 0.3 }, 'The drake wakes 30% sooner.', 2),
  b('longwing', 'Long Wings', 'duo', 1, { wakeDur: 2 }, 'The drake stays 2 seconds longer.', 2),
  b('reaper', 'Last Light', 'swift', 2, { execute: 0.14 }, 'Foes below 14% health are snuffed out.', 1),
  b('glass', 'Glass Lantern', 'duo', 2, { dmg: 0.55, armor: -0.3 }, 'Deal 55% more. Take 30% more.', 1),
  b('bright', 'Burn Bright', 'duo', 2, { dmg: 0.2, react: 0.2, atkRate: 0.1 }, 'Damage, reactions and speed all rise.', 2),
  b('d_steam', 'Pressure Cooker', 'duo', 2, { react: 0.4, steamHeal: 1.5 }, 'Reactions +40%. Steam heals 1.5.', 1, ['fire', 'water']),
  b('d_arc', 'Stormwater', 'duo', 2, { arcJumps: 3, storm: 0.3 }, 'Lightning jumps 3 more times and hits 30% harder.', 1, ['water', 'storm']),
  b('d_freeze', 'Dead of Winter', 'duo', 2, { freezeDur: 1, shatterR: 0.5 }, 'Freezes last twice as long. Huge shatters.', 1, ['water', 'frost']),
  b('d_inferno', 'Forest Fire', 'duo', 2, { infernoR: 0.6, burn: 0.6 }, 'Enormous infernos. Burn +60%.', 1, ['sap', 'fire']),
  b('d_storm', 'Firestorm Season', 'duo', 2, { spread: 1, burn: 0.6 }, 'Fire leaps twice as far. Burn +60%.', 1, ['wind', 'fire']),
  b('d_shatter', 'Glassbreaker', 'duo', 2, { shatterR: 0.6, crit: 0.12 }, 'Shatters hit far wider. +12% true strikes.', 1, ['frost', 'stone']),
];
export const BOON = Object.fromEntries(BOONS.map((x) => [x.id, x])) as Record<string, Boon>;

/** The village: each lantern relit is a permanent upgrade. */
export interface Lantern { id: string; name: string; text: string; costs: number[]; mods: Partial<Mods>; max: number }
export const LANTERNS: Lantern[] = [
  { id: 'hearth', name: 'Hearth', text: '+8 max health', costs: [20, 45, 90, 160, 260], mods: { maxHp: 8 }, max: 5 },
  { id: 'forge', name: 'Forge', text: '+4% damage', costs: [25, 55, 100, 180, 290], mods: { dmg: 0.04 }, max: 5 },
  { id: 'kiln', name: 'Kiln', text: '+7% reaction damage', costs: [25, 55, 100, 180, 290], mods: { react: 0.07 }, max: 5 },
  { id: 'chapel', name: 'Bell Tower', text: 'Rise once more per run', costs: [120, 420], mods: { revive: 1 }, max: 2 },
  { id: 'stable', name: 'Drake Roost', text: 'The drake wakes 12% sooner', costs: [40, 90, 170], mods: { wakeGain: 0.12 }, max: 3 },
  { id: 'market', name: 'Night Market', text: 'Better boons, +10% embers', costs: [50, 110, 210], mods: { luck: 0.12, embers: 0.1 }, max: 3 },
];

export interface Feat { id: string; name: string; text: string; reward: number; test: (s: FeatCtx) => boolean }
export interface FeatCtx { kills: number; best: number; perfects: number; seen: Record<string, number>; bosses: number; won: boolean; night: number; untouchedBoss: boolean; reacts: number; runs: number; heroes: number; time: number }
export const FEATS: Feat[] = [
  { id: 'steam', name: 'Weather Maker', text: 'Trigger 10 steam bursts in a run', reward: 15, test: (s) => (s.seen.steam ?? 0) >= 10 },
  { id: 'chain5', name: 'Domino', text: 'Reach a reaction chain of 5', reward: 15, test: (s) => s.best >= 5 },
  { id: 'chain12', name: 'Landslide', text: 'Reach a reaction chain of 12', reward: 50, test: (s) => s.best >= 12 },
  { id: 'perfect5', name: 'Untouched', text: '5 perfect dodges in a run', reward: 20, test: (s) => s.perfects >= 5 },
  { id: 'shatter', name: 'Glazier', text: 'Shatter 15 frozen foes in a run', reward: 30, test: (s) => (s.seen.shatter ?? 0) >= 15 },
  { id: 'inferno', name: 'Controlled Burn', text: 'Set off 15 infernos in a run', reward: 30, test: (s) => (s.seen.inferno ?? 0) >= 15 },
  { id: 'arc', name: 'Lightning Rod', text: 'Trigger 15 arcs in a run', reward: 30, test: (s) => (s.seen.arc ?? 0) >= 15 },
  { id: 'boss1', name: 'Good Dog', text: 'Put Old Briar to rest', reward: 25, test: (s) => s.bosses >= 1 },
  { id: 'boss2', name: 'Lights On', text: 'Silence the Dimming Priest', reward: 45, test: (s) => s.bosses >= 2 },
  { id: 'win', name: 'Sunrise', text: 'Bring back the dawn', reward: 100, test: (s) => s.won },
  { id: 'clean', name: 'Clean Hands', text: 'Beat a boss without being hit', reward: 60, test: (s) => s.untouchedBoss },
  { id: 'kills', name: 'Night Shift', text: 'Fell 250 foes in all', reward: 40, test: (s) => s.kills >= 250 },
  { id: 'all', name: 'Full House', text: 'Bring all nine lamplighters home', reward: 80, test: (s) => s.heroes >= 9 },
  { id: 'night3', name: 'Deeper Dark', text: 'Win at Darkness 3 or beyond', reward: 150, test: (s) => s.won && s.night >= 3 },
];

/** One short scene per return to the village, in order; the story moves whether you win or lose. */
export const SCENES: { who: HeroId; text: string }[] = [
  { who: 'orla', text: 'You came back. Most lanterns don’t. Sit. The kettle still works, at least.' },
  { who: 'kael', text: 'The flame got brighter when we fought together. Did you see? It wasn’t mine or yours. It was both.' },
  { who: 'orla', text: 'My mother said the sun didn’t set. It was put away. Like something somebody was tired of looking at.' },
  { who: 'kael', text: 'Old Briar used to sleep outside the bakery. I think he ate that first lantern because he was cold.' },
  { who: 'orla', text: 'The Priest was our lamplighter once. He lost someone on a bright day. He never forgave the light for being there.' },
  { who: 'kael', text: 'Every one we relight, somebody opens a window. I’d forgotten how many windows we had.' },
  { who: 'orla', text: 'The drake that comes when you’re desperate? It isn’t a weapon. It’s what the flame used to be.' },
  { who: 'kael', text: 'The wyrm isn’t guarding the sun. It’s curled round it. I don’t think it knows how to let go.' },
  { who: 'orla', text: 'When morning comes, I’m going to complain about how bright it is. Loudly. For a week.' },
];

export const noMods = (): Mods => Object.fromEntries(MOD_KEYS.map((k) => [k, 0])) as Mods;
export function addMods(m: Mods, add: Partial<Mods>, n = 1): Mods { for (const k in add) m[k as ModKey] += (add[k as ModKey] ?? 0) * n; return m; }
export const TIPS = ['Soak them, then shock them.', 'Water + frost freezes. A heavy blow shatters.', 'Sap + fire is an inferno.', 'Dash at the last moment for a perfect dodge.', 'Each hero’s skill recovers while the other fights.', 'Wind carries fire from foe to foe.', 'Reactions wake the drake.'];
