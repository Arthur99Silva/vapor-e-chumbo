// O que o menu dev muda nas regras. Sem ele, tudo fica no valor normal; dev/estado.js liga estes campos ao menu.

export const ajustes = {
  /** mansos não atiram; parados só ficam de pé. */
  bots: 'normal' as 'normal' | 'mansos' | 'parados' | 'fora',
  /** Autômatos fora de campo. */
  fora: false,
  /** Os autômatos não enxergam o jogador. */
  fantasma: false,
  /** Nada fere o jogador. */
  intocavel: false,
  /** Nem o placar nem o relógio encerram a partida. */
  semFim: false,
};
