// The map: a stylised south-west corner of Portugal, where the journey really
// happened. The Algarve faces south, the cape turns the corner, the west coast
// runs north, and the Tagus opens to the east with Lisbon on its north bank.
//
// Plain numbers and functions, without Three.js: the 3D world, the autopilot
// and the 2D chart (src/chart.js) all read the same map.
// x grows to the east and z to the south; one unit is about a boat's beam.

// The mainland's shoreline, from the east of the Algarve, clockwise.
export const COAST = [
  [84, 2], [62, 1], [54, 2.5], [48, 0.8], [43, 1.6], [39.5, 0.2], [36.5, -1], [31.5, -1], [28.8, 0.3], [25, -0.4],
  [19, -0.4], [16.5, -1.7], [14, -0.2], [8.4, -0.2], [6.6, -3], [4.4, -6.5], [3.4, -12], [1.8, -12], [1, -7], [-1.4, -4],
  [-3, -2.6], [-8, -2.4], [-10.5, -0.8], [-13.5, -2], [-16.5, 0.2], [-19.5, 3.2], [-22.6, 4.6], [-24.6, 3], [-24, -1],
  [-21.6, -5], [-20, -10], [-21.2, -16], [-19.4, -22], [-20.6, -28], [-18.6, -33], [-14, -35.4], [-9, -34.4],
  [-4, -35.4], [2, -34], [9, -33], [17, -32.2], [27, -31.2], [37, -30.4], [47, -31], [55, -34], [59, -40], [56.5, -46],
  [50, -49.5], [36, -51], [24, -51], [12, -51], [0, -51.4], [-6, -51], [-12, -51.6], [-16, -53], [-20, -54], [-24, -57],
  [-25, -62], [-24, -70], [-26, -96], [84, -96]
];

// Where each chapter stands, by its `id` in src/data/milestones.js. A new
// chapter without a place here gets one of the spare ones.
const PLACES = {
  'secondary-school': { x: 11, z: -1.4 },
  'repair-shop': { x: 22, z: -1.6 },
  taruga: { x: 34, z: -2 },
  ist: { x: 6, z: -52.4 },
  junctionx: { x: 17, z: -52.4 },
  'stt-glacierctf': { x: 28, z: -52.4 }
};
const SPARE = [{ x: -11.5, z: -52.8 }, { x: 46, z: -1.6 }, { x: -26, z: -20 }];

const HARBOUR = { x: -5, z: 0, radius: 3.3 };
const YARD = { x: 43, z: -52.4, radius: 6 };

// Every stop of the voyage: the chapters in order, then the harbour
// ("About me") and the shipyard (projects). `berth` is where the boat stops.
export function createStops(milestones) {
  let spare = 0;
  const stops = milestones.map(({ id }, index) => {
    const { x, z } = PLACES[id] ?? SPARE[spare++ % SPARE.length];
    return { id, index, x, z, radius: 2.4, berth: { x: x - 2.7, z: z + 4.1 } };
  });
  stops.push({ ...HARBOUR, port: true, id: 'harbour', berth: { x: HARBOUR.x + 6.99, z: HARBOUR.z + 2.52 } });
  stops.push({ ...YARD, yard: true, id: 'shipyard', berth: { x: YARD.x + 2.2, z: YARD.z + 8.3 } });
  return stops;
}

// Small islands and lone rocks out at sea (`tower` is the one with the Torre de Belém).
export const TOWER = { x: -15.5, z: -48.6, radius: 1.15 };
export const ISLETS = [
  { x: 15, z: 19, radius: 2.3 },
  { x: -10, z: 21, radius: 1.8 },
  { x: 41, z: 15, radius: 2 },
  { x: -40, z: -4, radius: 2.1 },
  { x: -39, z: -33, radius: 2.4 }
];

// Golden sea stacks off the Algarve cliffs: [x, z, radius, height].
export const STACKS = [
  [27.4, 1.5, 0.55, 1.7], [38.9, 3, 0.75, 2.5], [40.7, 4.1, 0.5, 1.5], [45, 3.6, 0.85, 2.9], [47.2, 4.6, 0.5, 1.6],
  [-11.6, 1.7, 0.6, 1.8], [-13.6, 1.2, 0.8, 2.6], [-15.4, 3.4, 0.5, 1.5], [-23.6, 6.6, 0.7, 2.3], [-25.2, -3, 0.5, 1.4]
];

// The red suspension bridge: it crosses the Tagus along z, at this x.
export const BRIDGE = { x: -4.5, north: -53.4, south: -33, towers: [-47.9, -38.3], deck: 4.75, top: 8.6 };

// The buoyed channel: along the Algarve, round the cape and up the Tagus.
export const CHANNEL = [
  [4.5, 4.2], [11, 5.2], [22, 5], [33, 5.4], [38, 8], [32, 10.8], [16, 11.4], [0, 11], [-16, 10.6], [-28, 8.6], [-31.5, 0],
  [-30, -14], [-29, -30], [-25, -41], [-14, -43.6], [-4.5, -43], [8, -43.4], [22, -43.2], [34, -41.6], [44, -40.6]
];

// Where the boat can sail. Past these limits a current brings it back.
export const LIMITS = { minX: -42, maxX: 53, minZ: -62, maxZ: 24 };
// The part of the world covered by the shore map (see sea.js).
export const BOUNDS = { minX: -48, maxX: 66, minZ: -72, maxZ: 28 };

const COAST_NORTH = -82; // the furthest north anyone looks

const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const smooth = (v, a, b) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function insidePolygon(x, z) {
  let best = Infinity,
    inside = false;
  for (let i = 0, j = COAST.length - 1; i < COAST.length; j = i++) {
    const [ax, az] = COAST[i],
      [bx, bz] = COAST[j];
    const ex = bx - ax,
      ez = bz - az,
      wx = x - ax,
      wz = z - az;
    const t = clamp01((wx * ex + wz * ez) / (ex * ex + ez * ez));
    const dx = wx - ex * t,
      dz = wz - ez * t;
    best = Math.min(best, dx * dx + dz * dz);
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
  }
  return inside ? Math.sqrt(best) : -Math.sqrt(best);
}

/**
 * The land itself, as two functions of a point:
 * - `distance(x, z)`: how far inland (positive) or offshore (negative);
 * - `height(x, z)`: the ground, with sand, cliffs, hills and a level place
 *   for each stop.
 */
export function createLand(stops) {
  // The polygon is measured once, on a grid, and interpolated from then on:
  // the ground, the surf, the autopilot and the hull all ask many times.
  const step = 1.25,
    x0 = BOUNDS.minX - 10,
    z0 = COAST_NORTH,
    nx = Math.ceil((BOUNDS.maxX + 16 - x0) / step),
    nz = Math.ceil((BOUNDS.maxZ + 10 - z0) / step);
  const grid = new Float32Array((nx + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) grid[j * (nx + 1) + i] = insidePolygon(x0 + i * step, z0 + j * step);
  function shore(x, z) {
    const u = Math.max(0, Math.min(nx - 1e-3, (x - x0) / step)),
      v = Math.max(0, Math.min(nz - 1e-3, (z - z0) / step));
    const i = Math.floor(u),
      j = Math.floor(v),
      k = j * (nx + 1) + i,
      f = u - i;
    const near = grid[k] + (grid[k + 1] - grid[k]) * f,
      far = grid[k + nx + 1] + (grid[k + nx + 2] - grid[k + nx + 1]) * f;
    return near + (far - near) * (v - j);
  }

  function distance(x, z) {
    let d = shore(x, z);
    d += 0.2 * Math.sin(x * 0.93 + z * 0.41) + 0.14 * Math.sin(z * 1.37 - x * 0.52);
    for (const s of stops) {
      const r = s.radius + 0.12 - Math.hypot(x - s.x, z - s.z);
      if (r < -6) continue;
      const h = Math.max(1.4 - Math.abs(d - r), 0) / 1.4;
      d = Math.max(d, r) + h * h * 0.35; // melt the headland into the coast
    }
    return d;
  }

  const bump = (x, z, cx, cz, r) => smooth(-Math.hypot(x - cx, z - cz), -r, -r * 0.45);
  function cliff(x, z) {
    if (z < -31) return 0;
    const cape = bump(x, z, -21.5, 1, 9.5) * 2.7;
    const west = (1 - smooth(x, -17, -12)) * 1.35;
    const gold = smooth(x, 25, 29) * smooth(z, -9, -5) * 2.05;
    const barlavento = bump(x, z, -14, -1, 5.5) * 1.6;
    return Math.max(cape, west, gold, barlavento);
  }

  function height(x, z, d = distance(x, z)) {
    if (d < 0) return Math.max(-0.42, d * 0.42);
    const roll =
      0.5 + 0.27 * Math.sin(0.37 * x + 1.7 * Math.sin(0.21 * z)) + 0.23 * Math.sin(0.43 * z + 1.3 * Math.sin(0.27 * x));
    const lisbon = smooth(-z, 54.5, 63) * 3.4;
    const south = smooth(z, -29, -21) * 1.7;
    const hills = roll * (0.25 + lisbon + south) * smooth(d, 2.2, 8);
    let h = 0.32 * (1 - Math.exp(-3.2 * d)) + 0.17 * smooth(d, 1.2, 2.4) + cliff(x, z) * smooth(d, 0.2, 1.15) + hills;
    // The riverside avenue in Lisbon, where the tram runs, is level.
    const avenue = smooth(-Math.abs(z + 55.6), -1.5, -0.7) * smooth(x, -16, -13);
    h += (0.5 - h) * avenue;
    for (const s of stops) {
      const r = Math.hypot(x - s.x, z - s.z);
      if (r < s.radius + 1.3) h += (Math.min(h, 0.32) - h) * (1 - smooth(r, s.radius - 0.1, s.radius + 1.3));
    }
    return h;
  }
  return { distance, height, cliff };
}
