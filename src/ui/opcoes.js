// Guarda e lê do navegador as opções e as classes.
import {GRAN, miraDe, PRIM, SEC, VANT} from '../regras/armas.ts';
import {classes, opt, OPT0} from '../regras/escolhas.ts';
import {SER} from '../regras/series.ts';
import {CORES, corRet} from '../armas/reticulas.js';

const ONDE = 'vapor-chumbo';

try {
  const s = JSON.parse(localStorage.getItem(ONDE) || 'null');
  if (s) {
    Object.assign(opt, OPT0, s.opt);
    opt.ser = (opt.ser || []).filter(k => SER[k]).slice(0, 3);
    s.classes.forEach((c, i) => {
      if (classes[i] && PRIM.includes(c.p) && SEC.includes(c.s) && GRAN[c.g] && VANT[c.v])
        Object.assign(classes[i], {p: c.p, s: c.s, g: c.g, v: c.v, m: miraDe(c.p, c.m)});
    });
    if (!classes[opt.cls]) opt.cls = 0;
    if (!CORES[opt.cor]) opt.cor = 'brasa';
    if (opt.ass !== '1') opt.ass = '0';
  }
} catch {
  /* sem armazenamento: usa o padrão */
}

export const salva = () => {
  try {
    localStorage.setItem(ONDE, JSON.stringify({opt, classes}));
  } catch {
    /* idem */
  }
};

corRet.value.set(CORES[opt.cor]);
