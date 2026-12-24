import { BufferGeometry, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Mesh, MeshLambertMaterial, ShaderMaterial, Uint8BufferAttribute } from 'three';
import { waveHeight } from './sea.js';
import { air, skyGlsl, weather } from './sky.js';

// The wake remembers where the stern has been, so the water left behind in a
// turn goes on spreading out.
export function createWake(noise) {
  const count = 40, life = 3.2;
  const trail = Array.from({ length: count }, () => ({ x: 0, z: 0, dx: 1, dz: 0, born: -99, power: 0 }));
  const g = new BufferGeometry();
  const xyz = new Float32BufferAttribute(new Float32Array(count * 6), 3).setUsage(DynamicDrawUsage);
  const data = new Float32BufferAttribute(new Float32Array(count * 6), 3).setUsage(DynamicDrawUsage);
  const index = [];
  for (let i = 0; i < count - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  g.setAttribute('position', xyz);
  g.setAttribute('trail', data);
  g.setIndex(index);
  const mesh = new Mesh(
    g,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: { ...air, uNoise: { value: noise } },
      vertexShader: 'attribute vec3 trail;varying vec3 vT;varying vec3 vP;void main(){vT=trail;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: /*glsl*/ `
        ${skyGlsl}
        uniform sampler2D uNoise;
        varying vec3 vT;
        varying vec3 vP;
        void main(){
          float x=abs(vT.x);
          vec2 n=texture2D(uNoise,vP.xz*.16).rg-.5;
          vec2 m=texture2D(uNoise,vP.xz*.5).rg-.5;
          float rim=1.-smoothstep(.03,.2,abs(x-.74+n.x*.5));
          float froth=(1.-smoothstep(.1,.8,x))*smoothstep(-.05,.16,m.x+n.y);
          float a=(rim*(.5+m.y*1.2)+froth*.7)*pow(1.-vT.y,1.6)*vT.z;
          float lum=clamp(dot(uHorizon,vec3(.4))+.12,.2,1.);
          gl_FragColor=vec4(mix(vec3(1.),uHorizon,.35)*lum,clamp(a,0.,.9));
          #include <colorspace_fragment>
        }`
    })
  );
  mesh.layers.set(1);
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  let cursor = 0, last = -1;
  mesh.userData.reset = () => trail.forEach((s) => (s.born = -99));
  mesh.userData.update = (t, boat, heading, speed) => {
    if (t - last > life / count) {
      cursor = (cursor + 1) % count;
      last = t;
    }
    const dx = Math.sin(heading), dz = Math.cos(heading), s = trail[cursor];
    Object.assign(s, { x: boat.x - dx * 0.9, z: boat.z - dz * 0.9, dx, dz, born: t, power: Math.min(1, Math.max(0, (speed - 0.3) * 0.22)) });
    let n = 0, active = false;
    for (let i = 0; i < count; i++) {
      const p = trail[(cursor - i + count) % count], age = (t - p.born) / life;
      if (age >= 1) break;
      active ||= p.power > 0.01;
      const r = 0.34 + age * (1 + 2.2 * p.power);
      for (const side of [-1, 1]) {
        const x = p.x + side * r * p.dz, z = p.z - side * r * p.dx;
        xyz.setXYZ(n, x, waveHeight(x, z, t) + 0.03, z);
        data.setXYZ(n++, side, age, p.power);
      }
    }
    mesh.visible = active && n >= 4;
    if (!mesh.visible) return;
    g.setDrawRange(0, 3 * (n - 2));
    xyz.needsUpdate = data.needsUpdate = true;
  };
  return mesh;
}

// Gulls that keep the boat company, one mesh for the whole flock.
export function createGulls() {
  const birds = [[0, 5.2, 4.6, 0.8], [2.1, 6.4, 5.4, 0.7], [4, 8.2, 6.4, 0.75], [5.2, 10, 7.2, 0.62]];
  const PER = 24;
  const g = new BufferGeometry();
  const p = new Float32BufferAttribute(new Float32Array(birds.length * PER * 3), 3).setUsage(DynamicDrawUsage);
  const tint = new Uint8Array(birds.length * PER * 4);
  for (let i = 0; i < birds.length * PER; i++) tint.set(i % 12 >= 9 ? [62, 74, 98, 0] : [255, 252, 238, 0], i * 4);
  g.setAttribute('position', p);
  g.setAttribute('tint', new Uint8BufferAttribute(tint, 4, true));
  const mesh = new Mesh(g, weather(new MeshLambertMaterial({ flatShading: true, side: DoubleSide })));
  mesh.frustumCulled = false;
  mesh.userData.update = (t, cx, cz) => {
    let j = 0;
    birds.forEach(([phase, r, h, size], i) => {
      const a = phase + t * 0.3 * (i % 2 ? 1 : -1), dir = i % 2 ? 1 : -1;
      const x = cx + Math.cos(a) * r * 1.6, z = cz - 5 + Math.sin(a) * r * 0.7, y = h + Math.sin(t * 0.6 + i) * 0.4;
      const fx = -Math.sin(a) * dir, fz = Math.cos(a) * dir;
      const beat = Math.sin(t * 6 + i * 2.2) * (0.55 + 0.45 * Math.sin(t * 0.8 + i * 1.7));
      const at = (s, u, f) => p.setXYZ(j++, x + size * (fz * s + fx * f), y + size * u, z + size * (-fx * s + fz * f));
      for (const s of [-1, 1]) {
        at(0, 0.03, -0.3), at(0.08 * s, -0.02, -0.05), at(0, 0.05, 0.28);
        const e = 0.12 + 0.12 * beat, w = 0.02 + 0.34 * beat;
        at(0.05 * s, 0.03, 0.12), at(0.4 * s, e, 0.1), at(0.05 * s, 0.02, -0.1);
        at(0.05 * s, 0.02, -0.1), at(0.4 * s, e, 0.1), at(0.38 * s, e, -0.08);
        at(0.4 * s, e, 0.1), at(0.82 * s, w, -0.14), at(0.38 * s, e, -0.08);
      }
    });
    p.needsUpdate = true;
  };
  return mesh;
}
