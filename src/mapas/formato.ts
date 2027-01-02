// O formato de um mapa: os tipos e as funções que escrevem cada parte dele. Mapa é só dado: nada aqui desenha nem colide.
import type {Material} from '../regras/colisao.ts';

/** Metros. x cresce para leste, y para cima e z para o sul. */
export type P3 = [x: number, y: number, z: number];
export type P2 = [x: number, z: number];
/** Textura de um bloco. Dela sai também o som e a marca do tiro: ferro e telhado são metal, o resto é pedra ou madeira. */
export type Textura = 'brick' | 'stone' | 'iron' | 'wood' | 'roof' | 'fac1' | 'fac2';
export type Metal = 'copper' | 'cobre' | 'verdi';
/** Para onde a peça está virada. */
export type Face = 'norte' | 'sul' | 'leste' | 'oeste';
/** Graus, no sentido anti-horário visto de cima. As colisões são caixas retas, por isso só quartos de volta. */
export type Giro = 0 | 90 | 180 | 270;
/** −1 é a peça espelhada, como as que existem dos dois lados do pátio. */
export type Lado = 1 | -1;

interface Caixa {
  x0: number;
  y0: number;
  z0: number;
  x1: number;
  y1: number;
  z1: number;
}

export type Parte =
  /** Bloco com textura. Oco: desenhado, mas nada bate nele. */
  | ({tipo: 'bloco'; mat: Textura; oco?: true} & Caixa)
  /** Só colisão: o desenho é de outra peça. */
  | ({tipo: 'barreira'; mat: Material} & Caixa)
  /** Só colisão, redonda. */
  | {tipo: 'poste'; x: number; z: number; r: number; y0: number; y1: number}
  /** x0, z0 a x1, z1 é a beira do primeiro degrau; face é o lado para onde ela sobe. */
  | {
      tipo: 'escada';
      mat: Textura;
      x0: number;
      z0: number;
      x1: number;
      z1: number;
      face: Face;
      y: number;
      n: number;
      sobe: number;
      passo: number;
    }
  /** Guarda-corpo. Com y2, sobe de uma ponta à outra, e aí é só desenho. Bala passa. */
  | {tipo: 'corrimao'; x0: number; z0: number; x1: number; z1: number; y: number; y2: number}
  | {tipo: 'caixote'; x: number; y: number; z: number; tam: number; mat: 'wood' | 'iron'}
  | {tipo: 'barril'; x: number; y: number; z: number}
  /** Válvula de alívio. baixa: altura da parede em que o cano entra por cima; 0 se ele entra de frente. */
  | {tipo: 'valvula'; x: number; y: number; z: number; face: Face; baixa: number}
  | {tipo: 'tanque'; x: number; y: number; z: number; r: number; h: number; cor: Metal}
  | {tipo: 'cano'; pontos: P3[]; r: number; cor: Metal}
  | {tipo: 'chamine'; x: number; y: number; z: number; r: number; h: number; fumaca: boolean}
  /** Lampião de poste e lampião de parede. */
  | {tipo: 'lampiao'; x: number; y: number; z: number}
  | {tipo: 'arandela'; x: number; y: number; z: number; face: Face}
  /** Máquina que se ouve: um som em laço preso a um ponto. alcance: distância em que ele ainda está cheio. */
  | {tipo: 'som'; som: string; x: number; y: number; z: number; alcance: number; volume: number}
  /** Dentro desta área o eco é o de galpão. */
  | {tipo: 'galpao'; x0: number; z0: number; x1: number; z1: number}
  /** Mancha no chão. */
  | {tipo: 'piso'; jeito: 'brita' | 'fuligem'; x0: number; z0: number; x1: number; z1: number}
  | Peca
  | {tipo: 'espelho'; partes: Partes};

/** Uma lista de partes. Pode ter listas dentro. */
export type Partes = (Parte | Partes)[];

/* ───── Peças com nome ───── */

interface NaParede {
  face: Face;
}

/** O que cada peça aceita além do lugar. Quem desenha é mundo/catalogo.js; o corpo, se tiver, está em corpos/. */
export interface Pecas {
  // praça e fundição
  caldeira: object;
  eixoDeTransmissao: object;
  fundicao: object;
  cadinho: object;
  passarela: object;
  casaDasBombas: object;
  // ferrovia
  trilhos: {meio: number};
  locomotiva: object;
  vagaoFechado: object;
  vagaoPrancha: object;
  estacao: object;
  sinalFerroviario: object;
  colunaDagua: object;
  // cidade
  tunel: object;
  beco: {canto: Lado};
  torreDoRelogio: object;
  /** Prédios ao longe. vao: [x0, z0, x1, z1] onde não nasce nenhum. */
  horizonte: {semente: number; vao?: [number, number, number, number]};
  porta: NaParede & {cor: 0 | 1 | 2 | 3; toldo?: true};
  sacada: NaParede;
  calha: NaParede & {alto: number};
  placaSuspensa: NaParede & {de: 'garrafa' | 'engrenagem'};
  estandarte: NaParede & {time: 0 | 1};
  /** Cano que sobe a fachada. Os pontos ficam na parede. */
  tuboDeFachada: NaParede & {pontos: P3[]; r: number};
  canosDeRodape: NaParede & {comp: number};
  // paredes
  /** k: figura do atlas de cartazes.js. */
  cartaz: NaParede & {k: number; w: number; h: number; inclina?: number};
  chapa: NaParede & {k: number; w: number; h: number; inclina?: number};
  /** Trem de engrenagens: [dentes, índice da motriz, ângulo até ela, metal]. */
  engrenagens: NaParede & {
    modulo: number;
    vel: number;
    rodas: [number, number, number, 'latao' | 'aco' | 'cobre' | 'ferro'][];
  };
  coluna: NaParede & {alto: number; r: number; cor: Metal};
  manometro: NaParede & {longe: number; r?: number};
  exaustor: NaParede & {fase: number};
  ligacao: NaParede & {alto: number};
  // pátio
  carruagem: object;
  barricadaDeTubo: object;
  muro: {comp: number};
  pilhaDeTubos: object;
  bobina: {r: number; w: number};
  respiro: object;
  suspiro: object;
  relogioDePressao: {r: number; rot: number};
  bueiro: {fumega?: true};
  grade: {w: number; d: number; fumega?: true};
  saco: {rot: number; cor: 'la' | 'linho'};
  corda: object;
  balde: object;
  garrafa: {alto: number; cor: 0 | 1 | 2};
  garrafaCaida: {rot: number};
  carvao: {n: number; semente: number};
  corvo: {rot: number};
  // no ar
  /** Cabo entre dois pontos, com n lâmpadas. */
  fio: {pontos: [P3, P3]; folga: number; lampadas?: number};
  /** Isolador: a ponta do cabo e onde o pino está fincado. */
  isolador: {pontos: [P3, P3]};
  corrente: {pontos: [P3, P3]; folga: number; elo: number; chao?: number};
  /** Junta que solta vapor em sopros. */
  vazamento: {dir: P3; cada: number; fase: number; forca: number};
  // campo de tiro
  /** Silhueta de ferro num pé, virada para o sul. */
  alvoDeChapa: object;
  /** Quadro claro de 3 m, riscado a cada 25 cm, virado para o sul. */
  painelDeAgrupamento: object;
  /** Faixa no chão, de comp metros, com a distância numa placa na ponta. */
  marcaDeDistancia: {metros: number; comp: number};
  /** Balcão de tiro. */
  bancada: {comp: number};
}

export type NomePeca = keyof Pecas;
interface Lugar {
  tipo: 'peca';
  x: number;
  y: number;
  z: number;
  giro: Giro;
  lado: Lado;
}
export type PecaDe<N extends NomePeca> = Lugar & {nome: N} & Pecas[N];
export type Peca = {[N in NomePeca]: PecaDe<N>}[NomePeca];

/* ───── O mapa ───── */

export interface Mapa {
  /** Nome dos arquivos de luz, em publico/. */
  id: string;
  nome: string;
  /** Metade do tamanho, em metros inteiros: x vai de −leste a leste, z de −sul a sul. Uma parede invisível fecha a volta. */
  tamanho: {leste: number; sul: number};
  /** Onde se nasce: x, z e, no lugar em que um time começa a partida, qual. Sem direção, nasce-se olhando para o meio do mapa. */
  nascimentos: [x: number, z: number, time?: 0 | 1, yaw?: number][];
  /** Autômatos de cada time: os do jogador e os inimigos. */
  times: [aliados: number, inimigos: number];
  /** De onde sai a onda da badalada. */
  sino: P2;
  /** Meios eixos da volta do zepelim. */
  zepelim: [leste: number, sul: number];
  /** Tamanho das marcas de bala. 1, o normal, só se vê de perto. */
  marcas: number;
  /** Poças: quantas e onde. */
  pocas: {n: number; x: P2; z: P2};
  /** Por onde a câmera passeia no menu: centro e meios eixos da volta, altura, e para onde olha. */
  passeio: {centro: P2; volta: P2; alto: number; olha: P3};
  /** Lugares do menu dev: nome, x, z, direção, altura de onde se procura o piso e inclinação do olhar. */
  visitas: Record<string, [nome: string, x: number, z: number, yaw: number, alto?: number, pitch?: number]>;
  /** Onde a vitrine do menu dev põe os soldados. */
  vitrine: Record<'sol' | 'sombra', {nome: string; x: number; z: number; yaw: number; dist: number}>;
  partes: Partes;
}

/* ───── Escrita ───── */

const caixa = ([x0, y0, z0]: P3, [x1, y1, z1]: P3): Caixa => ({x0, y0, z0, x1, y1, z1});

export const bloco = (mat: Textura, de: P3, ate: P3): Parte => ({tipo: 'bloco', mat, ...caixa(de, ate)});
/** Bloco só de desenho: cornija, moldura, prédio fora do alcance. */
export const oco = (mat: Textura, de: P3, ate: P3): Parte => ({tipo: 'bloco', mat, oco: true, ...caixa(de, ate)});
export const barreira = (mat: Material, de: P3, ate: P3): Parte => ({tipo: 'barreira', mat, ...caixa(de, ate)});
export const poste = (x: number, z: number, r: number, y0: number, y1: number): Parte => ({
  tipo: 'poste',
  x,
  z,
  r,
  y0,
  y1,
});

/** De a b: a beira do primeiro degrau. */
export const escada = (
  [x0, z0]: P2,
  [x1, z1]: P2,
  face: Face,
  n: number,
  {y = 0, sobe = 0.34, passo = 0.6, mat = 'iron' as Textura} = {},
): Parte => ({tipo: 'escada', mat, x0, z0, x1, z1, face, y, n, sobe, passo});

export const corrimao = ([x0, z0]: P2, [x1, z1]: P2, y: number, y2 = y): Parte => ({
  tipo: 'corrimao',
  x0,
  z0,
  x1,
  z1,
  y,
  y2,
});
export const caixote = (x: number, z: number, tam = 1.1, y = 0, mat: 'wood' | 'iron' = 'wood'): Parte => ({
  tipo: 'caixote',
  x,
  y,
  z,
  tam,
  mat,
});
export const barril = (x: number, z: number, y = 0): Parte => ({tipo: 'barril', x, y, z});
export const valvula = (x: number, z: number, face: Face, y = 0, baixa = 0): Parte => ({
  tipo: 'valvula',
  x,
  y,
  z,
  face,
  baixa,
});
export const tanque = (x: number, z: number, r: number, h: number, cor: Metal): Parte => ({
  tipo: 'tanque',
  x,
  y: 0,
  z,
  r,
  h,
  cor,
});
export const cano = (pontos: P3[], r: number, cor: Metal = 'copper'): Parte => ({tipo: 'cano', pontos, r, cor});
export const chamine = (x: number, y: number, z: number, r: number, h: number, fumaca = false): Parte => ({
  tipo: 'chamine',
  x,
  y,
  z,
  r,
  h,
  fumaca,
});
export const lampiao = (x: number, z: number): Parte => ({tipo: 'lampiao', x, y: 0, z});
export const arandela = (x: number, y: number, z: number, face: Face): Parte => ({tipo: 'arandela', x, y, z, face});
export const som = (nome: string, x: number, y: number, z: number, alcance: number, volume: number): Parte => ({
  tipo: 'som',
  som: nome,
  x,
  y,
  z,
  alcance,
  volume,
});
export const galpao = ([x0, z0]: P2, [x1, z1]: P2): Parte => ({tipo: 'galpao', x0, z0, x1, z1});
export const piso = (jeito: 'brita' | 'fuligem', [x0, z0]: P2, [x1, z1]: P2): Parte => ({
  tipo: 'piso',
  jeito,
  x0,
  z0,
  x1,
  z1,
});

interface Jeito {
  giro?: Giro;
  lado?: Lado;
}
/** Peça com nome: qual, onde e, se precisar, virada para que lado. */
export const peca = <N extends NomePeca>(
  nome: N,
  x: number,
  y: number,
  z: number,
  ...[o]: Partial<Pecas[N]> extends Pecas[N] ? [o?: Jeito & Pecas[N]] : [o: Jeito & Pecas[N]]
) => ({tipo: 'peca', nome, x, y, z, giro: 0, lado: 1, ...o}) as unknown as Parte;

/** Cabo entre dois pontos, com uma barriga de folga metros e, se pedir, lâmpadas. */
export const cabo = (a: P3, b: P3, folga: number, lampadas = 0) =>
  peca('fio', 0, 0, 0, {pontos: [a, b], folga, lampadas});
/** Isolador de porcelana: a ponta do cabo e onde o pino está fincado. */
export const pino = (ponta: P3, base: P3) => peca('isolador', 0, 0, 0, {pontos: [ponta, base]});

/** As partes e, do outro lado de x = 0, as mesmas espelhadas. Giros finos (rot, inclina) ficam como estão. */
export const espelho = (...partes: Partes): Parte => ({tipo: 'espelho', partes});

/** Um prédio visto só por fora: corpo, cornija e telhado. vao: [z0, z1, altura] de um túnel que o atravessa. */
export const predio = (
  mat: Textura,
  [x0, z0]: P2,
  [x1, z1]: P2,
  h: number,
  vao?: [z0: number, z1: number, h: number],
): Partes => [
  vao
    ? [
        oco(mat, [x0, 0, z0], [x1, h, vao[0]]),
        oco(mat, [x0, 0, vao[1]], [x1, h, z1]),
        oco(mat, [x0, vao[2], vao[0]], [x1, h, vao[1]]),
      ]
    : oco(mat, [x0, 0, z0], [x1, h, z1]),
  oco(
    'stone',
    [Math.min(x0, x1) - 0.35, h, Math.min(z0, z1) - 0.35],
    [Math.max(x0, x1) + 0.35, h + 0.6, Math.max(z0, z1) + 0.35],
  ),
  oco(
    'roof',
    [Math.min(x0, x1) + 0.4, h + 0.6, Math.min(z0, z1) + 0.4],
    [Math.max(x0, x1) - 0.4, h + 1.5, Math.max(z0, z1) - 0.4],
  ),
];

/** As duas metades de uma peça simétrica: f(1) e depois f(−1). */
export const doisLados = (f: (s: Lado) => Partes): Partes => [f(1), f(-1)];
/** A face que aponta para longe do meio do mapa, e a que aponta para o meio, no lado s. */
export const praFora = (s: Lado): Face => (s > 0 ? 'leste' : 'oeste');
export const praDentro = (s: Lado): Face => (s > 0 ? 'oeste' : 'leste');
/** Vetor de cada face. */
export const NORMAL: Record<Face, P2> = {norte: [0, -1], sul: [0, 1], leste: [1, 0], oeste: [-1, 0]};
