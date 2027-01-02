// O que o jogador escolheu nos menus: opções, classes e séries. Guardar e ler do navegador é com ui/opcoes.js.
import {CLS_PADRAO, miraDe, type Classe} from './armas.ts';
import {SER, type IdSerie} from './series.ts';

export const OPT0 = {
  /** Classe escolhida. */
  cls: 0,
  ser: ['coruja', 'morteiro', 'zepelim'] as IdSerie[],
  dif: 1 as 0 | 1 | 2,
  lim: 50,
  sens: 1,
  fov: 78,
  vol: 0.7,
  q: 'auto' as 'auto' | '0' | '1' | '2',
  /** Sensibilidade ao mirar. */
  sensM: 1,
  /** Mirar com um clique, sem segurar. */
  alt: 0,
  cor: 'brasa',
  /** Assistência de mira: '0' ou '1'. */
  ass: '0',
  xp: 0,
};

export const opt = {...OPT0};
export const classes: Classe[] = CLS_PADRAO.map(c => ({...c, m: miraDe(c.p)}));

/** As séries escolhidas, da mais barata à mais cara. */
export const serOrd = () => [...opt.ser].sort((a, b) => SER[a].n - SER[b].n);
