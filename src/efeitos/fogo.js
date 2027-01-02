// Chamas: em quem pegou fogo e no chão onde o sinalizador caiu.
import {pick, rnd} from '../nucleo/acaso.ts';
import {TAU} from '../nucleo/util.ts';
import {PA, PN} from './particulas.js';

const LARANJA = [0xff7a1e, 0xffb040, 0xff4a10];

export function chamasNoCorpo(v, dt) {
  const p = v.pos,
    s = v.sz();
  if (Math.random() < dt * 60) {
    const a = rnd(TAU);
    PA.emit(
      p.x + Math.cos(a) * 0.22,
      p.y + rnd(0.3, 1.5) * s,
      p.z + Math.sin(a) * 0.22,
      rnd(-0.2, 0.2),
      rnd(1.2, 2.6),
      rnd(-0.2, 0.2),
      rnd(0.25, 0.5),
      rnd(0.35, 0.6),
      0.1,
      pick(LARANJA),
      2,
      0,
      1,
    );
  }
  if (Math.random() < dt * 14)
    PN.emit(p.x, p.y + 1.6 * s, p.z, rnd(-0.2, 0.2), 1.6, rnd(-0.2, 0.2), 1.2, 0.3, 1.2, 0x2b2420, 0.5, -0.4, 1);
}

export function chamasNoChao({p, r}, dt) {
  if (Math.random() < dt * 90) {
    const a = rnd(TAU),
      d = Math.sqrt(Math.random()) * r * 0.85;
    PA.emit(
      p.x + Math.cos(a) * d,
      p.y + 0.1,
      p.z + Math.sin(a) * d,
      rnd(-0.3, 0.3),
      rnd(1.4, 3.2),
      rnd(-0.3, 0.3),
      rnd(0.3, 0.6),
      rnd(0.5, 0.9),
      0.1,
      pick(LARANJA),
      1.7,
      0,
      1,
    );
  }
  if (Math.random() < dt * 10)
    PN.emit(p.x, p.y + 1, p.z, rnd(-0.3, 0.3), 1.8, rnd(-0.3, 0.3), 1.8, 0.5, 2, 0x2b2420, 0.5, -0.4, 1);
}
