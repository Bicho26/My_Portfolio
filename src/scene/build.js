import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  Euler,
  Float32BufferAttribute,
  Int8BufferAttribute,
  IcosahedronGeometry,
  Matrix4,
  Mesh,
  Quaternion,
  Uint16BufferAttribute,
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
// `light` marks what lights up at night (windows, lamps), from 0 to 1, and
// `sway` what moves in the breeze.
//
// Each corner also has a `soft` direction. Where it is set (leaves, round
// towers, hillsides) the light rolls over the facets; where it is zero the
// facets stay crisp. See the material in coast.js.
export function batch() {
  const positions = [],
    colors = [],
    soft = [],
    indices = [];
  let ox = 0,
    oy = 0,
    oz = 0,
    lamp = 0,
    breeze = 0,
    side = 1; // -1 draws mirrored, east for west
  const shapes = new Map(),
    matrix = new Matrix4(),
    q = new Quaternion();
  const euler = new Euler(),
    v = new Vector3(),
    n = new Vector3(),
    scale = new Vector3(),
    c = new Color();
  const boxShape = new BoxGeometry(),
    ico = new IcosahedronGeometry(),
    crown = new IcosahedronGeometry(1, 1),
    rock = new DodecahedronGeometry();

  function stamp(shape, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const base = positions.length / 3;
    c.set(color);
    q.setFromEuler(euler.set(rx, ry, rz, 'YXZ'));
    matrix.compose(v.set(x, y, z), q, scale.set(w, h, d));
    const p = shape.attributes.position;
    const leafy = shape === ico || shape === crown,
      round = shape.parameters.radialSegments >= 9 && shape.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(matrix);
      positions.push(v.x * side + ox, v.y + oy, v.z + oz);
      if (leafy || round) {
        // Stretching a shape tilts its normals the other way.
        n.fromBufferAttribute(leafy ? p : round, i);
        n.set(n.x / w, n.y / h, n.z / d).normalize().applyQuaternion(q);
        bend(n.x * side, n.y, n.z, breeze && breeze * Math.max(0, v.y));
      } else bend(0, 0, 0, 0);
      // Gentle baked bounce shading carries into the smallest silhouettes.
      const shade = Math.min(1, Math.max(0, 0.51 - (v.y - y) / Math.max(0.05, h)));
      const occlusion =
        shade * (shape === boxShape && h > w * 0.32 ? 0.27 : leafy || shape === rock ? 0.39 : 0.115);
      colors.push(c.r * (1 - occlusion), c.g * (1 - occlusion * 0.82), c.b * (1 - occlusion * 0.53), lamp);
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
  // The crown of a tree: rounder than a blob, when it is big enough to notice.
  function leaf(color, x, y, z, w, h, d, angle = 0) {
    stamp(w > 0.4 ? crown : ico, color, x, y, z, w, h, d, 0.07, angle, 0.12);
  }
  function drum(color, x, y, z, top, bottom, h, sides = 10, rx = 0, ry = 0, rz = 0, open = false) {
    const taper = top / bottom;
    const key = `${sides}/${taper}/${open}`;
    if (!shapes.has(key)) shapes.set(key, new CylinderGeometry(taper, 1, 1, sides, 1, open));
    stamp(shapes.get(key), color, x, y, z, bottom, h, bottom, rx, ry, rz);
  }
  // A thin rod. Nobody sees its ends, so they are left open: half the triangles.
  function beam(color, a, b, r) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2];
    const l = Math.hypot(dx, dy, dz);
    drum(color, a[0] + dx / 2, a[1] + dy / 2, a[2] + dz / 2, r, r, l, 6, Math.acos(dy / l), Math.atan2(dx, dz), 0, r < 0.07);
  }
  function face(color, ...points) {
    c.set(color);
    const base = positions.length / 3;
    for (const p of points) {
      positions.push(p[0] * side + ox, p[1] + oy, p[2] + oz);
      bend(0, 0, 0, breeze && breeze * Math.max(0, p[1]));
      colors.push(c.r, c.g, c.b, lamp);
    }
    for (let i = 2; i < points.length; i++) indices.push(base, base + i - 1, base + i);
  }
  // One triangle with its own colour ([r, g, b]) and soft direction per corner.
  function patch(points, tints, normals) {
    const base = positions.length / 3;
    for (let i = 0; i < 3; i++) {
      positions.push(points[i][0] + ox, points[i][1] + oy, points[i][2] + oz);
      bend(...(normals ? normals[i] : [0, 0, 0]), breeze && breeze * Math.max(0, points[i][1]));
      colors.push(...tints[i], lamp);
      indices.push(base + i);
    }
  }
  const byte = (value) => Math.round(127 * Math.max(-1, Math.min(1, value)));
  function bend(x, y, z, amount) {
    soft.push(byte(x), byte(y), byte(z), byte(amount * 8)); // `sway` counts eighths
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
  function sway(amount) {
    breeze = amount;
  }
  function finish(material, x = 0, z = 0) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(positions, 3));
    // Small numbers for the GPU to read: 24 bytes a corner. The lamp travels
    // as the colour's fourth channel.
    const tints = new Uint16Array(colors.length);
    for (let i = 0; i < tints.length; i++) tints[i] = 65535 * Math.min(1, colors[i]) + 0.5;
    g.setAttribute('color', new Uint16BufferAttribute(tints, 4, true));
    g.setAttribute('soft', new Int8BufferAttribute(soft, 4, true));
    g.setIndex(indices);
    const mesh = new Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.set(x, 0, z);
    for (const shape of [...shapes.values(), boxShape, ico, crown, rock]) shape.dispose();
    return mesh;
  }
  return { box, blob, leaf, drum, beam, face, patch, at, mirror, light, sway, finish };
}
