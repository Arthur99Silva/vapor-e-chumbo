// Barragem de morteiros: cada ponto marcado recebe cinco granadas.
import {clamp, type Ponto} from '../nucleo/util.ts';
import type {Actor} from './ator.ts';
import {ray} from './colisao.ts';
import {dado} from './dado.ts';
import {G} from './estado.ts';
import {emite} from './eventos.ts';
import {HX, HZ} from './medidas.ts';

export interface Barragem {
  /** Fumaça que marca o alvo. */
  sinais: (Ponto & {t: number})[];
  /** Granadas no ar: t é quanto falta para caírem. */
  shells: (Ponto & {t: number; dono: Actor; avisou?: boolean})[];
}

const ALTO = 46,
  teto = (x: number, z: number) => ALTO - ray(x, ALTO, z, 0, -1, 0, ALTO);

export function barragem(dono: Actor, pts: Ponto[]) {
  emite('serie', {k: 'morteiro', dono});
  pts.forEach((p, k) => {
    G.sinais.push({x: p.x, y: teto(p.x, p.z), z: p.z, t: 2.4 + k * 1.1});
    for (let i = 0; i < 5; i++) {
      const x = clamp(p.x + dado(-3.6, 3.6), 1 - HX, HX - 1),
        z = clamp(p.z + dado(-3.6, 3.6), 1 - HZ, HZ - 1);
      G.shells.push({x, y: teto(x, z), z, t: 1.7 + k * 1.1 + i * 0.32, dono});
    }
  });
}
