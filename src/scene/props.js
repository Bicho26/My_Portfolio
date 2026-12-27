import { TAU, blue, clay, cream, darkWood, ink, leaves, red, white, wood } from './build.js';

export function shrub(b, rand, x, y, z, r, flowers = false) {
  b.sway(0.012);
  b.leaf(leaves[0], x, y + r * 0.24, z, r, r * 0.75, r * 0.91, rand() * 3);
  b.leaf(leaves[2], x - r * 0.28, y + r * 0.54, z + r * 0.16, r * 0.82, r * 0.68, r * 0.66, rand() * 3);
  if (flowers)
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      b.blob(
        i % 2 ? '#f34a72' : '#ff8399',
        x + r * 0.69 * Math.sin(a),
        y + r * (0.67 + rand() * 0.47),
        z + r * 0.64 * Math.cos(a),
        0.073,
        0.08,
        0.08,
        a
      );
    }
  b.sway(0);
}
export function cypress(b, x, y, z, h) {
  b.drum(wood, x, y + h * 0.17, z, h * 0.033, h * 0.055, h * 0.34, 6);
  b.sway(0.012);
  b.leaf('#176a53', x, y + h * 0.56, z, h * 0.16, h * 0.57, h * 0.165, 1);
  b.leaf('#2f8048', x - h * 0.032, y + h * 0.72, z, h * 0.117, h * 0.42, h * 0.13, 0.5);
  b.sway(0);
}
export function palm(b, rand, x, y, z, h, lean) {
  // Curved trunks, folded blades, and a lighter sunlit ridge on every frond.
  const trunk = (t) => [x + lean * h * (0.38 * t - 0.14 * t * t), y + h * t, z + 0.07 * h * t * t];
  for (let i = 0; i < 6; i++)
    b.beam(i % 2 ? '#ab6335' : '#c27e43', trunk(i / 6), trunk((i + 1) / 6), h * (0.055 - i * 0.004));
  const [tx, ty, tz] = trunk(1);
  b.sway(0.022);
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4 + rand() * 0.32,
      s = Math.sin(a),
      c = Math.cos(a),
      l = h * (0.54 + rand() * 0.18);
    const up = i % 2 ? 0.18 : -0.08;
    const p = (u, v, w) => [tx + l * (s * u + c * w), ty + l * (v + up * u), tz + l * (c * u - s * w)];
    const root = p(0, 0, 0),
      tip = p(1, -0.16, 0),
      ridge = p(0.46, 0.22, 0);
    for (const side of [-1, 1]) {
      const edge = p(0.48, 0.12, side * 0.155);
      b.face(leaves[(side > 0 ? 0 : 1) + (i % 3)], root, ridge, edge);
      b.face(leaves[(side > 0 ? 1 : 2) + (i % 2)], ridge, edge, tip);
    }
  }
  b.sway(0);
  b.blob(wood, tx, ty - 0.04, tz + 0.03, 0.115, 0.14, 0.12);
}

export function house(b, x, y, z, w, h, d, trim, roof = clay, awning = false) {
  const ridge = y + h + d * 0.32,
    f = z + d / 2;
  b.box(white, x, y + h / 2, z, w, h, d);
  b.box(trim, x, y + 0.066, z, w + 0.036, 0.132, d + 0.036);
  for (const s of [-1, 1]) {
    const sx = x + (s * w) / 2;
    b.face(cream, [sx, y + h, z - d / 2], [sx, ridge, z], [sx, y + h, z + d / 2]);
    b.box(s > 0 ? roof : '#bd412a', x, y + h + d * 0.155, z + s * d * 0.27, w + 0.16, 0.085, d * 0.69, s * 0.566);
    // Raised barrel tiles on the sunlit slope.
    const count = Math.ceil(w / 0.126);
    for (let i = 0; i < count; i++) {
      const px = x - w * 0.5 + (w * (i + 0.5)) / count;
      b.beam(i % 3 ? '#ee6635' : '#f27842', [px, ridge + 0.042, z], [px, y + h - 0.018, z + s * d * 0.552], 0.023);
    }
    b.box(trim, sx, y + h * 0.56, z, 0.045, h * 0.43, d * 0.39);
    b.light(0.8);
    b.box(ink, sx + s * 0.027, y + h * 0.56, z, 0.022, h * 0.31, d * 0.25);
    b.light(0);
    b.box(cream, sx + s * 0.05, y + h * 0.56, z, 0.03, 0.025, d * 0.26);
    b.box(cream, sx + s * 0.05, y + h * 0.56, z, 0.03, h * 0.31, 0.023);
  }
  b.beam('#fa8851', [x - w * 0.5 - 0.09, ridge + 0.042, z], [x + w * 0.5 + 0.09, ridge + 0.042, z], 0.056);
  b.box(white, x + w * 0.29, ridge - 0.018, z - 0.12, 0.17, 0.48, 0.175);
  b.box(trim, x + w * 0.29, ridge + 0.21, z - 0.12, 0.224, 0.056, 0.205);
  const door = x - w * 0.21;
  b.box(trim, door, y + h * 0.345, f, 0.33 * w, 0.69 * h, 0.054);
  b.box(ink, door, y + h * 0.333, f + 0.032, 0.24 * w, 0.666 * h, 0.03);
  b.box(trim, door, y + h * 0.247, f + 0.05, 0.19 * w, 0.485 * h, 0.012);
  b.box(cream, door, y + 0.045, f + 0.124, w * 0.37, 0.09, 0.24);
  const wx = x + w * 0.208;
  b.box(trim, wx, y + h * 0.54, f, w * 0.305, h * 0.43, 0.065);
  b.light(1);
  b.box(ink, wx, y + h * 0.54, f + 0.04, w * 0.203, h * 0.342, 0.026);
  b.light(0);
  b.box(cream, wx, y + h * 0.54, f + 0.06, 0.024, h * 0.35, 0.02);
  b.box(cream, wx, y + h * 0.54, f + 0.06, w * 0.21, 0.025, 0.02);
  b.box(cream, wx, y + h * 0.317, f + 0.054, w * 0.35, 0.045, 0.15);
  if (awning)
    for (let i = 0; i < 9; i++) {
      const ax = x + (i - 4) * w * 0.11;
      b.box(i % 2 ? white : trim, ax, y + h * 0.811, f + 0.19, w * 0.112, 0.05, 0.444, 0.35);
      b.box(i % 2 ? white : trim, ax, y + h * 0.698, f + 0.39, w * 0.112, 0.11, 0.056);
    }
}

export function lighthouse(b, x, y, z) {
  const drum = (col, dy, rt, rb, h, n = 14) => b.drum(col, x, y + dy, z, rt, rb, h, n);
  drum('#be8058', 0.12, 0.808, 0.9, 0.24);
  drum(cream, 0.31, 0.681, 0.77, 0.17);
  for (let i = 0; i < 5; i++) {
    drum(i % 2 ? red : white, 0.69 + i * 0.6, 0.625 - (i + 1) * 0.046, 0.625 - i * 0.046, 0.603);
  }
  drum(ink, 3.43, 0.625, 0.43, 0.115);
  drum(cream, 3.51, 0.648, 0.65, 0.085);
  drum(ink, 3.626, 0.38, 0.406, 0.14);
  drum('#ffc44c', 3.981, 0.304, 0.304, 0.6, 10);
  drum('#fff5b0', 3.99, 0.321, 0.321, 0.32, 10);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12,
      sn = Math.sin(a),
      cs = Math.cos(a);
    const p = (u) => [x + 0.595 * Math.sin(u), y + 3.839, z + 0.595 * Math.cos(u)];
    b.drum(ink, x + 0.595 * sn, y + 3.68, z + 0.595 * cs, 0.018, 0.018, 0.325, 5);
    b.beam(ink, p(a), p(a + TAU / 12), 0.019);
    if (i % 2 === 0) b.drum(ink, x + 0.326 * sn, y + 3.984, z + 0.326 * cs, 0.035, 0.035, 0.624, 5);
  }
  drum(ink, 4.282, 0.489, 0.476, 0.089);
  drum(red, 4.533, 0.09, 0.506, 0.422);
  drum(ink, 4.828, 0.027, 0.039, 0.266, 7);
  drum('#ffbf43', 4.982, 0.072, 0.072, 0.087, 7);
  for (let i = 0; i < 3; i++) {
    b.box(ink, x, y + 0.735 + i * 1.16, z + 0.613 - i * 0.085, i ? 0.122 : 0.286, i ? 0.27 : 0.65, 0.062);
    b.box(white, x, y + 0.577 + i * 1.16, z + 0.626 - i * 0.085, 0.196, 0.05, 0.121);
  }
}

export function pennants(b, a, end) {
  const p = (t) => a.map((v, i) => v + (end[i] - v) * t - (i === 1 ? 0.4 * Math.sin(t * Math.PI) : 0));
  const palette = [red, cream, '#0698aa', '#ffbf27', blue];
  for (let i = 0; i < 11; i++) {
    b.beam(darkWood, p(i / 11), p((i + 1) / 11), 0.012);
    const tip = p((i + 0.59) / 11);
    tip[1] -= 0.235;
    tip[2] += 0.088;
    b.face(palette[i % 5], p((i + 0.13) / 11), p((i + 0.91) / 11), tip);
  }
}

export function parasol(b, x, z, h, color) {
  const peak = 0.327 + h;
  b.drum(wood, x, 0.32 + h * 0.5, z, 0.026, 0.031, h, 7);
  const p = (i) => [x + Math.sin((i * Math.PI) / 5) * 0.49, peak - 0.23, z + Math.cos((i * Math.PI) / 5) * 0.49];
  for (let i = 0; i < 10; i++) b.face(i % 2 ? white : color, p(i), p(i + 1), [x, peak, z]);
  b.blob(cream, x, peak, z, 0.045, 0.076, 0.045);
}
