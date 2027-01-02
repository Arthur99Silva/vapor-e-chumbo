// Entrar e sair do colosso.
import {$} from '../nucleo/util.js';
import {G, P} from '../nucleo/estado.js';
import {snd} from '../audio/toca.js';
import {steam} from '../efeitos/particulas.js';
import {boomFx} from '../efeitos/tiros.js';
import {vm} from './vm.js';
import {verP, view} from './vista.js';
import {hud} from '../ui/hud.js';

export function entrarColosso() {
  P.mech = {hp: 1000, t: 40};
  P.cr = false;
  P.rl = 0;
  P.ads = 0;
  P.giro = 0;
  P.tro = -1;
  vm.ins = vm.cic = 0;
  vm.s.q.v = -2.6;
  view('colosso');
  $('cabine').hidden = false;
  hud.anima('cabine');
  steam(P.pos.x, P.pos.y + 0.4, P.pos.z, 24, 1.6);
  snd('chiado', null, 1);
  snd('pancada', null, 1);
}

export function sairColosso(q) {
  if (!P.mech) return;
  P.mech = null;
  P.hp = P.max;
  P.prot = G.t + 1.6;
  P.wid = P.arm[P.cur].id;
  verP();
  P.sw = 0.42;
  $('cabine').hidden = true;
  if (q) {
    boomFx(P.pos.clone().setY(P.pos.y + 1), 3);
    hud.avisa('Colossus destroyed', 'You crawled out in one piece');
  } else hud.avisa('Pressure spent', 'The colossus has stopped');
}
