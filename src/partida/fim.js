// O placar chegou ao limite ou o tempo acabou.
import {G} from '../nucleo/estado.js';
import {hud} from '../ui/hud.js';

export function fimJogo() {
  if (G.estado !== 'jogo') return;
  G.estado = 'acaba';
  G.tf = 2.6;
  G.ts = 0.22;
  hud.mira(false);
}
