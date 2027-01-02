// Menu dev: armas na mão e no ar.
import {A, P} from '../nucleo/estado.js';
import {miraDe, SEC, W} from '../armas/dados.js';
import {MODELO, vesteArma} from '../armas/modelos.js';
import {maosVis} from '../armas/vista.js';
import {vm} from '../jogador/vm.js';
import {verP} from '../jogador/vista.js';
import {sairColosso} from '../jogador/colosso.js';
import {nasceP} from '../jogador/nascimento.js';
import {hud} from '../ui/hud.js';
import {DEV} from './estado.js';

/* Armas */
DEV.arma = (id, mira) => {
  if (!P.alive) nasceP();
  if (P.mech) sairColosso();
  DEV.camera('jogador');
  const s = SEC.includes(id) ? 1 : 0;
  if (!s) {
    P.cls.p = id;
    P.cls.m = miraDe(id, mira || P.cls.m);
  }
  P.arm[s] = {id, mag: W[id].pente, res: W[id].res};
  P.cur = s;
  P.wid = id;
  Object.assign(P, {tro: -1, rl: 0, sw: 0.42, giro: 0, zm: 0, mt: 0, gt: 0, ads: 0});
  vm.ins = vm.cic = vm.mn = 0;
  vm.bk = -1;
  verP();
  vm.amp = vm.cur.pip ? vm.cur.pip[0] : 1;
  hud.armaT = '';
  for (const k of [id, 'miras']) {
    const m = MODELO[k];
    if (m && m.p && !m.mat)
      m.p.then(() => {
        if (DEV.aberto && DEV.aba === 'armas') DEV.pinta();
      });
  }
};

DEV.poeNoAr = v => {
  if (DEV.noAr && !v) {
    vm.root.scale.setScalar(1);
    if (vm.cur) maosVis(vm.cur, true);
  }
  DEV.noAr = v;
  DEV.ar = [0.12, 1.25, 1];
};

DEV.veste = () => {
  for (const k in vm.views) vesteArma(vm.views[k]);
  for (const a of A.concat(DEV.L)) if (a.man) a.man.n = -1;
};
