// Desenho da torreta sentinela.
import * as THREE from 'three';
import {TAU} from '../nucleo/util.ts';
import {malha, Painter} from '../render/pintor.ts';
import {cache} from '../atores/cache.js';
import {TC} from '../atores/times.js';

export const sentGeo = team =>
  cache('sent' + team, () => {
    const b = new Painter(),
      c = TC[team];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.5;
      b.limb([0, 0.72, 0], [Math.sin(a) * 0.5, 0.02, Math.cos(a) * 0.5], 0.035, 0.028, 'iron').sph(
        0.055,
        'brass',
        Math.sin(a) * 0.5,
        0.03,
        Math.cos(a) * 0.5,
        1,
        0.6,
        1,
        8,
      );
    }
    b.cyl(0.09, 0.13, 0.22, 'brass', 0, 0.74, 0)
      .cyl(0.055, 0.055, 0.16, 'steel', 0, 0.87, 0)
      .gear(0.19, 16, 0.05, 'copper', 0, 0.84, 0, 'y', 0.3, 5);
    const h = new Painter();
    h.rb(0.3, 0.28, 0.36, 'brass', 0, 0.14, 0.04, 0, 0, 0, 0.05)
      .cyl(0.13, 0.13, 0.28, 'copper', -0.22, 0.12, 0.04, 'x', 16)
      .dial(0.07, 0, 0.18, 0.23)
      .cyl(0.045, 0.045, 0.06, 'brass', 0.09, 0.2, -0.17, 'z')
      .cyl(0.034, 0.034, 0.07, c.glow, 0.09, 0.2, -0.17, 'z')
      .tube(
        [
          [0.1, 0.28, 0.1],
          [0.14, 0.36, 0],
          [0.06, 0.34, -0.1],
        ],
        0.015,
        'copper',
      )
      .box(0.36, 0.06, 0.06, c.trim, 0, 0.29, 0.1);
    const s = new Painter();
    for (let i = 0; i < 6; i++)
      s.cyl(0.014, 0.014, 0.5, 'gun', Math.sin(i * 1.047) * 0.042, Math.cos(i * 1.047) * 0.042, -0.4, 'z', 8);
    s.cyl(0.058, 0.058, 0.03, 'brass', 0, 0, -0.35, 'z').cyl(0.058, 0.058, 0.03, 'brass', 0, 0, -0.6, 'z');
    return [b.build(), h.build(), s.build()];
  });

export class VistaSentinela {
  constructor(e) {
    this.e = e;
    const g = (this.g = new THREE.Group()),
      [gb, gh, gs] = sentGeo(e.team);
    this.h = new THREE.Group();
    this.h.position.y = 0.88;
    this.b = malha(gs);
    this.b.position.y = 0.1;
    this.h.add(malha(gh), this.b);
    g.add(malha(gb), this.h);
    g.position.copy(e.pos);
  }
  passo(dt) {
    const {e} = this;
    if (e.tgt && e.tgt.alive) this.b.rotation.z += dt * 22;
    this.h.rotation.set(e.rp, e.ry, 0, 'YXZ');
  }
}
