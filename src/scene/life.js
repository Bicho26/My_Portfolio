import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  DynamicDrawUsage,
  Euler,
  Float32BufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { waveHeight } from './sea.js';

// Buoys on the navigable channel bob on the same waves as the yacht.
export function createBuoys(route, port) {
  const anchors = route.getSpacedPoints(Math.round(route.getLength() / 2.28));
  anchors.unshift({ x: port.x + 9.421, z: port.z + 1.48 }, { x: port.x + 10.846, z: port.z + 0.43 });
  const band = (top, base, y, h, color) => {
    const g = new CylinderGeometry(top, base, h, 10).translate(0, y, 0);
    const c = new Color(color),
      colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i);
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    return g;
  };
  const geometry = mergeGeometries([
    band(0.141, 0.113, 0.018, 0.173, '#faf9e6'),
    band(0.111, 0.145, 0.143, 0.082, '#ff5532'),
    band(0.069, 0.111, 0.204, 0.062, '#fffbd9'),
    band(0.033, 0.033, 0.259, 0.062, '#234765')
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

  // At night each buoy carries a small blinking light. The flashes run
  // along the channel in order, like a guide to follow. One draw call for
  // all of them: the lights share the buoys' instance matrices, and each
  // one turns itself into a glow facing the camera.
  const lights = new InstancedMesh(
    new PlaneGeometry(1.7, 1.7),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uNight: { value: 0 } },
      vertexShader: /*glsl*/ `
        uniform float uTime, uNight;
        varying vec2 vUV;
        varying float vGlow;
        void main(){
          vUV=uv*2.-1.;
          vec4 eye=modelViewMatrix*instanceMatrix*vec4(0.,.34,0.,1.);
          eye.xy+=position.xy;
          eye.z+=.25;
          float phase=fract(uTime*.45-float(gl_InstanceID)*.055);
          float flash=smoothstep(0.,.04,phase)*(1.-smoothstep(.1,.32,phase));
          vGlow=uNight*(.35+1.25*flash);
          gl_Position=projectionMatrix*eye;
        }
      `,
      fragmentShader: /*glsl*/ `
        varying vec2 vUV;
        varying float vGlow;
        void main(){
          float r=length(vUV);
          // A warm halo around a near-white core, blended over the water
          // (not added), so it reads as a red-orange light on any sea colour.
          float glow=pow(max(0.,1.-r),.8);
          vec3 color=mix(vec3(1.,.42,.12),vec3(1.,.88,.62),smoothstep(.78,.95,1.-r));
          gl_FragColor=vec4(color,min(1.,glow*glow*vGlow*2.6));
          #include <colorspace_fragment>
        }
      `
    }),
    anchors.length
  );
  lights.instanceMatrix = mesh.instanceMatrix;
  lights.frustumCulled = false;
  lights.layers.set(1); // not drawn into the water's reflection pass
  lights.visible = false;
  mesh.add(lights);
  mesh.userData.lights = lights;
  mesh.userData.setNight = (k) => {
    lights.material.uniforms.uNight.value = k;
  };

  // `shift` is where the world is drawn (see the endless sea in scene.js):
  // the buoys bob on the waves at the place they are drawn.
  mesh.userData.update = (t, boat, heading, shift = { x: 0, z: 0 }) => {
    lights.material.uniforms.uTime.value = t;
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
      matrix.makeRotationZ(0.117 * Math.cos(1.7 * t + i) - drift * 0.25).setPosition(x, waveHeight(x + shift.x, z + shift.z, t), z);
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
