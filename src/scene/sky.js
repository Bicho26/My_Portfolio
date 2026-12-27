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
  },
  // Dark mode: a clear moonlit night, the same along the whole coast.
  night: {
    horizon: '#27437f', zenith: '#050a24', glow: '#dfe9ff', hemiSky: '#8aa9ee', hemiGround: '#343a78', hemi: 1.1,
    sun: '#bcd0ff', power: 1.3, sea: '#4a63a0', from: [-17, 19, 10], lamps: 1.35
  }
};
const SUN = new Vector3(-0.8, 0.12, -0.6).normalize(),
  MOON = new Vector3(-0.3, 0.23, -0.9).normalize();

export function createSky() {
  const uniforms = {
    uHorizon: { value: new Color() },
    uZenith: { value: new Color() },
    uGlow: { value: new Color() },
    uSun: { value: SUN.clone() },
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
        uniform float uStars;
        varying vec3 vDir;
        void main(){
          vec3 d=normalize(vDir);
          float up=max(d.y,0.);
          vec3 col=mix(uHorizon,uZenith,1.-pow(1.-min(1.,up*2.6),2.));
          float s=max(dot(d,uSun),0.);
          // The glow starts above the horizon, where the haze must match the sea.
          col=mix(col,uGlow,(pow(s,10.+50.*uStars)*(.55-.3*uStars)+smoothstep(.9975,.9985,s))*smoothstep(.0,.07,d.y));
          if(uStars>0.){
            vec2 p=vec2(atan(d.x,-d.z)*34.,d.y*38.),cell=floor(p);
            vec3 r=fract(sin(vec3(dot(cell,vec2(127.1,311.7)),dot(cell,vec2(269.5,183.3)),dot(cell,vec2(419.2,371.9))))*43758.5);
            float star=1.-smoothstep(.02,.02+.07*r.z,length(fract(p)-.15-.7*r.xy));
            col+=star*step(.45,r.z)*r.z*uStars*smoothstep(.03,.2,d.y);
          }
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    })
  );
  dome.frustumCulled = false;
  dome.renderOrder = 3; // after the land and the sea: only the pixels left over
  dome.layers.set(1);

  // Soft clouds with flat bottoms around the horizon, one mesh for all of them.
  const rand = random(8841),
    puffs = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + rand() * 0.25,
      far = 92 + rand() * 26,
      y = 8 + rand() * 17,
      size = 2.2 + rand() * 2.8;
    for (let k = 0, n = 4 + Math.floor(rand() * 3); k < n; k++) {
      const s = size * (1 - Math.abs(k - (n - 1) / 2) * 0.24);
      const g = new IcosahedronGeometry(1, 2);
      g.setAttribute('normal', g.attributes.position.clone()); // round, not faceted
      g.scale(s * 1.2, s * (0.62 + 0.2 * rand()), s).rotateY(rand() * 3);
      const p = g.attributes.position;
      for (let j = 0; j < p.count; j++) if (p.getY(j) < 0) p.setY(j, p.getY(j) * 0.3);
      g.translate((k - (n - 1) / 2) * size * 1.15, rand() * 0.25, 0);
      g.rotateY(-a - Math.PI / 2).translate(Math.cos(a) * far, y, Math.sin(a) * far);
      puffs.push(g);
    }
  }
  const material = new MeshLambertMaterial({ color: '#ffffff', fog: false });
  const clouds = new Mesh(mergeGeometries(puffs), material);
  clouds.layers.set(1);
  clouds.frustumCulled = false;
  clouds.renderOrder = 2;

  // From day (0) to the night of dark mode (1): the stars, and the moon in
  // place of the sun.
  function setNight(k) {
    uniforms.uStars.value = k;
    uniforms.uSun.value.lerpVectors(SUN, MOON, k).normalize();
  }

  return { dome, clouds, uniforms, setNight };
}
