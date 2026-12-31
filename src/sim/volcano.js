// Mount Grumble, the volcano that is asleep until somebody drives round him. How cross he is goes up and down on a Richter scale from 0 to 10:
// it creeps up in fits and starts, the ground shakes harder and harder, at the top he erupts, and crumpled balls of burning paper come down on the road. Then he dozes off again.
// This file decides how high the needle stands, when he goes off and where every ball will land. native/js/book-volcano.js draws it and native/js/main.js shows the dial.
import { clamp, lerp } from './track.js';
/** Seconds from asleep to the eruption, how high it reads by then, and how many balls that makes, chapter by chapter: he sleeps less and less soundly. */
export const TEMPER = [{ rest: 17, climb: 20, peak: [6.4, 7.6], balls: 4 }, { rest: 14, climb: 18, peak: [7.4, 8.6], balls: 6 }, { rest: 11, climb: 17, peak: [8.3, 9.4], balls: 8 }];
/** What the needle points at. */
export const MOODS = [[0, 'Asleep'], [1.6, 'Snoring'], [3.2, 'Grumbling'], [5, 'Shaking'], [6.4, 'Look out!']];
export const FLIGHT = 2.7, WARN = 1.7, BLOW = 5.2; // seconds a ball is in the air, for how many of those its landing place is marked, and how long he goes on throwing
export class Volcano {
  constructor(live, d) {
    const T = (this.T = live.T), L = T.length, m = T.flip; this.live = live; this.race = live.race; this.d = d; this.x = d.x * m; this.z = d.z; this.y = d.y; this.r = d.r;
    this.s = Object.fromEntries(['climb', 'mouth', 'ear', 'in', 'low', 'chute', 'top'].map((k) => [k, d[k] * L])); this.level = 0.6; this.state = 'doze'; this.t = 0; this.wait = 9; this.bombs = []; this.uid = 0; this.count = 0; this.jolt = 0; this.told = 0; this.set();
  }
  get temper() { return TEMPER[Math.min(TEMPER.length - 1, this.T.chapter)]; }
  set() { const q = this.temper, r = this.live.rnd; this.peak = lerp(q.peak[0], q.peak[1], r()); this.climb = q.climb * (0.88 + 0.24 * r()); this.seed = r() * 9; }
  /** The word under the needle. */
  get mood() { if (this.state === 'blow') return 'ERUPTION!'; let w = MOODS[0][1]; for (const [n, q] of MOODS) if (this.level >= n) w = q; return w; }
  /** 0..1: how much the ground is trembling. */
  get shake() { return this.state === 'blow' ? clamp(1 - this.t / BLOW, 0.25, 1) * 0.7 : clamp((this.level - 3.6) / 9, 0, 1) * (0.45 + 0.55 * this.jolt); }
  /** The last big one: straight to the very top. */
  roar() { if (this.state === 'blow') { this.again = true; return; } this.again = false; this.big = true; this.peak = 10; this.state = 'climb'; this.t = Math.max(this.t, this.climb * 0.86); this.from = Math.max(this.level, 6); }
  step(dt) {
    const { race } = this; this.t += dt; this.jolt = Math.max(0, this.jolt - dt * 1.3);
    if (this.state === 'doze') { this.level += (0.6 + 0.35 * Math.sin(race.time * 1.1) - this.level) * Math.min(1, dt * 0.9); if (this.t > this.wait) { this.state = 'climb'; this.t = 0; this.from = this.level; this.told = 0; this.set(); } }
    else if (this.state === 'climb') {
      // in fits and starts: it leans on a stair, slips back a little, and jumps to the next
      const u = clamp(this.t / this.climb, 0, 1), n = 5, k = u * n, i = Math.floor(k), f = k - i, stair = (i + (f < 0.72 ? 0.12 * Math.sin(f * 9 + this.seed) : (f - 0.72) / 0.28)) / n, want = lerp(this.from, this.peak, clamp(stair, 0, 1) ** 1.15); this.level += (want - this.level) * Math.min(1, dt * 9);
      if (i > this.told && i < n) { this.told = i; this.jolt = 1; race.emit('tremor', null, { f: clamp(this.level / 10, 0.1, 1), x: this.x, y: this.y, z: this.z, level: this.level, last: i === n - 1 }); }
      if (u >= 1) this.blow();
    } else { // throwing
      this.level += (lerp(this.peak, 5.4, clamp(this.t / BLOW, 0, 1)) + 0.35 * Math.sin(race.time * 17) - this.level) * Math.min(1, dt * 12); while (this.left > 0 && this.t > this.next) { this.throw(); this.left--; this.next += (BLOW - 0.8) / this.all; }
      if (this.t > BLOW) { this.state = 'doze'; this.t = 0; this.big = false; this.wait = this.temper.rest * (0.8 + 0.5 * this.live.rnd()); if (this.again) this.roar(); }
    }
    this.level = clamp(this.level, 0, 10); for (const b of this.bombs) { const was = b.t; b.t -= dt; if (was > 0 && b.t <= 0) this.land(b); } if (this.bombs.length && this.bombs[0].t < -1.4) this.bombs = this.bombs.filter((b) => b.t > -1.4);
  }
  blow() {
    const { race, T } = this; this.state = 'blow'; this.t = 0; this.count++; this.all = this.left = this.temper.balls + (this.big ? 4 : 0); this.next = 0.15; this.jolt = 1; race.emit('erupt', null, { x: this.x, y: this.y, z: this.z, level: this.peak, big: !!this.big });
    if (this.big) for (const k of race.karts) if (k.path === T && k.assist !== 'little' && !(k.fall > 0)) T.stunts?.toss(race, k, 3.2); // everybody on the ground is bounced off it
  }
  /** May one come down here? Under the open sky, on a proper road, clear of ramps and of whatever else is going on. */
  free(s) { const T = this.T, q = this.s; if (T.form(T, s) !== 'kart' || (s > q.mouth - 14 && s < q.in + 78) || s > q.low - 16 && s < q.top) return false; if (Math.abs(T.delta(0, s)) < 12) return false; return !T.ramps.some((r) => T.delta(r.s, s) > -16 && T.delta(r.s, s) < 34); }
  /** Always a little in front of somebody, a person as often as not, and never two on the same patch. */
  throw() {
    const { T, race } = this, r = this.live.rnd, l = race.karts.filter((k) => !k.done && k.path === T && k.form !== 'shot'), men = l.filter((k) => k.human >= 0); if (!l.length) return;
    for (let i = 0; i < 9; i++) {
      const from = men.length && r() < 0.5 ? men : l, k = from[Math.floor(r() * from.length)], s = T.wrap(k.loc.s + Math.max(10, k.v) * (FLIGHT - 0.35) + r() * 46), w = T.HW(s) - 1.4, lat = (r() * 2 - 1) * w; if (!this.free(s)) continue; const p = T.point(s, lat); if (this.bombs.some((b) => b.t > -0.5 && Math.hypot(b.x - p.x, b.z - p.z) < 6.4)) continue;
      // there is always a way past: two of them never lie side by side across the whole road
      const by = this.bombs.filter((b) => b.t > 0 && Math.abs(T.delta(b.s, s)) < 10); if (by.length > 1 || (by.length && Math.abs(by[0].lat - lat) < 8.5)) continue;
      const a = r() * 6.283; this.bombs.push({ id: ++this.uid, s, lat, x: p.x, y: p.y, z: p.z, a: p.a, t: FLIGHT, r: 2.3, x0: this.x + Math.sin(a) * this.r * 0.35, y0: this.y - 3, z0: this.z + Math.cos(a) * this.r * 0.35, up: 26 + r() * 16, spin: r() * 6 }); return;
    }
  }
  /** Where a ball is now: up out of the crater, over the top and down. After it lands it bounces off the outer edge of the road. */
  where(b, out = {}) { const u = clamp(1 - b.t / FLIGHT, 0, 1), e = Math.max(0, -b.t); out.x = lerp(b.x0, b.x, u); out.z = lerp(b.z0, b.z, u); out.y = lerp(b.y0, b.y + 1.1, u) + 4 * b.up * u * (1 - u); if (e > 0) { const g = (b.lat < 0 ? -1 : 1) * e * 9; out.x += -Math.cos(b.a) * g; out.z += Math.sin(b.a) * g; out.y = b.y + 1.1 + Math.abs(Math.sin(e * 4.4)) * 3.2 * Math.max(0, 1 - e * 0.7) - Math.max(0, e - 0.9) * 7; } out.e = e; out.u = u; return out; }
  land(b) {
    const { race } = this; race.emit('drop', null, { x: b.x, y: b.y, z: b.z, id: 'grumble' });
    for (const k of race.karts) { if (k.held || k.done || k.fall > 0 || Math.hypot(k.x - b.x, k.z - b.z) > b.r + 0.35 || Math.abs(k.y - b.y) > 2.6) continue; if (k.assist === 'little') k.v *= 0.7; else race.hit(k, null, 'stone', b); }
  }
}
