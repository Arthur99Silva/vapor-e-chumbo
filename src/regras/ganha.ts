// Experiência e pontos do jogador.
import {P} from './estado.ts';
import {emite, type MotivoPontos} from './eventos.ts';

export function ganha(n: number, motivo: MotivoPontos, nome = '') {
  if (motivo !== 'abate') P.sc += n; // os 100 do abate já entram em kill, para qualquer um
  P.xp += n;
  emite('pontos', {n, motivo, nome});
}
