// Boss races, the story map and the sticker album.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, CUPS, pageById } from '../src/sim/pages.js';
import { Race, blank, STEP } from '../src/sim/race.js';
import { BOSSES, beaten } from '../src/sim/boss.js';
import { STOPS, ENDING, fresh, travel, ease } from '../src/sim/tale.js';
import { STICKERS, earn, open, next, PAPERS, HATS } from '../src/sim/stickers.js';
import { think } from '../src/sim/ai.js';
import { KARTS, DRIVERS, CLASSES } from '../src/sim/roster.js';
import { BANK } from '../src/soundbank.js';
const grid = (seed, me = {}) => [...[1, 2, 3, 4].map((j) => ({ kart: KARTS[j], driver: DRIVERS[(j + seed) % 16], human: -1 })), { kart: KARTS[seed % 10], driver: DRIVERS[(seed + 6) % 16], human: 0, ...me }];
const fights = STOPS.filter((s) => s.boss), start = (s, seed = 1, me, cls = CLASSES[1], soft = 0) => new Race({ def: pageById(s.page), order: s.order, cls, boss: s.boss, ease: soft, seed, entries: grid(seed, me) });
/** drive: 'little' = the game drives, 'idle' = nobody at the wheel */
const play = (r, drive, each = () => {}) => { while (r.state !== 'over' && r.time < 420) { const b = blank(), k = r.karts.find((q) => q.human === 0); if (drive === 'drive' && r.state === 'race' && !k.done) { think(r, k, b, STEP); b.item = false; } else if (drive === 'little') b.itemP = Math.floor(r.time * 60) % 90 === 0; r.step([b]); for (const e of r.events) each(e, r); r.events.length = 0; } return r; };

for (const s of fights) for (const cls of CLASSES) test(`${s.boss} ${cls.id}: a child with help can win, doing nothing loses, and it gets easier`, () => {
  let wins = 0, soft = 0, struck = 0; for (let i = 1; i <= 6; i++) { const r = play(start(s, i, { assist: 'little' }, cls), 'little', (e) => { if (e.type === 'spin' && e.why === 'slam' && e.k.human === 0) struck++; }); if (beaten(r)) wins++; if (beaten(play(start(s, i, { assist: 'little' }, cls, 4), 'little'))) soft++; }
  assert.ok(wins >= 2, `wins ${wins}`); assert.ok(soft >= 5, `after four tries ${soft}`); assert.ok(struck / 6 < 12, `struck ${struck / 6} times a race`); console.log(`   ${s.boss}/${cls.id} wins ${wins}/6, eased ${soft}/6, struck ${(struck / 6).toFixed(1)}`);
  const idle = play(start(s, 2, {}, cls), 'idle'); assert.equal(beaten(idle), false); assert.ok(idle.boss.done && idle.time < 420, 'a lost race ends by itself');
});

test('every strike is announced, leaves a way round, and spares side roads, planes and hops', () => {
  for (const s of fights) { let n = 0; const r = play(start(s, 3, { assist: 'little' }), 'little', (e, q) => { if (e.type !== 'warn') return; n++; const l = q.boss.slams.filter((z) => z.t < -z.warn + 0.05), w = q.track.hw; for (const z of l) { assert.ok(z.warn > 1); assert.notEqual(q.track.form(q.track, z.s), 'plane'); assert.ok(Math.abs(z.lat) < w); } const lo = Math.min(...l.map((z) => z.lat - z.r)), hi = Math.max(...l.map((z) => z.lat + z.r)); assert.ok(Math.max(lo + w, w - hi) > 3, `gap ${lo.toFixed(1)} to ${hi.toFixed(1)}`); }); assert.ok(n > 5, `${s.boss} ${n}`); assert.ok(r.boss); }
});

test('items slow a boss down, and only for a while', () => {
  for (const what of ['sling', 'missile', 'hen', 'snow', 'boom', 'comet', 'roar']) { const r = start(fights[0], 1); let hit = 0; for (let i = 0; i < 60 * 12 && !hit; i++) { const k = r.karts[4], b = blank(); if (r.state === 'race') { think(r, k, b, STEP); b.itemP = false; if (r.time > 2 && r.time < 2 + STEP * 1.5) { k.item = what; k.uses = 1; b.itemP = true; k.spin = 0; if (what === 'boom' || what === 'comet') r.boss.prog = k.prog + 6; } } r.step([b]); hit = r.events.some((e) => e.type === 'bosshit'); r.events.length = 0; } assert.ok(hit, what); assert.ok(r.boss.slow > 1); const v = r.boss.v; for (let i = 0; i < 40; i++) r.step([blank()]); assert.ok(r.boss.v < v * 0.8, `${what} ${v.toFixed(1)} to ${r.boss.v.toFixed(1)}`); }
});

test('ordinary races have no boss', () => { const r = new Race({ def: PAGES[0], cls: CLASSES[1], entries: grid(1) }); assert.equal(r.boss, undefined); assert.equal(beaten(r), false); });

test('the story always lets you on: races by finishing, bosses by winning, and losing makes them gentler', () => {
  const t = fresh(); STOPS.forEach((s, i) => { assert.equal(t.at, i); if (s.boss) { const l = travel(t, i, { rank: 1, won: false }); assert.equal(l.ok, false); assert.equal(t.at, i); assert.equal(ease(t, i), 1); for (let q = 0; q < 9; q++) travel(t, i, {}); assert.equal(ease(t, i), 4); } const g = travel(t, i, { rank: s.boss ? 4 : 10, won: true }); assert.ok(g.ok && g.first); assert.equal(g.end, i === STOPS.length - 1); });
  assert.equal(t.stars[STOPS[0].id], 1); travel(t, 0, { rank: 1 }); assert.equal(t.stars[STOPS[0].id], 3); travel(t, 0, { rank: 9 }); assert.equal(t.stars[STOPS[0].id], 3, 'stars are never lost'); assert.equal(t.at, STOPS.length - 1);
});

test('stops, pictures and voices all exist', () => { for (const s of STOPS) { const p = PAGES.find((q) => q.id === s.page); assert.ok(p, s.page); if (s.boss) { assert.ok(BOSSES[s.boss]); assert.ok(BANK.book['n_' + s.boss]); } for (const [pic, w] of s.panels) { assert.ok(/^(page:[012]|boss|me)$/.test(pic) && w.length < 95, w); if (pic === 'boss') assert.ok(s.boss); } } for (const [, w] of ENDING) assert.ok(w.length < 95); for (const n of ['n_story', 'n_won', 'n_lost']) assert.ok(BANK.book[n]); assert.ok(BANK.music.boss && BANK.v.boss); });

test('stickers are earned once, and what they open can always be reached', () => {
  const s = { trophies: {}, mine: [] }; assert.deepEqual(earn(s, { type: 'race', page: 'sky', rank: 1, players: 1, cls: 'wild' }).map((q) => q.id), ['first', 'p-sky', 'wild']); assert.deepEqual(earn(s, { type: 'race', page: 'sky', rank: 1, players: 1, cls: 'wild' }), []); s.trophies['tour-chill'] = 3; s.trophies['day-wild'] = 5; assert.deepEqual(earn(s).map((q) => q.id), ['c-tour']);
  assert.equal(new Set(STICKERS.map((q) => q.id)).size, STICKERS.length); for (const q of STICKERS) { const [k, v] = q.pic.split(':'); if (k === 'page') assert.ok(PAGES.some((p) => p.id === v)); if (k === 'boss') assert.ok(BOSSES[v]); } for (const c of CUPS) assert.ok(STICKERS.some((q) => q.id === 'c-' + c.id), c.id); for (const p of PAGES) assert.ok(STICKERS.some((q) => q.id === 'p-' + p.id), p.id);
  for (const l of [PAPERS, HATS]) { assert.equal(l[0].at, 0); assert.ok(l.every((q) => q.at < STICKERS.length)); } assert.equal(open(HATS, { stickers: [] }).length, 1); assert.equal(open(HATS, { stickers: STICKERS }).length, HATS.length); assert.equal(next({ stickers: STICKERS }), null); assert.ok(next({ stickers: [] }).need === 1);
});
