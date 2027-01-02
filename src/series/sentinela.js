// Torreta sentinela.
import * as THREE from 'three';
import {clamp, damp, rnd, TAU, V3, wrapA} from '../nucleo/util.js';
import {G} from '../nucleo/estado.js';
import {malha, Painter} from '../render/pintor.js';
import {scene} from '../render/cena.js';
import {gGeo} from '../armas/granadas.js';
import {clear} from '../mundo/colisao.js';
import {snd} from '../audio/toca.js';
import {PA, spark} from '../efeitos/particulas.js';
import {boomFx, gears} from '../efeitos/tiros.js';
import {TC} from '../atores/times.js';
import {cache} from '../atores/cache.js';
import {dirOf, enemies} from '../atores/actor.js';
import {rCyl} from '../atores/tiro.js';
import {shoot} from '../atores/combate.js';
import {ganha} from '../jogador/premios.js';
import {hud} from '../ui/hud.js';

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

export class Sentinela {
  constructor(team, dono, p, yaw) {
    Object.assign(this, {
      team,
      dono,
      pos: p.clone(),
      alive: true,
      hp: 260,
      t: 45,
      vel: V3(),
      cd: 0,
      tS: 0,
      tgt: null,
      ry: yaw,
      rp: 0,
    });
    const g = (this.g = new THREE.Group()),
      [gb, gh, gs] = sentGeo(team);
    this.h = new THREE.Group();
    this.h.position.y = 0.88;
    this.b = malha(gs);
    this.b.position.y = 0.1;
    this.h.add(malha(gh), this.b);
    g.add(malha(gb), this.h);
    g.position.copy(p);
    scene.add(g);
    G.ent.push(this);
    snd('encaixe', p, 1);
    spark(p.x, p.y + 0.4, p.z, 8, 3);
    this.key = gGeo.k = (gGeo.k || 0) + 1;
  }
  chest(o = V3()) {
    return o.set(this.pos.x, this.pos.y + 0.95, this.pos.z);
  }
  hitT(o, d) {
    return rCyl(o, d, this.pos.x, this.pos.z, 0.32, this.pos.y, this.pos.y + 1.3);
  }
  hurt(d, src) {
    this.hp -= d;
    if (src && src.isP) hud.marca(false, this.hp <= 0);
    if (this.hp <= 0 && this.alive) {
      if (src && src.isP) ganha(50, 'Sentry destroyed');
      this.fim();
    }
  }
  fim() {
    if (!this.alive) return;
    this.alive = false;
    const c = this.chest();
    boomFx(c, 2.2);
    gears(c, 14, 6);
    scene.remove(this.g);
  }
  step(dt) {
    this.t -= dt;
    if (this.t <= 0) return this.fim();
    this.cd -= dt;
    this.tS -= dt;
    const e = this.chest();
    if (this.tS <= 0) {
      this.tS = 0.16;
      let bs = 32;
      this.tgt = null;
      for (const t of enemies(this.team)) {
        if (t.cls.v === 'fuligem' && !t.mechOn) continue;
        const d = t.pos.distanceTo(this.pos);
        if (d < bs && clear(e, t.chest())) {
          bs = d;
          this.tgt = t;
        }
      }
    }
    const T = this.tgt;
    if (T && T.alive) {
      const c = T.chest(),
        dx = c.x - e.x,
        dz = c.z - e.z,
        y = Math.atan2(-dx, -dz),
        p = Math.atan2(c.y - e.y, Math.hypot(dx, dz)),
        dy = wrapA(y - this.ry);
      this.ry += clamp(dy, -4 * dt, 4 * dt);
      this.rp = damp(this.rp, p, 8, dt);
      this.b.rotation.z += dt * 22;
      if (Math.abs(dy) < 0.12 && this.cd <= 0) {
        this.cd = 0.11;
        const d = dirOf(this.ry + rnd(-0.028, 0.028), this.rp + rnd(-0.02, 0.02)),
          m = e.clone().addScaledVector(d, 0.75);
        shoot(this.dono, 'sentW', m, d, m);
        PA.emit(m.x, m.y, m.z, 0, 0, 0, 0.06, 0.4, 0.6, 0xffb050, 3);
        snd('gat', m, 0.6);
      }
    } else this.ry += Math.sin(G.t * 0.8 + this.key) * dt * 0.7;
    this.h.rotation.set(this.rp, this.ry, 0, 'YXZ');
  }
}
