import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderer
} from 'three';

// Phase 2: a light 3D scene with a sea and a placeholder boat.
// Everything here is chosen for speed: no textures, no models, no shadows,
// one shader for the whole sea, and a capped pixel ratio.

const SKY = new Color('#9fd3ea');
const ROUTE_LENGTH = 24; // world units from the first to the last milestone
const MAX_PIXEL_RATIO = 1.5;

// The same wave formula runs in the sea shader (GPU) and in `waveHeight`
// (CPU), so the boat always floats on the visible surface.
const WAVES = [
  // [dirX, dirZ, frequency, speed, amplitude]
  [1.0, 0.3, 0.35, 0.9, 0.18],
  [-0.4, 1.0, 0.55, 1.3, 0.1],
  [0.7, -0.8, 0.9, 1.7, 0.05]
];

function waveHeight(x, z, t) {
  let h = 0;
  for (const [dx, dz, f, s, a] of WAVES) h += a * Math.sin((dx * x + dz * z) * f + t * s);
  return h;
}

const waveGLSL = WAVES.map(
  ([dx, dz, f, s, a]) =>
    `h += ${a.toFixed(3)} * sin((${dx.toFixed(2)} * p.x + ${dz.toFixed(2)} * p.y) * ${f.toFixed(3)} + uTime * ${s.toFixed(2)});`
).join('\n      ');

function createSea() {
  // 80×80 segments is plenty for gentle waves and costs almost nothing.
  const geometry = new PlaneGeometry(200, 200, 80, 80);
  geometry.rotateX(-Math.PI / 2);

  const material = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new Color('#2a7fb8') },
      uShallow: { value: new Color('#4cb5d8') },
      uFoam: { value: new Color('#e6f6fb') },
      uSky: { value: SKY },
      uFogNear: { value: 25 },
      uFogFar: { value: 90 }
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying float vHeight;
      varying float vDepth;
      void main() {
        vec3 pos = position;
        vec2 p = pos.xz;
        float h = 0.0;
      ${waveGLSL}
        pos.y += h;
        vHeight = h;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uFoam;
      uniform vec3 uSky;
      uniform float uFogNear;
      uniform float uFogFar;
      varying float vHeight;
      varying float vDepth;
      void main() {
        float k = smoothstep(-0.35, 0.35, vHeight);
        vec3 color = mix(uDeep, uShallow, k);
        color = mix(color, uFoam, smoothstep(0.24, 0.34, vHeight) * 0.35);
        float fog = smoothstep(uFogNear, uFogFar, vDepth);
        gl_FragColor = vec4(mix(color, uSky, fog), 1.0);
      }
    `
  });

  return new Mesh(geometry, material);
}

function createBoat() {
  const boat = new Group();
  const hullMaterial = new MeshLambertMaterial({ color: '#8b5a2b', flatShading: true });
  const deckMaterial = new MeshLambertMaterial({ color: '#d9b38c', flatShading: true });
  const sailMaterial = new MeshLambertMaterial({ color: '#fdfaf3', flatShading: true });
  const flagMaterial = new MeshLambertMaterial({ color: '#e76f51', flatShading: true });

  // Hull: a box with a pointed bow (a square cone laid on its side).
  // The bow points to -z; the whole boat is turned later to face its route.
  const hull = new Mesh(new BoxGeometry(1.0, 0.45, 2.2), hullMaterial);
  hull.position.y = 0.2;
  const bow = new Mesh(new ConeGeometry(Math.SQRT1_2, 0.9, 4, 1, false, Math.PI / 4), hullMaterial);
  bow.scale.set(1, 1, 0.45);
  bow.rotation.x = -Math.PI / 2;
  bow.position.set(0, 0.2, -1.55);
  const deck = new Mesh(new BoxGeometry(0.9, 0.06, 2.0), deckMaterial);
  deck.position.y = 0.45;

  const mast = new Mesh(new CylinderGeometry(0.04, 0.05, 2.4, 6), deckMaterial);
  mast.position.set(0, 1.65, -0.2);

  // Sail: a thin triangle (3-sided cone squashed flat).
  const sail = new Mesh(new ConeGeometry(0.8, 1.9, 3, 1), sailMaterial);
  sail.scale.set(1, 1, 0.05);
  sail.rotation.y = Math.PI / 2;
  sail.position.set(0, 1.65, 0.35);

  const flag = new Mesh(new BoxGeometry(0.02, 0.18, 0.32), flagMaterial);
  flag.position.set(0, 2.77, -0.04);

  boat.add(hull, bow, deck, mast, sail, flag);
  return boat;
}

export function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Mounts the 3D scene inside `container` and returns a small API.
 * `moveTo(progress)` glides the boat to a point (0 to 1) along a straight route;
 * Phase 3 will replace the straight line with a curved route.
 */
export function createScene(container, { reducedMotion = false } = {}) {
  const renderer = new WebGLRenderer({
    antialias: window.devicePixelRatio < 2,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  renderer.setClearColor(SKY);
  container.append(renderer.domElement);

  const scene = new Scene();
  scene.fog = new Fog(SKY, 25, 90);

  const camera = new PerspectiveCamera(40, 1, 0.1, 150);

  scene.add(new HemisphereLight('#dff3ff', '#0f4c75', 1.6));
  const sun = new DirectionalLight('#fff4e0', 1.8);
  sun.position.set(5, 10, 4);
  scene.add(sun);

  const sea = createSea();
  scene.add(sea);

  const boat = createBoat();
  boat.rotation.y = -Math.PI / 2; // bow points along +x, the direction of travel
  scene.add(boat);

  const routeStartX = -ROUTE_LENGTH / 2;
  let boatX = routeStartX;
  let targetX = routeStartX;

  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Pull the camera back on narrow (portrait) screens so the boat still fits.
    camera.position.y = 3.2;
    camera.position.z = camera.aspect < 1 ? 20 : 14;
    // Shift the picture up so the boat sits in the top third of the screen,
    // above the timeline and the milestone card.
    camera.setViewOffset(width, height, 0, height * 0.24, width, height);
    camera.updateProjectionMatrix();
    if (!running) render(performance.now());
  }

  function render(now) {
    const t = reducedMotion ? 0 : now / 1000;
    sea.material.uniforms.uTime.value = t;

    // Ease the boat toward its target; frame-rate independent.
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    boatX += (targetX - boatX) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 2.5));

    const y = waveHeight(boatX, 0, t);
    const slopeX = waveHeight(boatX + 0.5, 0, t) - waveHeight(boatX - 0.5, 0, t);
    const slopeZ = waveHeight(boatX, 0.5, t) - waveHeight(boatX, -0.5, t);
    boat.position.set(boatX, y, 0);
    boat.rotation.z = slopeX * 0.6;
    boat.rotation.x = -slopeZ * 0.6;

    // The camera follows the boat gently along the route.
    camera.position.x += (boatX - camera.position.x) * (reducedMotion ? 1 : Math.min(1, dt * 3));
    camera.lookAt(camera.position.x, 1, 0);
    sea.position.x = Math.round(camera.position.x / 10) * 10; // keep the sea under the camera

    renderer.render(scene, camera);
  }

  // Only animate while the canvas is visible and the tab is open.
  let running = false;
  let visible = true;
  let lastTime = performance.now();

  function loop(now) {
    if (!running) return;
    render(now);
    requestAnimationFrame(loop);
  }

  function start() {
    if (running || reducedMotion || !visible || document.hidden) return;
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visible ? start() : stop();
  });
  intersectionObserver.observe(container);

  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVisibility);

  resize();
  camera.position.x = boatX;
  render(performance.now());
  start();

  return {
    moveTo(progress) {
      targetX = routeStartX + Math.max(0, Math.min(1, progress)) * ROUTE_LENGTH;
      if (!running) render(performance.now());
    },
    dispose() {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
