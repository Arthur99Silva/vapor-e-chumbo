// O estado da partida: relógio e placar (G), atores (A), quem joga (P) e os comandos.
import type {Actor} from './ator.ts';
import type {Jogador} from './jogador-estado.ts';
import type {Barragem} from './barragem.ts';
import type {Badalada} from './sino.ts';
import type {Serie} from './serie.ts';
import type {Nuvem, Projetil} from './granadas.ts';

export type Estado = 'menu' | 'jogo' | 'pausa' | 'acaba' | 'fim';

export const G = {
  estado: 'menu' as Estado,
  /** Segundos de partida. */
  t: 0,
  /** Segundos que faltam. */
  resta: 600,
  pts: [0, 0] as [number, number],
  /** Abates que encerram a partida. */
  lim: 50,
  dif: 1 as 0 | 1 | 2,
  /** Com a mesma semente e os mesmos comandos, a partida se repete. */
  semente: 1,
  /** Até quando a coruja mostra os inimigos, por time. */
  uav: [0, 0] as [number, number],
  /** Coruja, zepelim e sentinela em campo. */
  ent: [] as Serie[],
  proj: [] as Projetil[],
  /** Vapor e fogo no chão. */
  nuvem: [] as Nuvem[],
  shells: [] as Barragem['shells'],
  sinais: [] as Barragem['sinais'],
  sino: null as Badalada | null,
  /** Velocidade do tempo: cai no fim da partida. */
  ts: 1,
  /** Quanto falta para sair da câmera lenta do fim. */
  tf: 0,
  /** Já houve o primeiro abate do jogador. */
  first: false,
  lastSp: [0, 0] as [number, number],
  sentinelas: 0,
  /** O menu dev foi usado: a partida não vale experiência. */
  dev: false,
};

/** Atores em campo. */
export const A: Actor[] = [];

/** Quem joga. Existe a partir da primeira partida. */
export let P = null as unknown as Jogador;

export const poeJogador = (a: Jogador) => {
  P = a;
};

/** Teclas apertadas; as que começam com _ são apertos que as regras consomem: agachar, pular, recarregar, inspecionar, golpear e arremessar. */
export const keys: Record<string, number> = {},
  mouse = {l: 0, r: 0, dx: 0, dy: 0};
