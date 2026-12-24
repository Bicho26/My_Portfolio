// The map: a stylised south-west corner of Portugal, where the journey really
// happened. The Algarve faces south, the cape turns the corner, the Alentejo
// runs north, and the Tagus opens to the east with Lisbon on its north bank.
//
// Plain numbers and functions, without Three.js: the 3D world, the autopilot
// and the collisions all read the same map.
// x grows to the east and z to the south; one unit is about a boat's beam.

// The mainland's shoreline, from the east of the Algarve, clockwise.
export const COAST = [
  [62, 1], [54, 2], [48.5, 0.6], [43, -1.4], [40.5, -0.8], [38, -2.4], [33, -2.6], [31.4, -4], [29, -7], [28.2, -12], [26.6, -12],
  [25.6, -6.5], [23.4, -3], [21.6, -0.2], [16, -0.2], [13.5, -1.7], [11, -0.4], [5, -0.4], [1.2, 0.3], [-1.5, -1], [-6.5, -1], [-9.5, 0.2], [-13.4, -1],
  [-16.5, 0.2], [-19.5, 3.2], [-22.6, 4.6], [-24.6, 3], [-24, -1],
  [-21.6, -5], [-20, -10], [-21.2, -15], [-20.2, -19], [-21.4, -23], [-20, -26], [-17.6, -27.4], [-13.4, -28], [-9.4, -30.2], [-9.6, -31.6],
  [-13.4, -30.8], [-17.4, -30.6], [-19.8, -31.8], [-21.8, -34.6], [-20.4, -38.4], [-21.4, -43], [-20.2, -48.4], [-21.2, -54], [-19.4, -60], [-20.6, -66], [-18.6, -71], [-14, -73.4], [-9, -72.4],
  [-4, -73.4], [2, -72], [9, -71], [17, -70.2], [27, -69.2], [37, -68.4], [47, -69], [62, -68], [98, -69], [99, -85],
  [64, -87], [50, -88.4], [36, -89], [24, -89], [12, -89], [0, -89.4], [-6, -89.2], [-12, -89.6], [-18, -90], [-24, -90.4], [-29, -92],
  [-32, -96], [-32.6, -102], [-34, -110], [-35, -134], [100, -134], [100, 2]
];

// Where each chapter stands, by its `id` in src/data/milestones.js. A new
// chapter without a place here gets one of the spare ones.
const PLACES = {
  'secondary-school': { x: 19, z: -1.4 },
  'repair-shop': { x: 8, z: -1.6 },
  taruga: { x: -4, z: -2 },
  ist: { x: 12, z: -90.4 },
  junctionx: { x: 21, z: -90.4 },
  'stt-glacierctf': { x: 30, z: -90.4 }
};
const SPARE = [{ x: -7, z: -90.8 }, { x: 55, z: -0.6 }, { x: -23, z: -20 }];

const HARBOUR = { x: 35, z: 0, radius: 3.3 };
const YARD = { x: 44, z: -90.4, radius: 6 };

// Every stop of the voyage: the chapters in order, then the harbour
// ("About me") and the shipyard (projects). `berth` is where the boat stops.
export function createStops(milestones) {
  let spare = 0;
  const stops = milestones.map(({ id }, index) => {
    const { x, z } = PLACES[id] ?? SPARE[spare++ % SPARE.length];
    return { id, index, x, z, radius: 2.4, berth: { x: x - 2.7, z: z + 4.1 } };
  });
  stops.push({ ...HARBOUR, port: true, id: 'harbour', berth: { x: HARBOUR.x - 6.99, z: HARBOUR.z + 2.52 } });
  stops.push({ ...YARD, yard: true, id: 'shipyard', berth: { x: YARD.x + 2.2, z: YARD.z + 8.3 } });
  return stops;
}

// Torre de Belém, on its rock at the mouth of the Tagus.
export const TOWER = { x: -25.5, z: -87.4, radius: 1.15 };

// Sea stacks, golden off the Algarve and with storks' nests off the Alentejo: [x, z, radius, height].
export const STACKS = [
  [2.7, 1.6, 0.55, 1.7], [-10.4, 2.2, 0.75, 2.5], [-12.2, 3.4, 0.5, 1.5], [47, 3.6, 0.85, 2.9], [49.2, 4.4, 0.5, 1.6],
  [-23.4, -19.6, 0.7, 2.6], [-24.2, -35.4, 0.8, 3], [-23.6, -37.4, 0.5, 1.7], [-23.8, -50.6, 0.7, 2.5],
  [-14, 1.4, 0.8, 2.6], [-15.4, 3.4, 0.5, 1.5], [-23.6, 6.6, 0.7, 2.3], [-25.2, -3, 0.5, 1.4]
];

// The red suspension bridge: it crosses the Tagus along z, at this x.
// Tall enough for the camera to follow the boat under it.
export const BRIDGE = { x: -16, north: -108.5, south: -58.5, towers: [-87.8, -75], deck: 8.6, top: 15 };
// The road at each end of the bridge, [x, z, height]: the hills are shaped to
// meet it. South, it winds down to Almada; north, it goes on over the hills.
export const ROADS = [
  [[-16, -59, 8.6], [-15.7, -55.4, 8.3], [-13.2, -51.8, 7.3], [-8.8, -50.6, 5.3], [-4.2, -52.2, 3.2], [-1.4, -56.4, 1.6], [1.4, -61.6, 0.8], [5.4, -66.6, 0.55]],
  [[-16, -108, 8.6], [-16, -120, 8.6]]
];

// Fishing boats at anchor near the beaches and the quays: [x, z, heading].
export const MOORED = [
  [10.9, 1.7, 0.6], [12.9, 2.2, 1.1], [0.2, 2.5, 2.4], [38.7, 3.4, 0.9], [51.5, 6.5, 1.9], [27.4, -5.4, 0.3], [-23.5, -14, 0.3], [-24.4, -63, 0.5], [-24.4, -47, 2.8], [-24.6, -26.6, 0.2], [-16.2, -29.3, 1.7],
  [14.4, -86.9, 1.4], [23.4, -86.9, 1.8], [5.4, -86.6, 1.2], [-6, -87, 1.7], [36.6, -85.6, 0.8]
];

// Hills of the Alentejo: [x, z, radius, height].
export const HILLS = [[-14.6, -21.4, 5.4, 2.3], [-2, -30.6, 8.5, 4.8], [-14.8, -42.4, 4.4, 1.8], [6, -26, 9, 2.4]];

// The buoyed channel: along the Algarve, round the cape and up the Tagus.
export const CHANNEL = [
  [46, 9], [38, 7.6], [30, 5.6], [19, 5.2], [8, 5], [-3, 5.2], [-11, 7.6], [-19, 10.4], [-27.6, 8.8], [-31.5, 0],
  [-30, -14], [-28.6, -26], [-28.6, -36], [-28.4, -47], [-29.6, -58], [-29.6, -69], [-26.5, -79], [-16, -81.4], [-4.5, -81], [8, -81.4], [22, -81.2], [34, -79.6], [44, -78.6]
];

// How the camera looks at each part of the voyage: always towards the coast,
// with the boat in front of it. [x, z, yaw, distance, pitch]; yaw 0 looks north, and
// -PI / 2 looks east, up the river. In between, it blends.
const VIEWS = [
  [-6, 4, 0, 1], [6, 5, 0.05, 1], [17, 5, 0.1, 1], [28, 4, 0.1, 1], [38, 8, 0.25, 1], [50, 9, 0.5, 1], [10, 12, 0.05, 1], [-15, 9, -0.2, 1.05],
  [-26, 9, -0.6, 1.1], [-31, 1, -0.95, 1.1], [-30, -13, -1.05, 1.1, 0.19], [-29, -22, -0.95, 1, 0.19], [-28.6, -30, -1.1, 1, 0.2], [-28.6, -39, -1.05, 1, 0.19], [-29, -50, -1, 1.05, 0.18],
  [-31, -66, -1.2, 1.15, 0.14], [-31, -78, -1.45, 1.25, 0.11],
  [-22, -81.4, -1.52, 1.2, 0.12], [-13, -81.4, -1.52, 1.1, 0.14], [-5, -81.2, -1.48, 1, 0.17], [1, -81.4, -1.35, 1, 0.19], [9, -83, 0, 1],
  [15, -81, 0, 1], [24, -81, 0.06, 1], [36, -80, 0.15, 1], [48, -79, 0.5, 1]
];
export function viewAt(x, z) {
  let sum = 0, yaw = 0, reach = 0, pitch = 0;
  for (const [vx, vz, a, r, p = 0.22] of VIEWS) {
    const w = 1 / (1 + ((x - vx) ** 2 + (z - vz) ** 2) / 12) ** 3;
    sum += w;
    yaw += a * w;
    reach += r * w;
    pitch += p * w;
  }
  return { yaw: yaw / sum, reach: reach / sum, pitch: pitch / sum };
}

// The light at each place (see sky.js): 0 is day, 1 golden evening, 2 dusk.
export const lightAt = (x, z) =>
  z > -58 ? smooth(-x, 14, 29) * (0.7 + 0.3 * smooth(-z, 0, 34)) : 1 + smooth(x, -29, -10) * smooth(-z, 68, 76);

// The box around the water where the boat sails. How far it can go from the
// channel and the stops is ROAM: past that, a current brings it back.
export const LIMITS = { minX: -42, maxX: 53, minZ: -100, maxZ: 24 };
export const ROAM = 8;
// The part of the world covered by the shore map (see sea.js).
export const BOUNDS = { minX: -48, maxX: 78, minZ: -110, maxZ: 28 };

const COAST_NORTH = -120; // the furthest north anyone looks

const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const smooth = (v, a, b) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// The sides of the coast, flat and ready: ax, az, ex, ez, 1 / length².
const SIDES = new Float64Array(COAST.length * 5);
COAST.forEach(([ax, az], i) => {
  const [bx, bz] = COAST[(i || COAST.length) - 1];
  SIDES.set([ax, az, bx - ax, bz - az, 1 / ((bx - ax) ** 2 + (bz - az) ** 2)], i * 5);
});

// How far inside (positive) or outside the coast's outline.
function insidePolygon(x, z) {
  let best = Infinity,
    inside = false;
  for (let i = 0; i < SIDES.length; i += 5) {
    const wx = x - SIDES[i],
      wz = z - SIDES[i + 1],
      ex = SIDES[i + 2],
      ez = SIDES[i + 3];
    let t = (wx * ex + wz * ez) * SIDES[i + 4];
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = wx - ex * t,
      dz = wz - ez * t,
      d = dx * dx + dz * dz;
    if (d < best) best = d;
    if (wz < 0 !== wz < ez && wx < (ex * wz) / ez) inside = !inside;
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
    if (z < -69) return 0;
    const cape = bump(x, z, -21.5, 1, 9.5) * 2.7;
    const west = (1 - smooth(x, -17, -12)) * 1.35 * (1 - bump(x, z, -17, -29.4, 6)); // low at the mouth of the Mira
    const gold = Math.max(1 - smooth(x, 1, 5), smooth(x, 43, 48) * 0.7) * smooth(z, -9, -5) * 2.05;
    const barlavento = bump(x, z, -14, -1, 5.5) * 1.6;
    return Math.max(cape, west, gold, barlavento);
  }

  // The nearest point of a road: how far it is, and how high.
  function road(x, z) {
    let best = 36,
      y = 0;
    if (x < 12 && (z < -102 || (z > -74 && z < -45)))
      for (const line of ROADS)
        for (let i = 1; i < line.length; i++) {
          const [ax, az, ay] = line[i - 1],
            [bx, bz, by] = line[i];
          const ex = bx - ax,
            ez = bz - az,
            t = clamp01(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez));
          const d = (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2;
          if (d < best) {
            best = d;
            y = ay + (by - ay) * t;
          }
        }
    return { away: Math.sqrt(best), y };
  }

  function height(x, z, d = distance(x, z)) {
    if (d < 0) return Math.max(-0.42, d * 0.42);
    const roll =
      0.5 + 0.27 * Math.sin(0.37 * x + 1.7 * Math.sin(0.21 * z)) + 0.23 * Math.sin(0.43 * z + 1.3 * Math.sin(0.27 * x));
    const lisbon = smooth(-z, 93.5, 106) * 6.2;
    // Serra de Monchique, between the Algarve and the Tagus.
    const serra = smooth(-Math.abs(z + 15.2), -7.4, -0.5) * smooth(x, 3, 17) * smooth(d, 2, 8) * (6.4 + 2.6 * Math.sin(x * 0.21 + 0.8));
    const south = smooth(z, -67, -59) * 0.9 + bump(x, z, -14.5, -56, 9.5) * 6.6; // the bridge lands on this hill
    const hills = roll * (0.25 + lisbon + south) * smooth(d, 2.2, 8);
    let h = 0.32 * (1 - Math.exp(-3.2 * d)) + 0.17 * smooth(d, 1.2, 2.4) + cliff(x, z) * smooth(d, 0.2, 1.15) + hills + serra * (0.8 + 0.4 * roll);
    // The Alentejo is a plain; a few hills stand out of it, each with something on top.
    for (const [hx, hz, r, top] of HILLS) {
      const k = bump(x, z, hx, hz, r) * smooth(d, 0.6, 2.4);
      h += (Math.max(h, top) - h) * k;
    }
    // The riverside avenue in Lisbon, where the tram runs, is level.
    const avenue = smooth(-Math.abs(z + 93.6), -1.5, -0.7) * smooth(x, -16, -13);
    h += (0.5 - h) * avenue;
    const { away, y } = road(x, z);
    if (away < 5) h += (y - 0.06 - h) * (1 - smooth(away, 1.1, 5)) * smooth(d, 0.4, 2.6);
    for (const s of stops) {
      const r = Math.hypot(x - s.x, z - s.z);
      if (r < s.radius + 1.3) h += (Math.min(h, 0.32) - h) * (1 - smooth(r, s.radius - 0.1, s.radius + 1.3));
    }
    return h;
  }
  return { distance, height, cliff, road };
}
