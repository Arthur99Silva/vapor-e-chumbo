// Actor: vida, equipamento e posição de quem está na partida.
import {V3} from '../nucleo/util.js';
import {A, P} from '../nucleo/estado.js';
import {CLS_PADRAO} from '../armas/dados.js';

export const dirOf = (y, p, o = V3()) => o.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));

export class Actor {
  constructor(nome, team, isP) {
    Object.assign(this, {
      nome,
      team,
      isP,
      id: A.length,
      pos: V3(),
      vel: V3(),
      r: 0.36,
      h: 1.75,
      yaw: 0,
      pitch: 0,
      hp: 100,
      max: 100,
      alive: false,
      k: 0,
      d: 0,
      as: 0,
      sc: 0,
      streak: 0,
      by: new Map(),
      cr: false,
      ground: true,
      tHurt: -9,
      tResp: 0,
      shown: -9,
      prot: 0,
      cls: CLS_PADRAO[0],
      wid: 'rifle',
      rl: 0,
      arr: 0,
      land: 0,
      lastK: null,
    });
  }
  get mechOn() {
    return this.isP && P.mech;
  }
  sz() {
    return this.mechOn ? 1.35 : this.cr ? 0.7 : 1;
  }
  eye(o = V3()) {
    return o.set(this.pos.x, this.pos.y + 1.62 * this.sz(), this.pos.z);
  }
  chest(o = V3()) {
    return o.set(this.pos.x, this.pos.y + 1.15 * this.sz(), this.pos.z);
  }
}

export const enemies = t => A.filter(a => a.team !== t && a.alive);
