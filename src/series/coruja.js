// Desenho da coruja espiã.
import * as THREE from 'three';
import {PI} from '../nucleo/util.ts';
import {G} from '../regras/estado.ts';
import {Painter} from '../render/pintor.ts';
import {TC} from '../atores/times.js';

export class VistaCoruja {
  constructor(e) {
    this.e = e;
    const c = TC[e.team],
      p = new Painter();
    p.sph(0.3, 'brass', 0, 0, 0, 1, 1.25, 0.95)
      .sph(0.24, 'copper', 0, 0.42, -0.05)
      .cyl(0.1, 0.1, 0.08, 'brass', -0.1, 0.45, -0.24, 'z')
      .cyl(0.1, 0.1, 0.08, 'brass', 0.1, 0.45, -0.24, 'z')
      .cyl(0.07, 0.07, 0.1, c.glow, -0.1, 0.45, -0.24, 'z')
      .cyl(0.07, 0.07, 0.1, c.glow, 0.1, 0.45, -0.24, 'z')
      .lathe(
        [
          [0.05, 0],
          [0, 0.14],
        ],
        'gun',
        0,
        0.36,
        -0.26,
        '-z',
      )
      .gear(0.16, 10, 0.06, 'steel', 0, 0, -0.28, 'z', 0.3, 4)
      .rb(0.3, 0.05, 0.5, 'copper', 0, -0.2, 0.38, 0.3);
    this.g = new THREE.Group();
    this.g.add(p.mesh());
    this.w = [-1, 1].map(s => {
      const q = new Painter();
      for (let i = 0; i < 5; i++)
        q.rb(0.24, 0.03, 0.62 - i * 0.07, i % 2 ? 'copper' : 'brass', s * (0.2 + i * 0.23), 0, 0.1 + i * 0.05);
      q.limb([0, 0.02, -0.16], [s * 1.25, 0.02, -0.05], 0.035, 0.02, 'iron');
      const h = q.mesh();
      h.position.set(s * 0.2, 0.15, 0);
      this.g.add(h);
      return [h, s];
    });
  }
  passo() {
    const {e, g} = this;
    g.position.copy(e.pos);
    g.rotation.set(0, -e.a + PI, 0.3, 'YXZ');
    for (const [w, s] of this.w) w.rotation.z = s * Math.sin(G.t * 9) * 0.55;
  }
}
