import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  DoubleSide,
  Euler,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3
} from 'three';

const TAU = Math.PI * 2;
const cream = '#fff1cc',
  white = '#fff8e7',
  ink = '#213551',
  blue = '#126499';
const clay = '#dc512d',
  red = '#ee4231',
  wood = '#884a32',
  darkWood = '#5c3430';
const leaves = ['#227962', '#46953f', '#72b139', '#9ec944'];
const stones = ['#bf7751', '#dc9458', '#edb76e', '#f9cf89'];

export function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

// Stamp flat-coloured primitives directly into a batch. One local coordinate
// system per island lets Three cull entire villages outside the camera.
function batch() {
  const positions = [],
    colors = [],
    indices = [];
  const shapes = new Map(),
    matrix = new Matrix4(),
    q = new Quaternion();
  const euler = new Euler(),
    v = new Vector3(),
    scale = new Vector3(),
    c = new Color();
  const boxShape = new BoxGeometry(),
    ico = new IcosahedronGeometry(),
    rock = new DodecahedronGeometry();

  function stamp(shape, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const base = positions.length / 3;
    c.set(color);
    q.setFromEuler(euler.set(rx, ry, rz, 'YXZ'));
    matrix.compose(v.set(x, y, z), q, scale.set(w, h, d));
    const p = shape.attributes.position;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(matrix);
      positions.push(v.x, v.y, v.z);
      // Gentle baked bounce shading carries into the smallest silhouettes.
      const shade = Math.min(1, Math.max(0, 0.51 - (v.y - y) / Math.max(0.05, h)));
      const occlusion =
        shade * (shape === boxShape && h > w * 0.32 ? 0.27 : shape === ico || shape === rock ? 0.39 : 0.115);
      colors.push(c.r * (1 - occlusion), c.g * (1 - occlusion * 0.82), c.b * (1 - occlusion * 0.53));
    }
    if (shape.index) for (const i of shape.index.array) indices.push(base + i);
    else for (let i = 0; i < p.count; i++) indices.push(base + i);
  }
  function box(...args) {
    stamp(boxShape, ...args);
  }
  function blob(color, x, y, z, w, h, d, angle = 0, round = false) {
    stamp(round ? rock : ico, color, x, y, z, w, h, d, 0.07, angle, 0.12);
  }
  function drum(color, x, y, z, top, bottom, h, n = 10, rx = 0, ry = 0, rz = 0) {
    const taper = top / bottom;
    const key = n + '/' + taper;
    if (!shapes.has(key)) shapes.set(key, new CylinderGeometry(taper, 1, 1, n));
    stamp(shapes.get(key), color, x, y, z, bottom, h, bottom, rx, ry, rz);
  }
  function beam(color, a, b, r) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2];
    const l = Math.hypot(dx, dy, dz);
    drum(color, a[0] + dx / 2, a[1] + dy / 2, a[2] + dz / 2, r, r, l, 6, Math.acos(dy / l), Math.atan2(dx, dz));
  }
  function face(color, ...points) {
    c.set(color);
    const base = positions.length / 3;
    for (const p of points) {
      positions.push(...p);
      colors.push(c.r, c.g, c.b);
    }
    for (let i = 2; i < points.length; i++) indices.push(base, base + i - 1, base + i);
  }
  function finish(material, x, z) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    const mesh = new Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.set(x, 0, z);
    for (const shape of [...shapes.values(), boxShape, ico, rock]) shape.dispose();
    return mesh;
  }
  return { box, blob, drum, beam, face, finish };
}

// The exact shoreline silhouette is reused for the surf distance field.
function beach(b, rand, site, shores) {
  const { x, z, radius, port, index, yard } = site;
  const n = port ? 27 : yard ? 33 : 21,
    ring = [];
  const phase = rand() * TAU;
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n;
    const r = radius * (1.025 + 0.065 * Math.cos(3 * a + phase) + 0.045 * Math.sin(5 * a + phase) + rand() * 0.06);
    ring.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  shores.push({ x, z, ring });
  const layers = [
    [1.06, -0.36],
    [1, 0],
    [0.967, 0.105],
    [0.88, 0.26],
    [0.76, 0.32]
  ];
  const palette = ['#bc7f55', '#f6ba65', '#ffdb8d', '#ffe7a7'];
  const point = (i, j) => [ring[i][0] * layers[j][0], layers[j][1], ring[i][1] * layers[j][0]];
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    for (let j = 0; j < 4; j++) b.face(palette[j], point(i, j), point(i, j + 1), point(k, j + 1), point(k, j));
    b.face('#ffe7a7', point(i, 4), [0, 0.32, 0], point(k, 4));
  }
  // An uneven group of wave-worn stones, with occasional offshore stacks.
  const start = port ? 2.45 : phase;
  for (let i = 0; i < 14; i++) {
    const a = start + rand() * 1.85 + (i > 10 ? 2.95 : 0);
    if (port && Math.cos(a) > 0.76) continue;
    if (yard && Math.sin(a) > 0.45) continue; // keep the slipway's shore clear
    const s = radius * (0.045 + rand() * 0.11),
      d = radius * (0.86 + rand() * 0.28);
    const px = Math.cos(a) * d,
      pz = Math.sin(a) * d;
    b.blob(stones[i % 4], px, s * 0.36, pz, s * 1.35, s, s * 1.1, a, true);
    shores.push({ x: x + px, z: z + pz, r: s * 0.95, rock: true });
  }
  for (let i = 0; i < 38; i++) {
    const p = ring[Math.floor(rand() * n)],
      s = 0.023 + rand() * 0.047;
    b.blob(i % 3 ? '#e5aa66' : cream, p[0] * 0.89, 0.24, p[1] * 0.89, s, 0.04, s * 0.8, i);
  }
  if (port || yard || index !== undefined) return;
  const r = radius;
  b.blob('#aed151', -0.08, 0.22, 0, r * 0.88, 0.45, r * 0.77, phase, true);
  b.blob('#74b442', -0.12, 0.33, -0.1, r * 0.67, r * 0.5, r * 0.62, phase, true);
  palm(b, rand, r * 0.32, 0.4, r * 0.27, r * 0.87, 1);
  palm(b, rand, -r * 0.26, 0.43, -r * 0.22, r * 1.03, -1);
  for (let i = 0; i < 7; i++) shrub(b, rand, (rand() - 0.5) * r, 0.43, (rand() - 0.5) * r, 0.25 + rand() * 0.32);
}

function shrub(b, rand, x, y, z, r, flowers = false) {
  b.blob(leaves[0], x, y + r * 0.24, z, r, r * 0.75, r * 0.91, rand() * 3);
  b.blob(leaves[2], x - r * 0.28, y + r * 0.54, z + r * 0.16, r * 0.82, r * 0.68, r * 0.66, rand() * 3);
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
}
function cypress(b, x, y, z, h) {
  b.drum(wood, x, y + h * 0.17, z, h * 0.033, h * 0.055, h * 0.34, 6);
  b.blob('#176a53', x, y + h * 0.56, z, h * 0.16, h * 0.57, h * 0.165, 1, true);
  b.blob('#469843', x - h * 0.032, y + h * 0.78, z, h * 0.117, h * 0.42, h * 0.13, 0.5);
}
function palm(b, rand, x, y, z, h, lean) {
  // Curved trunks, folded blades, and a lighter sunlit ridge on every frond.
  const trunk = (t) => [x + lean * h * (0.38 * t - 0.14 * t * t), y + h * t, z + 0.07 * h * t * t];
  for (let i = 0; i < 6; i++)
    b.beam(i % 2 ? '#ab6335' : '#c27e43', trunk(i / 6), trunk((i + 1) / 6), h * (0.055 - i * 0.004));
  const [tx, ty, tz] = trunk(1);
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
  b.blob(wood, tx, ty - 0.04, tz + 0.03, 0.115, 0.14, 0.12);
}

function house(b, x, y, z, w, h, d, trim, roof = clay, awning = false) {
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
    b.box(ink, sx + s * 0.027, y + h * 0.56, z, 0.022, h * 0.31, d * 0.25);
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
  b.box(ink, wx, y + h * 0.54, f + 0.04, w * 0.203, h * 0.342, 0.026);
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

function lighthouse(b, x, y, z) {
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

function pennants(b, a, end) {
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

function parasol(b, x, z, h, color) {
  const peak = 0.327 + h;
  b.drum(wood, x, 0.32 + h * 0.5, z, 0.026, 0.031, h, 7);
  const p = (i) => [x + Math.sin((i * Math.PI) / 5) * 0.49, peak - 0.23, z + Math.cos((i * Math.PI) / 5) * 0.49];
  for (let i = 0; i < 10; i++) b.face(i % 2 ? white : color, p(i), p(i + 1), [x, peak, z]);
  b.blob(cream, x, peak, z, 0.045, 0.076, 0.045);
}
function portTown(b, rand) {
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
function observatory(b) {
  house(b, -0.969, 0.51, -0.29, 1.072, 0.938, 1.278, blue);
  b.drum(cream, 0.354, 1.24, -0.24, 0.928, 0.988, 1.51, 16);
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12;
    b.box(blue, 0.354 + 0.95 * Math.sin(a), 1.277, -0.24 + 0.95 * Math.cos(a), 0.247, 0.68, 0.054, 0, a);
  }
  b.drum(ink, 0.354, 2.039, -0.24, 1.067, 1.063, 0.139, 20);
  b.drum(white, 0.354, 2.163, -0.24, 1.102, 1.094, 0.147, 20);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 12,
      t = ((i + 1) * Math.PI) / 12;
    b.drum(
      '#288b9f',
      0.354,
      2.203 + 0.5 * (Math.sin(a) + Math.sin(t)),
      -0.24,
      Math.cos(t),
      Math.cos(a),
      Math.sin(t) - Math.sin(a),
      20
    );
  }
  b.beam(ink, [0.48, 2.795, 0.119], [1.271, 3.355, 0.9], 0.157);
  b.beam(cream, [1.199, 3.304, 0.829], [1.327, 3.395, 0.956], 0.211);
  b.beam(blue, [1.327, 3.395, 0.956], [1.344, 3.406, 0.974], 0.162);
}
function windmill(b) {
  b.drum(white, 0, 1.69, -0.37, 0.608, 0.904, 2.39, 15);
  b.drum(blue, 0, 0.612, -0.37, 0.904, 0.925, 0.25, 15);
  b.drum(red, 0, 3.22, -0.37, 0.065, 0.793, 0.843, 15);
  b.box(ink, 0, 1.012, 0.464, 0.42, 1.04, 0.112);
  b.box(blue, 0, 0.966, 0.541, 0.313, 0.941, 0.076);
  house(b, -1.035, 0.52, -0.411, 0.902, 0.736, 1.073, blue);
}
function sails() {
  const b = batch();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const p = (u, v, z = 0) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a), z];
    b.beam(darkWood, [0, 0, 0.001], p(1.63, 0), 0.041);
    b.face(cream, p(0.38, 0), p(1.61, 0), p(1.534, 0.42), p(0.38, 0.132));
    b.face(red, p(1.35, 0, 0.01), p(1.48, 0, 0.01), p(1.428, 0.39, 0.01), p(1.3, 0.356, 0.01));
  }
  b.drum(wood, 0, 0, 0.054, 0.143, 0.18, 0.27, 12, Math.PI / 2);
  return b;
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

// The shipyard: the big island in the south, where the projects are built.
// Two sheds and an office around a paved yard, a hull taking shape on the
// slipway under a gantry crane, timber and crates ready for the next one.
// All of it is one merged mesh, like every other island.
function shipyard(b, rand, site) {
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
  ist: observatory,
  junctionx: windmill,
  'stt-glacierctf': fort
};

function chapter(b, rand, site) {
  const { id, color } = site;
  const cave = id === 'taruga';
  if (!cave) {
    b.drum('#d69347', 0, 0.391, -0.179, 1.965, 2.109, 0.185, 13);
    b.drum('#a4c93d', 0, 0.482, -0.179, 1.889, 1.978, 0.087, 13);
  }
  (landmarks[id] || clockSchool)(b, rand);
  if (!cave) palm(b, rand, -1.444, 0.507, 0.645, 1.53, -1);
  if (id !== 'junctionx') palm(b, rand, 1.418, 0.374, 0.806, cave ? 1.31 : 1.961, 1);
  if (!cave) {
    // Sun-bleached paving stones from the lawn to the steps.
    for (let j = 0; j < 4; j++) {
      const x = 0.168 * Math.sin(j * 1.34) + (id === 'repair-shop' ? 0.368 : id === 'ist' ? -0.57 : 0);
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

// Clusters of weathered ochre skerries instead of isolated grey spheres.
function reef(b, rand, o, shores) {
  for (let i = 0; i < 5; i++) {
    const a = i * 2.39,
      r = o.radius * (i === 0 ? 0.885 : 0.124 + rand() * 0.33),
      d = i ? o.radius * 0.837 : 0;
    const x = o.x + Math.sin(a) * d,
      z = o.z + Math.cos(a) * d;
    b.blob(stones[(i + 1) % 4], x, r * 0.188, z, r, r * (0.48 + rand() * 0.62), r * 0.885, a, true);
    shores.push({ x, z, r: r * 0.9, rock: true });
  }
}

// A warm rotating glint on the lantern. Its size falls with distance
// like the tower itself, and the village can occlude it.
function lantern(site) {
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { intensity: { value: 0 }, size: { value: 1 } },
    vertexShader: /*glsl*/ `
      uniform float size;
      varying vec2 vUV;
      void main(){
        vUV=uv*2.-1.;
        vec4 eye=modelViewMatrix*vec4(0.,0.,0.,1.);
        eye.xy+=position.xy*size;
        eye.z+=.39;
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader: /*glsl*/ `
      varying vec2 vUV;
      uniform float intensity;
      void main(){
        float glow=pow(max(0.,1.-length(vUV)),2.6);
        gl_FragColor=vec4(1.,.72,.24,glow*intensity);
      }
    `
  });
  const lamp = new Mesh(new PlaneGeometry(2.07, 2.07), material);
  lamp.position.set(site.x - 1.23, 5.106, site.z - 0.58);
  lamp.layers.set(1);
  return lamp;
}

export function createCoast(islands, reefs) {
  const group = new Group(),
    shores = [],
    rotors = [];
  const lamp = lantern(islands.find((i) => i.port));
  group.add(lamp);
  const material = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide });
  for (const [i, site] of islands.entries()) {
    const b = batch(),
      rand = random(5564 + i * 113);
    beach(b, rand, site, shores);
    if (site.port) portTown(b, rand);
    if (site.index !== undefined) chapter(b, rand, site);
    if (site.yard) shipyard(b, rand, site);
    if (site.id === 'junctionx') {
      const rotor = sails().finish(material, site.x, site.z + 0.682);
      rotor.position.y = 2.51;
      rotor.userData.spins = true; // copies of the world turn with it
      rotors.push(rotor);
      group.add(rotor);
    }
    group.add(b.finish(material, site.x, site.z));
  }
  const rocks = batch(),
    rand = random(78);
  for (const reefSite of reefs) reef(rocks, rand, reefSite, shores);
  group.add(rocks.finish(material, 0, 0));
  let glow = 1; // the lighthouse shines brighter at night
  return {
    group,
    shores,
    setNight(k) {
      // Brighter and wider after dark, so the lighthouse reads from afar.
      glow = 1 + 3.2 * k;
      lamp.material.uniforms.size.value = 1 + 0.9 * k;
    },
    update(time) {
      lamp.material.uniforms.intensity.value = glow * (0.33 + 0.73 * ((1 + Math.cos(time * 1.028)) * 0.5) ** 8);
      for (const r of rotors) r.rotation.z = 0.611 + time * 0.31;
    }
  };
}
