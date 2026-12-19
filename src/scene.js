import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DataTexture,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DodecahedronGeometry,
  DoubleSide,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Fog,
  HemisphereLight,
  IcosahedronGeometry,
  LinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  RingGeometry,
  Scene,
  ShaderMaterial,
  Shape,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { categoryOf } from './data/milestones.js';

// A small top-down 3D world: a sea, a curved route, one island per milestone
// and a boat that sails between them.
//
// Built for speed:
// - no textures, no downloaded models, no shadows, no post-processing;
// - all islands, rocks, trees and route buoys are merged into ONE mesh,
//   and the boat into another, so the whole world is ~4 draw calls;
// - the sea is one plane animated in a small shader;
// - pixel ratio is capped and the loop stops when nothing is visible.

const SKY = new Color('#a8dcef');
const MAX_PIXEL_RATIO = 1.5;
const MIN_PIXEL_RATIO = 0.75;
const MAX_ISLANDS = 16;
const SHORE_RANGE = 6; // world units of shallow water stored in the shore map


// Gentle waves: the same formula runs in the sea shader (GPU) and in
// `waveHeight` (CPU), so the boat floats on the visible surface.
const WAVES = [
  // [dirX, dirZ, frequency, speed, amplitude]
  [1.0, 0.4, 0.45, 1.0, 0.09],
  [-0.5, 1.0, 0.7, 1.4, 0.05],
  [0.6, -0.9, 1.3, 2.0, 0.025]
];

function waveHeight(x, z, t) {
  let h = 0;
  for (const [dx, dz, f, s, a] of WAVES) h += a * Math.sin((dx * x + dz * z) * f + t * s);
  return h;
}

const waveGLSL = WAVES.map(
  ([dx, dz, f, s, a]) =>
    `h += ${a.toFixed(3)} * sin((${dx.toFixed(2)} * p.x + ${dz.toFixed(2)} * p.y) * ${f.toFixed(3)} + uTime * ${s.toFixed(2)});`
).join('\n        ');

// ---------------------------------------------------------------------------
// Geometry helpers: every static part gets a vertex colour so that many parts
// can share one material and be merged into a single draw call.

const tmpMatrix = new Matrix4();
const tmpQuat = new Quaternion();
const tmpEuler = new Euler();

function part(geometry, color, { position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1] } = {}) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  geometry.dispose();
  if (g.attributes.uv) g.deleteAttribute('uv');
  tmpQuat.setFromEuler(tmpEuler.set(...rotation));
  tmpMatrix.compose(new Vector3(...position), tmpQuat, new Vector3(...scale));
  g.applyMatrix4(tmpMatrix);
  const c = new Color(color);
  const count = g.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return g;
}

function triangles(points, color) {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
  g.computeVertexNormals();
  return part(g, color);
}

// Small seeded random generator, so the world looks the same on every visit.
function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

// ---------------------------------------------------------------------------
// Boat: a low-poly sailing boat, bow pointing to +z. One mesh, one material.

function hullShape(scale = 1) {
  // Seen from above; after extrusion, shape y becomes -z, so the bow is at y < 0.
  const s = new Shape();
  s.moveTo(-0.5 * scale, 1.05 * scale);
  s.lineTo(0.5 * scale, 1.05 * scale);
  s.quadraticCurveTo(0.62 * scale, -0.2 * scale, 0, -1.45 * scale);
  s.quadraticCurveTo(-0.62 * scale, -0.2 * scale, -0.5 * scale, 1.05 * scale);
  return s;
}

function extrudeUp(shape, depth, bevel = 0) {
  const g = new ExtrudeGeometry(shape, {
    depth,
    curveSegments: 6,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1
  });
  g.rotateX(-Math.PI / 2);
  return g;
}

function createBoat() {
  const parts = [
    // Hull, a red waterline stripe and a wooden deck.
    part(extrudeUp(hullShape(0.92), 0.12), '#c8414e', { position: [0, -0.12, 0] }),
    part(extrudeUp(hullShape(), 0.36, 0.06), '#f5f1e8'),
    part(extrudeUp(hullShape(0.86), 0.04), '#c99a6b', { position: [0, 0.42, 0] }),
    // Cabin with a blue roof and windows.
    part(new BoxGeometry(0.62, 0.3, 0.75), '#f5f1e8', { position: [0, 0.6, -0.3] }),
    part(new BoxGeometry(0.7, 0.06, 0.85), '#2f5d8a', { position: [0, 0.78, -0.3] }),
    part(new BoxGeometry(0.64, 0.1, 0.16), '#264653', { position: [0, 0.62, -0.12] }),
    part(new BoxGeometry(0.64, 0.1, 0.16), '#264653', { position: [0, 0.62, -0.48] }),
    // Mast, boom and a small flag.
    part(new CylinderGeometry(0.035, 0.045, 2.3, 6), '#7a5230', { position: [0, 1.55, 0.3] }),
    part(new CylinderGeometry(0.03, 0.03, 1.25, 5), '#7a5230', {
      position: [0, 0.88, -0.3],
      rotation: [Math.PI / 2, 0, 0]
    }),
    part(new BoxGeometry(0.02, 0.16, 0.3), '#e76f51', { position: [0, 2.62, 0.16] }),
    // Mainsail and jib, slightly curved (a fourth point bulges sideways).
    triangles(
      [
        [0, 0.9, 0.28], [0, 2.6, 0.28], [0.18, 1.4, -0.15],
        [0, 2.6, 0.28], [0, 0.9, -0.9], [0.18, 1.4, -0.15],
        [0, 0.9, -0.9], [0, 0.9, 0.28], [0.18, 1.4, -0.15]
      ],
      '#fbf8f1'
    ),
    triangles(
      [
        [0, 2.4, 0.34], [0, 0.62, 1.3], [0.12, 1.15, 0.65],
        [0, 0.62, 1.3], [0, 0.7, 0.4], [0.12, 1.15, 0.65],
        [0, 0.7, 0.4], [0, 2.4, 0.34], [0.12, 1.15, 0.65]
      ],
      '#efe9dc'
    )
  ];
  const material = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide });
  return new Mesh(mergeGeometries(parts), material);
}

// ---------------------------------------------------------------------------
// Islands, rocks and route buoys: all merged into one mesh.

function addIsland(parts, rand, x, z, radius, { flagColor = null } = {}) {
  const sides = 9;
  parts.push(
    part(new CylinderGeometry(radius, radius * 1.25, 0.8, sides), '#f1d79b', {
      position: [x, -0.2, z],
      rotation: [0, rand() * Math.PI, 0]
    }),
    part(new CylinderGeometry(radius * 0.72, radius * 0.85, 0.35, sides), '#7cb860', {
      position: [x, 0.35, z],
      rotation: [0, rand() * Math.PI, 0]
    })
  );

  // A hill or two.
  const hills = 1 + Math.floor(rand() * 2);
  for (let i = 0; i < hills; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * radius * 0.3;
    const size = radius * (0.35 + rand() * 0.2);
    parts.push(
      part(new IcosahedronGeometry(size, 0), i ? '#5e9e4a' : '#6aaa52', {
        position: [x + Math.cos(a) * d, 0.45, z + Math.sin(a) * d],
        scale: [1, 0.7 + rand() * 0.4, 1]
      })
    );
  }

  // Palm-like trees around the edge.
  const trees = 2 + Math.floor(rand() * 3);
  for (let i = 0; i < trees; i++) {
    const a = rand() * Math.PI * 2;
    const d = radius * (0.5 + rand() * 0.2);
    const tx = x + Math.cos(a) * d;
    const tz = z + Math.sin(a) * d;
    const h = 0.9 + rand() * 0.5;
    parts.push(
      part(new CylinderGeometry(0.06, 0.09, h, 5), '#8a6440', { position: [tx, 0.5 + h / 2, tz] }),
      part(new ConeGeometry(0.55, 0.45, 6), '#3f8f4f', {
        position: [tx, 0.55 + h, tz],
        rotation: [0, rand() * Math.PI, 0]
      })
    );
  }

  // Milestone islands get a flag pole in the milestone's category colour.
  if (flagColor) {
    parts.push(
      part(new CylinderGeometry(0.4, 0.5, 0.25, 8), '#d9c08a', { position: [x, 0.6, z] }),
      part(new CylinderGeometry(0.05, 0.05, 2.2, 5), '#f5f1e8', { position: [x, 1.6, z] }),
      part(new BoxGeometry(0.06, 0.6, 1.0), flagColor, { position: [x, 2.4, z + 0.52] })
    );
  }
}

// The departure harbour ("Porto de partida"): a stone quay with a
// lighthouse, two houses, crates and a wooden pier pointing along the route.
// Same low-poly, vertex-coloured style as the islands, a little bigger.
function addPort(parts, x, z, radius) {
  const sides = 10;
  parts.push(
    // Base and paved quay.
    part(new CylinderGeometry(radius, radius * 1.22, 0.8, sides), '#e9d3a0', { position: [x, -0.2, z] }),
    part(new CylinderGeometry(radius * 0.88, radius * 0.92, 0.38, sides), '#c7b9a3', { position: [x, 0.35, z] }),
    // A patch of grass behind the houses.
    part(new CylinderGeometry(radius * 0.45, radius * 0.5, 0.2, 8), '#7cb860', {
      position: [x - radius * 0.35, 0.58, z - radius * 0.3]
    }),

    // Lighthouse: white tower with red bands, dark lamp room, red roof.
    part(new CylinderGeometry(0.34, 0.46, 2.6, 8), '#f7f4ec', { position: [x - radius * 0.45, 1.85, z - radius * 0.3] }),
    part(new CylinderGeometry(0.4, 0.43, 0.32, 8), '#d64545', { position: [x - radius * 0.45, 1.25, z - radius * 0.3] }),
    part(new CylinderGeometry(0.36, 0.38, 0.32, 8), '#d64545', { position: [x - radius * 0.45, 2.25, z - radius * 0.3] }),
    part(new CylinderGeometry(0.3, 0.3, 0.38, 8), '#2b3a4a', { position: [x - radius * 0.45, 3.34, z - radius * 0.3] }),
    part(new CylinderGeometry(0.42, 0.42, 0.06, 8), '#f7f4ec', { position: [x - radius * 0.45, 3.14, z - radius * 0.3] }),
    part(new ConeGeometry(0.42, 0.5, 8), '#d64545', { position: [x - radius * 0.45, 3.78, z - radius * 0.3] }),

    // Two small houses with terracotta roofs.
    part(new BoxGeometry(1.0, 0.75, 0.9), '#f4ead5', { position: [x + radius * 0.05, 0.92, z - radius * 0.5] }),
    part(new ConeGeometry(0.78, 0.5, 4), '#c8553d', {
      position: [x + radius * 0.05, 1.54, z - radius * 0.5],
      rotation: [0, Math.PI / 4, 0],
      scale: [1, 1, 0.9]
    }),
    part(new BoxGeometry(0.85, 0.65, 0.8), '#f2d7a6', { position: [x + radius * 0.45, 0.87, z - radius * 0.1] }),
    part(new ConeGeometry(0.68, 0.45, 4), '#b8472f', {
      position: [x + radius * 0.45, 1.42, z - radius * 0.1],
      rotation: [0, Math.PI / 4, 0]
    }),

    // Crates and bollards by the water.
    part(new BoxGeometry(0.4, 0.4, 0.4), '#a0703c', { position: [x + radius * 0.55, 0.74, z + radius * 0.45] }),
    part(new BoxGeometry(0.32, 0.32, 0.32), '#8a5f33', {
      position: [x + radius * 0.4, 0.7, z + radius * 0.58],
      rotation: [0, 0.5, 0]
    }),
    part(new CylinderGeometry(0.08, 0.1, 0.25, 6), '#2b3a4a', { position: [x + radius * 0.82, 0.66, z + 0.55] }),
    part(new CylinderGeometry(0.08, 0.1, 0.25, 6), '#2b3a4a', { position: [x + radius * 0.82, 0.66, z - 0.55] }),

    // Wooden pier towards the route (+x), on posts.
    part(new BoxGeometry(3.4, 0.16, 1.1), '#a0703c', { position: [x + radius + 1.4, 0.42, z] })
  );
  for (const px of [0.4, 1.6, 2.8]) {
    for (const pz of [-0.5, 0.5]) {
      parts.push(
        part(new CylinderGeometry(0.07, 0.07, 0.9, 5), '#6e4a2a', { position: [x + radius + px, 0.05, z + pz] })
      );
    }
  }
}

function addRock(parts, rand, x, z) {
  const size = 0.3 + rand() * 0.5;
  parts.push(
    part(new DodecahedronGeometry(size, 0), rand() > 0.5 ? '#8d99a6' : '#7a8794', {
      position: [x, size * 0.25, z],
      rotation: [rand() * 3, rand() * 3, rand() * 3],
      scale: [1, 0.7, 1]
    })
  );
  return size;
}

// ---------------------------------------------------------------------------
// Sea: a plane that follows the camera, with waves in the vertex shader and
// lighter water and a foam line around each island in the fragment shader.

// Distance from each point of the world to the nearest shore, computed once
// into a small texture. The sea shader reads it with one lookup per pixel
// instead of looping over every island.
function createShoreMap(islands, bounds) {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const spanX = bounds.maxX - bounds.minX;
  const spanZ = bounds.maxZ - bounds.minZ;
  for (let j = 0; j < size; j++) {
    const z = bounds.minZ + ((j + 0.5) / size) * spanZ;
    for (let i = 0; i < size; i++) {
      const x = bounds.minX + ((i + 0.5) / size) * spanX;
      let shore = SHORE_RANGE;
      for (const island of islands) {
        shore = Math.min(shore, Math.hypot(x - island.x, z - island.z) - island.radius * 1.2);
      }
      const v = Math.round(Math.max(0, Math.min(1, shore / SHORE_RANGE)) * 255);
      data.fill(v, (j * size + i) * 4, (j * size + i) * 4 + 4);
    }
  }
  const texture = new DataTexture(data, size, size);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function createSea(islands, bounds) {
  const size = 140;
  const segments = 70; // 2 world units per segment
  const geometry = new PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI / 2);

  const material = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new Color('#2a86c0') },
      uMid: { value: new Color('#4aaedb') },
      uShallow: { value: new Color('#7fd6e0') },
      uFoam: { value: new Color('#f2fbfd') },
      uSky: { value: SKY },
      uFogNear: { value: 30 },
      uFogFar: { value: 75 },
      uShoreMap: { value: createShoreMap(islands, bounds) },
      uShoreBounds: { value: new Vector4(bounds.minX, bounds.minZ, bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ) }
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying float vHeight;
      varying float vDepth;
      varying vec2 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vec2 p = world.xz;
        float h = 0.0;
        ${waveGLSL}
        world.y += h;
        vHeight = h;
        vWorld = p;
        vec4 mv = viewMatrix * world;
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uMid;
      uniform vec3 uShallow;
      uniform vec3 uFoam;
      uniform vec3 uSky;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform sampler2D uShoreMap;
      uniform vec4 uShoreBounds;
      varying float vHeight;
      varying float vDepth;
      varying vec2 vWorld;
      void main() {
        vec3 color = mix(uDeep, uMid, smoothstep(-0.12, 0.14, vHeight));

        // Distance to the nearest island shore (precomputed texture).
        vec2 shoreUv = (vWorld - uShoreBounds.xy) / uShoreBounds.zw;
        float shore = texture2D(uShoreMap, shoreUv).r * ${SHORE_RANGE.toFixed(1)};
        color = mix(uShallow, color, smoothstep(0.0, 3.5, shore));
        // A thin animated foam line hugging the shore.
        float foam = 1.0 - smoothstep(0.0, 0.35, abs(shore - 0.25 - 0.12 * sin(uTime * 1.5)));
        color = mix(color, uFoam, foam * 0.55);
        // Soft highlights on wave crests.
        color = mix(color, uFoam, smoothstep(0.1, 0.15, vHeight) * 0.12);

        float fog = smoothstep(uFogNear, uFogFar, vDepth);
        gl_FragColor = vec4(mix(color, uSky, fog), 1.0);
      }
    `
  });

  const sea = new Mesh(geometry, material);
  sea.userData.step = size / segments;
  return sea;
}

// ---------------------------------------------------------------------------
// Route: a winding curve; milestones sit on it at their `progress` value.

function createRoute(count) {
  const length = Math.max(1, count - 1) * 16;
  const steps = Math.max(4, (count - 1) * 2 + 1);
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    points.push(new Vector3(t * length, 0, Math.sin(t * Math.PI * (count - 0.5)) * 5));
  }
  return new CatmullRomCurve3(points, false, 'catmullrom', 0.5);
}

/**
 * Mounts the 3D world inside `container`.
 *
 * Options:
 * - `milestones`: the timeline data (uses `progress` and `category`).
 * - `onDock(index)`: called when the boat arrives at a milestone's island
 *   (its index) or sails away from it (-1).
 * - `labels`: optional HTML elements, one per milestone, kept floating
 *   above each island.
 * - `focusArea()`: returns the part of the screen not covered by the
 *   interface, `{ left, top, right, bottom }` in pixels; the boat is kept
 *   in the middle of it.
 * - `reducedMotion`: no wave animation, and the loop only runs while the
 *   boat is moving.
 *
 * - `startAltitude`: camera height multiplier to start from (used by the
 *   3D/2D transition; `fly(1)` then brings the camera down).
 * - `onAutopilot(state)`: called when the autopilot changes, with
 *   `{ active, paused, holding, holdMs }`.
 *
 * Controls: WASD or the arrow keys; on touch screens (or with the mouse),
 * press and hold to sail towards that point.
 */
export function createScene(
  container,
  { milestones, onDock, onAutopilot, labels = [], focusArea, reducedMotion = false, startAltitude = 1 }
) {
  const renderer = new WebGLRenderer({
    // Antialiasing only on standard screens; on sharp screens it costs more
    // than it shows.
    antialias: window.devicePixelRatio < 1.5,
    powerPreference: 'high-performance'
  });
  let pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(SKY);
  container.append(renderer.domElement);

  const scene = new Scene();
  scene.fog = new Fog(SKY, 30, 75);

  // A high camera looking down at the boat (top-down, slightly angled).
  const camera = new PerspectiveCamera(35, 1, 1, 120);
  const cameraOffset = new Vector3(0, 22, 15);

  scene.add(new HemisphereLight('#e8f6ff', '#3b7da6', 1.5));
  const sun = new DirectionalLight('#fff1d6', 2.0);
  sun.position.set(-6, 12, 8);
  scene.add(sun);

  // --- World layout -------------------------------------------------------
  const route = createRoute(milestones.length);
  const rand = random(7);
  const worldParts = [];
  const islands = []; // { x, z, radius, index? }
  const obstacles = []; // rocks: { x, z, radius }

  const stops = milestones.map((milestone, index) => {
    const u = Math.max(0, Math.min(1, milestone.progress ?? index / Math.max(1, milestones.length - 1)));
    const point = route.getPointAt(u);
    const tangent = route.getTangentAt(u);
    const side = index % 2 ? 1 : -1;
    const x = point.x - tangent.z * side * 5;
    const z = point.z + tangent.x * side * 5;
    const radius = 2.4;
    addIsland(worldParts, rand, x, z, radius, { flagColor: categoryOf(milestone).color });
    islands.push({ x, z, radius, index });
    return { x, z, radius };
  });

  // The departure harbour, before the first chapter. Docking here opens the
  // "Sobre mim" card. It is the last entry of `stops`.
  const PORT_RADIUS = 3.3;
  const routeStart = route.getPointAt(0);
  const port = { x: routeStart.x - 12, z: routeStart.z + 1, radius: PORT_RADIUS, port: true };
  addPort(worldParts, port.x, port.z, port.radius);
  islands.push({ x: port.x, z: port.z, radius: port.radius });
  // The pier blocks the boat too.
  for (const px of [0.6, 1.8, 3.0]) obstacles.push({ x: port.x + port.radius + px, z: port.z, radius: 0.45, rock: true });
  stops.push(port);

  // Decorative islands and rocks along the way, kept clear of the route.
  const length = route.getLength();
  const routeSamples = route.getSpacedPoints(60);
  const isClear = (x, z, gap) =>
    islands.every((i) => Math.hypot(i.x - x, i.z - z) > i.radius + gap) &&
    routeSamples.every((p) => Math.hypot(p.x - x, p.z - z) > gap + 1.5) &&
    Math.hypot(port.x + port.radius + 2 - x, port.z + 0.8 - z) > gap + 3.5; // keep the pier and mooring clear

  for (let tries = 0; tries < 80 && islands.length < MAX_ISLANDS; tries++) {
    const x = -14 + rand() * (length + 28);
    const z = (rand() - 0.5) * 50;
    const radius = 1.2 + rand() * 1.6;
    if (isClear(x, z, radius + 3)) {
      addIsland(worldParts, rand, x, z, radius);
      islands.push({ x, z, radius });
    }
  }
  for (let tries = 0; tries < 90; tries++) {
    const x = -14 + rand() * (length + 28);
    const z = (rand() - 0.5) * 46;
    if (isClear(x, z, 1)) obstacles.push({ x, z, radius: addRock(worldParts, rand, x, z) * 0.9, rock: true });
  }

  // A suggested route, marked by small white buoys (the boat sails freely).
  for (const p of route.getSpacedPoints(Math.round(length / 2.2))) {
    worldParts.push(part(new CylinderGeometry(0.14, 0.16, 0.14, 6), '#fdfbf6', { position: [p.x, 0.08, p.z] }));
  }

  const world = new Mesh(mergeGeometries(worldParts), new MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  worldParts.forEach((g) => g.dispose());
  scene.add(world);

  const bounds = { minX: -30, maxX: length + 30, minZ: -40, maxZ: 40 };
  const sea = createSea(islands, bounds);
  scene.add(sea);

  const boat = createBoat();
  scene.add(boat);

  // A pulsing ring around the active milestone's island.
  const beacon = new Mesh(
    new RingGeometry(1, 1.12, 40).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false })
  );
  beacon.position.y = 0.25;
  scene.add(beacon);

  // --- Boat physics (arcade, not realistic) --------------------------------
  const MAX_SPEED = 9;
  const MAX_REVERSE = 3;
  const ACCELERATION = 7;
  const DRAG = 1.2; // how fast the boat slows down on its own
  const TURN_RATE = 1.9; // radians per second at speed
  const BOAT_RADIUS = 0.9;
  const ARRIVAL_DISTANCE = 4.2; // how close to an island to open its milestone

  // The boat starts moored alongside the harbour's pier, facing the route.
  const boatPos = new Vector3(port.x + port.radius + 2.2, 0, port.z + 1.7);
  let heading = Math.PI / 2;
  let speed = 0;
  let turnVelocity = 0;
  let dockedIndex = -1;
  const labelPoint = new Vector3();

  const keys = new Set();
  const pointerTarget = new Vector3();
  let pointerSteering = false;

  const lookTarget = boatPos.clone();
  const cameraPosition = new Vector3();
  let altitude = startAltitude;
  let altitudeTween = null; // { from, to, start, duration, resolve }
  const lead = new Vector3();
  const viewOffset = new Vector2();
  const viewOffsetTarget = new Vector2();
  let width = 1;
  let height = 1;
  let running = false;
  let compiled = false; // the loop waits for the shaders (see "Start")
  let visible = true;
  let lastTime = performance.now();

  function updateFocus() {
    const area = focusArea?.();
    if (!area) return viewOffsetTarget.set(0, 0);
    viewOffsetTarget.set(width / 2 - (area.left + area.right) / 2, height / 2 - (area.top + area.bottom) / 2);
  }

  function resize() {
    width = container.clientWidth;
    height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Portrait screens see less sideways, so the camera rises a little.
    const zoom = camera.aspect < 1 ? 1.5 : 1;
    cameraOffset.set(0, 22 * zoom, 15 * zoom);
    camera.updateProjectionMatrix();
    updateFocus();
    viewOffset.copy(viewOffsetTarget);
    if (!running) render(performance.now());
  }

  function input() {
    if (pilot.active) return pilotInput();
    let throttle = 0;
    let steer = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) throttle += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) throttle -= 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) steer += 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) steer -= 1;

    if (pointerSteering) {
      const dx = pointerTarget.x - boatPos.x;
      const dz = pointerTarget.z - boatPos.z;
      const distance = Math.hypot(dx, dz);
      const angle = Math.atan2(Math.sin(Math.atan2(dx, dz) - heading), Math.cos(Math.atan2(dx, dz) - heading));
      steer = Math.max(-1, Math.min(1, angle * 2));
      // Slow down when the target is behind or very close.
      throttle = distance < 1.5 ? 0 : Math.max(0.25, Math.cos(angle));
    }
    return { throttle, steer };
  }

  function collide() {
    for (const o of islands.concat(obstacles)) {
      const minDistance = (o.rock ? o.radius : o.radius * 1.15) + BOAT_RADIUS;
      const dx = boatPos.x - o.x;
      const dz = boatPos.z - o.z;
      const distance = Math.hypot(dx, dz);
      if (distance < minDistance && distance > 1e-4) {
        boatPos.x = o.x + (dx / distance) * minDistance;
        boatPos.z = o.z + (dz / distance) * minDistance;
        speed *= 0.5; // a gentle bump, not a crash
      }
    }
    // Soft edges: past the edge of the world, the boat is pushed back.
    const margin = 8;
    boatPos.x = Math.max(bounds.minX + margin, Math.min(bounds.maxX - margin, boatPos.x));
    boatPos.z = Math.max(bounds.minZ + margin, Math.min(bounds.maxZ - margin, boatPos.z));
  }

  function checkArrival() {
    let closest = -1;
    let best = Infinity;
    stops.forEach((s, i) => {
      const d = Math.hypot(s.x - boatPos.x, s.z - boatPos.z) - s.radius;
      if (d < best) {
        best = d;
        closest = i;
      }
    });
    // Hysteresis: arrive within ARRIVAL_DISTANCE, leave a little further
    // out, so the card doesn't flicker at the edge.
    let docked = dockedIndex;
    if (dockedIndex < 0 || closest !== dockedIndex) docked = best < ARRIVAL_DISTANCE ? closest : dockedIndex;
    if (docked >= 0) {
      const s = stops[docked];
      if (Math.hypot(s.x - boatPos.x, s.z - boatPos.z) - s.radius > ARRIVAL_DISTANCE + 1.5) docked = -1;
    }
    if (docked !== dockedIndex) {
      dockedIndex = docked;
      onDock?.(docked);
    }
  }

  // --- Autopilot ---------------------------------------------------------------
  // Sails from stop to stop along the buoy route (kept clear of islands and
  // rocks), waits a few seconds at each one, then carries on. The tour is a
  // loop: harbour, chapter 1 … chapter N, and back to the harbour.
  const HOLD_MS = 6000; // pause at each stop
  const PORT_STOP = stops.length - 1;
  const tour = [PORT_STOP, ...milestones.map((_, i) => i)];
  const routeU = milestones.map((m, i) =>
    Math.max(0, Math.min(1, m.progress ?? i / Math.max(1, milestones.length - 1)))
  );
  const mooring = new Vector3(port.x + port.radius + 2.2, 0, port.z + 1.7);
  const pilot = {
    active: false,
    paused: false,
    step: 0, // position in `tour` of the current (or last) destination
    path: [], // waypoints still to sail through
    arrived: false,
    holdUntil: 0
  };

  function notifyPilot() {
    onAutopilot?.({
      active: pilot.active,
      paused: pilot.paused,
      holding: pilot.active && pilot.arrived && !pilot.paused,
      holdMs: Math.max(0, pilot.holdUntil - performance.now())
    });
  }

  function nearestRouteU(x, z) {
    let best = 0;
    let bestDistance = Infinity;
    for (let i = 0; i <= 200; i++) {
      const p = route.getPointAt(i / 200);
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < bestDistance) {
        bestDistance = d;
        best = i / 200;
      }
    }
    return best;
  }

  // Waypoints from the boat to a stop: join the route, follow it, then
  // the last stretch (the harbour's mooring, or the route point beside a
  // chapter's island).
  function planPath(stopIndex) {
    const atPort = Math.hypot(boatPos.x - mooring.x, boatPos.z - mooring.z) < 4;
    const from = atPort ? 0 : nearestRouteU(boatPos.x, boatPos.z);
    const to = stopIndex === PORT_STOP ? 0 : routeU[stopIndex];
    const path = [];
    if (atPort) path.push(new Vector3(mooring.x + 2.5, 0, mooring.z));
    const stepU = 1.6 / route.getLength();
    const direction = Math.sign(to - from);
    for (let u = from; direction !== 0 && (to - u) * direction > stepU / 2; u += stepU * direction) {
      const p = route.getPointAt(u);
      if (Math.hypot(p.x - boatPos.x, p.z - boatPos.z) > 2) path.push(p);
    }
    if (stopIndex === PORT_STOP) {
      path.push(route.getPointAt(0), new Vector3(mooring.x + 3, 0, mooring.z), mooring.clone());
    } else {
      path.push(route.getPointAt(to));
    }
    return path;
  }

  function sailTo(step) {
    pilot.step = (step + tour.length) % tour.length;
    pilot.path = planPath(tour[pilot.step]);
    pilot.arrived = false;
    notifyPilot();
    startLoop();
  }

  function pilotInput() {
    const now = performance.now();
    if (pilot.arrived) {
      if (!pilot.paused && now >= pilot.holdUntil) sailTo(pilot.step + 1);
      return { throttle: speed > 0.05 ? -0.6 : 0, steer: 0 };
    }
    const target = pilot.path[0];
    if (!target) return { throttle: 0, steer: 0 };
    const last = pilot.path.length === 1;
    let dx = target.x - boatPos.x;
    let dz = target.z - boatPos.z;
    const distance = Math.hypot(dx, dz);
    if (!last && distance < 2) {
      pilot.path.shift();
      return pilotInput();
    }
    if (last && distance < 0.6) {
      pilot.path.length = 0;
      pilot.arrived = true;
      pilot.holdUntil = now + HOLD_MS;
      notifyPilot();
      return { throttle: -1, steer: 0 };
    }
    // Keep a little distance from islands and rocks on the way (not on the
    // last few metres, so the boat can come alongside).
    dx /= distance;
    dz /= distance;
    for (const o of last && distance < 3 ? [] : islands.concat(obstacles)) {
      const ox = boatPos.x - o.x;
      const oz = boatPos.z - o.z;
      const d = Math.hypot(ox, oz);
      const range = (o.rock ? o.radius : o.radius * 1.15) + BOAT_RADIUS + 1;
      if (d < range && d > 1e-4) {
        const push = ((range - d) / range) * 1.5;
        dx += (ox / d) * push;
        dz += (oz / d) * push;
      }
    }
    const angle = Math.atan2(Math.sin(Math.atan2(dx, dz) - heading), Math.cos(Math.atan2(dx, dz) - heading));
    const steer = Math.max(-1, Math.min(1, angle * 2));
    // Cruise at a calm speed, slowing for sharp turns and the arrival.
    const remaining = last ? distance : distance + 8;
    const wanted = Math.min(MAX_SPEED * 0.7, remaining * 1.1) * Math.max(0.3, Math.cos(angle));
    const throttle = Math.max(-1, Math.min(1, (wanted - speed) * 0.6));
    return { throttle, steer };
  }

  function stopPilot() {
    if (!pilot.active) return;
    pilot.active = false;
    pilot.paused = false;
    pilot.path.length = 0;
    pilot.arrived = false;
    notifyPilot();
  }

  function startPilot() {
    if (pilot.active) return;
    pilot.active = true;
    pilot.paused = false;
    // Docked somewhere: go on to the next stop. At sea: the nearest one.
    let from = tour.indexOf(dockedIndex);
    if (from < 0) {
      let best = Infinity;
      tour.forEach((stopIndex, step) => {
        const s = stops[stopIndex];
        const d = Math.hypot(s.x - boatPos.x, s.z - boatPos.z);
        if (d < best) {
          best = d;
          from = step - 1;
        }
      });
    }
    sailTo(from + 1);
  }

  function update(dt) {
    const { throttle, steer } = input();

    // Speed: accelerate with throttle, otherwise drift to a stop.
    if (throttle > 0) speed += throttle * ACCELERATION * dt;
    else if (throttle < 0) speed += throttle * ACCELERATION * (speed > 0 ? 1.6 : 0.6) * dt;
    speed -= speed * DRAG * dt * (throttle === 0 ? 1 : 0.35);
    speed = Math.max(-MAX_REVERSE, Math.min(MAX_SPEED, speed));
    if (throttle === 0 && Math.abs(speed) < 0.02) speed = 0;

    // Steering works better with some speed, but the boat can turn slowly in place.
    const grip = 0.35 + 0.65 * Math.min(1, Math.abs(speed) / 3);
    const targetTurn = steer * TURN_RATE * grip * (speed < 0 ? -1 : 1);
    turnVelocity += (targetTurn - turnVelocity) * (1 - Math.exp(-dt * 6));
    heading += turnVelocity * dt;

    boatPos.x += Math.sin(heading) * speed * dt;
    boatPos.z += Math.cos(heading) * speed * dt;
    collide();
    checkArrival();
  }

  function render(now) {
    const t = reducedMotion ? 0 : now / 1000;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const ease = (rate) => 1 - Math.exp(-dt * rate);

    update(dt);
    sea.material.uniforms.uTime.value = t;

    // Float on the waves and lean into turns.
    const y = waveHeight(boatPos.x, boatPos.z, t);
    boat.position.set(boatPos.x, y + 0.05, boatPos.z);
    boat.rotation.set(
      (waveHeight(boatPos.x, boatPos.z + 0.6, t) - waveHeight(boatPos.x, boatPos.z - 0.6, t)) * -0.8 - speed * 0.006,
      heading,
      (waveHeight(boatPos.x + 0.6, boatPos.z, t) - waveHeight(boatPos.x - 0.6, boatPos.z, t)) * 0.8 -
        turnVelocity * Math.abs(speed) * 0.025,
      'YXZ'
    );

    // Beacon on the island the boat is docked at.
    const stop = stops[dockedIndex];
    beacon.visible = Boolean(stop);
    if (stop) {
      const pulse = reducedMotion ? 1 : 1 + 0.08 * Math.sin(t * 3);
      beacon.position.x = stop.x;
      beacon.position.z = stop.z;
      beacon.scale.setScalar(stop.radius * 1.45 * pulse);
    }

    // The camera follows the boat from above, looking a little ahead of it.
    lead.set(Math.sin(heading), 0, Math.cos(heading)).multiplyScalar(speed * 0.35).add(boatPos);
    lookTarget.lerp(lead, ease(2.5));
    // Camera altitude, animated during the 3D/2D transition.
    if (altitudeTween) {
      const p = Math.min(1, Math.max(0, (now - altitudeTween.start) / altitudeTween.duration));
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // ease in-out cubic
      altitude = altitudeTween.from + (altitudeTween.to - altitudeTween.from) * e;
      if (p >= 1) {
        altitudeTween.resolve();
        altitudeTween = null;
      }
    }
    // Fog and far plane grow with the altitude, so the islands stay visible
    // during the 3D/2D flights instead of emerging from the haze.
    const reach = Math.max(1, altitude);
    scene.fog.near = 30 * reach;
    scene.fog.far = 75 * reach;
    sea.material.uniforms.uFogNear.value = 30 * reach;
    sea.material.uniforms.uFogFar.value = 75 * reach;
    camera.far = 120 * reach;
    cameraPosition.copy(cameraOffset).multiplyScalar(altitude);
    camera.position.copy(lookTarget).add(cameraPosition);
    camera.lookAt(lookTarget);
    viewOffset.lerp(viewOffsetTarget, ease(5));
    camera.setViewOffset(width, height, viewOffset.x, viewOffset.y, width, height);

    // Keep the sea under the camera, snapped to its grid so waves don't slide.
    const step = sea.userData.step;
    sea.position.x = Math.round(lookTarget.x / step) * step;
    sea.position.z = Math.round(lookTarget.z / step) * step;

    renderer.render(scene, camera);
    placeLabels();
  }

  // Floating HTML labels above each milestone island (cheap: a transform
  // per label, no layout).
  function placeLabels() {
    labels.forEach((label, i) => {
      const s = stops[i];
      if (!label || !s) return;
      labelPoint.set(s.x, 3.2, s.z).project(camera);
      const x = (labelPoint.x * 0.5 + 0.5) * width;
      const y = (-labelPoint.y * 0.5 + 0.5) * height;
      // Hidden off-screen, and near the top and bottom bars so labels never
      // slide under the menu or the voyage bar.
      const onScreen = labelPoint.z < 1 && x > -100 && x < width + 100 && y > 96 && y < height - 72;
      label.classList.toggle('is-hidden', !onScreen || i === dockedIndex);
      if (!onScreen) return;
      label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    });
  }

  // --- Loop ------------------------------------------------------------------
  // Adaptive quality: if the device can't keep up (under ~45 fps), lower the
  // render resolution a step at a time. Fluidity wins over sharpness.
  let frames = 0;
  let frameTime = 0;
  let warmup = 60; // skip the first frames (shader compilation)

  function adaptQuality(dt) {
    if (warmup > 0) return void warmup--;
    frames++;
    frameTime += dt;
    if (frames < 60) return;
    const average = frameTime / frames;
    frames = 0;
    frameTime = 0;
    if (average > 1 / 45 && pixelRatio > MIN_PIXEL_RATIO) {
      pixelRatio = Math.max(MIN_PIXEL_RATIO, pixelRatio - 0.25);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
    }
  }

  // With reduced motion the world stands still, so the loop only runs while
  // the boat (or the camera) is still moving.
  function isIdle() {
    return (
      !altitudeTween &&
      !(pilot.active && !(pilot.arrived && pilot.paused)) &&
      keys.size === 0 &&
      !pointerSteering &&
      speed === 0 &&
      Math.abs(turnVelocity) < 0.01 &&
      lookTarget.distanceToSquared(boatPos) < 0.001 &&
      viewOffset.distanceToSquared(viewOffsetTarget) < 0.5
    );
  }

  function loop(now) {
    if (!running) return;
    const dt = (now - lastTime) / 1000;
    // Resolution changes happen before drawing, never between a draw and
    // the screen (a resized canvas is blank until drawn again).
    adaptQuality(dt);
    render(now);
    if (reducedMotion && isIdle()) return void (running = false);
    requestAnimationFrame(loop);
  }

  function startLoop() {
    if (!compiled || running || !visible || document.hidden) return;
    if (reducedMotion && isIdle()) return;
    running = true;
    lastTime = performance.now();
    warmup = 10; // the first frames after a pause are not representative
    requestAnimationFrame(loop);
  }

  function stopLoop() {
    running = false;
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visible ? startLoop() : stopLoop();
  });
  intersectionObserver.observe(container);

  const onVisibility = () => (document.hidden ? stopLoop() : startLoop());
  document.addEventListener('visibilitychange', onVisibility);

  // --- Controls --------------------------------------------------------------
  const CONTROL_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

  const onKeyDown = (event) => {
    if (!CONTROL_KEYS.has(event.code) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    keys.add(event.code);
    stopPilot(); // the visitor takes the helm
    startLoop();
  };
  const onKeyUp = (event) => keys.delete(event.code);
  const onBlur = () => keys.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  // Press and hold on the sea to sail towards that point (touch and mouse).
  const raycaster = new Raycaster();
  const seaPlane = new Plane(new Vector3(0, 1, 0), 0);
  const pointer = new Vector2();
  let activePointer = null;

  function aimAt(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.ray.intersectPlane(seaPlane, pointerTarget)) pointerSteering = true;
  }

  const onPointerDown = (event) => {
    if (activePointer !== null) return;
    activePointer = event.pointerId;
    renderer.domElement.setPointerCapture(event.pointerId);
    stopPilot();
    aimAt(event);
    startLoop();
  };
  const onPointerMove = (event) => {
    if (event.pointerId === activePointer) aimAt(event);
  };
  const onPointerUp = (event) => {
    if (event.pointerId !== activePointer) return;
    activePointer = null;
    pointerSteering = false;
  };
  const canvas = renderer.domElement;
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  // --- Start -------------------------------------------------------------------
  lookTarget.copy(boatPos);
  resize();
  // Shaders are compiled up front (in parallel where the browser can), and
  // the first frame is drawn before anyone sees the world: nothing pops in.
  const ready = (async () => {
    try {
      await renderer.compileAsync(scene, camera);
    } catch {
      renderer.compile(scene, camera);
    }
    render(performance.now());
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    compiled = true;
  })();
  ready.then(() => {
    if (!reducedMotion || altitudeTween) startLoop();
  });

  return {
    ready,
    // Highlights a milestone's island (e.g. chosen from the timeline). The
    // boat is never moved for the visitor: they sail there themselves.
    // Animates the camera height (1 = normal). Resolves when it arrives.
    fly(to, duration = 900) {
      altitudeTween?.resolve();
      if (reducedMotion || duration <= 0) {
        altitude = to;
        altitudeTween = null;
        render(performance.now());
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        altitudeTween = { from: altitude, to, start: performance.now(), duration, resolve };
        startLoop();
      });
    },
    autopilot: {
      start: startPilot,
      stop: stopPilot,
      toggle: () => (pilot.active ? stopPilot() : startPilot()),
      next: () => pilot.active && sailTo(pilot.step + 1),
      prev: () => pilot.active && sailTo(pilot.step - 1),
      pause(paused = !pilot.paused) {
        if (!pilot.active) return;
        pilot.paused = paused;
        // Resuming at an island waits a moment before leaving.
        if (!paused && pilot.arrived) pilot.holdUntil = performance.now() + 1500;
        notifyPilot();
        startLoop();
      }
    },
    refreshFocus() {
      updateFocus();
      if (!running) render(performance.now());
    },
    dispose() {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      renderer.dispose();
      canvas.remove();
      labels.forEach((label) => label?.classList.add('is-hidden'));
    }
  };
}
