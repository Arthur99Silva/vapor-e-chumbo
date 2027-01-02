// O jogador nasce com a classe escolhida.
import {pipP} from './arma-na-mao.ts';
import {W} from './armas.ts';
import {classes, opt} from './escolhas.ts';
import {P, mouse} from './estado.ts';
import {emite} from './eventos.ts';
import {spawnAt} from './nascimento.ts';

export function nasceP(first = false) {
  P.cls = {...classes[opt.cls]};
  const c = P.cls;
  P.arm = [c.p, c.s].map(id => ({id, mag: W[id].pente, res: W[id].res, cg: 1}));
  P.cur = 0;
  P.gr = 2;
  spawnAt(P, first);
  P.wid = c.p;
  P.mech = null;
  P.sprint = P.ofeg = false;
  P.sw = 0.5;
  P.tro = -1;
  P.eyeY = 1.2;
  P.tMulti = -9;
  P.fol = P.og = 1;
  P.ads = P.cd = P.bl = P.rl = P.rv = P.giro = P.slide = P.rp = P.ry = P.arr = P.raf = P.mt = P.gt = 0;
  P.steps = P.multi = P.zm = P.ox = P.oy = P.ins = P.cic = P.mn = 0;
  P.queda.zera();
  P.olho.set(P.pos.x, P.pos.y + P.eyeY, P.pos.z);
  P.amp = pipP()?.[0] ?? 1;
  mouse.l = mouse.r = 0;
  emite('nasce', {a: P});
}
