// Zepelim.
import * as THREE from 'three';
import {clamp, PI, pick, rnd, TAU, V3} from '../nucleo/util.js';
import {G} from '../nucleo/estado.js';
import {malha, Painter} from '../render/pintor.js';
import {scene} from '../render/cena.js';
import {clear} from '../mundo/colisao.js';
import {snd} from '../audio/toca.js';
import {PA, PN} from '../efeitos/particulas.js';
import {boomFx, gears} from '../efeitos/tiros.js';
import {TC} from '../atores/times.js';
import {cache} from '../atores/cache.js';
import {enemies} from '../atores/actor.js';
import {rSph} from '../atores/tiro.js';
import {explode, shoot} from '../atores/combate.js';
import {ganha} from '../jogador/premios.js';
import {hud} from '../ui/hud.js';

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

export class Zepelim {
  constructor(team, dono) {
    Object.assign(this, {
      team,
      dono,
      zep: true,
      alive: true,
      hp: 1150,
      t: 35,
      a: team ? 0 : PI,
      pos: V3(0, 21, 0),
      vel: V3(),
      cd: 1.5,
      bu: 0,
      tgt: null,
      cai: 0,
      th: 0,
    });
    this.g = new THREE.Group();
    const [ge, gp, gn] = zepGeo(team);
    this.g.add(malha(ge));
    this.pr = [-1, 1].map(s => {
      const m = malha(gp);
      m.position.set(s * 2.4, -3.4, 2.55);
      this.g.add(m);
      return m;
    });
    this.gn = malha(gn);
    this.gn.position.set(0, -4.5, -1.2);
    this.gn.rotation.order = 'YXZ';
    this.g.add(this.gn);
    scene.add(this.g);
    G.ent.push(this);
    this.place();
    snd('apito', null, 0.7);
  }
  place() {
    const a = this.a,
      x = Math.cos(a) * 23,
      z = Math.sin(a) * 12,
      e = clamp((35 - this.t) / 4, 0, 1),
      s = clamp(this.t / 4, 0, 1),
      q = 1 - Math.min(e, s);
    this.pos.set(x + Math.sign(x || 1) * q * q * 80, 21.5 + q * 14 + Math.sin(G.t * 0.7) * 0.4 - this.cai, z);
    this.g.position.copy(this.pos);
    this.g.rotation.set(this.cai * 0.02, -a + PI, Math.sin(G.t * 0.5) * 0.03 + this.cai * 0.03, 'YXZ');
  }
  chest(o = V3()) {
    return o.copy(this.pos).setY(this.pos.y - 3);
  }
  hitT(o, d) {
    const y = this.g.rotation.y,
      c = Math.cos(-y),
      s = Math.sin(-y),
      T = (v, w) => {
        const x = v.x - (w ? this.pos.x : 0),
          yy = v.y - (w ? this.pos.y : 0),
          z = v.z - (w ? this.pos.z : 0);
        return V3((x * c + z * s) / 2.9, yy / 2.9, (-x * s + z * c) / 9.2);
      },
      O = T(o, 1),
      D = T(d, 0),
      a = D.lengthSq(),
      b = O.dot(D),
      q = O.lengthSq() - 1,
      e = b * b - a * q;
    let t = e < 0 ? 1e9 : (-b - Math.sqrt(e)) / a;
    if (t < 0) t = 1e9;
    return Math.min(t, rSph(o, d, this.pos.x, this.pos.y - 3.6, this.pos.z, 1.7));
  }
  hurt(d, src, wid) {
    if (this.cai) return;
    this.hp -= d;
    if (src && src.isP) hud.marca(false, this.hp <= 0);
    if (this.hp <= 0) {
      this.cai = 0.01;
      this.vq = 0;
      if (src && src.isP) ganha(200, 'Zeppelin down');
      hud.avisa('Zeppelin down', `${src ? src.nome : 'Someone'} shot down ${this.team ? 'the enemy' : 'our'} zeppelin`);
    }
  }
  step(dt) {
    this.t -= dt;
    for (const p of this.pr) p.rotation.z += dt * 17;
    this.a += dt * 0.2 * (this.team ? -1 : 1);
    this.th -= dt;
    if (this.th <= 0) {
      this.th = 0.55;
      snd('helice', this.pos, 0.5);
    }
    if (this.cai) {
      this.vq += dt * 7;
      this.cai += this.vq * dt;
      this.t = Math.max(this.t, 5);
      const p = this.pos;
      if (Math.random() < 0.7) {
        PN.emit(p.x + rnd(-4, 4), p.y, p.z + rnd(-3, 3), 0, 3, 0, 2.4, 2, 6, 0x2b2420, 0.8, -0.5, 0.5);
        PA.emit(p.x + rnd(-4, 4), p.y - 1, p.z + rnd(-3, 3), 0, 1, 0, 0.6, 2.4, 0.4, 0xff7a22, 1.6);
      }
      if (this.pos.y < 6) {
        explode(V3(this.pos.x, 1, this.pos.z), 7, 100, null, 'zepelim');
        boomFx(V3(this.pos.x + 4, 3, this.pos.z), 6);
        gears(this.pos, 40, 10);
        return this.fora();
      }
      return this.place();
    }
    if (this.t <= 0) return this.fora();
    this.place();
    if (this.hp < 500 && Math.random() < 0.3)
      PN.emit(this.pos.x, this.pos.y + 1, this.pos.z, 0, 2, 0, 2, 1.4, 4, 0x3a302a, 0.6, -0.3, 0.5);
    this.cd -= dt;
    const m = this.gn.getWorldPosition(V3());
    if (this.cd <= 0) {
      if (this.bu <= 0) {
        const L = enemies(this.team).filter(t => clear(m, t.chest()) || clear(m, t.eye()));
        this.tgt = L.length ? pick(L) : null;
        this.bu = this.tgt ? 9 : 0;
        this.cd = this.tgt ? 0.25 : 0.5;
      } else if (this.tgt && this.tgt.alive) {
        this.bu--;
        this.cd = this.bu ? 0.1 : 1.35;
        const c = this.tgt.chest().sub(m).normalize(),
          s = 0.024,
          d = c.add(V3(rnd(-s, s), rnd(-s, s), rnd(-s, s))).normalize();
        shoot(this.dono, 'zepW', m, d, m.clone().addScaledVector(d, 1.6));
        PA.emit(m.x + d.x * 2, m.y + d.y * 2, m.z + d.z * 2, 0, 0, 0, 0.08, 1.4, 2, 0xffb050, 3);
        snd('gat', m, 1.3);
      } else this.bu = 0;
    }
    if (this.tgt) {
      const c = this.tgt.pos.clone().sub(m);
      this.gn.rotation.set(Math.atan2(c.y, Math.hypot(c.x, c.z)), Math.atan2(-c.x, -c.z) - this.g.rotation.y, 0);
    }
  }
  fora() {
    this.alive = false;
    scene.remove(this.g);
  }
}
