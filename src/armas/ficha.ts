// A ficha de cada arma: o que ela precisa dizer de si, conferido pelo TypeScript, e o registro de todas.
import type {IdArma} from '../regras/armas.ts';
import {AL_ARMA, type Estilo} from '../render/paleta.ts';
import {PUNHO_RX, type Forja} from './forja.ts';
import type {POSE, RECARGA} from './trilhas.js';

/* Cada arma é uma ficha registrada com ficha(id, {...}), uma por arquivo em fichas/. Nada no resto do jogo pergunta o nome da arma: pergunta o que está na ficha.
   Os dados de combate (dano, cadência, pente...) ficam em W, em regras/armas.ts. */

type V3 = [x: number, y: number, z: number];
/** Forma da mão: as de trilhas.js. */
export type Pose = keyof typeof POSE;
/* ── Trilhas ── quadros em tempo 0..1 */
/** [tempo, valores...] */
export type Quadro = number[];
/** [tempo, âncora, x, y, z, pose, dedos fechados]. Âncora: 0 repouso, 1 pente, 2 ferrolho, 3 canos. */
export type QuadroDaMao = [
  t: number,
  ancora: 0 | 1 | 2 | 3,
  x: number,
  y: number,
  z: number,
  pose: Pose,
  dedos: number,
];
/** [tempo, som ou 'ejeta' ou 'gira', 1 se cospe a cápsula]. */
export type Marca = [t: number, som: string, cospe?: 1];

/** Movimentos da arma (g), das mãos (r, l), do ferrolho (b), dos canos (k) e do tambor (c), com os sons (ev). */
export interface Trilha {
  g?: Quadro[];
  r?: QuadroDaMao[];
  l?: QuadroDaMao[];
  b?: Quadro[];
  k?: Quadro[];
  c?: Quadro[];
  m?: Quadro[];
  ev?: Marca[];
}
export interface Inspecao extends Trilha {
  /** Só vira a arma dos dois lados; som: o que toca no meio. */
  tipo?: 'mostra';
  som?: string;
  /** Quanto ela vira. */
  gira?: number;
  /** Quantos dentes cada evento 'gira' anda. */
  volta?: number;
}

/* ── Pivôs ── em coordenadas da arma: punho na origem, cano para −z. Na cena cada um vira um nó com o nome pivot_<nome>. */
interface Pivo {
  em?: V3;
}
/** Uma lista [x, y, z] vale como {em: [x, y, z]}. */
type Ou<T> = V3 | (Pivo & T);

interface Pivos {
  /** Boca do cano: clarão, fumaça, bala. alma: raio do fundo escuro da boca. */
  muzzle: Ou<{alma?: number}>;
  /** Ponto da linha de visada sobre a alça: mirando, a câmera para nele. recuo: distância do olho até ele. */
  iron_sight: {em: V3; recuo: number};
  /** Pente, tambor ou cartucho. pega: onde a mão o segura; cai: para onde o gasto é levado; sai: por onde escapa do encaixe; avulso: só aparece na mão; prato: o pino em que gira; eixo: por onde escorrega para fora do cabo. */
  mag: Pivo & {pega: V3; cai?: V3; sai?: V3; avulso?: 1; prato?: V3; eixo?: V3};
  /** Ferrolho, cão, alavanca ou manivela. pega: onde a mão o segura; curso: quanto anda em z; mao: 'D' se quem puxa é a direita. */
  bolt: Ou<{pega?: V3; curso?: number; mao?: 'D'}>;
  trigger: Ou<object>;
  /** Por onde sai a cápsula ou o escape de vapor. sai: velocidade; par: meia distância entre duas câmaras. */
  eject: Ou<{sai?: V3; par?: number}>;
  /** Punho. rake: inclinação do cabo. */
  hand_R?: Ou<{rake?: number}>;
  /** Apoio da mão esquerda. ancora: 2 presa ao ferrolho, 3 presa aos canos. */
  hand_L: Ou<{pose?: Pose; ancora?: 0 | 2 | 3}>;

  // conforme a arma
  /** Peça rotativa: engrenagem, tambor, feixe de canos, bobina. livre: gira sozinha; bobinas: [z, raio, comprimento] de cada uma. */
  coil?: Ou<{livre?: 1; eixo?: 'x' | 'z'; bobinas?: V3[]}>;
  /** Manômetro com ponteiro. */
  gauge?: Pivo & {r: number; rx?: number; ry?: number};
  /** Trilho das miras acopláveis. */
  rail?: Ou<object>;
  /** Dobradiça dos canos basculantes. abre: ângulo. */
  hinge?: Pivo & {abre: number};
  /** Culatra que corre (curso) ou braço do tambor. */
  breech?: Ou<{curso?: number}>;
  /** Cão, quando é peça separada do ferrolho. */
  hammer?: Ou<object>;
}

/** Como o ferrolho se move: MECANISMO, em jogador/camadas.js. */
type Mecanismo = 'corre' | 'telha' | 'ferrolho' | 'manivela' | 'tambor' | 'caes' | 'gerador' | 'alavanca';
/** Desenho do retículo: RETICULO, em ui/hud.js. */
type Reticulo =
  | 'quadro'
  | 'pregos'
  | 'cruz'
  | 'sinal'
  | 'parenteses'
  | 'arcos'
  | 'cantos'
  | 'tres'
  | 'canos'
  | 'raio'
  | 'polos'
  | 'laterais'
  | 'tracos'
  | 'maquina';
/** As peças que a função de forma pode pedir. */
export type NomePeca = keyof typeof PECAS;
type Pecas = Record<NomePeca, InstanceType<typeof Forja>>;
/** Os pivôs com em sempre preenchido, como a função de forma os recebe. */
export type PivosProntos = {[K in keyof Required<Pivos>]: Exclude<NonNullable<Pivos[K]>, V3> & {em: V3}} & {
  root: {em: V3};
};

interface Comum {
  /** Desenha as peças com a Forja. Só nasce a peça que a função pede; canos usa as coordenadas da arma. */
  forma(pecas: Pecas, V: PivosProntos): void;
  /** Coice visual: z para trás, x cano para cima, r rolagem, h subida, k rigidez (menor é mais pesado), cam rolagem da câmera, fov abertura em graus. */
  recuo: {z: number; x: number; r: number; h: number; k: number; cam: number; fov: number};
  /** Afinação dos sons de peça. */
  timbre?: number;
}

export interface Ficha extends Comum {
  pivos: Pivos;
  maquina?: never;
  /** Acabamento que só o modelo de perto leva. */
  detalhe?(pecas: Pecas, V: PivosProntos): void;
  gatilho: {h: number; s?: Estilo};
  acabamento?: keyof typeof ACABAMENTO;
  /** Liga volutas, ramagens e plaquetas. */
  gravura?: 1;
  /** Nome na plaqueta assada. */
  gravado: string;
  /** Força do brilho na máscara assada. */
  brilho?: number;
  /** O modelo detalhado vem de malha importada (blender/importa.py), e não das operações de forma. */
  base?: 1;
  /** Somado à pose de quadril. */
  quadril?: V3;
  mec?: Mecanismo;
  /** Ângulo do cão armado, nas de cães expostos. */
  armado?: number;
  /** Trilha pronta e o que muda nela: RECARGA, em trilhas.js. */
  recarga?: [keyof typeof RECARGA, Record<string, unknown>?];
  /** Trilha entre um tiro e outro. Quem tem uma precisa de ciclo: 1 em W. */
  ciclo?: Trilha;
  inspecao?: Inspecao;
  saque?: Trilha;
  /** salto: quanto a arma passa do ponto ao subir para a mira. */
  mira: {salto: number};
  /** giro: atraso ao virar, maior é mais pesada. */
  balanco: {giro: number; passo: number; queda: number};
  /** s: material do estojo; tiro: 1 sai a cada disparo, 0 nunca; todas: esvazia a câmara na recarga. */
  capsula?: {r?: number; l?: number; s?: Estilo; tiro?: 0 | 1; todas?: 1};
  /** Tamanho do clarão. */
  clarao?: number;
  /** Solta gás no disparo. */
  vapor?: 1;
  /** Treme mais a câmera. */
  tranco?: 1;
  /** Evento da recarga em que sai vapor por pivot_eject, nas que não cospem cápsula. */
  escapa?: string;
  /** Calor por tiro. */
  esquenta?: number;
  /** [espessura, velocidade] do rastro. */
  traco?: [number, number];
  /** Finca o projétil na parede. */
  crava?: 1;
  /** Na mão dos soldados: onde segura e o clipe de recarga. */
  boneco?: {segura?: V3; recarga?: string};
  /** [escala, recuo] no menu. */
  vitrine?: [number, number];
  reticulo: Reticulo;
}

/** Arma que não se segura: fica fora do contrato de pivôs. */
export interface FichaDeMaquina extends Comum {
  maquina: 1;
  pivos: Pick<Pivos, 'muzzle' | 'iron_sight' | 'coil'>;
}

export const PIVOS = ['root', 'muzzle', 'iron_sight', 'mag', 'bolt', 'trigger', 'eject', 'hand_R', 'hand_L'] as const;
const PIVOS_EXTRA = ['coil', 'gauge', 'rail', 'hinge', 'breech', 'hammer'] as const;

/** Peça da ficha: [nome na malha assada, pivô que a move]. */
export const PECAS = {
  corpo: ['body', 'root'],
  mira: ['iron', 'root'],
  ferrolho: ['bolt', 'bolt'],
  roda: ['spin', 'coil'],
  gatilho: ['gat', 'trigger'],
  canos: ['cano', 'hinge'],
  culatra: ['culatra', 'breech'],
  cao: ['cao', 'hammer'],
  pente: ['mag', 'mag'],
  bala: ['bala', 'mag'],
} as const;

/** Aço azulado e nogueira na maioria; latão no corpo das que pedem. */
export const ACABAMENTO = {
  aco: AL_ARMA,
  latao: {...AL_ARMA, brass: 'latao', brassD: 'gun'},
  oliva: {...AL_ARMA, verdi: 'oliva'},
};

/** O que vale quando a ficha não diz. */
export const PADRAO = {
  quadril: [0, 0, 0] as V3,
  mec: 'corre' as Mecanismo,
  recarga: ['pente'] as NonNullable<Ficha['recarga']>,
  recuo: {z: 1, x: 1, r: 1, h: 0.12, k: 1, cam: 0.12, fov: 0.16},
  mira: {salto: 0.03},
  balanco: {giro: 1, passo: 1, queda: 1},
  clarao: 0.3,
  esquenta: 0,
  timbre: 1,
  traco: [0.022, 190] as [number, number],
  vitrine: [1.1, 0.16] as [number, number],
  reticulo: 'maquina' as Reticulo,
};

const PIVO_PADRAO: Partial<Record<keyof PivosProntos, object>> = {
  root: {},
  hand_R: {em: [0, -0.043, 0.0205], rake: PUNHO_RX},
  hand_L: {pose: 'U', ancora: 0},
};

const completa = (id: IdArma, f: Ficha | FichaDeMaquina, V: PivosProntos) => ({
  ...PADRAO,
  ...(f as Ficha),
  id,
  maquina: f.maquina,
  acabamento: ACABAMENTO[(f as Ficha).acabamento || 'aco'],
  pivos: V,
  boneco: {segura: [0.075, -0.1, -0.35] as V3, recarga: 'rec_pente', ...(f as Ficha).boneco},
  capsula: {r: 0.0048, l: 0.036, ...(f as Ficha).capsula},
});
/** A ficha pronta, com todos os campos preenchidos. */
export type FichaPronta = ReturnType<typeof completa>;

/** As fichas registradas, pelo nome da arma. */
export const ARSENAL = {} as Record<IdArma, FichaPronta>;

/** Registra uma arma. */
export function ficha(id: IdArma, f: Ficha | FichaDeMaquina) {
  const V: Record<string, object> = {},
    dados: Record<string, unknown> = {...f.pivos};
  for (const k of [...PIVOS, ...PIVOS_EXTRA]) {
    const v = dados[k];
    if (v || PIVO_PADRAO[k])
      V[k] = {em: [0, 0, 0], ...PIVO_PADRAO[k], ...(Array.isArray(v) ? {em: v} : (v as object | undefined))};
  }
  const pronto = V as PivosProntos;
  if (!f.maquina) {
    const ruim = faltaPivo(pronto);
    if (ruim.length) console.error(`Arma ${id}: falta ${ruim.join(', ')}`);
  }
  return (ARSENAL[id] = completa(id, f, pronto));
}

/** Pivôs obrigatórios que faltam ou têm número inválido. A ficha de uma arma registrada devolve lista vazia. */
export const faltaPivo = (V: PivosProntos) =>
  PIVOS.filter(k => !V[k] || V[k].em?.length !== 3 || !V[k].em.every(Number.isFinite));
