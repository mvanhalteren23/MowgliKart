// How the characters in the road move: limbs that curl, feet that stay where they are put, parts that swing on after the body has stopped, and what everybody does
// when somebody comes near or drives into them. Used by foes.js, home.js and cast.js.
import * as THREE from 'three';
import { mesh, reach } from './models3d.js';
import { SMALL } from '../../src/sim/track.js';
const sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;
export const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (t) => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, frac = (v) => v - Math.floor(v), lerp = (a, b, t) => a + (b - a) * t;
/** Everybody in the road is this much of the size they were modelled at; track.js makes the space they take up smaller by the same amount. */
export { SMALL } from '../../src/sim/track.js';
export const G = (...m) => { const g = new THREE.Group(); if (m.length) g.add(...m); return g; }, hang = (g, m, x, y, z, s = 1) => { m.position.set(x, y, z); m.scale.multiplyScalar(s); g.add(m); return m; };
/** A piece that knows how long it is, so it can be curled by an angle. */
export const limb = (n) => { const m = mesh(n); m.reach = reach(n); return m; };
const q11 = (v) => cl(Math.round(v * 320) + 1024, 0, 2047);
/** What the renderer wants to hear: two curls in radians a metre, and how the limb lies (0 hangs or stands, 1 lies along, 2 sticks out sideways, 3 lies along and its ends go opposite ways). */
export const bent = (k1, k2, ax = 0) => (abs(k1) < 0.003 && abs(k2) < 0.003 ? 0 : -((ax * 2048 + q11(k1)) * 2048 + q11(k2) + 1));
/** Curl a limb so that its tip has turned by `a` (hanging: forwards; lying or sticking out: up) and by `b` sideways. */
export function curl(m, a, b = 0, ax = 0) { const L = m.reach[ax === 0 ? 1 : ax === 2 ? 0 : 2]; m.bend = bent(a / L, b / L, ax); return m; }
/** Springs towards v and swings past it: f = how quick (times a second), z = how soon it settles. */
export function spring(u, k, v, dt, f = 2.4, z = 0.34) { const w = f * 6.2832, d = Math.min(dt || 0.016, 0.034), V = k + '_'; if (u[k] === undefined) { u[k] = v; u[V] = 0; } for (let i = 0; i < 2; i++) { u[V] += (w * w * (v - u[k]) - 2 * z * w * u[V]) * d * 0.5; u[k] += u[V] * d * 0.5; } return u[k]; }
export const ease = (u, k, v, dt, q = 7) => (u[k] = (u[k] ?? v) + (v - (u[k] ?? v)) * Math.min(1, (dt || 0.016) * q));
/** What every one of them keeps: lean, where it looks, how excited it is (mad), the start it gives when it first sees you (wow) and the fun it has after a bump (joy). */
export function mood(o, h, dt) {
  const u = (o.userData.m ??= { step: [false, false], w: 0, g: 9, j: 9, was: h.got }); dt ||= 0.016; u.dt = dt; u.g += dt; u.j += dt;
  spring(u, 'tip', cl(h.turn * h.v * 0.016, -0.3, 0.3), dt, 1.9, 0.4); spring(u, 'nose', cl(-h.push * 0.02, -0.16, 0.16), dt, 2.3, 0.35); spring(u, 'look', h.near < 60 ? cl(h.look, -1.15, 1.15) : sin(u.w * 0.11 + h.phase * 3) * 0.5, dt, 1.7, 0.55);
  const m = sm((30 - h.near) / 16); if (m > 0.3 && u.mad < 0.3 && u.g > 4) u.g = 0; u.mad = (u.mad ?? 0) + (m - (u.mad ?? 0)) * Math.min(1, dt * 8);
  if (h.got !== u.was) { u.was = h.got; u.j = 0; } u.wow = u.g < 0.7 ? sin((u.g / 0.7) * PI) * (1 - u.g) : 0; u.joy = u.j < 1.5 ? sm(u.j / 0.12) * (1 - sm((u.j - 1.2) / 0.3)) : 0; return u;
}
/** Walking and running on two or four legs of length L. A foot on the ground stays there while the body goes over it; the faster it goes, the longer it is in the air between steps.
 *  Returns for each leg: r its swing, up how far it is lifted (0..1), knee how much it is folded; and y, how far the hips drop, S the swing for arms and shoulders, and land, true when a foot has just come down. */
export function walk(u, h, L, { A = 0.78, lo = 0.52, hi = 0.37, fast = 6, off = [0, 0.5] } = {}) {
  const d = h.dist - (u.d0 ?? h.dist), v = ease(u, 'sp', h.v, u.dt, 9), run = Math.min(1, v / 2.2), D = lerp(lo, hi, cl(v / fast, 0, 1)), a = A * (0.3 + 0.7 * run), sa = sin(a); u.d0 = h.dist; u.w += (d * PI * D) / (L * sa); const c = u.w / (2 * PI); let y = 0, n = 0, land = false;
  const legs = off.map((f, i) => { const q = frac(c + f), down = q < D; if (down) { const k = q / D, r = -Math.asin(sa * (1 - 2 * k)); y += L * (cos(r) - 1); n++; if (!u.step[i]) { u.step[i] = true; land = true; } return { r, up: 0, knee: 0, k }; } u.step[i] = false; const k = (q - D) / (1 - D), e = sm(k); return { r: Math.asin(sa * (1 - 2 * e)), up: sin(k * PI) * run, knee: sin(Math.min(1, k * 1.25) * PI) * run, k: -1 }; });
  return { legs, run, land, air: n ? 0 : 1, y: spring(u, 'hip', n ? y / n : 0.1 * L * run, u.dt, 5, 0.6), S: sin(u.w), C: cos(u.w) };
}
/** Put a leg where walk() says: it folds as it swings through. */
export function leg(m, q, y, { lift = 0.16, fold = 1.15, hipY = 0 } = {}) { m.rotation.x = q.r - q.knee * 0.32; m.position.y = y + hipY + q.up * lift; curl(m, -q.knee * fold); }
/** Wraps a character: makes it its proper size, squashes and stretches it, and lets it hop for joy when it has knocked somebody over. `hops`: it has legs or wings and may spin round. */
export function alive(make, { hops = true, flat = 0 } = {}) {
  return () => {
    const o = make(), f = o.userData.pose, k = o.scale.x * SMALL, l = o.userData.light; let view = null; if (l) { l[0] *= SMALL; } o.scale.setScalar(k); void flat;
    o.userData.pose = (p, h, t, i, dt, fx) => {
      if (!view) { view = Object.create(h); Object.defineProperty(view, 'dist', { get: () => h.dist / SMALL }); } const y = o.position.y; f(p, view, t, i, dt, fx); const u = o.userData.m; if (!u) return; const e = u.joy, b = e ? abs(sin(u.j * 9.4)) : 0;
      o.position.y = y + (o.position.y - y) * SMALL + (hops ? b * 0.75 * e : 0) + (hops ? u.wow * 0.3 : 0); spring(u, 'sq', (hops ? u.wow * 0.13 : u.wow * 0.05) + (hops ? (b - 0.45) * 0.2 * e : 0) + (u.push ?? 0), dt, 5, 0.3); u.push = 0; const q = cl(u.sq, -0.2, 0.25); o.scale.set(k * (1 - q * 0.5), k * (1 + q), k * (1 - q * 0.5));
      if (hops && u.j < 0.62) o.rotation.y += sm(u.j / 0.62) * 2 * PI; else if (!hops && e) o.rotation.z += sin(u.j * 24) * 0.05 * e; if (dt && fx && e > 0.3 && Math.random() < dt * 16) fx.puff(o.position.x + (Math.random() - 0.5) * 2, o.position.y + 2.6 * k, o.position.z + (Math.random() - 0.5) * 2, { color: ['#ffd24a', '#ff7ab0', '#8be0ff'][Math.floor(Math.random() * 3)], glow: 2, size: 0.24, life: 0.9, vy: 4, spread: 2.5, g: 7 });
    }; return o;
  };
}
