// O que soa quando as regras contam alguma coisa. Som de peça da arma do jogador fica em jogador/reacoes.js, no ponto certo da animação.
import {clamp, V3} from '../nucleo/util.ts';
import {W} from '../regras/armas.ts';
import {P} from '../regras/estado.ts';
import {quando} from '../regras/eventos.ts';
import {VALV} from '../regras/valvulas.ts';
import {camera} from '../render/cena.js';
import {passo, snd} from './toca.js';
import {bocaDe} from '../atores/tropa.js';

// bala que passa perto da cabeça
quando('tiro', ({a, dir: d, boca, acerto: R}) => {
  if (!P || !P.alive || a.team === P.team || R.a === P) return;
  const e = camera.position,
    mz = boca || bocaDe(a),
    t = clamp(e.clone().sub(mz).dot(d), 0, R.t),
    q = mz.clone().addScaledVector(d, t);
  if (q.distanceTo(e) < 1.4 && t > 3 && Math.random() < 0.5) snd('zunido', q, 0.8);
});

quando('disparo', ({a, arma}) => {
  const w = W[arma];
  if (a.isP) return snd(w.som, null, 0.85);
  const mz = bocaDe(a);
  if (w.manivela) for (let i = 0; i < 6; i++) snd('dente', mz, 0.7, 0.36 + i * 0.11);
  snd(w.som, mz, 0.75);
});
quando('canhao', ({k, boca}) => snd('gat', boca, k === 'zepW' ? 1.3 : 0.6));

quando('dano', ({v, src, hd}) => {
  if (src && src.isP && v !== src) snd(hd ? 'head' : 'hit', null, 0.7);
  if (v.isP) snd('hurt', null, 0.6);
});
quando('abate', ({v, src}) => {
  snd('morre', v.chest(), 0.9);
  if (src && src.isP) snd('kill', null, 0.8);
});

quando('valvula', ({i}) => {
  const {x, y, z} = VALV[i],
    p = V3(x, y, z);
  snd('valvula', p, 1.3);
  snd('encaixe', p, 1);
});

quando('lanca', ({a, g}) => {
  if (!a.isP && g.tipo !== 'sinal') snd('trava', g.p, 0.7);
});
quando('quica', ({p}) => snd('quica', p, 0.7));
quando('minaArma', ({p}) => snd('trava', p, 0.8));
quando('minaPronta', ({p}) => snd('bip', p, 0.7));
quando('nuvem', ({p}) => {
  snd('chiado', p, 1.4);
  snd('quica', p, 1);
});
quando('fogoChao', ({p}) => snd('chama', p, 1.1));
quando('pegaFogo', ({v}) => snd('chama', v.pos, 0.9));
quando('assobio', ({p}) => snd('assobio', p, 0.8));

quando('serie', ({k}) => {
  if (k === 'morteiro') snd('alerta', null, 0.6);
});
quando('serieEntra', ({k, p}) => {
  if (k === 'sentinela') snd('encaixe', p, 1);
  else snd('apito', null, k === 'zepelim' ? 0.7 : 0.3);
});
quando('seriePronta', () => snd('serie', null, 0.8, 0.15));
quando('sino', () => snd('sino', null, 0.9));
quando('colosso', ({entra}) => {
  if (!entra) return;
  snd('chiado', null, 1);
  snd('pancada', null, 1);
});

// o jogador
quando('passo', ({mat}) => {
  snd(passo(mat), null, P.mech ? 1.4 : P.cr ? 0.15 : P.sprint ? 0.55 : 0.32);
  if (P.mech) snd('land', null, 0.7);
});
quando('pousa', ({forca}) => snd('land', null, clamp(forca / 12, 0.2, 1)));
quando('agacha', ({desliza}) => {
  if (desliza) snd('golpe', null, 0.3);
});
quando('mira', () => snd('clic', null, 0.18));
quando('prendeFolego', () => snd('inspira', null, 0.5));
quando('semFolego', () => snd('golpe', null, 0.3));
quando('troca', () => snd('golpe', null, 0.22));
quando('armaNaMao', ({trocou}) => {
  if (trocou) snd('trava', null, 0.5);
});
quando('gatilhoSeco', () => snd('clic', null, 0.8));
quando('manivela', ({dente, cheia}) => {
  if (dente) snd('dente', null, 0.5);
  if (cheia) snd('carga', null, 0.45);
});
quando('golpeia', () => snd('golpe', null, 0.6));
quando('golpe', ({v}) => snd('pancada', null, v ? 1 : 0.6));
quando('pegaGranada', () => snd('clic', null, 0.7));
quando('soltaGranada', () => snd('golpe', null, 0.5));
