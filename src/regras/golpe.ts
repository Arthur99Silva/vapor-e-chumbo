// Golpe de perto.
import {V3} from '../nucleo/util.ts';
import {enemies, type Actor} from './ator.ts';
import {HIT, clear, ray} from './colisao.ts';
import {hitBarrel, hurt} from './combate.ts';
import {G, P} from './estado.ts';
import {emite} from './eventos.ts';
import {mirP} from './mira.ts';
import {ehBlindada} from './serie.ts';

export function golpe() {
  const e = P.olho,
    f = mirP();
  let b: Actor | null = null,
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
    emite('golpe', {v: b, p: b.chest(), n: null, mat: null});
    hurt(b, 140, P, 'chave', {dir: f, dist: 0});
    return;
  }
  const t = ray(e.x, e.y, e.z, f.x, f.y, f.z, 2),
    c = HIT.c;
  if (c) {
    emite('golpe', {v: null, p: e.clone().addScaledVector(f, t), n: V3(HIT.nx, HIT.ny, HIT.nz), mat: c.mat});
    if (c.barrel !== undefined) hitBarrel(c.barrel, 20, P);
  }
  for (const n of G.ent)
    if (n.alive && n.team !== P.team && ehBlindada(n) && n.pos.distanceTo(P.pos) < 2.2) n.hurt(120, P, 'chave');
}
