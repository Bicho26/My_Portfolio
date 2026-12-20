import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Mesh,
  MeshLambertMaterial,
  Quaternion,
  TorusGeometry,
  Vector3
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const IVORY = '#fff6db';
const NAVY = '#10315b';
const BRASS = '#ffb341';
const TEAK = '#c67436';
const RED = '#ff4625';
const UP = new Vector3(0, 1, 0);

// Model space is metres on the water, bow facing +Z. Each station describes
// the lengthwise position, half beam and rise of the sheer towards the ends.
const STATIONS = [
  [-1.32, 0.37, 0.07],
  [-1.15, 0.455, 0.045],
  [-0.86, 0.525, 0.02],
  [-0.45, 0.57, 0],
  [0, 0.575, 0],
  [0.46, 0.53, 0.014],
  [0.91, 0.415, 0.05],
  [1.32, 0.24, 0.105],
  [1.73, 0.008, 0.18]
];

function createHull() {
  const parts = [];
  function add(geometry, tint) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute('uv');
    const color = new Color(tint);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    parts.push(g);
  }
  function box(color, x, y, z, width, height, length) {
    add(new BoxGeometry(width, height, length).translate(x, y, z), color);
  }
  function spar(color, a, b, radius, tip = radius) {
    const start = new Vector3(...a);
    const direction = new Vector3(...b).sub(start);
    const midpoint = start.addScaledVector(direction, 0.5);
    const rod = new CylinderGeometry(tip, radius, direction.length(), 7);
    rod.applyQuaternion(new Quaternion().setFromUnitVectors(UP, direction.normalize()));
    add(rod.translate(midpoint.x, midpoint.y, midpoint.z), color);
  }

  // Loft the hull from the keel through the painted boot stripe, brass
  // pinstripe and raised gunwale, then turn inboard onto the planked deck.
  const rail = STATIONS.concat(
    STATIONS.slice()
      .reverse()
      .map(([z, w, rise]) => [z, -w, rise])
  );
  const section = (width, y, length) => rail.map(([z, w, rise]) => [w * width, y + rise, z * length]);
  let lower = section(0.52, -0.41, 0.74);
  function plank(tint, upper) {
    const positions = [];
    for (let i = 0; i < lower.length; i++) {
      const j = (i + 1) % lower.length;
      positions.push(...lower[i], ...upper[i], ...lower[j], ...lower[j], ...upper[i], ...upper[j]);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(positions, 3));
    g.computeVertexNormals();
    add(g, tint);
    lower = upper;
  }
  plank('#902d28', section(0.82, -0.095, 0.9));
  plank(RED, section(0.89, 0.045, 0.935));
  plank(NAVY, section(0.98, 0.325, 0.989));
  plank(BRASS, section(0.99, 0.353, 0.993));
  plank(NAVY, section(1, 0.42, 1));
  plank(IVORY, section(1.015, 0.475, 1));
  plank(IVORY, section(0.88, 0.475, 0.94));
  plank('#8a4629', section(0.88, 0.414, 0.94));
  for (let i = 7; i >= 0; i--) {
    plank(i % 2 ? '#f0aa5d' : '#dc8f48', section(0.11 * i, 0.414, 0.94));
  }

  // Cockpit, low coachroof, portlights, and a skylight set in a brass rim.
  box('#733b28', 0, 0.443, -0.88, 0.64, 0.043, 0.6);
  box(IVORY, 0, 0.542, -0.08, 0.68, 0.255, 0.97);
  box(NAVY, 0, 0.6, -0.08, 0.686, 0.1, 0.978);
  box(IVORY, 0, 0.7, -0.08, 0.735, 0.07, 1.02);
  box(BRASS, 0, 0.746, -0.23, 0.4, 0.035, 0.34);
  box('#246686', 0, 0.769, -0.23, 0.345, 0.019, 0.29);
  for (const s of [-1, 1]) {
    box(IVORY, s * 0.328, 0.5, -0.864, 0.145, 0.114, 0.52);
    box(TEAK, s * 0.328, 0.57, -0.864, 0.155, 0.031, 0.54);
    for (const z of [-0.28, 0.06]) box(IVORY, s * 0.342, 0.6, z, 0.015, 0.12, 0.054);
    for (const [z, rim] of [
      [-0.41, 0.557],
      [-0.13, 0.56],
      [0.15, 0.547]
    ]) {
      spar(BRASS, [s * 0.51, 0.224, z], [s * rim, 0.224, z], 0.063);
      spar('#132842', [s * rim, 0.224, z], [s * (rim + 0.003), 0.224, z], 0.043);
    }
    let previous;
    for (const i of [0, 1, 2, 4, 5, 6, 7, 8]) {
      const [z, w, rise] = STATIONS[i];
      const x = w * s * 0.98;
      const top = [x, 0.674 + rise, z * 0.983];
      spar(IVORY, [x, 0.46 + rise, top[2]], top, 0.012);
      if (previous) spar(IVORY, previous, top, 0.011);
      previous = top;
    }
    spar('#584e45', [s * 0.54, 0.48, -0.03], [0, 2.67, 0.16], 0.009);
  }
  spar(IVORY, [-0.36, 0.74, -1.3], [0.36, 0.74, -1.3], 0.018);
  spar(TEAK, [0, 0.48, -1.215], [0, 0.57, -0.8], 0.042, 0.026);
  for (let i = 0; i < 8; i++) {
    const ring = new TorusGeometry(0.141, 0.043, 6, 4, Math.PI / 4);
    add(ring.rotateZ((i * Math.PI) / 4).translate(0, 0.63, -1.345), i % 2 ? RED : IVORY);
  }
  // Spar ends coincide with the fixed corners of the two cloth panels.
  spar('#77402c', [0, 0.735, 0.16], [0, 3.34, 0.16], 0.046, 0.025);
  spar(BRASS, [0, 3.29, 0.16], [0, 3.38, 0.16], 0.045);
  spar(TEAK, [0, 0.965, 0.16], [-0.74, 1.02, -1.33], 0.036, 0.03);
  spar('#544c44', [0, 0.637, 1.67], [0, 3.08, 0.16], 0.009);
  spar('#544c44', [-0.71, 1.02, -1.275], [0, 0.49, -1.13], 0.012);
  spar('#544c44', [0.56, 0.884, 0.31], [0.522, 0.48, -0.39], 0.01);
  return mergeGeometries(parts);
}

function createCanvas() {
  const vertices = [];
  const colors = [];
  const weights = [];
  const indices = [];

  // Share vertices along each strip, but split seams to keep dye boundaries
  // crisp. The fourth coordinate is the free travel of the fabric in the wind.
  function panel(tint, point) {
    const color = new Color(tint).multiplyScalar(1.36);
    const start = weights.length;
    for (let i = 0; i <= 8; i++) {
      for (let j = 0; j < 2; j++) {
        const [x, y, z, flex] = point(i / 8, j);
        vertices.push(x, y, z);
        weights.push(flex);
        colors.push(color.r, color.g, color.b);
      }
      if (i === 8) break;
      const a = start + i * 2;
      indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  function sail(stripes, surface) {
    let bottom = 0;
    for (const [top, tint] of stripes) {
      panel(tint, (u, edge) => surface(u, edge ? top : bottom));
      bottom = top;
    }
  }
  const cream = '#fff8e4';
  sail(
    [
      [0.035, NAVY],
      [0.16, cream],
      [0.32, RED],
      [0.36, cream],
      [0.43, '#ff962c'],
      [0.59, cream],
      [0.73, cream],
      [0.9, cream],
      [1, RED]
    ],
    (u, v) => {
      const draft = Math.sin(Math.PI * u) * (1 - v) * (0.075 + 0.4 * Math.sin(Math.PI * v));
      const chord = 1.36 * (1 - v) + 0.17 * Math.sin(Math.PI * v) + 0.04;
      return [-0.51 * u * chord - draft, 1.015 + 2.079 * v + 0.06 * u * (1 - v), 0.102 - u * chord, draft];
    }
  );
  sail(
    [
      [0.045, RED],
      [0.16, cream],
      [0.27, cream],
      [0.4, cream],
      [0.55, cream],
      [0.7, cream],
      [0.85, cream],
      [1, cream]
    ],
    (u, v) => {
      const draft = (1 - v) * (0.31 + 0.27 * Math.sin(Math.PI * v)) * Math.sin(Math.PI * u);
      return [
        0.56 * u * (1 - v) - draft,
        0.675 + 2.255 * v + 0.21 * u * (1 - v),
        1.63 - 1.39 * v - (1.32 * (1 - v) + 0.018) * u,
        draft
      ];
    }
  );
  const flagStart = weights.length;
  panel(RED, (u, edge) => [0, 3.22 + (edge - 0.5) * 0.24 * (1 - u), 0.16 - 0.65 * u, u]);

  const g = new BufferGeometry();
  const position = new Float32BufferAttribute(vertices, 3).setUsage(DynamicDrawUsage);
  g.setAttribute('position', position);
  g.setAttribute('color', new Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const cloth = new Mesh(g, new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide }));
  cloth.castShadow = true;
  cloth.userData.update = (time, speed, turn) => {
    const wind = 0.074 * Math.sin(2.5 * time) - 0.01 * Math.abs(speed) + turn * 0.06;
    for (let i = 0; i < flagStart; i++) position.setX(i, vertices[i * 3] + weights[i] * wind);
    for (let i = flagStart; i < weights.length; i++) {
      const u = weights[i];
      const phase = time * 8 - u * 7;
      position.setX(i, u * 0.106 * Math.sin(phase));
      position.setY(i, vertices[i * 3 + 1] + u * 0.046 * Math.cos(phase));
    }
    position.needsUpdate = true;
  };
  return cloth;
}

export function createBoat() {
  const hull = new Mesh(
    createHull(),
    new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide })
  );
  hull.castShadow = hull.receiveShadow = true;
  const cloth = createCanvas();
  hull.add(cloth);
  hull.userData.update = cloth.userData.update;
  return hull;
}
