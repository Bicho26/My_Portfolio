import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshLambertMaterial,
  Points,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3
} from 'three';
import { batch, random } from './build.js';

// One sky for everything. The dome, the haze on the land and the reflection in
// the water all call the same function, so distance dissolves into exactly the
// colour behind it, and the world never shows an edge.
export const air = {
  uTop: { value: new Color() },
  uHorizon: { value: new Color() },
  uGlow: { value: new Color() },
  uSun: { value: new Vector3(0, 1, 0) },
  uFog: { value: new Vector2(20, 100) },
  uLamp: { value: 0 },
  uStars: { value: 0 },
  uTime: { value: 0 },
  uPixel: { value: 1 }
};

export const skyGlsl = /*glsl*/ `
  uniform vec3 uTop, uHorizon, uGlow, uSun;
  uniform vec2 uFog;
  vec3 skyColor(vec3 d){
    float h=max(d.y,0.);
    vec3 c=mix(uHorizon,uTop,1.-exp(-h*3.6));
    float s=max(dot(d,normalize(uSun)),0.);
    // Low sun: a wide band of warm light along the horizon around it.
    float low=1.-smoothstep(.05,.45,uSun.y);
    c=mix(c,uGlow,low*pow(s,5.)*exp(-h*4.5)*.8);
    c+=uGlow*low*pow(s,48.)*.35;
    return c;
  }
  float haze(float d){
    float k=clamp((d-uFog.x)/(uFog.y-uFog.x),0.,1.);
    return k*(2.-k);
  }
`;

// Makes one of Three's own materials use the tint attribute, the lamps and the
// haze above.
export function weather(material, { tint = true, thin = false } = {}) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, air);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${tint ? 'attribute vec4 tint;\nvarying vec4 vTint;' : ''}\nvarying vec3 vAir;`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n${tint ? 'vTint=tint;' : ''}\nvAir=(modelMatrix*vec4(transformed,1.)).xyz-cameraPosition;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${skyGlsl}\nuniform float uLamp;\n${tint ? 'varying vec4 vTint;' : ''}\nvarying vec3 vAir;`)
      .replace('#include <color_fragment>', tint ? '#include <color_fragment>\ndiffuseColor.rgb*=pow(vTint.rgb,vec3(2.2));' : '#include <color_fragment>')
      .replace(
        '#include <emissivemap_fragment>',
        tint
          ? `#include <emissivemap_fragment>
        // Dark glass lights up warm; coloured things glow in their own colour.
        float dark=1.-smoothstep(.08,.2,dot(diffuseColor.rgb,vec3(.3,.6,.1)));
        vec3 lit=mix(diffuseColor.rgb*1.5,vec3(1.,.6,.23),dark);
        totalEmissiveRadiance+=lit*vTint.a*uLamp;
        diffuseColor.rgb*=1.-vTint.a*uLamp*.6;`
          : '#include <emissivemap_fragment>'
      )
      .replace(
        '#include <opaque_fragment>',
        `float far=length(vAir);
        vec3 away=vAir/far;
        outgoingLight=mix(outgoingLight,skyColor(vec3(away.x,max(away.y,.0),away.z)),${thin ? '.3' : 'haze(far)'});
${thin ? 'outgoingLight*=1.28;' : ''}
        #include <opaque_fragment>`
      );
  };
  return material;
}

export function createSky() {
  const uniforms = { ...air };
  const dome = new Mesh(
    new SphereGeometry(1, 24, 12),
    new ShaderMaterial({
      uniforms,
      side: 1, // seen from inside
      depthWrite: false,
      vertexShader: /*glsl*/ `
        varying vec3 vDir;
        void main(){
          vDir=position;
          vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
          gl_Position=p.xyww; // behind everything
        }`,
      fragmentShader: /*glsl*/ `
        ${skyGlsl}
        uniform float uStars;
        varying vec3 vDir;
        void main(){
          vec3 d=normalize(vDir);
          vec3 c=skyColor(d);
          vec3 sun=normalize(uSun);
          float low=1.-smoothstep(.2,.42,uSun.y);
          float s=dot(d,sun);
          float up=smoothstep(-.012,.004,d.y);
          c=mix(c,vec3(1.,.93,.74),low*up*smoothstep(.99905,.99925,s)*step(-.0,uSun.y+.01));
          // The moon, and the light around it.
          float m=dot(d,normalize(vec3(.36,.3,-.88)));
          float night=smoothstep(.86,1.,uStars);
          c+=night*(vec3(.12,.17,.34)*pow(max(m,0.),90.)+vec3(.95,.96,.88)*smoothstep(.99945,.9996,m));
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`
    })
  );
  dome.frustumCulled = false;
  dome.renderOrder = 5; // after the land: only what is left of the screen

  // Stars and a crescent of brighter ones: points, only at night.
  const rand = random(99),
    xyz = [],
    size = [];
  for (let i = 0; i < 520; i++) {
    const a = rand() * Math.PI * 2,
      y = 0.05 + 0.95 * rand() ** 1.4,
      r = Math.sqrt(1 - Math.min(1, y * y));
    xyz.push(r * Math.cos(a), y, r * Math.sin(a));
    size.push(0.6 + 1.7 * rand() ** 5);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(xyz, 3));
  g.setAttribute('size', new Float32BufferAttribute(size, 1));
  const stars = new Points(
    g,
    new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /*glsl*/ `
        attribute float size;
        uniform float uStars,uTime,uPixel;
        varying float vA;
        void main(){
          vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
          gl_Position=p.xyww;
          vA=uStars*smoothstep(.03,.3,position.y)*(.75+.25*sin(uTime*1.7+position.x*90.));
          gl_PointSize=size*uPixel*1.9;
        }`,
      fragmentShader: /*glsl*/ `
        varying float vA;
        void main(){
          float d=length(gl_PointCoord-.5);
          gl_FragColor=vec4(vec3(.85,.9,1.),vA*(1.-smoothstep(.2,.5,d)));
        }`
    })
  );
  stars.frustumCulled = false;
  stars.renderOrder = 6;
  return { dome, stars };
}

// Soft halos around lamps, windows and lanterns. One draw call per slice.
export const haloMaterial = new ShaderMaterial({
  uniforms: air,
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  vertexShader: /*glsl*/ `
    attribute vec3 color;
    attribute float size;
    uniform float uLamp,uPixel;
    uniform vec2 uFog;
    varying vec3 vColor;
    void main(){
      vec4 p=viewMatrix*modelMatrix*vec4(position,1.);
      p.z+=.35; // clear of the wall behind
      gl_Position=projectionMatrix*p;
      float k=clamp((-p.z-uFog.x)/(uFog.y-uFog.x),0.,1.);
      vColor=color*uLamp*uLamp*(1.-k*(2.-k));
      gl_PointSize=min(size*uPixel*1050./-p.z,260.*uPixel);
      if(uLamp<.02) gl_Position=vec4(2.,2.,2.,1.);
    }`,
  fragmentShader: /*glsl*/ `
    varying vec3 vColor;
    void main(){
      float d=min(1.,length(gl_PointCoord-.5)*2.);
      float a=pow(1.-d,2.6);
      gl_FragColor=vec4(vColor,a*.62);
    }`
});

// A few low-poly clouds far away. They travel with the camera, a little slower,
// so there are always some in sight and never the same ones in the same place.
export function createClouds() {
  const b = batch(), rand = random(31);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rand() * 0.16, r = 190 + rand() * 90, y = 34 + rand() * 58, s = 5 + rand() * 7;
    b.at(Math.cos(a) * r, y, Math.sin(a) * r, s, -a + Math.PI / 2);
    for (let k = 0; k < 5; k++) b.blob('#ffffff', (k - 2) * 0.95 + rand() * 0.4, rand() * 0.25 + (k === 2 ? 0.35 : 0), rand() * 0.5, 0.95 + rand() * 0.5, 0.3 + rand() * 0.24, 0.8, rand() * 3);
  }
  const { position, tint, index } = b.finish();
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(position, 3));
  g.setAttribute('tint', new BufferAttribute(tint, 4, true));
  g.setIndex(new BufferAttribute(index, 1));
  const mesh = new Mesh(g, weather(new MeshLambertMaterial({ flatShading: true }), { thin: true }));
  mesh.frustumCulled = false;
  return mesh;
}
