// Course data. Points are [x, z, height]; everything placed along a course uses `t` (0..1 round the lap)
// and `lat` (metres right of the centre line). Add a course by adding an entry here.
export const TRACKS = [
  {
    id: 'yeti', name: 'Yeti Peak', place: 'Whistler', blurb: 'Fast, snowy and friendly. Watch for the yeti.', theme: 'snow', music: 0,
    hw: 9, laps: 3, stars: 1,
    points: [[0, 0, 10], [0, 125, 10], [32, 215, 15], [122, 245, 21], [205, 195, 24], [195, 100, 18], [242, 15, 12], [222, -82, 8], [122, -122, 6], [30, -92, 8]],
    ramps: [{ t: 0.53, len: 13, h: 2.6 }],
    pads: [{ t: 0.09, lat: 4 }, { t: 0.09, lat: -4 }, { t: 0.46, lat: 0 }, { t: 0.74, lat: 4 }],
    boxes: [0.17, 0.41, 0.66, 0.88],
    coins: [{ t: 0.05, lat: 0, n: 5 }, { t: 0.25, lat: 5, n: 6 }, { t: 0.36, lat: 5, n: 5 }, { t: 0.61, lat: -5, n: 5 }, { t: 0.80, lat: 5, n: 6 }],
    hazards: [{ kind: 'yeti', t: 0.33, amp: 7, speed: 0.75, r: 2.0 }, { kind: 'yeti', t: 0.83, amp: 7, speed: 0.6, r: 2.0 }],
  },
  {
    id: 'surf', name: 'Surf Town', place: 'San Diego', blurb: 'Boardwalk bends beside the ocean. Mind the crabs.', theme: 'beach', music: 1,
    hw: 8.5, laps: 3, stars: 2,
    points: [[0, 0, 4], [0, 110, 4], [-50, 190, 5], [-32, 285, 9], [60, 318, 11], [135, 255, 8], [112, 160, 5], [172, 88, 4], [255, 62, 4], [285, -32, 7], [212, -104, 9], [112, -84, 6], [30, -100, 4]],
    ramps: [{ t: 0.262, len: 12, h: 2.4 }, { t: 0.72, len: 13, h: 2.8 }],
    pads: [{ t: 0.07, lat: 0 }, { t: 0.24, lat: 4 }, { t: 0.24, lat: -4 }, { t: 0.695, lat: 0 }],
    boxes: [0.13, 0.36, 0.56, 0.82],
    coins: [{ t: 0.04, lat: -5, n: 5 }, { t: 0.17, lat: -5, n: 6 }, { t: 0.33, lat: 5, n: 5 }, { t: 0.46, lat: -5, n: 6 }, { t: 0.63, lat: 5, n: 6 }, { t: 0.90, lat: 0, n: 5 }],
    hazards: [{ kind: 'crab', t: 0.20, amp: 6.5, speed: 0.95, r: 1.6 }, { kind: 'crab', t: 0.50, amp: 6.5, speed: 1.1, r: 1.6 }, { kind: 'crab', t: 0.51, amp: -6.5, speed: 1.0, r: 1.6 }],
  },
  {
    id: 'jungle', name: 'Tangle Temple', place: 'Deep jungle', blurb: 'A figure eight with a rope bridge over the ruins.', theme: 'jungle', music: 2,
    hw: 8.5, laps: 3, stars: 2,
    points: [[-60, -60, 4], [0, 0, 4], [72, 68, 5], [152, 108, 8], [232, 68, 12], [242, -22, 16], [172, -84, 18], [82, -72, 17], [0, 0, 15], [-72, 70, 13], [-152, 112, 10], [-234, 62, 8], [-238, -32, 6], [-160, -96, 4]],
    ramps: [{ t: 0.145, len: 12, h: 2.5 }, { t: 0.725, len: 13, h: 2.6 }],
    pads: [{ t: 0.12, lat: 0 }, { t: 0.42, lat: 4 }, { t: 0.42, lat: -4 }, { t: 0.70, lat: 0 }],
    boxes: [0.075, 0.27, 0.56, 0.83],
    coins: [{ t: 0.03, lat: 4, n: 5 }, { t: 0.22, lat: 5, n: 6 }, { t: 0.34, lat: 5, n: 6 }, { t: 0.50, lat: 0, n: 6 }, { t: 0.62, lat: -5, n: 5 }, { t: 0.87, lat: -5, n: 6 }],
    hazards: [{ kind: 'boulder', t: 0.31, amp: 7.5, speed: 1.0, r: 2.0 }, { kind: 'boulder', t: 0.775, amp: 7.5, speed: 0.85, r: 2.0 }, { kind: 'boulder', t: 0.90, amp: -7.5, speed: 0.95, r: 2.0 }],
  },
  {
    id: 'dragon', name: 'Lantern Wall', place: 'Great Wall, night', blurb: 'Tight, tall and lit by lanterns. The hard one.', theme: 'night', music: 3,
    hw: 8, laps: 3, stars: 3,
    points: [[0, 0, 12], [0, 130, 13], [58, 205, 19], [62, 295, 25], [-20, 348, 29], [-112, 305, 27], [-118, 210, 21], [-192, 150, 19], [-208, 52, 23], [-136, -6, 27], [-112, -92, 21], [-30, -132, 14]],
    ramps: [{ t: 0.05, len: 12, h: 2.4 }, { t: 0.60, len: 13, h: 2.7 }],
    pads: [{ t: 0.022, lat: 0 }, { t: 0.28, lat: 0 }, { t: 0.575, lat: 3.5 }, { t: 0.575, lat: -3.5 }, { t: 0.79, lat: 0 }],
    boxes: [0.16, 0.38, 0.67, 0.87],
    coins: [{ t: 0.09, lat: 0, n: 5 }, { t: 0.22, lat: 4, n: 6 }, { t: 0.33, lat: -5, n: 6 }, { t: 0.45, lat: 0, n: 5 }, { t: 0.71, lat: -5, n: 6 }, { t: 0.92, lat: -4, n: 5 }],
    hazards: [{ kind: 'drum', t: 0.25, amp: 6.5, speed: 1.1, r: 1.7 }, { kind: 'drum', t: 0.51, amp: 6.5, speed: 1.2, r: 1.7 }, { kind: 'drum', t: 0.77, amp: -6.5, speed: 1.1, r: 1.7 }],
  },
];
export const trackById = (id) => TRACKS.find((t) => t.id === id) ?? TRACKS[0];
