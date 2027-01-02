// Peças soltas: coberturas, carga e alvos.
import {barreira, bloco, oco} from '../formato.ts';
import type {Corpos} from './corpo.ts';

export const QUINTAL: Corpos = {
  // +x é a frente
  carruagem: {corpo: () => [barreira('metal', [-2.05, 0, -0.92], [2.05, 2.25, 0.92])]},

  // tubo de vapor deitado
  barricadaDeTubo: {
    pivo: ({lado: s}) => [s * 23.6, 0, -11.4],
    corpo: ({lado: s}) => [barreira('metal', [s * 21, 0, -12], [s * 26.2, 1.24, -10.8])],
  },

  // vai do pivô até comp metros para o sul
  muro: {
    corpo: ({comp}) => [
      bloco('brick', [-0.3, 0, 0], [0.3, 3, comp]),
      oco('stone', [-0.4, 3, -0.1], [0.4, 3.15, comp + 0.1]),
    ],
  },

  pilhaDeTubos: {
    pivo: ({lado: s}) => [s * 38, 0, -21],
    corpo: ({lado: s}) => [barreira('metal', [s * 36.3, 0, -21.95], [s * 39.7, 0.95, -20.4])],
  },

  bobina: {corpo: ({r, w}) => [barreira('wood', [-r, 0, -w / 2], [r, r * 1.9, w / 2])]},
};
