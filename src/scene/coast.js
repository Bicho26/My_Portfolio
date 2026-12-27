import { AdditiveBlending, DoubleSide, Group, Mesh, MeshLambertMaterial, PlaneGeometry, ShaderMaterial } from 'three';
import { batch, random, stones } from './build.js';
import { chapter, portTown, shipyard } from './landmarks.js';
import { CAPE, MILLS, createCountry, sails, tram } from './country.js';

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
  const night = { uNight: { value: 0 }, uTime: { value: 0 } };
  const material = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, night);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 soft;\nvarying vec3 vSoft;\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vSoft=normalMatrix*soft.xyz;
        // The breeze: the taller the leaf, the more it leans.
        float gust=uTime*1.7+position.x*.55+position.z*.4;
        transformed.xz+=soft.w*.125*vec2(sin(gust)+.35*sin(gust*2.7),.5*cos(gust*.8));`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSoft;\nuniform float uNight;')
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
        // Round things keep a hint of their facets under a smooth light.
        if(dot(vSoft,vSoft)>.1) normal=normalize(mix(normal,normalize(vSoft),.74));`
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n// Dark glass glows warm; anything brighter glows in its own colour.\n'+
          'float bright=step(.3,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));\n'+
          'totalEmissiveRadiance+=mix(vec3(1.,.5,.14),diffuseColor.rgb,bright)*vColor.a*uNight;'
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
    if (site.port) {
      b.mirror(true); // its pier points west, the way the voyage goes
      portTown(b, rand);
      b.mirror(false);
    } else if (site.yard) shipyard(b, rand, site);
    else chapter(b, rand, site);
  }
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
    lantern(port.x + 1.23, 5.106, port.z - 0.58),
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
  car.position.set(11, 0.55, -93.6);
  group.add(...lamps, ...rotors, car);
  let glow = 1; // the lighthouses shine brighter at night
  return {
    group,
    material,
    shores,
    setNight(k) {
      glow = 1 + 3.2 * k;
      night.uNight.value = k;
      for (const lamp of lamps) lamp.material.uniforms.size.value = 1 + 0.9 * k;
    },
    update(time) {
      night.uTime.value = time;
      lamps.forEach((lamp, i) => {
        lamp.material.uniforms.intensity.value = glow * (0.33 + 0.73 * ((1 + Math.cos(time * 1.028 + i * 2)) * 0.5) ** 8);
      });
      rotors.forEach((r, i) => (r.rotation.z = 0.611 + i + time * 0.31));
      car.position.x = 11 + 21 * Math.sin(time * 0.055);
    }
  };
}
