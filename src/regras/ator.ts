// Actor: vida, equipamento e posição de quem está na partida.
import type {Vector3} from 'three';
import {V3} from '../nucleo/util.ts';
import {CLS_PADRAO, type Classe, type IdArma} from './armas.ts';
import type {Colisor} from './colisao.ts';
import {A} from './estado.ts';

/** 0: Brass Guild, o time do jogador; 1: Soot Order. */
export type Time = 0 | 1;

/** O que um autômato pode mirar: gente, sentinela ou zepelim. */
export interface Alvo {
  team: Time;
  alive: boolean;
  pos: Vector3;
  vel?: Vector3;
  zep?: boolean;
  chest(o?: Vector3): Vector3;
  eye?(o?: Vector3): Vector3;
}

export const dirOf = (y: number, p: number, o = V3()) =>
  o.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));

export class Actor implements Alvo {
  nome: string;
  team: Time;
  isP: boolean;
  id = A.length;

  pos = V3();
  vel = V3();
  r = 0.36;
  h = 1.75;
  yaw = 0;
  pitch = 0;
  /** Agachado. */
  cr = false;
  sprint = false;
  ground = true;
  /** Velocidade com que tocou o chão neste passo. */
  land = 0;
  /** Em que está pisando. */
  on: Colisor | null = null;

  alive = false;
  hp = 100;
  max = 100;
  /** Relógio do último golpe recebido, da última vez que apareceu no radar e do fim da proteção ao nascer. */
  tHurt = -9;
  shown = -9;
  prot = 0;
  /** Segundos até poder renascer. */
  tResp = 0;
  killer: Actor | null = null;
  /** Dano recebido de cada um, para as assistências. */
  by = new Map<Actor, number>();
  fogo: {t: number; k: number; a: Actor} | null = null;

  cls: Classe = CLS_PADRAO[0];
  wid: IdArma = 'rifle';
  /** Progresso da recarga, de 0 a 1. */
  rl = 0;

  // abates, mortes, assistências, pontos e abates seguidos
  k = 0;
  d = 0;
  as = 0;
  sc = 0;
  streak = 0;

  constructor(nome: string, team: Time, isP = false) {
    this.nome = nome;
    this.team = team;
    this.isP = isP;
  }
  /** Dentro do colosso. */
  get mechOn() {
    return false;
  }
  /** Tamanho do corpo: agachado encolhe, no colosso cresce. */
  sz() {
    return this.mechOn ? 1.35 : this.cr ? 0.7 : 1;
  }
  /** Levou dano de alguém. Os autômatos guardam de onde veio. */
  levou(_src: Actor) {}
  eye(o = V3()) {
    return o.set(this.pos.x, this.pos.y + 1.62 * this.sz(), this.pos.z);
  }
  chest(o = V3()) {
    return o.set(this.pos.x, this.pos.y + 1.15 * this.sz(), this.pos.z);
  }
}

export const enemies = (t: Time) => A.filter(a => a.team !== t && a.alive);
