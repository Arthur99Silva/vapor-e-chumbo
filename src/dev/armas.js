// Menu dev: armas na mão e no ar.
import {A, P} from '../regras/estado.ts';
import {miraDe, SEC, W} from '../regras/armas.ts';
import {sairColosso} from '../regras/colosso.ts';
import {nasceP} from '../regras/nasce-jogador.ts';
import {pipP} from '../regras/arma-na-mao.ts';
import {emite} from '../regras/eventos.ts';
import {MODELO, vesteArma} from '../armas/modelos.js';
import {maosVis} from '../armas/vista.js';
import {vm} from '../jogador/vm.js';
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
  P.arm[s] = {id, mag: W[id].pente, res: W[id].res, cg: 1};
  P.cur = s;
  P.wid = id;
  Object.assign(P, {tro: -1, rl: 0, sw: 0.42, giro: 0, zm: 0, mt: 0, gt: 0, ads: 0});
  P.ins = P.cic = P.mn = 0;
  P.amp = pipP()?.[0] ?? 1;
  vm.bk = -1;
  emite('armaNaMao', {trocou: false});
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
