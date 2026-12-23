import { TAU, batch, blue, clay, cream, darkWood, ink, leaves, random, red, stones, white, wood } from './build.js';
import { cypress, house, palm, parasol, shrub } from './props.js';
import { BRIDGE, STACKS, TOWER, smooth } from './layout.js';

// The mainland between the stops: its ground, and what gives each region its
// look. White villages and golden cliffs in the Algarve, cork oaks and wheat
// inland, windmills on the west coast, and Lisbon's hills, bridge and tram.
const AREA = { minX: -28, maxX: 72, minZ: -78, maxZ: 5 };
const CELL = 0.95;

const GRASS = ['#a9c84a', '#9bbd3f', '#b7d058'];
const WHEAT = ['#e6c35f', '#dcb350', '#edcf74', '#c9b04e'];
const OLIVE = ['#a5b04a', '#b4b952', '#98a645'];
const CITY = ['#e9dfc8', '#e0d4ba', '#efe6d2'];
const ROAD = ['#b9b3a8', '#b1aa9e'];

// Ground: a jittered grid whose points snap to the shoreline and to the edge of
// the sand, so both read as clean lines in spite of the large facets.
function ground(tile, land) {
  const rand = random(4711);
  const nx = Math.ceil((AREA.maxX - AREA.minX) / CELL),
    nz = Math.ceil((AREA.maxZ - AREA.minZ) / CELL);
  const points = [];
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      let x = AREA.minX + (i + (rand() - 0.5) * 0.45) * CELL,
        z = AREA.minZ + (j + (rand() - 0.5) * 0.45) * CELL;
      let d = land.distance(x, z);
      if (d > -1 && d < 2)
        for (const line of [0, 1.25]) {
          if (Math.abs(d - line) > CELL * 0.42) continue;
          const e = 0.05,
            gx = (land.distance(x + e, z) - d) / e,
            gz = (land.distance(x, z + e) - d) / e;
          const l = gx * gx + gz * gz || 1;
          x += ((line - d) * gx) / l;
          z += ((line - d) * gz) / l;
          d = line;
          break;
        }
      points.push({ x, z, d, y: land.height(x, z, d) });
    }

  function paint(a, b, c) {
    const d = (a.d + b.d + c.d) / 3,
      y = (a.y + b.y + c.y) / 3,
      x = (a.x + b.x + c.x) / 3,
      z = (a.z + b.z + c.z) / 3;
    const steep = Math.max(a.y, b.y, c.y) - Math.min(a.y, b.y, c.y);
    if (d < 0.02) return '#e2ae6c';
    // Cliffs: golden strata, from rust at the foot to pale sandstone.
    if (steep > 0.62 && land.cliff(x, z) > 0.4 && d < 2.4) return stones[Math.min(3, Math.floor(y * 1.35 + rand() * 1.1))];
    if (d < 1.2) return rand() < 0.5 ? '#ffe2a0' : '#fbdb95';
    const pick = (colors) => colors[Math.floor(rand() * colors.length)];
    if (z < -52 && x < 36) {
      if (Math.abs(z + 55.6) < 0.75) return pick(ROAD);
      // Lawns along the river and in the gardens between the houses.
      return (z > -54.6 && Math.sin(x * 1.1 + 2) > -0.3) || Math.sin(x * 0.42) > 0.6 ? pick(GRASS) : pick(CITY);
    }
    // Fields: patches of wheat and pasture, greener near the south coast.
    const field = Math.sin(Math.floor(x / 4.2 + 0.3 * Math.sin(z * 0.5)) * 12.99 + Math.floor(z / 3.4) * 78.23) * 43758.5;
    const chance = field - Math.floor(field);
    if (chance < smooth(z, -17, -5) * 0.9 + 0.12) return pick(GRASS);
    return chance < 0.72 ? pick(WHEAT) : pick(OLIVE);
  }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const p = points[j * (nx + 1) + i],
        q = points[j * (nx + 1) + i + 1],
        r = points[(j + 1) * (nx + 1) + i + 1],
        s = points[(j + 1) * (nx + 1) + i];
      if (Math.max(p.d, q.d, r.d, s.d) < -0.05) continue;
      const b = tile(p.x, p.z);
      b.at(0, 0, 0);
      const v = (o) => [o.x, o.y, o.z];
      // Split each cell along its flatter diagonal.
      for (const t of Math.abs(p.y - r.y) < Math.abs(q.y - s.y) ? [[p, s, r], [p, r, q]] : [[p, s, q], [q, s, r]])
        b.face(paint(...t), ...t.map(v));
    }
}

// A plain little house: a body, a gable roof and windows that light up.
function cottage(b, x, y, z, w, h, d, wall, roof, rand, trim = null) {
  b.box(wall, x, y + h / 2 - 0.3, z, w, h + 0.6, d);
  const e = y + h,
    top = e + d * 0.34,
    a = w / 2 + 0.05,
    c = d / 2 + 0.07;
  b.face(roof, [x - a, e - 0.03, z + c], [x + a, e - 0.03, z + c], [x + a, top, z], [x - a, top, z]);
  b.face(roof, [x + a, e - 0.03, z - c], [x - a, e - 0.03, z - c], [x - a, top, z], [x + a, top, z]);
  for (const s of [-1, 1]) b.face(wall, [x + (s * w) / 2, e, z - d / 2], [x + (s * w) / 2, top - 0.03, z], [x + (s * w) / 2, e, z + d / 2]);
  const f = z + d / 2 + 0.012;
  if (trim) b.box(trim, x, y + 0.05, z, w + 0.03, 0.14, d + 0.03);
  const columns = Math.max(2, Math.round(w / 0.42)),
    rows = Math.max(1, Math.round(h / 0.6));
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const wx = x + (w * (i + 0.5)) / columns - w / 2,
        wy = y + (h * (j + 0.52)) / rows;
      b.light(rand() < 0.62 ? 0.75 + rand() * 0.25 : 0);
      b.face('#3b4f6d', [wx - 0.07, wy - 0.12, f], [wx + 0.07, wy - 0.12, f], [wx + 0.07, wy + 0.12, f], [wx - 0.07, wy + 0.12, f]);
    }
  b.light(0);
}

function oak(b, rand, x, y, z, s) {
  b.drum('#9a5232', x, y + s * 0.3, z, s * 0.07, s * 0.11, s * 0.7, 6);
  b.blob(leaves[0], x, y + s * 0.85, z, s * 0.62, s * 0.42, s * 0.56, rand() * 3);
  b.blob(leaves[1], x - s * 0.2, y + s * 1.05, z + s * 0.12, s * 0.42, s * 0.32, s * 0.4, rand() * 3);
}
function pine(b, rand, x, y, z, s) {
  b.drum(wood, x, y + s * 0.6, z, s * 0.05, s * 0.09, s * 1.3, 6);
  b.blob('#2b7f4c', x, y + s * 1.3, z, s * 0.7, s * 0.24, s * 0.66, rand() * 3);
  b.blob(leaves[1], x + s * 0.08, y + s * 1.42, z + s * 0.05, s * 0.48, s * 0.18, s * 0.46, rand() * 3);
}
function jacaranda(b, rand, x, y, z, s) {
  b.drum(darkWood, x, y + s * 0.35, z, s * 0.06, s * 0.1, s * 0.8, 6);
  b.blob('#8f6bd1', x, y + s * 0.95, z, s * 0.55, s * 0.42, s * 0.52, rand() * 3);
  b.blob('#b08cea', x - s * 0.16, y + s * 1.12, z + s * 0.14, s * 0.38, s * 0.3, s * 0.36, rand() * 3);
}

// A windmill of the west coast. Its sails turn (see sails).
function windmill(b) {
  b.drum(white, 0, 0.9, 0, 0.62, 0.8, 2.2, 12);
  b.drum(blue, 0, 0.12, 0, 0.8, 0.84, 0.5, 12);
  b.drum(red, 0, 2.3, 0, 0.06, 0.74, 0.66, 12);
  b.box(ink, 0, 0.66, 0.76, 0.32, 0.72, 0.1);
  b.light(1);
  b.box(ink, 0, 1.5, 0.67, 0.2, 0.24, 0.06);
  b.light(0);
}
export const MILLS = [
  [-15.8, -8.5],
  [-14.6, -15.5],
  [-15.4, -23]
];
export function sails() {
  const b = batch();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const p = (u, v, z = 0) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a), z];
    b.beam(darkWood, [0, 0, 0.001], p(1.45, 0), 0.035);
    b.face(cream, p(0.34, 0), p(1.43, 0), p(1.36, 0.4), p(0.34, 0.13));
    b.face(red, p(1.2, 0, 0.01), p(1.32, 0, 0.01), p(1.27, 0.37, 0.01), p(1.15, 0.34, 0.01));
  }
  b.drum(wood, 0, 0, 0.04, 0.12, 0.15, 0.24, 10, Math.PI / 2);
  return b;
}

// Cabo de São Vicente: a short white tower with a big red lantern, on the
// corner of the continent.
export const CAPE = { x: -21.6, z: 0.6 };
function capeLight(b) {
  b.box(white, 0, 0.42, -0.1, 2.3, 0.95, 1.5);
  b.box('#e7d2a6', 0, 0.93, -0.1, 2.4, 0.09, 1.6);
  b.light(0.9);
  for (const x of [-0.8, -0.3, 0.3, 0.8]) b.box(ink, x, 0.5, 0.66, 0.16, 0.28, 0.03);
  b.light(0);
  b.drum(white, 0, 1.5, -0.1, 0.42, 0.5, 1.3, 12);
  b.drum(cream, 0, 2.18, -0.1, 0.62, 0.56, 0.12, 12);
  b.light(1);
  b.drum('#ffd15c', 0, 2.5, -0.1, 0.36, 0.36, 0.55, 10);
  b.light(0);
  for (let i = 0; i < 6; i++) b.drum(red, 0.4 * Math.sin((i * TAU) / 6), 2.5, -0.1 + 0.4 * Math.cos((i * TAU) / 6), 0.035, 0.035, 0.56, 5);
  b.drum(red, 0, 2.95, -0.1, 0.08, 0.52, 0.38, 12);
  b.drum(ink, 0, 3.22, -0.1, 0.02, 0.03, 0.3, 6);
}

// Ponte 25 de Abril.
function bridge(tile) {
  const { x, north, south, towers, deck, top } = BRIDGE;
  const paint = '#d8432c',
    dark = '#a92f20';
  const b = tile(x, (north + south) / 2, 0);
  b.at(x, 0, 0);
  const length = south - north;
  b.box(paint, 0, deck, (north + south) / 2, 1.05, 0.2, length);
  b.box('#4b4f5c', 0, deck + 0.105, (north + south) / 2, 0.82, 0.03, length);
  for (const s of [-1, 1]) b.box(dark, s * 0.5, deck - 0.2, (north + south) / 2, 0.08, 0.24, length);
  for (const z of towers) {
    b.drum('#d9c7a4', 0, 0.2, z, 0.85, 1, 1.1, 10);
    for (const s of [-1, 1]) b.box(paint, s * 0.6, top / 2 + 0.3, z, 0.2, top - 0.5, 0.3);
    for (const y of [2.2, 3.7, 6.2, top - 0.25]) b.box(paint, 0, y, z, 1.3, 0.2, 0.22);
    for (const [y0, y1] of [
      [2.3, 3.6],
      [4.95, 6.1],
      [6.3, top - 0.35]
    ])
      for (const s of [-1, 1]) b.beam(paint, [-0.55 * s, y0, z], [0.55 * s, y1, z], 0.045);
    b.light(1);
    for (const s of [-1, 1]) b.box(red, s * 0.6, top + 0.1, z, 0.12, 0.12, 0.12);
    b.light(0);
  }
  // Main cables, hangers and the lamps along the deck.
  const [tn, ts] = towers;
  const spans = [
    [north, deck + 0.1, tn, top, 0.4],
    [tn, top, ts, top, 3.2],
    [ts, top, south, deck + 0.1, 0.4]
  ];
  for (const s of [-1, 1])
    for (const [z0, y0, z1, y1, sag] of spans) {
      const n = sag > 1 ? 12 : 6;
      const p = (t) => [s * 0.6, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), z0 + (z1 - z0) * t];
      for (let i = 0; i < n; i++) {
        b.beam(paint, p(i / n), p((i + 1) / n), 0.05);
        const [cx, cy, cz] = p(i / n);
        if (i && cy > deck + 0.25) b.beam(dark, [cx, cy, cz], [cx, deck, cz], 0.018);
        if (i % 2) {
          b.light(1);
          b.box('#ffe9b0', s * 0.52, deck + 0.2, cz, 0.07, 0.07, 0.07);
          b.light(0);
        }
      }
    }
  // Its piers on both banks.
  for (const z of [north + 1.2, south - 0.9]) b.box('#d9c7a4', 0, deck / 2 - 0.2, z, 0.7, deck - 0.2, 0.5);
}

// Cristo Rei, on the south bank, facing the city.
function christ(b) {
  const stone = '#f0dfba';
  for (const x of [-0.34, 0.34]) for (const z of [-0.28, 0.28]) b.box(stone, x, 0.95, z, 0.2, 2.1, 0.2);
  b.box(stone, 0, 2.02, 0, 1.1, 0.16, 0.96);
  b.box('#d9c193', 0, 0.02, 0, 1.5, 0.3, 1.3);
  b.drum(white, 0, 2.62, 0, 0.13, 0.24, 1.05, 8);
  b.box(white, 0, 2.98, 0, 1.36, 0.15, 0.16);
  b.blob(white, 0, 3.27, 0, 0.12, 0.14, 0.12);
}

// Torre de Belém, on its own rock at the mouth of the Tagus.
function belem(b) {
  const stone = '#f2e3c4',
    trim = '#dcc398';
  b.drum(trim, 0.1, 0.3, 0.05, 1.15, 1.25, 0.5, 6);
  b.drum(stone, 0.1, 0.65, 0.05, 1.05, 1.1, 0.4, 6);
  b.box(stone, 0, 1.75, -0.25, 1.05, 2, 0.95);
  b.box(trim, 0, 2.05, 0.28, 0.9, 0.08, 0.2);
  b.light(0.9);
  for (const x of [-0.26, 0, 0.26]) b.box(ink, x, 2.32, 0.24, 0.13, 0.32, 0.03);
  b.light(0);
  b.box(trim, 0, 2.75, -0.25, 1.2, 0.12, 1.1);
  for (const x of [-0.48, 0.48])
    for (const z of [-0.68, 0.18]) {
      b.drum(stone, x, 2.95, z, 0.13, 0.13, 0.4, 7);
      b.drum(white, x, 3.22, z, 0.01, 0.15, 0.16, 7);
    }
  b.box(stone, 0, 3.05, -0.25, 0.66, 0.55, 0.62);
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    b.drum(stone, 0.1 + 0.98 * Math.cos(a), 0.98, 0.05 + 0.98 * Math.sin(a), 0.1, 0.1, 0.3, 6);
    b.drum(white, 0.1 + 0.98 * Math.cos(a), 1.18, 0.05 + 0.98 * Math.sin(a), 0.01, 0.12, 0.12, 6);
  }
}

// A golden sea stack: worn layers, narrower at the waterline, green on top.
function stack(b, rand, x, z, r, h) {
  const layers = 5;
  for (let i = 0; i < layers; i++) {
    const w = r * (0.8 + 0.22 * Math.sin(i * 1.9 + x) + (i === 0 ? 0.25 : 0));
    b.drum(stones[(i + 1) % 4], x + (rand() - 0.5) * 0.12, ((i + 0.5) * h) / layers - 0.05, z, w * 0.94, w, h / layers + 0.03, 8, 0, rand() * 3);
  }
  b.blob(leaves[2], x, h, z, r * 0.72, r * 0.26, r * 0.66, rand() * 3);
}

/**
 * Builds the mainland into the tiles given by `tile(x, z, y)`, which returns
 * the batch for that place with its origin moved there. Rocks in the water are
 * added to `shores` (for the surf).
 */
export function createCountry(tile, land, stops, shores) {
  ground(tile, land);
  const rand = random(90210);
  const clear = (x, z, gap) => stops.every((s) => Math.hypot(s.x - x, s.z - z) > s.radius + gap);
  // Places something on land: skips it where there is no room.
  function plant(x, z, inland, gap, draw) {
    const d = land.distance(x, z);
    if (d < inland || !clear(x, z, gap)) return false;
    const y = land.height(x, z, d);
    draw(tile(x, z, y), y);
    return true;
  }
  const scatter = (n, x0, x1, z0, z1, inland, gap, draw) => {
    for (let i = 0; i < n; i++) plant(x0 + rand() * (x1 - x0), z0 + rand() * (z1 - z0), inland, gap, draw);
  };

  // --- Algarve: white villages with coloured trims, palms and parasols -------
  const trims = [blue, '#f0b52d', blue, '#0a8f8c'];
  for (const [cx, cz, n] of [
    [-8.5, -6.4, 9],
    [9.5, -6.4, 10],
    [16.8, -5.4, 7],
    [24, -6.6, 9],
    [45, -5.5, 8],
    [55, -5, 7]
  ]) {
    const placed = [];
    for (let i = 0; i < n * 4 && placed.length < n; i++) {
      const x = cx + (rand() - 0.5) * 7.5,
        z = cz + (rand() - 0.5) * 4.6;
      if (placed.some(([px, pz]) => Math.abs(px - x) < 1.55 && Math.abs(pz - z) < 1.35)) continue;
      const w = 0.95 + rand() * 0.45;
      if (plant(x, z, 1.6, 0.7, (b) => cottage(b, 0, 0, 0, w, 0.62 + rand() * 0.55, 0.85, white, rand() < 0.75 ? clay : '#e8743f', rand, trims[placed.length % 4])))
        placed.push([x, z]);
    }
  }
  scatter(26, -12, 62, -9, 1, 1.4, 0.3, (b) => palm(b, rand, 0, 0, 0, 1.2 + rand() * 0.7, rand() < 0.5 ? -1 : 1));
  scatter(75, -19, 62, -13, 1, 1.5, 0.2, (b) => shrub(b, rand, 0, -0.05, 0, 0.22 + rand() * 0.3, rand() < 0.3));
  const shades = ['#ff5534', '#14aec2', '#ffbf27', '#3a5ccc'];
  let umbrellas = 0;
  for (let i = 0; i < 260 && umbrellas < 14; i++) {
    const x = 5 + rand() * 24,
      z = -4 + rand() * 4.5,
      d = land.distance(x, z);
    if (d < 0.5 || d > 1 || !clear(x, z, 0.15) || land.cliff(x, z) > 0.3) continue;
    const b = tile(x, z, land.height(x, z, d) - 0.33);
    parasol(b, 0, 0, 0.62, shades[umbrellas++ % 4]);
    b.box(umbrellas % 2 ? white : '#fb6742', 0.42, 0.35, 0.1, 0.2, 0.03, 0.46, 0, 0.3);
  }

  // --- Inland: cork oaks, pines and cypresses over the wheat ------------------
  scatter(120, -18, 66, -33, -8, 1.8, 0.4, (b) => oak(b, rand, 0, 0, 0, 0.75 + rand() * 0.5));
  scatter(34, -19, 60, -34, -28, 1.5, 0.4, (b) => pine(b, rand, 0, 0, 0, 0.7 + rand() * 0.4));
  scatter(16, -18, 60, -26, -10, 2, 0.5, (b) => cypress(b, 0, 0, 0, 1.3 + rand() * 0.6));
  scatter(26, -16, 60, -26, -12, 3, 0.5, (b) => b.drum('#f0d27c', 0, 0.16, 0, 0.17, 0.17, 0.34, 9, Math.PI / 2, rand() * 3));
  for (const [x, z] of MILLS) windmill(tile(x, z, land.height(x, z)));
  capeLight(tile(CAPE.x, CAPE.z, land.height(CAPE.x, CAPE.z)));
  // A few white farmhouses with a blue band.
  scatter(9, -12, 56, -25, -13, 3, 1, (b) => cottage(b, 0, 0, 0, 1.5, 0.62, 0.85, white, clay, rand, blue));

  // --- Almada, on the south bank -----------------------------------------------
  scatter(34, 0, 52, -34, -30.5, 1.1, 0.6, (b) => cottage(b, 0, 0, 0, 0.9 + rand() * 0.3, 0.5 + rand() * 0.3, 0.75, rand() < 0.6 ? white : '#f7dfae', clay, rand));
  christ(tile(-8.6, -32.4, land.height(-8.6, -32.4)));

  // --- Lisbon: pastel rows climbing the hills behind the river --------------------
  const pastel = [white, '#f9d9a0', '#f6b9a2', '#ffe9b8', '#a9d3dc', '#f3c6cf', '#fdf0d2', '#f2a65e'];
  for (let row = 0; row < 11; row++) {
    const z = -57.6 - row * 1.75;
    for (let x = -21 + (row % 2) * 0.7; x < 64; x += 1.42) {
      const chance = rand(),
        px = x + (rand() - 0.5) * 0.24;
      // Gardens with jacarandas between the houses.
      if (Math.sin(x * 0.42) > 0.72 || chance < 0.13) {
        if (chance < 0.6) plant(px, z, 1.4, 0.8, (b) => (chance < 0.3 ? jacaranda : oak)(b, rand, 0, 0, 0, 0.9 + rand() * 0.4));
        continue;
      }
      if (Math.abs(px - BRIDGE.x) < 1.2 && row < 2) continue;
      plant(px, z + (rand() - 0.5) * 0.3, 1.4, 0.9, (b) =>
        cottage(b, 0, 0, 0, 1.05 + rand() * 0.28, 0.85 + rand() * 0.85, 0.95, pastel[Math.floor(rand() * 8)], rand() < 0.8 ? clay : '#e8743f', rand)
      );
    }
  }
  // Trees and lamps along the riverside.
  for (let x = -12; x < 36; x += 1.9)
    if (Math.abs(x - BRIDGE.x) > 1)
      plant(x, -54.2, 1.3, 0.25, (b) => {
        if (Math.round(x / 1.9) % 2) return jacaranda(b, rand, 0, 0, 0, 0.72);
        b.drum(ink, 0, 0.5, 0, 0.02, 0.035, 1, 6);
        b.light(1);
        b.blob('#ffe9b0', 0, 1.05, 0, 0.075, 0.09, 0.075);
        b.light(0);
      });
  // The tram's rails.
  for (const s of [-1, 1]) for (let x = -12; x < 35; x += 5) tile(x + 2.5, -55.6, 0.54).box('#8d8274', 0, 0, s * 0.14, 5, 0.03, 0.035);
  bridge(tile);
  belem(tile(TOWER.x, TOWER.z, 0));

  // --- In the water: stacks, and boulders at the foot of the cliffs -----------------
  for (const [x, z, r, h] of STACKS) {
    stack(tile(x, z, 0), rand, 0, 0, r, h);
    shores.push({ x, z, r: r * 0.95, rock: true });
  }
  for (const z of BRIDGE.towers) shores.push({ x: BRIDGE.x, z, r: 0.95, rock: true });
  let boulders = 0;
  for (let i = 0; i < 4000 && boulders < 90; i++) {
    const x = -26 + rand() * 80,
      z = -31 + rand() * 38,
      d = land.distance(x, z);
    if (d < -0.45 || d > 0.35 || land.cliff(x, z) < 0.5 || !clear(x, z, 0.4)) continue;
    const r = 0.16 + rand() * 0.34;
    tile(x, z, 0).blob(stones[boulders++ % 4], 0, r * 0.35, 0, r * 1.3, r, r * 1.1, i, true);
    if (d < 0) shores.push({ x, z, r: r * 0.95, rock: true });
  }
}

// Lisbon's yellow tram, one small mesh that runs along the riverside.
export function tram() {
  const b = batch();
  b.box('#ffc21f', 0, 0.34, 0, 1.15, 0.34, 0.46);
  b.box(white, 0, 0.6, 0, 1.15, 0.24, 0.46);
  b.box('#7b4a2a', 0, 0.75, 0, 1.22, 0.07, 0.5);
  b.box(ink, 0, 0.13, 0, 0.9, 0.12, 0.36);
  b.light(1);
  for (let i = 0; i < 4; i++) b.box(ink, -0.41 + i * 0.27, 0.6, 0, 0.19, 0.17, 0.48);
  b.light(0);
  b.beam(ink, [0.1, 0.78, 0], [-0.3, 1.12, 0], 0.014);
  return b;
}
