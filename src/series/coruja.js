// Coruja espiã.
import * as THREE from 'three';
import {PI, rnd, TAU, V3} from '../nucleo/util.js';
import {G} from '../nucleo/estado.js';
import {Painter} from '../render/pintor.js';
import {scene} from '../render/cena.js';
import {snd} from '../audio/toca.js';
import {TC} from '../atores/times.js';

export class Coruja {
  constructor(team) {
    Object.assign(this, {team, alive: true, t: 25, a: rnd(TAU), pos: V3()});
    const c = TC[team],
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
    scene.add(this.g);
    G.ent.push(this);
    G.uav[team] = G.t + 25;
    snd('apito', null, 0.3);
  }
  step(dt) {
    this.t -= dt;
    if (this.t <= 0) {
      this.alive = false;
      scene.remove(this.g);
      return;
    }
    this.a += dt * 0.55;
    const r = 13,
      y = 11.5 + Math.sin(G.t * 1.3) * 0.6 + Math.max(0, this.t - 23.5, 1.5 - this.t) * 8;
    this.pos.set(Math.cos(this.a) * r, y, Math.sin(this.a) * r * 0.8);
    this.g.position.copy(this.pos);
    this.g.rotation.set(0, -this.a + PI, 0.3, 'YXZ');
    for (const [w, s] of this.w) w.rotation.z = s * Math.sin(G.t * 9) * 0.55;
  }
}
