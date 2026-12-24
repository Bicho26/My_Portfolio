import { TAU, batch, blue, clay, clamp, cream, darkWood, ink, leaves, random, red, smooth, stones, white, wood } from './build.js';
import { cypress, lighthouse, palm, parasol, shrub } from './props.js';
import { clockSchool, fort, hackathon, pavilion, workshop } from './landmarks.js';
import { BRIDGE, EDGE, PLACES, beach, cliff, ground, inland, quayAt, shore, southHeight, southShore } from './route.js';

// Builds the whole coast, in slices along x, so that only the slices near the
// camera are drawn. Runs in a worker (see worker.js) and returns typed arrays.
export const SLICE = 16;

const GRASS = ['#a4c65a', '#94b94a', '#b3cf66'];
const DRY = ['#dcc06a', '#cfae5c', '#e6cd7c', '#b9b45c'];
const SCRUB = ['#a9a35a', '#97994f', '#bda968'];
const CITY = ['#d9cdb6', '#cfc1a8', '#e2d7c0'];
const PAVED = ['#e8d9b8', '#e0cfab', '#eee0c2'];
const PASTEL = ['#fff4e0', '#ffd98f', '#f5a98c', '#ffe6b0', '#93c9d6', '#f0b6c2', '#fff0d2', '#f09650', '#bcd9b0'];

export function buildCoast() {
  const slices = new Map();
  const slice = (x) => {
    const key = Math.floor(x / SLICE);
    if (!slices.has(key)) slices.set(key, batch());
    return slices.get(key);
  };
  // A batch whose origin is on the ground at (x, v inland).
  const on = (x, v, lift = 0, scale = 1, turn = 0) => {
    const b = slice(x);
    b.at(x, ground(x, v) + lift, shore(x) - v, scale, turn);
    return b;
  };
  const placed = []; // [x, v, radius]: what is taken
  const free = (x, v, r) => placed.every(([a, b, c]) => Math.abs(a - x) > c + r || Math.abs(b - v) > c + r || Math.hypot(a - x, b - v) > c + r);
  for (const p of Object.values(PLACES)) if (p.v) placed.push([p.x, p.v, p.r]);

  const rand = random(4711);
  const pick = (list) => list[Math.floor(rand() * list.length)];

  land();
  south();
  algarve();
  cave();
  cape();
  lisbon();
  bridge();
  farBridge();

  // --- The ground ------------------------------------------------------------------
  // Rows that follow the shoreline: under water, sand, the cliff in strata, and
  // then ever larger steps up to the hills. No row, and no edge, is ever in view
  // from the back: the land simply fades into the sky.
  function land() {
    const steps = [0, 0.9, 2, 3.4, 5, 6.8, 8.8, 11, 13.6, 16.6, 20, 24, 29, 35, 42, 52];
    for (const [from, to] of [[-84, 188], [218, 500]]) {
      let before = null;
      for (let x = from; x <= to; x += x > 440 ? 2.4 : 1.15) {
        const column = [];
        const sand = beach(x),
          high = ground(x, sand + EDGE);
        const add = (v, y, kind) => {
          const j = kind === 'cliff' ? 0.26 * clamp(cliff(x) - 1) : 0;
          const px = x + (kind === 'land' ? (rand() - 0.5) * 0.7 : 0);
          column.push({ x: px, v, y, kind, z: shore(px) - v + (rand() - 0.5) * 2 * j });
        };
        add(-0.9, -0.9, 'sea');
        add(0, -0.02, 'sand');
        add(sand * 0.55, 0.22 * clamp(sand), 'sand');
        add(sand, 0.35 * clamp(sand * 2), 'sand');
        for (const [k, l] of [[0.22, 0.3], [0.42, 0.55], [0.66, 0.78], [0.86, 0.93]]) add(sand + EDGE * k * clamp(cliff(x) / 5, 0.12, 1), high * l + (cliff(x) > 2 ? 0.22 * Math.sin(x * 0.9 + k * 9) : 0), 'cliff');
        for (const s of steps) {
          const v = sand + EDGE + s * (1 + 0.04 * (rand() - 0.5));
          add(v, ground(x, v) + (s > 6 ? (rand() - 0.5) * 0.24 : 0), 'land');
        }
        if (before) {
          const b = slice(x - 0.5);
          b.at(0, 0, 0);
          const at = (p) => [p.x, p.y, p.z];
          for (let i = 1; i < column.length; i++) {
            const p = before[i - 1], q = column[i - 1], r = column[i], s = before[i];
            const whole = [r.kind, q.kind].includes('cliff') ? paint([p, q, r], i) : null; // strata run level
            for (const t of (i + (x * 3 | 0)) % 2 ? [[p, q, r], [p, r, s]] : [[p, q, s], [q, r, s]]) b.face(whole ?? paint(t), ...t.map(at));
          }
        }
        before = column;
      }
    }
    // Two ranges of hills far behind, pale with distance.
    for (const [from, to, z, base, color] of [[-130, 176, -74, 13, '#7fa06a'], [-140, 176, -96, 20, '#86a08a'], [214, 540, -78, 15, '#8b8f78'], [214, 540, -100, 19, '#8a94a0']]) {
      const top = (x) => base * (0.72 + 0.2 * Math.sin(x * 0.043 + z) + 0.14 * Math.sin(x * 0.11 + 1)) * smooth(x, from, from + 20) * (1 - smooth(x, to - 40, to)) - 1;
      for (let x = from; x < to; x += 7) {
        const b = slice(x);
        b.at(0, 0, 0);
        b.face(color, [x, -1, z], [x + 7, -1, z], [x + 7, top(x + 7), z - 6], [x, top(x), z - 6]);
      }
    }
  }
  function paint(points, row = 0) {
    const x = (points[0].x + points[1].x + points[2].x) / 3,
      v = (points[0].v + points[1].v + points[2].v) / 3,
      y = (points[0].y + points[1].y + points[2].y) / 3;
    const kinds = points.map((p) => p.kind);
    if (kinds.includes('sea')) return quayAt(x) > 0.5 ? '#8f8573' : '#d9b277';
    if (kinds.every((k) => k === 'sand')) return rand() < 0.5 ? '#ffe3a8' : '#f8d898';
    if (kinds.includes('cliff')) {
      if (quayAt(x) > 0.5) return rand() < 0.5 ? '#cbbb98' : '#d8c8a4';
      if (cliff(x) < 1.2) return pick(['#f0d291', '#e4c27c']);
      // Golden limestone in Benagil; greyer and darker towards the cape.
      const layer = (row + (rand() < 0.22 ? 1 : 0) + (Math.sin(x * 0.23) > 0.3 ? 1 : 0)) & 3;
      return x > 150 ? ['#a5765a', '#c39468', '#8f6a58', '#d1a877'][layer] : ['#e39a4e', '#f2bd74', '#cf7f43', '#f7d08c'][layer];
    }
    const d = v - beach(x) - EDGE;
    if (x > 218) {
      // Lawns around the landmarks on the hills, rock where they are steep.
      for (const p of [PLACES.tecnico, PLACES.castle])
        if (Math.hypot(x - p.x, v - p.v) < p.r + 4.4 && d > 2.4) return Math.max(...points.map((q) => q.y)) - Math.min(...points.map((q) => q.y)) > 1.5 && p === PLACES.castle ? pick(['#b99b74', '#c6a980', '#a98d69']) : pick(['#7da352', '#8bb05b', '#73984b']);
      if (d < 4.2) return pick(PAVED);
      const garden = Math.sin(x * 0.31) + Math.sin(v * 0.7 + x * 0.12);
      return garden > 0.95 ? pick(GRASS) : pick(CITY);
    }
    if (quayAt(x) > 0.5 && d < 6) return pick(PAVED);
    if (x > 146) return pick(SCRUB);
    if (d < 1.2 && cliff(x) > 3) return pick(['#c9b45e', '#b9b05a']);
    // Fields in patches: pasture, dry grass, vineyards.
    const cell = Math.sin(Math.floor(x / 5.5 + Math.sin(v * 0.3)) * 12.99 + Math.floor(v / 5) * 78.23) * 43758.5;
    const chance = cell - Math.floor(cell);
    return chance < 0.58 ? pick(GRASS) : pick(DRY);
  }

  function south() {
    const steps = [-0.8, 0, 0.7, 1.6, 2.8, 4.4, 6.4, 9, 12.5, 17, 24, 34];
    let before = null;
    for (let x = 226; x <= 500; x += x < 300 ? 1.7 : 3.4) {
      const column = steps.map((v) => ({ x, v, y: v <= 0 ? v * 0.9 : southHeight(x, v) + (rand() - 0.5) * 0.3, z: southShore(x) + v }));
      if (before) {
        const b = slice(x - 1);
        b.at(0, 0, 0);
        for (let i = 1; i < column.length; i++) {
          const p = before[i - 1], q = column[i - 1], r = column[i], s = before[i];
          for (const t of [[p, q, r], [p, r, s]]) b.face(i < 3 ? '#c8b088' : pick(i < 7 ? SCRUB : GRASS), ...t.map((o) => [o.x, o.y, o.z]));
        }
      }
      before = column;
    }
    // Almada's houses and pines, and Cristo Rei watching over the bridge.
    const spots = [];
    for (let i = 0; i < 260 && spots.length < 80; i++) {
      const x = 246 + rand() * 60, v = 2.5 + rand() * 15;
      if (Math.abs(x - BRIDGE.x) < 2.4 || Math.hypot(x - 281, v - 7) < 4 || spots.some(([a, c]) => Math.hypot(a - x, c - v) < 1.7)) continue;
      spots.push([x, v]);
      const b = slice(x);
      b.at(x, southHeight(x, v), southShore(x) + v, 1, Math.PI);
      if (rand() < 0.62) cottage(b, 1 + rand() * 0.4, 0.8 + rand() * 0.6, 0.9, pick(PASTEL));
      else pine(b, 0.9 + rand() * 0.5);
    }
    const b = slice(281);
    b.at(281, southHeight(281, 7) - 0.2, southShore(281) + 7, 1.5, -Math.PI / 2 - 0.4);
    christ(b);
  }

  // --- Pieces used in many places ------------------------------------------------------
  function cottage(b, w, h, d, wall, { trim = null, roof = rand() < 0.75 ? clay : pick(['#e8743f', '#c94a2e', '#d9663a']), lit = 0.6 } = {}) {
    b.box(wall, 0, h / 2 - 0.6, 0, w, h + 1.2, d);
    const top = h + d * 0.34, a = w / 2 + 0.05, c = d / 2 + 0.07;
    b.face(roof, [-a, h - 0.03, c], [a, h - 0.03, c], [a, top, 0], [-a, top, 0]);
    b.face(roof, [a, h - 0.03, -c], [-a, h - 0.03, -c], [-a, top, 0], [a, top, 0]);
    for (const s of [-1, 1]) b.face(wall, [(s * w) / 2, h, -d / 2], [(s * w) / 2, top - 0.03, 0], [(s * w) / 2, h, d / 2]);
    if (trim) b.box(trim, 0, 0.06, 0, w + 0.03, 0.2, d + 0.03);
    if (rand() < 0.4) b.box(wall, w * 0.28, top - 0.05, -0.12, 0.15, 0.36, 0.16);
    windows(b, w, h, d / 2 + 0.012, lit);
  }
  function windows(b, w, h, f, lit) {
    const columns = Math.max(2, Math.round(w / 0.44)), rows = Math.max(1, Math.round(h / 0.58));
    const door = Math.floor(rand() * columns);
    for (let i = 0; i < columns; i++)
      for (let j = 0; j < rows; j++) {
        const x = (w * (i + 0.5)) / columns - w / 2, y = (h * (j + 0.54)) / rows;
        const entry = j === 0 && i === door;
        b.light(!entry && rand() < lit ? 0.65 + rand() * 0.35 : 0);
        const lo = entry ? 0 : y - 0.13;
        b.face(entry ? '#7a4a35' : '#3b4f6d', [x - 0.075, lo, f], [x + 0.075, lo, f], [x + 0.075, y + 0.13, f], [x - 0.075, y + 0.13, f]);
      }
    b.light(0);
  }
  function oak(b, s) {
    b.drum('#8a5236', 0, s * 0.25, 0, s * 0.07, s * 0.11, s * 0.8, 5);
    b.blob(leaves[0], 0, s * 0.85, 0, s * 0.62, s * 0.42, s * 0.56, rand() * 3);
    b.blob(leaves[1], -s * 0.2, s * 1.05, s * 0.12, s * 0.42, s * 0.32, s * 0.4, rand() * 3);
  }
  function pine(b, s) {
    b.drum(wood, 0, s * 0.6, 0, s * 0.05, s * 0.09, s * 1.4, 5);
    b.blob('#2b7f4c', 0, s * 1.3, 0, s * 0.7, s * 0.24, s * 0.66, rand() * 3);
    b.blob(leaves[1], s * 0.08, s * 1.42, s * 0.05, s * 0.48, s * 0.18, s * 0.46, rand() * 3);
  }
  function jacaranda(b, s) {
    b.drum(darkWood, 0, s * 0.35, 0, s * 0.06, s * 0.1, s * 0.8, 5);
    b.blob('#8f6bd1', 0, s * 0.95, 0, s * 0.55, s * 0.42, s * 0.52, rand() * 3);
    b.blob('#b08cea', -s * 0.16, s * 1.12, s * 0.14, s * 0.38, s * 0.3, s * 0.36, rand() * 3);
  }
  function lamppost(b, h = 1.1) {
    b.drum(ink, 0, h / 2, 0, 0.02, 0.035, h, 5);
    b.light(1);
    b.blob('#ffe9b0', 0, h + 0.05, 0, 0.075, 0.09, 0.075);
    b.light(0);
    b.glow(0, h + 0.05, 0, 0.95);
  }
  // A small fishing boat, with the painted bow of the Algarve.
  function dinghy(x, z, turn, color, scale = 1) {
    const b = slice(x);
    b.at(x, 0, z, scale, turn);
    const ring = (y, w, l) => [[0, y + 0.16, l], [w, y, l * 0.35], [w * 0.9, y, -l * 0.7], [-w * 0.9, y, -l * 0.7], [-w, y, l * 0.35]];
    const bands = [['#fff4dc', ring(-0.1, 0.28, 0.75)], [color, ring(0.08, 0.36, 0.95)], ['#fff4dc', ring(0.24, 0.42, 1.06)], [color, ring(0.3, 0.43, 1.08)]];
    for (let k = 1; k < bands.length; k++)
      for (let i = 0; i < 5; i++) b.face(bands[k][0], bands[k - 1][1][i], bands[k - 1][1][(i + 1) % 5], bands[k][1][(i + 1) % 5], bands[k][1][i]);
    b.face('#b9763f', ...ring(0.14, 0.38, 0.95));
    b.box('#e2a45e', 0, 0.24, -0.1, 0.72, 0.05, 0.16);
    b.box('#e2a45e', 0, 0.24, -0.5, 0.68, 0.05, 0.16);
  }
  function scatter(n, x0, x1, v0, v1, gap, draw) {
    for (let i = 0; i < n; i++) {
      const x = x0 + rand() * (x1 - x0), v = beach(x) + EDGE + v0 + rand() * (v1 - v0);
      if (!free(x, v, gap)) continue;
      placed.push([x, v, gap]);
      draw(on(x, v), x, v);
    }
  }

  // --- The Algarve --------------------------------------------------------------------
  function algarve() {
    const trims = [blue, '#f0b52d', blue, '#0a8f8c'];
    const village = (cx, cv, rx, rv, n) => {
      for (let i = 0, k = 0; i < n * 6 && k < n; i++) {
        const a = rand() * TAU, r = Math.sqrt(rand()), x = cx + Math.cos(a) * r * rx, v = cv + Math.sin(a) * r * rv;
        if (v < beach(x) + EDGE + 1 || !free(x, v, 0.86)) continue;
        placed.push([x, v, 0.86]);
        cottage(on(x, v, 0, 1.15, (rand() - 0.5) * 0.5), 1.1 + rand() * 0.5, 0.75 + rand() * 0.7, 1, white, { trim: trims[k++ % 4] });
      }
    };

    // The harbour: the lighthouse on its headland, the village climbing behind it.
    const h = PLACES.harbour;
    let b = on(h.x, h.v, 0, 1.55);
    lighthouse(b, 0, -0.1, 0);
    b.light(1);
    b.drum('#ffe9b0', 0, 3.9, 0, 0.325, 0.325, 0.34, 10);
    b.light(0);
    b.glow(0, 3.9, 0, 3.2, '#ffd58a');
    cottage(on(h.x - 3, h.v + 0.2, 0, 1.25), 1.7, 0.85, 1.1, white, { trim: blue });
    cottage(on(h.x + 2.7, h.v + 1.6, 0, 1.2, -0.2), 1.3, 0.8, 1, white, { trim: '#f0b52d' });
    for (const [dx, dv, s] of [[-4.6, 0.6, 2.2], [4.3, 0.3, 1.9], [-1.4, 3.2, 2.1]]) palm(on(h.x + dx, h.v + dv), rand, 0, 0, 0, s, dx < 0 ? -1 : 1);
    village(-12, 13, 13, 8, 30);
    village(18, 14, 9, 8, 24);
    village(-38, 13, 13, 8, 20);

    // The pier, with fishing boats around it.
    b = slice(-6);
    b.at(-7.5, 0, shore(-7.5) + 0.6, 1, 0);
    for (let i = 0; i < 15; i++) b.box(['#c8854a', '#e29c5c', '#d99154', '#f0b46c'][i % 4], 0, 0.62, i * 0.42 - 1.2, 1.5 + rand() * 0.08, 0.1, 0.39);
    for (const s of [-1, 1]) {
      b.box(darkWood, s * 0.6, 0.5, 1.6, 0.12, 0.16, 6.2);
      for (let i = 0; i < 5; i++) b.drum(wood, s * 0.72, 0.3, i * 1.45 - 0.9, 0.08, 0.1, 1.5, 7);
    }
    b.at(-7.5, 0.6, shore(-7.5) + 5.4);
    lamppost(b, 1.2);
    dinghy(-9.6, shore(-9) + 4.6, 0.5, blue, 1.1);
    dinghy(-5.2, shore(-5) + 3.1, -0.35, red, 1.1);
    dinghy(13.8, shore(13.8) + 2.4, 1.9, '#0a8f8c', 1);
    dinghy(20.4, shore(20.4) + 3, 1.2, '#f0b52d', 1);

    // The secondary school, over the beach.
    const s = PLACES.school;
    b = on(s.x, s.v, -0.75, 1.5);
    clockSchool(b);
    for (const x of [-2.7, 2.7]) palm(b, rand, x, 0.5, 0.5, 1.7, Math.sign(x));
    b.box('#ead6a8', 0, 0.42, 1.3, 7, 0.16, 1.2);
    village(33, 12, 8, 7, 18);
    village(60, 13, 7, 7, 15);
    village(46, 20, 12, 5, 16);
    const shades = ['#ff5534', '#14aec2', '#ffbf27', '#f7f3e6'];
    for (let i = 0; i < 13; i++) {
      const x = 31 + i * 2.35 + rand(), v = 1 + rand() * 1.1;
      const p = on(x, v, -0.33, 1.25);
      parasol(p, 0, 0, 0.75, shades[i % 4]);
      p.box(i % 2 ? white : '#fb6742', 0.42, 0.35, 0.2, 0.22, 0.03, 0.5, 0, 0.3);
    }
    dinghy(56, shore(56) + 2.8, 0.9, red, 1);

    // Portimao: the repair shop on the waterfront, between tall painted houses.
    const p = PLACES.shop;
    b = on(p.x, p.v, -0.75, 1.5);
    workshop(b);
    // A phone on the roof, so that the shop says what it does.
    b.box(ink, -0.79, 2.95, 0.1, 0.74, 1.3, 0.12);
    b.light(0.8);
    b.box('#6be3ee', -0.79, 2.98, 0.165, 0.62, 1.06, 0.02);
    b.light(0);
    b.beam(red, [-0.95, 3.12, 0.19], [-0.79, 2.92, 0.19], 0.035);
    b.beam(red, [-0.79, 2.92, 0.19], [-0.6, 3.25, 0.19], 0.035);
    let k = 0;
    for (let x = 65; x < 101; x += 1.72) {
      for (const [v, dv] of [[4.2, 0], [7, 1], [10, 2]]) {
        const px = x + (rand() - 0.5) * 0.2 + dv * 0.5;
        if (!free(px, v, 0.8)) continue;
        placed.push([px, v, 0.8]);
        cottage(on(px, v, 0, 1.2), 1.34, 1.25 + rand() * 1.15, 1.1, k++ % 3 ? pick(PASTEL) : white, { trim: trims[k % 4] });
      }
    }
    // The old cannery chimney with its storks' nest.
    b = on(94.5, 3);
    b.drum('#c9683f', 0, 3, 0, 0.3, 0.5, 7, 10);
    b.drum('#a9502f', 0, 6.3, 0, 0.4, 0.36, 0.35, 10);
    b.drum('#8a6a42', 0, 6.6, 0, 0.62, 0.4, 0.3, 9);
    for (const x of [-0.16, 0.2]) {
      b.blob(white, x, 7.05, 0, 0.13, 0.16, 0.24);
      b.beam(white, [x, 7.12, 0.16], [x, 7.42, 0.22], 0.035);
      b.beam('#ff7a3c', [x, 7.42, 0.24], [x, 7.36, 0.5], 0.02);
    }
    for (let x = 68; x < 99; x += 4.6) {
      palm(on(x, 1.1), rand, 0, 0, 0, 1.9 + rand() * 0.5, rand() < 0.5 ? -1 : 1);
      if (x > 70) lamppost(on(x - 2.3, 1));
    }
    for (const [x, z, a, c] of [[70, 1.7, 1.5, blue], [73.4, 1.9, 1.7, '#f0b52d'], [89.5, 1.7, 1.45, '#0a8f8c'], [92.6, 2, 1.6, red], [96, 1.8, 1.5, blue]]) dinghy(x, shore(x) + z, a, c, 1.15);

    // Trees, fields and shrubs wherever nothing else stands.
    scatter(60, -60, 104, 1, 6, 0.8, (o) => (rand() < 0.4 ? palm(o, rand, 0, 0, 0, 1.4 + rand() * 0.7, rand() < 0.5 ? -1 : 1) : shrub(o, rand, 0, -0.05, 0, 0.4 + rand() * 0.3, rand() < 0.4)));
    scatter(260, -70, 150, 8, 44, 1.1, (o) => {
      const c = rand();
      if (c < 0.55) oak(o, 1.1 + rand() * 0.8);
      else if (c < 0.75) cypress(o, 0, -0.1, 0, 2 + rand());
      else pine(o, 1.2 + rand() * 0.7);
    });
    scatter(26, 100, 150, 0.6, 7, 0.7, (o) => (rand() < 0.5 ? pine(o, 0.9 + rand() * 0.4) : shrub(o, rand, 0, 0, 0, 0.35 + rand() * 0.3)));
  }

  // --- Benagil: the arch the boat sails through, stacks and kayaks ------------------------
  function cave() {
    const cx = PLACES.cave.x;
    const b = slice(cx);
    b.at(cx, 0, 0);
    // An arch across the route: rings from the land out to a pillar in the sea.
    const hole = [[-3.5, -0.8], [-3.7, 1.6], [-3.1, 3.7], [-1.7, 5.2], [0.2, 5.8], [2.1, 5.1], [3.3, 3.5], [3.7, 1.5], [3.5, -0.8]];
    const skin = [[-8.4, -0.8], [-8, 3.2], [-7, 6.2], [-4.3, 8.1], [0.2, 8.7], [4, 7.9], [6, 5.7], [6.6, 2.8], [7, -0.8]];
    const half = 2.7, rows = 6;
    const jag = random(77);
    const grid = [];
    for (let i = 0; i < hole.length; i++) {
      grid[i] = [];
      for (let j = 0; j <= rows; j++) {
        const t = j / rows, q = () => (jag() - 0.5) * 0.5;
        const wide = half * (1 - 0.32 * t * t) + 0.5 * Math.sin(i * 1.7 + j);
        const z = hole[i][0] + (skin[i][0] - hole[i][0]) * t, y = hole[i][1] + (skin[i][1] - hole[i][1]) * t;
        grid[i][j] = [-1, 1].map((s) => [s * wide + q() * 0.6, y + (i && i < hole.length - 1 ? q() * 0.5 : 0), z + 0.4 + q() * 0.4]);
      }
    }
    const strata = ['#d98a45', '#f2bd74', '#c9773e', '#f7d08c', '#e8a659'];
    const tone = (...ps) => strata[Math.floor(ps.reduce((n, p) => n + p[1], 0) / ps.length / 0.78 + jag() * 0.7 + 40) % 5];
    const quad = (p, q, r, s, color) => {
      b.face(color ?? tone(p, q, r), p, q, r);
      b.face(color ?? tone(p, r, s), p, r, s);
    };
    for (let i = 1; i < hole.length; i++) {
      for (let j = 1; j <= rows; j++)
        for (const s of [0, 1]) quad(grid[i - 1][j - 1][s], grid[i][j - 1][s], grid[i][j][s], grid[i - 1][j][s]);
      quad(grid[i - 1][0][0], grid[i][0][0], grid[i][0][1], grid[i - 1][0][1], i % 2 ? '#b5683a' : '#c67a42');
      quad(grid[i - 1][rows][0], grid[i][rows][0], grid[i][rows][1], grid[i - 1][rows][1], i > 2 && i < 7 ? pick(['#a9b45a', '#94a64e']) : null);
    }
    for (let i = 0; i < 9; i++) shrub(b, rand, (rand() - 0.5) * 2.4, 8.2 - Math.abs(i - 4) * 0.22, (i - 4) * 0.9 + 0.4, 0.34 + rand() * 0.2);
    // Sea stacks and boulders.
    for (const [x, z, r, h] of [[107.4, -5.4, 1.4, 5.4], [128.6, -4.4, 1.5, 6], [132.5, -2.4, 0.9, 3], [137, -5, 1.2, 4.2], [126, 7.4, 1.1, 3.4], [111.6, 8.9, 0.6, 1.4], [146, -5, 1.2, 4.6]]) {
      const o = slice(x);
      o.at(x, 0, z);
      const n = Math.ceil(h / 0.7);
      for (let i = 0; i < n; i++) {
        const w = r * (0.82 + 0.2 * Math.sin(i * 1.9 + x) + (i === 0 ? 0.3 : 0) + (i === n - 1 ? 0.12 : 0));
        o.drum(strata[(i * 2 + (x | 0)) % 5], (rand() - 0.5) * 0.22, ((i + 0.5) * h) / n - 0.1, (rand() - 0.5) * 0.2, w * 0.92, w, h / n + 0.04, 8, 0, rand() * 3);
      }
      o.blob('#9aac52', 0, h - 0.05, 0, r * 0.8, r * 0.24, r * 0.74, rand() * 3);
    }
    // Guided kayaks, on their way to the caves.
    for (const [x, z, a, color] of [[109.6, 3.5, 1.3, red], [107.2, 4.5, 1.45, '#ffb215'], [111.8, 5, 1.2, '#14aec2']]) {
      const o = slice(x);
      o.at(x, 0.04, z, 1.1, a);
      o.blob(color, 0, 0.06, 0, 0.2, 0.13, 1.05, 0, true);
      for (const d of [-0.3, 0.32]) {
        o.blob('#ff7a3c', 0, 0.34, d, 0.12, 0.2, 0.1);
        o.blob('#8a5236', 0, 0.62, d, 0.085, 0.1, 0.085);
        o.beam(cream, [-0.52, 0.52, d + 0.12], [0.52, 0.3, d + 0.2], 0.018);
      }
    }
  }

  // --- The cape, at the corner of the continent ---------------------------------------------
  function cape() {
    const p = PLACES.cape;
    const b = on(p.x, p.v, 0, 1.55, -0.5);
    b.box(white, -0.9, 0.42, -0.1, 3.2, 1.3, 1.5);
    b.box('#e7d2a6', -0.9, 1.1, -0.1, 3.3, 0.1, 1.6);
    b.light(0.9);
    for (const x of [-2.1, -1.5, -0.9, -0.3]) b.box(ink, x, 0.6, 0.66, 0.18, 0.32, 0.03);
    b.light(0);
    b.drum(white, 0.3, 1.7, -0.1, 0.5, 0.62, 2.6, 12);
    b.drum(cream, 0.3, 3.06, -0.1, 0.74, 0.62, 0.14, 12);
    b.light(1);
    b.drum('#ffd15c', 0.3, 3.45, -0.1, 0.42, 0.42, 0.66, 10);
    b.light(0);
    b.glow(0.3, 3.45, -0.1, 3.4, '#ffd58a');
    for (let i = 0; i < 6; i++) b.drum(red, 0.3 + 0.46 * Math.sin((i * TAU) / 6), 3.45, -0.1 + 0.46 * Math.cos((i * TAU) / 6), 0.035, 0.035, 0.66, 5);
    b.drum(red, 0.3, 3.98, -0.1, 0.08, 0.62, 0.44, 12);
    b.drum(ink, 0.3, 4.3, -0.1, 0.02, 0.03, 0.34, 6);
    scatter(46, 146, 182, 0.4, 16, 0.6, (o) => shrub(o, rand, 0, -0.06, 0, 0.2 + rand() * 0.24, rand() < 0.2));
  }

  // --- Lisbon ---------------------------------------------------------------------------------
  function lisbon() {
    belem();
    // Tecnico, floodlit at the head of its gardens.
    const t = PLACES.tecnico;
    let b = on(t.x, t.v, -1.05, 2.1);
    b.box('#e6d6b4', 0, 0.38, 0.1, 6.2, 0.26, 3.4);
    b.flood(0.16);
    pavilion(b);
    for (const x of [-2.4, -1.2, 1.2, 2.4]) b.glow(x, 0.9, 1.1, 1.1, '#ffd9a0');
    b.glow(0, 1.5, 0.9, 1.7, '#ffe2b0');
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) cypress(on(t.x + s * 1.9, t.v - 3.4 - i * 1.05), 0, 0, 0, 1.5);
    // A long stair up the lawn.
    for (let i = 0; i < 22; i++) {
      const v = t.v - 3.4 - i * 0.32;
      if (v > 3.6) on(t.x, v).box(i % 2 ? '#efe2c4' : '#dccba6', 0, 0.02, 0, 2.1, 0.2, 0.34);
      if (v > 3.6 && i % 5 === 2) for (const s of [-1, 1]) lamppost(on(t.x + s * 1.35, v), 0.8);
    }
    for (let i = 0; i < 9; i++) placed.push([t.x, t.v - 2.6 - i, 2]);

    // JunctionX, on the riverside.
    const j = PLACES.stage;
    b = on(j.x, j.v, -0.75, 1.5);
    b.box('#cdbf9f', 0, 0.44, 0.3, 6.4, 0.14, 3.6);
    hackathon(b);
    b.glow(0, 1.8, -0.8, 2.6, '#7f8cff');
    for (let i = 0; i < 5; i++) b.glow(-1.1 + i * 0.55, 2.55, -0.8, 0.8, i % 2 ? '#ff8ac0' : '#8fd8ff');
    for (const x of [-0.72, 0.72, 0.02]) b.glow(x, 1.0, x ? 0.5 : 1.02, 0.7, '#8be9f5');
    // Strings of bulbs over more desks, at both sides of the stage.
    for (const side of [-1, 1]) {
      for (const [dx, dv] of [[4.3, 0.2], [6.3, 0.5], [5.3, 1.9]]) {
        const o = on(j.x + side * dx, j.v + 1 - dv, 0, 1.4);
        o.box('#f4be74', 0, 0.36, 0, 0.92, 0.05, 0.36);
        for (const s of [-1, 1]) {
          o.box(wood, s * 0.38, 0.18, 0, 0.05, 0.34, 0.28);
          o.box('#cdd5e2', s * 0.21, 0.4, 0.03, 0.24, 0.02, 0.17);
          o.light(0.95);
          o.box('#6be3ee', s * 0.21, 0.49, -0.07, 0.24, 0.17, 0.02, -0.25);
          o.light(0);
          person(o, s * 0.24, 0, 0.36);
        }
        o.glow(0, 0.5, 0.05, 0.75, '#8be9f5');
        placed.push([j.x + side * dx, j.v + 1 - dv, 1]);
      }
      for (let i = 0; i <= 14; i++) {
        const k = i / 14, x = j.x + side * (2.1 + k * 6), y = 3.3 - 3.2 * k * (1 - k);
        const o = on(x, j.v - 0.4);
        o.light(1);
        o.blob('#ffe2a0', 0, y, 0, 0.055, 0.07, 0.055);
        o.light(0);
        if (i % 2) o.glow(0, y, 0, 0.42);
      }
      b = on(j.x + side * 8.1, j.v - 0.4);
      b.drum(ink, 0, 1.6, 0, 0.03, 0.05, 3.5, 6);
    }

    // The castle, where the security team meets in this story.
    const c = PLACES.castle;
    b = on(c.x, c.v, -1.05, 2.1);
    b.flood(0.2);
    fort(b);
    b.box('#c99a6c', 0, 0.3, 0, 5, 0.7, 2.9);
    for (const x of [-2.2, 2.2]) {
      b.box('#d0a072', x, 1, -0.1, 1.5, 1, 1.5);
      for (let i = -1; i < 2; i++) b.box('#ffd598', x + i * 0.45, 1.62, 0.55, 0.24, 0.28, 0.22);
    }
    for (const [x, y, z] of [[-1, 1, 1.2], [1, 1, 1.2], [0, 2.6, 0.3], [-2.2, 0.9, 1], [2.2, 0.9, 1]]) b.glow(x, y, z, 1.5, '#ffb768');
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU, x = c.x + Math.cos(a) * (6.6 + rand() * 1.4), v = c.v + Math.sin(a) * (4.6 + rand() * 1.4);
      if (free(x, v, 0.1) || Math.hypot(x - c.x, v - c.v) > 5) (rand() < 0.5 ? oak : pine)(on(x, v), 1.1 + rand() * 0.5);
      placed.push([x, v, 0.7]);
    }

    // The river front: arcades, trees, lamps and the tram's rails.
    for (let x = 250; x < 440; x += 3.1) {
      if (Math.abs(x - BRIDGE.x) < 1.4) continue;
      const stage = Math.abs(x - j.x) < 9.5;
      if (free(x, 1.1, 0.2) || !stage) lamppost(on(x, 0.75), 1.05);
      if (!stage && rand() < 0.8) (rand() < 0.7 ? jacaranda : oak)(on(x + 1.5, 1.7), 0.8 + rand() * 0.2);
    }
    // Rows of houses up the hills, every street with its own rhythm.
    for (let v = 5.2, row = 0; v < 45; v += row < 8 ? 2.05 : 2.7, row++) {
      for (let x = 230 + (row % 3) * 0.55; x < 446; ) {
        const w = 1.15 + rand() * 0.7, px = x + w / 2;
        x += w + (rand() < 0.16 ? 1.3 : 0.1);
        if (!free(px, v, 0.72) || steep(px, v) || Math.abs(px - BRIDGE.x) < 1.6 || (row > 7 && rand() < 0.2)) continue;
        const garden = Math.sin(px * 0.31) + Math.sin(v * 0.7 + px * 0.12) > 1.05;
        if (garden) {
          if (rand() < 0.75) (rand() < 0.45 ? jacaranda : rand() < 0.5 ? oak : pine)(on(px, v + (rand() - 0.5) * 0.8), 1 + rand() * 0.5);
          continue;
        }
        const tall = 1 + 0.75 * rand() * rand() + (rand() < 0.06 ? 1.1 : 0) + (row === 0 ? 0.35 : 0);
        cottage(on(px, v), w, tall, 1.15, pick(PASTEL), { lit: 0.42 });
        if (rand() < 0.1) on(px, v).glow(0, 0.7, 0.8, 0.9);
      }
    }
    // Two church domes to break the skyline.
    for (const [x, v, s] of [[331, 21, 1.25], [292, 24, 1.1], [408, 19, 1.3]]) {
      b = on(x, v, 0, s);
      b.flood(0.2);
      b.box('#f7ead0', 0, 1, 0, 2.4, 3.2, 2);
      for (const e of [-1, 1]) {
        b.box('#fff6e2', e * 1.05, 2, 0.9, 0.6, 4.6, 0.6);
        b.drum('#d9c39a', e * 1.05, 4.6, 0.9, 0.04, 0.42, 0.7, 6);
      }
      b.drum('#f7ead0', 0, 3.1, -0.2, 0.85, 0.9, 1, 12);
      b.drum('#e9dcc0', 0, 3.85, -0.2, 0.5, 0.86, 0.5, 12);
      b.drum('#e9dcc0', 0, 4.25, -0.2, 0.1, 0.5, 0.36, 12);
      b.light(1);
      for (const y of [1.2, 2.1]) for (const e of [-0.4, 0, 0.4]) b.box(ink, e, y, 1.01, 0.2, 0.4, 0.02);
      b.light(0);
      b.glow(0, 1.6, 1.4, 2, '#ffd9a0');
    }
  }
  function steep(x, v) {
    return Math.abs(ground(x, v + 0.6) - ground(x, v - 0.6)) > 1.05 || Math.abs(ground(x + 0.6, v) - ground(x - 0.6, v)) > 1.05;
  }
  function person(b, x, y, z) {
    b.blob(pick(['#ff7a8a', '#ffd166', '#7fd1ff', '#b79bff', '#f4f1e6']), x, y + 0.42, z, 0.1, 0.19, 0.09);
    b.blob(pick(['#8a5236', '#e8b48c', '#c98a5e']), x, y + 0.68, z, 0.075, 0.09, 0.075);
  }
  function belem() {
    const p = PLACES.belem, b = slice(p.x);
    b.at(p.x, 0, p.z, 1.5, 0.35);
    const stone = '#f2e3c4', trim = '#dcc398';
    b.flood(0.1);
    b.drum('#b9a27c', 0.1, 0.05, 0.05, 1.5, 1.7, 0.5, 7);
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
    b.glow(0, 1.4, 0.8, 1.9, '#ffd9a0');
  }

  // Ponte 25 de Abril, whole: both banks, both towers, every cable.
  function bridge() {
    const { x, north, south, towers, deck, top } = BRIDGE, paint = '#d8432c', dark = '#a92f20';
    const b = slice(x);
    b.at(x, 0, 0);
    const length = south - north, mid = (north + south) / 2;
    b.box(paint, 0, deck, mid, 1.7, 0.3, length);
    b.box('#4b4f5c', 0, deck + 0.16, mid, 1.4, 0.04, length);
    // The truss under the deck.
    for (const s of [-1, 1]) {
      b.box(dark, s * 0.75, deck - 0.75, mid, 0.1, 0.1, length);
      for (let z = north, i = 0; z < south - 0.5; z += 1, i++) b.beam(dark, [s * 0.75, deck - (i % 2 ? 0.1 : 0.75), z], [s * 0.75, deck - (i % 2 ? 0.75 : 0.1), z + 1], 0.04, 4);
    }
    for (const z of towers) {
      b.drum('#d9c7a4', 0, 0.2, z, 1.5, 1.75, 1.5, 10);
      for (const s of [-1, 1]) b.box(paint, s * 0.95, top / 2 + 0.3, z, 0.34, top - 0.6, 0.5);
      for (const y of [3, 5.4, 10.6, top - 0.35]) b.box(paint, 0, y, z, 2, 0.3, 0.34);
      for (const [y0, y1] of [[3.1, 5.2], [8, 10.4], [10.8, top - 0.5]]) for (const s of [-1, 1]) b.beam(paint, [-0.85 * s, y0, z], [0.85 * s, y1, z], 0.075);
      b.light(1);
      for (const s of [-1, 1]) b.box(red, s * 0.95, top + 0.12, z, 0.18, 0.18, 0.18);
      b.light(0);
      for (const s of [-1, 1]) b.glow(s * 0.95, top + 0.15, z, 1.1, '#ff5a4a');
      b.glow(0, 2.2, z, 2, '#ff9a70');
    }
    const [tn, ts] = towers;
    const spans = [[north, deck + 0.2, tn, top, 0.7], [tn, top, ts, top, 5.6], [ts, top, south, deck + 0.2, 0.7]];
    for (const s of [-1, 1])
      for (const [z0, y0, z1, y1, sag] of spans) {
        const n = sag > 1 ? 22 : 18;
        const p = (t) => [s * 0.95, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t) * (sag > 1 ? 0.27 : 1), z0 + (z1 - z0) * t];
        for (let i = 0; i < n; i++) {
          b.beam(paint, p(i / n), p((i + 1) / n), 0.075);
          const [cx, cy, cz] = p(i / n);
          if (i && cy > deck + 0.4) b.beam(dark, [cx, cy, cz], [cx, deck, cz], 0.026, 4);
          b.light(1);
          b.box('#ffe9b0', s * 0.8, deck + 0.34, cz, 0.1, 0.1, 0.1);
          b.light(0);
          if (i % 2) b.glow(s * 0.8, deck + 0.4, cz, 0.75);
        }
      }
    // Its piers on both banks.
    for (const z of [north + 2, north + 7.5, south - 4.5]) b.box('#d9c7a4', 0, deck / 2 - 0.4, z, 1.2, deck - 0.7, 0.9);
  }
  function christ(b) {
    const stone = '#f0dfba';
    for (const x of [-0.34, 0.34]) for (const z of [-0.28, 0.28]) b.box(stone, x, 1.25, z, 0.2, 2.7, 0.2);
    b.box(stone, 0, 2.62, 0, 1.1, 0.16, 0.96);
    b.box('#d9c193', 0, 0.02, 0, 1.5, 0.5, 1.3);
    b.drum(white, 0, 3.22, 0, 0.13, 0.24, 1.05, 8);
    b.box(white, 0, 3.58, 0, 1.36, 0.15, 0.16);
    b.blob(white, 0, 3.87, 0, 0.12, 0.14, 0.12);
    b.glow(0, 3.2, 0.6, 1.5, '#ffe6c0');
  }
  // Ponte Vasco da Gama, far up the river, where the sun rises.
  function farBridge() {
    const b = slice(486);
    b.at(486, 0, 0);
    b.box('#d9cfc4', 0, 3.2, 0, 1, 0.22, 120);
    for (let z = -58; z <= 58; z += 4) b.box('#cfc4b8', 0, 1.5, z, 0.5, 3.4, 0.34);
    for (const z of [-7, 7]) {
      for (const s of [-1, 1]) b.beam('#e6dcd0', [0, -0.5, z + s * 0.8], [0, 12, z], 0.2);
      for (let i = 1; i < 7; i++) for (const s of [-1, 1]) b.beam('#e6dcd0', [0, 11.6 - i * 0.5, z], [0, 3.3, z + s * i * 1.05], 0.035, 4);
    }
  }

  return [...slices].map(([key, b]) => ({ key, ...b.finish() }));
}
