import { TAU, blue, clay, cream, darkWood, ink, red, white, wood } from './build.js';
import { cypress, house, pennants } from './props.js';

// The landmarks of the voyage, each drawn around its own origin with the ground
// at y = 0.5.
export function clockSchool(b) {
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
export function workshop(b) {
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
// Técnico's central pavilion: a pale, symmetrical front with a tall portico
// over wide stairs, and long windows on both wings.
export function pavilion(b) {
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
export function hackathon(b) {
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

export function fort(b) {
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

