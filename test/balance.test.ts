import { describe, expect, it } from 'vitest';
import { HEROES, LANTERNS } from '../src/sim/content';
import type { HeroId } from '../src/sim/types';
import { finishRun, freshSave, playRun } from './bot';

const sample = (skill: number, n: number, lamps: number, party?: HeroId[], night = 0) => {
  let win = 0, depth = 0, time = 0, embers = 0; const died: Record<number, number> = {};
  for (let i = 0; i < n; i++) { const s = freshSave(); s.night = night; if (party) s.party = party; for (const l of LANTERNS) s.lanterns[l.id] = Math.min(l.max, lamps); const r = playRun(s, 1000 + i * 97, skill); if (r.over === 'won') { win++; time += r.time; } else died[r.depth] = (died[r.depth] ?? 0) + 1; depth += r.depth; embers += r.embers; }
  return { win: win / n, depth: depth / n, mins: win ? time / win / 60 : 0, embers: embers / n, died };
};
describe('balance (bots playing whole runs)', () => {
  it('a new player gets somewhere, a skilled one can win, and the village helps', () => {
    const novice = sample(0.25, 24, 0), mid = sample(0.6, 24, 0), pro = sample(0.95, 24, 0), midUp = sample(0.6, 24, 3);
    console.log({ novice, mid, pro, midUp });
    expect(novice.depth).toBeGreaterThan(2.5); expect(novice.win).toBeLessThan(0.3);
    expect(pro.win).toBeGreaterThan(0.25); expect(pro.win).toBeGreaterThan(novice.win);
    expect(midUp.depth).toBeGreaterThan(mid.depth); expect(midUp.win).toBeLessThan(0.95);
    expect(novice.embers).toBeGreaterThan(20);
  });
  it('every hero is viable and none runs away with it', () => {
    const rows = (Object.keys(HEROES) as HeroId[]).map((h) => { const mate = ({ orla: 'kael', moss: 'kael', tobin: 'kael', hadrik: 'sable', sable: 'orla' } as Partial<Record<HeroId, HeroId>>)[h] ?? 'orla'; const r = sample(0.7, 12, 2, [h, mate]); return { h, depth: +r.depth.toFixed(1), win: +r.win.toFixed(2), mins: +r.mins.toFixed(1) }; });
    console.table(rows); const d = rows.map((r) => r.depth);
    expect(Math.min(...d)).toBeGreaterThan(5); expect(Math.max(...d) / Math.min(...d)).toBeLessThan(2.2);
  });
  it('a few early runs buy the first new hero', () => { const s = freshSave(); let n = 0; while (s.embers < 60 && n < 10) { const r = playRun(s, 50 + n, 0.35); finishRun(s, r); n++; } console.log('runs to first unlock', n); expect(n).toBeLessThanOrEqual(3); });
});
