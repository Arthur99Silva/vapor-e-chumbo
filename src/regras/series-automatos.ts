// Séries chamadas pelos autômatos: coruja aos 3 abates seguidos, barragem aos 5 e zepelim aos 8.
import {V3} from '../nucleo/util.ts';
import {enemies} from './ator.ts';
import {barragem} from './barragem.ts';
import {Coruja} from './coruja.ts';
import {dado, dadoDe} from './dado.ts';
import {G} from './estado.ts';
import {emite, quando} from './eventos.ts';
import {Zepelim} from './zepelim.ts';

quando('abate', ({src: b}) => {
  if (!b || b.isP) return;
  if (b.streak === 3) {
    if (G.uav[b.team] < G.t) {
      new Coruja(b.team);
      emite('serie', {k: 'coruja', dono: b});
    }
  } else if (b.streak === 5) {
    const L = enemies(b.team);
    if (L.length) {
      const c = dadoDe(L).pos;
      barragem(b, [c, c.clone().add(V3(dado(-6, 6), 0, dado(-6, 6)))]);
    }
  } else if (b.streak === 8 && !G.ent.some(e => e.zep && e.alive && e.team === b.team)) {
    new Zepelim(b.team, b);
    emite('serie', {k: 'zepelim', dono: b});
  }
});
