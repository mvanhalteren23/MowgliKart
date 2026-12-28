// The moving things on the later pages of the book: stamping boots, hammers, sandbags, blowing candles, party poppers, hiccups, rolling peas, jellies and springs.
// The rules are in src/sim/stunts.js; every piece was cut out in art/pages2.py. `g` is the Page (book.js).
import * as THREE from 'three';
import { part } from './models3d.js';
import { clamp, lerp } from '../../src/sim/track.js';
import { beatAt } from '../../src/sim/stunts.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, ONE = [1, 1, 1], ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, pick = (l) => l[(Math.random() * l.length) | 0];
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
const PARTY = ['#ff8ac4', '#ffc93a', '#5fc0f0', '#8a62d0', '#7dffb0', '#ffffff'];
/** How each heavy thing comes down: its piece, how high it waits, its own turn, whether a string holds it. */
const DROP = { boot: ['pp.boot.0', 21, 0.08], hammer: ['pp.hamr.0', 6.4, 0], sandbag: ['pp.sack.0', 11.5, 0.05], ball: ['pp.cball.0', 30, 0] };
const ROLL = { pea: 'pp.pea.0', gob: 'pp.gob.0' }, HOP = { jelly: ['pp.wob.0', 0.92], spring: ['pp.sprng.0', 1.15] };

export function stuntsOf(g) {
  const T = g.T, X = T.stunts, q = {}; let d = null, all = 7;
  const put = (n, x, y, z, rx, ry, rz, sx, sy = sx, sz = sx, em = 0, flags = 1, order = 'YXZ') => d.put(part(n).gid, d.all + flags, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, order)), S.set(sx, sy, sz)).elements, ONE, 1, 9, em); void all;
  const slope = (s) => (T.height(T.wrap(s + 1), 0) - T.height(T.wrap(s - 1), 0)) / 2;
  /** A target on the ground: small while nothing is coming, growing and beating as it does. */
  const mark = (o, p, t, y = p.y) => { const w = q.live ? 0 : q.warn, k = o.r * (0.55 + 0.5 * w) * (w > 0 ? 1 + 0.07 * sin(t * (12 + 14 * w)) : 1); put('pp.dot.0', p.x, y + 0.07, p.z, -Math.atan(slope(o.s)), p.a, 0, k, 1, k, w > 0 ? 0.25 + 0.3 * w : 0); };
  /** Posts and beams that hold the high roads up: over the lap where the lap is underneath, a card leg where nothing is. */
  for (const b of X.lofts) { const C = { icing: ['#ff8ac4', '#ffffff'], hand: ['#ffc93a', '#8a5a3a'] }[b.def.look] ?? g.look.wall; for (let s = 14; s < b.main - 8; s += 20) { const p = b.point(s, 0), i = T.nearest(p.x, p.z)[0], L = T.locate(p.x, p.z, i, {}), room = T.LIM(L.s) + b.limit; if (Math.abs(L.lat) < room) g.portal(L.s, p.y - T.point(L.s, 0).y - 2.1, C, { w: Math.max(T.LIM(L.s) + 1.1, Math.abs(L.lat) + b.limit + 0.6), k: 0.6 }); else { const y = g.top(p.x, p.z) ?? -0.4; g.bag.add('pp.leg.0', g.mat(p.x, y, p.z, p.a, b.limit * 0.78, (p.y - y - 0.4) * 1.03, 11), { kind: 20 }); } } }
  for (const h of X.hops) h.sq = 0;
  for (const o of X.beats) { const p = (o.p = { ...T.point(o.s, o.lat) }); if (o.look === 'candle') { const c = T.point(o.s, o.side * (T.LIM(o.s) + 2.1)); o.c = { x: c.x, y: c.y, z: c.z, a: c.a - (o.side * PI) / 2 }; g.lit.push([p.x, p.y + 6, p.z, 12, 5, 2.8, 0.8, 7]); } }
  return (t, dt, fx, dd) => {
    d = dd; for (const h of X.hops) { h.sq *= Math.exp(-3.2 * dt); const [n, k] = HOP[h.look] ?? HOP.jelly, s = 1 + sin(t * 24) * h.sq * 0.45 + sin(t * 2.4 + h.s) * 0.04, p = (h.p ??= { ...T.point(h.s, h.lat) }), w = k / Math.sqrt(s); put(n, p.x, p.y, p.z, 0, p.a, 0, w, k * s, w); }
    for (const o of X.beats) { beatAt(o, t, q); const p = o.p, wet = T.form(T, o.s) === 'boat', y = p.y + (wet ? T.swell(T, o.s, o.lat, t) : 0), D = DROP[o.look];
      if (D) { const [n, top, sway] = D, up = 1 - q.down, w = q.warn * up; mark(o, p, t, y); put(n, p.x + sin(t * 41) * 0.14 * w, y + top * up * (o.look === 'boot' || o.look === 'hammer' ? lerp(1, 0.86, w) : 1), p.z, sway * sin(t * 1.3 + o.s) * up, p.a + PI, sway * cos(t * 1.1 + o.s) * up + 0.03 * sin(t * 38) * w, o.look === 'ball' ? o.r / 1.7 : o.look === 'boot' ? 0.86 : o.look === 'hammer' ? 1.08 : 1);
        if (dt && q.live && !o.boom) { if (wet) fx.burst(40, p.x, y + 0.4, p.z, { color: ['#ffffff', '#bfe6fa'], size: 0.9, life: 1.1, spread: 7, vy: 13, g: 16 }); else fx.burst(16, p.x, y + 0.3, p.z, { color: ['#ffffff', '#fff3dc'], size: 1.1, life: 0.7, spread: 9, flat: 0.25, drag: 3, a: 0.8 }); } }
      else if (o.look === 'candle') { const c = o.c, huff = q.live ? 1 : 0, s = 1 + 0.16 * q.warn * (1 - huff) + 0.03 * sin(t * 3 + o.s); put('pp.candle.1', c.x, c.y - 0.2, c.z, huff ? 0.24 : -0.14 * q.warn, c.a, huff ? sin(t * 40) * 0.02 : 0, 1.05 * (2 - s), 1.05 * s, 1.05 * (2 - s)); const fx1 = sin(c.a), fz1 = cos(c.a), W = 2 * T.LIM(o.s) * o.reach;
        if (q.warn > 0) for (let i = 0; i < 4; i++) { const u = ((t * (huff ? 1.9 : 0.5) + i / 4) % 1), l = huff ? lerp(1.5, W, u) : W * (0.25 + 0.2 * i), k = huff ? 0.7 + u * 1.3 : 0.55 + 0.1 * sin(t * 16 + i); if (huff) put('pp.puffy.0', c.x + fx1 * l, c.y + 1.2 + sin(u * 9 + i) * 0.3, c.z + fz1 * l, 0, t * 2 + i, 0, k * 0.42); else { const v = T.point(T.wrap(o.s), o.side * (T.LIM(o.s) - l)); put('pp.dot.0', v.x, v.y + 0.07, v.z, -Math.atan(slope(o.s)), v.a, 0, k * 1.8, 1, k * 1.8, 0.3 * q.warn); } }
        if (dt && huff) for (let i = 0; i < 2; i++) fx.puff(c.x + fx1 * 2, c.y + 2.6, c.z + fz1 * 2, { color: '#ffffff', size: 0.7, life: 0.5, vx: fx1 * 26, vz: fz1 * 26, vy: -2, spread: 2.4, grow: 2, a: 0.6 }); }
      else if (o.look === 'popper') { const s = 1 + 0.14 * q.warn * Math.abs(sin(t * 19)) * (q.live ? 0 : 1); mark(o, p, t, y); put('pp.popr.0', p.x, y + 0.35, p.z, 0, p.a, sin(t * 33) * 0.05 * q.warn * (q.live ? 0 : 1), 0.8 / s, 0.62 * s, 0.8 / s); if (dt && q.live) { for (let i = 0; i < 4; i++) fx.puff(p.x, y + 2.2, p.z, { color: pick(PARTY), size: 0.34 + Math.random() * 0.2, life: 1.7, vy: 15 + Math.random() * 8, g: 15, spread: 7, a: 1 }); d.light(p.x, y + 5, p.z, 18, 6, 4, 3); } }
      else { /* a spout: hiccups */ const k = q.live ? 1 : q.warn * 0.1; mark(o, p, t, y); if (q.warn > 0) { const h = q.live ? 0.92 + 0.08 * sin(t * 21) : k; put('pp.spout.0', p.x, y - 0.3, p.z, 0, t * 2.2, 0, o.r / 1.5, h, o.r / 1.5); } if (dt && (q.live || (q.warn > 0.4 && Math.random() < 0.3))) for (let i = 0; i < (q.live ? 3 : 1); i++) fx.puff(p.x, y + (q.live ? 11 : 0.4), p.z, { color: '#ffffff', size: 0.7, life: 1, vy: q.live ? 5 : 3, g: 12, spread: q.live ? 7 : 2, a: 0.8 }); }
      o.boom = q.live; }
    for (const o of X.rollers) { const n = ROLL[o.look] ?? ROLL.pea; for (const b of o.on ?? []) { const p = T.point(b.s, b.lat), y = p.y + o.r * 0.98 + b.up + (b.up <= 0 ? Math.abs(sin(b.t * 5)) * 0.3 : 0); put(n, p.x, y, p.z, (b.t * o.speed) / o.r, p.a, 0, o.r); if (dt && b.up <= 0.1 && Math.random() < dt * 14) fx.puff(p.x, p.y + 0.2, p.z, { color: '#ffffff', size: 0.6, life: 0.6, vy: 1, spread: 2, grow: 1.6, a: 0.5 }); } }
  };
}
