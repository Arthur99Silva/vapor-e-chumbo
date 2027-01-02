// Abates do jogador: experiência, medalhas e séries ganhas.
import {PRIM, SEC, W, type Causa} from './armas.ts';
import {sorteio} from './dado.ts';
import {opt} from './escolhas.ts';
import {G, P} from './estado.ts';
import {emite, quando, type Medalha} from './eventos.ts';
import {ganha} from './ganha.ts';
import {custo, type IdSerie} from './series.ts';

const NA_MAO = new Set<Causa>([...PRIM, ...SEC]),
  ORDEM: IdSerie[] = ['coruja', 'sentinela', 'morteiro', 'zepelim', 'colosso', 'badalada'];

quando('abate', ({v, src, causa, hd, dist, sk}) => {
  if (!src || !src.isP) return;
  ganha(100, 'abate', v.nome);
  const medalha = (k: Medalha, xp: number, n = 0) => {
    P.xp += xp;
    P.sc += xp;
    emite('medalha', {k, n});
  };
  if (!G.first) {
    G.first = true;
    medalha('primeira', 50);
  }
  P.multi = G.t - P.tMulti < 4 ? P.multi + 1 : 1;
  P.tMulti = G.t;
  if (P.multi > 1) medalha('multi', P.multi * 25, P.multi);
  if (hd) medalha('cabeca', 25);
  if (dist > 34 && NA_MAO.has(causa)) medalha('longe', 25);
  if (causa === 'chave') medalha('chave', 50);
  if (sk >= 3) medalha('fim', 50);
  if (P.lastK === v) {
    medalha('vinganca', 25);
    P.lastK = null;
  }
  if (P.cls.v === 'catador' && !P.mech) {
    for (const a of P.arm) a.res += Math.ceil(W[a.id].pente * 0.7);
    P.gr = Math.min(3, P.gr + (sorteio() < 0.5 ? 1 : 0));
  }
  for (const k of ORDEM)
    if (opt.ser.includes(k) && P.streak === custo(k)) {
      P.pr[k] = (P.pr[k] || 0) + 1;
      emite('seriePronta', {k});
    }
});
