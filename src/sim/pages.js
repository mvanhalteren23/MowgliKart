// The courses of version 3. Each is a page of the book with a story in three chapters; the page turns when the leader starts a new lap.
//   loop      rough outline [x, z, height], smoothed in sketch.js      m      metres round the lap or along a side road
//   folds     stretches where every kart is a 'boat' or a 'plane'       in     only in these chapters (0, 1, 2)
import { Track } from './track.js';
import { smooth, r4, furnish, beside } from './sketch.js';
import { rng } from './random.js';

const HARBOUR = {
  id: 'harbour', name: 'Origami Harbour', place: 'Page one', theme: 'harbour', scale: 0.9, hw: 9, laps: 3, stars: 1, music: ['harbour1', 'harbour2', 'harbour3'],
  blurb: 'One harbour, three ways across: over the bridge, through the waves, on the wings of a crane.',
  chapters: [
    { id: 'sun', name: 'A Sunny Morning', line: 'The bridge is down. Off you go!', swell: 0.22 },
    { id: 'storm', name: 'The Storm Folds In', line: 'The bridge is closed! Boats only!', swell: 0.95, gust: 4.5 },
    { id: 'night', name: 'Lantern Night', line: 'The great crane wakes up. Follow her!', swell: 0.3 },
  ],
  loop: [[0, -60, 4], [0, 0, 4], [0, 60, 4], [0, 120, 4], [18, 178, 4.5], [70, 212, 5.5], [122, 190, 6.5], [150, 142, 7], [196, 122, 6], [246, 150, 3.6], [290, 168, 0.6], [345, 172, 0], [400, 170, 0], [455, 168, 0], [510, 166, 0.6], [556, 156, 4], [604, 128, 8], [618, 74, 13], [578, 36, 18], [560, -10, 22], [600, -56, 26], [594, -112, 28.5], [540, -146, 29], [480, -150, 27], [420, -146, 23], [360, -138, 19], [300, -134, 15], [240, -138, 10], [184, -150, 6], [130, -146, 4.5], [92, -108, 4.5], [52, -112, 4.2], [14, -112, 4]],
};
const at = (T, x, z) => T.nearest(x, z)[0] * T.ds;
/** Places given as spots on the map become positions along the road. */
function bind({ scale: q = 1, ...sp }, place) {
  const sc = (l) => l.map(([x, z, y]) => [x * q, z * q, y]), points = smooth(sc(sp.loop)), base = { ...sp, points, boxes: [], coins: [] }, T = new Track(base), L = T.length, o = place((x, z) => r4(at(T, x * q, z * q) / L)); for (const b of o.branches ?? []) b.points = sc(b.points); return { ...base, ...o };
}
const harbour = bind(HARBOUR, (m) => ({
  folds: [{ a: m(312, 170), b: m(498, 167), form: 'boat' }, { a: m(524, -149), b: m(262, -136), form: 'plane' }],
  waves: [], ramps: [{ t: m(0, 86), len: 13, h: 2.4 }],
  pads: [{ t: m(0, 66), lat: 0 }, { t: m(536, 164), lat: 0 }, { t: m(560, -20), lat: 3.4 }, { t: m(556, -142), lat: 0 }, { t: m(360, 172), lat: -4 }, { t: m(440, 169), lat: 4 }],
  boxes: [m(56, 208), m(400, 170), m(612, 100), m(590, -118), m(150, -150)],
  coins: [{ t: m(0, 30), lat: 5, n: 6 }, { t: m(124, 188), lat: -4, n: 6 }, { t: m(200, 124), lat: 4, n: 5 }, { t: m(330, 171), lat: 5, n: 6 }, { t: m(450, 168), lat: -5, n: 6 }, { t: m(585, 40), lat: -4, n: 6 }, { t: m(200, -146), lat: 5, n: 6 }, { t: m(60, -112), lat: -4, n: 6 }],
  hoops: [{ t: m(500, -150), lat: 0, up: 7 }, { t: m(462, -150), lat: -5, up: 5 }, { t: m(424, -147), lat: 4, up: 8 }, { t: m(384, -142), lat: 6, up: 5 }, { t: m(344, -137), lat: -4, up: 7 }, { t: m(304, -134), lat: 0, up: 4 }],
  hazards: [{ kind: 'tug', t: m(375, 171), amp: 7, speed: 0.6, r: 1.9 }, { kind: 'tug', t: m(425, 170), amp: -7, speed: 0.75, r: 1.9, in: [1, 2] }, { kind: 'crate', t: m(150, 140), amp: 6, speed: 0.85, r: 1.7 }, { kind: 'crate', t: m(110, -128), amp: -6, speed: 0.7, r: 1.7, in: [0, 1] }],
  branches: [
    { kind: 'split', id: 'bridge', in: [0], over: true, want: 0.6, hw: 6, rough: false, sign: 'bridge', points: [[191, 126, 6.2], [224, 122, 6.6], [256, 119, 7.6], [292, 119, 9], [330, 118, 10.4], [368, 116, 11.2], [406, 116, 11.2], [444, 118, 10.4], [482, 124, 9], [514, 134, 7], [543, 146, 4.6], [572, 145, 5.4]], ramps: [{ t: 0.4, len: 12, h: 2.3 }], pads: [{ t: 0.3, lat: 0 }], coins: [{ t: 0.62, lat: 0, n: 5 }] },
    { kind: 'split', id: 'sky', in: [2], over: true, want: 0.62, hw: 6, rough: false, sign: 'sky', points: [[238, 145, 4], [262, 167, 5], [286, 191, 7.4], [316, 211, 10.6], [352, 221, 14], [392, 224, 15.6], [432, 221, 15.4], [470, 212, 14.6], [506, 196, 11.6], [540, 174, 7.6], [570, 150, 5.6]], folds: [{ a: 0.29, b: 0.8, form: 'plane' }], pads: [{ t: 0.16, lat: 0 }], hoops: [{ t: 0.36, lat: 0, up: 6 }, { t: 0.45, lat: -3, up: 8 }, { t: 0.54, lat: 3, up: 6 }, { t: 0.63, lat: 0, up: 8 }, { t: 0.72, lat: 0, up: 4 }] },
  ],
}));
/* ---------- the other five: loop and special pieces by hand, everything ordinary placed by furnish() */
const hoopsOver = (a, b, L, l) => l.map(([u, lat, up]) => ({ t: r4((a + (b - a) * u) / L), lat, up }));
/** Water lies flat: bring the road down to it between two places, easing in over 45 m either side. */
function level(points, T, a, b) { for (const p of points) { const s = at(T, p[0], p[1]), d = Math.max(0, Math.max(T.delta(s, a), T.delta(b, s))), k = Math.min(1, d / 45); p[2] *= k * k * (3 - 2 * k); } }
function make(sp, seed, ramps, extra) {
  const points = smooth(sp.loop), T = new Track({ ...sp, points, boxes: [], coins: [] }), L = T.length, s = (x, z) => at(T, x, z), t = (x, z) => r4(s(x, z) / L), o = extra(T, s, t, L), def = { laps: 3, hw: 9, ...sp, points, ...o, music: [sp.id, sp.id, sp.id] }, used = [[-60, 55]];
  for (const f of o.folds ?? []) if (f.form === 'boat') level(points, T, f.a * L - 9, f.b * L + 9);
  for (const f of o.folds ?? []) used.push([f.a * L - 45, f.b * L + 45]); for (const b of o.branches ?? []) used.push([b.s0 - 45, b.s0 + 80], [b.s1 - 80, b.s1 + 45]); for (const w of [...(o.wheels ?? []), ...(o.hazards ?? [])]) used.push([w.t * L - 25, w.t * L + 25]); for (const w of o.waves ?? []) used.push([w.t * L - 10, w.t * L + w.n * w.len + 10]);
  return furnish(def, T, rng(seed), used, ramps);
}
const sky = make({
  id: 'sky', name: 'Sea to Sky', place: 'Page two', theme: 'sky', stars: 2, blurb: 'Up the switchbacks to the granite top, then fold your wings and glide home to the sea.',
  chapters: [{ id: 'tide', name: 'Low Tide', line: 'Clear road to the top. Watch the goats!', swell: 0.2 }, { id: 'cloud', name: 'Into the Clouds', line: 'Hold tight, it is windy up here!', swell: 0.7, gust: 5 }, { id: 'gold', name: 'Golden Hour', line: 'The gondola is running. Hop on!', swell: 0.25 }],
  loop: [[0, -40, 4], [0, 40, 4], [10, 110, 4.5], [50, 165, 6], [110, 185, 9], [165, 160, 12], [195, 105, 15], [240, 75, 19], [300, 95, 23], [325, 155, 27], [370, 195, 31], [430, 175, 36], [450, 105, 40], [430, 35, 44], [410, -30, 45], [365, -85, 40], [300, -115, 31], [230, -128, 20], [160, -128, 8], [105, -125, 1.5], [60, -122, 0], [15, -118, 0], [-18, -92, 1.5]],
}, 11, 1, (T, s, t, L) => { const a = s(395, -52), b = s(112, -126), c = s(6, -112); return { folds: [{ a: r4(a / L), b: r4(b / L), form: 'plane' }, { a: r4((b + 1) / L), b: r4(c / L), form: 'boat' }], hoops: hoopsOver(a, b, L, [[0.12, 0, 7], [0.26, -5, 8], [0.4, 4, 6], [0.54, 6, 7], [0.68, -4, 8], [0.82, 0, 5]]), hazards: [{ kind: 'goat', t: t(80, 180), amp: 7, speed: 0.8, r: 1.6, in: [0, 1] }, { kind: 'goat', t: t(275, 82), amp: -7, speed: 0.95, r: 1.6 }, { kind: 'goat', t: t(445, 80), amp: 6.5, speed: 0.7, r: 1.6, in: [1, 2] }], branches: [{ kind: 'split', id: 'gondola', sign: 'gondola', in: [2], want: 0.6, over: true, lift: 1.27, hw: 6, s0: s(306, 108), s1: s(449, 95), points: beside(T, s(306, 108), s(449, 95), 1, 36, 5), pads: [{ t: 0.4, lat: 0 }], coins: [{ t: 0.55, lat: 0, n: 6 }] }] }; });
const theatre = make({
  id: 'theatre', name: 'The Shadow Theatre', place: 'Page three', theme: 'theatre', stars: 2, blurb: 'Everything is a shadow on a glowing screen. Some of the shadows move.',
  chapters: [{ id: 'curtain', name: 'Curtain Up', line: 'Places, everyone!', swell: 0.2 }, { id: 'wake', name: 'The Shadows Wake', line: 'Mind the snapping puppets!', swell: 0.6, gust: 0 }, { id: 'dark', name: 'Blackout', line: 'Follow the footlights backstage!', swell: 0.3 }],
  loop: [[0, -80, 3], [0, 0, 3], [0, 80, 3], [15, 145, 3.5], [70, 188, 6], [138, 168, 9], [170, 105, 12], [130, 48, 14], [65, 36, 14.8], [0, 45, 15], [-65, 42, 13.5], [-130, 62, 9], [-188, 25, 4], [-203, -40, 0], [-190, -100, 0], [-138, -142, 0], [-85, -160, 1.5], [-30, -150, 3]],
}, 23, 1, (T, s, t, L) => ({ folds: [{ a: r4(s(-203, -22) / L), b: r4(s(-128, -146) / L), form: 'boat' }], hazards: [{ kind: 'puppet', t: t(104, 180), amp: 6.5, speed: 0.75, r: 2 }, { kind: 'puppet', t: t(98, 40), amp: -6.5, speed: 0.95, r: 2, in: [1, 2] }, { kind: 'puppet', t: t(-160, 48), amp: 6.5, speed: 0.85, r: 2, in: [1, 2] }], branches: [{ kind: 'split', id: 'backstage', sign: 'stage', in: [2], want: 0.55, lift: 1.3, hw: 6, s0: s(3, 120), s1: s(166, 122), points: beside(T, s(3, 120), s(166, 122), 1, 34, 0), pads: [{ t: 0.3, lat: 0 }, { t: 0.65, lat: 0 }], coins: [{ t: 0.45, lat: 0, n: 5 }] }] }));
const blueprint = make({
  id: 'blueprint', name: 'Blueprint City', place: 'Page four', theme: 'blueprint', stars: 3, blurb: 'A city still on the drawing board. The architect keeps changing the roads.',
  chapters: [{ id: 'draft', name: 'The First Draft', line: 'Nobody has lived here yet.', swell: 0 }, { id: 'pen', name: 'Red Pen', line: 'That road is crossed out. Try the new one!', gust: 3 }, { id: 'lights', name: 'Lights On', line: 'The city is finished. Every road is open!' }],
  loop: [[0, -70, 3], [0, 10, 3], [0, 90, 3], [22, 158, 4], [90, 182, 7], [165, 172, 11], [212, 120, 15], [222, 50, 19], [272, 5, 23], [345, 12, 27], [388, 72, 31], [384, 150, 34], [335, 212, 35], [260, 248, 31], [175, 266, 23], [90, 262, 14], [10, 246, 6.5], [-60, 215, 4], [-88, 150, 3], [-72, 80, 3], [-98, 10, 3], [-84, -70, 3], [-42, -118, 3]],
}, 31, 2, (T, s, t, L) => { const a = s(318, 222), b = s(70, 258); return { folds: [{ a: r4(a / L), b: r4(b / L), form: 'plane' }], hoops: hoopsOver(a, b, L, [[0.12, 0, 7], [0.28, 5, 6], [0.45, -5, 8], [0.62, 4, 7], [0.8, 0, 4]]), hazards: [{ kind: 'crate', t: t(217, 85), amp: 6, speed: 0.9, r: 1.7 }, { kind: 'roller', t: t(-80, 115), amp: 6.5, speed: 0.8, r: 1.8, in: [1, 2] }], branches: [{ kind: 'split', id: 'draft', sign: 'plan', in: [0, 2], want: 0.5, over: true, lift: 1.25, hw: 6, s0: s(8, 125), s1: s(205, 135), points: beside(T, s(8, 125), s(205, 135), 1, 38, 6), pads: [{ t: 0.35, lat: 0 }], coins: [{ t: 0.55, lat: 0, n: 5 }] }, { kind: 'split', id: 'pen', sign: 'pen', in: [1, 2], want: 0.55, over: true, lift: 1.27, hw: 6, s0: s(245, 28), s1: s(388, 130), points: beside(T, s(245, 28), s(388, 130), -1, 40, 4), pads: [{ t: 0.4, lat: 0 }], coins: [{ t: 0.6, lat: 0, n: 5 }] }] }; });
const carnival = make({
  id: 'carnival', name: 'Cut-Out Carnival', place: 'Page five', theme: 'carnival', stars: 2, blurb: 'Great paper wheels turn across the road. Drive through the gaps for a boost.',
  chapters: [{ id: 'doors', name: 'Doors Open', line: 'Roll up! Drive through the gaps in the wheels.', swell: 0.3, spin: 0.75 }, { id: 'faster', name: 'Faster, Faster!', line: 'The wheels are speeding up!', swell: 0.8, spin: 1.25, gust: 0 }, { id: 'fire', name: 'Fireworks', line: 'The big coaster is open!', swell: 0.3, spin: 1 }],
  loop: [[0, -70, 4], [0, 20, 4], [0, 110, 4], [-28, 178, 6], [-95, 205, 9], [-155, 165, 11], [-158, 95, 10], [-208, 48, 8], [-275, 72, 8], [-335, 30, 10], [-322, -45, 11], [-255, -78, 10], [-215, -135, 5], [-150, -170, 0], [-90, -176, 0], [-30, -160, 1.5]],
}, 47, 1, (T, s, t, L) => ({ folds: [{ a: r4(s(-168, -164) / L), b: r4(s(-62, -172) / L), form: 'boat' }], waves: [{ t: r4((s(0, 20) + 8) / L), len: 26, n: 3, h: 1.5 }], wheels: [{ t: t(-62, 196) }, { t: t(-178, 72) }, { t: t(-330, -8), speed: 1 }], hazards: [{ kind: 'jack', t: t(-240, 56), amp: 6, speed: 0.8, r: 1.7, in: [1, 2] }], branches: [{ kind: 'split', id: 'coaster', sign: 'coaster', in: [2], want: 0.55, over: true, lift: 1.3, hw: 6, s0: s(-268, 72), s1: s(-240, -95), points: beside(T, s(-268, 72), s(-240, -95), -1, 36, 9), pads: [{ t: 0.45, lat: 0 }], coins: [{ t: 0.55, lat: 0, n: 6 }] }] }));
const sketchy = make({
  id: 'unfinished', name: 'The Unfinished Page', place: 'The last page', theme: 'unfinished', stars: 3, blurb: 'Only a pencil sketch, until somebody leads the way and the colours follow.',
  chapters: [{ id: 'pencil', name: 'Just a Sketch', line: 'The colours follow whoever is in front.' }, { id: 'rubber', name: 'The Rubber Strikes', line: 'The bridge is rubbed out. Fly!', gust: 3 }, { id: 'colour', name: 'In Full Colour', line: 'Finish the picture!' }],
  loop: [[0, -60, 4], [0, 30, 4], [10, 110, 5], [58, 162, 8], [125, 168, 11], [182, 135, 13], [240, 150, 16], [300, 188, 19], [368, 165, 22], [392, 98, 24], [358, 40, 25], [295, 16, 23], [225, 10, 19], [160, 0, 14], [116, -38, 9.5], [118, -98, 6], [88, -148, 4], [32, -152, 4]],
}, 59, 2, (T, s, t, L) => { const a = s(325, 24), b = s(168, 2); return { folds: [{ a: r4(a / L), b: r4(b / L), form: 'plane', in: [1] }], hoops: hoopsOver(a, b, L, [[0.2, 0, 7], [0.45, -4, 6], [0.7, 4, 5]]).map((h) => ({ ...h, in: [1] })), hazards: [{ kind: 'eraser', t: t(30, 140), amp: 6.5, speed: 0.7, r: 1.9, in: [1, 2] }, { kind: 'eraser', t: t(270, 172), amp: -6.5, speed: 0.85, r: 1.9, in: [1] }, { kind: 'roller', t: t(117, -70), amp: 6.5, speed: 0.8, r: 1.8, in: [0, 2] }], branches: [{ kind: 'split', id: 'paint', sign: 'paint', in: [2], want: 0.55, over: true, hw: 6, s0: s(85, 170), s1: s(280, 178), points: beside(T, s(85, 170), s(280, 178), 1, 38, 5), pads: [{ t: 0.3, lat: 0 }, { t: 0.65, lat: 0 }], coins: [{ t: 0.45, lat: 0, n: 5 }] }] }; });
export const PAGES = [harbour, sky, theatre, blueprint, carnival, sketchy];
/** Grand Prix. order = which chapter each lap tells. */
const race = (id, over = {}) => { const page = PAGES.findIndex((p) => p.id === id); return { page, name: PAGES[page].name, ...over }; };
export const CUPS = [
  { id: 'harbour', name: 'Harbour Cup', note: 'One page, three ways to tell the story', races: [race('harbour', { name: 'As Written' }), race('harbour', { name: 'Mirror Image', mirror: true }), race('harbour', { name: 'Pages Shuffled', order: [2, 1, 0] })] },
  { id: 'day', name: 'Seaside Cup', note: 'Sea, sky and candy floss', races: [race('harbour'), race('sky'), race('carnival')] },
  { id: 'dark', name: 'Midnight Cup', note: 'Shadows, blue ink and a pencil', races: [race('theatre'), race('blueprint'), race('unfinished')] },
  { id: 'back', name: 'Back to Front Cup', note: 'Four pages mirrored and told backwards', races: ['carnival', 'theatre', 'sky', 'blueprint'].map((id) => race(id, { mirror: true, order: [2, 1, 0] })) },
  { id: 'tour', name: 'The Whole Book', note: 'All six pages in a row', races: PAGES.map((p) => race(p.id)) },
];
export const pageById = (id) => PAGES.find((t) => t.id === id) ?? PAGES[0];
