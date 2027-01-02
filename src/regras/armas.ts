// Números de combate, miras, granadas, equipamentos e classes.
// Forma, pivôs e animação de cada arma ficam na ficha dela, em armas/fichas/.
import type {IdSerie} from './series.ts';

export type IdPrimaria =
  | 'rifle'
  | 'pregos'
  | 'smg'
  | 'vespa'
  | 'bacamarte'
  | 'bomba'
  | 'agulha'
  | 'alavanca'
  | 'gatling'
  | 'lewis'
  | 'arco'
  | 'magneto';
export type IdSecundaria = 'revolver' | 'mola' | 'sinal';
export type IdArma = IdPrimaria | IdSecundaria | 'colosso';
export type IdMira = 'ferro' | 'colimador' | 'galvanica' | 'prisma' | 'luneta';
export type IdGranada = 'frag' | 'vapor' | 'mina';
export type IdVantagem = 'botas' | 'colete' | 'maos' | 'fuligem' | 'caldeira' | 'catador';
export type Chapeu = 'pith' | 'aviator' | 'welder' | 'top' | 'bowler' | 'galva';

/** Arma que não fica na mão de ninguém: o canhão do zepelim e o da sentinela. */
export type IdCanhao = 'zepW' | 'sentW';
/** Tudo o que pode derrubar alguém. */
export type Causa = IdArma | IdCanhao | IdGranada | IdSerie | 'valvula' | 'barril' | 'chave';

/** Como os autômatos usam a arma. */
export interface UsoDaIA {
  /** Chance de atirar abaixado. */
  agacha: number;
  /** Distância em metros até onde avançam. */
  perto: number;
  /** Dispersão em rad. */
  abre: number;
  /** Chance de trocarem pela primeira classe ao nascer. */
  rara: number;
}

/** O que um tiro precisa saber. */
export interface Balistica {
  nome: string;
  /** De perto e de longe. */
  dano: [number, number];
  /** Metros em que o dano começa e termina de cair. */
  alc: [number, number];
  /** Multiplicador do tiro na cabeça. */
  cab: number;
  /** Dano máximo que um autômato causa ao jogador por tiro fora da cabeça. */
  teto?: number;
  /** Morte com queda forte. */
  derruba?: 1;
  /** O raio salta entre inimigos. */
  arco?: 1;
  /** Atravessa os alvos. */
  fura?: 1;
}

export interface Arma extends Balistica {
  tipo: string;
  rpm: number;
  pente: number;
  /** Munição fora do pente. */
  res: number;
  /** Segundos da recarga; nas de cartucho avulso, de cada cartucho. */
  rec: number;
  /** Abertura do tiro em rad, do quadril e mirando. */
  hip: number;
  ads: number;
  /** Segundos para mirar. */
  tAds: number;
  zoom: number;
  /** Recuo em graus: para cima e de lado. */
  kick: [number, number];
  /** Fator na velocidade de quem carrega. */
  vel: number;
  som: string;
  /** Barras do menu: dano, cadência, alcance e mobilidade. */
  eq: [number, number, number, number];
  ia: UsoDaIA;
  auto?: 1;
  /** Arma secundária. */
  sec?: 1;
  /** Projéteis por tiro, na espingarda. */
  bagos?: number;
  /** Segundos até os canos girarem rápido o bastante. */
  giro?: number;
  /** Segundos da volta de manivela que rearma a arma depois de cada tiro. */
  manivela?: number;
  /** Recarrega cartucho a cartucho. */
  um?: 1;
  /** Dispara um projétil no lugar de bala. */
  proj?: 1;
  /** Ferrolho, bomba ou alavanca se movem entre um tiro e outro. */
  ciclo?: 1;
  /** Abre para recarregar: a recarga é sempre a completa, mesmo com munição dentro. */
  abre?: 1;
  /** Luz do disparo. */
  cor?: number;
}

type ArmaCrua = Omit<Arma, 'cab' | 'ia'> & {cab?: number; ia?: Partial<UsoDaIA>};

export interface Mira {
  nome: string;
  d: string;
  /** Fator no tempo de mira. */
  t: number;
  /** Distância do olho até a lente. */
  er?: number;
  /** Ampliações da lente, com imagem própria. */
  pip?: number[];
}

export interface Classe {
  nome: string;
  hat: Chapeu;
  p: IdPrimaria;
  s: IdSecundaria;
  g: IdGranada;
  v: IdVantagem;
  m?: IdMira;
}

const CRUAS: Record<IdArma, ArmaCrua> = {
  rifle: {
    nome: 'Mk. IV Steam Rifle',
    tipo: 'Fuzil automático',
    dano: [31, 22],
    alc: [24, 48],
    rpm: 620,
    pente: 30,
    res: 150,
    rec: 2.1,
    hip: 0.045,
    ads: 0.0011,
    tAds: 0.22,
    zoom: 0.76,
    kick: [0.56, 0.2],
    vel: 0.96,
    auto: 1,
    som: 'rifle',
    eq: [68, 62, 70, 66],
  },
  smg: {
    nome: 'Hummingbird SMG',
    tipo: 'Automática leve',
    dano: [25, 14],
    alc: [11, 26],
    rpm: 900,
    pente: 36,
    res: 180,
    rec: 1.7,
    hip: 0.036,
    ads: 0.004,
    tAds: 0.16,
    zoom: 0.82,
    kick: [0.4, 0.26],
    vel: 1.06,
    auto: 1,
    som: 'smg',
    ia: {perto: 9},
    eq: [48, 92, 34, 94],
  },
  bacamarte: {
    nome: 'Boiler Blunderbuss',
    tipo: 'Espingarda de dois canos',
    dano: [17, 4],
    alc: [6, 19],
    rpm: 105,
    pente: 2,
    res: 42,
    rec: 2.5,
    hip: 0.062,
    ads: 0.046,
    tAds: 0.22,
    zoom: 0.85,
    kick: [3.4, 0.8],
    vel: 1,
    bagos: 9,
    som: 'shot',
    derruba: 1,
    ia: {perto: 5},
    abre: 1,
    eq: [96, 22, 16, 80],
  },
  agulha: {
    nome: 'Needle Rifle',
    tipo: 'Ferrolho, um tiro por abate',
    dano: [150, 130],
    alc: [60, 90],
    rpm: 46,
    pente: 5,
    res: 35,
    rec: 2.9,
    hip: 0.1,
    ads: 0,
    tAds: 0.27,
    zoom: 0.8,
    kick: [2.6, 0.5],
    vel: 0.92,
    som: 'sniper',
    cab: 2,
    teto: 85,
    derruba: 1,
    ia: {agacha: 0.55, rara: 0.5},
    ciclo: 1,
    eq: [99, 12, 100, 48],
  },
  gatling: {
    nome: 'Crank Gatling',
    tipo: 'Metralhadora pesada',
    dano: [29, 23],
    alc: [30, 60],
    rpm: 760,
    pente: 100,
    res: 200,
    rec: 4.3,
    hip: 0.055,
    ads: 0.005,
    tAds: 0.38,
    zoom: 0.8,
    kick: [0.34, 0.24],
    vel: 0.82,
    auto: 1,
    giro: 0.38,
    som: 'gat',
    ia: {agacha: 0.55, abre: 0.03},
    eq: [64, 82, 78, 26],
  },
  arco: {
    nome: 'Arc Carbine',
    tipo: 'Raio que salta entre inimigos',
    dano: [52, 38],
    alc: [20, 40],
    rpm: 190,
    pente: 12,
    res: 60,
    rec: 2.3,
    hip: 0.03,
    ads: 0.0005,
    tAds: 0.24,
    zoom: 0.76,
    kick: [1.2, 0.35],
    vel: 0.98,
    som: 'arc',
    arco: 1,
    cor: 0x80e8ff,
    eq: [82, 34, 58, 70],
  },
  revolver: {
    nome: 'Duchess Revolver',
    tipo: 'Revólver pesado',
    dano: [56, 32],
    alc: [14, 34],
    rpm: 190,
    pente: 6,
    res: 36,
    rec: 2,
    hip: 0.03,
    ads: 0.0008,
    tAds: 0.16,
    zoom: 0.84,
    kick: [2.2, 0.45],
    vel: 1.08,
    som: 'revolver',
    sec: 1,
    abre: 1,
    eq: [84, 30, 46, 96],
  },
  mola: {
    nome: 'Vapor Pistol',
    tipo: 'Pistola rápida, a gás comprimido',
    dano: [27, 17],
    alc: [12, 28],
    rpm: 430,
    pente: 16,
    res: 80,
    rec: 1.3,
    hip: 0.026,
    ads: 0.0015,
    tAds: 0.13,
    zoom: 0.86,
    kick: [0.85, 0.25],
    vel: 1.1,
    som: 'pistol',
    sec: 1,
    eq: [44, 66, 34, 100],
  },
  magneto: {
    nome: 'Magneto Rifle',
    tipo: 'Precisão, uma volta de manivela por tiro',
    dano: [130, 115],
    alc: [60, 95],
    rpm: 52,
    pente: 8,
    res: 40,
    rec: 2.6,
    hip: 0.055,
    ads: 0,
    tAds: 0.25,
    zoom: 0.78,
    kick: [2.4, 0.45],
    vel: 0.94,
    som: 'magneto',
    manivela: 0.74,
    fura: 1,
    cor: 0xff3a24,
    cab: 2,
    teto: 85,
    derruba: 1,
    ia: {agacha: 0.55},
    eq: [97, 14, 97, 54],
  },
  // Variantes.
  pregos: {
    nome: 'Auto Nailer',
    tipo: 'Fuzil de assalto a pregos',
    dano: [37, 30],
    alc: [30, 56],
    rpm: 470,
    pente: 24,
    res: 120,
    rec: 2.3,
    hip: 0.04,
    ads: 0.0008,
    tAds: 0.24,
    zoom: 0.76,
    kick: [0.5, 0.15],
    vel: 0.95,
    auto: 1,
    som: 'prego',
    eq: [76, 48, 80, 60],
  },
  vespa: {
    nome: 'Wasp SMG',
    tipo: 'Tambor lateral, coice suave',
    dano: [33, 20],
    alc: [15, 34],
    rpm: 540,
    pente: 32,
    res: 160,
    rec: 2,
    hip: 0.032,
    ads: 0.003,
    tAds: 0.19,
    zoom: 0.8,
    kick: [0.34, 0.14],
    vel: 1.02,
    auto: 1,
    som: 'vespa',
    ia: {perto: 9},
    eq: [60, 56, 48, 82],
  },
  bomba: {
    nome: 'Stoker Shotgun',
    tipo: 'Ação por bomba, sete cartuchos',
    dano: [22, 6],
    alc: [9, 25],
    rpm: 70,
    pente: 7,
    res: 42,
    rec: 0.52,
    um: 1,
    hip: 0.047,
    ads: 0.03,
    tAds: 0.23,
    zoom: 0.84,
    kick: [2.9, 0.6],
    vel: 0.98,
    bagos: 8,
    som: 'bombeio',
    derruba: 1,
    ia: {perto: 5},
    ciclo: 1,
    eq: [90, 16, 28, 74],
  },
  alavanca: {
    nome: 'Swallow Repeater',
    tipo: 'Ação por alavanca, tiro rápido',
    dano: [84, 68],
    alc: [45, 85],
    rpm: 108,
    pente: 10,
    res: 50,
    rec: 0.46,
    um: 1,
    hip: 0.06,
    ads: 0,
    tAds: 0.23,
    zoom: 0.78,
    kick: [1.7, 0.4],
    vel: 0.98,
    som: 'alav',
    cab: 2,
    ia: {agacha: 0.55},
    ciclo: 1,
    eq: [84, 32, 90, 68],
  },
  lewis: {
    nome: 'Skillet Machine Gun',
    tipo: 'Pesada portátil, prato de 47',
    dano: [33, 26],
    alc: [32, 62],
    rpm: 540,
    pente: 47,
    res: 188,
    rec: 3.3,
    hip: 0.05,
    ads: 0.0035,
    tAds: 0.33,
    zoom: 0.8,
    kick: [0.46, 0.2],
    vel: 0.88,
    auto: 1,
    som: 'lewis',
    ia: {agacha: 0.55, abre: 0.022},
    eq: [70, 56, 84, 42],
  },
  sinal: {
    nome: 'Flare Pistol',
    tipo: 'Um tiro, põe fogo no alvo',
    dano: [45, 45],
    alc: [90, 100],
    rpm: 60,
    pente: 1,
    res: 10,
    rec: 1.5,
    hip: 0.012,
    ads: 0,
    tAds: 0.16,
    zoom: 0.86,
    kick: [3, 0.6],
    vel: 1.06,
    proj: 1,
    som: 'sinal',
    sec: 1,
    abre: 1,
    eq: [92, 8, 40, 94],
  },
  colosso: {
    nome: 'Colossus Cannons',
    tipo: 'Gatling dupla',
    dano: [38, 30],
    alc: [40, 70],
    rpm: 900,
    pente: 999,
    res: 0,
    rec: 0,
    hip: 0.022,
    ads: 0.012,
    tAds: 0.2,
    zoom: 0.85,
    kick: [0.16, 0.16],
    vel: 0.74,
    auto: 1,
    giro: 0.25,
    som: 'gat',
    eq: [0, 0, 0, 0],
  },
};

const IA: UsoDaIA = {agacha: 0.2, perto: 0, abre: 0.014, rara: 0};

/** As armas que alguém segura. */
export const W = Object.fromEntries(
  Object.entries(CRUAS).map(([id, w]) => [id, {...w, cab: w.cab ?? (w.bagos ? 1.3 : 1.65), ia: {...IA, ...w.ia}}]),
) as Record<IdArma, Arma>;

/** As que não ficam na mão. */
export const CANHOES: Record<IdCanhao, Balistica> = {
  zepW: {nome: 'Zeppelin', dano: [27, 27], alc: [90, 100], cab: 1.65},
  sentW: {nome: 'Sentry', dano: [23, 16], alc: [16, 34], cab: 1.65},
};

const BALISTICA: Partial<Record<string, Balistica>> = {...W, ...CANHOES};
/** Números do tiro por trás de uma causa, se ela for uma arma. */
export const balistica = (c: Causa | undefined): Balistica | undefined => (c ? BALISTICA[c] : undefined);

export const PRIM: IdPrimaria[] = [
    'rifle',
    'pregos',
    'smg',
    'vespa',
    'bacamarte',
    'bomba',
    'agulha',
    'alavanca',
    'gatling',
    'lewis',
    'arco',
    'magneto',
  ],
  SEC: IdSecundaria[] = ['revolver', 'mola', 'sinal'];

/** Arma irmã, que os autômatos às vezes trazem no lugar. */
export const VARIA: Partial<Record<IdPrimaria, IdPrimaria>> = {
  rifle: 'pregos',
  smg: 'vespa',
  bacamarte: 'bomba',
  agulha: 'alavanca',
  gatling: 'lewis',
  arco: 'magneto',
};

// Miras acopláveis.
export const MIRA: Record<IdMira, Mira> = {
  ferro: {nome: 'Iron Sights', d: 'Alça com anel e massa luminosa. A mais rápida de erguer', t: 0.9},
  colimador: {nome: 'Brass Reflex', d: 'Ponto e anel luminosos, visão limpa em volta', t: 1, er: 0.165},
  galvanica: {nome: 'Galvanic Sight', d: 'Janela larga, retícula em V com marcas laterais', t: 1.03, er: 0.16},
  prisma: {
    nome: "Watchmaker's Prism",
    d: 'Amplia 2,5 vezes, com escala gravada no vidro',
    t: 1.16,
    er: 0.088,
    pip: [2.5],
  },
  luneta: {
    nome: 'Observatory Scope',
    d: 'Amplia 4 ou 8 vezes na roda do mouse, com telêmetro',
    t: 1.25,
    er: 0.076,
    pip: [4, 8],
  },
};

/** Miras que cabem em cada arma; a primeira é a de fábrica. */
export const MIRAS_DE: Partial<Record<IdArma, IdMira[]>> = {
  rifle: ['colimador', 'galvanica', 'prisma', 'ferro'],
  smg: ['galvanica', 'colimador', 'ferro'],
  bacamarte: ['ferro', 'colimador'],
  agulha: ['luneta', 'prisma', 'ferro'],
  gatling: ['galvanica', 'prisma', 'ferro'],
  arco: ['prisma', 'galvanica', 'colimador', 'ferro'],
  pregos: ['galvanica', 'colimador', 'prisma', 'ferro'],
  vespa: ['ferro', 'colimador', 'galvanica'],
  bomba: ['ferro', 'colimador', 'galvanica'],
  alavanca: ['ferro', 'prisma', 'luneta', 'colimador'],
  magneto: ['prisma', 'luneta', 'colimador', 'ferro'],
  lewis: ['ferro', 'galvanica', 'prisma'],
  revolver: ['ferro'],
  mola: ['ferro'],
  sinal: ['ferro'],
};

export const miraDe = (id: IdArma, m?: IdMira): IdMira => {
  const L = MIRAS_DE[id];
  return !L ? 'ferro' : m && L.includes(m) ? m : L[0];
};

export const GRAN: Record<IdGranada, {nome: string; d: string}> = {
  frag: {nome: 'Gear Grenade', d: 'Quica e explode em 2,5 s, com estilhaços em volta'},
  vapor: {nome: 'Steam Flask', d: 'Escalda a área por 5 s e tapa a visão dos inimigos'},
  mina: {nome: 'Clockwork Mine', d: 'Fica armada no chão e detona quando um inimigo passa'},
};

export const VANT: Record<IdVantagem, {nome: string; d: string}> = {
  botas: {nome: 'Spring Boots', d: 'Corre 9% mais rápido e pula mais alto'},
  colete: {nome: 'Brass Breastplate', d: '25 pontos extras de vida'},
  maos: {nome: "Watchmaker's Hands", d: 'Recarrega e mira 35% mais rápido'},
  fuligem: {nome: 'Soot Cloak', d: 'Some do radar, da coruja e das sentinelas inimigas'},
  caldeira: {nome: 'Extra Boiler', d: 'Cada série de abates custa um abate a menos'},
  catador: {nome: 'Scavenger', d: 'Inimigos abatidos por você soltam munição e uma granada'},
};

export const CLS_PADRAO: Classe[] = [
  {nome: 'Rifleman', hat: 'pith', p: 'rifle', s: 'revolver', g: 'frag', v: 'colete'},
  {nome: 'Scout', hat: 'aviator', p: 'smg', s: 'mola', g: 'vapor', v: 'botas'},
  {nome: 'Boilermaker', hat: 'welder', p: 'bacamarte', s: 'revolver', g: 'mina', v: 'fuligem'},
  {nome: 'Watchmaker', hat: 'top', p: 'agulha', s: 'mola', g: 'mina', v: 'maos'},
  {nome: 'Gunner', hat: 'bowler', p: 'gatling', s: 'revolver', g: 'frag', v: 'caldeira'},
  {nome: 'Galvanist', hat: 'galva', p: 'arco', s: 'mola', g: 'vapor', v: 'catador'},
];
