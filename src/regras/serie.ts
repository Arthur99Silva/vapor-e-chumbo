// O que as séries põem em campo tem em comum.
import type {Vector3} from 'three';
import type {Actor, Time} from './ator.ts';
import type {Causa} from './armas.ts';

export interface Serie {
  tipo: 'coruja' | 'sentinela' | 'zepelim';
  team: Time;
  alive: boolean;
  pos: Vector3;
  /** Segundos que restam em campo. */
  t: number;
  zep?: boolean;
  step(dt: number): void;
  /** Tira de campo antes da hora. */
  fora(): void;
  // só nas que levam tiro
  hp?: number;
  vel?: Vector3;
  chest?(o?: Vector3): Vector3;
  /** Distância em que o raio acerta, ou 1e9. */
  hitT?(o: Vector3, d: Vector3): number;
  hurt?(dano: number, src: Actor | null, causa: Causa): void;
}

/** Série que leva tiro. */
export type Blindada = Serie & Required<Pick<Serie, 'hp' | 'chest' | 'hitT' | 'hurt'>>;
export const ehBlindada = (e: Serie): e is Blindada => !!e.hitT;
