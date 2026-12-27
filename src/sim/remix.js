import { SHIFTS } from './shift.js';
// Five of the first ten courses, built up: loop-the-loops, hills, stretches where the road opens right out, and longer gaps in the barrier.
// `t` is the place on the lap. `shift` moves something the course already had out of the way of what is new.
//   loops  { t }            hold on: the road takes everybody round (sim/race.js looped)
//   hills  { t, len, h }    h metres higher at the top, len metres from foot to foot
//   wide   { t, len, w }    w metres more road on each side
//   open   { n, len }       how many gaps in the barrier there may be, and how long each is
const MIX = {
  yeti: { blurb: 'Two loops of ice, a summit wide enough for everyone and a long drop home.', loops: [{ t: 0.2682 }, { t: 0.8104 }], hills: [{ t: 0.525, len: 150, h: 9 }, { t: 0.635, len: 160, h: 9 }], wide: [{ t: 0.39, len: 120, w: 5 }, { t: 0.5245, len: 106, w: 5 }], open: { n: 5, len: 110 },
    shift: [[0.8222, 0.834]], pads: [{ t: 0.538, lat: -8 }, { t: 0.538, lat: 8 }, { t: 0.505, lat: 0 }]  },
  surf: { blurb: 'Hills like waves, a boardwalk as wide as the beach and two loops of surf.', loops: [{ t: 0.1183 }, { t: 0.3753 }], hills: [{ t: 0.17, len: 120, h: 9 }, { t: 0.607, len: 150, h: 10 }], wide: [{ t: 0.043, len: 140, w: 6 }, { t: 0.7, len: 100, w: 5 }], open: { n: 5, len: 110 },
    shift: [[0.1141, 0.1335], [0.3778, 0.3895]], pads: [{ t: 0.7, lat: -8 }, { t: 0.7, lat: 8 }] },
  robot: { blurb: 'Loops inside a robot, a hall with room to swerve and a conveyor that runs the wrong way.', loops: [{ t: 0.1935 }, { t: 0.9157 }], hills: [{ t: 0.055, len: 120, h: 7 }, { t: 0.65, len: 160, h: 9 }, { t: 0.79, len: 120, h: 7 }], wide: [{ t: 0.47, len: 180, w: 6 }, { t: 0.867, len: 120, w: 6 }], open: { n: 5, len: 90 },
    shift: [[0.202, 0.2171]], pads: [{ t: 0.495, lat: -8 }, { t: 0.495, lat: 8 }, { t: 0.8477, lat: -8.5 }, { t: 0.8477, lat: 8.5 }] },
  candy: { blurb: 'Two liquorice loops, a sugar plain and jelly to bounce you over the syrup.', loops: [{ t: 0.0492 }, { t: 0.664 }], hills: [{ t: 0.183, len: 120, h: 9 }, { t: 0.88, len: 150, h: 9 }], wide: [{ t: 0.115, len: 160, w: 7 }, { t: 0.752, len: 76, w: 4 }], open: { n: 5, len: 110 },
    shift: [[0.06, 0.0705]], pads: [{ t: 0.12, lat: -9 }, { t: 0.12, lat: 9 }], ramps: [{ t: 0.13, len: 13, h: 2.6 }] },
  canyon: { blurb: 'A double loop of old timber, open prairie and a train that does not stop.', loops: [{ t: 0.891 }, { t: 0.9242 }], hills: [{ t: 0.16, len: 120, h: 8 }, { t: 0.44, len: 130, h: 8 }, { t: 0.76, len: 140, h: 9 }], wide: [{ t: 0.1, len: 150, w: 7 }, { t: 0.515, len: 130, w: 6 }], open: { n: 6, len: 120 },
    shift: [[0.87, 0.858], [0.93, 0.947], [0.951, 0.974]], pads: [{ t: 0.098, lat: -9 }, { t: 0.098, lat: 9 }], ramps: [{ t: 0.108, len: 13, h: 2.6 }] },
};
export const REMIXED = Object.keys(MIX);
/** Bends whose outside curls up into a wall to ride on: [from, to] round the lap. Every course has some, the pages of the book too. */
export const BOWLS = {
  yeti: [[0.388, 0.418], [0.927, 0.951]], surf: [[0.697, 0.721], [0.839, 0.865]], jungle: [[0.518, 0.55], [0.846, 0.884]], dragon: [[0.141, 0.169], [0.807, 0.836]], robot: [[0.08, 0.12], [0.78, 0.83]],
  ember: [[0.336, 0.38]], candy: [[0.69, 0.735]], moon: [[0.478, 0.525], [0.822, 0.872]], witch: [[0.675, 0.728], [0.815, 0.848]], canyon: [[0.587, 0.625]],
  harbour: [[0.098, 0.165], [0.568, 0.622]], castle: [[0.57, 0.622], [0.909, 0.955]], dino: [[0.884, 0.93]], rocket: [[0.738, 0.765], [0.924, 0.955]], circus: [[0.777, 0.83]], reef: [[0.882, 0.93]], snowy: [[0.603, 0.655], [0.912, 0.945]], garden: [[0.22, 0.29], [0.708, 0.78]],
};
/** Puts them on a course. */
export const banked = (def) => (BOWLS[def.id] && !def.of ? { ...def, bowls: BOWLS[def.id], shifts: SHIFTS[def.id] } : def);
export function remix(def) {
  const m = MIX[def.id]; if (!m) return def; const to = (t) => m.shift?.find(([a]) => a === t)?.[1] ?? t, l = (n) => [...(def[n] ?? []).map((q) => (typeof q === 'number' ? to(q) : { ...q, t: to(q.t) })), ...(m[n] ?? [])];
  return { ...def, blurb: m.blurb, loops: m.loops, hills: m.hills, wide: m.wide, open: m.open, boxes: l('boxes'), coins: l('coins'), pads: l('pads'), ramps: l('ramps'), hazards: l('hazards'), waves: l('waves') };
}
