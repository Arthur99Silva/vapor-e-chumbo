// Opções e classes salvas no navegador.
import {CLS_PADRAO, GRAN, miraDe, PRIM, SEC, VANT} from '../armas/dados.js';
import {CORES, corRet} from '../armas/reticulas.js';
import {SER} from '../series/dados.js';

export const serOrd = () => [...opt.ser].sort((a, b) => SER[a].n - SER[b].n);

const OPT0 = {
  cls: 0,
  ser: ['coruja', 'morteiro', 'zepelim'],
  dif: 1,
  lim: 50,
  sens: 1,
  fov: 78,
  vol: 0.7,
  q: 'auto',
  sensM: 1,
  alt: 0,
  cor: 'brasa',
  ass: '0',
  xp: 0,
};

export let opt = {...OPT0};
export const classes = CLS_PADRAO.map(c => ({...c}));

try {
  const s = JSON.parse(localStorage.getItem('vapor-chumbo') || 'null');
  if (s) {
    opt = {...OPT0, ...s.opt};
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
    localStorage.setItem('vapor-chumbo', JSON.stringify({opt, classes}));
  } catch {
    /* idem */
  }
};

for (const c of classes) c.m = miraDe(c.p, c.m);
corRet.value.set(CORES[opt.cor]);
