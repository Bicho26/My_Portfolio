import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  DynamicDrawUsage,
  Euler,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  Quaternion,
  ShaderMaterial,
  Vector3
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { batch, blue, cream, darkWood, ink, red, white, wood } from './build.js';
import { MOORED } from './layout.js';
import { waveHeight } from './sea.js';

// Buoys along the channel, bobbing on the same waves as the yacht.
export function createBuoys(anchors) {
  // `lamp` says how much each part lights up when the buoy blinks at night.
  const band = (top, base, y, h, color, lamp = 0) => {
    const g = new CylinderGeometry(top, base, h, 10).translate(0, y, 0);
    const c = new Color(color),
      count = g.attributes.position.count,
      colors = new Float32Array(count * 3);
    for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i);
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    g.setAttribute('lamp', new Float32BufferAttribute(new Float32Array(count).fill(lamp), 1));
    return g;
  };
  const geometry = mergeGeometries([
    band(0.141, 0.113, 0.018, 0.173, '#faf9e6'),
    band(0.111, 0.145, 0.143, 0.082, '#ff5532', 0.45),
    band(0.069, 0.111, 0.204, 0.062, '#fffbd9'),
    band(0.033, 0.033, 0.259, 0.062, '#234765', 1)
  ]);
  const mesh = new InstancedMesh(
    geometry,
    new MeshLambertMaterial({ vertexColors: true, flatShading: true }),
    anchors.length
  );
  const matrix = new Matrix4();
  const deflection = new Float32Array(anchors.length);
  mesh.castShadow = true;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;

  // At night the buoys themselves blink: the lantern on top lights up
  // and the red band glows with it. The flashes run along the channel in
  // order, like a guide to follow. No extra mesh or draw call: a few lines
  // added to the buoys' own material, and nothing at all by day.
  const night = { uTime: { value: 0 }, uNight: { value: 0 } };
  mesh.material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, night);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float lamp;
        uniform float uTime, uNight;
        varying float vLamp;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float phase=fract(uTime*.45-float(gl_InstanceID)*.055);
        float flash=smoothstep(0.,.04,phase)*(1.-smoothstep(.12,.34,phase));
        vLamp=lamp*uNight*(.12+.88*flash);`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vLamp;')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.42,.16)*vLamp*2.2;'
      );
  };
  mesh.userData.setNight = (k) => {
    night.uNight.value = k;
  };

  mesh.userData.update = (t, boat, heading) => {
    night.uTime.value = t;
    const dx = Math.sin(heading),
      dz = Math.cos(heading);
    for (let i = 0; i < anchors.length; i++) {
      let { x, z } = anchors[i];
      // The bow wave nudges channel markers away from the hull.
      const along = (x - boat.x) * dx + (z - boat.z) * dz;
      const across = (x - boat.x) * dz - (z - boat.z) * dx;
      const clearance = 1.02 * Math.sqrt(Math.max(0, 1 - (along / 2.06) ** 2));
      // Keep the side of first contact until the hull has passed.
      if (clearance === 0 || Math.abs(across) > 1.3) deflection[i] = 0;
      else if (!deflection[i] && Math.abs(across) < clearance) deflection[i] = across < 0 ? -1 : 1;
      const side = deflection[i];
      const drift = side * Math.max(0, clearance - across * side) * Math.min(1, clearance * 2);
      x += dz * drift;
      z -= dx * drift;
      matrix.makeRotationZ(0.117 * Math.cos(1.7 * t + i) - drift * 0.25).setPosition(x, waveHeight(x, z, t), z);
      mesh.setMatrixAt(i, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return mesh;
}

// Store a short history of stern positions instead of rotating the entire
// wake with the boat. Water left behind in a turn continues spreading out.
export function createWake(noise) {
  const count = 38,
    lifetime = 1.94;
  const samples = Array.from({ length: count }, () => ({ x: 0, z: 0, dx: 0, dz: 0, born: -10, power: 0 }));
  const g = new BufferGeometry(),
    indices = [];
  const xyz = new Float32BufferAttribute(new Float32Array(count * 6), 3).setUsage(DynamicDrawUsage);
  const trail = new Float32BufferAttribute(new Float32Array(count * 6), 3).setUsage(DynamicDrawUsage);
  for (let i = 0; i < count - 1; i++) {
    const j = i * 2;
    indices.push(j, j + 1, j + 2, j + 2, j + 1, j + 3);
  }
  g.setAttribute('position', xyz);
  g.setAttribute('trail', trail);
  g.setIndex(indices);
  const m = new ShaderMaterial({
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
    uniforms: { uNoise: { value: noise }, uTime: { value: 0 }, uNight: { value: 0 } },
    vertexShader: /*glsl*/ `
      attribute vec3 trail;
      varying vec3 vTrail;
      varying vec2 vPosition;
      void main(){
        vTrail=trail;
        vPosition=position.xz;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: /*glsl*/ `
      uniform sampler2D uNoise;
      uniform float uTime, uNight;
      varying vec3 vTrail;
      varying vec2 vPosition;
      void main(){
        float age=vTrail.y;
        vec2 n=texture2D(uNoise,(vPosition*6.+uTime*.65)/128.).rg;
        float foam=texture2D(uNoise,(vPosition*19.+n*1.5)/128.).g;
        float x=abs(vTrail.x);
        float edge=x-.65-.22*(n.x-.5);
        float rim=1.-smoothstep(.028,.19,abs(edge));
        float froth=(1.-smoothstep(.05,.81,x))*smoothstep(.28,.78,n.y+.29*foam);
        float alpha=(rim*(.45+.53*foam)+froth*.77)*pow(1.-age,1.51)*vTrail.z;
        vec3 color=mix(vec3(.24,.91,.92),vec3(.99),rim+.25*foam);
        gl_FragColor=vec4(color*mix(vec3(1.),vec3(.36,.45,.68),uNight),alpha);
        #include <colorspace_fragment>
      }
    `
  });
  const mesh = new Mesh(g, m);
  mesh.layers.set(1);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.userData.setNight = (k) => (m.uniforms.uNight.value = k);
  let previous = -1,
    cursor = 0;
  mesh.userData.update = (t, pos, heading, speed) => {
    if (t - previous >= lifetime / count) {
      cursor = (cursor + 1) % count;
      previous = t;
    }
    const dx = Math.sin(heading),
      dz = Math.cos(heading);
    const s = samples[cursor];
    const sign = speed < 0 ? -1 : 1;
    s.x = pos.x - dx * 0.928 * sign;
    s.z = pos.z - dz * 0.928 * sign;
    s.dx = dx;
    s.dz = dz;
    s.born = t;
    s.power = Math.min(1, Math.max(0, (Math.abs(speed) - 0.17) * 0.276));
    let active = false,
      n = 0;
    for (let i = 0; i < count; i++) {
      const p = samples[(cursor - i + count) % count];
      const age = Math.min(1, (t - p.born) / lifetime);
      if (age >= 1) break;
      active ||= p.power > 0;
      const r = 0.83 + age * (1.71 + 1.63 * p.power);
      for (const side of [-1, 1]) {
        const x = p.x + side * r * p.dz,
          z = p.z - side * r * p.dx;
        xyz.setXYZ(n, x, waveHeight(x, z, t) + 0.039, z);
        trail.setXYZ(n, side, age, p.power);
        n++;
      }
    }
    mesh.visible = active && n >= 4;
    if (!mesh.visible) return;
    g.setDrawRange(0, 3 * (n - 2));
    m.uniforms.uTime.value = t;
    xyz.needsUpdate = trail.needsUpdate = true;
  };
  return mesh;
}

export function createGulls(sites) {
  // Bank in pairs above alternate headlands. Each bird is a single
  // folded silhouette with independent shoulder and wing-tip motion.
  // The whole flock is one mesh (one draw call per pass): each bird's
  // vertices are placed in world space on the CPU, 30 vertices a bird.
  const birds = [];
  const material = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide });
  const white = new Color('#fffcdf'),
    tip = new Color('#213652');
  for (const [index, site] of sites.entries()) {
    if (index % 2) continue;
    for (let i = 0; i < 2; i++) birds.push({ site, i, index, scale: i ? 0.725 : 0.91 });
  }
  const colors = [];
  for (let b = 0; b < birds.length; b++)
    for (let i = 0; i < 30; i++) colors.push(...(i % 15 >= 12 ? tip : white).toArray());
  const g = new BufferGeometry();
  const p = new Float32BufferAttribute(new Float32Array(birds.length * 90), 3).setUsage(DynamicDrawUsage);
  g.setAttribute('position', p);
  g.setAttribute('color', new Float32BufferAttribute(colors, 3));
  const flock = new Mesh(g, material);
  flock.castShadow = true;
  // The vertices move every frame, so a fixed bounding sphere would be wrong.
  flock.frustumCulled = false;

  const matrix = new Matrix4(),
    position = new Vector3(),
    rotation = new Euler(),
    quaternion = new Quaternion(),
    scale = new Vector3(),
    v = new Vector3();
  flock.userData.update = (t) => {
    let j = 0;
    for (const { site, i, index, scale: size } of birds) {
      const a = (site.port ? 1.45 : 2.156 + index * 1.632) + i * 0.312 + t * 0.316,
        r = 5.784 + i * 0.665;
      position.set(site.x + Math.sin(a) * r, 3.98 + 0.366 * Math.sin(2 * a) - i * 0.438, site.z + Math.cos(a) * r);
      rotation.set(0.086, a + Math.PI / 2, 0.281 * Math.cos(a + 0.712), 'YXZ');
      matrix.compose(position, quaternion.setFromEuler(rotation), scale.setScalar(size));
      const phase = t * 5.7 + i * 2.7;
      const beat = (0.6 + 0.4 * Math.sin(t * 0.97 + i)) * Math.cos(phase);
      for (const s of [-1, 1]) {
        const tail = [0, 0.031, -0.287],
          nose = [0, 0.05, 0.255],
          body = [0.075 * s, -0.013, -0.076];
        const back = [0.309 * s, 0.126 + 0.108 * beat, -0.066],
          front = [0.312 * s, 0.141 + 0.103 * beat, 0.094];
        const elbow = [0.51 * s, 0.084 + 0.188 * beat, -0.064],
          feather = [0.648 * s, 0.018 + 0.246 * beat, -0.231];
        for (const point of [
          tail,
          body,
          nose,
          body,
          nose,
          front,
          body,
          front,
          back,
          back,
          front,
          elbow,
          back,
          elbow,
          feather
        ]) {
          v.fromArray(point).applyMatrix4(matrix);
          p.setXYZ(j++, v.x, v.y, v.z);
        }
      }
    }
    p.needsUpdate = true;
  };
  return flock;
}

// A pod of dolphins that leaps now and then, out in the open sea. One
// instanced mesh; between leaps they are under water and nothing is drawn.
export function createDolphins(pods) {
  const count = 3;
  const g = new BufferGeometry();
  // A folded silhouette: rings along the body, then the fins.
  const rings = [
    [-0.62, 0.02, 0.0],
    [-0.4, 0.075, 0.02],
    [-0.1, 0.15, 0.03],
    [0.2, 0.15, 0.02],
    [0.42, 0.09, 0],
    [0.62, 0.025, -0.03]
  ];
  const xyz = [],
    rgb = [],
    back = new Color('#4a7396'),
    belly = new Color('#d9e8ee');
  const tri = (color, ...points) => {
    for (const p of points) {
      xyz.push(...p);
      rgb.push(...color.toArray());
    }
  };
  const at = ([z, r, y], k) => [r * Math.cos((k * Math.PI) / 3), y + r * Math.sin((k * Math.PI) / 3), z];
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < 6; k++) {
      const a = at(rings[i - 1], k),
        b = at(rings[i - 1], k + 1),
        c = at(rings[i], k),
        d = at(rings[i], k + 1);
      tri(k < 3 ? back : belly, a, b, c, c, b, d);
    }
  tri(back, [0, 0.14, 0.12], [0, 0.34, -0.12], [0, 0.14, -0.14]);
  for (const s of [-1, 1]) {
    tri(back, [0, 0.02, -0.56], [s * 0.24, 0.02, -0.78], [0, 0.02, -0.68]);
    tri(back, [s * 0.11, -0.02, 0.24], [s * 0.34, -0.12, 0.02], [s * 0.11, -0.04, 0.06]);
  }
  g.setAttribute('position', new Float32BufferAttribute(xyz, 3));
  g.setAttribute('color', new Float32BufferAttribute(rgb, 3));
  const mesh = new InstancedMesh(g, new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide }), count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  mesh.visible = false;
  const matrix = new Matrix4(),
    q = new Quaternion(),
    e = new Euler(),
    p = new Vector3(),
    one = new Vector3(1.25, 1.25, 1.25);
  const PERIOD = 6.5;
  mesh.userData.update = (t, boat) => {
    // Only the pod nearest to the boat leaps.
    let pod = pods[0];
    for (const o of pods) if (Math.hypot(o.x - boat.x, o.z - boat.z) < Math.hypot(pod.x - boat.x, pod.z - boat.z)) pod = o;
    const phase = t % PERIOD;
    mesh.visible = t > 0 && phase < 2.3 && Math.hypot(pod.x - boat.x, pod.z - boat.z) < 24;
    if (!mesh.visible) return;
    for (let i = 0; i < count; i++) {
      const k = (phase - i * 0.34) / 1.35; // 0 to 1 along the leap
      const u = Math.min(1.1, Math.max(-0.1, k));
      const run = (u - 0.5) * 3.6;
      p.set(
        pod.x + Math.sin(pod.heading) * run + Math.cos(pod.heading) * (i - 1) * 0.8,
        4 * u * (1 - u) * 1.35 - 0.25,
        pod.z + Math.cos(pod.heading) * run - Math.sin(pod.heading) * (i - 1) * 0.8
      );
      e.set(-Math.atan((1 - 2 * u) * 1.5), pod.heading, 0, 'YXZ');
      mesh.setMatrixAt(i, matrix.compose(p, q.setFromEuler(e), one));
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return mesh;
}

// The other boats: painted fishing boats at anchor, sails far up the river and
// the ferry that crosses it. Two instanced meshes and one plain one.
export function createTraffic(material) {
  const hull = (b, color, trim, l, w, h) => {
    const ring = [[0, l], [w, l * 0.35], [w, -l * 0.55], [w * 0.7, -l], [-w * 0.7, -l], [-w, -l * 0.55], [-w, l * 0.35]];
    ring.forEach(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length],
        rise = (q) => h * (1 + 0.45 * Math.max(0, q / l) ** 2);
      b.face(color, [x * 0.72, -0.15, z * 0.86], [u * 0.72, -0.15, v * 0.86], [u, rise(v), v], [x, rise(z), z]);
      b.face(trim, [x, rise(z) - 0.07, z], [u, rise(v) - 0.07, v], [u * 1.03, rise(v) + 0.02, v * 1.02], [x * 1.03, rise(z) + 0.02, z * 1.02]);
    });
    b.face('#e2b07a', ...ring.map(([x, z]) => [x * 0.93, h * 0.7, z * 0.93]));
  };
  const fishing = batch();
  hull(fishing, '#2f7fb8', '#ffcf3f', 0.95, 0.36, 0.34);
  fishing.box(white, 0, 0.5, -0.32, 0.4, 0.5, 0.46);
  fishing.box(red, 0, 0.77, -0.32, 0.48, 0.06, 0.56);
  fishing.light(1);
  fishing.box(ink, 0, 0.58, -0.08, 0.28, 0.17, 0.02);
  fishing.light(0);
  fishing.drum(wood, 0, 0.8, 0.22, 0.02, 0.028, 1.15, 6);
  fishing.beam(darkWood, [0, 0.55, 0.22], [0, 1.05, 0.72], 0.016);
  for (const s of [-1, 1]) fishing.drum('#ff8a3c', s * 0.38, 0.27, 0.1, 0.075, 0.075, 0.08, 8, 0, 0, Math.PI / 2);

  const sloop = batch();
  hull(sloop, white, blue, 1.2, 0.36, 0.34);
  sloop.drum(wood, 0, 1.6, 0.15, 0.022, 0.035, 2.9, 6);
  sloop.face(cream, [0, 0.55, 0.1], [0, 3, 0.13], [0.16, 0.6, -1.05]);
  sloop.face(white, [0, 0.5, 1.15], [0, 2.7, 0.18], [0.14, 0.52, 0.24]);

  const ferry = batch();
  hull(ferry, '#f47a2a', white, 2.6, 0.9, 0.62);
  ferry.box(white, 0, 0.98, -0.2, 1.4, 0.72, 3.4);
  ferry.box('#f47a2a', 0, 1.38, -0.2, 1.52, 0.1, 3.6);
  ferry.box(white, 0, 1.68, 0.5, 1, 0.5, 1.1);
  ferry.box(ink, 0, 1.98, 0.5, 1.1, 0.08, 1.2);
  ferry.light(1);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) ferry.box(ink, s * 0.7, 1.02, -1.6 + i * 0.46, 0.03, 0.3, 0.3);
  ferry.box(ink, 0, 1.72, 1.06, 0.8, 0.22, 0.02);
  ferry.light(0);
  ferry.drum(red, 0, 2, -0.8, 0.17, 0.2, 0.6, 8);

  const group = new Group();
  const fleet = (b, n) => {
    const shape = b.finish(material);
    const mesh = new InstancedMesh(shape.geometry, material, n);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    group.add(mesh);
    return mesh;
  };
  const moored = fleet(fishing, MOORED.length),
    sails = fleet(sloop, 3),
    ship = ferry.finish(material);
  group.add(ship);
  const m = new Matrix4(),
    p = new Vector3(),
    q = new Quaternion(),
    e = new Euler(),
    one = new Vector3(1, 1, 1);
  const put = (mesh, i, x, z, heading, t, roll) => {
    p.set(x, waveHeight(x, z, t), z);
    q.setFromEuler(e.set(0.04 * Math.sin(t * 1.2 + i), heading, roll, 'YXZ'));
    mesh.setMatrixAt(i, m.compose(p, q, one));
  };
  group.userData.update = (t, boat) => {
    const river = boat.z < -68;
    sails.visible = ship.visible = river;
    MOORED.forEach(([x, z, h], i) => put(moored, i, x, z, h + 0.12 * Math.sin(t * 0.3 + i), t, 0.05 * Math.sin(t * 1.5 + i * 2)));
    moored.instanceMatrix.needsUpdate = true;
    if (!river) return;
    for (let i = 0; i < 3; i++) {
      const a = t * 0.03 + i * 2.1;
      put(sails, i, 76 + 11 * Math.cos(a), -78 + 4.5 * Math.sin(a), Math.atan2(-11 * Math.sin(a), 4.5 * Math.cos(a)), t, 0.1);
    }
    sails.instanceMatrix.needsUpdate = true;
    // Back and forth, with a rest at each quay.
    const k = Math.min(1, Math.max(-1, 1.25 * Math.sin(t * 0.09)));
    ship.position.set(60, 0.02 + 0.5 * waveHeight(60, -78, t), -78.4 + 6.6 * k);
    ship.rotation.y = 0.06 * Math.cos(t * 0.09);
  };
  return group;
}
