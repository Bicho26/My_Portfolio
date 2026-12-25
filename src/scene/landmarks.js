import { TAU, blue, clay, cream, darkWood, ink, red, stones, white, wood } from './build.js';
import { cypress, house, lighthouse, palm, parasol, pennants, shrub } from './props.js';

// The places of the voyage. Each one is drawn around its own origin.
export function portTown(b, rand) {
  b.drum('#dd9d5a', 0, 0.38, -0.16, 2.77, 2.96, 0.29, 16);
  b.drum('#94bd42', -0.25, 0.534, -0.37, 2.43, 2.55, 0.155, 16);
  b.box('#ebc290', 0.99, 0.546, 0.54, 3.49, 0.195, 2.037);
  b.box('#ffe0a6', 1.398, 0.662, 0.52, 3.61, 0.086, 1.98);
  for (let i = 0; i < 4; i++) b.box('#ffe0ae', 0.51, 0.56 - i * 0.093, 1.61 + i * 0.187, 1.5, 0.15, 0.23);
  b.blob('#d8914e', -1.11, 0.5, -0.51, 1.707, 0.73, 1.619, 1, true);
  b.drum('#98bf45', -1.16, 0.997, -0.5, 1.237, 1.446, 0.297);
  lighthouse(b, -1.23, 1.117, -0.58);
  house(b, 0.399, 0.61, -1.402, 1.33, 1.518, 1.11, blue);
  house(b, 1.814, 0.61, -0.927, 1.17, 1.07, 1.1, '#089789', '#e86332', true);
  house(b, 0.2, 0.708, 0.15, 1.265, 0.977, 1.09, '#f0892d', '#d54b27');
  house(b, -1.276, 0.61, 1.067, 1.071, 0.85, 0.82, blue);
  cypress(b, -0.45, 0.64, -2.14, 1.64);
  cypress(b, 0.97, 0.55, -2.194, 1.18);
  palm(b, rand, -2.28, 0.45, 0.94, 2.1, -1);
  palm(b, rand, 2.19, 0.55, -1.62, 1.69, 1);
  palm(b, rand, 1.67, 0.67, 1.312, 1.59, 1);
  for (let i = 0; i < 13; i++) {
    const a = 2.136 + i * 0.2;
    shrub(b, rand, Math.cos(a) * 2.411, 0.44, Math.sin(a) * 2.36, 0.281 + rand() * 0.36, i % 3 === 0);
  }
  shrub(b, rand, -0.661, 0.69, 0.998, 0.44, true);
  shrub(b, rand, 1.192, 0.71, 0.56, 0.27, true);
  shrub(b, rand, 1.99, 0.614, 1.496, 0.29);
  // Striped beach parasol and sun mats beside the quay steps.
  parasol(b, -0.784, 2.371, 0.92, '#ff5534');
  b.box('#14aec2', -0.151, 0.351, 2.42, 0.322, 0.03, 0.619, 0.13, 0.26);
  b.box(white, -0.202, 0.401, 2.224, 0.322, 0.023, 0.059, 0.13, 0.26);
  b.box('#fb6742', -0.622, 0.307, 2.648, 0.317, 0.029, 0.622, 0.19, 0.27);
  shrub(b, rand, 1.752, 0.31, 2.086, 0.358, true);
  shrub(b, rand, 2.164, 0.341, 1.957, 0.343);
  // Timber jetty with cross braces, rope rails, bollards and signal bunting.
  for (const side of [-1, 1]) b.box(darkWood, 4.366, 0.368, side * 0.436, 3.18, 0.18, 0.13);
  for (let i = 0; i < 17; i++) {
    b.box(
      ['#c8854a', '#e29c5c', '#d99154', '#f4be74'][i % 4],
      2.96 + 0.185 * i,
      0.53,
      0,
      0.172,
      0.143,
      1.2 + rand() * 0.073
    );
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const x = 3.116 + i * 0.881,
        z = side * 0.525;
      b.drum(wood, x, 0.37, z, 0.091, 0.11, 1.084, 8);
      b.drum(cream, x, 0.897, z, 0.093, 0.092, 0.057, 8);
      b.drum('#ffcd84', x, 0.942, z, 0.078, 0.079, 0.04, 8);
      if (i < 3) {
        b.beam(wood, [x, -0.008, z], [x + 0.805, 0.42, z], 0.059);
        if (side < 0) {
          b.beam(cream, [x, 0.845, z], [x + 0.442, 0.72, z], 0.023);
          b.beam(cream, [x + 0.442, 0.72, z], [x + 0.881, 0.845, z], 0.023);
        }
      }
    }
  for (const x of [2.77, 5.24]) b.drum(wood, x, 1.38, -0.512, 0.032, 0.049, 1.943, 6);
  pennants(b, [2.77, 2.332, -0.512], [5.24, 2.332, -0.512]);
  for (const [x, z, r] of [
    [2.3, 0.57, 0.422],
    [2.65, 0.96, 0.315],
    [3.6, 0.24, 0.31]
  ]) {
    const y = x > 3 ? 0.61 : 0.71;
    b.box('#c77739', x, y + r / 2, z, r, r, r);
    for (const dx of [-0.35, 0.35]) b.box(wood, x + r * dx, y + r / 2, z, r * 0.103, r + 0.02, r + 0.026);
  }
}

function clockSchool(b) {
  for (const s of [-1, 1]) {
    house(b, s * 0.909, 0.51, -0.14, 1.078, 1.02, 1.29, blue);
    cypress(b, s * 1.52, 0.38, -0.779, 1.58);
  }
  b.box('#ffdfa0', 0, 1.655, -0.018, 0.906, 2.31, 1.284);
  b.box(cream, 0, 2.773, -0.018, 1.029, 0.13, 1.4);
  b.drum(clay, 0, 3.126, -0.018, 0, 0.957, 0.625, 4, 0, Math.PI / 4);
  b.drum(blue, 0, 2.241, 0.644, 0.33, 0.33, 0.09, 18, Math.PI / 2);
  b.drum(white, 0, 2.241, 0.695, 0.276, 0.276, 0.028, 18, Math.PI / 2);
  b.beam(ink, [0, 2.42, 0.727], [0, 2.24, 0.727], 0.024);
  b.beam(ink, [0, 2.24, 0.727], [0.15, 2.19, 0.727], 0.024);
  b.box(blue, 0, 1.105, 0.671, 0.578, 1.167, 0.098);
  b.box(ink, 0, 1.013, 0.737, 0.393, 1.026, 0.036);
  for (let i = 0; i < 3; i++) b.box(cream, 0, 0.489 - i * 0.075, 0.846 + i * 0.133, 0.756, 0.103, 0.219);
}
function workshop(b) {
  house(b, 0.59, 0.51, -0.35, 1.67, 1.365, 1.5, '#009b9a', '#e96137', true);
  house(b, -0.79, 0.51, -0.35, 1.08, 1.671, 1.29, blue);
  // Rooftop aerial and a tilted blue photovoltaic array.
  b.beam(ink, [-0.931, 2.55, -0.4], [-0.931, 3.38, -0.4], 0.02);
  for (let i = 0; i < 3; i++) b.box(ink, -0.93, 3.31 - i * 0.15, -0.4, 0.51 + i * 0.12, 0.028, 0.034);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      const x = 0.038 + i * 0.36,
        y = 2.382 - j * 0.218,
        z = -0.174 + j * 0.326;
      b.box('#b5edea', x, y, z, 0.358, 0.051, 0.396, 0.562);
      b.box(i % 2 ? '#275689' : '#216699', x, y + 0.032, z + 0.019, 0.321, 0.023, 0.356, 0.562);
    }
  for (const x of [-1.22, -0.818]) {
    b.box(wood, x, 0.734, 0.708, 0.377, 0.39, 0.39);
    b.box('#df9a4c', x, 0.945, 0.708, 0.404, 0.051, 0.42);
  }
}
function grotto(b, rand) {
  // A sandstone sea arch in section. The opening is real, including its soffit.
  const inside = [
    [-1.28, 0.27],
    [-1.06, 1.26],
    [-0.71, 1.77],
    [-0.09, 2.02],
    [0.49, 1.86],
    [0.92, 1.34],
    [1.14, 0.28]
  ];
  const outside = [
    [-2.2, 0.23],
    [-1.872, 2.18],
    [-1.26, 2.669],
    [0.14, 2.852],
    [1.234, 2.57],
    [1.77, 1.96],
    [2.107, 0.23]
  ];
  const pt = (i, t, z) => [
    inside[i][0] * (1 - t) + outside[i][0] * t,
    inside[i][1] * (1 - t) + outside[i][1] * t,
    z - 0.38
  ];
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 4; j++) {
      const t = j / 4,
        u = t + 0.25,
        f = 0.48 + 0.08 * Math.sin(j * 3);
      b.face(
        stones[j],
        pt(i, t, f),
        pt(i + 1, t, f),
        pt(i + 1, u, 0.48 + 0.08 * Math.sin((j + 1) * 3)),
        pt(i, u, 0.48 + 0.08 * Math.sin((j + 1) * 3))
      );
    }
    b.face('#a65735', pt(i, 0, 0.48), pt(i + 1, 0, 0.48), pt(i + 1, 0, -0.8), pt(i, 0, -0.8));
    b.face('#efac50', pt(i, 1, 0.48), pt(i + 1, 1, 0.48), pt(i + 1, 1, -0.8), pt(i, 1, -0.8));
    b.face(stones[1], pt(i, 0, -0.8), pt(i + 1, 0, -0.8), pt(i + 1, 1, -0.8), pt(i, 1, -0.8));
    if (i > 0) shrub(b, rand, ...pt(i, 1, -0.25), 0.139 + rand() * 0.237);
  }
  for (let i = 0; i < 2; i++) {
    const x = -0.325 + i * 0.315,
      z = 0.89 + 0.466 * i;
    b.blob(i ? red : '#ffb215', x, 0.419, z, 1.131, 0.161, 0.236, -0.14, true);
    b.blob(ink, x, 0.555, z, 0.31, 0.045, 0.112, -0.14);
    b.beam(cream, [x - 0.3, 0.58, z - 0.32], [x + 0.25, 0.58, z + 0.32], 0.022);
  }
}
// Técnico's central pavilion: a pale, symmetrical front with a tall portico
// over wide stairs, and long windows on both wings.
function pavilion(b) {
  const stone = '#f3e2bd',
    trim = '#d9bd8b',
    f = 0.42;
  for (const s of [-1, 1]) {
    b.box(stone, s * 1.16, 1.13, -0.38, 1.36, 1.24, 1.3);
    b.box(trim, s * 1.16, 1.79, -0.38, 1.46, 0.1, 1.4);
    b.box(trim, s * 1.16, 0.58, -0.38, 1.42, 0.14, 1.36);
    b.light(1);
    for (let i = 0; i < 4; i++)
      for (const y of [0.93, 1.42]) b.box(ink, s * (0.68 + i * 0.32), y, 0.285, 0.17, 0.31, 0.03);
    b.light(0);
    cypress(b, s * 1.62, 0.42, 0.62, 1.05);
  }
  b.box(stone, 0, 1.5, -0.3, 1.24, 1.98, 1.44);
  b.box(trim, 0, 2.53, -0.3, 1.38, 0.13, 1.58);
  b.box(stone, 0, 2.68, -0.36, 1.0, 0.2, 1.2);
  // The portico: tall openings between slim pillars.
  b.light(1);
  for (let i = -1; i < 2; i++) b.box(ink, i * 0.34, 1.5, f + 0.01, 0.2, 1.42, 0.03);
  b.light(0);
  for (const x of [-0.53, -0.18, 0.18, 0.53]) b.box(white, x, 1.55, f + 0.08, 0.09, 1.72, 0.16);
  b.box(white, 0, 2.38, f + 0.08, 1.24, 0.14, 0.2);
  for (let i = 0; i < 5; i++) b.box(i % 2 ? '#ffe9bd' : cream, 0, 0.75 - i * 0.075, f + 0.2 + i * 0.16, 1.3 + i * 0.12, 0.08, 0.2);
  b.drum(ink, 0, 3.12, -0.36, 0.018, 0.024, 0.75, 6);
  b.face('#0a9bd8', [0.01, 3.47, -0.36], [0.01, 3.2, -0.36], [0.46, 3.17, -0.3], [0.46, 3.44, -0.3]);
}

// JunctionX: an open-air hackathon by the river. A lit stage with a screen of
// code, desks with laptops in front, and bunting overhead.
function hackathon(b) {
  const pink = '#d6336c',
    cyan = '#6be3ee';
  b.box(darkWood, 0, 0.62, -0.72, 2.9, 0.26, 1.15);
  b.box('#7b5cd6', 0, 0.76, -0.72, 2.94, 0.05, 1.19);
  b.box('#1b2550', 0, 1.79, -1.1, 2.2, 1.42, 0.12);
  b.light(1);
  // "</>" on the screen, over a few lines of code.
  const z = -1.02;
  b.beam(cyan, [-0.38, 2.2, z], [-0.68, 1.95, z], 0.045);
  b.beam(cyan, [-0.68, 1.95, z], [-0.38, 1.7, z], 0.045);
  b.beam('#ffd166', [0.12, 2.25, z], [-0.12, 1.65, z], 0.045);
  b.beam(cyan, [0.38, 2.2, z], [0.68, 1.95, z], 0.045);
  b.beam(cyan, [0.68, 1.95, z], [0.38, 1.7, z], 0.045);
  for (const [x, w, c] of [
    [-0.55, 0.6, '#ff7aa8'],
    [0.1, 0.45, '#a6f0c6'],
    [0.62, 0.34, '#ffd166']
  ])
    b.box(c, x, 1.32, z, w, 0.06, 0.03);
  b.light(0);
  // Lighting truss.
  for (const s of [-1, 1]) {
    b.box(ink, s * 1.4, 1.75, -0.95, 0.11, 2.1, 0.11);
    b.box(ink, s * 1.4, 0.7, -0.95, 0.3, 0.1, 0.3);
    b.box('#2c3c63', s * 1.02, 1.02, -0.4, 0.26, 0.46, 0.26);
  }
  b.box(ink, 0, 2.82, -0.95, 3.0, 0.12, 0.12);
  for (let i = 0; i < 5; i++) {
    b.drum(ink, -1.1 + i * 0.55, 2.68, -0.9, 0.06, 0.1, 0.17, 7, 0.4);
    b.light(1);
    b.drum('#fff0b8', -1.1 + i * 0.55, 2.59, -0.87, 0.085, 0.085, 0.03, 7, 0.4);
    b.light(0);
  }
  pennants(b, [-1.4, 2.75, -0.9], [-1.35, 1.95, 1.2]);
  pennants(b, [1.4, 2.75, -0.9], [1.45, 1.95, 1.1]);
  for (const [x, zz] of [
    [-1.35, 1.2],
    [1.45, 1.1]
  ])
    b.drum(wood, x, 1.2, zz, 0.028, 0.04, 1.6, 6);
  // Desks, laptops and stools.
  for (const [x, zz, c] of [
    [-0.72, 0.42, pink],
    [0.72, 0.5, '#ff962c'],
    [0.02, 1.02, '#0698aa']
  ]) {
    b.box('#f4be74', x, 0.86, zz, 0.92, 0.05, 0.36);
    for (const s of [-1, 1]) b.box(wood, x + s * 0.38, 0.69, zz, 0.05, 0.32, 0.28);
    for (const s of [-1, 1]) {
      b.box('#cdd5e2', x + s * 0.21, 0.895, zz + 0.03, 0.24, 0.02, 0.17);
      b.light(0.9);
      b.box(cyan, x + s * 0.21, 0.98, zz - 0.07, 0.24, 0.17, 0.02, -0.25);
      b.light(0);
      b.drum(c, x + s * 0.21, 0.64, zz + 0.34, 0.09, 0.075, 0.22, 7);
    }
  }
}

function fort(b) {
  b.box('#daa273', 0, 1.236, -0.31, 2.416, 1.48, 1.737);
  b.box(wood, 0, 0.996, 0.57, 0.604, 1.024, 0.1);
  b.drum(wood, 0, 1.482, 0.57, 0.302, 0.302, 0.11, 12, Math.PI / 2);
  for (let j = -2; j < 3; j++) b.box('#ffd598', j * 0.344, 2.04, 0.415, 0.199, 0.35, 0.34);
  for (const [x, z, h] of [
    [-1.024, 0.252, 2.447],
    [1.024, 0.252, 2.447],
    [0, -0.791, 3.475]
  ]) {
    b.drum('#f3c28a', x, 0.49 + h / 2, z, 0.446, 0.519, h, 9);
    b.drum(cream, x, 0.49 + h, z, 0.556, 0.459, 0.245, 9);
    b.box(ink, x, h + 0.013, z + 0.45, 0.094, 0.355, 0.043);
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      b.box('#ffe0a2', x + 0.449 * Math.sin(a), h + 0.701, z + 0.449 * Math.cos(a), 0.185, 0.259, 0.193, 0, a);
    }
  }
}

// The shipyard, up the Tagus, where the projects are built.
// Two sheds and an office around a paved yard, a hull taking shape on the
// slipway under a gantry crane, timber and crates ready for the next one.
export function shipyard(b, rand, site) {
  const { color } = site;
  b.drum('#d69347', 0, 0.391, -0.1, 4.95, 5.2, 0.185, 24);
  b.drum('#a4c93d', 0, 0.482, -0.1, 4.75, 4.9, 0.087, 24);
  const ground = 0.53;
  // A green rise in the north, behind the sheds (never between the camera
  // and the moored boat).
  b.blob('#74b442', -0.6, 0.62, -3.05, 3.9, 1.5, 1.9, 0.2, true);
  b.blob('#aed151', 2.1, 0.58, -3.05, 2.5, 1.05, 1.5, 0.6, true);
  b.blob('#46953f', -2.9, 0.6, -2.6, 1.6, 1.1, 1.3, 1.1, true);
  for (const [cx, cz, h] of [
    [-3.4, -2.9, 1.7],
    [-1.3, -3.7, 2.1],
    [0.6, -3.4, 1.55],
    [2.9, -2.9, 1.8]
  ])
    cypress(b, cx, 0.9, cz, h);

  // Paved yard, the sheds and the office.
  b.box('#e7cf9f', -0.3, ground + 0.02, 2.0, 6.4, 0.05, 3.1);
  b.box('#d9bb88', -0.3, ground + 0.005, 2.0, 6.55, 0.03, 3.25);
  house(b, -2.35, ground, -0.75, 2.3, 1.55, 1.7, blue);
  house(b, 1.15, ground, -1.15, 1.95, 1.3, 1.5, '#009b9a', '#e96137', true);
  house(b, 3.45, ground, 0.55, 1.05, 0.9, 0.95, '#f0892d', '#d54b27');

  // The slipway runs from the yard down into the sea, with two rails.
  const sx = -0.6,
    top = 2.4,
    foot = 7.6;
  const slope = (zz) => ground + 0.03 - ((zz - top) / (foot - top)) * 0.85;
  const run = foot - top;
  b.box('#b9a58a', sx, (slope(top) + slope(foot)) / 2, (top + foot) / 2, 1.6, 0.12, Math.hypot(run, 0.85), Math.atan2(0.85, run));
  for (const side of [-1, 1])
    b.beam(ink, [sx + side * 0.45, slope(top) + 0.08, top], [sx + side * 0.45, slope(foot) + 0.08, foot], 0.035);

  // A hull taking shape: keel, ribs and gunwales, on wooden cradles.
  const bow = 3.0,
    stern = 6.3,
    ribs = 8;
  const keel = (zz) => slope(zz) + 0.38;
  for (const zz of [3.4, 4.6, 5.8]) b.box(wood, sx, slope(zz) + 0.17, zz, 0.62, 0.26, 0.2, Math.atan2(0.85, run));
  b.beam(darkWood, [sx, keel(bow), bow], [sx, keel(stern), stern], 0.06);
  b.beam(darkWood, [sx, keel(bow), bow], [sx, keel(bow) + 1.05, bow - 0.35], 0.055);
  const tops = { '-1': [], 1: [] };
  for (let k = 0; k < ribs; k++) {
    const zz = bow + 0.35 + (k * (stern - bow - 0.45)) / (ribs - 1);
    const w = 0.2 + 0.62 * Math.sin((Math.PI * (k + 1)) / (ribs + 0.6));
    const y0 = keel(zz);
    for (const side of [-1, 1]) {
      const low = [sx + side * w * 0.55, y0 + 0.12, zz],
        mid = [sx + side * w * 0.92, y0 + 0.45, zz],
        high = [sx + side * w, y0 + 0.9, zz];
      b.beam('#c27e43', [sx, y0, zz], low, 0.03);
      b.beam('#c27e43', low, mid, 0.03);
      b.beam('#c27e43', mid, high, 0.03);
      tops[side].push(high);
    }
  }
  for (const side of [-1, 1]) {
    const line = [[sx, keel(bow) + 1.05, bow - 0.35], ...tops[side]];
    for (let i = 1; i < line.length; i++) b.beam('#e29c5c', line[i - 1], line[i], 0.04);
  }
  // The first planks along the bottom.
  for (let k = 1; k < ribs; k++) {
    const a = tops[-1][k - 1][2],
      c = tops[-1][k][2];
    for (const side of [-1, 1]) {
      const wa = 0.2 + 0.62 * Math.sin((Math.PI * k) / (ribs + 0.6)),
        wc = 0.2 + 0.62 * Math.sin((Math.PI * (k + 1)) / (ribs + 0.6));
      b.face(
        '#d99154',
        [sx, keel(a) + 0.02, a],
        [sx + side * wa * 0.6, keel(a) + 0.16, a],
        [sx + side * wc * 0.6, keel(c) + 0.16, c],
        [sx, keel(c) + 0.02, c]
      );
    }
  }

  // Gantry crane straddling the slipway.
  const yellow = '#ffbf27',
    cz = 4.3,
    span = 1.35,
    height = 3.25;
  for (const side of [-1, 1]) {
    const lx = sx + side * span;
    b.box('#7b6a58', lx, slope(cz) + 0.06, cz, 0.36, 0.12, 0.9);
    for (const dz of [-0.32, 0.32]) b.beam(yellow, [lx, slope(cz) + 0.1, cz + dz], [lx, height, cz], 0.06);
    b.beam(ink, [lx, slope(cz) + 0.9, cz - 0.2], [lx, height - 0.6, cz + 0.12], 0.02);
  }
  b.box(yellow, sx, height + 0.08, cz, span * 2 + 0.5, 0.2, 0.26);
  b.box(ink, sx + 0.35, height - 0.07, cz, 0.36, 0.14, 0.34);
  b.beam(ink, [sx + 0.35, height - 0.12, cz], [sx + 0.35, 2.05, cz], 0.012);
  b.box(red, sx + 0.35, 2.02, cz, 0.12, 0.08, 0.12);
  b.box(cream, sx + 0.35, 1.92, cz, 1.3, 0.05, 0.16);

  // Timber, crates and barrels for the next projects.
  for (let i = 0; i < 6; i++) {
    const row = i < 3 ? 0 : 1,
      col = i % 3;
    b.box(i % 2 ? '#e29c5c' : '#f4be74', 2.05 + col * 0.24 - row * 0.12, ground + 0.12 + row * 0.2, 2.25, 0.2, 0.18, 1.7);
  }
  for (const [cx, cy, cz2, r] of [
    [-3.2, 0, 1.5, 0.44],
    [-2.7, 0, 1.8, 0.34],
    [-3.1, 0.44, 1.55, 0.3],
    [3.2, 0, 1.75, 0.38]
  ]) {
    const y = ground + cy;
    b.box('#c77739', cx, y + r / 2, cz2, r, r, r);
    for (const dx of [-0.35, 0.35]) b.box(wood, cx + r * dx, y + r / 2, cz2, r * 0.103, r + 0.02, r + 0.026);
  }
  for (const [cx, cz2, c] of [
    [-1.9, 2.95, red],
    [-1.62, 3.12, blue],
    [-1.85, 3.3, red],
    [1.25, 3.25, blue]
  ]) {
    b.drum(c, cx, ground + 0.2, cz2, 0.13, 0.13, 0.4, 9);
    b.drum(cream, cx, ground + 0.41, cz2, 0.135, 0.135, 0.03, 9);
  }

  // Palms and greenery around the edge.
  palm(b, rand, -4.25, 0.5, 1.2, 1.85, -1);
  palm(b, rand, 4.3, 0.5, -1.35, 1.7, 1);
  palm(b, rand, 3.9, 0.45, 2.9, 1.45, 1);
  for (let i = 0; i < 24; i++) {
    const a = -0.15 + (i * TAU) / 24;
    if (Math.sin(a) > 0.55) continue; // not in front of the slipway
    shrub(b, rand, 4.55 * Math.cos(a), 0.44, 4.5 * Math.sin(a), 0.24 + rand() * 0.3, i % 4 === 0);
  }

  // The projects' pennant beside the landing.
  b.drum(wood, 1.7, ground + 1.1, 3.9, 0.03, 0.05, 2.2, 7);
  b.blob('#ffbd32', 1.7, ground + 2.22, 3.9, 0.07, 0.08, 0.07);
  b.face(color, [1.71, ground + 2.15, 3.9], [1.71, ground + 1.65, 3.9], [2.25, ground + 1.6, 4.02], [2.25, ground + 2.09, 4.02]);
  b.face(color, [2.25, ground + 2.09, 4.02], [2.25, ground + 1.6, 4.02], [2.7, ground + 1.86, 3.94]);
}

const landmarks = {
  'secondary-school': clockSchool,
  'repair-shop': workshop,
  taruga: grotto,
  ist: pavilion,
  junctionx: hackathon,
  'stt-glacierctf': fort
};

export function chapter(b, rand, site) {
  const { id, color } = site;
  const cave = id === 'taruga';
  if (!cave) {
    b.drum('#d69347', 0, 0.391, -0.179, 1.965, 2.109, 0.185, 13);
    b.drum('#a4c93d', 0, 0.482, -0.179, 1.889, 1.978, 0.087, 13);
  }
  (landmarks[id] || clockSchool)(b, rand);
  const algarve = id === 'secondary-school' || id === 'repair-shop';
  if (algarve) palm(b, rand, -1.444, 0.507, 0.645, 1.53, -1);
  if (algarve || cave) palm(b, rand, 1.418, 0.374, 0.806, cave ? 1.31 : 1.961, 1);
  if (algarve) {
    // Sun-bleached paving stones from the lawn to the steps.
    for (let j = 0; j < 4; j++) {
      const x = 0.168 * Math.sin(j * 1.34) + (id === 'repair-shop' ? 0.368 : 0);
      b.drum(j % 2 ? '#f5cb92' : '#ffe5ae', x, 0.535, 0.893 + j * 0.232, 0.171, 0.178, 0.043, 7);
    }
    for (let i = 0; i < 5; i++) {
      const x = 0.694 + rand() * 0.646;
      shrub(b, rand, x, 0.526, 1.135 + rand() * 0.282, 0.131 + rand() * 0.093, i === 1);
    }
  }
  for (let i = 0; i < 11; i++) {
    const a = 2.124 + i * 0.404;
    shrub(b, rand, 1.789 * Math.cos(a), 0.422, 1.78 * Math.sin(a), 0.234 + rand() * 0.28, i % 4 === 0);
  }
  // Folded category pennant beside the landing.
  b.drum(wood, -0.811, 1.295, 1.489, 0.029, 0.046, 1.96, 7);
  b.blob('#ffbd32', -0.811, 2.281, 1.489, 0.066, 0.073, 0.066);
  b.face(color, [-0.81, 2.223, 1.49], [-0.81, 1.8, 1.49], [-0.332, 1.753, 1.61], [-0.332, 2.169, 1.61]);
  b.face(color, [-0.332, 2.169, 1.61], [-0.332, 1.753, 1.61], [0.076, 1.985, 1.53]);
}
