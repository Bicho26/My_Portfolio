// The route: one stretch of coast, unrolled along x, from the Algarve to Lisbon.
// The boat sails towards +x, with the land to its left (-z) and, once in the
// Tagus, the south bank to its right (+z). One unit is about a metre of boat.
//
// Everything is planned from here: where each place stands, where the boat waits,
// what the camera sees and what time it is. Plain data, shared by the page's
// main thread and by the worker that builds the geometry.
import { clamp, smooth } from './build.js';

// Where things stand: x, and v, the distance inland from the shoreline.
export const PLACES = {
  harbour: { x: 7, v: 3.4, r: 4.4, y: 2.1 },
  school: { x: 46, v: 7.5, r: 4, y: 2.5 },
  shop: { x: 82, v: 4.4, r: 4.4, y: 0.95 },
  cave: { x: 119 },
  cape: { x: 171, v: 4.5, r: 3.6, y: 7.3 },
  belem: { x: 243, z: -8.4 },
  bridge: { x: 268 },
  tecnico: { x: 310, v: 14.5, r: 6.4, y: 4.6 },
  stage: { x: 346, v: 3.6, r: 5, y: 0.85 },
  castle: { x: 384, v: 18.5, r: 6.4, y: 8.6 }
};

const table = (rows) => (x) => {
  if (x <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++)
    if (x < rows[i][0]) return rows[i - 1][1] + (rows[i][1] - rows[i - 1][1]) * smooth(x, rows[i - 1][0], rows[i][0]);
  return rows.at(-1)[1];
};
const wobble = (x) => 0.55 * Math.sin(x * 0.61) + 0.35 * Math.sin(x * 1.37 + 1.3);

// --- The north shore -----------------------------------------------------------
const shoreLine = table([
  [-90, -13], [-40, -12], [-14, -13], [0, -7.6], [10, -6.4], [20, -10], [32, -13], [46, -9.5], [58, -11], [68, -8.6], [96, -8.6],
  [104, -10], [111, -5.6], [125, -5.6], [132, -11], [142, -9], [152, -12], [162, -9], [174, -8], [180, -14], [190, -60],
  [214, -60], [226, -22], [236, -12.5], [250, -11], [440, -11], [470, -20], [520, -34]
]);
const quay = (x) => smooth(x, 66, 70) * (1 - smooth(x, 95, 99)) + smooth(x, 246, 252) * (1 - smooth(x, 436, 444));
export const shore = (x) => shoreLine(x) + wobble(x) * (1 - quay(x));
export const quayAt = quay;

// Sand, then a cliff, then the land rising to the hills behind.
export const beach = table([[-90, 1.4], [-10, 1.6], [2, 0.5], [14, 0.5], [30, 3], [58, 3], [66, 0], [96, 0], [104, 1.4], [111, 0.3], [128, 0.4], [134, 2.4], [144, 1.2], [156, 0.3], [226, 1], [246, 0], [440, 0], [460, 1.5]]);
export const cliff = table([[-90, 1.6], [-10, 1], [2, 1.7], [14, 1.6], [26, 0.6], [58, 0.6], [68, 0.75], [96, 0.75], [104, 2.6], [111, 7.4], [126, 7], [134, 4], [146, 4.6], [158, 6.9], [180, 6.6], [226, 0.8], [246, 0.7], [440, 0.7], [460, 0.5]]);
const hill = table([[-90, 7], [0, 6], [40, 8], [80, 5], [104, 5], [120, 2.4], [150, 2.4], [172, 0.8], [226, 4], [270, 9], [310, 9], [346, 8], [384, 12], [420, 8], [450, 2], [520, 0.6]]);
export const EDGE = 1.3; // how deep the cliff's face is

const lumps = (x, v) =>
  Math.sin(x * 0.21 + v * 0.13) * 0.6 + Math.sin(x * 0.083 - v * 0.19 + 2) * 0.9 + Math.sin(x * 0.47 + 1.7) * Math.sin(v * 0.39) * 0.35;

export function inland(x, v) {
  const d = Math.max(0, v - beach(x) - EDGE);
  return 0.35 * (1 - quay(x)) + cliff(x) + hill(x) * smooth(d, -2, 34) + lumps(x, v) * smooth(d, 0, 12) * 0.9;
}
// Height of the ground, levelled around each place.
export function ground(x, v) {
  let y = v < beach(x) ? (0.35 * v) / Math.max(0.01, beach(x)) : inland(x, v);
  for (const p of Object.values(PLACES)) {
    if (p.y === undefined || Math.abs(x - p.x) > p.r + 5) continue;
    if (v < beach(x) + EDGE * 0.8) continue;
    const d = Math.hypot(x - p.x, v - p.v);
    y += (p.y - y) * (1 - smooth(d, p.r, p.r + 4));
  }
  return y;
}

// The south bank of the Tagus, seen from under the bridge.
export const southShore = (x) => 20 + 26 * (1 - smooth(x, 226, 252)) + 16 * smooth(x, 300, 380) + wobble(x * 0.7);
export const southHeight = (x, v) => 0.5 + (6.4 * smooth(v, 0, 9) + lumps(x, v) * 0.7 * smooth(v, 2, 10)) * smooth(x, 236, 262) * (1 - 0.8 * smooth(x, 330, 420));

export const BRIDGE = { x: 268, north: -26, south: 30, towers: [-7.6, 13.4], deck: 7.6, top: 14.6 };

// --- The voyage --------------------------------------------------------------
// One entry per moment of the page, in order. The page scrolls from one to the
// next; everything in between is interpolated.
//   boat   [x, z] where the boat is
//   eye    camera, at: what it looks at, fov
//   wide   the picture fills the screen; elsewhere it leaves room for the text
//   tall   the same shot on a phone: { eye, at, fov }
//   look   name of the light (see LOOKS)
//   fog    [near, far]
export const SHOTS = [
  { id: 'inicio', boat: [-0.4, 0.4], eye: [-6, 3, 14.6], at: [4.6, 3.7, -5], fov: 36, look: 'dawn', fog: [26, 150],
    tall: { boat: [2, 0.4], eye: [-4.4, 4.2, 24], at: [4.4, 4, -4] } },
  { id: 'secundario', boat: [48.2, -2.6], eye: [42, 3.4, 13], at: [45.6, 3.5, -14], fov: 34, look: 'morning', fog: [32, 170],
    tall: { boat: [44, -1.4], eye: [43, 4.6, 17], at: [45.6, 3, -14] } },
  { id: 'reparacao', boat: [86.4, -2.6], eye: [85, 2.9, 10.4], at: [82.6, 2.5, -12], fov: 34, look: 'noon', fog: [34, 190],
    tall: { boat: [81.6, -2.2], eye: [84, 3.6, 14], at: [81.4, 2.4, -12] } },
  { id: 'benagil', boat: [115, 0], eye: [100.5, 2.5, 7.8], at: [118, 3.7, -1.4], fov: 40, look: 'noon', fog: [40, 200],
    tall: { eye: [97, 3.2, 8.4], at: [117, 3.4, -1.2] } },
  { id: 'cabo', boat: [162, 3.4], eye: [148.5, 2.3, 8.6], at: [172, 4.2, 2.4], fov: 42, look: 'sunset', fog: [40, 110], wide: true,
    tall: { eye: [147, 3, 10], at: [171, 4, 0] } },
  { id: 'ponte', boat: [240, 2.4], eye: [222, 2.6, 3], at: [268, 7, 2.6], fov: 47, look: 'dusk', fog: [46, 170], wide: true,
    tall: { boat: [203, 2.6], eye: [184, 3.2, 3.2], at: [268, 6.6, 3], fov: 58, fog: [70, 260] } },
  { id: 'tecnico', boat: [313.6, -3], eye: [305, 3.3, 14], at: [310, 5, -14], fov: 34, look: 'evening', fog: [30, 130],
    tall: { boat: [307, -3], eye: [306, 4.4, 18], at: [310, 4.4, -14] } },
  { id: 'junctionx', boat: [350.4, -4.6], eye: [346, 2.8, 8.6], at: [346.6, 2.5, -14], fov: 34, look: 'night', fog: [26, 120],
    tall: { boat: [345.6, -3.6], eye: [346, 3.4, 10], at: [346.2, 2.2, -14] } },
  { id: 'stt', boat: [387.4, -2.8], eye: [378, 3, 15], at: [384.4, 7.6, -18], fov: 35, look: 'late', fog: [30, 130],
    tall: { boat: [383, -2.4], eye: [379, 4, 18], at: [384.4, 6.6, -18] } },
  { id: 'contactos', boat: [428, 1.6], eye: [415, 2.3, 5.4], at: [444, 3.6, -1], fov: 42, look: 'sunrise', fog: [36, 170],
    tall: { eye: [412, 3, 5.6], at: [444, 3.2, 0] } }
];

// The light at each hour. `sun` is where it comes from; when it is low and ahead
// the disc itself is seen. `lamp` is how lit windows and street lamps are.
export const LOOKS = {
  dawn: { top: '#3f86cc', horizon: '#ffd9b4', glow: '#ff9a62', sun: [-0.72, 0.36, 0.6], light: '#ffd9ae', power: 2.5, hemi: 1.5, above: '#cfe3ff', below: '#b99aa4', deep: '#0f5f86', shallow: '#3fc0b4', lamp: 0.55, stars: 0 },
  morning: { top: '#2f86d0', horizon: '#cfeaf2', glow: '#fff0cf', sun: [-0.55, 0.62, 0.58], light: '#fff0d2', power: 2.6, hemi: 1.75, above: '#e6f3ff', below: '#a9b9cf', deep: '#0a6396', shallow: '#2fc9bd', lamp: 0, stars: 0 },
  noon: { top: '#1f78cc', horizon: '#c3e9f5', glow: '#ffffff', sun: [-0.4, 0.8, 0.46], light: '#fff6e2', power: 2.7, hemi: 1.8, above: '#eaf6ff', below: '#b5bfcf', deep: '#075f98', shallow: '#23d0c0', lamp: 0, stars: 0 },
  sunset: { top: '#3c4f9a', horizon: '#ffb36b', glow: '#ff6a2c', sun: [0.99, 0.075, 0.13], light: '#ff9a55', power: 3, hemi: 1.25, above: '#b8a9e6', below: '#c07a63', deep: '#1c3b72', shallow: '#4d8d9d', lamp: 0.75, stars: 0 },
  dusk: { top: '#1c2a6b', horizon: '#f3a07e', glow: '#ff6f52', sun: [0.97, -0.03, 0.05], light: '#ffa07c', power: 1.1, hemi: 1.5, above: '#98a0ea', below: '#84607f', deep: '#16245c', shallow: '#3b5888', lamp: 1, stars: 0.35 },
  evening: { top: '#0b1540', horizon: '#5a4a86', glow: '#a04a7a', sun: [-0.5, 0.55, 0.65], light: '#9fb0ff', power: 0.85, hemi: 1.15, above: '#7486dc', below: '#4a3f6c', deep: '#0b1440', shallow: '#243a6a', lamp: 1, stars: 0.8 },
  night: { top: '#050b26', horizon: '#22306a', glow: '#3a3f86', sun: [-0.35, 0.6, 0.7], light: '#a9bcff', power: 0.8, hemi: 0.9, above: '#6277cc', below: '#2c3158', deep: '#060d2c', shallow: '#17305c', lamp: 1, stars: 1 },
  late: { top: '#030818', horizon: '#15264f', glow: '#25407a', sun: [-0.45, 0.62, 0.6], light: '#b4c8ff', power: 0.95, hemi: 0.8, above: '#5c74c0', below: '#232c50', deep: '#040a22', shallow: '#122a50', lamp: 1, stars: 1 },
  sunrise: { top: '#3f79b8', horizon: '#ffc98f', glow: '#ff8a4a', sun: [0.985, 0.1, -0.12], light: '#ffb98a', power: 2.4, hemi: 1.6, above: '#c9d4ff', below: '#c39a94', deep: '#1c4f7c', shallow: '#4aa3ad', lamp: 0.35, stars: 0 }
};

export { clamp, smooth };
