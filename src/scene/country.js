import { CatmullRomCurve3, Color, Vector3 } from 'three';
import { TAU, batch, blue, clay, cream, darkWood, ink, leaves, random, red, stones, white, wood } from './build.js';
import { cypress, house, palm, parasol, shrub } from './props.js';
import { BRIDGE, HILLS, ROADS, STACKS, TOWER, smooth } from './layout.js';

// The mainland between the stops: its ground, and what gives each region its
// look. White villages and golden cliffs in the Algarve, cork oaks and wheat
// inland, windmills on the west coast, and Lisbon's hills, bridge and tram.
const AREA = { minX: -36, maxX: 84, minZ: -116, maxZ: 5 };
const CELL = 0.95;

const GRASS = ['#a9c84a', '#9bbd3f', '#b7d058'];
const SCHIST = ['#8a5f4e', '#a5735a', '#b98a68', '#cfa57c']; // the dark cliffs of the Alentejo
const CITY = ['#e9dfc8', '#e0d4ba', '#efe6d2'];
const QUAY = ['#e8dcc4', '#ddd0b6', '#efe5d0'];
const ROAD = ['#b9b3a8', '#b1aa9e'];

// Ground: a jittered grid whose points snap to the shoreline and to the edge of
// the sand, so both read as clean lines in spite of the large facets.
// `shade` holds what stands on it, [x, z, radius]: the ground darkens softly
// around each one, near or far, so nothing seems to float. All of it is baked
// into the colours, and costs nothing to draw.
function ground(tile, land, shade) {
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
      points.push({ x, z, d, y: land.height(x, z, d), dark: 0 });
    }
  for (const [x, z, r] of shade) {
    const reach = r + 0.9,
      i0 = Math.max(0, Math.floor((x - reach - AREA.minX) / CELL)),
      i1 = Math.min(nx, Math.ceil((x + reach - AREA.minX) / CELL)),
      j0 = Math.max(0, Math.floor((z - reach - AREA.minZ) / CELL)),
      j1 = Math.min(nz, Math.ceil((z + reach - AREA.minZ) / CELL));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const p = points[j * (nx + 1) + i];
        const k = 1 - smooth(Math.hypot(p.x - x, p.z - z), r * 0.5, reach);
        p.dark += (1 - p.dark) * k * 0.5;
      }
  }
  // The slope at each point, for a light that rolls over the hills, and how
  // sunken it is: hollows are a little darker than ridges.
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const p = points[j * (nx + 1) + i],
        w = points[j * (nx + 1) + Math.max(0, i - 1)],
        e = points[j * (nx + 1) + Math.min(nx, i + 1)],
        n = points[Math.max(0, j - 1) * (nx + 1) + i],
        s = points[Math.min(nz, j + 1) * (nx + 1) + i];
      const gx = (e.y - w.y) / (e.x - w.x),
        gz = (s.y - n.y) / (s.z - n.z),
        l = Math.hypot(gx, 1, gz);
      p.normal = [-gx / l, 1 / l, -gz / l];
      const hollow = Math.max(-0.12, Math.min(0.2, ((e.y + w.y + n.y + s.y) / 4 - p.y) * 0.7));
      p.shade = (1 - 0.42 * p.dark) * (1 - hollow);
    }

  function paint(a, b, c) {
    const d = (a.d + b.d + c.d) / 3,
      y = (a.y + b.y + c.y) / 3,
      x = (a.x + b.x + c.x) / 3,
      z = (a.z + b.z + c.z) / 3;
    const steep = Math.max(a.y, b.y, c.y) - Math.min(a.y, b.y, c.y);
    if (d < 0.02) return '#e2ae6c';
    // Cliffs: golden strata, from rust at the foot to pale sandstone.
    if (steep > 0.62 && land.cliff(x, z) > 0.4 && d < 2.4) 
      return (z < -17 && z > -50 ? SCHIST : stones)[Math.min(3, Math.floor(y * 1.35 + rand() * 1.1))];
    const pick = (colors) => colors[Math.floor(rand() * colors.length)];
    // Lisbon meets the river on a stone quay, not on a beach.
    if (z < -86 && x > -28 && x < 37.5 && d < 2.2) return pick(QUAY);
    if (d < 1.2) return rand() < 0.5 ? '#ffe2a0' : '#fbdb95';
    if (z < -90 && x < 36) {
      if (Math.abs(z + 93.6) < 0.75) return pick(ROAD);
      // Lawns along the river and in the gardens between the houses.
      return (z > -92.6 && Math.sin(x * 1.1 + 2) > -0.3) || Math.sin(x * 0.42) > 0.6 ? pick(GRASS) : pick(CITY);
    }
    return null; // meadow: see below
  }
  // Meadows melt from green to wheat: greener near the south coast, gold with
  // patches of ploughed earth in the Alentejo.
  const [green, lush, dry, olive, earth] = ['#a3cc42', '#7db63c', '#ecc95c', '#b9c44c', '#cf9358'].map((c) => new Color(c));
  function meadow({ x, z, y }) {
    const wave = Math.sin(x * 0.31 + 1.9 * Math.sin(z * 0.23)) + Math.sin(z * 0.47 + 1.4 * Math.sin(x * 0.19 + 2));
    const patch = Math.sin(x * 1.13 + 2 * Math.sin(z * 0.71)) * Math.sin(z * 0.97 + x * 0.3);
    const drier = smooth(wave * 0.5 + y * 0.045 + 1.05 - 1.75 * smooth(z, -19, -4), -0.1, 1.1);
    const plain = smooth(z, -53, -49) * smooth(-z, 17, 23);
    return new Color().lerpColors(green, lush, smooth(patch, -0.2, 0.9) * 0.8).lerp(olive, Math.min(1, drier * 1.6) * 0.8).lerp(dry, smooth(drier, 0.35, 1) * 0.9)
      .lerp(lush, plain * smooth(patch, 0.45, 0.8) * 0.55)
      .lerp(earth, plain * smooth(-patch, 0.4, 0.75) * 0.6);
  }
  const flat = new Color();
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const p = points[j * (nx + 1) + i],
        q = points[j * (nx + 1) + i + 1],
        r = points[(j + 1) * (nx + 1) + i + 1],
        s = points[(j + 1) * (nx + 1) + i];
      if (Math.max(p.d, q.d, r.d, s.d) < -0.05) continue;
      const b = tile(p.x, p.z);
      b.at(0, 0, 0);
      // Split each cell along its flatter diagonal.
      for (const t of Math.abs(p.y - r.y) < Math.abs(q.y - s.y) ? [[p, s, r], [p, r, q]] : [[p, s, q], [q, s, r]])
      {
        const color = paint(...t),
          tone = 0.965 + rand() * 0.07;
        // Cliffs keep their hard facets; the rest is smooth.
        const crisp = SCHIST.includes(color) || stones.includes(color);
        const tints = t.map((o) => {
          const c = color ? flat.set(color) : (o.meadow ??= meadow(o));
          // Wet sand where the waves reach.
          const k = o.shade * tone * (o.d < 0.05 ? 0.8 : 1);
          return [c.r * k, c.g * k * (1 + 0.04 * o.dark), c.b * k * (1 + 0.16 * o.dark)];
        });
        b.patch(
          t.map((o) => [o.x, o.y, o.z]),
          tints,
          crisp ? null : t.map((o) => o.normal)
        );
      }
    }
}

// Tufts of grass and wild flowers where the boat passes close: three blades
// each, lit like the ground they grow on.
const BLOOMS = ['#ff6a5c', '#ffd23f', '#fff6e0', '#c78bea'];
function tufts(tile, land, free) {
  const rand = random(3307),
    up = [[0, 1, 0], [0, 1, 0], [0, 1, 0]];
  const rgb = (hex) => new Color(hex).toArray();
  const roots = [rgb('#6f9f38'), rgb('#a59a45')],
    tips = [rgb('#bfdc62'), rgb('#f0d982')],
    blooms = BLOOMS.map(rgb);
  // [how many, west, east, north, south, how dry]
  for (const [n, x0, x1, z0, z1, dry] of [
    [1900, -20, 60, -9, 2, 0.15],
    [700, -20, -9, -52, -8, 0.8],
    [420, -28, 50, -93, -89.6, 0.1]
  ])
    for (let i = 0; i < n; i++) {
      const x = x0 + rand() * (x1 - x0),
        z = z0 + rand() * (z1 - z0),
        d = land.distance(x, z);
      if (d < 1.35 || !free(x, z)) continue;
      const y = land.height(x, z, d);
      if (Math.abs(land.height(x + 0.3, z) - y) + Math.abs(land.height(x, z + 0.3) - y) > 0.3) continue;
      const b = tile(x, z, y - 0.02),
        k = rand() < dry ? 1 : 0,
        size = 0.13 + rand() * 0.13,
        turn = rand() * TAU;
      b.sway(0.09);
      for (let j = 0; j < 3; j++) {
        const a = turn + j * 2.1,
          dx = Math.cos(a) * size * 0.34,
          dz = Math.sin(a) * size * 0.34;
        b.patch([[-dz * 0.45, 0, dx * 0.45], [dz * 0.45, 0, -dx * 0.45], [dx * 1.7, size * (0.8 + 0.2 * j), dz * 1.7]], [roots[k], roots[k], tips[k]], up);
      }
      if (i % 4 === 0) {
        const c = blooms[Math.floor(rand() * 4)],
          h = size * 1.15,
          r = 0.045;
        b.patch([[-r, h, 0], [r, h, 0], [0, h + r * 1.7, 0]], [c, c, c], up);
        b.patch([[-r, h, 0], [r, h, 0], [0, h - r, r]], [c, c, c], up);
      }
      b.sway(0);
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
  b.sway(0.012);
  b.leaf(leaves[0], x, y + s * 0.85, z, s * 0.62, s * 0.42, s * 0.56, rand() * 3);
  b.leaf(leaves[1], x - s * 0.2, y + s * 1.05, z + s * 0.12, s * 0.42, s * 0.32, s * 0.4, rand() * 3);
  b.sway(0);
}
function pine(b, rand, x, y, z, s) {
  b.drum(wood, x, y + s * 0.6, z, s * 0.05, s * 0.09, s * 1.3, 6);
  b.sway(0.012);
  b.leaf('#2b7f4c', x, y + s * 1.3, z, s * 0.7, s * 0.24, s * 0.66, rand() * 3);
  b.leaf(leaves[1], x + s * 0.08, y + s * 1.42, z + s * 0.05, s * 0.48, s * 0.18, s * 0.46, rand() * 3);
  b.sway(0);
}
function jacaranda(b, rand, x, y, z, s) {
  b.drum(darkWood, x, y + s * 0.35, z, s * 0.06, s * 0.1, s * 0.8, 6);
  b.sway(0.012);
  b.leaf('#8f6bd1', x, y + s * 0.95, z, s * 0.55, s * 0.42, s * 0.52, rand() * 3);
  b.leaf('#b08cea', x - s * 0.16, y + s * 1.12, z + s * 0.14, s * 0.38, s * 0.3, s * 0.36, rand() * 3);
  b.sway(0);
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
  [-14.8, -42.6],
  [-18.4, -12.4]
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
  b.box(paint, 0, deck, (north + south) / 2, 1.05, 0.22, length);
  b.box('#4b4f5c', 0, deck + 0.105, (north + south) / 2, 0.82, 0.03, length);
  // The truss under the deck, from one bank to the other.
  for (const s of [-1, 1]) {
    b.box(dark, s * 0.46, deck - 0.62, (north + south) / 2, 0.08, 0.08, length);
    for (let z = north, i = 0; z < south - 0.5; z += 0.75, i++)
      b.beam(dark, [s * 0.46, deck - (i % 2 ? 0.1 : 0.62), z], [s * 0.46, deck - (i % 2 ? 0.62 : 0.1), z + 0.75], 0.03, 4);
  }
  for (const z of towers) {
    b.drum('#d9c7a4', 0, 0.2, z, 0.85, 1, 1.1, 10);
    for (const s of [-1, 1]) b.box(paint, s * 0.6, top / 2 + 0.3, z, 0.26, top - 0.5, 0.38);
    for (const y of [2.6, 5.2, 8, 13.2, top - 0.3]) b.box(paint, 0, y, z, 1.3, 0.2, 0.22);
    for (const [y0, y1] of [
      [2.8, 5],
      [5.4, 7.8],
      [10.8, 13],
      [13.4, top - 0.5]
    ])
      for (const s of [-1, 1]) b.beam(paint, [-0.55 * s, y0, z], [0.55 * s, y1, z], 0.045);
    b.light(1);
    for (const s of [-1, 1]) b.box(red, s * 0.6, top + 0.1, z, 0.12, 0.12, 0.12);
    b.light(0);
  }
  // Main cables, hangers and the lamps along the deck.
  const [tn, ts] = towers;
  const spans = [
    [tn - 10.5, deck + 0.1, tn, top, 0.5],
    [tn, top, ts, top, 6.6],
    [ts, top, ts + 10.5, deck + 0.1, 0.5]
  ];
  for (const s of [-1, 1])
    for (const [z0, y0, z1, y1, sag] of spans) {
      const n = sag > 1 ? 18 : 12;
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
  // Its piers on both banks: a heavy one where the cables are anchored, and an
  // abutment where the deck meets the hill.
  const pale = '#d9c7a4';
  for (const z of [north + 3, north + 6.6, tn - 7, ts + 7, south - 3])
    for (const side of [-1, 1]) b.box(pale, side * 0.34, deck / 2 - 0.45, z, 0.26, deck - 0.7, 0.42);
  for (const z of [tn - 10.5, ts + 10.5]) {
    b.box(pale, 0, deck / 2 - 0.35, z, 1.5, deck - 0.5, 1.1);
    b.box('#efe0bf', 0, deck - 0.05, z, 1.62, 0.34, 1.2);
  }
  for (const z of [north, south]) b.box(pale, 0, deck - 2.1, z, 1.5, 4, 1.3);
  // The road goes on over the hills, with its white edges and lamps.
  for (const line of ROADS) {
    const bends = new CatmullRomCurve3(line.map(([rx, rz, ry]) => new Vector3(rx, ry, rz)), false, 'centripetal');
    const points = bends.getSpacedPoints(Math.round(bends.getLength() / 0.8));
    for (let i = 1; i < points.length; i++) {
      const p = points[i - 1],
        q = points[i];
      const turn = Math.atan2(q.x - p.x, q.z - p.z),
        far = p.distanceTo(q),
        slope = -Math.asin((q.y - p.y) / far);
      const c = tile((p.x + q.x) / 2, (p.z + q.z) / 2, (p.y + q.y) / 2);
      c.box('#e9dfc8', 0, -0.06, 0, 1.06, 0.3, far + 0.12, slope, turn);
      c.box('#4b4f5c', 0, 0.1, 0, 0.84, 0.03, far + 0.1, slope, turn);
      if (i % 3) continue;
      c.light(1);
      c.box('#ffe9b0', 0.5 * Math.cos(turn), 0.2, -0.5 * Math.sin(turn), 0.07, 0.1, 0.07);
      c.light(0);
    }
  }
}

// Cristo Rei, on the south bank, facing the city.
function christ(b) {
  const stone = '#f0dfba';
  for (const x of [-0.34, 0.34]) for (const z of [-0.28, 0.28]) b.box(stone, x, 1.95, z, 0.22, 4.1, 0.22);
  b.box(stone, 0, 4.02, 0, 1.1, 0.16, 0.96);
  b.box('#d9c193', 0, 0.02, 0, 1.5, 0.3, 1.3);
  b.drum(white, 0, 4.8, 0, 0.17, 0.3, 1.4, 8);
  b.box(white, 0, 5.25, 0, 0.2, 0.19, 1.8);
  b.blob(white, 0, 5.66, 0, 0.16, 0.19, 0.16);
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

// Castelo de São Jorge, on its hill.
function castle(b) {
  const wall = '#dfb98a',
    pale = '#f0d3a4';
  b.box(wall, 0, 0.7, 0, 5.2, 2.6, 2.6);
  for (const [x, z, h] of [[-2.6, 1.3, 3.2], [2.6, 1.3, 3.2], [-0.9, 1.35, 2.9], [0.9, 1.35, 2.9], [-2.6, -1.3, 3.6], [2.6, -1.3, 3.4], [0, -1, 4.4]]) {
    b.box(pale, x, h / 2 - 0.2, z, 0.95, h + 0.6, 0.95);
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.box(pale, x + s * 0.34, h + 0.24, z + t * 0.34, 0.26, 0.3, 0.26);
  }
  for (let x = -2; x <= 2; x += 0.5) b.box(pale, x, 2.14, 1.25, 0.26, 0.3, 0.2);
  b.light(1);
  for (const x of [-1.75, 1.75]) b.box(ink, x, 1.2, 1.32, 0.18, 0.5, 0.04);
  b.light(0);
  b.box(wood, 0, 0.75, 1.33, 0.75, 1.3, 0.06);
  b.drum(ink, 0, 5.3, -1, 0.025, 0.03, 1.6, 6);
  b.face('#1f9d55', [0.02, 6.05, -1], [0.02, 5.5, -1], [0.4, 5.48, -0.95], [0.4, 6.03, -0.95]);
  b.face(red, [0.4, 6.03, -0.95], [0.4, 5.48, -0.95], [1, 5.45, -0.9], [1, 6, -0.9]);
}
// A white basilica with a dome and two bell towers (Estrela).
function basilica(b) {
  b.box(white, 0, 1.2, 0, 2.9, 3.4, 2.4);
  b.box(cream, 0, 2.95, 0, 3.05, 0.14, 2.55);
  b.drum(white, 0, 3.4, -0.2, 0.92, 0.98, 1, 12);
  b.drum(cream, 0, 3.95, -0.2, 1.06, 1.06, 0.12, 12);
  b.blob('#f3e3c0', 0, 4.1, -0.2, 0.98, 1.15, 0.98, 0.2, true);
  b.drum(white, 0, 5.3, -0.2, 0.16, 0.2, 0.5, 8);
  for (const s of [-1, 1]) {
    b.box(white, s * 1.3, 2.1, 1.05, 0.72, 4.4, 0.72);
    b.drum(cream, s * 1.3, 4.6, 1.05, 0.04, 0.5, 0.7, 4, 0, Math.PI / 4);
    b.light(1);
    b.box(ink, s * 1.3, 3.75, 1.43, 0.24, 0.5, 0.03);
    b.light(0);
  }
  b.light(1);
  b.box(ink, 0, 1.9, 1.22, 0.5, 0.75, 0.04);
  b.light(0);
  b.box(wood, 0, 0.6, 1.22, 0.55, 1.1, 0.05);
}
// Praça do Comércio: yellow arcades on both sides of the triumphal arch.
function square(b) {
  const yellow = '#ffcf5c';
  for (const s of [-1, 1]) {
    b.box(yellow, s * 2.55, 0.9, 0, 3.3, 1.9, 1.3);
    b.box(clay, s * 2.55, 1.93, 0, 3.45, 0.2, 1.45);
    for (let i = 0; i < 6; i++) {
      const x = s * (1.17 + i * 0.55);
      b.box(white, x, 0.4, 0.67, 0.36, 0.72, 0.03);
      b.box('#6d5a7a', x, 0.36, 0.685, 0.25, 0.6, 0.03);
      b.light(i % 3 ? 0.9 : 0);
      b.box(ink, x, 1.3, 0.67, 0.18, 0.36, 0.03);
      b.light(0);
    }
  }
  for (const s of [-1, 1]) b.box(white, s * 0.62, 1.1, 0, 0.46, 2.3, 1.1);
  b.box(white, 0, 2.35, 0, 1.8, 0.62, 1.15);
  b.box(cream, 0, 2.72, 0, 1.95, 0.12, 1.25);
  b.blob(cream, 0, 3.05, 0.1, 0.42, 0.4, 0.26);
  for (const s of [-1, 1]) b.blob(cream, s * 0.55, 2.92, 0.1, 0.22, 0.26, 0.2);
}
// The cathedral (Sé), with its two square towers.
function cathedral(b) {
  const stone = '#ead9b8';
  b.box(stone, 0, 1.1, -0.7, 1.9, 3, 2.6);
  for (const s of [-1, 1]) {
    b.box(stone, s * 0.98, 1.7, 0.6, 0.95, 4.4, 0.95);
    for (const t of [-1, 1]) for (const u of [-1, 1]) b.box(cream, s * 0.98 + t * 0.35, 4.05, 0.6 + u * 0.35, 0.22, 0.34, 0.22);
    b.light(0.9);
    b.box(ink, s * 0.98, 3.1, 1.08, 0.22, 0.55, 0.03);
    b.light(0);
  }
  b.light(1);
  b.drum('#ffd98a', 0, 2, 0.62, 0.4, 0.4, 0.05, 12, Math.PI / 2);
  b.light(0);
  b.box(wood, 0, 0.6, 0.62, 0.6, 1.2, 0.05);
}
// Padrão dos Descobrimentos: a stone prow over the river.
function discoveries(b) {
  const stone = '#f4ead6';
  b.box(stone, 0, 1.9, -0.3, 0.75, 3.8, 1.2);
  b.face(stone, [-0.37, 0, 0.3], [0.37, 0, 0.3], [0.05, 1.5, 1.6], [-0.05, 1.5, 1.6]);
  for (const s of [-1, 1]) {
    b.face('#e3d5ba', [s * 0.37, 3.4, 0.3], [s * 0.37, 0, 0.3], [s * 0.05, 1.5, 1.6]);
    b.face(stone, [s * 0.38, 3.8, 0.31], [s * 0.38, 1.4, 0.31], [s * 0.1, 1.9, 1.2]);
  }
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.box('#d8c6a4', s * 0.34, 0.5 + i * 0.22, 0.15 + i * 0.26, 0.12, 0.42, 0.14);
}
const MONUMENTS = [
  [37.5, -103.5, 3.4, castle],
  [6.5, -100.5, 2, basilica],
  [26, -99, 1.8, cathedral],
  [0, -91.2, 4.4, square],
  [-20.5, -91.6, 1.3, discoveries]
];

// --- The Alentejo ------------------------------------------------------------
// The Roman temple of Évora: a granite podium and what is left of its columns.
function temple(b) {
  const granite = '#cfc3ae',
    marble = '#f3ead8';
  b.box(granite, 0, 0.1, 0, 3.7, 1.3, 2.5);
  b.box(marble, 0, 0.78, 0, 3.8, 0.1, 2.6);
  const columns = [];
  for (let i = 0; i < 6; i++) columns.push([-1.55 + i * 0.62, -1]);
  for (let i = 1; i < 4; i++) columns.push([-1.55, -1 + i * 0.62], [1.55, -1 + i * 0.62]);
  for (const [x, z] of columns) {
    b.drum(granite, x, 1.6, z, 0.12, 0.145, 1.6, 8);
    b.box(marble, x, 2.45, z, 0.34, 0.16, 0.34);
  }
  b.box(granite, 0, 2.63, -1, 3.45, 0.2, 0.36);
  for (const s of [-1, 1]) b.box(granite, s * 1.55, 2.63, -0.32, 0.36, 0.2, 1.4);
  b.drum(granite, 0.5, 0.98, 0.9, 0.14, 0.14, 0.7, 8, Math.PI / 2, 1.1);
}
// A walled village on its hill (Monsaraz): white houses in the lee of a keep.
function hilltown(b, rand) {
  const slate = '#a98d74',
    pale = '#c4a88b';
  for (let i = 0; i < 9; i++) {
    const a = 2.1 + i * 0.52,
      next = a + 0.52;
    const x = (3 * Math.sin(a) + 3 * Math.sin(next)) / 2,
      z = (2.3 * Math.cos(a) + 2.3 * Math.cos(next)) / 2;
    b.box(slate, x, 0.15, z, 1.75, 1.3, 0.34, 0, Math.atan2(2.3 * (Math.cos(a) - Math.cos(next)), 3 * (Math.sin(next) - Math.sin(a))));
    if (i % 2 === 0) b.drum(pale, 3 * Math.sin(a), 0.4, 2.3 * Math.cos(a), 0.5, 0.56, 1.9, 8);
  }
  b.box(pale, 1.5, 1.6, -0.9, 1.35, 3.8, 1.35);
  for (const s of [-1, 1]) for (const t of [-1, 1]) b.box(pale, 1.5 + s * 0.52, 3.65, -0.9 + t * 0.52, 0.32, 0.36, 0.32);
  for (const [x, z, h] of [[-1.7, 0.7, 0.8], [-0.4, 1.1, 0.7], [0.9, 0.8, 0.85], [-1.1, -0.6, 1.1], [0.2, -0.4, 1.2], [2.1, 0.6, 0.7]]) cottage(b, x, 0, z, 1.1, h, 0.85, white, clay, rand);
  b.box(white, -1.9, 1.2, -1.2, 0.6, 2.8, 0.6);
  b.drum(clay, -1.9, 2.8, -1.2, 0.02, 0.48, 0.5, 4, 0, Math.PI / 4);
}
// A whitewashed church with a blue band, by the river mouth.
function chapel(b) {
  b.box(white, 0, 0.75, 0, 1.15, 1.9, 2);
  for (const s of [-1, 1]) b.box(clay, s * 0.31, 1.86, 0, 0.78, 0.08, 2.15, 0, 0, -s * 0.5);
  b.box(white, 0, 1.15, 1, 1.25, 2.6, 0.24);
  b.box(blue, 0, 0.05, 0.02, 1.2, 0.3, 2.3);
  b.box(white, 0, 2.65, 1, 0.5, 0.62, 0.24);
  b.box(ink, 0, 2.65, 1.125, 0.2, 0.34, 0.02);
  b.drum(clay, 0, 3.05, 1, 0.02, 0.36, 0.24, 4, 0, Math.PI / 4);
  b.light(1);
  b.drum('#ffd98a', 0, 1.6, 1.13, 0.16, 0.16, 0.04, 10, Math.PI / 2);
  b.light(0);
  b.box(blue, 0, 0.45, 1.13, 0.36, 0.85, 0.04);
}
// A farmhouse: long, low, white and blue, with one enormous chimney.
function farm(b, rand) {
  cottage(b, 0, 0, 0, 3, 0.72, 1.1, white, clay, rand, blue);
  b.box(white, 0.8, 0.9, -0.2, 0.62, 1.7, 0.42);
  b.box(blue, 0.8, 1.72, -0.2, 0.68, 0.1, 0.48);
}
// A stork on its nest.
function stork(b, y, turn = 0) {
  b.drum('#8a6240', 0, y, 0, 0.42, 0.26, 0.22, 9);
  const c = Math.cos(turn),
    s = Math.sin(turn);
  const at = (u, v) => [u * c, v, u * s];
  for (const k of [-0.04, 0.05]) b.beam('#e8502f', [k * s, y + 0.1, k * c], [k * s, y + 0.5, k * c], 0.016);
  const [bx, by, bz] = at(0, y + 0.6);
  b.blob(white, bx, by, bz, 0.25, 0.14, 0.12, -turn);
  const [tx, ty, tz] = at(-0.24, y + 0.56);
  b.blob(ink, tx, ty, tz, 0.15, 0.08, 0.09, -turn);
  b.beam(white, at(0.18, y + 0.64), at(0.3, y + 0.95), 0.04);
  b.blob(white, ...at(0.32, y + 0.98), 0.08, 0.07, 0.07, -turn);
  b.beam('#e8502f', at(0.36, y + 0.97), at(0.62, y + 0.9), 0.02);
}
function sheep(b, rand) {
  const turn = rand() * TAU;
  b.blob('#fff6e4', 0, 0.2, 0, 0.21, 0.16, 0.15, turn, true);
  b.blob('#4a3a34', 0.2 * Math.cos(turn), 0.26, -0.2 * Math.sin(turn), 0.08, 0.08, 0.07, turn);
}
const [TEMPLE, TOWN] = HILLS;
const ALENTEJO = [
  [TEMPLE[0], TEMPLE[1], 2.2, temple],
  [TOWN[0], TOWN[1], 3.6, hilltown],
  [-17.4, -33, 1.2, chapel],
  [-11, -23.6, 2, farm]
];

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
  const rand = random(90210);
  const taken = [...stops, ...[...MONUMENTS, ...ALENTEJO].map(([x, z, radius]) => ({ x, z, radius }))];
  const shade = taken.map(({ x, z, radius }) => [x, z, radius * 0.8]); // what darkens the ground around it
  const clear = (x, z, gap) => taken.every((s) => Math.hypot(s.x - x, s.z - z) > s.radius + gap) && land.road(x, z).away > 0.75 + gap;
  // Places something on land: skips it where there is no room.
  function plant(x, z, inland, gap, draw) {
    const d = land.distance(x, z);
    if (d < inland || !clear(x, z, gap)) return false;
    const y = land.height(x, z, d);
    draw(tile(x, z, y), y);
    shade.push([x, z, Math.max(0.3, gap * 0.8)]);
    return true;
  }
  const scatter = (n, x0, x1, z0, z1, inland, gap, draw) => {
    for (let i = 0; i < n; i++) {
      const x = x0 + rand() * (x1 - x0),
        z = z0 + rand() * (z1 - z0);
      // Far inland, behind the serra, hardly anything is ever in view.
      if (x > 22 && z < -20 && z > -64 && i % 5) continue;
      plant(x, z, inland, gap, draw);
    }
  };

  // --- Algarve: white villages with coloured trims, palms and parasols -------
  const trims = [blue, '#f0b52d', blue, '#0a8f8c'];
  for (const [cx, cz, n] of [
    [38.5, -6.4, 9],
    [20.5, -6.4, 10],
    [13, -5.6, 7],
    [5.5, -6.8, 8],
    [-9.5, -6.4, 5],
    [47, -5.5, 7],
    [56, -5, 7]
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

  // --- Alentejo: a white village at the mouth of the Mira, a temple, a walled
  // town, vineyards, sheep under the cork oaks and storks on the sea stacks -----
  for (const [x, z, , draw] of ALENTEJO) draw(tile(x, z, land.height(x, z)), rand);
  for (const [n, x0, x1, z0, z1] of [[15, -17.5, -9.5, -35.6, -32.2], [4, -18.6, -15, -26.6, -24.6]]) {
    const placed = [];
    for (let i = 0; i < n * 9 && placed.length < n; i++) {
      const x = x0 + rand() * (x1 - x0),
        z = z0 + rand() * (z1 - z0);
      if (placed.some(([px, pz]) => Math.abs(px - x) < 1.4 && Math.abs(pz - z) < 1.15)) continue;
      if (plant(x, z, 0.9, 0.35, (b) => cottage(b, 0, 0, 0, 0.95 + rand() * 0.3, 0.55 + rand() * 0.25, 0.8, white, clay, rand, placed.length % 3 ? blue : '#f0b52d'))) placed.push([x, z]);
    }
  }
  for (let row = 0; row < 8; row++)
    for (let x = -12.6; x < -6; x += 0.62)
      plant(x, -27.4 + row * 0.42, 1, 0.1, (b) => b.box(row % 2 ? '#5f8f33' : '#6f9f3a', 0, 0.17, 0, 0.5, 0.34, 0.17, 0, (rand() - 0.5) * 0.3));
  scatter(18, -19.5, -13, -27, -24, 1.2, 0.2, (b) => sheep(b, rand));
  scatter(16, -19.6, -12, -48, -45, 1.2, 0.2, (b) => sheep(b, rand));
  scatter(56, -19.5, 4, -54, -18, 1.4, 0.35, (b) => oak(b, rand, 0, 0, 0, 0.8 + rand() * 0.45));
  STACKS.filter(([, z]) => z < -15).forEach(([x, z, , h], i) => stork(tile(x, z, 0), h + 0.22, i * 2.2));

  // --- Inland: cork oaks, pines and cypresses over the wheat ------------------
  scatter(250, -18, 66, -71, -8, 1.8, 0.4, (b) => oak(b, rand, 0, 0, 0, 0.75 + rand() * 0.5));
  scatter(34, -19, 60, -72, -66, 1.5, 0.4, (b) => pine(b, rand, 0, 0, 0, 0.7 + rand() * 0.4));
  scatter(28, -18, 60, -64, -10, 2, 0.5, (b) => cypress(b, 0, 0, 0, 1.3 + rand() * 0.6));
  scatter(80, -19, 60, -56, -13, 3, 0.5, (b) => b.drum('#f0d27c', 0, 0.16, 0, 0.17, 0.17, 0.34, 9, Math.PI / 2, rand() * 3));
  for (const [x, z] of MILLS) windmill(tile(x, z, land.height(x, z)));
  capeLight(tile(CAPE.x, CAPE.z, land.height(CAPE.x, CAPE.z)));
  // A few white farmhouses with a blue band.
  scatter(16, -12, 56, -63, -13, 3, 1, (b) => cottage(b, 0, 0, 0, 1.5, 0.62, 0.85, white, clay, rand, blue));

  // The Serra de Monchique, green behind the Algarve.
  scatter(150, 2, 62, -21, -8, 3, 0.3, (b) => shrub(b, rand, 0, -0.06, 0, 0.2 + rand() * 0.34));
  scatter(46, 4, 62, -20, -9, 3, 0.4, (b) => pine(b, rand, 0, 0, 0, 0.75 + rand() * 0.45));

  // --- Almada, on the south bank -----------------------------------------------
  scatter(34, 0, 52, -72, -68.5, 1.1, 0.6, (b) => cottage(b, 0, 0, 0, 0.9 + rand() * 0.3, 0.5 + rand() * 0.3, 0.75, rand() < 0.6 ? white : '#f7dfae', clay, rand));
  christ(tile(-9.5, -70.4, land.height(-9.5, -70.4)));

  // --- Lisbon: pastel rows climbing the hills behind the river --------------------
  const pastel = [white, '#f9d9a0', '#f6b9a2', '#ffe9b8', '#a9d3dc', '#f3c6cf', '#fdf0d2', '#f2a65e'];
  for (let row = 0; row < 11; row++) {
    const z = -95.6 - row * 1.75;
    for (let x = -30 + (row % 2) * 0.7; x < 78; x += 1.42) {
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
  for (let x = -26; x < 60; x += 1.9)
    if (Math.abs(x - BRIDGE.x) > 1)
      plant(x, -92.2, 1.3, 0.25, (b) => {
        if (Math.round(x / 1.9) % 2) return jacaranda(b, rand, 0, 0, 0, 0.72);
        b.drum(ink, 0, 0.5, 0, 0.02, 0.035, 1, 6);
        b.light(1);
        b.blob('#ffe9b0', 0, 1.05, 0, 0.075, 0.09, 0.075);
        b.light(0);
      });
  // The tram's rails.
  for (const s of [-1, 1]) for (let x = -24; x < 35; x += 5) tile(x + 2.5, -93.6, 0.54).box('#8d8274', 0, 0, s * 0.14, 5, 0.03, 0.035);
  for (const [x, z, , draw] of MONUMENTS) draw(tile(x, z, land.height(x, z)));
  bridge(tile);
  belem(tile(TOWER.x, TOWER.z, 0));

  // --- In the water: stacks, and boulders at the foot of the cliffs -----------------
  for (const [x, z, r, h] of STACKS) {
    stack(tile(x, z, 0), rand, 0, 0, r, h);
    shores.push({ x, z, r: r * 0.95, rock: true });
  }
  for (const z of BRIDGE.towers) shores.push({ x: BRIDGE.x, z, r: 0.95, rock: true });
  let boulders = 0;
  for (let i = 0; i < 8500 && boulders < 160; i++) {
    const x = -26 + rand() * 80,
      z = -69 + rand() * 76,
      d = land.distance(x, z);
    if (d < -0.45 || d > 0.35 || land.cliff(x, z) < 0.5 || !clear(x, z, 0.4)) continue;
    const r = 0.16 + rand() * 0.34;
    tile(x, z, 0).blob(stones[boulders++ % 4], 0, r * 0.35, 0, r * 1.3, r, r * 1.1, i, true);
    if (d < 0) shores.push({ x, z, r: r * 0.95, rock: true });
  }
  tufts(tile, land, (x, z) => clear(x, z, 0.1) && Math.abs(z + 93.6) > 0.9);
  ground(tile, land, shade);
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
