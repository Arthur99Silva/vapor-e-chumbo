// Experiência, medalhas e séries ganhas.
import {G, P} from '../nucleo/estado.js';
import {PRIM, SEC, W} from '../armas/dados.js';
import {snd} from '../audio/toca.js';
import {custo, SER} from '../series/dados.js';
import {hud} from '../ui/hud.js';
import {opt, serOrd} from '../ui/opcoes.js';

// Abates do jogador: pontos, medalhas e séries.
export function ganha(n, t) {
  P.sc += n === 100 ? 0 : n;
  P.xp = (P.xp || 0) + n;
  hud.pts(n, t);
}

export function premia(v, wid, o, sk) {
  hud.marca(o.hd, true);
  snd('kill', null, 0.8);
  ganha(100, v.nome);
  const M = (k, t, n) => {
    hud.medalha(k, t);
    P.xp += n;
    P.sc += n;
  };
  if (!G.first) {
    G.first = true;
    M('gear', 'First spark', 50);
  }
  P.multi = G.t - P.tMulti < 4 ? P.multi + 1 : 1;
  P.tMulti = G.t;
  if (P.multi > 1)
    M('multi', ['Double kill', 'Triple kill', 'Quad kill', 'Disassembly line'][Math.min(3, P.multi - 2)], P.multi * 25);
  if (o.hd) M('head', 'Headshot', 25);
  if (o.dist > 34 && PRIM.concat(SEC).includes(wid)) M('long', 'Longshot', 25);
  if (wid === 'chave') M('chave', 'Final turn', 50);
  if (sk >= 3) M('fim', 'Streak ended', 50);
  if (P.lastK === v) {
    M('ving', 'Payback', 25);
    P.lastK = null;
  }
  if (P.cls.v === 'catador' && !P.mech) {
    for (const a of P.arm) a.res += Math.ceil(W[a.id].pente * 0.7);
    P.gr = Math.min(3, P.gr + (Math.random() < 0.5 ? 1 : 0));
  }
  for (const k of ['coruja', 'sentinela', 'morteiro', 'zepelim', 'colosso', 'badalada'])
    if (opt.ser.includes(k) && P.streak === custo(k)) {
      P.pr[k] = (P.pr[k] || 0) + 1;
      snd('serie', null, 0.8, 0.15);
      hud.avisa(SER[k].nome, `Ready. Press ${3 + serOrd().indexOf(k)}`);
    }
}
