// O mapa em que o jogador marca os alvos da barragem. Enquanto está aberto, mouse e teclas movem a mira do mapa, e não o jogador.
import {P} from './estado.ts';
import {emite} from './eventos.ts';

export const abreMapa = () => {
  P.mapa = true;
  emite('mapa', {on: true});
};

export const fechaMapa = () => {
  if (!P.mapa) return;
  P.mapa = false;
  emite('mapa', {on: false});
};
