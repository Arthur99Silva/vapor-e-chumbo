// Peças do campo de tiro. Todas olham para o sul; quem atira fica desse lado.
import {barreira, bloco} from '../formato.ts';
import type {Corpos} from './corpo.ts';

export const TIRO: Corpos = {
  alvoDeChapa: {
    corpo: () => [
      barreira('metal', [-0.24, 0.72, -0.02], [0.24, 1.45, 0.02]),
      barreira('metal', [-0.1, 1.45, -0.02], [0.1, 1.74, 0.02]),
      barreira('metal', [-0.3, 0, -0.16], [0.3, 0.12, 0.16]),
    ],
  },
  painelDeAgrupamento: {
    corpo: () => [barreira('wood', [-1.5, 0.3, -0.05], [1.5, 3.3, 0])],
  },
  bancada: {
    corpo: ({comp}) => [
      bloco('brick', [-comp / 2, 0, -0.2], [comp / 2, 0.92, 0.2]),
      bloco('wood', [-comp / 2 - 0.1, 0.92, -0.32], [comp / 2 + 0.1, 1, 0.32]),
    ],
  },
};
