// Races gadgets against each other, computer drivers only, and reports the average finishing place for each.
//   node art/balance.mjs [races] [level]      every gadget at one level, plus a racer with none
//   node art/balance.mjs [races] sets         ways to spend four picks: spread out or all on one
//   node art/balance.mjs [races] stats        three extra points in one stat at a time: each should help about as much
//   node art/balance.mjs [races] parts        every kart part on its own
//   node art/balance.mjs [races] weights      light, medium and heavy racers against each other
//   node art/balance.mjs [races] builds       the most lopsided karts people could put together
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import { availableParallelism } from 'node:os';
import { Race } from '../src/sim/race.js'; import { TRACKS } from '../src/sim/tracks.js'; import { WILDSIDE } from '../src/sim/tracks2.js'; import { KARTS, DRIVERS, CLASSES, POINTS, PARTS, SLOTS, STATS, points } from '../src/sim/roster.js'; import { GADGET_IDS } from '../src/sim/gadgets.js';
const ALL = [...TRACKS, ...WILDSIDE];
/** Drivers, karts and grid places are dealt out evenly, so only the gadgets differ. */
export function trial(from, to, sets, cls = CLASSES[1]) {
  const names = Object.keys(sets), place = {}, use = {}, ev = {}; let time = 0;
  for (let n = from; n < to; n++) { const rot = Math.floor(n / names.length), entries = Array.from({ length: 10 }, (_, i) => { const name = names[(i + n) % names.length]; const x = sets[name], kart = x.kart ? KARTS.find((k) => k.id === x.kart) : KARTS[(i * 3 + rot * 7) % 10]; return { kart: x.plus ? { ...kart, pts: kart.pts.map((p, j) => p + x.plus[j]) } : kart, driver: x.w ? ((l) => l[(i * 2 + rot) % l.length])(DRIVERS.filter((d) => d.w === x.w)) : DRIVERS[(i * 4 + rot) % DRIVERS.length], human: -1, name, gear: Array.isArray(x) ? x : [], parts: x.parts }; }), r = new Race({ def: ALL[rot % ALL.length], cls, entries, seed: n * 13 + 5 });
    while (r.state !== 'over' && r.time < 400) { r.step([]); for (const e of r.events) { ev[e.type] = (ev[e.type] ?? 0) + 1; if (e.type === 'gadget') use[e.k.name] = (use[e.k.name] ?? 0) + 1; } r.events.length = 0; } time += r.finishers[0].finish; r.finishers.forEach((k, i) => (place[k.name] ??= []).push(i + 1)); }
  return { place, use, ev, time };
}
export async function many(N, sets) {
  const w = availableParallelism(), parts = await Promise.all(Array.from({ length: w }, (_, i) => new Promise((ok, no) => { const t = new Worker(new URL(import.meta.url), { workerData: { from: Math.floor((N * i) / w), to: Math.floor((N * (i + 1)) / w), sets } }); t.on('message', ok); t.on('error', no); })));
  const out = {}; for (const k of Object.keys(sets)) { const l = parts.flatMap((p) => p.place[k] ?? []), m = l.reduce((a, b) => a + b, 0) / l.length, sum = (f) => l.reduce((a, b) => a + f(b), 0) / l.length; out[k] = { place: +m.toFixed(2), err: +Math.sqrt(sum((b) => (b - m) ** 2) / l.length).toFixed(2), 'wins %': Math.round(100 * sum((p) => +(p === 1))), points: +sum((b) => POINTS[b - 1]).toFixed(1), uses: +(parts.reduce((a, p) => a + (p.use[k] ?? 0), 0) / l.length).toFixed(1) }; }
  const ev = {}; for (const p of parts) for (const [k, v] of Object.entries(p.ev)) ev[k] = (ev[k] ?? 0) + v / N; return { out, ev, time: parts.reduce((a, p) => a + p.time, 0) / N };
}
if (!isMainThread) parentPort.postMessage(trial(workerData.from, workerData.to, workerData.sets));
else if (process.argv[1].endsWith('balance.mjs')) {
  const N = +(process.argv[2] ?? 300), what = process.argv[3] ?? '1', g = (id, lv) => ({ id, lv }); let sets;
  if (what === 'sets') sets = { 'hook 3 + oil 1': [g('hook', 3), g('oil', 1)], 'hook 2 + oil 2': [g('hook', 2), g('oil', 2)], 'lid 3 + pogo 1': [g('lid', 3), g('pogo', 1)], 'lid 2 + pogo 2': [g('lid', 2), g('pogo', 2)], 'vac 2 + hook 2': [g('vac', 2), g('hook', 2)], 'vac 2 + oil 2': [g('vac', 2), g('oil', 2)], 'pogo 2 + vac 2': [g('pogo', 2), g('vac', 2)], 'lid 2 + oil 2': [g('lid', 2), g('oil', 2)], 'hook 2 + lid 2': [g('hook', 2), g('lid', 2)], 'pogo 2 + oil 2': [g('pogo', 2), g('oil', 2)] };
  else if (what === 'stats') { sets = { none: {} }; STATS.forEach(([id], i) => (sets[id] = { plus: STATS.map((_, j) => (j === i ? 3 : 0)) })); }
  else if (what === 'weights') sets = { light: { w: 'light' }, medium: { w: 'medium' }, heavy: { w: 'heavy' } };
  else if (what === 'karts') sets = Object.fromEntries(KARTS.map((k) => [k.id, { kart: k.id }]));
  else if (what === 'parts') { sets = { stock: {} }; for (const q of SLOTS) for (const p of PARTS[q].list.slice(1)) sets[p.id] = { parts: { [q]: p.id } }; }
  else if (what === 'builds') { sets = { stock: { kart: 'cart' } }; STATS.forEach(([id], i) => { const best = (l) => [...l].sort((a, b) => b.pts[i] - a.pts[i])[0].id; sets['all ' + id] = { kart: best(KARTS), parts: Object.fromEntries(SLOTS.map((q) => [q, best(PARTS[q].list)])) }; }); }
  else { sets = Object.fromEntries(GADGET_IDS.map((id) => [id, what === '0' ? [] : [g(id, +what)]])); if (what !== '0') sets.none = []; }
  const r = await many(N, sets); console.table(r.out); console.log('per race:', ['gadget', 'spin', 'oiled', 'grab', 'reflect', 'robbed', 'burst'].map((k) => `${k} ${(r.ev[k] ?? 0).toFixed(1)}`).join(', '), '· winner', r.time.toFixed(0), 's');
}
