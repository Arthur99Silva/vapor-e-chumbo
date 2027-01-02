// O jogador morre.
import {$} from '../nucleo/util.js';
import {P} from '../nucleo/estado.js';
import {poeTremor} from '../efeitos/tiros.js';
import {vm} from './vm.js';
import {arrG, vmFlash, vmL, wrG} from './vista.js';
import {sairColosso} from './colosso.js';
import {hud} from '../ui/hud.js';

export function morri(src, wid) {
  P.lastK = src && src !== P ? src : null;
  if (P.mech) sairColosso();
  $('cabine').hidden = true;
  hud.mira(false);
  hud.tele(false);
  hud.morte(src, wid);
  wrG.visible = arrG.visible = false;
  vm.root.visible = false;
  P.ads = 0;
  vmFlash.visible = false;
  vmL.intensity = 0;
  poeTremor(0);
}
