// O jogador nasce.
import {$} from '../nucleo/util.js';
import {mouse, P} from '../nucleo/estado.js';
import {W} from '../armas/dados.js';
import {modeloArma} from '../armas/modelos.js';
import {spawnAt} from '../atores/nascimento.js';
import {vm} from './vm.js';
import {arrG, verP, wrG} from './vista.js';
import {hud} from '../ui/hud.js';
import {classes, opt} from '../ui/opcoes.js';

export function nasceP(first) {
  P.cls = {...classes[opt.cls]};
  const c = P.cls;
  P.arm = [c.p, c.s].map(id => ({id, mag: W[id].pente, res: W[id].res}));
  P.cur = 0;
  P.gr = 2;
  spawnAt(P, first);
  P.wid = c.p;
  Object.assign(P, {
    ads: 0,
    cd: 0,
    bl: 0,
    rl: 0,
    rv: 0,
    sw: 0.5,
    tro: -1,
    giro: 0,
    eyeY: 1.2,
    slide: 0,
    sprint: false,
    rp: 0,
    ry: 0,
    arr: 0,
    raf: 0,
    mt: 0,
    gt: 0,
    mech: null,
    steps: 0,
    multi: 0,
    tMulti: -9,
    fol: 1,
    ofeg: 0,
    zm: 0,
    ox: 0,
    oy: 0,
    og: 1,
    fin: 0,
  });
  for (const k in vm.s) vm.s[k].zera();
  vm.ins = vm.cic = vm.mn = 0;
  vm.bk = -1;
  verP();
  for (const w of P.arm) modeloArma(w.id);
  vm.amp = vm.cur.pip ? vm.cur.pip[0] : 1;
  hud.classe();
  $('morto').hidden = true;
  mouse.l = mouse.r = 0;
  arrG.visible = wrG.visible = false;
}
