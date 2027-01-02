// Zepelim: dá voltas sobre o pátio e metralha quem estiver a céu aberto. Derrubado, cai onde está.
import {Euler, Matrix4, Quaternion, type Vector3} from 'three';
import {clamp, PI, V3} from '../nucleo/util.ts';
import type {Causa} from './armas.ts';
import {enemies, type Actor, type Time} from './ator.ts';
import {clear} from './colisao.ts';
import {explode, shoot} from './combate.ts';
import {dado, dadoDe} from './dado.ts';
import {G} from './estado.ts';
import {emite} from './eventos.ts';
import {ganha} from './ganha.ts';
import {MAPA} from './mapa.ts';
import {rSph} from './raios.ts';
import type {Serie} from './serie.ts';

/** Onde fica o canhão, a partir do centro do balão. */
export const CANHAO = V3(0, -4.5, -1.2);

const _m = new Matrix4(),
  _q = new Quaternion(),
  _um = V3(1, 1, 1);

export class Zepelim implements Serie {
  tipo = 'zepelim' as const;
  zep = true;
  team: Time;
  dono: Actor;
  alive = true;
  hp = 1150;
  t = 35;
  pos = V3(0, 21, 0);
  vel = V3();
  rot = new Euler(0, 0, 0, 'YXZ');
  /** Ângulo na volta. */
  a: number;
  tgt: Actor | null = null;
  cd = 1.5;
  /** Tiros que faltam na rajada. */
  bu = 0;
  /** Metros que já caiu, e a velocidade da queda. */
  cai = 0;
  vq = 0;
  constructor(team: Time, dono: Actor) {
    this.team = team;
    this.dono = dono;
    this.a = team ? 0 : PI;
    G.ent.push(this);
    this.place();
    emite('serieEntra', {k: 'zepelim', p: this.pos, team});
  }
  place() {
    const a = this.a,
      [rx, rz] = MAPA.zepelim,
      x = Math.cos(a) * rx,
      z = Math.sin(a) * rz,
      e = clamp((35 - this.t) / 4, 0, 1),
      s = clamp(this.t / 4, 0, 1),
      q = 1 - Math.min(e, s);
    this.pos.set(x + Math.sign(x || 1) * q * q * 80, 21.5 + q * 14 + Math.sin(G.t * 0.7) * 0.4 - this.cai, z);
    this.rot.set(this.cai * 0.02, -a + PI, Math.sin(G.t * 0.5) * 0.03 + this.cai * 0.03);
  }
  chest(o = V3()) {
    return o.copy(this.pos).setY(this.pos.y - 3);
  }
  boca() {
    return CANHAO.clone().applyMatrix4(_m.compose(this.pos, _q.setFromEuler(this.rot), _um));
  }
  hitT(o: Vector3, d: Vector3) {
    // o balão vira uma esfera de raio 1 no espaço dele
    const c = Math.cos(-this.rot.y),
      s = Math.sin(-this.rot.y),
      dentro = (x: number, y: number, z: number) => V3((x * c + z * s) / 2.9, y / 2.9, (-x * s + z * c) / 9.2),
      O = dentro(o.x - this.pos.x, o.y - this.pos.y, o.z - this.pos.z),
      D = dentro(d.x, d.y, d.z),
      a = D.lengthSq(),
      b = O.dot(D),
      q = O.lengthSq() - 1,
      e = b * b - a * q;
    let t = e < 0 ? 1e9 : (-b - Math.sqrt(e)) / a;
    if (t < 0) t = 1e9;
    return Math.min(t, rSph(o, d, this.pos.x, this.pos.y - 3.6, this.pos.z, 1.7));
  }
  hurt(d: number, src: Actor | null, _causa: Causa) {
    if (this.cai) return;
    this.hp -= d;
    if (src && src.isP) emite('acertaSerie', {destruiu: this.hp <= 0});
    if (this.hp <= 0) {
      this.cai = 0.01;
      this.vq = 0;
      if (src && src.isP) ganha(200, 'zepelim');
      emite('zepelimCai', {src, team: this.team});
    }
  }
  step(dt: number) {
    this.t -= dt;
    this.a += dt * 0.2 * (this.team ? -1 : 1);
    if (this.cai) return this.despenca(dt);
    if (this.t <= 0) return this.fora();
    this.place();
    this.cd -= dt;
    if (this.cd <= 0) this.atira();
  }
  despenca(dt: number) {
    this.vq += dt * 7;
    this.cai += this.vq * dt;
    this.t = Math.max(this.t, 5);
    if (this.pos.y < 6) {
      explode(V3(this.pos.x, 1, this.pos.z), 7, 100, null, 'zepelim');
      emite('zepelimBate', {p: this.pos});
      return this.fora();
    }
    this.place();
  }
  atira() {
    const m = this.boca();
    if (this.bu <= 0) {
      const L = enemies(this.team).filter(t => clear(m, t.chest()) || clear(m, t.eye()));
      this.tgt = L.length ? dadoDe(L) : null;
      this.bu = this.tgt ? 9 : 0;
      this.cd = this.tgt ? 0.25 : 0.5;
    } else if (this.tgt && this.tgt.alive) {
      this.bu--;
      this.cd = this.bu ? 0.1 : 1.35;
      const s = 0.024,
        d = this.tgt
          .chest()
          .sub(m)
          .normalize()
          .add(V3(dado(-s, s), dado(-s, s), dado(-s, s)))
          .normalize();
      shoot(this.dono, 'zepW', m, d, m.clone().addScaledVector(d, 1.6));
      emite('canhao', {k: 'zepW', boca: m, dir: d});
    } else this.bu = 0;
  }
  fora() {
    this.alive = false;
  }
}
