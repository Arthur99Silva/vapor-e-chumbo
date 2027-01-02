// Trocar, recarregar e atirar.
import {clamp, lerp, suave, TAU, V3} from '../nucleo/util.ts';
import {arma, pipP, W0} from './arma-na-mao.ts';
import type {Arma} from './armas.ts';
import {shoot} from './combate.ts';
import {dado, sorteio} from './dado.ts';
import {P} from './estado.ts';
import {emite} from './eventos.ts';
import {tiroSinal} from './granadas.ts';
import type {ArmaNaMao} from './jogador-estado.ts';
import {mirP} from './mira.ts';

/** Troca em dois tempos: a arma atual desce, a outra sobe. */
export function trocar(i: number) {
  if (!P.alive || P.mech || P.gt > 0 || P.mt > 0 || i === (P.tro >= 0 ? P.tro : P.cur)) return;
  P.tro = i;
  P.rl = 0;
  P.giro = 0;
  P.sw = 0.58;
  P.ins = P.cic = 0;
  emite('troca', {});
}

export function recarrega() {
  const a = arma(),
    w = W0();
  if (P.mech || P.rl > 0 || a.mag >= w.pente || a.res <= 0 || P.sw > 0 || P.mt > 0 || P.gt > 0) return;
  P.rl = 0.0001;
  P.ins = P.cic = P.mn = 0;
  if (w.um) {
    P.rf = 0;
    P.vz = a.mag <= 0;
    P.rv = 1;
    P.rt = 0.34;
    return;
  }
  // com munição no pente a recarga para antes de puxar o ferrolho
  P.rv = (!w.manivela && a.mag <= 0) || w.abre ? 1 : 0.66;
  P.rt = w.rec * (P.rv < 1 ? 0.74 : 1);
}

export function atiraP(w: Arma, a: ArmaNaMao) {
  const e = P.olho,
    ads = suave(P.ads),
    mv = Math.hypot(P.vel.x, P.vel.z),
    ab = lerp(
      w.hip * (P.cr ? 0.75 : 1) * (1 + mv * 0.09) * (P.ground ? 1 : 1.6) + P.bl,
      w.ads * (1 + mv * 0.25) * (P.ground ? 1 : 4),
      ads,
    ),
    f = mirP(),
    r = V3(Math.cos(P.yaw), 0, -Math.sin(P.yaw)),
    u = r.clone().cross(f).normalize();
  if (P.mech) P.lado = -P.lado;
  const boca = e
    .clone()
    .addScaledVector(f, 0.9)
    .addScaledVector(r, P.mech ? 0.55 * P.lado : lerp(0.17, 0, ads))
    .addScaledVector(u, P.mech ? -0.38 : lerp(-0.13, -0.06, ads));
  if (w.proj) tiroSinal(P, boca, f);
  else
    for (let i = 0; i < (w.bagos || 1); i++) {
      const s = Math.sqrt(sorteio()) * ab,
        t = dado(TAU);
      shoot(
        P,
        a.id,
        e.clone(),
        f
          .clone()
          .addScaledVector(r, Math.cos(t) * s)
          .addScaledVector(u, Math.sin(t) * s)
          .normalize(),
        boca,
      );
    }
  if (!P.mech) a.mag--;
  P.cd = 60 / w.rpm;
  if (w.manivela) {
    a.cg = 0;
    P.cd = 0.22;
  }
  P.bl = Math.min(0.05, P.bl + 0.0045 * (w.auto ? 1 : 2));
  // recuo com desenho fixo por arma: sobe, depois serpenteia. Dá para aprender e compensar.
  const n = P.raf++,
    kk = lerp(1, pipP() ? 0.62 : 0.74, ads) * (P.cr ? 0.8 : 1);
  P.rp += w.kick[0] * kk * 0.0175 * (1 + Math.min(n, 6) * 0.06);
  P.ry += w.kick[1] * kk * 0.0175 * (Math.sin(n * 0.55 + w.rpm) * Math.min(1, n / 4) * 1.25 + dado(-0.3, 0.3));
  P.ins = 0;
  if (w.ciclo) P.cic = 0.0001;
  emite('disparo', {a: P, arma: a.id, boca, dir: f});
}

/** Fuzil Magneto: cada tiro descarrega as bobinas, e a mão esquerda dá uma volta na manivela para rearmar. */
export function manivela(dt: number, volta: number, a: ArmaNaMao) {
  const gira = a.cg < 1 && a.mag > 0 && P.cd <= 0 && P.rl <= 0 && P.sw <= 0 && P.tro < 0 && P.mt <= 0 && P.gt <= 0;
  P.mn = P.rl > 0 ? 0 : clamp(P.mn + (gira ? dt / 0.15 : -dt / 0.2), 0, 1);
  if (!gira) return;
  P.ins = 0;
  if (P.mn < 1) return;
  const o = a.cg;
  a.cg = Math.min(1, o + dt / volta);
  const dente = Math.floor(o * 8) !== Math.floor(a.cg * 8);
  if (dente || a.cg >= 1) emite('manivela', {dente, cheia: a.cg >= 1});
}
