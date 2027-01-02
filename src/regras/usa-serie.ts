// O jogador usa uma série que já ganhou.
import {V3} from '../nucleo/util.ts';
import {dirOf} from './ator.ts';
import {ray} from './colisao.ts';
import {entrarColosso} from './colosso.ts';
import {Coruja} from './coruja.ts';
import {serOrd} from './escolhas.ts';
import {G, P} from './estado.ts';
import {emite, type Recusa} from './eventos.ts';
import {abreMapa} from './mapa-de-alvos.ts';
import {Sentinela} from './sentinela.ts';
import {custo} from './series.ts';
import {badalada} from './sino.ts';
import {Zepelim} from './zepelim.ts';

/** i: posição da série na tela, da mais barata à mais cara. */
export function usaSerie(i: number) {
  const k = serOrd()[i],
    nega = (motivo: Recusa) => emite('serieNegada', {k, motivo, faltam: Math.max(1, custo(k) - P.streak)});
  if (!k || !P.alive || P.mech) return;
  if (!(P.pr[k]! > 0) || G.estado !== 'jogo') return nega('faltam');
  if (k === 'morteiro') return abreMapa(); // só é gasta quando os três alvos estão marcados
  if (k === 'sentinela') {
    const f = dirOf(P.yaw, 0),
      e = P.pos.clone().setY(P.pos.y + 0.8),
      t = Math.min(1.5, ray(e.x, e.y, e.z, f.x, 0, f.z, 1.9) - 0.4);
    if (t < 0.4) return nega('semLugar');
    const x = P.pos.x + f.x * t,
      z = P.pos.z + f.z * t;
    new Sentinela(0, P, V3(x, P.pos.y + 1 - ray(x, P.pos.y + 1, z, 0, -1, 0, 9), z), P.yaw);
  } else if (k === 'coruja') {
    new Coruja(0);
    emite('serie', {k, dono: P});
  } else if (k === 'zepelim') {
    if (G.ent.some(e => e.zep && e.alive && e.team === 0)) return nega('jaTem');
    new Zepelim(0, P);
    emite('serie', {k, dono: P});
  } else if (k === 'colosso') entrarColosso();
  else {
    if (G.sino) return;
    badalada(P);
  }
  P.pr[k]!--;
}
