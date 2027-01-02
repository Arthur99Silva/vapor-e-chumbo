// Trocar, recarregar e atirar.
import {clamp, lerp, rnd, suave, TAU, V3} from '../nucleo/util.js';
import {G, P} from '../nucleo/estado.js';
import {camera} from '../render/cena.js';
import {snd} from '../audio/toca.js';
import {PN} from '../efeitos/particulas.js';
import {flash, treme} from '../efeitos/tiros.js';
import {tiroSinal} from '../efeitos/fogo.js';
import {shoot} from '../atores/combate.js';
import {vm} from './vm.js';
import {arma, W0} from './vista.js';
import {mirP} from './mira.js';
import {coice} from './camadas.js';
import {ejeta} from './capsulas.js';

// Troca em dois tempos: a arma atual desce, a outra sobe.
export function trocar(i) {
  if (!P.alive || P.mech || P.gt > 0 || P.mt > 0 || i === (P.tro >= 0 ? P.tro : P.cur)) return;
  P.tro = i;
  P.rl = 0;
  P.giro = 0;
  P.sw = 0.58;
  vm.ins = vm.cic = 0;
  snd('golpe', null, 0.22);
}

export function recarrega() {
  const a = arma(),
    w = W0(),
    T = vm.cur.tri;
  if (P.mech || P.rl > 0 || a.mag >= w.pente || a.res <= 0 || P.sw > 0 || P.mt > 0 || P.gt > 0) return;
  P.rl = 0.0001;
  vm.ins = vm.cic = vm.mn = 0;
  if (w.um) {
    P.rf = 0;
    P.vz = a.mag <= 0;
    P.rv = 1;
    P.rt = 0.34;
    return;
  }
  P.rv = (!w.manivela && a.mag <= 0) || T.k || T.c ? 1 : 0.66;
  P.rt = w.rec * (P.rv < 1 ? 0.74 : 1);
  P.re = 0;
}

export function atiraP(w, a) {
  const e = camera.position,
    v = vm.cur,
    ads = suave(P.ads),
    mv = Math.hypot(P.vel.x, P.vel.z),
    ab = lerp(
      w.hip * (P.cr ? 0.75 : 1) * (1 + mv * 0.09) * (P.ground ? 1 : 1.6) + P.bl,
      w.ads * (1 + mv * 0.25) * (P.ground ? 1 : 4),
      ads,
    );
  const f = mirP(),
    r = V3(Math.cos(P.yaw), 0, -Math.sin(P.yaw)),
    u = r.clone().cross(f).normalize();
  let any = null;
  if (P.mech) P.lado = -(P.lado || 1);
  const mz = e
    .clone()
    .addScaledVector(f, 0.9)
    .addScaledVector(r, P.mech ? 0.55 * P.lado : lerp(0.17, 0, ads))
    .addScaledVector(u, P.mech ? -0.38 : lerp(-0.13, -0.06, ads));
  if (w.proj) tiroSinal(P, mz, f.clone());
  else
    for (let i = 0; i < (w.bagos || 1); i++) {
      const s = Math.sqrt(Math.random()) * ab,
        t = rnd(TAU),
        h = shoot(
          P,
          a.id,
          e.clone(),
          f
            .clone()
            .addScaledVector(r, Math.cos(t) * s)
            .addScaledVector(u, Math.sin(t) * s)
            .normalize(),
          mz,
        );
      any = any || h;
    }
  // recuo com desenho fixo por arma: sobe, depois serpenteia. Dá para aprender e compensar.
  if (!P.mech) a.mag--;
  P.cd = 60 / w.rpm;
  if (w.manivela) {
    a.cg = 0;
    P.cd = 0.22;
  }
  P.bl = Math.min(0.05, P.bl + 0.0045 * (w.auto ? 1 : 2));
  const n = P.raf++,
    F = v.f,
    kk = lerp(1, v.pip ? 0.62 : 0.74, ads) * (P.cr ? 0.8 : 1);
  P.rp += w.kick[0] * kk * 0.0175 * (1 + Math.min(n, 6) * 0.06);
  P.ry += w.kick[1] * kk * 0.0175 * (Math.sin(n * 0.55 + w.rpm) * Math.min(1, n / 4) * 1.25 + rnd(-0.3, 0.3));
  coice(F, v.pip);
  vm.tiro = G.t;
  vm.ins = 0;
  if (F.ciclo) vm.cic = 0.0001;
  vm.fl = 0.05;
  vm.spin += 0.52;
  flash(mz, w.manivela ? 15 : 8, w.cor || 0xffb35c);
  snd(w.som, null, 0.85);
  treme(F.tranco ? 0.2 : 0.05);
  if (Math.random() < 0.5)
    PN.emit(
      mz.x,
      mz.y,
      mz.z,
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
        mz.x,
        mz.y - 0.02,
        mz.z,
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
}

// Fuzil Magneto: cada tiro descarrega as bobinas e a mão esquerda dá uma volta na manivela para rearmar, como o ferrolho de um rifle.
// a.cg vai de 0 a 1 e fica na arma: trocar, golpear ou recarregar só interrompe a volta.
export function manivela(dt, w, a) {
  const gira = a.cg < 1 && a.mag > 0 && P.cd <= 0 && P.rl <= 0 && P.sw <= 0 && P.tro < 0 && P.mt <= 0 && P.gt <= 0;
  vm.mn = P.rl > 0 ? 0 : clamp(vm.mn + (gira ? dt / 0.15 : -dt / 0.2), 0, 1);
  if (gira) vm.ins = 0;
  if (gira && vm.mn >= 1) {
    const o = a.cg;
    a.cg = Math.min(1, o + dt / w.manivela);
    if (Math.floor(o * 8) !== Math.floor(a.cg * 8)) {
      snd('dente', null, 0.5);
      vm.s.rz.v += 0.22;
    }
    if (a.cg >= 1) {
      snd('carga', null, 0.45);
      vm.s.z.v += 0.16;
    }
  }
}
