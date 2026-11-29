// Weapon balance for Sky Canyon:  node scripts/balance-planes.mjs [racesPerCourse=36] [class=100]   (DOG_ONLY=1: dogfight only)
// 8 equal-skill AI pilots per race; weapons rotate through every grid slot so no weapon gets a better start.
// Race mode: mean finishing place (4.5 = perfectly average) and win share (12.5% = fair) per weapon.
// Dogfight: knock-outs and deaths per pilot-match per weapon.
import { Course, COURSES, RACE_COURSES } from '../src/planes/course.js';
import { Race, WEAPON_IDS } from '../src/planes/sim.js';

const N = +(process.argv[2] ?? 36), cls = +(process.argv[3] ?? 100);
const stat = () => Object.fromEntries(WEAPON_IDS.map((w) => [w, { n: 0, place: 0, wins: 0, hits: 0, fired: 0, kills: 0, deaths: 0 }]));
const run = (courseId, k) => {
  const c = new Course(COURSES[courseId]);
  const entries = Array.from({ length: 8 }, (_, i) => ({ id: i, name: 'P' + i, skill: 1, weapon: WEAPON_IDS[(i + k) % WEAPON_IDS.length] }));
  const r = new Race(c, entries, { seed: 1000 + k * 7919, cls });
  const hits = new Map(), fired = new Map();
  for (let i = 0; i < 60 * 600 && !r.done; i++) {
    r.step(1 / 60);
    for (const e of r.events) {
      if (e.type === 'fire') fired.set(e.id, (fired.get(e.id) ?? 0) + 1);
      if (e.type === 'hit' && e.by >= 0 && e.by !== e.id && ['rocket', 'flak', 'mine', 'emp', 'grapple'].includes(e.kind)) hits.set(e.by, (hits.get(e.by) ?? 0) + 1);
      if (e.type === 'smoked' && e.by >= 0) hits.set(e.by, (hits.get(e.by) ?? 0) + 1);
    }
    r.events.length = 0;
  }
  return { r, hits, fired };
};
const report = (title, S, dog) => {
  console.log(`\n${title}`);
  console.log(dog ? 'weapon      KOs/match  deaths/match  fired  hits' : 'weapon      mean place   win %   fired/race  hits/race');
  for (const w of WEAPON_IDS) {
    const s = S[w];
    if (dog) console.log(`${w.padEnd(10)}  ${(s.kills / s.n).toFixed(2).padStart(8)}  ${(s.deaths / s.n).toFixed(2).padStart(11)}  ${(s.fired / s.n).toFixed(1).padStart(5)}  ${(s.hits / s.n).toFixed(1).padStart(4)}`);
    else console.log(`${w.padEnd(10)}  ${(s.place / s.n).toFixed(2).padStart(9)}   ${((100 * s.wins) / s.n).toFixed(1).padStart(5)}   ${(s.fired / s.n).toFixed(1).padStart(9)}  ${(s.hits / s.n).toFixed(1).padStart(8)}`);
  }
  const means = WEAPON_IDS.map((w) => (dog ? S[w].kills : S[w].place) / S[w].n);
  console.log(`spread (best - worst): ${(Math.max(...means) - Math.min(...means)).toFixed(2)}`);
  return means;
};
const all = stat(), out = {};
for (const id of process.env.DOG_ONLY ? [] : RACE_COURSES) {
  const S = stat();
  for (let k = 0; k < N; k++) {
    const { r, hits, fired } = run(id, k);
    r.results.forEach((pid, i) => { const p = r.byId.get(pid); for (const T of [S, all]) { const s = T[p.weapon]; s.n++; s.place += i + 1; if (i === 0) s.wins++; s.hits += hits.get(pid) ?? 0; s.fired += fired.get(pid) ?? 0; } });
  }
  out[id] = report(`${COURSES[id].name} (${N} races, ${cls}cc)`, S, false);
}
if (!process.env.DOG_ONLY) out.all = report(`ALL RACE COURSES`, all, false);
{
  const S = stat();
  for (let k = 0; k < Math.max(12, N / 2); k++) {
    const { r, hits, fired } = run('arena', k);
    for (const p of r.planes) { const s = S[p.weapon]; s.n++; s.kills += p.kills; s.deaths += p.deaths; s.hits += hits.get(p.id) ?? 0; s.fired += fired.get(p.id) ?? 0; }
  }
  out.arena = report(`DOGFIGHT ${COURSES.arena.name}`, S, true);
}
if (process.env.JSON) console.log(JSON.stringify(out));
