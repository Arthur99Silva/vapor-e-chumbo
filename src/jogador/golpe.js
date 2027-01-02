// Golpe de perto.
import {V3} from '../nucleo/util.js';
import {G, P} from '../nucleo/estado.js';
import {camera} from '../render/cena.js';
import {clear, HIT, ray} from '../mundo/colisao.js';
import {snd} from '../audio/toca.js';
import {spark} from '../efeitos/particulas.js';
import {impact, treme} from '../efeitos/tiros.js';
import {enemies} from '../atores/actor.js';
import {hitBarrel, hurt} from '../atores/combate.js';
import {mirP} from './mira.js';

export function golpe() {
  const e = camera.position,
    f = mirP();
  let b = null,
    bd = 2.7;
  for (const t of enemies(P.team)) {
    const c = t.chest().sub(e),
      d = c.length();
    if (d < bd && c.normalize().dot(f) > 0.72 && clear(e, t.chest())) {
      bd = d;
      b = t;
    }
  }
  if (b) {
    snd('pancada', null, 1);
    const c = b.chest();
    spark(c.x, c.y, c.z, 12, 5);
    treme(0.3);
    hurt(b, 140, P, 'chave', {dir: f, dist: 0});
  } else {
    const t = ray(e.x, e.y, e.z, f.x, f.y, f.z, 2);
    if (HIT.c) {
      snd('pancada', null, 0.6);
      impact(e.clone().addScaledVector(f, t), V3(HIT.nx, HIT.ny, HIT.nz), HIT.c.mat);
      if (HIT.c.barrel !== undefined) hitBarrel(HIT.c.barrel, 20, P);
    }
    for (const n of G.ent)
      if (n.alive && n.team !== P.team && n.hurt && n.pos.distanceTo(P.pos) < 2.2) n.hurt(120, P, 'chave');
  }
}
