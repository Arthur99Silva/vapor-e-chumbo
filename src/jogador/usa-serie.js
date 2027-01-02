// Uso das séries do jogador.
import {V3} from '../nucleo/util.js';
import {G, P} from '../nucleo/estado.js';
import {ray} from '../mundo/colisao.js';
import {dirOf} from '../atores/actor.js';
import {custo, SER} from '../series/dados.js';
import {Sentinela} from '../series/sentinela.js';
import {Zepelim} from '../series/zepelim.js';
import {Coruja} from '../series/coruja.js';
import {badalada} from '../series/sino.js';
import {entrarColosso} from './colosso.js';
import {hud} from '../ui/hud.js';
import {serOrd} from '../ui/opcoes.js';

export function usaSerie(i) {
  const k = serOrd()[i];
  if (!k || !P.alive || !(P.pr[k] > 0) || P.mech || G.estado !== 'jogo') {
    if (k && P.alive && !P.mech) hud.nota(`${Math.max(1, custo(k) - P.streak)} more kills for ${SER[k].nome}`);
    return;
  }
  if (k === 'sentinela') {
    const f = dirOf(P.yaw, 0),
      e = P.pos.clone().setY(P.pos.y + 0.8),
      t = Math.min(1.5, ray(e.x, e.y, e.z, f.x, 0, f.z, 1.9) - 0.4);
    if (t < 0.4) return hud.nota('No room here');
    const x = P.pos.x + f.x * t,
      z = P.pos.z + f.z * t,
      y = P.pos.y + 1 - ray(x, P.pos.y + 1, z, 0, -1, 0, 9);
    new Sentinela(0, P, V3(x, y, z), P.yaw);
  } else if (k === 'coruja') {
    new Coruja(0);
    hud.avisa('Owl airborne', 'Enemies shown on radar');
  } else if (k === 'zepelim') {
    if (G.ent.some(e => e.zep && e.alive && e.team === 0)) return hud.nota('A friendly zeppelin is already up');
    new Zepelim(0, P);
    hud.avisa('Zeppelin in position', 'Guns trained on the yard');
  } else if (k === 'colosso') entrarColosso();
  else if (k === 'badalada') {
    if (G.sino) return;
    badalada(P);
  } else if (k === 'morteiro') return hud.mira(true);
  P.pr[k]--;
}
