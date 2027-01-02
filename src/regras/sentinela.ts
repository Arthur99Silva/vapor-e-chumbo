// Torreta sentinela: gira para o inimigo mais próximo que enxerga e atira.
import type {Vector3} from 'three';
import {clamp, damp, V3, wrapA} from '../nucleo/util.ts';
import {dirOf, enemies, type Actor, type Time} from './ator.ts';
import {clear} from './colisao.ts';
import {shoot} from './combate.ts';
import {dado} from './dado.ts';
import {G} from './estado.ts';
import {emite} from './eventos.ts';
import {ganha} from './ganha.ts';
import {rCyl} from './raios.ts';
import type {Serie} from './serie.ts';

export class Sentinela implements Serie {
  tipo = 'sentinela' as const;
  team: Time;
  dono: Actor;
  pos: Vector3;
  vel = V3();
  alive = true;
  hp = 260;
  t = 45;
  tgt: Actor | null = null;
  /** Giro e inclinação da cabeça. */
  ry: number;
  rp = 0;
  cd = 0;
  tS = 0;
  /** Cada uma procura num ritmo próprio. */
  key = ++G.sentinelas;
  constructor(team: Time, dono: Actor, p: Vector3, yaw: number) {
    this.team = team;
    this.dono = dono;
    this.pos = p.clone();
    this.ry = yaw;
    G.ent.push(this);
    emite('serieEntra', {k: 'sentinela', p: this.pos, team});
  }
  chest(o = V3()) {
    return o.set(this.pos.x, this.pos.y + 0.95, this.pos.z);
  }
  hitT(o: Vector3, d: Vector3) {
    return rCyl(o, d, this.pos.x, this.pos.z, 0.32, this.pos.y, this.pos.y + 1.3);
  }
  hurt(d: number, src: Actor | null) {
    this.hp -= d;
    if (src && src.isP) emite('acertaSerie', {destruiu: this.hp <= 0});
    if (this.hp <= 0 && this.alive) {
      if (src && src.isP) ganha(50, 'sentinela');
      this.fora();
    }
  }
  fora() {
    if (!this.alive) return;
    this.alive = false;
    emite('sentinelaCai', {p: this.chest()});
  }
  step(dt: number) {
    this.t -= dt;
    if (this.t <= 0) return this.fora();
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
    if (!T || !T.alive) {
      this.ry += Math.sin(G.t * 0.8 + this.key) * dt * 0.7;
      return;
    }
    const c = T.chest(),
      dx = c.x - e.x,
      dz = c.z - e.z,
      dy = wrapA(Math.atan2(-dx, -dz) - this.ry);
    this.ry += clamp(dy, -4 * dt, 4 * dt);
    this.rp = damp(this.rp, Math.atan2(c.y - e.y, Math.hypot(dx, dz)), 8, dt);
    if (Math.abs(dy) < 0.12 && this.cd <= 0) {
      this.cd = 0.11;
      const d = dirOf(this.ry + dado(-0.028, 0.028), this.rp + dado(-0.02, 0.02)),
        m = e.clone().addScaledVector(d, 0.75);
      shoot(this.dono, 'sentW', m, d, m);
      emite('canhao', {k: 'sentW', boca: m, dir: d});
    }
  }
}
