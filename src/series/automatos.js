// Séries chamadas pelos autômatos.
import {pick, rnd, V3} from '../nucleo/util.js';
import {G, P} from '../nucleo/estado.js';
import {enemies} from '../atores/actor.js';
import {aoAbater} from '../atores/combate.js';
import {Zepelim} from './zepelim.js';
import {Coruja} from './coruja.js';
import {barragem} from './barragem.js';
import {hud} from '../ui/hud.js';

function botSerie(b) {
  const n = b.streak,
    z = t => G.ent.some(e => e.zep && e.alive && e.team === t);
  if (n === 3) {
    if (G.uav[b.team] < G.t) {
      new Coruja(b.team);
      hud.avisa(b.team === P.team ? 'Friendly owl airborne' : 'Enemy owl airborne', `Sent by ${b.nome}`);
    }
  } else if (n === 5) {
    const L = enemies(b.team);
    if (L.length) {
      const c = pick(L).pos;
      barragem(b, [c, c.clone().add(V3(rnd(-6, 6), 0, rnd(-6, 6)))]);
    }
  } else if (n === 8 && !z(b.team)) {
    new Zepelim(b.team, b);
    hud.avisa(
      b.team === P.team ? 'Friendly zeppelin' : 'Enemy zeppelin',
      b.team === P.team ? `Called in by ${b.nome}` : 'Shoot it down or get indoors',
    );
  }
}

aoAbater.push(botSerie);
