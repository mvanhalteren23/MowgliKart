// The other six of the first ten courses, each with something big of its own to drive through or under and something new going on; and five pages of the book.
//   Yeti Peak       somebody enormous asleep with one arm across the road, and the snowballs he has made
//   Tangle Temple   the inside of a hollow tree, and plants that snap
//   Robot Works     a kart wash, then the presses
//   Sugar Rush      a doughnut as high as a house round the road, fizzing bottles, gumballs
//   Moon Base       in at one side of a crashed saucer and out at the other, and a shower of meteors
//   Rattler Canyon  through the swing doors of the saloon, and tumbleweeds
// The words are the ones in stunts.js; `over` is where the landmark stands; rooms are drawn in native/js/more.js. t is a share of the lap, as everywhere.
import { Track } from './track.js';
const r1 = (v) => Math.round(v * 10) / 10;
/** Points for a road that runs along the lap from a to b (metres), `lat` to the right of it and `up` above it. */
export const along = (T, a, b, lat, up, step = 18) => { const n = Math.max(4, Math.round((b - a) / step)), f = (v, u) => (typeof v === 'function' ? v(u) : v); return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, s = T.wrap(a + u * (b - a)), p = T.point(s, f(lat, u)); return [r1(p.x), r1(p.z), r1(T.sample(T.y, s) + f(up, u))]; }); };
const beats = (L, l, o) => l.map(([s, lat, phase, x]) => ({ ...o, t: s / L, lat, phase, ...x }));
export const MORE_WORK = {
  yeti: (T, L) => ({ blurb: 'Tiptoe under the arm of somebody very big who is fast asleep, and mind the snowballs he made.', over: { sleeper: 512 / L }, beats: beats(L, [[512, -4.4, 0], [512, 4.4, 0.5], [590, 0, 0.25]], { kind: 'icicle', r: 1.7, period: 4.6 }),
    rollers: [{ look: 'snow', a: 1052 / L, b: 1150 / L, period: 4.6, speed: 19, r: 2.2, phase: 0.6 }],
    levers: [{ t: 966 / L, lat: 5.4, act: 'pot', look: 'snowball', cool: 7, puts: [[956 / L, 4], [949 / L, 0], [942 / L, -4]] }] }),
  jungle: (T, L) => ({ blurb: 'In at one end of a hollow tree and out at the other. The plants have not had breakfast yet.', over: {}, rooms: [{ a: 120 / L, b: 206 / L, kind: 'log' }],
    beats: beats(L, [[300, 4.4, 0.6], [962, -4.4, 0.3], [1046, -4.6, 0], [1060, 4.6, 0.5], [1074, -4.2, 0.25], [1088, 4.6, 0.75], [1626, -4.4, 0.1]], { kind: 'icicle', look: 'trap', r: 2.6, period: 4.4 }),
    levers: [{ t: 1452 / L, lat: 5, act: 'log', cool: 6, puts: [[1443 / L, 4], [1437 / L, 0], [1431 / L, -4]] }] }),
  robot: (T, L) => ({ blurb: 'Through the kart wash, past the presses, and mind your fingers.', over: {}, rooms: [{ a: 1508 / L, b: 1588 / L, kind: 'wash' }], gone: [0.7533],
    beats: beats(L, [[1922, -4.2, 0], [1922, 4.2, 0.5], [1942, -4.2, 0.5], [1942, 4.2, 0], [1962, 0, 0.25]], { kind: 'foot', look: 'press', r: 2.7, period: 4.4 }),
    levers: [{ t: 2062 / L, lat: -5, act: 'pot', look: 'nut', cool: 7, puts: [[2053 / L, -4], [2046 / L, 0], [2039 / L, 4]] }], hazards: [{ kind: 'spring', t: 196 / L, amp: 4, speed: 1, r: 1.5 }, { kind: 'gear', t: 700 / L, amp: 5.5, speed: 1, r: 1.8 }, { kind: 'gear', t: 305 / L, amp: 5, speed: 0.9, r: 1.8 }] }),
  candy: (T, L) => ({ blurb: 'Through the hole in a doughnut as high as a house. Somebody has shaken all the bottles.', over: { donut: 1362 / L }, hazards: [{ kind: 'gummy', t: 1300 / L, amp: -6, speed: 0.9, r: 1.8 }],
    beats: beats(L, [[560, -4.8, 0], [560, 4.8, 0.5], [578, 0, 0.25]], { kind: 'geyser', look: 'soda', r: 2.4, period: 4 }),
    rollers: [{ look: 'gum', a: 1132 / L, b: 1230 / L, period: 4.8, speed: 19, r: 2.1, phase: 0.4 }],
    levers: [{ t: 1096 / L, lat: 5.4, act: 'pot', look: 'gum', cool: 7, puts: [[1086 / L, 4], [1079 / L, 0], [1072 / L, -4]] }] }),
  moon: (T, L) => ({ blurb: 'Somebody parked a flying saucer on the road. Drive through it, and do not touch the buttons.', over: {}, rooms: [{ a: 526 / L, b: 608 / L, kind: 'saucer' }],
    beats: beats(L, [[176, -5, 0], [192, 4.6, 0.5], [208, -1, 0.25], [224, 5.4, 0.75]], { kind: 'icicle', look: 'meteor', r: 2.8, period: 4.6 }),
    levers: [{ t: 924 / L, lat: -5.4, act: 'pot', look: 'meteor', cool: 7, puts: [[914 / L, -4], [907 / L, 0], [900 / L, 4]] }] }),
  canyon: (T, L) => ({ blurb: 'Push through the swing doors, past the piano and out of the back. Everybody in town does it.', over: {}, rooms: [{ a: 1150 / L, b: 1216 / L, kind: 'saloon' }], hazards: [{ kind: 'cart', t: 212 / L, amp: 6, speed: 0.9, r: 1.8 }],
    rollers: [{ look: 'weed', a: 586 / L, b: 686 / L, period: 4.2, speed: 18, r: 1.8, phase: 0.3 }],
    levers: [{ t: 902 / L, lat: 5.2, act: 'pot', cool: 7, puts: [[893 / L, 4], [886 / L, 0], [879 / L, -4]] }] }),
  /* ---------- the book */
  castle: (T, L) => ({ blurb: 'Past the dragons in the moat, under the cannons and along the top of the wall.',
    beats: [...[[690, -1, 0], [712, 1, 0.5], [1340, -1, 0.1], [1362, 1, 0.6]].map(([s, side, phase]) => ({ kind: 'breath', look: 'puppet', t: s / L, side, len: 8, period: 4.4, phase })), ...beats(L, [[1496, -4.4, 0], [1513, 4.4, 0.5], [1530, 0, 0.25], [1547, -4.4, 0.75]], { kind: 'icicle', look: 'ball', r: 2.5, period: 4.4 })],
    hops: [{ kind: 'mushroom', look: 'spring', t: 1822 / L, lat: -5.2, w: 2, to: 0, dur: 1.3, h: 7.5 }, { kind: 'mushroom', look: 'spring', t: 1833 / L, lat: 5.2, w: 2, to: 0, dur: 1.25, h: 7.5 }],
    lofts: [{ look: 'wall', hw: 4.6, verge: 1, from: 1850 / L, to: 1970 / L, offLat: 0, end: 1.2, endH: 2.8, points: along(T, 1850, 1946, 0, (u) => 7.4 + 1.2 * Math.sin(u * 9)), coins: [{ t: 0.12, lat: 0, n: 7 }, { t: 0.56, lat: 0, n: 6 }], boxes: [0.42], pads: [{ t: 0.8, lat: 0 }] }] }),
  dino: (T, L) => ({ blurb: 'Under the feet of something too big to see, and along the back of something nearly as big.',
    beats: beats(L, [[888, -4.2, 0], [906, 4.2, 0.5], [924, -4.2, 0]], { kind: 'foot', look: 'dfoot', r: 2.9, period: 4.6 }),
    hops: [{ kind: 'mushroom', look: 'jelly', t: 541 / L, lat: -5.2, w: 2, to: 0, dur: 1.25, h: 7 }, { kind: 'mushroom', look: 'jelly', t: 550 / L, lat: 5.2, w: 2, to: 0, dur: 1.2, h: 7 }],
    lofts: [{ look: 'back', hw: 4.4, verge: 1, from: 562 / L, to: 644 / L, offLat: 0, end: 1.2, endH: 2.8, points: along(T, 562, 624, 0, (u) => 6.6 + 2.6 * Math.sin(u * Math.PI)), coins: [{ t: 0.15, lat: 0, n: 7 }, { t: 0.62, lat: 0, n: 5 }], boxes: [0.45], pads: [{ t: 0.2, lat: 0 }] }] }),
  circus: (T, L) => ({ blurb: 'Somebody is juggling over the road. Bounce up onto the high wire and get out from under it.',
    beats: [...beats(L, [[262, -4.6, 0], [277, 0, 0.33], [292, 4.6, 0.66], [307, 0, 0], [322, -4.6, 0.33]], { kind: 'icicle', look: 'jball', r: 2.3, period: 4.2 }), ...beats(L, [[1236, -4.6, 0], [1236, 4.6, 0.5], [1258, 0, 0.25]], { kind: 'geyser', look: 'popper', r: 2.3, period: 4 })],
    hops: [{ kind: 'mushroom', look: 'spring', t: 718 / L, lat: -5, w: 2, to: 0, dur: 1.3, h: 7.5 }, { kind: 'mushroom', look: 'spring', t: 727 / L, lat: 5, w: 2, to: 0, dur: 1.25, h: 7.5 }],
    lofts: [{ look: 'wire', hw: 3.6, verge: 1, from: 742 / L, to: 820 / L, offLat: 0, end: 1.2, endH: 2.8, points: along(T, 742, 806, 0, (u) => 7.6 - 1.2 * Math.sin(u * Math.PI)), coins: [{ t: 0.15, lat: 0, n: 6 }, { t: 0.6, lat: 0, n: 4 }], boxes: [], pads: [{ t: 0.75, lat: 0 }] }] }),
  snowy: (T, L) => ({ blurb: 'Snowballs bigger than you are, rolling the same way round the hairpins. The trees are dropping theirs as well.',
    beats: beats(L, [[322, -4.4, 0], [339, 4.4, 0.5], [356, -0.5, 0.25], [373, -4.6, 0.75]], { kind: 'icicle', look: 'clump', r: 2.5, period: 4.4 }),
    rollers: [{ look: 'snowb', a: 1048 / L, b: 1210 / L, period: 4.6, speed: 18, r: 2, phase: 0.5 }] }),
  garden: (T, L) => ({ blurb: 'Along the back of a caterpillar, and between the watering cans before you are watered.',
    beats: [[742, 1, 0], [768, -1, 0.5], [172, 1, 0.2], [206, -1, 0.7]].map(([s, side, phase]) => ({ kind: 'wave', look: 'can', t: s / L, side, len: 9, period: 4.8, phase })),
    hops: [{ kind: 'mushroom', look: 'jelly', t: 934 / L, lat: -5.2, w: 2, to: 0, dur: 1.2, h: 6.5 }, { kind: 'mushroom', look: 'jelly', t: 944 / L, lat: 5.2, w: 2, to: 0, dur: 1.15, h: 6.5 }],
    lofts: [{ look: 'cater', hw: 4.4, verge: 1, from: 960 / L, to: 1034 / L, offLat: 0, down: { side: -1 }, end: 1.2, endH: 2.8, points: along(T, 960, 1018, 0, (u) => 6.4 + 1.3 * Math.sin(u * 12)), coins: [{ t: 0.15, lat: 0, n: 6 }, { t: 0.6, lat: 0, n: 5 }], boxes: [0.45], pads: [{ t: 0.2, lat: 0 }] }] }),
};
export const MORE_WORKED = Object.keys(MORE_WORK);
/** Adds all that to a course. Lists are added to what is there; `gone` takes hazards away by their place. */
export function moreWork(def) {
  const f = MORE_WORK[def.id]; if (!f || def.of) return def; const T = new Track(def), { gone = [], pads = [], coins = [], hazards = [], rooms = [], ...new1 } = f(T, T.length);
  return { ...def, ...new1, stunts: true, rooms: [...(def.rooms ?? []), ...rooms], pads: [...def.pads, ...pads], coins: [...def.coins, ...coins], hazards: [...(def.hazards ?? []).filter((h) => !gone.includes(h.t)), ...hazards] };
}
