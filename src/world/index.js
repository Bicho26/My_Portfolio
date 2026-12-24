import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  Mesh,
  MeshLambertMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Points,
  Scene,
  Vector3,
  WebGLRenderer
} from 'three';
import { createBoat } from './boat.js';
import { createGulls, createWake } from './life.js';
import { LOOKS, SHOTS, clamp, smooth } from './route.js';
import { createSea, waveHeight } from './sea.js';
import { air, createClouds, createSky, haloMaterial, weather } from './sky.js';

const SLICE = 16;
const breathe = () => new Promise((resolve) => setTimeout(resolve));

// The coast is built in a worker, so that the page can be read and scrolled
// meanwhile. Where workers are not allowed, it is built here.
function coastSlices() {
  const here = () => import('./coast.js').then((m) => m.buildCoast());
  return new Promise((resolve) => {
    let worker;
    try {
      worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    } catch {
      return resolve(here());
    }
    worker.onmessage = ({ data }) => (resolve(data), worker.terminate());
    worker.onerror = () => (worker.terminate(), resolve(here()));
  });
}

/**
 * Mounts the voyage in `container`. The page drives it with `sail(t)`: 0 is the
 * first shot in route.js, 1 the second, and so on, with everything in between.
 */
export async function createWorld(container, { calm = false } = {}) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const renderer = new WebGLRenderer({ antialias: devicePixelRatio < 1.5, powerPreference: 'high-performance' });
  const building = coastSlices();
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.info.autoReset = false;
  await breathe();

  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.3, 700);
  camera.layers.enable(1); // layer 1: what is not reflected
  const hemi = new HemisphereLight();
  const sun = new DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 20, bottom: -20, near: 1, far: 110 });
  sun.shadow.normalBias = 0.05;
  sun.shadow.bias = -0.0006;
  sun.shadow.intensity = 0.8;
  const sky = createSky();
  sky.stars.layers.set(1);
  sky.dome.layers.set(1);
  scene.add(hemi, sun, sun.target, sky.dome, sky.stars);
  await breathe();

  const sea = createSea();
  await breathe();
  const boat = createBoat();
  for (const part of [boat, ...boat.children]) weather(part.material, { tint: false });
  const wake = createWake(sea.noise);
  const gulls = createGulls();
  const clouds = createClouds();
  scene.add(sea.mesh, boat, wake, gulls, clouds);

  const slices = [];
  const material = weather(new MeshLambertMaterial({ flatShading: true, side: DoubleSide }));
  for (const { key, position, tint, index, glow } of await building) {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(position, 3));
    g.setAttribute('tint', new BufferAttribute(tint, 4, true));
    g.setIndex(new BufferAttribute(index, 1));
    g.computeBoundingSphere();
    const mesh = new Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    const part = { x: (key + 0.5) * SLICE, mesh, halos: null };
    if (glow.length) {
      const n = glow.length / 7, p = new Float32Array(n * 3), s = new Float32Array(n), c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        p.set(glow.subarray(i * 7, i * 7 + 3), i * 3);
        s[i] = glow[i * 7 + 3];
        c.set(glow.subarray(i * 7 + 4, i * 7 + 7), i * 3);
      }
      const h = new BufferGeometry();
      h.setAttribute('position', new BufferAttribute(p, 3));
      h.setAttribute('size', new BufferAttribute(s, 1));
      h.setAttribute('color', new BufferAttribute(c, 3));
      part.halos = new Points(h, haloMaterial);
      part.halos.matrixAutoUpdate = false;
      part.halos.renderOrder = 8;
      scene.add(part.halos);
    }
    slices.push(part);
  }

  // --- What the camera sees at each moment ------------------------------------------
  const looks = SHOTS.map(({ look }) => {
    const o = {};
    for (const [k, v] of Object.entries(LOOKS[look])) o[k] = typeof v === 'string' ? new Color(v) : Array.isArray(v) ? new Vector3(...v) : v;
    return o;
  });
  const eye = new Vector3(), focus = new Vector3(), boatAt = new Vector3(), sunDir = new Vector3();
  let width = 1, height = 1, tall = false, shift = 0, lift = 0;
  const shot = (i) => {
    const s = SHOTS[clamp(i, 0, SHOTS.length - 1)];
    return tall ? { ...s, ...s.tall } : s;
  };
  // A smooth curve through the shots, that slows down at each one.
  const spline = (get, i, k) => {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const m = Math.sign(c - b) === Math.sign(b - a) ? (c - a) / 2 : 0, n = Math.sign(d - c) === Math.sign(c - b) ? (d - b) / 2 : 0;
    const k2 = k * k, k3 = k2 * k;
    return b * (2 * k3 - 3 * k2 + 1) + m * 0.5 * (k3 - 2 * k2 + k) + c * (3 * k2 - 2 * k3) + n * 0.5 * (k3 - k2);
  };
  let fov = 36, aside = 1;
  function stage(t) {
    const i = Math.min(SHOTS.length - 2, Math.floor(t)), k = t - i;
    const s = (f) => spline((n) => f(shot(n)), i, k);
    eye.set(s((o) => o.eye[0]), s((o) => o.eye[1]), s((o) => o.eye[2]));
    // Through the arch of Benagil, behind the boat.
    eye.z += (0.5 - eye.z) * smooth(eye.x, 104, 113.5) * (1 - smooth(eye.x, 125, 138));
    focus.set(s((o) => o.at[0]), s((o) => o.at[1]), s((o) => o.at[2]));
    fov = s((o) => o.fov);
    aside = s((o) => (o.wide ? 0 : 1));
    boatAt.set(s((o) => o.boat[0]), 0, s((o) => o.boat[1]));

    const a = looks[i], b = looks[i + 1], e = smooth(k, 0.12, 0.88), mix = (key) => a[key] + (b[key] - a[key]) * e;
    air.uTop.value.lerpColors(a.top, b.top, e);
    air.uHorizon.value.lerpColors(a.horizon, b.horizon, e);
    air.uGlow.value.lerpColors(a.glow, b.glow, e);
    air.uSun.value.lerpVectors(a.sun, b.sun, e);
    air.uLamp.value = mix('lamp');
    air.uStars.value = mix('stars');
    const f = shot(i).fog, g = shot(i + 1).fog;
    air.uFog.value.set(f[0] + (g[0] - f[0]) * e, f[1] + (g[1] - f[1]) * e);
    hemi.color.lerpColors(a.above, b.above, e);
    hemi.groundColor.lerpColors(a.below, b.below, e);
    hemi.intensity = mix('hemi');
    sun.color.lerpColors(a.light, b.light, e);
    sun.intensity = mix('power');
    sea.uniforms.uDeep.value.lerpColors(a.deep, b.deep, e);
    sea.uniforms.uShallow.value.lerpColors(a.shallow, b.shallow, e);
    sea.uniforms.uLight.value.copy(sun.color).multiplyScalar(clamp(sun.intensity / 2.6));
  }

  // --- Drawing ------------------------------------------------------------------------
  let wanted = 0, now = 0, time = 0, heading = Math.PI / 2, speed = 0, frame = 0;
  let running = false, id = 0, last = 0, stillFor = 0;
  const pointer = { x: 0, y: 0, px: 0, py: 0 };
  const lastX = { boat: 0 };

  function draw(dt) {
    stage(now);
    // The boat: it turns around to sail back when the page scrolls up.
    const vx = dt ? (boatAt.x - lastX.boat) / dt : 0;
    lastX.boat = boatAt.x;
    speed += (Math.min(16, Math.abs(vx)) - speed) * Math.min(1, dt * 5);
    if (Math.abs(vx) > 0.6) {
      const to = vx > 0 ? Math.PI / 2 : -Math.PI / 2;
      heading += (to - heading) * Math.min(1, dt * 3.2);
    }
    const sway = calm ? 0 : 1;
    const h = waveHeight(boatAt.x, boatAt.z, time);
    boat.position.set(boatAt.x, h * sway, boatAt.z);
    const pitch = waveHeight(boatAt.x + 1.2, boatAt.z, time) - waveHeight(boatAt.x - 1.2, boatAt.z, time);
    boat.rotation.set(-pitch * 0.4 * Math.sin(heading) * sway - speed * 0.006, heading, (Math.sin(time * 0.9) * 0.035 + speed * 0.008) * sway, 'YXZ');
    boat.userData.update(time, speed, 0);
    wake.userData.update(time, boatAt, heading, speed);
    gulls.visible = air.uLamp.value < 0.8;
    if (gulls.visible) gulls.userData.update(time, focus.x, 0);

    pointer.px += (pointer.x - pointer.px) * Math.min(1, dt * 3);
    pointer.py += (pointer.y - pointer.py) * Math.min(1, dt * 3);
    camera.position.copy(eye);
    camera.position.x += pointer.px * 0.55;
    camera.position.y += pointer.py * 0.25;
    camera.fov = fov;
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    // Moves the picture towards the free part of the screen, beside the text.
    camera.projectionMatrix.elements[8] = -shift * aside;
    camera.projectionMatrix.elements[9] = -lift;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();

    const reach = air.uFog.value.y * 0.92 - SLICE / 2; // beyond, only haze
    for (const s of slices) {
      const on = Math.abs(s.x - camera.position.x) < reach;
      s.mesh.visible = on;
      if (s.halos) s.halos.visible = on && air.uLamp.value > 0.02;
    }

    clouds.position.set(camera.position.x * 0.93, 0, 0);
    clouds.rotation.y = camera.position.x * 0.0016 + time * 0.0006;
    clouds.visible = air.uStars.value < 0.7;

    sunDir.copy(air.uSun.value);
    sunDir.y = Math.max(0.16, sunDir.y);
    sunDir.normalize();
    // The shadow map moves in whole steps, so that shadows never crawl.
    const cx = Math.round((focus.x * 0.6 + boatAt.x * 0.4) * 2) / 2;
    sun.target.position.set(cx, 0, -7);
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 55);
    air.uTime.value = time;
    sea.place(camera, boatAt, heading);

    renderer.info.reset();
    // Shadows and the reflection are drawn less often than the picture. Their
    // matrices are kept, so what does not move stays in its place. While the
    // camera travels, the reflection has to follow it in every frame.
    if (fresh || frame % (dirty ? 2 : 4) === 0) renderer.shadowMap.needsUpdate = true;
    if (quality.mirror && (fresh || dirty || frame % 2 === 1)) sea.reflect(renderer, scene, camera, focus);
    fresh = false;
    sea.uniforms.uMirrored.value = quality.mirror ? 1 : 0;
    renderer.render(scene, camera);
    frame++;
  }

  // --- Quality: measured, never guessed ----------------------------------------------------
  const maxRatio = Math.min(devicePixelRatio, coarse ? 1.5 : 1.75);
  const quality = { ratio: maxRatio, mirror: true, slow: 0, fast: 0, since: 0 };
  function measure(ms) {
    if (ms > 200) return; // a pause, not a slow frame
    quality.since++;
    quality.slow = quality.slow * 0.94 + ms * 0.06;
    if (quality.since < 45 || quality.slow < 24) return;
    quality.since = 0;
    if (quality.ratio > 1) quality.ratio = Math.max(1, quality.ratio - 0.25);
    else if (quality.mirror) quality.mirror = false;
    else if (quality.ratio > 0.7) quality.ratio -= 0.15;
    else return;
    quality.slow = 16;
    size();
  }

  let dirty = true, fresh = true; // fresh: everything has to be drawn again
  function tick(at) {
    if (!running) return;
    id = requestAnimationFrame(tick);
    // With the page at rest only the water moves: half the frames are enough.
    if (stillFor > 1.5 && at - last < 30) return;
    const ms = at - last;
    last = at;
    const dt = Math.min(0.1, ms / 1000);
    if (stillFor <= 1.5) measure(ms);
    if (!calm) time += dt;
    const gap = wanted - now;
    dirty = Math.abs(gap) > 0.0004 || Math.abs(pointer.x - pointer.px) > 0.01;
    now = Math.abs(gap) > 0.0004 ? now + gap * (1 - Math.exp(-dt * 5.2)) : wanted;
    stillFor = dirty ? 0 : stillFor + dt;
    draw(dt);
    if (calm && !dirty) pause();
  }
  function play() {
    if (running) return;
    running = true;
    last = performance.now();
    id = requestAnimationFrame(tick);
  }
  function pause() {
    running = false;
    cancelAnimationFrame(id);
  }

  function size() {
    renderer.setPixelRatio(quality.ratio);
    renderer.setSize(width, height, false);
    air.uPixel.value = (height * quality.ratio) / 1000;
    const k = quality.ratio * Math.min(0.5, 900 / (Math.max(width, height) * quality.ratio));
    sea.resize(width, height, k);
    dirty = fresh = true;
  }
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    tall = w / h < 0.95;
    camera.aspect = w / h;
    shift = tall ? 0 : clamp((w / h - 1) * 0.36, 0.1, 0.3);
    lift = tall ? 0.36 : 0;
    size();
    if (!running) {
      draw(0);
    }
  }
  new ResizeObserver(resize).observe(container);
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || calm) return;
    pointer.x = (event.clientX / innerWidth - 0.5) * 2;
    pointer.y = (0.5 - event.clientY / innerHeight) * 2;
  }, { passive: true });

  resize();
  await renderer.compileAsync(scene, camera);
  draw(0);
  container.append(renderer.domElement);

  return {
    canvas: renderer.domElement,
    sail(t) {
      wanted = clamp(t, 0, SHOTS.length - 1);
      if (calm) play();
    },
    // Goes there at once, without the trip.
    jump(t) {
      now = wanted = clamp(t, 0, SHOTS.length - 1);
      stage(now);
      lastX.boat = boatAt.x;
      heading = Math.PI / 2;
      wake.userData.reset();
      dirty = fresh = true;
      if (!running) draw(0);
    },
    get at() {
      return now;
    },
    play,
    pause,
    stats: () => ({ ...renderer.info.render, ratio: quality.ratio, mirror: quality.mirror })
  };
}
