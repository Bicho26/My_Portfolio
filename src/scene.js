import {
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three';
import { categoryOf } from './data/milestones.js';
import { createBoat } from './scene/boat.js';
import { random } from './scene/build.js';
import { createCoast } from './scene/coast.js';
import { BOUNDS, BRIDGE, CHANNEL, ISLETS, LIMITS, STACKS, TOWER, createLand, createStops } from './scene/layout.js';
import { createNavigator } from './scene/nav.js';
import { createSea, waveHeight } from './scene/sea.js';
import { createBuoys, createDolphins, createGulls, createWake } from './scene/life.js';

export { createChart } from './chart.js'; // travels in the same file as the world

// Day and night: the same world under the sun or under the moon. Night is
// only a change of colours and light (no extra lights, textures or passes),
// so it costs nothing to draw.
const LOOKS = {
  day: { sky: '#9cdeeb', hemiSky: '#eef7ff', hemiGround: '#adc3f3', hemi: 1.81, sun: '#fff0d4', sunPower: 2.4 },
  night: { sky: '#0f2142', hemiSky: '#8ea4e2', hemiGround: '#212c4f', hemi: 1.2, sun: '#c6d3ff', sunPower: 1.05 }
};
const NIGHT_MS = 1200; // how long the sky takes to change
// Phones and tablets have very sharp screens but small GPUs: 1.5 is still
// crisp there and draws about a fifth fewer pixels than 1.65.
const MAX_PIXEL_RATIO = window.matchMedia?.('(pointer: coarse)').matches ? 1.5 : 1.65;
const MIN_PIXEL_RATIO = 0.85;

// Lets the browser handle taps and draw between two heavy steps.
const breathe = () => new Promise((resolve) => setTimeout(resolve));

/**
 * Mounts the 3D world inside `container`.
 *
 * Options:
 * - `milestones`: the timeline data (each `id` has a place in scene/layout.js).
 * - `onDock(index)`: called when the boat arrives at a milestone's stop
 *   (its index) or sails away from it (-1).
 * - `labels`: optional HTML elements, one per milestone, kept floating
 *   above each stop.
 * - `focusArea()`: returns the part of the screen not covered by the
 *   interface, `{ left, top, right, bottom }` in pixels; the camera frames
 *   the yacht and the current landmark inside it.
 * - `reducedMotion`: no wave animation, and the loop only runs while the
 *   boat is moving.
 *
 * - `startAltitude`: camera height multiplier to start from (used by the
 *   3D/2D transition; `fly(1)` then brings the camera down).
 * - `onAutopilot(state)`: called when the autopilot changes, with
 *   `{ active, paused, holding, holdMs, target }`. `active` is the guided
 *   tour; `target` is the stop it is sailing to (also on a single trip), or -1.
 * - `onSail(x, z, heading)`: the boat's position, a few times a second.
 *
 * - `covered`: the world starts hidden behind the welcome screen. It draws
 *   only until it knows which quality suits the device, then rests until
 *   `fly` is called, so nothing is spent on frames nobody sees.
 *
 * It is built in a few steps with a pause between them, so the page keeps
 * answering while it loads. Controls: WASD or the arrow keys; on touch screens (or with the mouse),
 * press and hold to sail towards that point.
 */
export async function createScene(
  container,
  {
    milestones,
    onDock,
    onAutopilot,
    onSail,
    labels = [],
    focusArea,
    reducedMotion = false,
    startAltitude = 1,
    covered = false,
    night: startNight = false
  }
) {
  const SKY = new Color(LOOKS.day.sky); // changed in place by applyNight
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
  await breathe();

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.35, 150);
  camera.layers.enable(1); // Water and foam are excluded from the mirror pass.
  scene.fog = new Fog(SKY, 24, 50);
  const hemi = new HemisphereLight('#eef7ff', '#adc3f3', 1.81);
  scene.add(hemi);
  const sun = new DirectionalLight('#fff0d4', 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(container.clientWidth < 750 ? 1024 : 1536);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.5, far: 61 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00048;
  sun.shadow.radius = 1.79;
  sun.shadow.intensity = 0.85;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // The shadow map is redrawn every frame only while something big moves
  // (see "Shadows" in render); at rest, every other frame is enough.
  renderer.shadowMap.autoUpdate = false;
  scene.add(sun, sun.target);

  // The map: the mainland, the stops and what floats around them.
  const stops = createStops(milestones);
  // The pennant at each stop has its category's colour.
  for (const s of stops) s.color = s.yard ? '#3a5ccc' : !s.port && categoryOf(milestones[s.index]).color;
  const land = createLand([...stops, TOWER]);
  const PORT_STOP = milestones.length;
  const YARD_STOP = PORT_STOP + 1;
  const port = stops[PORT_STOP];
  const obstacles = [
    ...STACKS.map(([x, z, radius]) => ({ x, z, radius })),
    ...ISLETS.map(({ x, z, radius }) => ({ x, z, radius: radius * 1.12 })),
    ...BRIDGE.towers.map((z) => ({ x: BRIDGE.x, z, radius: 1 })),
    ...[3.71, 4.76, 5.71].map((dx) => ({ x: port.x + dx, z: port.z, radius: 0.52 })) // the pier
  ];
  const channel = new CatmullRomCurve3(CHANNEL.map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal');
  const channelLength = channel.getLength();
  const buoyAt = channel.getSpacedPoints(Math.round(channelLength / 3.4));

  // Lone rocks in the open sea, clear of the channel and of every stop.
  const rand = random(713);
  const reefs = [];
  for (let i = 0; i < 400 && reefs.length < 26; i++) {
    const x = LIMITS.minX + rand() * (LIMITS.maxX - LIMITS.minX),
      z = -30 + rand() * (LIMITS.maxZ + 32),
      radius = 0.3 + rand() * 0.6;
    const clear =
      land.distance(x, z) < -radius - 2.6 &&
      obstacles.every((o) => Math.hypot(o.x - x, o.z - z) > o.radius + radius + 2.6) &&
      stops.every((s) => Math.hypot(s.berth.x - x, s.berth.z - z) > radius + 5) &&
      buoyAt.every((p) => Math.hypot(p.x - x, p.z - z) > radius + 3);
    if (!clear) continue;
    obstacles.push({ x, z, radius });
    reefs.push({ x, z, radius });
  }
  await breathe();
  const coast = await createCoast(land, stops, reefs, breathe);
  await breathe();
  const sea = createSea(coast.shores, BOUNDS, land, SKY);
  await breathe();
  const boat = createBoat();
  const buoys = createBuoys(buoyAt);
  const wake = createWake(sea.noise);
  const gulls = createGulls(stops);
  const dolphins = createDolphins([
    { x: -34, z: -13, heading: 3 },
    { x: 7, z: 14.5, heading: -1.4 }
  ]);
  const navigator = createNavigator(land, obstacles);
  await breathe();
  navigator.prepare();
  scene.add(coast.group, buoys, gulls, dolphins, sea.mesh, boat, wake);

  // --- Day and night ------------------------------------------------------------
  const looks = {};
  for (const [name, look] of Object.entries(LOOKS)) {
    looks[name] = {};
    for (const [key, value] of Object.entries(look)) looks[name][key] = typeof value === 'string' ? new Color(value) : value;
  }
  let nightLevel = startNight ? 1 : 0; // 0 = day, 1 = night, in between while it changes
  let nightTarget = nightLevel;
  const mixColor = (target, key, k) => target.lerpColors(looks.day[key], looks.night[key], k);
  function applyNight(k) {
    mixColor(SKY, 'sky', k);
    renderer.setClearColor(SKY);
    scene.fog.color.copy(SKY);
    mixColor(hemi.color, 'hemiSky', k);
    mixColor(hemi.groundColor, 'hemiGround', k);
    hemi.intensity = looks.day.hemi + (looks.night.hemi - looks.day.hemi) * k;
    mixColor(sun.color, 'sun', k);
    sun.intensity = looks.day.sunPower + (looks.night.sunPower - looks.day.sunPower) * k;
    sea.setNight(k, SKY);
    wake.userData.setNight(k);
    coast.setNight(k);
    buoys.userData.setNight(k);
  }
  applyNight(nightLevel);

  function stepNight(dt) {
    if (nightLevel === nightTarget) return;
    const step = reducedMotion ? 1 : (dt * 1000) / NIGHT_MS;
    nightLevel =
      nightTarget > nightLevel ? Math.min(nightTarget, nightLevel + step) : Math.max(nightTarget, nightLevel - step);
    // Ease in and out, so the dusk starts and ends softly.
    applyNight(nightLevel * nightLevel * (3 - 2 * nightLevel));
  }

  // --- Boat physics (arcade, not realistic) --------------------------------
  const MAX_SPEED = 9;
  const MAX_REVERSE = 3;
  const ACCELERATION = 7;
  const DRAG = 1.2; // how fast the boat slows down on its own
  const TURN_RATE = 1.9; // radians per second at speed
  const ARRIVAL_DISTANCE = 4.2; // how close to a stop to open its card

  // The boat starts moored alongside the harbour's pier, facing the route.
  const boatPos = new Vector3(port.berth.x, 0, port.berth.z);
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

  let frameWidth = 1,
    frameHeight = 1,
    range = 20,
    yaw = 0.32,
    pitch = 0.65;
  let frameRight = 0,
    frameBottom = 0,
    settleAt = 0;
  let snapCamera = true,
    disposed = false,
    frameId = 0;
  let reflections = true;
  let shadows = true;
  let shadowFrame = 0;
  let sailFrame = 0;
  const lastSunTarget = new Vector3(Infinity, 0, 0);
  const sunOffset = new Vector3(-17, 21, 7);

  // Measure only when layout changes. The card can change height after
  // a translation, and its CSS slide can outlast the resize notification.
  const panel = container.parentElement?.querySelector('#milestone-card');

  function updateFocus() {
    const area = focusArea?.() || { left: 0, top: 0, right: width, bottom: height };
    // A transform in progress affects getBoundingClientRect. Fixed panels
    // are anchored by their layout coordinates even during that transition.
    const hasPanel = dockedIndex >= 0 && panel?.offsetParent === null && panel.offsetWidth > 0;
    if (hasPanel && panel.offsetLeft > width / 2) area.right = panel.offsetLeft;
    else if (hasPanel) {
      area.right = width;
      area.bottom = panel.offsetTop;
    }
    frameRight = area.right;
    frameBottom = area.bottom;
    frameWidth = Math.max(1, area.right - area.left);
    frameHeight = Math.max(1, area.bottom - area.top);
    viewOffsetTarget.set(width / 2 - (area.left + area.right) / 2, height / 2 - (area.top + area.bottom) / 2);
  }

  function refreshFocus() {
    updateFocus();
    if (compiled && !running && reducedMotion) render(performance.now());
    else startLoop();
  }

  function resize() {
    width = container.clientWidth;
    height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    sea.resize(width, height);
    camera.aspect = width / height;
    updateFocus();
    if (!reducedMotion) settleAt = performance.now() + 490;
    snapCamera = true;
    if (!running && compiled) render(performance.now());
  }

  function input() {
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

  // Three overlapping contact circles approximate the tapered hull, so
  // turning beside the pier respects the length of the bow and stern.
  const hullContacts = [
    [1.14, 0.55],
    [0, 0.74],
    [-0.91, 0.59]
  ];
  function collide() {
    const facingX = Math.sin(heading),
      facingZ = Math.cos(heading);
    let bump = false;
    const push = (dx, dz, overlap) => {
      boatPos.x += dx * overlap;
      boatPos.z += dz * overlap;
      bump = true;
    };
    for (const o of obstacles) {
      if (Math.abs(boatPos.x - o.x) > o.radius + 2 || Math.abs(boatPos.z - o.z) > o.radius + 2) continue;
      for (const [offset, beam] of hullContacts) {
        const dx = boatPos.x + offset * facingX - o.x,
          dz = boatPos.z + offset * facingZ - o.z;
        const distance = Math.hypot(dx, dz);
        const overlap = o.radius + beam - distance;
        if (overlap > 0 && distance > 1e-5) push(dx / distance, dz / distance, overlap);
      }
    }
    // The mainland: away from the shore, along the slope of its distance.
    for (const [offset, beam] of land.distance(boatPos.x, boatPos.z) > -2 ? hullContacts : []) {
      const x = boatPos.x + offset * facingX,
        z = boatPos.z + offset * facingZ;
      const d = land.distance(x, z);
      if (d + beam <= 0) continue;
      const gx = land.distance(x + 0.1, z) - d,
        gz = land.distance(x, z + 0.1) - d;
      const slope = Math.hypot(gx, gz) || 1;
      push(-gx / slope, -gz / slope, Math.min(0.5, d + beam));
    }
    if (bump) speed *= 0.5;
  }

  // Far out at sea, a current brings the boat back towards the coast.
  function drift(dt) {
    const k = Math.min(1, dt * 1.6);
    boatPos.x += (Math.max(LIMITS.minX, Math.min(LIMITS.maxX, boatPos.x)) - boatPos.x) * k;
    boatPos.z += (Math.max(LIMITS.minZ, Math.min(LIMITS.maxZ, boatPos.z)) - boatPos.z) * k;
  }

  function distanceToStop(stop) {
    // The harbour berth extends past the tip of its timber pier.
    return Math.hypot(stop.x - boatPos.x, stop.z - boatPos.z) - stop.radius - (stop.port ? 0.78 : 0);
  }

  function checkArrival() {
    let closest = -1;
    let best = Infinity;
    stops.forEach((s, i) => {
      // Passing another stop on the way shouldn't open its card.
      if (pilot.course && i !== pilot.target && i !== dockedIndex) return;
      const d = distanceToStop(s);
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
      if (distanceToStop(s) > ARRIVAL_DISTANCE + 1.5) docked = -1;
    }
    if (docked !== dockedIndex) {
      dockedIndex = docked;
      onDock?.(docked);
      updateFocus();
      // The card slides into place, so measure its final position once.
      if (!reducedMotion) settleAt = performance.now() + 490;
    }
  }

  // --- Autopilot ---------------------------------------------------------------
  // Sails to any stop, from anywhere, on a course from the navigator (kept
  // clear of land and rocks). Either a single trip, or the guided tour: every
  // stop in order, with a few seconds at each one.
  const HOLD_MS = 6000; // pause at each stop
  const CRUISE = 6.4; // calm speed between neighbours
  const EXPRESS = 21; // the most it does on a long leg
  const tour = [PORT_STOP, ...milestones.map((_, i) => i), YARD_STOP];
  const pilot = {
    active: false, // the guided tour is on
    paused: false,
    target: -1, // the stop it is sailing to, or waiting at
    course: null,
    sailed: 0, // how far along the course
    top: CRUISE,
    arrived: false,
    holdUntil: 0
  };

  function notifyPilot() {
    onAutopilot?.({
      active: pilot.active,
      paused: pilot.paused,
      holding: pilot.active && pilot.arrived && !pilot.paused,
      holdMs: Math.max(0, pilot.holdUntil - performance.now()),
      target: pilot.course ? pilot.target : -1
    });
  }

  function sailTo(stopIndex) {
    pilot.target = stopIndex;
    pilot.course = navigator.plan(boatPos, stops[stopIndex].berth, stopIndex === PORT_STOP ? 1 : 0);
    pilot.sailed = 0;
    // Long legs (round the cape) are sailed fast: about eight seconds.
    pilot.top = Math.max(CRUISE, Math.min(EXPRESS, pilot.course.length / 6.5));
    pilot.arrived = false;
    notifyPilot();
    startLoop();
  }
  const sailBy = (steps) => sailTo(tour[(tour.indexOf(pilot.target) + steps + tour.length) % tour.length]);

  // Follows the course: speed and position along it, bow into the bends.
  function followCourse(dt) {
    const now = performance.now();
    if (pilot.arrived || !pilot.course) {
      if (pilot.active && pilot.arrived && !pilot.paused && now >= pilot.holdUntil) sailBy(1);
      return;
    }
    const { course } = pilot;
    const ahead = course.at(Math.min(course.length, pilot.sailed + 0.5 + speed * 0.12)).heading;
    const angle = Math.atan2(Math.sin(ahead - heading), Math.cos(ahead - heading));
    const wanted = Math.min(pilot.top, course.limit(pilot.sailed)) * Math.max(0.06, Math.cos(angle));
    speed += Math.max(-14 * dt, Math.min((4 + pilot.top * 0.35) * dt, wanted - speed));
    speed = Math.max(0, speed);
    const turn = Math.max(-2.7, Math.min(2.7, angle * 4.5));
    turnVelocity += (turn - turnVelocity) * (1 - Math.exp(-dt * 9));
    heading += turnVelocity * dt;
    pilot.sailed = Math.min(course.length, pilot.sailed + speed * dt);
    const { x, z } = course.at(pilot.sailed);
    boatPos.set(x, 0, z);
    if (pilot.sailed < course.length - 0.04) return;
    pilot.course = null;
    pilot.arrived = true;
    pilot.holdUntil = now + HOLD_MS;
    notifyPilot();
  }

  // The visitor takes the helm, or the tour ends.
  function stopPilot() {
    if (!pilot.active && !pilot.course) return;
    Object.assign(pilot, { active: false, paused: false, course: null, arrived: false });
    notifyPilot();
  }

  function startPilot() {
    if (pilot.active) return;
    pilot.active = true;
    pilot.paused = false;
    if (pilot.course) return void notifyPilot(); // already on the way: go on from there
    // At a stop: on to the next one. At sea: the nearest.
    if (dockedIndex >= 0) {
      pilot.target = dockedIndex;
      return void sailBy(1);
    }
    const far = (i) => Math.hypot(stops[i].berth.x - boatPos.x, stops[i].berth.z - boatPos.z);
    sailTo(tour.reduce((best, i) => (far(i) < far(best) ? i : best)));
  }

  function update(dt) {
    if (pilot.course || pilot.arrived) {
      followCourse(dt);
      if (pilot.course) return checkArrival();
    }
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
    drift(dt);
    checkArrival();
  }

  function render(now) {
    if (disposed || !width || !height) return;
    const t = reducedMotion ? 0 : now / 1000;
    const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
    lastTime = now;
    const ease = (rate) => (snapCamera || reducedMotion ? 1 : 1 - Math.exp(-dt * rate));
    update(dt);
    stepNight(dt);
    if (settleAt && now >= settleAt) {
      updateFocus();
      settleAt = 0;
    }

    // Probe fore/aft and port/starboard in *boat* coordinates as the bow
    // turns. The visual waterline and the physics share the same swell.
    const { x, z } = boatPos;
    const dx = Math.sin(heading),
      dz = Math.cos(heading);
    const fore = waveHeight(x + dx, z + dz, t),
      aft = waveHeight(x - dx, z - dz, t);
    const right = waveHeight(x + dz * 0.55, z - dx * 0.55, t),
      left = waveHeight(x - dz * 0.55, z + dx * 0.55, t);
    boat.position.set(x, waveHeight(x, z, t) + 0.024, z);
    boat.rotation.set(
      (aft - fore) * 0.51 - speed * 0.006,
      heading,
      (right - left) * 0.9 - turnVelocity * Math.abs(speed) * 0.014,
      'YXZ'
    );
    boat.userData.update(t, speed, turnVelocity);
    buoys.userData.update(t, boatPos, heading);
    coast.update(t);
    gulls.userData.update(t);
    dolphins.userData.update(t, boatPos);
    if (++sailFrame % 4 === 0) onSail?.(x, z, heading);
    if (!reducedMotion) wake.userData.update(t, boatPos, heading, speed);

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

    // Compose for the usable viewport. Alongside, share the frame with
    // the landmark. Under sail, open up the view and look ahead gently.
    const stop = stops[dockedIndex];
    const harbor = stop?.port;
    const big = stop?.yard;
    const cruise = Math.min(1, Math.abs(speed) / 7);
    // Tilt up over a nearby headland when sailing behind it. This keeps
    // the hull visible even if the visitor circles around the lighthouse.
    const facing = stop ? Math.min(1, Math.max(0, 0.5 + (stop.z - z) * 0.22)) : 0;
    const obscured = stop ? facing * Math.max(0, 1 - Math.abs(stop.x - x) / 3.7) : 0;
    const berthWeight = stop ? (harbor ? 0.512 : big ? 0.42 : 0.492) * (1 - 0.57 * cruise) : 0;
    lead.set(x, 0, z);
    if (stop) {
      lead.x += (stop.x - x) * berthWeight;
      lead.z += (stop.z - z) * berthWeight;
    }
    lead.x += dx * speed * 0.27;
    lead.z += dz * speed * 0.27;
    lead.y = stop ? (harbor ? 2.39 : big ? 1.05 : 1.157 - 0.431 * facing) : 0.59;
    lookTarget.lerp(lead, ease(3.35));
    const zoomFactor = height / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const spanX = harbor ? 14.14 : big ? 17.5 : stop ? 11.42 : 10.05;
    const spanY = harbor ? 10.84 : big ? 13.4 : stop ? 9.96 : 10.6;
    const fit = Math.max(spanX / frameWidth, spanY / Math.max(frameHeight, height * 0.29));
    const desiredRange =
      Math.max(harbor ? 20.81 : big ? 23.5 : 18.9, Math.min(64, zoomFactor * fit)) + (stop ? 1.45 : 5.7) * cruise + (stop ? 0 : Math.max(0, speed - 8) * 0.75);
    range += (desiredRange - range) * ease(3.15);
    yaw += ((harbor ? 0.207 : 0.144 - 0.333 * facing) - yaw) * ease(2.4);
    const travelPitch = (harbor ? 0.619 : stop ? 0.644 : 0.798) + 0.41 * obscured;
    const overhead = Math.max(0, Math.min(1, (altitude - 1) / 2.2));
    pitch += (travelPitch - pitch) * ease(2.67);
    const distance = range * altitude;
    const angle = pitch + overhead * (1.134 - pitch);
    const horizontal = distance * Math.cos(angle);
    cameraPosition.set(Math.sin(yaw) * horizontal, distance * Math.sin(angle), Math.cos(yaw) * horizontal);
    camera.position.copy(lookTarget).add(cameraPosition);
    camera.lookAt(lookTarget);
    camera.far = Math.max(128, distance * 3.4);
    viewOffset.lerp(viewOffsetTarget, ease(5));
    camera.setViewOffset(width, height, viewOffset.x, viewOffset.y, width, height);
    snapCamera = false;
    scene.fog.near = distance + 3.1 * altitude;
    scene.fog.far = distance + 27 * altitude;
    // Snap the light rig to small increments to limit shadow shimmer.
    sun.target.position.set(Math.round(lookTarget.x * 16) / 16, 0, Math.round(lookTarget.z * 16) / 16);
    sun.position.copy(sun.target.position).add(sunOffset);
    sea.update(t, boatPos, heading, speed, lookTarget, scene.fog, pointerSteering ? pointerTarget : null);
    sea.reflect(
      renderer,
      scene,
      camera,
      lookTarget,
      reflections ? Math.max(0, Math.min(1, (1.59 - altitude) * 2.65)) : 0
    );
    // Shadows: the boat, the camera rig or a transition is moving, so the
    // shadows must follow every frame. At rest, only the bobbing hull,
    // the sails and the gulls move, and half the rate is enough.
    if (shadows) {
      const moving =
        speed !== 0 ||
        Math.abs(turnVelocity) > 0.01 ||
        altitudeTween !== null ||
        !sun.target.position.equals(lastSunTarget);
      if (moving || ++shadowFrame % 2 === 0) renderer.shadowMap.needsUpdate = true;
      lastSunTarget.copy(sun.target.position);
    }
    renderer.render(scene, camera);
    placeLabels();
  }

  function placeLabels() {
    labels.forEach((label, i) => {
      const s = stops[i];
      if (!label || !s) return;
      labelPoint.set(s.x, s.port ? 6.42 : s.yard ? 5.1 : s.id === 'stt-glacierctf' ? 4.49 : 3.98, s.z).project(camera);
      const anchorX = (labelPoint.x * 0.5 + 0.5) * width;
      const y = (-labelPoint.y * 0.5 + 0.5) * height;
      const edge = width > 800 ? 126 : 92;
      const x = Math.max(edge, Math.min(frameRight - edge, anchorX));
      const onScreen =
        labelPoint.z < 1 &&
        anchorX > edge * 0.45 &&
        anchorX < frameRight - edge * 0.45 &&
        y > 112 &&
        y < frameBottom - 12 &&
        altitude < 1.83;
      label.classList.toggle('is-hidden', !onScreen || i === dockedIndex);
      if (onScreen)
        label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    });
  }

  // --- Loop ------------------------------------------------------------------
  // Adaptive quality: if the device can't keep up (under ~42 fps), turn off
  // the reflection, then the shadows, then lower the render resolution a
  // step at a time. Fluidity wins over sharpness.
  let frames = 0;
  let frameTime = 0;
  let warmup = 10;
  let settled = false; // nothing left to try: stop measuring
  let fullTime = 0; // frame time at full resolution
  let floorTime = 0; // frame time at the lowest resolution

  function setPixelRatio(ratio) {
    pixelRatio = ratio;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    warmup = 10;
  }

  // Quality is decided: behind the welcome screen there is nothing more to
  // learn, so stop drawing until the visitor comes in.
  function rest() {
    if (covered) stopLoop();
  }

  function adaptQuality(dt) {
    if (settled) return rest();
    if (warmup > 0) return void warmup--;
    frames++;
    frameTime += dt;
    if (frames < 60) return;
    const average = frameTime / frames;
    frames = 0;
    frameTime = 0;
    if (floorTime) {
      // Full resolution again (see below): keep it unless it is slower.
      if (average > floorTime * 1.08) setPixelRatio(MIN_PIXEL_RATIO);
      settled = true;
      return;
    }
    if (average <= 1 / 42) return rest();
    // Under ~42 fps: drop the most expensive effect first, one step per
    // measurement. The reflection draws the scene a second time, the
    // shadows a third; the resolution goes last, as it blurs everything.
    if (reflections) {
      reflections = false;
    } else if (shadows) {
      shadows = false;
      sun.castShadow = false;
    } else if (pixelRatio > MIN_PIXEL_RATIO) {
      fullTime ||= average;
      setPixelRatio(Math.max(MIN_PIXEL_RATIO, pixelRatio - 0.25));
    } else if (average > fullTime * 0.95) {
      // Fewer pixels didn't help, so drawing is not what limits it: the browser itself
      // is capped (iPhones in Low Power Mode run at 30 fps). A blurry world
      // gains nothing there, so try the full resolution again.
      floorTime = average;
      setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    } else {
      settled = true;
    }
    // Turning shadows off recompiles the shaders once: skip that hitch.
    warmup = 10;
  }

  // With reduced motion the world stands still, so the loop only runs while
  // the boat (or the camera) is still moving.
  function isIdle() {
    return (
      !altitudeTween &&
      nightLevel === nightTarget &&
      !pilot.course &&
      !(pilot.active && !pilot.paused) &&
      keys.size === 0 &&
      !pointerSteering &&
      speed === 0 &&
      Math.abs(turnVelocity) < 0.01 &&
      lookTarget.distanceToSquared(lead) < 0.001 &&
      viewOffset.distanceToSquared(viewOffsetTarget) < 0.5
    );
  }

  function loop(now) {
    if (!running) return;
    const dt = (now - lastTime) / 1000;
    // Resolution changes happen before drawing, never between a draw and
    // the screen (a resized canvas is blank until drawn again).
    adaptQuality(dt);
    if (!running) return; // resting behind the welcome screen
    render(now);
    if (reducedMotion && isIdle()) return void (running = false);
    frameId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (disposed || !compiled || running || !visible || document.hidden) return;
    if (reducedMotion && isIdle()) return;
    running = true;
    lastTime = performance.now();
    warmup = 10; // the first frames after a pause are not representative
    frameId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    cancelAnimationFrame(frameId);
    running = false;
  }

  const resizeObserver = new ResizeObserver((entries) => {
    if (entries.some((entry) => entry.target === container)) resize();
    else refreshFocus();
  });
  resizeObserver.observe(container);
  if (panel) resizeObserver.observe(panel);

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
  const onBlur = () => {
    keys.clear();
    activePointer = null;
    pointerSteering = false;
  };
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
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.ray.intersectPlane(seaPlane, pointerTarget)) pointerSteering = true;
  }

  const onPointerDown = (event) => {
    if (activePointer !== null || event.button !== 0) return;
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
  canvas.addEventListener('lostpointercapture', onPointerUp);

  // --- Start -------------------------------------------------------------------
  lookTarget.copy(boatPos);
  checkArrival();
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
    startLoop();
  });

  return {
    ready,
    // Animates the camera height (1 = normal). Resolves when it arrives.
    fly(to, duration = 900) {
      covered = false;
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
      next: () => pilot.active && sailBy(1),
      prev: () => pilot.active && sailBy(-1),
      // Straight to one stop. The tour, if it is on, goes on from there.
      goTo(stopIndex) {
        if (!stops[stopIndex] || (stopIndex === dockedIndex && !pilot.course)) return;
        pilot.paused = false;
        sailTo(stopIndex);
      },
      pause(paused = !pilot.paused) {
        if (!pilot.active) return;
        pilot.paused = paused;
        // Resuming at a stop waits a moment before leaving.
        if (!paused && pilot.arrived) pilot.holdUntil = performance.now() + 1500;
        notifyPilot();
        startLoop();
      }
    },
    refreshFocus,
    // Day (false) or night (true); the sky changes over about a second.
    setNight(on) {
      nightTarget = on ? 1 : 0;
      if (compiled && !running && reducedMotion) render(performance.now());
      else startLoop();
    },
    dispose() {
      disposed = true;
      altitudeTween?.resolve();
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
      canvas.removeEventListener('lostpointercapture', onPointerUp);
      const resources = new Set();
      scene.traverse((object) => {
        if (object.geometry) resources.add(object.geometry);
        if (object.material) resources.add(object.material);
        if (object.isInstancedMesh) resources.add(object);
      });
      for (const resource of resources) resource.dispose();
      sea.dispose();
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
      labels.forEach((label) => label?.classList.add('is-hidden'));
    }
  };
}
