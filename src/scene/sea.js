import {
  Color,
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
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget
} from 'three';
import { random } from './build.js';

const waves = [
  // kx, kz, angular frequency, height
  [0.47, 0.38, 1.08, 0.056],
  [-0.46, 0.94, 1.41, 0.039],
  [0.88, -1.23, 1.89, 0.023],
  [0.56, 2.1, 2.12, 0.012]
];

// Identical wave field for the displaced grid, buoys, trail and hull trim.
export function waveHeight(x, z, t) {
  let h = 0;
  for (const [kx, kz, w, a] of waves) h += a * Math.sin(kx * x + kz * z + w * t);
  return h;
}
const swell = waves.map(([x, z, w, a]) => `h += ${a} * sin(dot(p,vec2(${x},${z})) + ${w}*uTime);`).join('\n');

const REACH = 6;
function surfMap(shores, bounds, land) {
  // R = distance to a beach, G = distance to rock; 255 is open, deep sea.
  // The mainland comes from its own distance function, read on a coarse grid
  // and interpolated; islets and rocks are drawn around their place.
  const sx = bounds.maxX - bounds.minX,
    sz = bounds.maxZ - bounds.minZ;
  const density = 6,
    coarse = 4; // texels per unit, and per point of the coarse grid
  const w = Math.ceil((sx * density) / coarse) * coarse,
    h = Math.ceil((sz * density) / coarse) * coarse;
  const data = new Uint8Array(2 * w * h).fill(255);
  const cw = w / coarse + 1,
    ch = h / coarse + 1;
  const offshore = new Float32Array(cw * ch);
  for (let j = 0; j < ch; j++)
    for (let i = 0; i < cw; i++)
      offshore[j * cw + i] = -land.distance(bounds.minX + (i * coarse * sx) / w, bounds.minZ + (j * coarse * sz) / h);
  for (let j = 0; j < h; j++) {
    const v = (j + 0.5) / coarse,
      cj = Math.floor(v),
      fv = v - cj;
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / coarse,
        ci = Math.floor(u),
        fu = u - ci,
        k = cj * cw + ci;
      const d =
        (offshore[k] * (1 - fu) + offshore[k + 1] * fu) * (1 - fv) + (offshore[k + cw] * (1 - fu) + offshore[k + cw + 1] * fu) * fv;
      data[(j * w + i) * 2] = Math.round(255 * Math.min(1, Math.max(0, d / REACH)));
    }
  }
  for (const { x, z, ring, r, rock } of shores) {
    const reach = rock ? 1.55 : REACH;
    const radius = ring ? Math.max(...ring.map((p) => Math.hypot(...p))) : r;
    const u = ((x - bounds.minX) * w) / sx,
      v = ((z - bounds.minZ) * h) / sz;
    const extent = (reach + radius) * density + 2;
    const x0 = Math.max(0, Math.floor(u - extent)),
      x1 = Math.min(w, Math.ceil(u + extent));
    const z0 = Math.max(0, Math.floor(v - extent)),
      z1 = Math.min(h, Math.ceil(v + extent));
    for (let j = z0; j < z1; j++)
      for (let i = x0; i < x1; i++) {
        const px = ((i + 0.5 - u) * sx) / w,
          pz = ((j + 0.5 - v) * sz) / h;
        let d = Math.sqrt(px * px + pz * pz) - radius;
        if (d >= reach) continue;
        if (ring) {
          // Find the edge intersected by this radial ray, then intersect
          // the ray with its plane. Matches the polygon, including coves.
          const n = ring.length;
          const k = Math.floor((Math.atan2(pz, px) / (2 * Math.PI) + 1) * n) % n;
          const [ax, az] = ring[k],
            [bx, bz] = ring[(k + 1) % n];
          const denom = px * (bz - az) - pz * (bx - ax);
          d = denom > 1e-6 ? (d + radius) * (1 - (ax * bz - az * bx) / denom) : -radius;
        }
        const idx = (j * w + i) * 2 + (rock ? 1 : 0);
        data[idx] = Math.min(data[idx], Math.round(255 * Math.max(0, d / reach)));
      }
  }
  const tex = new DataTexture(data, w, h, RGFormat);
  tex.magFilter = tex.minFilter = LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// One periodic tile for interlocking light patterns on the sea floor.
// Store a soft cell edge rather than evaluating a Voronoi search per fragment.
function caustics() {
  const size = 256,
    n = 12,
    rand = random(201),
    data = new Uint8Array(size * size);
  const cells = Array.from({ length: n * n }, () => [0.1 + 0.8 * rand(), 0.1 + 0.8 * rand()]);
  for (let i = 0; i < data.length; i++) {
    const u = ((i % size) * n) / size,
      v = (Math.floor(i / size) * n) / size;
    let d1 = 9,
      d2 = 9;
    for (let x = Math.floor(u) - 1; x <= Math.floor(u) + 1; x++)
      for (let y = Math.floor(v) - 1; y <= Math.floor(v) + 1; y++) {
        const [a, b] = cells[((x + n) % n) + n * ((y + n) % n)];
        const dx = u - x - a,
          dy = v - y - b,
          d = dx * dx + dy * dy;
        if (d < d1) {
          d2 = d1;
          d1 = d;
        } else if (d < d2) d2 = d;
      }
    const edge = Math.sqrt(d2) - Math.sqrt(d1);
    data[i] = 255 * Math.max(0, 1 - edge * 6) ** 2;
  }
  return repeatTexture(new DataTexture(data, size, size, RedFormat));
}

function repeatTexture(tex) {
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.magFilter = LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function noiseTile() {
  const rand = random(1343);
  const data = Uint8Array.from({ length: 128 * 128 * 2 }, () => rand() * 256);
  return repeatTexture(new DataTexture(data, 128, 128, RGFormat));
}

const vertexShader = /*glsl*/ `
  #include <common>
  #include <shadowmap_pars_vertex>
  uniform float uTime;
  uniform mat4 uMirror;
  varying vec2 vWorld;
  varying float vHeight;
  varying float vDepth;
  varying vec4 vReflect;
  void main(){
    vec4 worldPosition = modelMatrix * vec4(position,1.);
    vec2 p = worldPosition.xz;
    float h = 0.;
    ${swell}
    vWorld=p;
    vHeight=h;
    vReflect=uMirror*worldPosition;
    worldPosition.y+=h;
    vec4 mvPosition=viewMatrix*worldPosition;
    vDepth=-mvPosition.z;
    vec3 transformedNormal=normalMatrix*normal;
    #include <shadowmap_vertex>
    gl_Position=projectionMatrix*mvPosition;
  }
`;

const fragmentShader = /*glsl*/ `
  #include <common>
  #include <bsdfs>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  uniform sampler2D uCoast, uLight, uNoise, uReflection;
  uniform vec4 uBounds, uHull, uAim;
  uniform vec3 uSky;
  uniform vec2 uFog;
  uniform float uTime, uSpeed, uReflect;
  uniform vec3 uTint;
  varying vec2 vWorld;
  varying float vHeight;
  varying float vDepth;
  varying vec4 vReflect;

  // Smooth bilinear noise, one fetch. World coordinates keep texture
  // details anchored as the camera and its tessellated grid move.
  vec2 noise(vec2 p) {
    vec2 f=fract(p);
    return texture2D(uNoise,(floor(p)+f*f*(3.-2.*f)+.5)/128.).rg;
  }
  float line(float d,float w){
    return 1.-smoothstep(w,w+max(fwidth(d),.012),abs(d));
  }

  void main(){
    // Lost in the haze: the sky colour, without any of the work below.
    float fog=smoothstep(uFog.x,uFog.y,vDepth);
    if(fog>.985){
      gl_FragColor=vec4(uSky,1.);
      #include <colorspace_fragment>
      return;
    }
    vec2 p=vWorld;
    float t=uTime;
    vec2 big=noise(p*.154+vec2(.02*t,0.));
    vec2 mid=noise(p*vec2(.74,1.51)+big*.69+vec2(-.21,.29)*t);
    vec2 chop=noise(p*vec2(2.42,6.31)+mid*.93+vec2(.28,-.43)*t);
    // The finest ripples are too small to see far away (and would only
    // shimmer there): read them only near the camera.
    vec2 fine=vec2(.5);
    float near=1.-smoothstep(uFog.x,uFog.x+8.,vDepth);
    if(near>0.) fine=mix(fine,noise(p*vec2(6.7,17.4)+mid+vec2(-.62,.83)*t),near);
    vec2 ripples=(mid-.5)*.51+(chop-.5)*.72+(fine-.5)*.36;
    vec2 d=texture2D(uCoast,(p-uBounds.xy)/uBounds.zw).rg;
    float beach=d.r*${REACH.toFixed(1)};
    float reef=d.g*1.55;
    float depth=min(beach,reef*3.86+1.23);
    float shallow=1.-smoothstep(.0,5.92,depth+(big.r-.5)*1.6+.54*(mid.r-.5));

    // Sapphire channels, turquoise lagoons and a translucent sand shelf.
    float lit=clamp(.24+big.g*.38+vHeight*2.15+.09*mid.g+.063*chop.g,0.,1.);
    vec3 col=mix(vec3(.004,.112,.365),vec3(.006,.35,.581),lit);
    col=mix(col,vec3(.014,.704,.638),shallow*.94);
    col=mix(col,vec3(.367,.92,.674),1.-smoothstep(.0,1.76,beach+.14*ripples.x));
    col+=vec3(.021,.048,.077)*(chop.y+mid.x-1.);
    // Light patterns on the sand: only where the water is shallow enough
    // to show them (most of the sea skips the two texture reads).
    if(shallow>.003){
      vec2 uv=p/8.+.016*ripples+.012*big;
      float caustic=texture2D(uLight,uv+vec2(.016,.006)*t).r;
      caustic+=texture2D(uLight,uv*1.39-vec2(.008,.015)*t).r;
      col+=vec3(.097,.132,.107)*caustic*shallow;
    }

    // Shadows fall on the water only near land, rocks and the yacht
    // (gulls circle the stops). Open water skips the shadow-map taps.
    vec2 rel=p-uHull.xy;
    float shadow=1.;
    if(d.r<1.||d.g<1.||dot(rel,rel)<36.) shadow=getShadowMask();
    col*=mix(vec3(.31,.52,.71),vec3(1.),shadow);
    // Ripple the image of the shoreline and sails independently of the
    // waves' vertical displacement. Target RGB is premultiplied by coverage.
    float mirrored=0.;
    if(uReflect>.0){
      vec2 uvR=vReflect.xy/vReflect.w*.5+.5;
      vec4 ref=texture2D(uReflection,uvR+ripples*vec2(.028,.011)+vec2(.0,.004*mid.x));
      float low=1.-cameraPosition.y/length(cameraPosition-vec3(p.x,0.,p.y));
      float fresnel=uReflect*(.255+.4*low*low+.113*(chop.g-.5));
      mirrored=ref.a*uReflect;
      col=col*(1.-ref.a*fresnel)+ref.rgb*fresnel*vec3(.72,.88,.96);
    }

    // Patchy, sliding bands of backwash and broken surf.
    float shore=min(beach,reef+.029);
    float swash=.154+.065*sin(t*1.68+p.x*1.38+p.y*1.61)+.139*ripples.x;
    float wash=1.-smoothstep(.025,.167,abs(shore-swash));
    float foam=wash*(.56+.435*chop.y);
    foam+=line(shore-swash-.225-.102*mid.y,.021)*smoothstep(.38,.67,chop.g);
    foam+=line(shore-swash-.489-.147*mid.y,.015)*smoothstep(.58,.84,mid.x)*.58;

    // Contact darkening, bow curl and a windward foam seam along the hull.
    vec2 local=vec2(dot(rel,vec2(uHull.w,-uHull.z)),dot(rel,uHull.zw));
    float body=length((local-vec2(0.,-.068))*vec2(1.76,.676));
    col*=1.-.52*(1.-smoothstep(.78,1.43,body));
    float moving=smoothstep(.22,5.6,abs(uSpeed));
    float curl=abs(local.x)-.415+.294*(local.y-.37)-.151*chop.x;
    float bow=line(curl,.044+fine.g*.077)*smoothstep(-.86,.82,local.y)*(1.-smoothstep(1.34,1.78,local.y));
    foam+=bow*moving+line(body-1.-.14*ripples.y,.033)*(.13+.47*chop.x);

    // Sun flecks and wind streaks kept small enough to leave the route legible.
    float sparkle=chop.x*.55+fine.y*.22+mid.y*.23;
    float sun=smoothstep(.789,.87,sparkle);
    float streak=line(ripples.y-.287,.017)*smoothstep(.74,.97,chop.x);
    col+=vec3(.039,.091,.109)*smoothstep(.58,.84,sparkle);
    foam+=shadow*(sun*.878+streak*.57);
    col=mix(col,vec3(.939,.996,1.),clamp(foam,0.,1.));

    if(uAim.w>.0){
      float aim=length(p-uAim.xy);
      col=mix(col,vec3(1.),uAim.w*(line(aim-uAim.z,.027)*.92+.19*(1.-smoothstep(.12,.48,aim))));
    }
    // The light of the hour, and the sky on the water: the lower the view and
    // the further away, the more of it.
    col*=uTint;
    float graze=1.-(cameraPosition.y)/length(cameraPosition-vec3(p.x,0.,p.y));
    float sheen=pow(graze,4.)*.62*(.8+.4*(mid.y+chop.x-1.));
    col=mix(col,uSky,clamp(sheen,0.,1.)*(1.-.75*mirrored));
    gl_FragColor=vec4(mix(col,uSky,fog),1.);
    #include <colorspace_fragment>
  }
`;

export function createSea(shores, bounds, land, sky) {
  const map = surfMap(shores, bounds, land),
    light = caustics(),
    noise = noiseTile();
  const mirror = new PerspectiveCamera(),
    aim = new Vector3();
  const reflection = new WebGLRenderTarget(1, 1);
  const uniforms = {
    ...UniformsUtils.clone(UniformsLib.lights),
    uTime: { value: 0 },
    uSpeed: { value: 0 },
    uHull: { value: new Vector4() },
    uAim: { value: new Vector4(0, 0, 0, 0) },
    uSky: { value: new Color(sky) },
    uFog: { value: new Vector2(30, 75) },
    uCoast: { value: map },
    uNoise: { value: noise },
    uLight: { value: light },
    uBounds: { value: new Vector4(bounds.minX, bounds.minZ, bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ) },
    uReflection: { value: reflection.texture },
    uMirror: { value: new Matrix4() },
    uReflect: { value: 0 },
    uTint: { value: new Color(1, 1, 1) }
  };
  // Keep the detail where the yacht is. Stretch the outer grid towards
  // the fog to cover ultra-wide displays and flyovers without a mesh swap.
  const geometry = new PlaneGeometry(64, 64, 104, 104).rotateX(-Math.PI / 2);
  const pos = geometry.attributes.position;
  const extend = (x) => x + Math.sign(x) * Math.max(0, Math.abs(x) - 22) ** 2 * 2.7;
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, extend(pos.getX(i)), 0, extend(pos.getZ(i)));
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, lights: true });
  const mesh = new Mesh(geometry, material);
  mesh.receiveShadow = true;
  mesh.layers.set(1);
  mesh.renderOrder = 1;
  function update(time, pos, heading, speed, focus, fog, target) {
    const step = 64 / 104;
    mesh.position.set(Math.round(focus.x / step) * step, 0, Math.round(focus.z / step) * step);
    uniforms.uTime.value = time;
    uniforms.uSpeed.value = speed;
    uniforms.uHull.value.set(pos.x, pos.z, Math.sin(heading), Math.cos(heading));
    uniforms.uFog.value.set(fog.near, fog.far);
    if (target) uniforms.uAim.value.set(target.x, target.z, 0.424 + 0.042 * Math.sin(time * 5), 1);
    else uniforms.uAim.value.w = 0;
  }
  let frame = 0;
  function reflect(renderer, scene, camera, focus, amount) {
    const fresh = uniforms.uReflect.value <= 0;
    uniforms.uReflect.value = amount;
    if (amount <= 0) return;
    // Every other frame is enough: the image is looked up with the matrix it
    // was drawn with, so it stays in place while the camera moves.
    if (++frame % 2 && !fresh) return;
    // Looking up from the mirrored eye reverses the vertical screen axis,
    // including the principal point offset used to clear the portfolio card.
    mirror.position.copy(camera.position);
    mirror.position.y *= -1;
    aim.copy(focus);
    aim.y *= -1;
    mirror.lookAt(aim);
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    mirror.projectionMatrix.elements[9] *= -1;
    // What is lost in the haze leaves no reflection: a nearer far plane skips it.
    const far = uniforms.uFog.value.x + 26;
    mirror.projectionMatrix.elements[10] = (camera.near + far) / (camera.near - far);
    mirror.projectionMatrix.elements[14] = (2 * far * camera.near) / (camera.near - far);
    mirror.updateMatrixWorld();
    uniforms.uMirror.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);

    const previous = renderer.getRenderTarget();
    const clearAlpha = renderer.getClearAlpha();
    renderer.setClearColor(0, 0);
    renderer.setRenderTarget(reflection);
    const shadows = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    try {
      renderer.render(scene, mirror);
    } finally {
      renderer.shadowMap.autoUpdate = shadows;
      renderer.setRenderTarget(previous);
      renderer.setClearColor(sky, clearAlpha);
    }
  }

  return {
    mesh,
    update,
    reflect,
    noise,
    resize(w, h) {
      const ratio = Math.min(0.46, 720 / w, 490 / h);
      reflection.setSize(Math.max(1, Math.ceil(w * ratio)), Math.max(1, Math.ceil(h * ratio)));
    },
    setLight(tint, sky) {
      uniforms.uTint.value.copy(tint);
      uniforms.uSky.value.copy(sky);
    },
    dispose() {
      reflection.dispose();
      light.dispose();
      noise.dispose();
      map.dispose();
    }
  };
}
