import { HEROES } from '../src/sim/content';
import { rand } from '../src/sim/rng';
import type { Input, World } from '../src/sim/types';
import { alive, nearest, step, teleHits, WAKE_NEED } from '../src/sim/world';
import { boonChoices, chooseDoor, doorChoices, enterRoom, finishRun, freshSave, leaveRoom, runMods, startRun, takeBoon, type Run, type Save } from '../src/sim/run';

/** skill 0..1: how often it notices danger, dodges in time and swaps for reactions. */
export function botInput(w: World, s: { rng: number; think: number; last: Input }, skill: number): Input {
  s.think--; if (s.think > 0) return { ...s.last, dash: false, swap: false, skill: false, wake: false };
  s.think = Math.round(16 - skill * 11);
  const p = w.p, h = HEROES[w.party[w.active]!], f = nearest(w, p.x, p.y), i: Input = { mx: 0, my: 0, attack: !!f, skill: false, dash: false, swap: false, wake: false };
  if (f) {
    const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1, want = h.atk.kind === 'arc' ? h.atk.range * 0.7 + f.r * 0.5 : 170, k = d > want + 15 ? 1 : d < want - 25 ? -0.9 : 0;
    i.mx = (dx / d) * k - (dy / d) * 0.45; i.my = (dy / d) * k + (dx / d) * 0.45;
    i.mx += (w.w / 2 - p.x) / w.w * 0.8; i.my += (w.h / 2 - p.y) / w.h * 0.8;
    i.skill = d < 230 && rand(s) < 0.2 + skill * 0.6; i.swap = rand(s) < 0.03 + skill * 0.16; i.wake = p.wake >= WAKE_NEED && (f.boss || alive(w).length > 3);
  }
  const t = w.tele.find((q) => teleHits(q, p.x, p.y, 14));
  if (t && rand(s) < 0.35 + skill * 0.6) { const a = t.shape === 'circle' ? Math.atan2(p.y - t.y, p.x - t.x) : t.ang + Math.PI / 2 * (Math.sin(Math.atan2(p.y - t.y, p.x - t.x) - t.ang) >= 0 ? 1 : -1); i.mx = Math.cos(a); i.my = Math.sin(a); if (t.dur - t.t < 0.28 && rand(s) < skill) i.dash = true; }
  const o = w.shots.find((q) => q.foe && Math.hypot(q.x - p.x, q.y - p.y) < 75); if (o && rand(s) < skill * 0.8) { i.mx = -o.vy / 150; i.my = o.vx / 150; }
  return (s.last = i);
}
export function playRoom(w: World, skill: number, seed: number, cap = 60 * 180): World { const s = { rng: seed, think: 0, last: { mx: 0, my: 0, attack: false, skill: false, dash: false, swap: false, wake: false } }; for (let t = 0; t < cap && w.state === 'fight'; t++) { step(w, botInput(w, s, skill)); w.ev = []; } return w; }
export function playRun(save: Save, seed: number, skill: number): Run {
  const r = startRun(save, seed), g = { rng: seed ^ 77 };
  for (let guard = 0; guard < 60 && !r.over; guard++) {
    if (r.pending === 'fight') { const w = enterRoom(save, r); playRoom(w, skill, seed + guard); if (w.state === 'fight') throw new Error('stalemate in room ' + r.depth + ' ' + w.foes.map((f) => f.def)); leaveRoom(r, w); }
    else if (r.pending === 'boon') { const c = boonChoices(r, runMods(save, r).luck); takeBoon(save, r, c[Math.floor(rand(g) * c.length)]?.id ?? null); }
    else { const d = doorChoices(r), hurt = r.hp < 55; chooseDoor(save, r, (hurt && d.find((x) => x.kind === 'spring')) || d[Math.floor(rand(g) * d.length)]!); }
  }
  return r;
}
export { finishRun, freshSave };
