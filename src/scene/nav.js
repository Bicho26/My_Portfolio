import { LIMITS } from './layout.js';

// The autopilot's chart table: finds a way over water between any two points,
// keeping clear of land and rocks, and turns it into a smooth course.
const CLEARANCE = 1.3;
const STEP = 1; // the grid's cell, in world units

export function createNavigator(land, colliders) {
  const w = Math.ceil((LIMITS.maxX - LIMITS.minX) / STEP) + 1,
    h = Math.ceil((LIMITS.maxZ - LIMITS.minZ) / STEP) + 1;
  // Free water around a point: the distance to the nearest land or rock.
  const room = (x, z) => {
    let free = -land.distance(x, z);
    for (const o of colliders) free = Math.min(free, Math.hypot(o.x - x, o.z - z) - o.radius);
    return free;
  };
  const px = (i) => LIMITS.minX + (i % w) * STEP,
    pz = (i) => LIMITS.minZ + Math.floor(i / w) * STEP;
  let cost = null; // sailing cost of each cell, 0 where the boat can't go

  function prepare() {
    cost = new Float32Array(w * h);
    for (let i = 0; i < cost.length; i++) {
      const free = room(px(i), pz(i));
      // Prefer open water: hugging the shore costs up to three times more.
      cost[i] = free < CLEARANCE ? 0 : 1 + (2 * Math.max(0, 3.4 - free)) / 3.4;
    }
  }

  function nearestCell(x, z) {
    const ci = Math.round((x - LIMITS.minX) / STEP),
      cj = Math.round((z - LIMITS.minZ) / STEP);
    let best = -1,
      bestD = Infinity;
    for (let r = 0; r < Math.max(w, h) && best < 0; r++)
      for (let j = Math.max(0, cj - r); j <= Math.min(h - 1, cj + r); j++)
        for (let i = Math.max(0, ci - r); i <= Math.min(w - 1, ci + r); i++) {
          const k = j * w + i,
            d = Math.hypot(px(k) - x, pz(k) - z);
          if (cost[k] && d < bestD) {
            best = k;
            bestD = d;
          }
        }
    return best;
  }

  // A* over the grid, with a small binary heap.
  function search(start, goal) {
    const g = new Float32Array(w * h).fill(Infinity),
      from = new Int32Array(w * h).fill(-1),
      closed = new Uint8Array(w * h);
    const gx = goal % w,
      gz = Math.floor(goal / w);
    const heap = []; // [estimate, cell]
    const push = (f, cell) => {
      let i = heap.push([f, cell]) - 1;
      while (i > 0) {
        const up = (i - 1) >> 1;
        if (heap[up][0] <= heap[i][0]) break;
        [heap[up], heap[i]] = [heap[i], heap[up]];
        i = up;
      }
    };
    const pop = () => {
      const top = heap[0],
        last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        for (let i = 0; ; ) {
          let low = i;
          for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[low][0]) low = c;
          if (low === i) break;
          [heap[low], heap[i]] = [heap[i], heap[low]];
          i = low;
        }
      }
      return top[1];
    };
    g[start] = 0;
    push(0, start);
    while (heap.length) {
      const k = pop();
      if (k === goal) break;
      if (closed[k]) continue;
      closed[k] = 1;
      const i = k % w,
        j = Math.floor(k / w);
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          if ((!di && !dj) || i + di < 0 || i + di >= w || j + dj < 0 || j + dj >= h) continue;
          const n = k + di + dj * w;
          if (!cost[n] || closed[n] || !cost[k + di] || !cost[k + dj * w]) continue;
          const next = g[k] + Math.hypot(di, dj) * cost[n];
          if (next >= g[n]) continue;
          g[n] = next;
          from[n] = k;
          push(next + Math.hypot(i + di - gx, j + dj - gz), n);
        }
    }
    const path = [];
    for (let k = goal; k >= 0; k = from[k]) path.push([px(k), pz(k)]);
    return path.reverse();
  }

  // Evenly spaced points, one unit apart.
  function resample(points) {
    const out = [points[0]];
    let rest = 0;
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1],
        [bx, bz] = points[i];
      const l = Math.hypot(bx - ax, bz - az);
      let d = 1 - rest;
      for (; d <= l; d += 1) out.push([ax + ((bx - ax) * d) / l, az + ((bz - az) * d) / l]);
      rest = l - (d - 1);
    }
    out.push(points.at(-1));
    return out;
  }

  /**
   * A course from `from` to `berth`: `{ at(s), limit(s), length }`, where
   * `at` gives the position and direction after `s` units, and `limit` the
   * speed that its bends and the arrival allow.
   */
  function plan(from, berth, facing = 0) {
    let points = [[from.x, from.z]];
    if (Math.hypot(berth.x - from.x, berth.z - from.z) > 3)
      points.push(...search(nearestCell(from.x, from.z), nearestCell(berth.x, berth.z)).slice(1));
    // The last stretch runs along the shore, on the side the boat comes from
    // (or towards `facing`), so it ends alongside.
    const side = facing || (berth.x >= points.at(-7)?.[0] || (points.length < 7 && berth.x >= from.x) ? 1 : -1);
    const before = [berth.x - side * 3.8, berth.z + 0.3];
    while (points.length > 1 && Math.hypot(points.at(-1)[0] - berth.x, points.at(-1)[1] - berth.z) < 5.5) points.pop();
    if (Math.hypot(berth.x - from.x, berth.z - from.z) > 3) points.push(before);
    points.push([berth.x, berth.z]);
    points = resample(points);
    // Pull every point towards the middle of its neighbours: the grid's zigzag
    // becomes a curve. A point stays where it is if that would run aground.
    for (let pass = 0; pass < 60; pass++)
      for (let i = 1; i < points.length - 1; i++) {
        const x = (points[i - 1][0] + 2 * points[i][0] + points[i + 1][0]) / 4,
          z = (points[i - 1][1] + 2 * points[i][1] + points[i + 1][1]) / 4;
        if (pass % 6 || room(x, z) >= Math.min(CLEARANCE, room(...points[i]))) points[i] = [x, z];
      }
    points = points.filter((p, i) => !i || Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) > 0.02);

    const n = points.length,
      along = new Float32Array(n),
      limits = new Float32Array(n).fill(Infinity);
    for (let i = 1; i < n; i++) along[i] = along[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    const angle = (i) => Math.atan2(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
    for (let i = 1; i < n - 1; i++) {
      const turn = angle(i) - angle(i - 1);
      const bend = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) / Math.max(0.2, along[i + 1] - along[i]);
      limits[i] = Math.max(2.2, 1.9 / Math.max(bend, 1e-3));
    }
    limits[n - 1] = 0.5;
    for (let i = n - 2; i >= 0; i--) limits[i] = Math.min(limits[i], Math.sqrt(limits[i + 1] ** 2 + 11 * (along[i + 1] - along[i])));
    const segment = (s) => {
      let i = 1;
      while (i < n - 1 && along[i] < s) i++;
      return i;
    };
    return {
      length: along[n - 1],
      at(s) {
        const i = segment(s),
          t = clamp((s - along[i - 1]) / (along[i] - along[i - 1]));
        const [ax, az] = points[i - 1],
          [bx, bz] = points[i];
        const heading = Math.atan2(bx - ax, bz - az);
        // Over the last metres the bow swings parallel to the shore.
        const swing = clamp(1 - (along[n - 1] - s) / 3.5) ** 2,
          off = (side * Math.PI) / 2 - heading;
        return {
          x: ax + (bx - ax) * t,
          z: az + (bz - az) * t,
          heading: heading + Math.atan2(Math.sin(off), Math.cos(off)) * swing
        };
      },
      limit(s) {
        const i = segment(s),
          t = clamp((s - along[i - 1]) / (along[i] - along[i - 1]));
        return Math.min(limits[i - 1], 1e3) * (1 - t) + Math.min(limits[i], 1e3) * t;
      }
    };
  }
  return { prepare, plan, room };
}

const clamp = (v) => Math.max(0, Math.min(1, v));
