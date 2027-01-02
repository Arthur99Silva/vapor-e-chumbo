// Entrar e sair do colosso.
import {G, P} from './estado.ts';
import {emite} from './eventos.ts';

export const COLOSSO = {hp: 1000, t: 40};

export function entrarColosso() {
  P.mech = {...COLOSSO};
  P.cr = false;
  P.rl = 0;
  P.ads = 0;
  P.giro = 0;
  P.tro = -1;
  P.ins = P.cic = 0;
  emite('colosso', {entra: true, destruido: false});
}

export function sairColosso(destruido = false) {
  if (!P.mech) return;
  P.mech = null;
  P.hp = P.max;
  P.prot = G.t + 1.6;
  P.wid = P.arm[P.cur].id;
  P.sw = 0.42;
  emite('colosso', {entra: false, destruido});
}
