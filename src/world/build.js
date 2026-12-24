// A tiny geometry kit, without Three.js, so that the whole coast can be built
// in a Web Worker while the page stays free.
//
// Flat-coloured primitives are stamped into a batch: one batch, one mesh, one
// draw call. Every vertex has a position and a `tint`: three bytes of colour
// (sRGB) and one byte of light, for what glows after dark.
export const TAU = Math.PI * 2;
export const cream = '#fff1cc',
  white = '#fff8e7',
  ink = '#213551',
  blue = '#126499';
export const clay = '#dc512d',
  red = '#ee4231',
  wood = '#884a32',
  darkWood = '#5c3430';
export const leaves = ['#227962', '#46953f', '#72b139', '#9ec944'];
export const stones = ['#bf7751', '#dc9458', '#edb76e', '#f9cf89'];

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (v, a, b) => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
export function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const colours = new Map();
function rgb(hex) {
  let c = colours.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    colours.set(hex, (c = [n >> 16, (n >> 8) & 255, n & 255]));
  }
  return c;
}

// --- Unit shapes: { p: positions, i: indices } -------------------------------
const BOX = {
  p: [-0.5, -0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, -0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5, 0.5],
  i: [4, 5, 6, 4, 6, 7, 1, 0, 3, 1, 3, 2, 0, 4, 7, 0, 7, 3, 5, 1, 2, 5, 2, 6, 3, 7, 6, 3, 6, 2, 0, 1, 5, 0, 5, 4]
};
const unit = (points) => points.flatMap((v) => v.map((n) => n / Math.hypot(...v)));
const G = (1 + Math.sqrt(5)) / 2,
  R = 1 / G;
const ICO = {
  p: unit([[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0], [0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G], [G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1]]),
  i: [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1]
};
const ROCK = {
  p: unit([[-1, -1, -1], [-1, -1, 1], [-1, 1, -1], [-1, 1, 1], [1, -1, -1], [1, -1, 1], [1, 1, -1], [1, 1, 1], [0, -R, -G], [0, -R, G], [0, R, -G], [0, R, G], [-R, -G, 0], [-R, G, 0], [R, -G, 0], [R, G, 0], [-G, 0, -R], [G, 0, -R], [-G, 0, R], [G, 0, R]]),
  i: [3, 11, 7, 3, 7, 15, 3, 15, 13, 7, 19, 17, 7, 17, 6, 7, 6, 15, 17, 4, 8, 17, 8, 10, 17, 10, 6, 8, 0, 16, 8, 16, 2, 8, 2, 10, 0, 12, 1, 0, 1, 18, 0, 18, 16, 6, 10, 2, 6, 2, 13, 6, 13, 15, 2, 16, 18, 2, 18, 3, 2, 3, 13, 18, 1, 9, 18, 9, 11, 18, 11, 3, 4, 14, 12, 4, 12, 0, 4, 0, 8, 11, 9, 5, 11, 5, 19, 11, 19, 7, 19, 5, 14, 19, 14, 4, 19, 4, 17, 1, 12, 14, 1, 14, 5, 1, 5, 9]
};
const drums = new Map();
function drumShape(n, taper) {
  const key = `${n}/${taper.toFixed(3)}`;
  let shape = drums.get(key);
  if (shape) return shape;
  const p = [],
    i = [];
  for (const [r, y] of [[1, -0.5], [taper, 0.5]]) for (let k = 0; k < n; k++) p.push(r * Math.sin((k * TAU) / n), y, r * Math.cos((k * TAU) / n));
  for (let k = 0; k < n; k++) {
    const a = k,
      b = (k + 1) % n;
    i.push(a, b, n + b);
    if (taper > 0) i.push(a, n + b, n + a);
  }
  for (let k = 1; k < n - 1; k++) {
    if (taper > 0) i.push(n, n + k, n + k + 1);
    i.push(0, k + 1, k);
  }
  drums.set(key, (shape = { p, i }));
  return shape;
}

export function batch() {
  const positions = [],
    tints = [],
    indices = [],
    glows = []; // x, y, z, size, r, g, b: soft halos drawn after dark
  // Origin of what is being drawn: place, size and turn around y.
  let ox = 0,
    oy = 0,
    oz = 0,
    size = 1,
    cs = 1,
    sn = 0,
    lamp = 0,
    base = 0;
  function put(x, y, z, r, g, b) {
    positions.push(ox + size * (x * cs + z * sn), oy + size * y, oz + size * (z * cs - x * sn));
    tints.push(r, g, b, lamp);
  }
  function stamp(shape, color, x, y, z, w, h, d, rx, ry, rz) {
    const base = positions.length / 3,
      [r, g, b] = rgb(color);
    // Rotation in the order YXZ.
    const a = Math.cos(rx), e = Math.sin(rx), c = Math.cos(ry), f = Math.sin(ry), k = Math.cos(rz), l = Math.sin(rz);
    const m = [c * k + f * e * l, f * e * k - c * l, a * f, a * l, a * k, -e, c * e * l - f * k, f * l + c * e * k, a * c];
    const p = shape.p;
    const tall = shape === BOX && h > w * 0.32;
    const round = shape === ICO || shape === ROCK;
    for (let n = 0; n < p.length; n += 3) {
      const px = p[n] * w, py = p[n + 1] * h, pz = p[n + 2] * d;
      const vy = m[3] * px + m[4] * py + m[5] * pz;
      // Gentle baked bounce shading, darker towards the ground.
      const shade = clamp(0.51 - vy / Math.max(0.05, h)) * (tall ? 0.27 : round ? 0.39 : 0.115);
      put(
        x + m[0] * px + m[1] * py + m[2] * pz, y + vy, z + m[6] * px + m[7] * py + m[8] * pz,
        r * (1 - shade * 0.55), g * (1 - shade * 0.45), b * (1 - shade * 0.3)
      );
    }
    for (const n of shape.i) indices.push(base + n);
  }
  const box = (color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => stamp(BOX, color, x, y, z, w, h, d, rx, ry, rz);
  const blob = (color, x, y, z, w, h, d, angle = 0, rock = false) => stamp(rock ? ROCK : ICO, color, x, y, z, w, h, d, 0.07, angle, 0.12);
  const drum = (color, x, y, z, top, bottom, h, n = 10, rx = 0, ry = 0, rz = 0) =>
    top > bottom && bottom === 0
      ? stamp(drumShape(n, 0), color, x, y, z, top, h, top, rx + Math.PI, ry, rz)
      : stamp(drumShape(n, top / bottom), color, x, y, z, bottom, h, bottom, rx, ry, rz);
  function beam(color, a, b, r, n = 5) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2],
      l = Math.hypot(dx, dy, dz) || 1e-6;
    drum(color, a[0] + dx / 2, a[1] + dy / 2, a[2] + dz / 2, r, r, l, n, Math.acos(clamp(dy / l, -1, 1)), Math.atan2(dx, dz));
  }
  function face(color, ...points) {
    const base = positions.length / 3,
      [r, g, b] = rgb(color);
    for (const p of points) put(p[0], p[1], p[2], r, g, b);
    for (let i = 2; i < points.length; i++) indices.push(base, base + i - 1, base + i);
  }
  function at(x, y, z, scale = 1, turn = 0) {
    if (base) flood(0);
    ox = x;
    oy = y;
    oz = z;
    size = scale;
    cs = Math.cos(turn);
    sn = Math.sin(turn);
  }
  // From here on, what is drawn lights up after dark (0 to 1).
  function light(level) {
    lamp = Math.round(Math.max(level, base) * 255);
  }
  // Floodlights on a monument: the least it glows until the origin moves.
  function flood(level) {
    base = level;
    light(0);
  }
  function glow(x, y, z, radius, color = '#ffc46b') {
    const [r, g, b] = rgb(color);
    glows.push(ox + size * (x * cs + z * sn), oy + size * y, oz + size * (z * cs - x * sn), radius * size, r / 255, g / 255, b / 255);
  }
  function finish() {
    const count = positions.length / 3;
    return {
      position: new Float32Array(positions),
      tint: new Uint8Array(tints),
      index: count > 65535 ? new Uint32Array(indices) : new Uint16Array(indices),
      glow: new Float32Array(glows)
    };
  }
  return { box, blob, drum, beam, face, at, light, flood, glow, finish };
}
