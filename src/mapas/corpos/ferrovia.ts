// Ferrovia e estação. Os vagões foram desenhados em cima da linha: o eixo dela é z = 18,5.
import {
  barreira,
  bloco,
  caixote,
  doisLados,
  escada,
  oco,
  piso,
  poste,
  praDentro,
  type Lado,
  type P2,
} from '../formato.ts';
import type {Corpos} from './corpo.ts';

const LATERAIS: P2[] = [
  [17.1, 17.25],
  [19.75, 19.9],
];

export const FERROVIA: Corpos = {
  trilhos: {
    pivo: () => [0, 0, 18.5],
    corpo: ({meio}) => [piso('brita', [5 - meio, 16.6], [meio - 5, 20.4])],
  },

  // com o tênder de carvão
  locomotiva: {
    meiaVolta: true,
    pivo: () => [4, 0, 18.5],
    corpo: () => [
      barreira('metal', [-1.2, 0, 17.2], [9.6, 1.4, 19.8]),
      barreira('metal', [-0.5, 1.4, 17.45], [7.2, 3.35, 19.55]),
      barreira('metal', [7.1, 1.4, 17.2], [9.5, 2.55, 19.8]),
      barreira('metal', [7, 3.7, 17], [9.8, 4, 20]),
      bloco('iron', [10.3, 0.95, 17.2], [14, 2.3, 19.8]),
      barreira('metal', [10.3, 0, 17.3], [14, 0.95, 19.7]),
    ],
  },

  vagaoFechado: {
    meiaVolta: true,
    pivo: () => [-9.7, 0, 18.5],
    corpo: () => [
      bloco('wood', [-14.2, 0.8, 17.1], [-5.2, 1, 19.9]),
      barreira('metal', [-14.2, 0, 17.4], [-5.2, 0.8, 19.6]),
      LATERAIS.map(([a, b]) => [
        bloco('wood', [-14.2, 1, a], [-11, 3.6, b]),
        bloco('wood', [-8.4, 1, a], [-5.2, 3.6, b]),
        bloco('wood', [-11, 3.2, a], [-8.4, 3.6, b]),
      ]),
      [-14.2, -5.35].map(x => bloco('wood', [x, 1, 17.1], [x + 0.15, 3.6, 19.9])),
      barreira('metal', [-14.3, 3.6, 17], [-5.1, 4.1, 20]),
      caixote(-12.9, 19, 0.9, 1),
      caixote(-6.4, 17.9, 0.9, 1),
      bloco('wood', [-11, 0, 16.4], [-8.4, 0.5, 17.1]), // estribos
      bloco('wood', [-11, 0, 19.9], [-8.4, 0.5, 20.6]),
    ],
  },

  // com carga
  vagaoPrancha: {
    pivo: ({lado: s}) => [s * 24, 0, 18.5],
    corpo: ({lado: s}) => [
      bloco('wood', [s * 20, 0.8, 17.1], [s * 28, 1, 19.9]),
      barreira('metal', [s * 20, 0, 17.4], [s * 28, 0.8, 19.6]),
      caixote(s * 21.2, 18.4, 1.3, 1),
      caixote(s * 26.6, 18.7, 1.4, 1),
      caixote(s * 25, 17.9, 0.8, 1),
      bloco('wood', [s * 23, 0, 16.5], [s * 24.4, 0.5, 17.1]),
      bloco('wood', [s * 23, 0, 19.9], [s * 24.4, 0.5, 20.5]),
    ],
  },

  // plataforma encostada numa parede ao sul; o pivô é o meio da beira
  estacao: {
    pivo: () => [0, 0, 22.4],
    corpo: () => {
      const S = 26,
        degrau = {sobe: 0.33, mat: 'stone' as const},
        frente = (x0: number, x1: number) => escada([x0, 21.2], [x1, 21.2], 'sul', 2, degrau);
      return [
        bloco('stone', [-22, 0, 22.4], [22, 0.94, S]),
        oco('brick', [-22, 0.94, S - 0.3], [22, 1.4, S]),
        doisLados((s: Lado) => [
          escada([s * 23.2, 22.4], [s * 23.2, S], praDentro(s), 2, degrau),
          s > 0 ? frente(12.5, 15.5) : frente(-15.5, -12.5),
        ]),
        frente(-1.5, 1.5),
        bloco('roof', [-20.5, 4.4, 22], [20.5, 4.6, S]),
        [-18, -12, -6, 0, 6, 12, 18].map(x => poste(x, 22.9, 0.13, 0.94, 4.4)),
        doisLados(s => [
          caixote(s * 8, 24.9, 1.1, 0.94),
          caixote(s * 9.2, 25, 0.9, 0.94),
          caixote(s * 18.6, 24.4, 1.2, 0.94),
          barreira('wood', [s * 3, 0.94, 25], [s * 5, 1.44, 25.6]), // banco
          barreira('wood', [s * 13.8, 0.94, 24.45], [s * 15.4, 2, 25.35]), // carrinho com malas
        ]),
      ];
    },
  },

  sinalFerroviario: {corpo: () => [poste(0, 0, 0.13, 0, 5.4)]},
  colunaDagua: {corpo: () => [poste(0, 0, 0.24, 0, 3.6)]},
};
