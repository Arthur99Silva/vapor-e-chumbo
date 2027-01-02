// O que aparece quando as regras contam alguma coisa: rastro, faísca, estilhaço, vapor, clarão e tremor.
import {rnd} from '../nucleo/acaso.ts';
import {V3} from '../nucleo/util.ts';
import {W} from '../regras/armas.ts';
import {dirOf} from '../regras/ator.ts';
import {quando} from '../regras/eventos.ts';
import {VALV} from '../regras/valvulas.ts';
import {camera} from '../render/cena.js';
import {ARSENAL, PADRAO} from '../armas/ficha.ts';
import {PA, PN, spark, steam} from './particulas.js';
import {
  bolt,
  boomFx,
  clearInst,
  COR_MAG,
  crava,
  debris,
  feixe,
  flash,
  gears,
  impact,
  POOL,
  rastro,
  tracer,
  treme,
} from './tiros.js';
import {bocaDe} from '../atores/tropa.js';

/** Apaga as marcas de tiro e os pregos cravados. */
export function limpaMarcas() {
  clearInst(POOL.prego.m);
  clearInst(POOL.dc.m);
}

quando('esvazia', () => {
  limpaMarcas();
  PA.clear();
  PN.clear();
});

quando('tiro', ({a, arma, dir: d, boca, acerto: R, fim, alem, ate, parede}) => {
  const mz = boca || bocaDe(a),
    f = ARSENAL[arma];
  if (W[arma]?.arco) bolt(mz, fim, 0.12 + R.t * 0.008);
  else if (W[arma]?.fura) {
    feixe(mz, ate, 0.05, 0.3, COR_MAG);
    rastro(mz, ate);
    spark(ate.x, ate.y, ate.z, 12, 5, 0xff3a24, -d.x, 0.4, -d.z);
  } else tracer(mz, fim, ...(f || PADRAO).traco);
  const naParede = p => {
    if (parede) impact(p, parede.n, parede.mat);
  };
  if (R.a) {
    spark(fim.x, fim.y, fim.z, 4, 3, R.z === 'c' ? 0xfff0c0 : 0xffa040, -d.x, 0.3, -d.z);
    if (Math.random() < 0.35) gears(fim, 1, 2.5);
  } else if (R.e) spark(fim.x, fim.y, fim.z, 5, 4);
  else {
    naParede(fim);
    if (parede && f && f.crava) crava(fim, d);
  }
  for (const q of alem) if (!q.a && !q.e) naParede(ate);
});

quando('salto', ({de, ate}) => bolt(de, ate, 0.3));

// O disparo do jogador fica em jogador/reacoes.js, junto com o coice.
quando('disparo', ({a, arma}) => {
  if (a.isP) return;
  const w = W[arma],
    mz = bocaDe(a);
  PA.emit(mz.x, mz.y, mz.z, 0, 0, 0, 0.06, 0.5, 0.7, w.cor || 0xffb050, 3);
  if (Math.random() < 0.4)
    PN.emit(mz.x, mz.y, mz.z, rnd(-0.3, 0.3), 0.6, rnd(-0.3, 0.3), 0.7, 0.1, 0.6, 0xddd5c8, 0.3, -0.3, 1);
  if (mz.distanceTo(camera.position) < 16) flash(mz, 7, w.cor || 0xffb35c);
  if (w.auto && Math.random() < 0.5)
    debris(
      'shell',
      a.eye().addScaledVector(dirOf(a.yaw, 0), 0.3),
      V3(Math.cos(a.yaw) * 2, 2, -Math.sin(a.yaw) * 2),
      0.011,
      2.5,
    );
});

quando('canhao', ({k, boca: m, dir: d}) => {
  if (k === 'zepW') PA.emit(m.x + d.x * 2, m.y + d.y * 2, m.z + d.z * 2, 0, 0, 0, 0.08, 1.4, 2, 0xffb050, 3);
  else PA.emit(m.x, m.y, m.z, 0, 0, 0, 0.06, 0.4, 0.6, 0xffb050, 3);
});

quando('dano', ({v}) => {
  if (v.isP) treme(0.25);
});

quando('abate', ({v}) => {
  const c = v.chest();
  steam(c.x, c.y, c.z, 7, 0.8);
  spark(c.x, c.y, c.z, 14, 5);
  gears(c, 7, 4);
});

quando('explosao', ({p, r}) => boomFx(p, r));

quando('golpe', ({v, p, n, mat}) => {
  if (v) {
    spark(p.x, p.y, p.z, 12, 5);
    treme(0.3);
  } else impact(p, n, mat);
});

quando('valvula', ({i}) => {
  const v = VALV[i];
  spark(v.x, v.y, v.z, 10, 4);
});

quando('sinalAcerta', ({v}) => spark(v.pos.x, v.pos.y + 1.1, v.pos.z, 16, 5));

quando('fogoChao', ({p}) => {
  flash(p.clone().setY(p.y + 0.4), 30);
  spark(p.x, p.y + 0.1, p.z, 18, 6);
});

quando('nuvem', ({p}) => steam(p.x, p.y + 0.3, p.z, 22, 1.8, 0xf3ece0, 0.7));

quando('serieEntra', ({k, p}) => {
  if (k === 'sentinela') spark(p.x, p.y + 0.4, p.z, 8, 3);
});

quando('sentinelaCai', ({p}) => {
  boomFx(p, 2.2);
  gears(p, 14, 6);
});

quando('zepelimBate', ({p}) => {
  boomFx(V3(p.x + 4, 3, p.z), 6);
  gears(p, 40, 10);
});

quando('sino', () => treme(0.35));
