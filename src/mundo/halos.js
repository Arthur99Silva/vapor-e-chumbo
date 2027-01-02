// Halos das lâmpadas.
import * as THREE from 'three';
import {scene} from '../render/cena.js';
import {glows} from './pontos.js';

export let glowPts = null;

export function montaHalos() {
  const gg = new THREE.BufferGeometry();
  gg.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      glows.flatMap(g => g.slice(0, 3)),
      3,
    ),
  );
  gg.setAttribute(
    'sz',
    new THREE.Float32BufferAttribute(
      glows.map(g => g[3]),
      1,
    ),
  );
  gg.setAttribute(
    'c',
    new THREE.Float32BufferAttribute(
      glows.flatMap(g => new THREE.Color(g[4]).toArray()),
      3,
    ),
  );
  glowPts = new THREE.Points(
    gg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {s: {value: 600}},
      vertexShader:
        'attribute float sz;attribute vec3 c;varying vec3 vc;uniform float s;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vc=c*exp(m.z*.013);gl_PointSize=sz*s/-m.z;m.z+=.25;gl_Position=projectionMatrix*m;}',
      fragmentShader:
        'varying vec3 vc;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.6);gl_FragColor=vec4(vc*a*.8,1.);\n#include <colorspace_fragment>\n}',
    }),
  );
  glowPts.frustumCulled = false;
  scene.add(glowPts);
}
