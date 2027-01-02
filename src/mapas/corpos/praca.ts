// Praça central e fundição.
import {
  arandela,
  barreira,
  bloco,
  caixote,
  chamine,
  corrimao,
  doisLados,
  escada,
  galpao,
  oco,
  piso,
  poste,
  praDentro,
  praFora,
  som,
  tanque,
} from '../formato.ts';
import type {Corpos} from './corpo.ts';

const DUPLO = [-1, 1];

export const PRACA: Corpos = {
  // Grande Caldeira: base de ferro com quatro escadas, e nos cantos uma mureta em L
  caldeira: {
    corpo: () => [
      bloco('iron', [-6, 0, -5], [6, 1, 5]),
      doisLados(s => [
        escada([s * 7.2, -2.4], [s * 7.2, 2.4], praDentro(s), 2),
        escada([-1.8, s * 6.2], [1.8, s * 6.2], s > 0 ? 'norte' : 'sul', 2),
        DUPLO.map(q => [
          bloco('brick', [s * 4.2, 1, q * 4.6], [s * 6, 2.05, q * 5]),
          bloco('brick', [s * 5.6, 1, q * 3.2], [s * 6, 2.05, q * 4.6]),
          bloco('stone', [s * 4.1, 2.05, q * 4.5], [s * 6.1, 2.15, q * 5.1]),
          bloco('stone', [s * 5.5, 2.05, q * 3.1], [s * 6.1, 2.15, q * 4.5]),
        ]),
      ]),
      poste(0, 0, 2.5, 1, 1.75),
      poste(0, 0, 2.05, 1.7, 8),
      doisLados(s => [poste(s * 3.3, 0, 0.2, 1, 6.5)]),
      doisLados(s => DUPLO.map(q => poste(s * 2.7, q * 2.7, 0.36, 1, 2.55))), // pistões
      som('lp-caldeira', 0, 2.2, 0, 3.4, 1),
    ],
  },

  // da caldeira à casa das bombas, por cima da passagem
  eixoDeTransmissao: {
    corpo: ({lado: s}) => [
      poste(s * 5.75, 1.4, 0.12, 1, 5.6),
      poste(s * 16.6, 1.4, 0.12, 0, 5.6),
      som('lp-engrenagens', s * 11, 5.8, 1.4, 1.8, 0.55),
    ],
  },

  // parede sul com duas portas e um janelão; o pivô é o meio dessa parede, por fora
  fundicao: {
    pivo: () => [0, 0, -12],
    corpo: () => {
      const H = 5.6,
        N = -26;
      return [
        doisLados(s => [
          bloco('brick', [s * 2.6, 0, -12.5], [s * 6.4, H, -12]),
          bloco('brick', [s * 9.2, 0, -12.5], [s * 16, H, -12]),
          bloco('brick', [s * 6.4, 3, -12.5], [s * 9.2, H, -12]),
          oco('stone', [s * 6.1, 0, -12.6], [s * 6.45, 3.02, -11.9]),
          oco('stone', [s * 9.15, 0, -12.6], [s * 9.5, 3.02, -11.9]),
          bloco('brick', [s * 15.5, 0, -16.8], [s * 16, H, -12.5]),
          bloco('brick', [s * 15.5, 0, N], [s * 16, H, -21.4]),
          bloco('brick', [s * 15.5, 3.4, -21.4], [s * 16, H, -16.8]),
        ]),
        bloco('brick', [-2.6, 0, -12.5], [2.6, 1.15, -12]),
        bloco('brick', [-2.6, 3.5, -12.5], [2.6, H, -12]),
        oco('stone', [-2.7, 1.15, -12.6], [2.7, 1.25, -11.9]),
        bloco('roof', [-16.2, H, -26], [16.2, H + 0.25, -22.6]),
        bloco('roof', [-16.2, H, -19.4], [16.2, H + 0.25, -16.4]),
        bloco('roof', [-16.2, H, -13.6], [16.2, H + 0.25, -11.7]),
        oco('brick', [-15.5, 0, N], [15.5, H, N + 0.03]), // parede norte por dentro
        [-16.1, -8, 0, 8, 16.1].map(x => oco('iron', [x - 0.15, H - 0.02, -25.98], [x + 0.15, H + 0.3, -11.66])),
        oco('stone', [-16.3, H + 0.25, -12.1], [16.3, H + 0.7, -11.6]),
        doisLados(s => [
          [-15.4, -22.6].map(z => [5, 11].map(x => poste(s * x, z, 0.3, 0, H))),
          escada([s * 13.7, N], [s * 13.7, -23.4], praDentro(s), 7, {sobe: 0.44, passo: 0.5}),
          bloco('iron', [s * 10.2, 2.95, N], [0, 3.08, -23.4]),
          corrimao([Math.min(0, s * 10.2), -23.4], [Math.max(0, s * 10.2), -23.4], 3.08),
          corrimao([s * 13.55, -23.44], [s * 10.2, -23.44], 0.44, 3.08),
          bloco('iron', [s * 7.2, 0, -20.6], [s * 9.6, 1.15, -18.2]), // fornalha lateral
          barreira('metal', [s * 7.5, 1.15, -20.4], [s * 9.3, 2.9, -18.2]),
          som('lp-fornalha', s * 8.4, 1.3, -18.1, 1.5, 0.5),
          caixote(s * 13.6, -14, 1.2),
          caixote(s * 13.4, -14.1, 0.8, 1.2),
          caixote(s * 3.6, -13.6, 1),
          arandela(s * 10, 3.1, -11.98, 'sul'),
          arandela(s * 4.4, 3.1, -11.98, 'sul'),
          arandela(s * 16.02, 2.8, -15.9, praFora(s)),
          arandela(s * 12, 2.6, -12.52, 'norte'),
          barreira('wood', [s * 3.5, 0, -25.85], [s * 6.5, 0.97, -24.95]), // bancada
          barreira('metal', [s * 10.6, 0, -19.4], [s * 11.6, 0.72, -19]), // bigorna
          barreira('metal', [s * 2.5, 0, -22.1], [s * 3.3, 0.5, -20.7]), // lingotes
        ]),
        [-11, 11].map(x => chamine(x, H + 0.2, -24.35, 1, 11, true)),
        galpao([-16, N], [16, -12]),
        piso('fuligem', [-15.6, N], [15.6, -12.3]),
      ];
    },
  },

  // metal derretido, com a coifa que sai pelo telhado
  cadinho: {
    pivo: () => [0, 0, -18],
    corpo: () => [poste(0, -18, 2.05, 0, 1.55), som('lp-fornalha', 0, 1.7, -18, 3, 1)],
  },

  passarela: {
    pivo: ({lado: s}) => [s * 13.1, 0, 0],
    corpo: ({lado: s}) => {
      const a = s * 12,
        b = s * 14.2;
      return [
        bloco('iron', [a, 3.08, -5], [b, 3.22, 5]),
        DUPLO.map(q => escada([a, q * 8.6], [b, q * 8.6], q > 0 ? 'norte' : 'sul', 8, {sobe: 0.4, passo: 0.45})),
        corrimao([a, -5], [a, 5], 3.22),
        corrimao([b, -5], [b, 5], 3.22),
        [-4.4, 0, 4.4].map(z => [a, b].map(x => poste(x, z, 0.11, 0, 3.08))),
        bloco('iron', [a + s * 0.1, 3.22, -1.1], [a + s * 0.2, 4.25, 1.1]), // chapa de cobertura
      ];
    },
  },

  casaDasBombas: {
    pivo: ({lado: s}) => [s * 24, 0, 0],
    corpo: ({lado: s}) => {
      const X = 20,
        Y = 28,
        H = 4,
        t = 0.45,
        parede = (x0: number, z0: number, x1: number, z1: number, y0 = 0, y1 = H) =>
          bloco('brick', [s * x0, y0, z0], [s * x1, y1, z1]);
      return [
        parede(X, -6, X + t, -1.3),
        parede(X, 1.3, X + t, 6),
        parede(X, -1.3, X + t, 1.3, 2.7), // porta de dentro
        parede(Y - t, -6, Y, 1.8),
        parede(Y - t, 4.4, Y, 6),
        parede(Y - t, 1.8, Y, 4.4, 2.7), // porta de fora
        DUPLO.map(q => {
          const z0 = q > 0 ? 6 - t : -6,
            z1 = z0 + t;
          return [
            parede(X + t, z0, 22.6, z1),
            parede(25.4, z0, Y - t, z1),
            parede(22.6, z0, 25.4, z1, 0, 1.1),
            parede(22.6, z0, 25.4, z1, 2.6),
            oco('stone', [s * 22.4, 1.1, z0 - 0.08], [s * 25.6, 1.18, z1 + 0.08]),
          ];
        }),
        bloco('roof', [s * (X - 0.3), H, -6.3], [s * (Y + 0.3), H + 0.25, 1.4]),
        bloco('roof', [s * (X - 0.3), H, 5], [s * (Y + 0.3), H + 0.25, 6.3]),
        bloco('roof', [s * (X - 0.3), H, 1.4], [s * 22.6, H + 0.25, 5]),
        bloco('roof', [s * 25.6, H, 1.4], [s * (Y + 0.3), H + 0.25, 5]),
        barreira('metal', [s * 22.6, H, 1.4], [s * 25.6, H + 0.25, 5]), // claraboia
        tanque(s * 24, -1.6, 0.95, 2.1, 'cobre'),
        barreira('metal', [s * 22.7, 0, 0.3], [s * 25.3, 1.25, 0.95]), // bomba
        som('lp-bomba', s * 24, 1, 0, 2.6, 1),
        chamine(s * 26, H, -4, 0.5, 4.4),
        arandela(s * (X - 0.02), 3, 1.9, praDentro(s)),
        arandela(s * (Y + 0.02), 3, 0.8, praFora(s)),
      ];
    },
  },
};
