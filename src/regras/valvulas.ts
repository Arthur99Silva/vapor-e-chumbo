// Válvulas de alívio: um tiro solta um jato por 7 s, que queima e cega o time adversário de quem abriu.
import {V3} from '../nucleo/util.ts';
import type {Actor} from './ator.ts';
import {G} from './estado.ts';
import {emite} from './eventos.ts';

export interface Valvula {
  x: number;
  y: number;
  z: number;
  /** De onde sai o jato. */
  jx: number;
  jy: number;
  jz: number;
  /** Para onde ela está virada. */
  nx: number;
  nz: number;
  /** Altura do piso. */
  py: number;
  /** Segundos de jato que restam. */
  t: number;
  /** Relógio em que pode abrir de novo. */
  pr: number;
}

export const VALV: Valvula[] = [];

export function fechaValvulas() {
  for (const v of VALV) {
    v.t = 0;
    v.pr = -99;
  }
}

export function abreValvula(i: number, a: Actor) {
  const v = VALV[i];
  if (!v || v.t > 0 || G.t < v.pr || !a || G.estado !== 'jogo') return;
  v.t = 7;
  v.pr = G.t + 20;
  G.nuvem.push({
    p: V3(v.jx + v.nx * 1.7, v.py, v.jz + v.nz * 1.7),
    a,
    r: 2.9,
    t: 7,
    k: 0.25,
    dano: 11,
    causa: 'valvula',
  });
  emite('valvula', {i, a});
}

export function stepValvulas(dt: number) {
  for (const v of VALV) if (v.t > 0) v.t -= dt;
}
