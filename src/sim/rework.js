// Four of the first ten courses with something of their own added on top: the map stays the way it was, what happens on it does not.
//   Surf Town      waves that wash over the road, a fairground pier in the air, giant beach balls, a Ferris wheel to drive under
//   Lantern Wall   fireworks going off in the road, big drums that throw you onto the pagoda roofs, a gate as high as a hill
//   Ember Island   in at the ribs of a dragon and out of its mouth, or up along its backbone; stone heads that breathe fire
//   Witching Wood  a clock whose pendulum swings through the road, cauldrons that throw you into the treetops, a hand out of the ground
// The words are the ones from stunts.js (lofts, hops, beats, rollers, levers); `over` is where the landmark stands. `gone` takes away something that would be in the way.
import { Track } from './track.js';
const r1 = (v) => Math.round(v * 10) / 10;
/** Points for a road that runs along the lap from a to b, `lat` metres to the right of it and `up` above it. */
const along = (T, a, b, lat, up, step = 18) => { const L = T.length, n = Math.max(4, Math.round(((b - a) * L) / step)), f = (v, u) => (typeof v === 'function' ? v(u) : v); return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, s = T.wrap((a + u * (b - a)) * L), p = T.point(s, f(lat, u)); return [r1(p.x), r1(p.z), r1(T.sample(T.y, s) + f(up, u))]; }); };
const hump = (lo, hi) => (u) => lo + (hi - lo) * Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) ** 0.7;
const REWORK = {
  surf: (T) => ({ blurb: 'Waves over the road, a pier in the air, beach balls as big as a bus and a Ferris wheel to drive under.', over: { ferris: 0.7785 },
    wide: [{ t: 0.962, len: 130, w: 5 }], gone: [0.9587, 0.6345],
    lofts: [{ look: 'pier', hw: 4.6, verge: 1, from: 0.531, to: 0.6, offLat: -9, end: 1.0, endH: 2.6, down: { len: 66 }, points: along(T, 0.531, 0.598, -23, hump(6.4, 9)), coins: [{ t: 0.1, lat: 0, n: 7 }, { t: 0.45, lat: -1.6, n: 6 }, { t: 0.72, lat: 1.6, n: 6 }], boxes: [0.6], pads: [{ t: 0.36, lat: 0 }] }],
    hops: [{ kind: 'ramp', t: 0.5205, lat: -5.6, w: 2.4, to: 0, dur: 1.0, h: 3.4 }],
    beats: [{ kind: 'wave', t: 0.398, side: 1, len: 13, period: 5.2, phase: 0 }, { kind: 'wave', t: 0.944, side: 1, len: 13, period: 5.2, phase: 0.2 }, { kind: 'wave', t: 0.976, side: 1, len: 13, period: 5.2, phase: 0.7 }],
    rollers: [{ look: 'ball', a: 0.606, b: 0.664, period: 4.8, speed: 20, r: 2.3, phase: 0.5 }],
    levers: [{ t: 0.9125, lat: 5, act: 'pot', look: 'ball', cool: 7, puts: [[0.9045, 4], [0.9, 0], [0.8955, -4]] }],
    pads: [{ t: 0.962, lat: 7 }, { t: 0.962, lat: -7 }], coins: [{ t: 0.952, lat: -7, n: 6 }, { t: 0.612, lat: 5, n: 7 }], hazards: [{ kind: 'crab', t: 0.205, amp: 6.5, speed: 1, r: 1.6 }] }),
  dragon: (T) => ({ blurb: 'Fireworks in the road, drums that throw you onto the rooftops and a gate as high as a hill.', over: { pagoda: 0.3165 },
    wide: [{ t: 0.963, len: 120, w: 5 }], gone: [0.6917, 0.197], boxMove: [[0.1791, 0.1525], [0.8574, 0.846]],
    lofts: [{ look: 'roofs', hw: 4.4, verge: 1, from: 0.196, to: 0.2655, offLat: 5, end: 1.0, endH: 2.6, points: along(T, 0.196, 0.263, 19, (u) => 6.6 + 1.4 * Math.sin(u * 9)), gaps: [[0.29, 0.38], [0.63, 0.72]], coins: [{ t: 0.06, lat: 0, n: 6 }, { t: 0.42, lat: 0, n: 5 }, { t: 0.76, lat: 0, n: 5 }], boxes: [0.52], pads: [{ t: 0.24, lat: 0 }, { t: 0.58, lat: 0 }] }],
    hops: [{ kind: 'mushroom', look: 'drum', t: 0.1775, lat: 5.4, w: 2.2, to: 0, dur: 1.25, h: 6.5 }, { kind: 'mushroom', look: 'drum', t: 0.1875, lat: 5, w: 2.2, to: 0, dur: 1.2, h: 6.5 }],
    beats: [[0.7, -5.5, 0], [0.7, 4.5, 0.5], [0.7135, -0.5, 0.25], [0.727, 5.5, 0], [0.727, -4.5, 0.5], [0.0145, -4.5, 0.2], [0.0145, 4.5, 0.7], [0.9655, -5.5, 0.4], [0.9655, 5.5, 0.9]].map(([t, lat, phase]) => ({ kind: 'geyser', look: 'rocket', t, lat, r: 2.3, period: 4, phase })),
    levers: [{ t: 0.4715, lat: -5, act: 'pot', look: 'lantern', cool: 7, puts: [[0.4635, -4], [0.459, 0], [0.4545, 4]] }],
    pads: [{ t: 0.956, lat: -7 }, { t: 0.956, lat: 7 }], coins: [{ t: 0.972, lat: 0, n: 7 }, { t: 0.304, lat: 4, n: 6 }], hazards: [{ kind: 'drum', t: 0.43, amp: 5.5, speed: 1.1, r: 1.7 }, { kind: 'drum', t: 0.928, amp: 5.5, speed: 1, r: 1.7 }] }),
  ember: (T) => ({ blurb: 'Through the ribs of a dragon or along its backbone, past stone heads that breathe fire.', over: { ribs: [0.1745, 0.2165], skull: 0.2215 },
    wide: [{ t: 0.632, len: 84, w: 5 }, { t: 0.042, len: 120, w: 5 }], gone: [0.167, 0.605], boxMove: [[0.68, 0.692]],
    lofts: [{ look: 'spine', hw: 4, verge: 1, from: 0.172, to: 0.24, offLat: 0, end: 1.3, endH: 3, points: along(T, 0.172, 0.2235, 0, (u) => 13.2 + 2.2 * Math.sin(Math.min(1, u) * Math.PI)), coins: [{ t: 0.15, lat: 0, n: 7 }, { t: 0.6, lat: 0, n: 6 }], boxes: [0.45], pads: [{ t: 0.8, lat: 0 }] }],
    hops: [], beats: [{ kind: 'geyser', look: 'lava', t: 0.1645, lat: -5.2, r: 3, period: 3.8, phase: 0, to: 0, dur: 1.5, h: 9 }, { kind: 'geyser', look: 'lava', t: 0.1645, lat: 5.2, r: 3, period: 3.8, phase: 0.5, to: 0, dur: 1.5, h: 9 },
      { kind: 'geyser', look: 'lava', t: 0.05, lat: -5.6, r: 2.4, period: 3.8, phase: 0.2 }, { kind: 'geyser', look: 'lava', t: 0.05, lat: 5.6, r: 2.4, period: 3.8, phase: 0.7 }, { kind: 'breath', t: 0.765, side: 1, len: 8, period: 4.2, phase: 0 }, { kind: 'breath', t: 0.779, side: -1, len: 8, period: 4.2, phase: 0.5 }, { kind: 'breath', t: 0.522, side: -1, len: 8, period: 4.2, phase: 0.25 }, { kind: 'breath', t: 0.535, side: 1, len: 8, period: 4.2, phase: 0.75 }],
    rollers: [{ look: 'lava', a: 0.622, b: 0.686, period: 4.6, speed: 20, r: 2.2, phase: 0.8 }],
    levers: [{ t: 0.2535, lat: -5.4, act: 'pot', look: 'lava', cool: 7, puts: [[0.2465, -4], [0.243, 0], [0.2395, 4]] }],
    pads: [{ t: 0.022, lat: -7 }, { t: 0.022, lat: 7 }], coins: [{ t: 0.03, lat: 0, n: 7 }, { t: 0.18, lat: 0, n: 8 }], hazards: [{ kind: 'golem', t: 0.31, amp: 6, speed: 0.62, r: 1.7 }] }),
  witch: (T) => ({ blurb: 'Mind the pendulum, take a cauldron up into the treetops and watch what comes out of the ground.', over: { clock: 0.2735 },
    wide: [{ t: 0.957, len: 120, w: 5 }, { t: 0.4, len: 60, w: 3 }], gone: [0.375, 0.605], boxMove: [[0.29, 0.287]],
    lofts: [{ look: 'trees', hw: 4.2, verge: 1, from: 0.594, to: 0.672, offLat: 8, end: 1.0, endH: 2.4, points: along(T, 0.594, 0.668, 20, (u) => 7.4 + 1.6 * Math.sin(u * 7)), coins: [{ t: 0.08, lat: 0, n: 6 }, { t: 0.4, lat: 0, n: 7 }, { t: 0.75, lat: 0, n: 6 }], boxes: [0.55], pads: [{ t: 0.3, lat: 0 }] }],
    hops: [], beats: [{ kind: 'geyser', look: 'brew', t: 0.5825, lat: -4.6, r: 3, period: 4.2, phase: 0, to: 0, dur: 1.35, h: 7 }, { kind: 'geyser', look: 'brew', t: 0.5825, lat: 4.6, r: 3, period: 4.2, phase: 0.5, to: 0, dur: 1.35, h: 7 }, { kind: 'foot', look: 'hand', t: 0.39, lat: -5.4, r: 3.5, period: 4.8, phase: 0 }, { kind: 'foot', look: 'hand', t: 0.402, lat: 5.4, r: 3.5, period: 4.8, phase: 0.5 }, { kind: 'foot', look: 'hand', t: 0.414, lat: -4.6, r: 3.5, period: 4.8, phase: 0.25 }, { kind: 'foot', look: 'hand', t: 0.426, lat: 5, r: 3.5, period: 4.8, phase: 0.75 }],
    levers: [{ t: 0.93, lat: 5.6, act: 'pot', look: 'pumpkin', cool: 7, puts: [[0.923, 4], [0.9185, 0], [0.914, -4]] }],
    pads: [{ t: 0.95, lat: -7 }, { t: 0.95, lat: 7 }], coins: [{ t: 0.965, lat: 0, n: 7 }], hazards: [{ kind: 'pend', t: 0.2735, amp: 6.8, speed: 1.2, r: 1.9 }, { kind: 'ghost', t: 0.355, amp: 6, speed: 0.8, r: 1.7 }, { kind: 'ghost', t: 0.036, amp: 5.5, speed: 0.8, r: 1.7 }] }),
};
export const REWORKED = Object.keys(REWORK);
export function rework(def) {
  const f = REWORK[def.id]; if (!f || def.of) return def; const { gone = [], boxMove = [], blurb, over, pads = [], coins = [], hazards = [], wide = [], ...new1 } = f(new Track(def));
  return { ...def, ...new1, stunts: true, blurb, over, wide: [...(def.wide ?? []), ...wide], pads: [...def.pads, ...pads], coins: [...def.coins, ...coins], hazards: [...def.hazards.filter((h) => !gone.includes(h.t)), ...hazards], boxes: def.boxes.map((t) => boxMove.find(([a]) => a === t)?.[1] ?? t) };
}
