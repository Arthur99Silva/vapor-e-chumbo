// Campo de tiro: um corredor de 88 m por 28 m. Atira-se de oeste para leste, a partir do balcão em x = −34.
// Existe para testar arma e recuo, pelo menu dev, e para provar que nada do jogo depende do pátio.
import {
  arandela,
  barreira,
  barril,
  bloco,
  cabo,
  caixote,
  chamine,
  lampiao,
  peca,
  pino,
  predio,
  tanque,
  valvula,
  type Mapa,
  type Partes,
  type Textura,
} from './formato.ts';

const L = 44,
  N = -14,
  S = 14,
  /** De onde se medem as distâncias. */
  LINHA = -34,
  /** Eixo da ferrovia, ao norte. */
  TRILHO = -10.9;

/** Prédios de 8 m de frente, de oeste para leste. */
const quadra = (z0: number, z1: number, predios: [number, Textura][]): Partes =>
  predios.map(([h, mat], i) => predio(mat, [-48 + i * 8, z0], [-40 + i * 8, z1], h));

/** Alvos de chapa: metros e z. Em leque, para que da primeira bancada um não esconda o outro. */
const CHAPAS = [
    [10, -7.5],
    [20, -7.2],
    [30, -6.4],
    [40, -5],
    [50, -3.4],
    [60, -1.6],
    [70, 0.4],
  ],
  /** Onde os soldados ficam parados: metros e z. Em leque a partir da bancada do meio. */
  MARCAS = [
    [15, 3.2],
    [25, 3],
    [35, 1.6],
    [45, 0.2],
    [55, -1.2],
    [65, -2.6],
  ];

export const campoDeTiro: Mapa = {
  id: 'campo-de-tiro',
  nome: 'Campo de tiro',
  tamanho: {leste: L, sul: S},
  nascimentos: [
    [-37, 0, 0],
    [-37, -4, 0],
    [-37, 4, 0],
    [-40, -2, 0],
    [-40, 2, 0],
    [-40, 7, 0],
    ...MARCAS.map(([m, z]): [number, number, 1, number] => [LINHA + m, z, 1, Math.PI / 2]),
  ], // só estes: o soldado abatido volta à marca que ficou livre
  times: [0, 6],
  sino: [24, -36],
  zepelim: [24, 8],
  marcas: 2.6, // dá para ler o agrupamento do balcão
  pocas: {n: 26, x: [-40, 40], z: [-7, 12]},
  passeio: {centro: [-6, 1], volta: [26, 8], alto: 5.2, olha: [14, 2, -2]},
  visitas: {
    linha: ['Linha de tiro', LINHA - 1.6, -5, -Math.PI / 2],
    quadro: ['Quadro, a 10 m', LINHA - 1.6, 6.5, -Math.PI / 2],
    meio: ['Meio do campo', 4, 4, -Math.PI / 2],
    fundo: ['Fundo, olhando de volta', 36, 5, Math.PI / 2],
  },
  vitrine: {
    sol: {nome: 'Campo, no sol', x: -24, z: 4.5, yaw: Math.PI / 2, dist: 1.05},
    sombra: {nome: 'Balcão, na sombra', x: -38.5, z: 0, yaw: Math.PI, dist: 1.05},
  },

  partes: [
    /* ───── Linha de tiro: balcão, cobertura e lampiões ───── */
    peca('bancada', LINHA, 0, -5, {giro: 90, comp: 5}),
    peca('bancada', LINHA, 0, 1, {giro: 90, comp: 4}),
    peca('bancada', LINHA, 0, 6.5, {giro: 90, comp: 4}),
    bloco('roof', [-41.5, 3.5, -8], [-33.2, 3.7, 9]),
    [-7.7, 0, 8.7].map(z => [-41.2, -33.5].map(x => bloco('iron', [x - 0.1, 0, z - 0.1], [x + 0.1, 3.5, z + 0.1]))),
    lampiao(-31, -8.9),
    lampiao(-32, 10.4),
    caixote(-41, 11.5, 1.3),
    caixote(-39.6, 12, 1.1),
    caixote(-41, 11.5, 0.9, 1.3),
    peca('carruagem', -36.5, 0, 11.6),
    arandela(-L, 2.8, 4, 'leste'),
    arandela(-L, 2.8, -4, 'leste'),

    // um varal de lâmpadas sob a cobertura e quatro atravessando o campo
    cabo([-37.4, 3.42, -7.6], [-37.4, 3.42, 8.6], 0.3, 6),
    [-22, -2, 18, 36].map(x => [
      cabo([x, 6.9, N + 0.1], [x + 3, 6.7, S - 0.1], 1.5, 8),
      pino([x, 6.9, N + 0.1], [x, 6.85, N - 0.02]),
      pino([x + 3, 6.7, S - 0.1], [x + 3, 6.65, S + 0.02]),
    ]),

    /* ───── Alvos ───── */
    [10, 20, 30, 40, 50, 60, 70].map(m => peca('marcaDeDistancia', LINHA + m, 0, -8, {giro: 270, metros: m, comp: 17})),
    CHAPAS.map(([m, z]) => peca('alvoDeChapa', LINHA + m, 0, z, {giro: 270})),
    peca('painelDeAgrupamento', LINHA + 10, 0, 6.5, {giro: 270}),
    peca('painelDeAgrupamento', LINHA + 25, 0, 10.8, {giro: 270}),
    barril(-4, 7),
    barril(16, 7),
    barril(36, 6.4),
    valvula(-14, S, 'norte'),

    /* ───── Ferrovia ao norte ───── */
    peca('trilhos', 0, 0, TRILHO, {meio: 50}),
    peca('locomotiva', 8, 0, TRILHO, {giro: 180}),
    peca('vagaoFechado', -14, 0, TRILHO),
    peca('vagaoPrancha', 30, 0, TRILHO),
    peca('tunel', L, 0, TRILHO),
    peca('tunel', -L, 0, TRILHO, {lado: -1}),

    /* ───── Margem sul e fundo ───── */
    peca('passarela', 40.4, 0, 2),
    bloco('brick', [37.2, 0, -3], [37.7, 1.1, 1]),
    peca('barricadaDeTubo', 22, 0, 9.5, {giro: 90}),
    tanque(8, 11.8, 1.3, 3, 'verdi'),
    peca('suspiro', 8, 3.55, 11.8),
    tanque(11.4, 11.6, 1.5, 3.6, 'cobre'),
    peca('pilhaDeTubos', -6, 0, 12.2),
    peca('bobina', 28, 0, 11.6, {r: 0.7, w: 0.9}),
    caixote(30, 12, 1.3),
    caixote(31.4, 12.2, 1),
    lampiao(-17, 12.4),
    lampiao(14, 9.4),
    lampiao(34, 11),
    barreira('wood', [25.2, 0, 11.4], [26, 0.5, 12.5]), // sacos
    peca('saco', 25.6, 0, 12.2, {rot: 0, cor: 'la'}),
    peca('saco', 25.6, 0, 11.7, {rot: 0.15, cor: 'la'}),
    peca('saco', 25.65, 0.27, 11.95, {rot: 0.05, cor: 'linho'}),
    [-22, 2, 20].map(x => peca('bueiro', x, 0, 8.6)),
    peca('grade', -2, 0, 5.4, {w: 1.5, d: 1.1, fumega: true}),

    /* ───── Prédios em volta ───── */
    quadra(N - 9, N, [
      [8, 'fac2'],
      [16, 'fac1'],
      [8, 'fac1'],
      [8, 'fac2'],
      [16, 'fac2'],
      [8, 'fac1'],
      [8, 'fac2'],
      [16, 'fac1'],
      [8, 'fac1'],
      [8, 'fac2'],
      [16, 'fac1'],
      [8, 'fac2'],
    ]),
    quadra(S, S + 9, [
      [16, 'fac1'],
      [8, 'fac2'],
      [8, 'fac1'],
      [16, 'fac2'],
      [8, 'fac2'],
      [8, 'fac1'],
      [16, 'fac1'],
      [8, 'fac2'],
      [8, 'fac1'],
      [16, 'fac2'],
      [8, 'fac1'],
      [8, 'fac2'],
    ]),
    ([1, -1] as const).map(s => [
      predio('brick', [s * L, N], [s * (L + 9), -6], 8, [TRILHO - 2.05, TRILHO + 2.05, 4.55]),
      predio(s > 0 ? 'fac1' : 'fac2', [s * L, -6], [s * (L + 9), 2], s > 0 ? 16 : 8),
      predio(s > 0 ? 'fac2' : 'fac1', [s * L, 2], [s * (L + 9), 10], 8),
      predio('brick', [s * L, 10], [s * (L + 9), S], 8),
    ]),
    chamine(-36, 9, N - 5, 0.9, 12, true),
    chamine(4, 9, N - 5, 0.8, 11),
    chamine(20, 9, S + 5, 0.9, 10, true),
    chamine(-28, 9, S + 5, 0.75, 9),
    peca('torreDoRelogio', 24, 0, -36),
    peca('horizonte', 0, 0, 0, {semente: 1871, vao: [8, -80, 40, -24]}),
    peca('porta', -20, 0, S, {face: 'norte', cor: 0, toldo: true}),
    peca('porta', 4, 0, S, {face: 'norte', cor: 2, toldo: true}),
    peca('porta', 36, 0, S, {face: 'norte', cor: 3, toldo: true}),
    peca('porta', -L, 0, 6, {face: 'leste', cor: 1}),
    peca('sacada', -28, 4.5, S, {face: 'norte'}),
    [-32, -8, 16, 32].map(x => peca('calha', x, 0, S, {face: 'norte', alto: 7.8})),
    peca('cartaz', -24, 1.85, S - 0.012, {face: 'norte', k: 2, w: 0.8, h: 1.12, inclina: 0.02}),
    peca('cartaz', 26.4, 1.85, S - 0.012, {face: 'norte', k: 0, w: 0.8, h: 1.12, inclina: -0.03}),
    peca('exaustor', -12, 2.5, S, {face: 'norte', fase: 0.3}),
    peca('estandarte', -L + 0.18, 5.66, 0, {face: 'leste', time: 0}),
    peca('estandarte', L - 0.18, 5.66, 6, {face: 'oeste', time: 1}),
  ],
};
