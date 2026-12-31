// The fly-over before a race: a few gliding shots over the best bits of the course, then along the front of the grid. Under twenty seconds, and any button skips it.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (u) => u * u * (3 - 2 * u);
const SHOT = 3.3, GRID = 3, SPEED = 34;
/** The height of the road, evened out so the camera does not nod over every bump. */
const deck = (T, s) => { let y = 0; for (let i = -3; i <= 3; i++) y += T.sample(T.y, T.wrap(s + i * 9)); return y / 7; };
const mid = (T, s, lat = 0) => { let x = 0, z = 0; for (let i = -2; i <= 2; i++) { const p = T.point(T.wrap(s + i * 8), lat); x += p.x / 5; z += p.z / 5; } return [x, z]; };
/** Under a roof, down a hole or up a loft there is nothing to see from the air. */
const shut = (T, s) => [...(T.rooms ?? [])].some((z) => T.wrap(s - z.s0 + 16) < z.s1 - z.s0 + 32) || (T.def.dark ?? []).some(([a, b]) => T.wrap(s - a * T.length + 14) < (b - a) * T.length + 28);
/** How much there is to look at from here on: hills, bends, jumps, water, things built over the road. */
function worth(T, s) {
  let v = 0, L = SPEED * SHOT + 40; const y0 = deck(T, s); let hi = y0, lo = y0, turn = 0, a = T.point(T.wrap(s), 0).a; for (let d = 0; d < L; d += 10) { if (shut(T, s + d)) return -1; const y = T.sample(T.y, T.wrap(s + d)); hi = Math.max(hi, y); lo = Math.min(lo, y); const b = T.point(T.wrap(s + d), 0).a; turn += Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))); a = b; }
  v += Math.min(2, (hi - lo) / 9) + Math.min(2, turn / 1.6); const near = (q, w) => { const d = T.wrap((q ?? -1e9) - s); if (d > 20 && d < L) v += w; }; for (const r of T.ramps) near(r.s, 0.7); for (const h of T.hazards) near(h.s, 0.35); for (const z of T.zones) near(z.s0, 1); for (const b of T.branches) if (b.s0 !== undefined) near(b.s0, 0.8); return v;
}
/** Where to look: chosen by hand for a course (`tour`, as parts of the lap), or the most interesting stretches spread round it. */
function spots(T, n) {
  if (T.def.tour) return T.def.tour.slice(0, n).map((u) => u * T.length); const span = T.def.sprint ? T.def.sprint * T.length : T.length, l = []; for (let s = 30; s < span - 60; s += 20) { const v = worth(T, s); if (v >= 0) l.push([v + Math.sin(s * 12.9) * 0.05, s]); }
  l.sort((a, b) => b[0] - a[0]); const o = []; for (const far of [span / (n + 1.6), SPEED * SHOT + 20]) for (const [, s] of l) if (o.length < n && o.every((q) => Math.abs(T.delta(q, s)) > far)) o.push(s); return o.sort((a, b) => a - b);
}
export class Tour {
  constructor(race) { const T = race.track; this.T = T; this.shots = spots(T, 4); this.time = this.shots.length * SHOT + GRID; const m = race.karts.map((k) => T.delta(0, k.ms)); this.head = Math.max(...m); this.tail = Math.min(...m); }
  /** The camera at a moment: where it is, what it looks at, how far into the shot it is, and how far round the lap. */
  at(t) {
    const T = this.T, i = Math.floor(t / SHOT); if (i < this.shots.length) {
      const u = t / SHOT - i, s0 = this.shots[i], s = s0 + SPEED * SHOT * u, first = i === 0, up = first ? 26 - 12 * soft(u) : [0, 11, 15, 9.5][i] + (i % 2 ? 4 * u : -4 * u), side = (i % 2 ? 1 : -1) * (T.hw * 0.55) * (1 - 1.4 * u), [x, z] = mid(T, s, side), ah = first ? 62 : 44, [a, b] = mid(T, s + ah); return { eye: [x, Math.max(deck(T, s), T.sample(T.y, T.wrap(s)) - 2) + up, z, a, deck(T, s + ah) + (first ? 1 : 1.6), b], u, i, s: T.wrap(s) };
    }
    const u = clamp((t - this.shots.length * SHOT) / GRID, 0, 1), w = T.hw * 0.62, p = T.point(T.wrap(this.head + 7.5 - 2.5 * u), -w + 2 * w * soft(u)), q = T.point(T.wrap(this.head - 4), (-w + 2 * w * soft(u)) * 0.35), y = T.height(T.wrap(this.head + 6), 0); return { eye: [p.x, y + 2 + 1.1 * u, p.z, q.x, T.height(T.wrap(this.head - 4), 0) + 1, q.z], u, i: this.shots.length, s: 0 };
  }
}
