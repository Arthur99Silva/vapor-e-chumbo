// Vida no ar: cinza, fagulhas, bruma e o cano que esquenta. Só imagem.
import {clamp, PI, TAU, V3} from '../nucleo/util.ts';
import {pick, rnd} from '../nucleo/acaso.ts';
import {G, P} from '../regras/estado.ts';
import {arteU} from '../render/arte.js';
import {camera, vmCam} from '../render/cena.js';
import {q} from '../render/qualidade.js';
import {brumas, fogos, grelhas, juntas} from '../mundo/pontos.js';
import {snd} from '../audio/toca.js';
import {ouvido} from '../audio/lugar.js';
import {PA, Parts, PN, spark} from './particulas.js';
import {vm} from '../jogador/vm.js';

let cinT = 0,
  faiT = 0,
  rajT = 3,
  greT = 0;

function vidaNoAr(dt, t) {
  const c = camera.position,
    perto = (x, z, d) => (x - c.x) ** 2 + (z - c.z) ** 2 < d * d;
  cinT -= dt;
  if (cinT <= 0) {
    cinT = q.n ? 0.04 : 0.12;
    const k = rnd(0.022, 0.055);
    PB.emit(
      c.x + rnd(-10, 10),
      c.y + rnd(-0.6, 5),
      c.z + rnd(-10, 10),
      rnd(0.05, 0.45),
      -rnd(0.1, 0.34),
      rnd(-0.22, 0.22),
      rnd(4, 7),
      k,
      k,
      pick([0xb9beb7, 0x4a4f4c, 0xf2f4ec]),
      1,
      0,
      0,
    );
  }
  faiT -= dt;
  if (faiT <= 0) {
    faiT = 0.06;
    const [x, y, z, r] = pick(fogos) || [];
    if (r && perto(x, z, 30)) {
      const a = rnd(TAU),
        e = rnd(r);
      PA.emit(
        x + Math.cos(a) * e,
        y,
        z + Math.sin(a) * e,
        rnd(-0.3, 0.3),
        rnd(0.7, 2.1),
        rnd(-0.3, 0.3),
        rnd(0.9, 2.3),
        rnd(0.018, 0.034),
        0.006,
        pick([0xff8a30, 0xff5a18, 0xffb050]),
        1.6,
        -0.12,
        0.35,
      );
    }
  }
  rajT -= dt;
  if (rajT <= 0) {
    rajT = rnd(3.5, 8);
    const [x, y, z, r] = pick(fogos) || [];
    if (r && perto(x, z, 30)) spark(x + rnd(-r, r) * 0.7, y, z + rnd(-r, r) * 0.7, 9, 2.1, 0xff9a3c);
  }
  greT -= dt;
  if (greT <= 0) {
    greT = 0.16;
    for (const [x, z] of grelhas)
      if (Math.random() < 0.3 && perto(x, z, 28))
        PB.emit(
          x + rnd(-0.45, 0.45),
          0.08,
          z + rnd(-0.3, 0.3),
          rnd(-0.05, 0.25),
          rnd(0.35, 0.8),
          rnd(-0.1, 0.1),
          rnd(1.8, 3.2),
          0.18,
          rnd(1, 1.7),
          0xdfe2da,
          0.2,
          -0.05,
          0.5,
        );
  }
  for (const J of juntas) {
    const f = (t / J[6] + J[7]) % 1;
    if (f < J.f && perto(J[0], J[2], 15)) snd('jato', V3(J[0], J[1], J[2]));
    J.f = f;
    if (f > 0.2 || !perto(J[0], J[2], 26) || Math.random() > dt * 46) continue;
    const v = J[8] * (1 - f * 3) * rnd(0.8, 1.2);
    PB.emit(
      J[0],
      J[1],
      J[2],
      J[3] * v + rnd(-0.16, 0.16),
      J[4] * v + rnd(-0.1, 0.22),
      J[5] * v + rnd(-0.16, 0.16),
      rnd(0.45, 0.95),
      0.035,
      rnd(0.3, 0.62),
      0xf1f2ec,
      0.36,
      -0.5,
      2.2,
    );
  }
}

/* Clima: bruma baixa nos trilhos e em volta da caldeira, e o cano que esquenta. Só imagem, em partículas próprias:
   a fumaça que atrapalha a visão na partida (frasco, válvula, granada) continua no conjunto dela. */
export let PB;

let brumaT = 0,
  flAnt = 0,
  fumT = 0,
  friT = 9;

const _cl = V3(),
  CALOR = {};

export function criaBruma() {
  PB = new Parts(360, false);
  PB.m.uniforms.k = PN.m.uniforms.k;
  PB.o.renderOrder = 4; // mesma escala, também na luneta
}

// Um floco de bruma: dois em três nas faixas, perto de quem olha; o resto nas rodas.
function sopraBruma(c) {
  const naFaixa = Math.random() < 0.68,
    b = pick(brumas.filter(b => !!b.meio === naFaixa));
  if (!b) return;
  if (naFaixa) {
    const u = (b.deitada ? c.z - b.z : c.x - b.x) + rnd(-20, 20),
      v = rnd(-b.largo, b.largo);
    if (Math.abs(u) < b.meio)
      PB.emit(
        b.x + (b.deitada ? v : u),
        rnd(0.2, 0.45),
        b.z + (b.deitada ? u : v),
        rnd(0.12, 0.4),
        0.03,
        rnd(-0.1, 0.1),
        rnd(5, 8),
        rnd(1.2, 1.8),
        rnd(3, 4.4),
        0x8e7c63,
        0.12,
      );
  } else {
    const a = rnd(TAU),
      r = rnd(b.r0, b.r1);
    PB.emit(
      b.x + Math.cos(a) * r,
      rnd(0.15, 0.4),
      b.z + Math.sin(a) * r,
      Math.cos(a) * 0.22,
      0.05,
      Math.sin(a) * 0.22,
      rnd(4, 6),
      1,
      rnd(2.4, 3.4),
      0xa08d72,
      0.1,
    );
  }
}

export function clima(dt) {
  arteU.tt.value = G.t;
  ouvido();
  if (!PB || arteU.aOn.value < 0.5) {
    if (PB) {
      PB.clear();
      PB.step(dt);
    }
    arteU.calor.value.w = 0;
    return;
  }
  if (arteU.dOn.value) vidaNoAr(dt, G.t);
  const c = camera.position;
  brumaT -= dt;
  if (brumaT <= 0) {
    brumaT = q.n ? 0.17 : 0.4;
    sopraBruma(c);
  }
  // cano quente: cada disparo esquenta, o tempo esfria; passa de um terço e solta um fio de fumaça
  const v = vm.cur,
    id = v && v.id,
    k = (v && v.f.esquenta) || 0;
  for (const i in CALOR) CALOR[i] = Math.max(0, CALOR[i] - dt * (i === id ? 0.11 : 0.2));
  friT += dt;
  if (vm.fl > flAnt && k) {
    CALOR[id] = Math.min(1, (CALOR[id] || 0) + k);
    friT = 0;
  }
  flAnt = vm.fl;
  const h = CALOR[id] || 0,
    w = arteU.calor.value;
  w.w = 0;
  if (!k || !vm.root.visible || h < 0.02) return;
  _cl.setFromMatrixPosition(v.piv.muzzle.matrixWorld);
  w.set(_cl.x, _cl.y, _cl.z, clamp((h - 0.35) / 0.65, 0, 1));
  fumT -= dt;
  if (h > 0.3 && friT > 0.1 && friT < 2.6 && fumT <= 0) {
    fumT = 0.045;
    const t = Math.tan((camera.fov * PI) / 360) / Math.tan((vmCam.fov * PI) / 360),
      p = camera.localToWorld(_cl.set(_cl.x * t, _cl.y * t, _cl.z));
    PB.emit(
      p.x,
      p.y,
      p.z,
      rnd(-0.03, 0.03),
      rnd(0.16, 0.3),
      rnd(-0.03, 0.03),
      rnd(0.7, 1.2),
      0.018,
      rnd(0.09, 0.15),
      0xd9cfc0,
      0.34 * h * (1 - 0.8 * P.ads),
      -0.15,
      0.5,
    );
  }
}
