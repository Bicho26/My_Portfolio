import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  Euler,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Matrix4,
  Mesh,
  Quaternion,
  Vector3
} from 'three';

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

export function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

// Stamp flat-coloured primitives directly into a batch: one mesh, one draw
// call. `at` moves the origin, so each landmark is drawn in its own coordinates,
// and `light` marks what lights up at night (windows, lamps), from 0 to 1.
export function batch() {
  const positions = [],
    colors = [],
    lamps = [],
    indices = [];
  let ox = 0,
    oy = 0,
    oz = 0,
    lamp = 0,
    side = 1; // -1 draws mirrored, east for west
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
      positions.push(v.x * side + ox, v.y + oy, v.z + oz);
      lamps.push(lamp);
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
      positions.push(p[0] * side + ox, p[1] + oy, p[2] + oz);
      lamps.push(lamp);
      colors.push(c.r, c.g, c.b);
    }
    for (let i = 2; i < points.length; i++) indices.push(base, base + i - 1, base + i);
  }
  function at(x, y, z) {
    ox = x;
    oy = y;
    oz = z;
  }
  function mirror(on) {
    side = on ? -1 : 1;
  }
  function light(level) {
    lamp = level;
  }
  function finish(material, x = 0, z = 0) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    g.setAttribute('lamp', new Float32BufferAttribute(lamps, 1));
    g.setIndex(indices);
    const mesh = new Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.set(x, 0, z);
    for (const shape of [...shapes.values(), boxShape, ico, rock]) shape.dispose();
    return mesh;
  }
  return { box, blob, drum, beam, face, at, mirror, light, finish };
}
