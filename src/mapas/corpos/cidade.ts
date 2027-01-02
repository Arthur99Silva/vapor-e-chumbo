// O que cerca o pátio: túneis, becos e a torre do relógio.
import {arandela, barreira, caixote, oco, praDentro, som} from '../formato.ts';
import type {Corpos} from './corpo.ts';

const DUPLO = [-1, 1];

export const CIDADE: Corpos = {
  // boca de túnel numa parede a leste (ou a oeste, espelhada); o pivô é o meio da boca, no chão
  tunel: {
    pivo: ({lado: s}) => [s * 40, 0, 18.5],
    corpo: ({lado: s}) => [
      arandela(s * 40 - s * 0.36, 3.7, 18.5 - 2.78, praDentro(s)),
      barreira('wood', [s * 40 - s * 0.55, 0, 18.5 - 2.75], [s * 40, 3, 18.5 + 2.75]),
    ],
  },

  // vão de 2 m entre dois prédios, com um portão na boca
  beco: {
    pivo: ({lado: s, canto: q}) => [s * 40, 0, q * 25],
    corpo: ({lado: s, canto: q}) => {
      const F = s * 45.2;
      return [
        oco('brick', [F, 0, q * 24], [F + s * 0.5, 7.6, q * 26]),
        oco('stone', [F - s * 0.12, 7.6, q * 24], [F + s * 0.62, 7.85, q * 26]),
        arandela(F, 3.75, q * 25, praDentro(s)),
        caixote(s * 44.3, q * 25 + q * 0.45, 0.85),
      ];
    },
  },

  torreDoRelogio: {
    pivo: () => [0, 0, -43],
    corpo: () => {
      const Z = -43,
        laje = (a: number, y0: number, y1: number) => oco('stone', [-a, y0, Z - a], [a, y1, Z + a]),
        pilar = (c: number, a: number, y0: number, y1: number) =>
          DUPLO.map(x => DUPLO.map(z => oco('stone', [x * c - a, y0, Z + z * c - a], [x * c + a, y1, Z + z * c + a])));
      return [
        oco('brick', [-5, 0, Z - 5], [5, 30, Z + 5]),
        laje(5.4, 9, 9.7),
        laje(5.4, 18, 18.7),
        laje(5.4, 21.4, 22.1),
        pilar(5.2, 0.5, 0, 31),
        laje(6, 30, 31),
        pilar(4, 0.6, 31, 36),
        laje(5, 36, 36.8),
        som('lp-relogio', 0, 15, -36, 15, 1),
      ];
    },
  },
};
