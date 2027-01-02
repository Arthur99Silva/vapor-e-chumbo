// Fogo no chão e em quem foi atingido pelo sinalizador.
import type {Vector3} from 'three';
import {V3} from '../nucleo/util.ts';
import type {Actor} from './ator.ts';
import {hurt} from './combate.ts';
import {G} from './estado.ts';
import {emite} from './eventos.ts';

export function fogoChao(p: Vector3, a: Actor) {
  G.nuvem.push({p, a, r: 1.8, t: 4.5, k: 0.2, fogo: true});
  emite('fogoChao', {p});
}

export function acende(v: Actor, a: Actor) {
  v.fogo = {t: 3.1, k: 0.3, a};
  emite('pegaFogo', {v});
}

export function stepFogo(v: Actor, dt: number) {
  const f = v.fogo;
  if (!f) return;
  if (!v.alive || v.mechOn) {
    v.fogo = null;
    return;
  }
  f.t -= dt;
  f.k -= dt;
  if (f.k <= 0) {
    f.k = 0.35;
    hurt(v, 12.5, f.a, 'sinal', {dir: V3(), dist: 0});
  }
  if (f.t <= 0) v.fogo = null;
}
