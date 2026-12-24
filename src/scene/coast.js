import { AdditiveBlending, DoubleSide, Group, Mesh, MeshLambertMaterial, PlaneGeometry, ShaderMaterial } from 'three';
import { TAU, batch, cream, random, stones } from './build.js';
import { palm, shrub } from './props.js';
import { chapter, portTown, shipyard } from './landmarks.js';
import { CAPE, MILLS, createCountry, sails, tram } from './country.js';
import { ISLETS } from './layout.js';

// A palm island out at sea. Its exact shoreline is reused for the surf.
function islet(b, rand, { x, z, radius }, shores) {
  const n = 21,
    ring = [];
  const phase = rand() * TAU;
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n;
    const r = radius * (1.025 + 0.065 * Math.cos(3 * a + phase) + 0.045 * Math.sin(5 * a + phase) + rand() * 0.06);
    ring.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  shores.push({ x, z, ring });
  const layers = [
    [1.06, -0.36],
    [1, 0],
    [0.967, 0.105],
    [0.88, 0.26],
    [0.76, 0.32]
  ];
  const palette = ['#bc7f55', '#f6ba65', '#ffdb8d', '#ffe7a7'];
  const point = (i, j) => [ring[i][0] * layers[j][0], layers[j][1], ring[i][1] * layers[j][0]];
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    for (let j = 0; j < 4; j++) b.face(palette[j], point(i, j), point(i, j + 1), point(k, j + 1), point(k, j));
    b.face('#ffe7a7', point(i, 4), [0, 0.32, 0], point(k, 4));
  }
  // An uneven group of wave-worn stones, with occasional offshore stacks.
  const start = phase;
  for (let i = 0; i < 14; i++) {
    const a = start + rand() * 1.85 + (i > 10 ? 2.95 : 0);
    const s = radius * (0.045 + rand() * 0.11),
      d = radius * (0.86 + rand() * 0.28);
    const px = Math.cos(a) * d,
      pz = Math.sin(a) * d;
    b.blob(stones[i % 4], px, s * 0.36, pz, s * 1.35, s, s * 1.1, a, true);
    shores.push({ x: x + px, z: z + pz, r: s * 0.95, rock: true });
  }
  for (let i = 0; i < 38; i++) {
    const p = ring[Math.floor(rand() * n)],
      s = 0.023 + rand() * 0.047;
    b.blob(i % 3 ? '#e5aa66' : cream, p[0] * 0.89, 0.24, p[1] * 0.89, s, 0.04, s * 0.8, i);
  }
  const r = radius;
  b.blob('#aed151', -0.08, 0.22, 0, r * 0.88, 0.45, r * 0.77, phase, true);
  b.blob('#74b442', -0.12, 0.33, -0.1, r * 0.67, r * 0.5, r * 0.62, phase, true);
  palm(b, rand, r * 0.32, 0.4, r * 0.27, r * 0.87, 1);
  palm(b, rand, -r * 0.26, 0.43, -r * 0.22, r * 1.03, -1);
  for (let i = 0; i < 7; i++) shrub(b, rand, (rand() - 0.5) * r, 0.43, (rand() - 0.5) * r, 0.25 + rand() * 0.32);
}

// Clusters of weathered ochre skerries instead of isolated grey spheres.
function reef(b, rand, o, shores) {
  for (let i = 0; i < 5; i++) {
    const a = i * 2.39,
      r = o.radius * (i === 0 ? 0.885 : 0.124 + rand() * 0.33),
      d = i ? o.radius * 0.837 : 0;
    const x = o.x + Math.sin(a) * d,
      z = o.z + Math.cos(a) * d;
    b.blob(stones[(i + 1) % 4], x, r * 0.188, z, r, r * (0.48 + rand() * 0.62), r * 0.885, a, true);
    shores.push({ x, z, r: r * 0.9, rock: true });
  }
}

// A warm rotating glint on the lantern. Its size falls with distance
// like the tower itself, and the village can occlude it.
function lantern(x, y, z) {
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { intensity: { value: 0 }, size: { value: 1 } },
    vertexShader: /*glsl*/ `
      uniform float size;
      varying vec2 vUV;
      void main(){
        vUV=uv*2.-1.;
        vec4 eye=modelViewMatrix*vec4(0.,0.,0.,1.);
        eye.xy+=position.xy*size;
        eye.z+=.39;
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader: /*glsl*/ `
      varying vec2 vUV;
      uniform float intensity;
      void main(){
        float glow=pow(max(0.,1.-length(vUV)),2.6);
        gl_FragColor=vec4(1.,.72,.24,glow*intensity);
      }
    `
  });
  const lamp = new Mesh(new PlaneGeometry(2.07, 2.07), material);
  lamp.position.set(x, y, z);
  lamp.layers.set(1);
  return lamp;
}

const TILE = 25; // the world is drawn in squares of this size, hidden when out of view

/**
 * Everything that stands still: the mainland, the stops, islets and rocks.
 * It is merged into one mesh per square of map, so a whole town costs one draw
 * call and the squares out of view cost nothing.
 */
export async function createCoast(land, stops, reefs, breathe = () => {}) {
  const group = new Group(),
    shores = [],
    tiles = new Map();
  // Windows and lamps light up at night: a few lines in the shared material.
  const night = { uNight: { value: 0 } };
  const material = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, night);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float lamp;\nvarying float vLamp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLamp=lamp;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vLamp;\nuniform float uNight;')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n// Dark glass glows warm; anything brighter glows in its own colour.\n'+
          'float bright=step(.3,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));\n'+
          'totalEmissiveRadiance+=mix(vec3(1.,.5,.14),diffuseColor.rgb,bright)*vLamp*uNight;'
      );
  };
  const tile = (x, z, y = 0) => {
    const key = `${Math.floor(x / TILE)}/${Math.floor(z / TILE)}`;
    if (!tiles.has(key)) tiles.set(key, batch());
    const b = tiles.get(key);
    b.at(x, y, z);
    return b;
  };

  createCountry(tile, land, stops, shores);
  await breathe(); // a pause, so the page keeps answering
  for (const [i, site] of stops.entries()) {
    const b = tile(site.x, site.z),
      rand = random(5564 + i * 113);
    if (site.port) portTown(b, rand);
    else if (site.yard) shipyard(b, rand, site);
    else chapter(b, rand, site);
  }
  for (const [i, site] of ISLETS.entries()) islet(tile(site.x, site.z), random(977 + i * 131), site, shores);
  const rand = random(78);
  for (const site of reefs) {
    const b = tile(site.x, site.z);
    b.at(0, 0, 0);
    reef(b, rand, site, shores);
  }
  await breathe();
  for (const b of tiles.values()) group.add(b.finish(material));

  // What moves: the windmills' sails, the tram and the two lighthouses' lamps.
  const port = stops.find((s) => s.port);
  const lamps = [
    lantern(port.x - 1.23, 5.106, port.z - 0.58),
    lantern(CAPE.x, land.height(CAPE.x, CAPE.z) + 2.5, CAPE.z - 0.1)
  ];
  const rotor = sails().finish(material);
  const rotors = MILLS.map(([x, z], i) => {
    const mesh = i ? new Mesh(rotor.geometry, material) : rotor;
    mesh.castShadow = true;
    mesh.position.set(x, land.height(x, z) + 1.95, z + 0.8);
    return mesh;
  });
  const car = tram().finish(material);
  car.position.set(11, 0.55, -55.6);
  group.add(...lamps, ...rotors, car);
  let glow = 1; // the lighthouses shine brighter at night
  return {
    group,
    shores,
    setNight(k) {
      glow = 1 + 3.2 * k;
      night.uNight.value = k;
      for (const lamp of lamps) lamp.material.uniforms.size.value = 1 + 0.9 * k;
    },
    update(time) {
      lamps.forEach((lamp, i) => {
        lamp.material.uniforms.intensity.value = glow * (0.33 + 0.73 * ((1 + Math.cos(time * 1.028 + i * 2)) * 0.5) ** 8);
      });
      rotors.forEach((r, i) => (r.rotation.z = 0.611 + i + time * 0.31));
      car.position.x = 11 + 21 * Math.sin(time * 0.055);
    }
  };
}
