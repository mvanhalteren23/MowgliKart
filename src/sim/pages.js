// The courses of version 3. Each is a page of the book with a story in three chapters; the page turns when the leader starts a new lap.
//   loop      rough outline [x, z, height], smoothed in sketch.js      m      metres round the lap or along a side road
//   folds     stretches where every kart is a 'boat' or a 'plane'       in     only in these chapters (0, 1, 2)
import { moreWork } from './more.js';
import { Track } from './track.js';
import { smooth, r4 } from './sketch.js';
import { MORE } from './pages-more.js';
import { banked } from './remix.js';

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
/** The harbour is wider than it was first drawn: everything from the middle of the water on lies further east, so there is time to get used to being a boat, or a bird. */
const far = (x) => x + 116 * Math.min(1, Math.max(0, (x - 320) / 160));
/** Places given as spots on the map become positions along the road. */
function bind({ scale: q = 1, ...sp }, place) {
  const sc = (l) => l.map(([x, z, y]) => [far(x) * q, z * q, y]), points = smooth(sc(sp.loop)), base = { ...sp, points, boxes: [], coins: [] }, T = new Track(base), L = T.length, o = place((x, z) => r4(at(T, far(x) * q, z * q) / L)); for (const b of o.branches ?? []) b.points = sc(b.points); return { ...base, ...o };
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
export const PAGES = [harbour, ...MORE].map(banked).map(moreWork);
/** Grand Prix. page = which course, order = which chapter each lap tells. */
const race = (id, o = {}) => ({ page: PAGES.findIndex((t) => t.id === id), name: PAGES.find((t) => t.id === id).name, ...o });
export const CUPS = [
  { id: 'harbour', name: 'Harbour Cup', note: 'Three races, three ways to tell the story', races: [race('harbour', { name: 'As Written' }), race('harbour', { name: 'Mirror Image', mirror: true }), race('harbour', { name: 'Pages Shuffled', order: [2, 1, 0] })] },
  { id: 'story', name: 'Story Cup', note: 'Four new pages: petals, dips, water and a castle', races: [race('garden'), race('dino'), race('reef'), race('castle')] },
  { id: 'twist', name: 'Twister Cup', note: 'The five wildest pages of all', races: [race('snowy'), race('circus'), race('rocket'), race('castle', { name: 'Castle in the Mirror', mirror: true }), race('volcano')] },
  { id: 'wet', name: 'Splash Cup', note: 'Four soggy pages: a whale, a bath, a clock and a cannon', races: [race('whale'), race('bath'), race('clock'), race('treasure')] },
  { id: 'tale', name: 'Tall Tales Cup', note: 'Up a beanstalk, through the shadows and home for cake', races: [race('kite'), race('shadow'), race('bean'), race('party')] },
];
/** The second half of the book reads one way round only. */
export const ONEWAY = new Set(['whale', 'bath', 'kite', 'bean', 'shadow', 'party', 'clock', 'treasure', 'volcano']);
export const pageById = (id) => PAGES.find((t) => t.id === id) ?? PAGES[0];
