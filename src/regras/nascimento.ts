// Onde cada um nasce.
import {V3} from '../nucleo/util.ts';
import {enemies, type Actor} from './ator.ts';
import {clear} from './colisao.ts';
import {dado} from './dado.ts';
import {A, G} from './estado.ts';
import {NAV, nearNode} from './navegacao.ts';

// Pontos de nascimento: longe do inimigo, sem linha de visão, perto de aliados.
const SP: [number, number][] = [];

for (const s of [-1, 1])
  for (const [x, z] of [
    [36, -17],
    [36, -11],
    [37, -4],
    [37, 5],
    [35.5, 13],
    [36, 20],
    [27, -21],
    [28, 13.6],
    [33.8, 17],
  ])
    SP.push([s * x, z]);

SP.push([0, 24.4], [-11, -24.8], [11, -24.8], [-17, 24.4], [17, 24.4]);

/** Põe alguém em campo, inteiro e protegido por um instante. first: no lado do próprio time. */
export function spawnAt(a: Actor, first = false) {
  let b = V3(),
    bs = -1e9;
  const en = enemies(a.team),
    al = A.filter(q => q.team === a.team && q.alive && q !== a);
  for (const [x, z] of SP) {
    if (first && (Math.sign(x) !== (a.team ? 1 : -1) || Math.abs(x) < 33)) continue;
    const n = NAV[nearNode(V3(x, 0, z))],
      p = V3(n.x, n.y, n.z),
      e = p.clone().setY(p.y + 1.5);
    let s = dado(5);
    for (const q of en) {
      const d = q.pos.distanceTo(p);
      s += Math.min(d, 34) * 0.5 - (d < 13 ? 60 : 0);
      if (d < 48 && clear(e, q.eye())) s -= 30;
    }
    for (const q of al) {
      const d = q.pos.distanceTo(p);
      if (d < 1.4) s -= 200;
      else if (d < 14) s += 3;
    }
    if (G.lastSp[a.team] === x + z) s -= 4;
    if (s > bs) {
      bs = s;
      b = p;
    }
  }
  G.lastSp[a.team] = b.x + b.z;
  a.pos.copy(b);
  a.vel.set(0, 0, 0);
  a.yaw = Math.atan2(b.x, b.z * 0.4);
  a.pitch = 0;
  a.max = a.cls.v === 'colete' ? 125 : 100;
  a.hp = a.max;
  a.alive = true;
  a.cr = false;
  a.h = 1.75;
  a.prot = G.t + 1.2;
  a.by.clear();
  a.tHurt = -9;
  a.rl = 0;
  a.fogo = null;
}
