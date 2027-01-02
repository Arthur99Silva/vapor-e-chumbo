// Partículas: faíscas e vapor.
import * as THREE from 'three';
import {lerp, TAU} from '../nucleo/util.ts';
import {rnd} from '../nucleo/acaso.ts';
import {arteU} from '../render/arte.js';
import {linCol} from '../render/pintor.ts';
import {scene} from '../render/cena.js';
import {puffTex} from '../mundo/fumaca.js';

export class Parts {
  constructor(n, add) {
    this.n = n;
    this.i = 0;
    const g = (this.g = new THREE.BufferGeometry());
    this.p = new Float32Array(n * 3);
    this.c = new Float32Array(n * 4);
    this.s = new Float32Array(n * 2);
    this.v = new Float32Array(n * 3);
    this.d = Array.from({length: n}, () => ({l: 0}));
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(35048));
    g.setAttribute('c', new THREE.BufferAttribute(this.c, 4).setUsage(35048));
    g.setAttribute('s', new THREE.BufferAttribute(this.s, 2).setUsage(35048));
    this.m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {k: {value: 600}, t: {value: puffTex}, sOn: arteU.sOn},
      vertexShader:
        'attribute vec4 c;attribute vec2 s;varying vec4 vc;varying float r;uniform float k;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vc=c;r=s.y;gl_PointSize=c.a<=0.?0.:min(s.x*k/-m.z,900.);vc.a*=smoothstep(.15,.9,-m.z);gl_Position=projectionMatrix*m;}',
      fragmentShader: add
        ? 'varying vec4 vc;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),1.6);gl_FragColor=vec4(vc.rgb*vc.a*a,1.);\n#include <colorspace_fragment>\n}'
        : 'varying vec4 vc;varying float r;uniform sampler2D t;uniform float sOn;void main(){vec2 q=gl_PointCoord-.5;float s=sin(r),c=cos(r);q=mat2(c,-s,s,c)*q;float a=texture2D(t,q+.5).a*1.35;vec2 g=gl_PointCoord-.5;vec3 l=vc.rgb*(1.05-.7*(g.y+g.x*.4))*mix(vec3(1.),vec3(.27,.325,.305),sOn);gl_FragColor=vec4(l,min(a,1.)*vc.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    });
    this.o = new THREE.Points(g, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = add ? 6 : 5;
    scene.add(this.o);
  }
  emit(x, y, z, vx, vy, vz, life, s0, s1, col, a = 1, gr = 0, dr = 0) {
    const i = (this.i = (this.i + 1) % this.n),
      d = this.d[i],
      c = linCol(col);
    this.p[i * 3] = x;
    this.p[i * 3 + 1] = y;
    this.p[i * 3 + 2] = z;
    this.v[i * 3] = vx;
    this.v[i * 3 + 1] = vy;
    this.v[i * 3 + 2] = vz;
    this.s[i * 2 + 1] = rnd(TAU);
    this.c[i * 4] = c.r;
    this.c[i * 4 + 1] = c.g;
    this.c[i * 4 + 2] = c.b;
    d.l = d.L = life;
    d.s0 = s0;
    d.s1 = s1;
    d.a = a;
    d.g = gr;
    d.dr = dr;
  }
  step(dt) {
    for (let i = 0; i < this.n; i++) {
      const d = this.d[i];
      if (d.l <= 0) {
        this.c[i * 4 + 3] = 0;
        continue;
      }
      d.l -= dt;
      const k = 1 - Math.max(0, d.l) / d.L,
        j = i * 3,
        f = Math.exp(-d.dr * dt);
      this.v[j] *= f;
      this.v[j + 1] = this.v[j + 1] * f - d.g * dt;
      this.v[j + 2] *= f;
      this.p[j] += this.v[j] * dt;
      this.p[j + 1] += this.v[j + 1] * dt;
      this.p[j + 2] += this.v[j + 2] * dt;
      if (d.g > 0 && this.p[j + 1] < 0.02) {
        this.p[j + 1] = 0.02;
        this.v[j + 1] *= -0.35;
        this.v[j] *= 0.6;
        this.v[j + 2] *= 0.6;
      }
      this.s[i * 2] = lerp(d.s0, d.s1, Math.sqrt(k));
      this.c[i * 4 + 3] = d.l <= 0 ? 0 : d.a * Math.min(1, k * 12) * (1 - k);
    }
    for (const a of ['position', 'c', 's']) this.g.attributes[a].needsUpdate = true;
  }
  clear() {
    for (const d of this.d) d.l = 0;
  }
}

export let PA, PN; // aditivas (faíscas, fogo) e normais (vapor, fumaça)

export function criaParticulas() {
  PA = new Parts(1100, true);
  PN = new Parts(700, false);
}

export const spark = (x, y, z, n, sp, col = 0xffb050, nx = 0, ny = 1, nz = 0) => {
  for (let i = 0; i < n; i++)
    PA.emit(
      x,
      y,
      z,
      nx * sp * rnd(0.2, 0.9) + rnd(-sp, sp) * 0.6,
      ny * sp * rnd(0.2, 0.9) + rnd(-sp, sp) * 0.6,
      nz * sp * rnd(0.2, 0.9) + rnd(-sp, sp) * 0.6,
      rnd(0.18, 0.55),
      rnd(0.05, 0.1),
      0.01,
      col,
      4,
      12,
      0.5,
    );
};

export const steam = (x, y, z, n, s = 1, col = 0xe9e2d4, a = 0.5, up = 1) => {
  for (let i = 0; i < n; i++)
    PN.emit(
      x + rnd(-0.2, 0.2) * s,
      y + rnd(-0.1, 0.2) * s,
      z + rnd(-0.2, 0.2) * s,
      rnd(-0.7, 0.7) * s,
      rnd(0.5, 1.8) * up,
      rnd(-0.7, 0.7) * s,
      rnd(0.8, 2.2),
      0.4 * s,
      rnd(1.4, 2.4) * s,
      col,
      a,
      -0.4,
      1.2,
    );
};
