// Desenho do zepelim.
import * as THREE from 'three';
import {PI, TAU} from '../nucleo/util.ts';
import {rnd} from '../nucleo/acaso.ts';
import {CANHAO} from '../regras/zepelim.ts';
import {malha, Painter} from '../render/pintor.ts';
import {snd} from '../audio/toca.js';
import {PA, PN} from '../efeitos/particulas.js';
import {cache} from '../atores/cache.js';
import {TC} from '../atores/times.js';

export const zepGeo = team =>
  cache('zep' + team, () => {
    const p = new Painter(),
      c = TC[team],
      L = 9.2,
      R = 2.9,
      prof = k => R * Math.pow(Math.max(0, Math.sin(PI * Math.pow(k, 0.82))), 0.62),
      pts = [];
    for (let i = 0; i <= 22; i++) pts.push([Math.max(0.02, prof(i / 22)), (i / 22 - 0.5) * L * 2]);
    p.lathe(pts, team ? [0x7a2a1e, 0, 0.75] : [0x2f7d72, 0, 0.75], 0, 0, 0, '-z', 26);
    for (const k of [0.1, 0.22, 0.36, 0.5, 0.64, 0.78, 0.9])
      p.tor(prof(k) + 0.03, 0.06, 'brass', 0, 0, -(k - 0.5) * L * 2, 'z', TAU, 30);
    for (let i = 0; i < 8; i++) {
      const q = [];
      for (let j = 1; j < 12; j++) {
        const k = j / 12,
          a = (i / 8) * TAU;
        q.push([Math.cos(a) * (prof(k) + 0.02), Math.sin(a) * (prof(k) + 0.02), -(k - 0.5) * L * 2]);
      }
      p.tube(q, 0.035, 'brassD', 22, 5);
    }
    p.lathe(
      [
        [0, 0.6],
        [0.3, 0.3],
        [0.55, 0],
      ],
      'brass',
      0,
      0,
      -L + 0.585,
      '-z',
      14,
    );
    for (let i = 0; i < 4; i++) {
      p.push(0, 0, L * 0.8, 0, 0, (i * PI) / 2);
      p.rb(0.12, 2.6, 2.2, c.trim, 0, 2.4, 0.4, 0.25).box(0.16, 0.1, 2.3, 'brass', 0, 3.7, 0.7, 0.25);
      p.pop();
    }
    p.rb(1.7, 1.3, 6, 'wood', 0, -3.6, 0, 0, 0, 0, 0.25)
      .rb(1.85, 0.18, 6.2, 'brass', 0, -3, 0)
      .rb(1.8, 0.16, 6.1, 'brassD', 0, -4.2, 0)
      .lathe(
        [
          [0.95, 0],
          [0.8, 0.7],
          [0.3, 1.2],
        ],
        'copper',
        0,
        -3.6,
        -2.9,
        '-z',
        14,
      );
    for (const s of [-1, 1]) {
      for (let i = -2; i < 3; i++)
        p.cyl(0.24, 0.24, 0.08, 'lamp', s * 0.85, -3.45, i * 1.05, 'x', 14).tor(
          0.27,
          0.05,
          'brass',
          s * 0.88,
          -3.45,
          i * 1.05,
          'x',
        );
      for (const z of [-2.2, 2.2]) p.limb([s * 0.7, -3, z], [s * 1.5, -1.9, z], 0.05, 0.05, 'iron');
      p.limb([s * 0.8, -3.7, 1.8], [s * 2.3, -3.4, 1.8], 0.09, 0.09, 'iron')
        .cyl(0.35, 0.42, 1.1, 'copper', s * 2.4, -3.4, 1.8, 'z', 14)
        .cyl(0.07, 0.07, 0.4, 'steel', s * 2.4, -3.4, 2.45, 'z', 10);
    }
    const h = new Painter();
    for (let i = 0; i < 4; i++)
      h.push(0, 0, 0, 0, 0, (i * PI) / 2)
        .rb(0.24, 1.1, 0.06, 'wood', 0, 0.6, 0, 0, 0.5)
        .pop();
    h.sph(0.16, 'brass', 0, 0, 0);
    const q = new Painter();
    q.sph(0.42, 'gun', 0, 0, 0).cyl(0.16, 0.16, 0.5, 'brass', 0, 0, -0.4, 'z');
    for (let i = 0; i < 6; i++)
      q.cyl(0.045, 0.045, 1.5, 'gun', Math.sin(i * 1.047) * 0.11, Math.cos(i * 1.047) * 0.11, -1.2, 'z', 8);
    return [p.build(), h.build(), q.build()];
  });

export class VistaZepelim {
  constructor(e) {
    this.e = e;
    this.g = new THREE.Group();
    const [ge, gp, gn] = zepGeo(e.team);
    this.g.add(malha(ge));
    this.pr = [-1, 1].map(s => {
      const m = malha(gp);
      m.position.set(s * 2.4, -3.4, 2.55);
      this.g.add(m);
      return m;
    });
    this.gn = malha(gn);
    this.gn.position.copy(CANHAO);
    this.gn.rotation.order = 'YXZ';
    this.g.add(this.gn);
    this.th = 0;
  }
  passo(dt) {
    const {e, g} = this,
      p = e.pos;
    g.position.copy(p);
    g.rotation.copy(e.rot);
    for (const h of this.pr) h.rotation.z += dt * 17;
    this.th -= dt;
    if (this.th <= 0) {
      this.th = 0.55;
      snd('helice', p, 0.5);
    }
    if (e.cai) {
      if (Math.random() < 0.7) {
        PN.emit(p.x + rnd(-4, 4), p.y, p.z + rnd(-3, 3), 0, 3, 0, 2.4, 2, 6, 0x2b2420, 0.8, -0.5, 0.5);
        PA.emit(p.x + rnd(-4, 4), p.y - 1, p.z + rnd(-3, 3), 0, 1, 0, 0.6, 2.4, 0.4, 0xff7a22, 1.6);
      }
    } else if (e.hp < 500 && Math.random() < 0.3)
      PN.emit(p.x, p.y + 1, p.z, 0, 2, 0, 2, 1.4, 4, 0x3a302a, 0.6, -0.3, 0.5);
    if (e.tgt) {
      const c = e.tgt.pos.clone().sub(e.boca());
      this.gn.rotation.set(Math.atan2(c.y, Math.hypot(c.x, c.z)), Math.atan2(-c.x, -c.z) - g.rotation.y, 0);
    }
  }
}
