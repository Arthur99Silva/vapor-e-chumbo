// Menu dev: autômatos e regras da partida.
import {A, G, P} from '../regras/estado.ts';
import {W} from '../regras/armas.ts';
import {nasceBot} from '../regras/automatos.ts';
import {opt} from '../regras/escolhas.ts';
import {ajustes} from '../regras/ajustes.ts';
import {DEV} from './estado.js';

// As regras leem estes ajustes; quem manda neles é o menu.
Object.defineProperties(ajustes, {
  bots: {get: () => DEV.bots},
  fora: {get: () => DEV.fora},
  fantasma: {get: () => !!DEV.fantasma || DEV.cam !== 'jogador'},
  intocavel: {get: () => !!DEV.protege()},
  semFim: {get: () => !!DEV.semFim},
});

/* Autômatos */
DEV.ajustaBots = () => {
  const f = DEV.bots === 'fora' || DEV.cam === 'vitrine';
  if (f === DEV.fora) return;
  DEV.fora = f;
  for (const b of A)
    if (!b.isP) {
      if (f) {
        b.alive = false;
        b.man.root.visible = b.man.gun.visible = false;
        if (b.man.tag) b.man.tag.visible = false;
      } else {
        b.man.gun.visible = true;
        nasceBot(b, true);
      }
    }
};

DEV.passo = dt => {
  if (DEV.semFim) G.resta += dt;
  if (!P) return;
  if (P.alive && !P.mech && P.arm) {
    if (DEV.muni !== 'normal') {
      P.gr = 2;
      for (const a of P.arm) {
        a.res = Math.max(a.res, W[a.id].res);
        if (DEV.muni === 'pente' && P.rl <= 0) a.mag = W[a.id].pente;
      }
    }
  }
  if (DEV.prontas) for (const k of opt.ser) P.pr[k] = Math.max(1, P.pr[k] || 0);
  for (const a of DEV.L) DEV.anima(a, dt);
};
