import { BackSide, Color, IcosahedronGeometry, Mesh, MeshLambertMaterial, ShaderMaterial, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { random } from './build.js';

// The light changes along the voyage: a clear day in the Algarve, a golden
// evening at the cape and dusk in Lisbon, with the city's lights on. Only
// colours change, so it costs nothing to draw.
export const LOOKS = {
  day: {
    horizon: '#cdeef2', zenith: '#4aa9e0', glow: '#fff6dc', hemiSky: '#eef7ff', hemiGround: '#adc3f3', hemi: 1.75,
    sun: '#fff0d4', power: 2.45, sea: '#ffffff', from: [-17, 21, 9], lamps: 0
  },
  gold: {
    horizon: '#ffd3a1', zenith: '#6d9fd6', glow: '#ffedb0', hemiSky: '#ffe9d6', hemiGround: '#a9a3dc', hemi: 1.55,
    sun: '#ffc88a', power: 2.7, sea: '#f3d9cf', from: [-19, 15, 7], lamps: 0.25
  },
  dusk: {
    horizon: '#f2a58e', zenith: '#40509f', glow: '#ffd39a', hemiSky: '#b9bdf6', hemiGround: '#6a5aa6', hemi: 1.75,
    sun: '#ffb59a', power: 1.5, sea: '#9a93cf', from: [-18, 15, 11], lamps: 1
  }
};

export function createSky() {
  const uniforms = {
    uHorizon: { value: new Color() },
    uZenith: { value: new Color() },
    uGlow: { value: new Color() },
    uSun: { value: new Vector3(-0.8, 0.12, -0.6).normalize() },
    uStars: { value: 0 }
  };
  const dome = new Mesh(
    new SphereGeometry(1, 32, 20),
    new ShaderMaterial({
      uniforms,
      side: BackSide,
      depthWrite: false,
      vertexShader: /*glsl*/ `
        varying vec3 vDir;
        void main(){
          vDir=position;
          gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
          gl_Position.z=gl_Position.w; // behind everything
        }`,
      fragmentShader: /*glsl*/ `
        uniform vec3 uHorizon,uZenith,uGlow,uSun;
        varying vec3 vDir;
        void main(){
          vec3 d=normalize(vDir);
          float up=max(d.y,0.);
          vec3 col=mix(uHorizon,uZenith,1.-pow(1.-min(1.,up*2.6),2.));
          float s=max(dot(d,uSun),0.);
          // The glow starts above the horizon, where the haze must match the sea.
          col=mix(col,uGlow,(pow(s,10.)*.55+smoothstep(.9975,.9985,s))*smoothstep(.0,.07,d.y));
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    })
  );
  dome.frustumCulled = false;
  dome.renderOrder = 3; // after the land and the sea: only the pixels left over
  dome.layers.set(1);

  // Low-poly clouds around the horizon, one mesh for all of them.
  const rand = random(8841),
    puffs = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + rand() * 0.25,
      far = 92 + rand() * 26,
      y = 8 + rand() * 17,
      size = 2.2 + rand() * 2.8;
    for (let k = 0, n = 3 + Math.floor(rand() * 3); k < n; k++) {
      const s = size * (1 - Math.abs(k - (n - 1) / 2) * 0.24);
      const g = new IcosahedronGeometry(1, 0);
      g.scale(s * 1.35, s * 0.62, s).rotateY(rand() * 3);
      g.translate((k - (n - 1) / 2) * size * 1.15, rand() * 0.5, 0);
      g.rotateY(-a - Math.PI / 2).translate(Math.cos(a) * far, y, Math.sin(a) * far);
      puffs.push(g);
    }
  }
  const material = new MeshLambertMaterial({ color: '#ffffff', flatShading: true, fog: false });
  const clouds = new Mesh(mergeGeometries(puffs), material);
  clouds.layers.set(1);
  clouds.frustumCulled = false;
  clouds.renderOrder = 2;

  return { dome, clouds, uniforms };
}
