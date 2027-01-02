// A arma na tela reage ao que as regras contam: coice, molas, cápsulas e o som de cada peça no ponto certo da animação.
import {rnd} from '../nucleo/acaso.ts';
import {suave} from '../nucleo/util.ts';
import {_v1} from '../nucleo/rascunho.ts';
import {arma, W0} from '../regras/arma-na-mao.ts';
import {G, P} from '../regras/estado.ts';
import {quando} from '../regras/eventos.ts';
import {grenadeGeo} from '../armas/granadas.js';
import {modeloArma} from '../armas/modelos.js';
import {snd} from '../audio/toca.js';
import {PN, steam} from '../efeitos/particulas.js';
import {boomFx, flash, poeTremor, treme} from '../efeitos/tiros.js';
import {coice, noMundo, trilha} from './camadas.js';
import {ejeta} from './capsulas.js';
import {vm} from './vm.js';
import {arrG, verP, vmFlash, vmL, wrG} from './vista.js';

const S = vm.s;

quando('nasce', ({a}) => {
  if (!a.isP) return;
  for (const k in S) S[k].zera();
  vm.bk = -1;
  verP();
  for (const w of P.arm) modeloArma(w.id);
  arrG.visible = wrG.visible = false;
});

quando('abate', ({v}) => {
  if (!v.isP) return;
  wrG.visible = arrG.visible = vm.root.visible = vmFlash.visible = false;
  vmL.intensity = 0;
  poeTremor(0);
});

quando('armaNaMao', verP);

quando('agacha', () => {
  S.q.v -= 0.5;
});
quando('pula', () => {
  S.q.v -= 0.7;
});
quando('pousa', ({forca}) => {
  S.q.v -= forca * 0.13;
  S.qr.v -= forca * 0.2;
  S.cam.v += rnd(-1, 1) * forca * 0.018;
});
quando('passo', () => {
  if (!P.mech) return;
  treme(0.22);
  S.q.v -= 0.5;
});

quando('disparo', ({a, boca, dir: f}) => {
  if (!a.isP) return;
  const w = W0(),
    v = vm.cur,
    F = v.f,
    ads = suave(P.ads);
  coice(F, v.pip);
  vm.tiro = G.t;
  vm.fl = 0.05;
  vm.spin += 0.52;
  flash(boca, w.manivela ? 15 : 8, w.cor || 0xffb35c);
  treme(F.tranco ? 0.2 : 0.05);
  if (Math.random() < 0.5)
    PN.emit(
      boca.x,
      boca.y,
      boca.z,
      f.x + rnd(-0.3, 0.3),
      0.5,
      f.z + rnd(-0.3, 0.3),
      0.7,
      0.06,
      0.5,
      0xe3dbce,
      0.28 * (1 - ads * 0.7),
      -0.3,
      1.4,
    );
  if (F.capsula.tiro ?? w.auto) ejeta(1);
  if (F.vapor)
    for (let i = 0; i < 2; i++)
      PN.emit(
        boca.x,
        boca.y - 0.02,
        boca.z,
        f.x * 3 + rnd(-0.6, 0.6),
        rnd(0, 0.5),
        f.z * 3 + rnd(-0.6, 0.6),
        0.45,
        0.05,
        0.45,
        0xf0eadf,
        0.34 * (1 - ads * 0.6),
        0,
        3,
      );
});

function sopro(v) {
  const p = noMundo(v.piv.eject, _v1);
  for (let i = 0; i < 5; i++)
    PN.emit(
      p.x,
      p.y,
      p.z,
      rnd(-0.12, 0.12),
      rnd(0.25, 0.5),
      rnd(-0.12, 0.12),
      rnd(0.35, 0.6),
      0.012,
      0.09,
      0xe9e2d4,
      0.3,
      -0.2,
      2,
    );
}

const ASSENTA = new Set(['encaixe', 'pancada', 'cartucho']);

quando('recarregando', ({de, ate, total}) => {
  const v = vm.cur,
    w = W0();
  for (const [k, s] of trilha(v).ev) {
    if (k > total || de >= k || ate < k) continue;
    if ((s === 'puxa' || s === 'empurra') && !P.vz) continue;
    if (s === 'ejeta') {
      snd('encaixe', null, 0.5);
      ejeta(v.f.capsula.todas ? w.pente : Math.max(1, w.pente - arma().mag));
    } else snd(s, null, 0.6);
    if (ASSENTA.has(s)) {
      S.q.v += 0.2;
      S.nd.v += rnd(5, 9);
    }
    if (v.f.escapa === s) sopro(v);
  }
});

quando('ciclo', ({de, ate}) => {
  const {ciclo} = vm.cur.f;
  if (!ciclo) return;
  for (const [k, s, e] of ciclo.ev)
    if (de < k && ate >= k) {
      snd(s, null, 0.6);
      if (e) ejeta(1);
    }
});

quando('inspecionando', ({de, ate}) => {
  const {insp} = vm.cur;
  if (!insp) return;
  for (const [k, s] of insp.ev)
    if (de < k && ate >= k) {
      if (s === 'gira') vm.spin += 0.52 * (insp.volta || 14);
      else snd(s, null, 0.4);
    }
});

quando('manivela', ({dente, cheia}) => {
  if (dente) S.rz.v += 0.22;
  if (cheia) S.z.v += 0.16;
});

quando('pegaGranada', ({g}) => {
  arrG.obj.geometry = grenadeGeo(g);
  arrG.obj.scale.setScalar(g === 'mina' ? 0.62 : 1);
  arrG.obj.visible = true;
});
quando('soltaGranada', () => {
  arrG.obj.visible = false;
});

quando('colosso', ({entra, destruido}) => {
  verP();
  if (entra) {
    S.q.v = -2.6;
    steam(P.pos.x, P.pos.y + 0.4, P.pos.z, 24, 1.6);
  } else if (destruido) boomFx(P.pos.clone().setY(P.pos.y + 1), 3);
});

/** Canos que giram com o gatilho puxado. */
export function giraCanos(dt) {
  if (W0().giro) vm.spin += P.giro * dt * 20;
}
