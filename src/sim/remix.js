import { SHIFTS } from './shift.js';
// Five of the first ten courses, built up: hills, stretches where the road opens right out, and longer gaps in the barrier.
// `t` is the place on the lap. `shift` moves something the course already had out of the way of what is new.
//   hills  { t, len, h }    h metres higher at the top, len metres from foot to foot
//   wide   { t, len, w }    w metres more road on each side
//   open   { n, len }       how many gaps in the barrier there may be, and how long each is
const MIX = {
  yeti: { blurb: 'A roller coaster of ice, a summit wide enough for everyone and a long drop home.', hills: [{ t: 0.8104, len: 80, h: 7 }, { t: 0.525, len: 150, h: 9 }, { t: 0.635, len: 160, h: 9 }], wide: [{ t: 0.39, len: 120, w: 5 }, { t: 0.5245, len: 106, w: 5 }], open: { n: 5, len: 110 },
    shift: [[0.8222, 0.834]], ramps: [{ t: 0.2647, len: 13, h: 2.6 }], pads: [{ t: 0.2530, lat: 0 }, { t: 0.538, lat: -8 }, { t: 0.538, lat: 8 }, { t: 0.505, lat: 0 }]  },
  surf: { blurb: 'Hills like waves, a boardwalk as wide as the beach and a leap over the surf.', hills: [{ t: 0.1143, len: 70, h: 6 }, { t: 0.3753, len: 60, h: 5 }, { t: 0.17, len: 120, h: 9 }, { t: 0.607, len: 150, h: 10 }], wide: [{ t: 0.043, len: 140, w: 6 }, { t: 0.7, len: 100, w: 5 }], open: { n: 5, len: 110 },
    shift: [[0.1141, 0.1335], [0.3778, 0.3895]], pads: [{ t: 0.7, lat: -8 }, { t: 0.7, lat: 8 }] },
  robot: { blurb: 'Humps and jumps inside a robot, a hall with room to swerve and a conveyor that runs the wrong way.', hills: [{ t: 0.9138, len: 100, h: 8 }, { t: 0.055, len: 120, h: 7 }, { t: 0.65, len: 160, h: 9 }, { t: 0.79, len: 120, h: 7 }], wide: [{ t: 0.47, len: 180, w: 6 }, { t: 0.867, len: 120, w: 6 }], open: { n: 5, len: 90 },
    shift: [[0.202, 0.2171]], ramps: [{ t: 0.1878, len: 13, h: 2.6 }], pads: [{ t: 0.1784, lat: 0 }, { t: 0.495, lat: -8 }, { t: 0.495, lat: 8 }, { t: 0.8477, lat: -8.5 }, { t: 0.8477, lat: 8.5 }] },
  candy: { blurb: 'Liquorice humps, a sugar plain and jelly to bounce you over the syrup.', hills: [{ t: 0.6612, len: 70, h: 7 }, { t: 0.183, len: 120, h: 9 }, { t: 0.88, len: 150, h: 9 }], wide: [{ t: 0.115, len: 120, w: 7 }, { t: 0.752, len: 76, w: 4 }], open: { n: 5, len: 110 },
    shift: [[0.06, 0.0705]], pads: [{ t: 0.0351, lat: 0 }, { t: 0.12, lat: -9 }, { t: 0.12, lat: 9 }], ramps: [{ t: 0.0492, len: 13, h: 2.6 }, { t: 0.13, len: 13, h: 2.6 }] },
  canyon: { blurb: 'Two leaps off the old timber ramps, open prairie and a train that does not stop.', hills: [{ t: 0.16, len: 120, h: 8 }, { t: 0.44, len: 130, h: 8 }, { t: 0.76, len: 140, h: 9 }], wide: [{ t: 0.1, len: 150, w: 7 }, { t: 0.515, len: 130, w: 6 }], open: { n: 6, len: 120 },
    shift: [[0.87, 0.858], [0.93, 0.947], [0.951, 0.974]], pads: [{ t: 0.8710, lat: 0 }, { t: 0.9056, lat: 0 }, { t: 0.098, lat: -9 }, { t: 0.098, lat: 9 }], ramps: [{ t: 0.8853, len: 13, h: 2.6 }, { t: 0.9199, len: 13, h: 2.6 }, { t: 0.108, len: 13, h: 2.6 }] },
};
export const REMIXED = Object.keys(MIX);
/** The bends that used to curl up into a wall to ride on, on every course: [from, to] round the lap. Now only the crater rims of the Moon and the sides of the bath still do (and the half-pipes of Whistler Run). Everywhere else the same bend has something of its own instead: see SWAP. */
export const BOWLS = {
  yeti: [[0.388, 0.418], [0.927, 0.951]], surf: [[0.697, 0.721], [0.839, 0.865]], jungle: [[0.518, 0.55], [0.846, 0.884]], dragon: [[0.141, 0.169], [0.807, 0.836]], robot: [[0.08, 0.12], [0.78, 0.83]],
  ember: [[0.336, 0.38]], candy: [[0.69, 0.735]], moon: [[0.478, 0.525], [0.822, 0.872]], witch: [[0.675, 0.728], [0.815, 0.848]], canyon: [[0.587, 0.625]],
  harbour: [[0.098, 0.165], [0.568, 0.622]], castle: [[0.57, 0.622], [0.909, 0.955]], dino: [[0.884, 0.93]], rocket: [[0.738, 0.765], [0.924, 0.955]], circus: [[0.777, 0.83]], reef: [[0.882, 0.93]], snowy: [[0.603, 0.655], [0.912, 0.945]], garden: [[0.22, 0.29], [0.708, 0.78]],
  whale: [[0.553, 0.59], [0.927, 0.97]], bath: [[0.61, 0.62]], kite: [[0.102, 0.117], [0.293, 0.31], [0.449, 0.466]], bean: [[0.361, 0.38], [0.57, 0.584]], shadow: [[0.27, 0.323], [0.922, 0.968]], party: [[0.158, 0.232], [0.487, 0.535]], clock: [[0.755, 0.803], [0.886, 0.962]], treasure: [[0.109, 0.125], [0.233, 0.25], [0.373, 0.391]], volcano: [[0.088, 0.13]],
};
export const WALLS = new Set(['moon', 'bath']);
/** What each of those bends has now.  wide: room to pick a line, a boost on either side   humps: two or three rolling bumps   slalom: coins from side to side   lane: boosts from side to side */
const SWAP = {
  yeti: ['humps', 'wide'], surf: ['lane', 'humps'], jungle: ['slalom', 'wide'], dragon: ['wide', 'humps'], robot: ['lane', 'humps'], ember: ['humps'], candy: ['humps'], witch: ['slalom', 'humps'], canyon: ['humps'],
  harbour: ['wide', 'slalom'], castle: ['lane', 'humps'], dino: ['humps'], rocket: ['lane', 'wide'], circus: ['slalom'], reef: ['wide'], snowy: ['slalom', 'humps'], garden: ['wide', 'lane'], whale: ['humps', 'slalom'], kite: ['lane', 'slalom', 'wide'], bean: ['slalom', 'lane'], shadow: ['wide', 'slalom'], party: ['lane', 'wide'], clock: ['slalom', 'humps'], treasure: ['humps', 'slalom', 'lane'], volcano: ['wide'],
};
const long = (p) => p.reduce((a, q, i) => { const n = p[(i + 1) % p.length]; return a + Math.hypot(n[0] - q[0], n[1] - q[1]); }, 0);
function swap(def) {
  const L = long(def.points) * (def.scale ?? 1), o = { wide: [...(def.wide ?? [])], pads: [...def.pads], coins: [...def.coins], waves: [...(def.waves ?? [])] }, busy = (t, m) => [...def.ramps, ...def.pads, ...(def.boxes ?? []).map((q) => ({ t: q.t ?? q }))].some((q) => Math.abs(q.t - t) * L < m);
  BOWLS[def.id].forEach(([a, b], i) => { const m = (a + b) / 2, d = (b - a) * L, how = SWAP[def.id][i], pad = (t, lat) => busy(t, 9) || o.pads.push({ t, lat });
    if (how === 'wide') { o.wide.push({ t: m, len: d + 30, w: 3.5 }); pad(m, 7); pad(m, -7); o.coins.push({ t: a, lat: 0, n: 7 }); } else if (how === 'humps') { const n = Math.max(2, Math.min(3, Math.round(d / 24))); o.waves.push({ t: a, len: d / n, n, h: 1.1 }); o.coins.push({ t: m, lat: 0, n: 5 }); }
    else if (how === 'slalom') [a, m, b].forEach((t, j) => o.coins.push({ t, lat: j % 2 ? -5 : 5, n: 5 })); else [a, m, b].forEach((t, j) => pad(t, j % 2 ? -4.5 : 4.5)); });
  return o;
}
/** Puts them on a course. */
export const banked = (def) => (!BOWLS[def.id] || def.of ? def : WALLS.has(def.id) ? { ...def, bowls: BOWLS[def.id], shifts: SHIFTS[def.id] } : { ...def, ...swap(def), shifts: SHIFTS[def.id] });
export function remix(def) {
  const m = MIX[def.id]; if (!m) return def; const to = (t) => m.shift?.find(([a]) => a === t)?.[1] ?? t, l = (n) => [...(def[n] ?? []).map((q) => (typeof q === 'number' ? to(q) : { ...q, t: to(q.t) })), ...(m[n] ?? [])];
  return { ...def, blurb: m.blurb, hills: m.hills, wide: m.wide, open: m.open, boxes: l('boxes'), coins: l('coins'), pads: l('pads'), ramps: l('ramps'), hazards: l('hazards'), waves: l('waves') };
}
