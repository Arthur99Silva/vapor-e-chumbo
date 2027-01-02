// O placar chegou ao limite ou o tempo acabou: a partida fica lenta por um instante e termina.
import {G} from './estado.ts';
import {emite} from './eventos.ts';
import {fechaMapa} from './mapa-de-alvos.ts';

export function fimJogo() {
  if (G.estado !== 'jogo') return;
  G.estado = 'acaba';
  G.tf = 2.6;
  G.ts = 0.22;
  fechaMapa();
  emite('acabou', {});
}
