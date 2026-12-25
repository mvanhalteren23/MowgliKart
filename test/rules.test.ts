import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { BOONS, ENEMIES, HEROES, HERO_LIST, LANTERNS, noMods } from '../src/sim/content';
import { boonChoices, buyHero, buyLantern, chooseDoor, doorChoices, enterRoom, finishRun, freshSave, leaveRoom, metaMods, parseSave, startRun, takeBoon } from '../src/sim/run';
import type { Elem, EnemyId, HeroId, Input, World } from '../src/sim/types';
import { WAKE_NEED, addPool, applyElem, createWorld, spawn, step } from '../src/sim/world';
import atlas from '../src/view/atlas.json';
import { playRoom, playRun } from './bot';

const idle: Input = { mx: 0, my: 0, attack: false, skill: false, dash: false, swap: false, wake: false };
const arena = (o: Partial<Parameters<typeof createWorld>[0]> = {}): World => { const w = createWorld({ seed: 3, region: 0, depth: 0, party: ['orla', 'kael'], waves: [], ...o }); w.rocks = []; return w; };
const foe = (w: World, def: EnemyId = 'warden', x = 480, y = 380) => { const e = spawn(w, def, x, y); e.spawn = 0; e.ai = 99; e.hp = e.max = 5000; return e; };

describe('elemental reactions', () => {
  it.each([['water', 'fire', 'steam'], ['fire', 'water', 'steam'], ['water', 'storm', 'arc'], ['water', 'frost', 'freeze'], ['sap', 'fire', 'inferno'], ['fire', 'sap', 'inferno'], ['sap', 'storm', 'inferno'], ['fire', 'wind', 'firestorm'], ['fire', 'frost', 'crack']] as const)('%s then %s makes %s', (a, b, r) => { const w = arena(), e = foe(w); applyElem(w, e, a as Elem); expect(w.reacts).toBe(0); applyElem(w, e, b as Elem); expect(w.reactSeen[r]).toBe(1); expect(w.chain).toBe(1); });
  it('frozen foes shatter when struck, hurting those nearby', () => { const w = arena({ party: ['hadrik', 'orla'] }), e = foe(w, 'warden', 470), n = foe(w, 'warden', 500, 400); e.frozen = 2; n.stun = 9; step(w, { ...idle, attack: true }); expect(w.reactSeen.shatter).toBe(1); expect(n.hp).toBeLessThan(5000); });
  it('a reaction cracks a shell', () => { const w = arena(), e = foe(w, 'shell'); applyElem(w, e, 'water'); applyElem(w, e, 'fire'); expect(e.crack).toBeGreaterThan(0); });
  it('pools combine: sparks electrify water, fire lights sap', () => { const w = arena(); addPool(w, 'water', 300, 300, 60, 5, false); addPool(w, 'volt', 300, 300, 20, 1, false); expect(w.pools[0]!.kind).toBe('volt'); addPool(w, 'sap', 600, 300, 60, 5, false); addPool(w, 'fire', 600, 300, 20, 1, false); expect(w.reactSeen.inferno).toBe(1); });
});
describe('fairness', () => {
  it('every enemy attack is announced at least 0.45s ahead', () => {
    for (const id of Object.keys(ENEMIES) as EnemyId[]) { const w = arena({ depth: 12 }); const e = spawn(w, id, 480, 380); e.spawn = 0; e.hp = e.max = 1e6; w.p.max = w.p.hp = 1e6; let last = 0, quick = 9; for (let t = 0; t < 1500; t++) { const n = w.tele.length, hp = w.p.hp; const ids = new Set(w.tele); step(w, idle); for (const q of w.tele) if (!ids.has(q)) { quick = Math.min(quick, q.dur); last = w.time; } if (w.p.hp < hp && !w.shots.length && !w.pools.length) expect(w.time - last, id).toBeLessThan(3); void n; w.ev = []; } expect(quick, id).toBeGreaterThanOrEqual(0.43); }
  });
  it('dashing through a blow is a perfect dodge: no damage, time slows', () => { const w = arena(); const e = foe(w); w.p.inv = 0; w.tele.push({ shape: 'circle', x: w.p.x, y: w.p.y, r: 200, ang: 0, w: 0, t: 0.95, dur: 1, dmg: 30, owner: e.id }); step(w, { ...idle, dash: true, mx: 1 }); for (let i = 0; i < 6; i++) step(w, idle); expect(w.p.hp).toBe(100); expect(w.perfects).toBe(1); expect(w.slow).toBeGreaterThan(0); });
  it('gentle night halves damage', () => { const hit = (assist: boolean) => { const w = arena({ assist }); w.p.inv = 0; w.tele.push({ shape: 'circle', x: w.p.x, y: w.p.y, r: 99, ang: 0, w: 0, t: 1, dur: 1, dmg: 20, owner: 0 }); foe(w); step(w, idle); return 100 - w.p.hp; }; expect(hit(true)).toBeCloseTo(hit(false) / 2); });
  it('a second wick brings you back once', () => { const w = arena({ revives: 1 }); foe(w); const die = () => { w.p.inv = 0; w.tele.push({ shape: 'circle', x: w.p.x, y: w.p.y, r: 99, ang: 0, w: 0, t: 1, dur: 1, dmg: 999, owner: 0 }); step(w, idle); }; die(); expect(w.state).toBe('fight'); die(); expect(w.state).toBe('dead'); });
  it('the drake cannot be hurt and then sleeps again', () => { const w = arena(); foe(w); w.p.wake = WAKE_NEED; step(w, { ...idle, wake: true }); expect(w.p.wakeT).toBeGreaterThan(5); w.tele.push({ shape: 'circle', x: w.p.x, y: w.p.y, r: 99, ang: 0, w: 0, t: 1, dur: 1, dmg: 50, owner: 0 }); step(w, idle); expect(w.p.hp).toBe(100); for (let i = 0; i < 400; i++) step(w, idle); expect(w.p.wake).toBeLessThan(WAKE_NEED); });
});
describe('runs', () => {
  it('replay exactly from a seed', () => { const a = playRun(freshSave(), 42, 0.7), b = playRun(freshSave(), 42, 0.7); expect(a).toEqual(b); expect(playRun(freshSave(), 43, 0.7)).not.toEqual(a); });
  it('survive being saved as JSON between any two rooms', () => { const s = freshSave(), r = startRun(s, 9); const w = enterRoom(s, r); playRoom(w, 0.9, 1); leaveRoom(r, w); s.run = r; const t = parseSave(JSON.stringify(s)); expect(t.run).toEqual(r); });
  it('every skill hits and every boon does something', () => { for (const h of HERO_LIST) { const w = arena({ party: [h.id, 'orla'] }), e = foe(w, 'warden', 480, 380); step(w, { ...idle, skill: true }); for (let i = 0; i < 90; i++) step(w, idle); expect(e.hp, h.id).toBeLessThan(5000); } const keys = readFileSync('src/sim/world.ts', 'utf8') + readFileSync('src/sim/run.ts', 'utf8'); for (const b of [...BOONS, ...LANTERNS]) for (const k in b.mods) expect(new RegExp(`(m|mods|luck)\\.${k}\\b|\\.${k}\\b|m\\[el\\]`).test(keys), k).toBe(true); });
  it('boons fit your heroes and never exceed their limit', () => { const s = freshSave(), r = startRun(s, 5); const el = r.party.map((h) => HEROES[h].elem) as string[]; for (let i = 0; i < 300; i++) for (const b of boonChoices(r, 0)) { if (b.need) expect(b.need.every((e) => el.includes(e))).toBe(true); else if (['fire', 'water', 'frost', 'storm', 'wind', 'sap', 'stone'].includes(b.tag)) expect(el).toContain(b.tag); } r.boons.keen = 3; for (let i = 0; i < 200; i++) expect(boonChoices(r, 0).some((b) => b.id === 'keen')).toBe(false); });
  it('each region ends in its boss, and a fork always offers a real choice', () => { const s = freshSave(), r = startRun(s, 5); for (let i = 0; i < 4; i++) { r.pending = 'boon'; takeBoon(s, r, null); const d = doorChoices(r); if (i < 3) { expect(new Set(d.map((x) => x.kind)).size).toBe(3); expect(doorChoices(r)).toEqual(d); chooseDoor(s, r, d[0]!); r.door = { kind: 'any' }; } else expect(d).toEqual([{ kind: 'boss' }]); } });
  it('tonight’s run is the same for everyone, whatever they own', () => { const a = freshSave(), b = freshSave(); b.lanterns = { hearth: 5, forge: 5 }; b.heroes.push('quill'); b.party = ['quill', 'orla']; b.night = 3; expect(startRun(a, 77, '2026-12-25')).toEqual(startRun(b, 77, '2026-12-25')); });
});
describe('village and saves', () => {
  it('buys only what you can afford, up to its limit', () => { const s = freshSave(); expect(buyLantern(s, 'hearth')).toBe(false); s.embers = 9999; for (let i = 0; i < 9; i++) buyLantern(s, 'hearth'); expect(s.lanterns.hearth).toBe(5); expect(metaMods(s).maxHp).toBe(40); expect(buyHero(s, 'quill')).toBe(true); const e = s.embers; expect(buyHero(s, 'quill')).toBe(false); expect(s.embers).toBe(e); });
  it('losing still pays, and winning opens the next darkness', () => { const s = freshSave(), r = startRun(s, 1); r.over = 'lost'; r.embers = 33; finishRun(s, r); expect(s.embers).toBeGreaterThanOrEqual(33); expect(s.run).toBeNull(); const q = startRun(s, 2); q.over = 'won'; q.bosses = 3; q.time = 500; const got = finishRun(s, q); expect(got).toContain('win'); expect(s.nightMax).toBe(1); });
  it.each([null, '', '{', '[]', '{"v":1}', '{"v":1,"embers":-5,"party":["nobody"],"heroes":7,"run":{"party":["x"]}}', '{"v":9}'])('never breaks on a bad save: %s', (t) => { const s = parseSave(t); expect(s.party).toHaveLength(2); expect(s.embers).toBeGreaterThanOrEqual(0); expect(s.run).toBeNull(); expect(() => startRun(s, 1)).not.toThrow(); });
});
describe('costs nothing', () => {
  it('has no runtime dependencies and calls no outside service', () => {
    expect(JSON.parse(readFileSync('package.json', 'utf8')).dependencies).toBeUndefined(); const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`]));
    for (const f of [...walk('src'), 'index.html', 'public/sw.js']) if (/\.(ts|css|html|js)$/.test(f)) expect(/https?:\/\/|XMLHttpRequest|WebSocket|sendBeacon/.test(readFileSync(f, 'utf8').replace(/http:\/\/www\.w3\.org\S*/g, '')), f).toBe(false);
  });
  it('every sprite the game asks for is in the atlas', () => { const a = atlas as Record<string, unknown>; for (const h of Object.keys(HEROES) as HeroId[]) expect(a[h]).toHaveLength(4); for (const e of Object.keys(ENEMIES)) expect(a[e === 'briar' ? 'hound' : e], e).toBeDefined(); for (const m of readFileSync('src/view/render.ts', 'utf8').matchAll(/art: '(x_\w+)'/g)) expect(a[m[1]!]).toBeDefined(); expect(existsSync('public/atlas.png')).toBe(true); void noMods; });
});
