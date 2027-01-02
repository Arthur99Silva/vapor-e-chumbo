// O modo de jogo: cada abate vale um ponto para o time, e quem chega ao limite vence.
import {ajustes} from './ajustes.ts';
import {G} from './estado.ts';
import {quando} from './eventos.ts';
import {fimJogo} from './fim.ts';

quando('abate', ({v, src}) => {
  G.pts[src ? src.team : 1 - v.team]++;
  if (Math.max(...G.pts) >= G.lim && !ajustes.semFim) fimJogo();
});
