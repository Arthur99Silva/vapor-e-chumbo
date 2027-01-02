// Séries de abates: nome, custo e descrição.
import {P} from './estado.ts';

export type IdSerie = 'coruja' | 'sentinela' | 'morteiro' | 'zepelim' | 'colosso' | 'badalada';

export const SER: Record<IdSerie, {n: number; nome: string; d: string}> = {
  coruja: {n: 3, nome: 'Clockwork Owl', d: 'Mostra inimigos no radar por 25 s'},
  sentinela: {n: 4, nome: 'Clockwork Sentry', d: 'Torre automática por 45 s'},
  morteiro: {n: 5, nome: 'Mortar Barrage', d: 'Você marca três pontos no mapa'},
  zepelim: {n: 7, nome: 'War Zeppelin', d: 'Canhoneia do céu por 35 s'},
  colosso: {n: 9, nome: 'Steam Colossus', d: 'Você pilota a armadura por 40 s'},
  badalada: {n: 12, nome: 'Final Toll', d: 'O sino derruba todo o time inimigo'},
};

/** Abates que a série custa ao jogador. */
export const custo = (k: IdSerie) => SER[k].n - (P.cls.v === 'caldeira' ? 1 : 0);
