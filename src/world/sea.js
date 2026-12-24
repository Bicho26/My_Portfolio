import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
  RGFormat,
  Color,
  ShaderMaterial,
  Vector3,
  Vector4,
  WebGLRenderTarget
} from 'three';
import { random } from './build.js';
import { BRIDGE, PLACES, shore, southShore } from './route.js';
import { air, skyGlsl } from './sky.js';

const waves = [
  // kx, kz, angular frequency, height
  [0.47, 0.38, 1.08, 0.05],
  [-0.46, 0.94, 1.41, 0.034],
  [0.88, -1.23, 1.89, 0.02]
];
// The same swell for the water and for the boat on it.
export function waveHeight(x, z, t) {
  let h = 0;
  for (const [kx, kz, w, a] of waves) h += a * Math.sin(kx * x + kz * z + w * t);
  return h;
}

function repeating(data, size, format) {
  const texture = new DataTexture(data, size, size, format);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
// Slopes of a seamless, choppy surface, in two channels.
function ripples() {
  const n = 128, h = new Float32Array(n * n);
  for (const [cells, amp, seed] of [[8, 1, 5], [16, 0.55, 11], [32, 0.3, 23]]) {
    const rand = random(seed), grid = Float32Array.from({ length: cells * cells }, rand);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const u = (i * cells) / n, v = (j * cells) / n, a = u | 0, b = v | 0;
        let s = u - a, t = v - b;
        s = s * s * (3 - 2 * s);
        t = t * t * (3 - 2 * t);
        const at = (x, y) => grid[(x % cells) + cells * (y % cells)];
        const k = (at(a, b) * (1 - s) + at(a + 1, b) * s) * (1 - t) + (at(a, b + 1) * (1 - s) + at(a + 1, b + 1) * s) * t;
        h[j * n + i] += amp * (1 - Math.abs(2 * k - 1)); // folded, for crests
      }
  }
  const data = new Uint8Array(n * n * 2);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const at = (x, y) => h[((y + n) % n) * n + ((x + n) % n)];
      const k = (j * n + i) * 2;
      data[k] = Math.max(0, Math.min(255, 128 + (at(i + 1, j) - at(i - 1, j)) * 420));
      data[k + 1] = Math.max(0, Math.min(255, 128 + (at(i, j + 1) - at(i, j - 1)) * 420));
    }
  return repeating(data, n, RGFormat);
}

// How far the shore is, for the shallows and the surf: a small map of the
// narrow band of water the boat sails in.
const AREA = { x: -60, z: -24, w: 520, h: 52 };
const REACH = 7;
const ROCKS = [
  [107.4, -5.4, 1.5], [128.6, -4.4, 1.6], [132.5, -2.4, 1], [137, -5, 1.3], [126, 7.4, 1.2], [111.6, 8.9, 0.7], [146, -5, 1.3],
  [PLACES.belem.x, PLACES.belem.z, 2.5], [PLACES.cave.x, 5.7, 2.2], [PLACES.cave.x - 0.6, 6.4, 2], [PLACES.cave.x, -6, 2.6],
  ...BRIDGE.towers.map((z) => [BRIDGE.x, z, 2.5])
];
function shoreMap() {
  const w = AREA.w * 2, h = AREA.h * 3, data = new Uint8Array(w * h);
  for (let i = 0; i < w; i++) {
    const x = AREA.x + (i + 0.5) / 2, a = shore(x), slope = (shore(x + 0.5) - shore(x - 0.5)) , lean = 1 / Math.hypot(1, slope), b = southShore(x);
    for (let j = 0; j < h; j++) {
      const z = AREA.z + (j + 0.5) / 3;
      let d = (z - a) * lean;
      if (x > 246) d *= 2.4; // deep water along the quays
      if (x > 226) d = Math.min(d, b - z);
      if (d < REACH) data[j * w + i] = (255 * Math.max(0, d)) / REACH;
      else data[j * w + i] = 255;
    }
  }
  for (const [x, z, r] of ROCKS)
    for (let j = Math.max(0, ((z - r - REACH - AREA.z) * 3) | 0); j < Math.min(h, (z + r + REACH - AREA.z) * 3); j++)
      for (let i = ((x - r - REACH - AREA.x) * 2) | 0; i < (x + r + REACH - AREA.x) * 2; i++) {
        // Deep water around rocks: a narrow skirt of foam, little shallows.
        const d = (Math.hypot(AREA.x + (i + 0.5) / 2 - x, AREA.z + (j + 0.5) / 3 - z) - r) * 2.2;
        data[j * w + i] = Math.min(data[j * w + i], (255 * Math.max(0, Math.min(REACH, d))) / REACH);
      }
  const texture = new DataTexture(data, w, h, RedFormat);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

const vertexShader = /*glsl*/ `
  uniform float uTime;
  uniform mat4 uMirror;
  varying vec3 vWorld;
  varying vec4 vReflect;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    vec2 p=w.xz;
    vReflect=uMirror*w;
    float h=0.;
    ${waves.map(([x, z, w, a]) => `h+=${a}*sin(dot(p,vec2(${x},${z}))+${w}*uTime);`).join('\n    ')}
    w.y+=h*(1.-smoothstep(25.,60.,distance(p,cameraPosition.xz)));
    vWorld=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`;

const fragmentShader = /*glsl*/ `
  ${skyGlsl}
  uniform sampler2D uShore, uRipples, uReflection;
  uniform vec4 uArea, uHull;
  uniform vec3 uDeep, uShallow, uLight;
  uniform float uTime, uMirrored, uLamp;
  varying vec3 vWorld;
  varying vec4 vReflect;
  void main(){
    vec3 toEye=cameraPosition-vWorld;
    float dist=length(toEye);
    vec3 v=toEye/dist;
    vec2 p=vWorld.xz;
    float t=uTime;
    // Three layers of ripples, sliding over each other. Each one fades out
    // before it is too small to see.
    vec2 a=texture2D(uRipples,p*.021+vec2(.009,.004)*t).rg-.5;
    vec2 b=texture2D(uRipples,p*.067+a*.05+vec2(-.011,.017)*t).rg-.5;
    vec2 c=texture2D(uRipples,p*vec2(.19,.24)+b*.06+vec2(.03,-.022)*t).rg-.5;
    float near=1./(1.+dist*.035);
    vec2 slope=a*.3+b*.38+c*.5*near;
    vec3 n=normalize(vec3(-slope.x*.62,1.,-slope.y*.62));

    vec2 uv=(p-uArea.xy)/uArea.zw;
    float inside=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
    float shoreD=mix(1.,texture2D(uShore,uv).r,inside)*${REACH.toFixed(1)};
    float shallow=1.-smoothstep(.3,5.6,shoreD+a.x*3.);
    vec3 body=mix(uDeep,uShallow,shallow*.9);
    // Light through the crests.
    body+=uShallow*max(0.,slope.x*.5+slope.y*.35)*.55;

    float facing=max(dot(n,v),0.);
    float fresnel=.03+.74*pow(1.-facing,4.);
    vec3 r=reflect(-v,n);
    r.y=abs(r.y);
    vec3 above=skyColor(r);
    if(uMirrored>0.){
      vec2 m=vReflect.xy/vReflect.w*.5+.5+slope*vec2(.028,.075)*min(1.,9./dist+.12);
      vec4 mirror=texture2D(uReflection,clamp(m,.002,.998));
      // The picture is empty around things: its colour is already weighted by alpha.
      above=above*(1.-mirror.a*.92)+mirror.rgb*.92;
      // City lights paint long strokes on the river.
      fresnel=mix(fresnel,min(1.,fresnel+.2),uLamp*mirror.a);
    }
    vec3 col=mix(body,above,fresnel);

    // Sun: a path of glitter towards it.
    vec3 sun=normalize(vec3(uSun.x,max(uSun.y,.05),uSun.z));
    float g=max(dot(r,sun),0.);
    float glitter=smoothstep(.965,.999,g)*1.1+smoothstep(.55,.95,g)*smoothstep(.2,.42,c.x+b.y*.6)*.5;
    col+=uLight*glitter;

    // Surf: a lapping line, and broken lace behind it.
    float lap=.32+.16*sin(t*1.15+p.x*.7)+b.x*.9;
    float foam=1.-smoothstep(.04,.2,abs(shoreD-lap));
    foam=max(foam,(1.-smoothstep(lap,lap+.05,shoreD))*.55);
    foam=max(foam,(1.-smoothstep(.02,.12,abs(shoreD-1.25-.35*sin(t*.7+p.x*.4)-b.y*1.6)))*smoothstep(-.02,.1,c.x)*.7);
    // Around the hull.
    vec2 rel=p-uHull.xy;
    vec2 q=vec2(dot(rel,vec2(uHull.w,-uHull.z)),dot(rel,uHull.zw));
    float hull=length((q-vec2(0.,-.07))*vec2(1.72,.67));
    col*=1.-.45*(1.-smoothstep(.8,1.5,hull));
    foam=max(foam,(1.-smoothstep(.03,.12,abs(hull-1.05-c.x*.4)))*.55);
    float lum=clamp(dot(uHorizon,vec3(.4))+.12,.2,1.);
    col=mix(col,mix(vec3(1.),uHorizon,.35)*lum,clamp(foam,0.,1.)*.92);

    vec3 away=-v;
    col=mix(col,skyColor(vec3(away.x,0.,away.z)),haze(dist));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`;

export function createSea() {
  const mirror = new PerspectiveCamera(), aim = new Vector3();
  const target = new WebGLRenderTarget(4, 4);
  const noise = ripples();
  const uniforms = {
    ...air,
    uShore: { value: shoreMap() },
    uRipples: { value: noise },
    uReflection: { value: target.texture },
    uArea: { value: new Vector4(AREA.x, AREA.z, AREA.w, AREA.h) },
    uHull: { value: new Vector4() },
    uDeep: { value: new Color() },
    uShallow: { value: new Color() },
    uLight: { value: new Color() },
    uMirror: { value: new Matrix4() },
    uMirrored: { value: 1 }
  };
  // Fine near the camera, stretched out to the horizon.
  const geometry = new PlaneGeometry(2, 2, 72, 72).rotateX(-Math.PI / 2);
  const pos = geometry.attributes.position;
  const reach = (v) => Math.sign(v) * (26 * Math.abs(v) + 380 * Math.abs(v) ** 7);
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, reach(pos.getX(i)), 0, reach(pos.getZ(i)));
  const mesh = new Mesh(geometry, new ShaderMaterial({ uniforms, vertexShader, fragmentShader }));
  mesh.frustumCulled = false;
  mesh.layers.set(1); // not in its own reflection
  mesh.renderOrder = 4;

  return {
    mesh,
    noise,
    uniforms,
    place(camera, boat, heading) {
      mesh.position.set(Math.round(camera.position.x), 0, Math.round(camera.position.z - 6));
      uniforms.uHull.value.set(boat.x, boat.z, Math.sin(heading), Math.cos(heading));
    },
    resize(w, h, ratio) {
      target.setSize(Math.max(2, Math.round(w * ratio)), Math.max(2, Math.round(h * ratio)));
    },
    // Draws the world upside down, from under the water, at low resolution.
    reflect(renderer, scene, camera, focus) {
      mirror.position.copy(camera.position);
      mirror.position.y *= -1;
      mirror.lookAt(aim.set(focus.x, -focus.y, focus.z));
      mirror.projectionMatrix.copy(camera.projectionMatrix);
      mirror.projectionMatrix.elements[9] *= -1;
      mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
      mirror.updateMatrixWorld();
      uniforms.uMirror.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
      renderer.setRenderTarget(target);
      renderer.setClearColor(0, 0);
      renderer.clear();
      renderer.render(scene, mirror);
      renderer.setRenderTarget(null);
    }
  };
}
