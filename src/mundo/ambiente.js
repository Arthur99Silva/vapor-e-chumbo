// Vida do pátio a cada quadro: vapor, ponteiros e relâmpago.
import {rnd} from '../nucleo/acaso.ts';
import {TAU} from '../nucleo/util.ts';
import {G} from '../regras/estado.ts';
import {camera} from '../render/cena.js';
import {climaV} from '../render/clima.js';
import {quadros} from '../render/imagem.js';
import {vents} from './pontos.js';
import {clockHands} from './pecas/torre.js';
import {animWorld} from './monta.js';
import {vePedacos} from './blocos.js';
import {PA, PN} from '../efeitos/particulas.js';

let ventT = 0,
  relT = 0;

export function ambiente(dt, t) {
  animWorld(dt, t);
  ventT -= dt;
  if (ventT <= 0) {
    ventT = 0.13;
    for (const [x, y, z, s, k] of vents)
      if (Math.random() < 0.55 * k && Math.hypot(x - camera.position.x, z - camera.position.z) < 46)
        PN.emit(
          x + rnd(-0.1, 0.1),
          y,
          z + rnd(-0.1, 0.1),
          rnd(-0.2, 0.4),
          rnd(1.4, 2.8) * k + 0.4,
          rnd(-0.2, 0.2),
          rnd(1.2, 2.4),
          0.2 * s,
          2.2 * s,
          0xeadfce,
          0.34,
          -0.3,
          0.7,
        );
    const c = camera.position;
    for (let i = 0; i < 2; i++)
      PA.emit(
        c.x + rnd(-14, 14),
        rnd(0.4, 7),
        c.z + rnd(-14, 14),
        rnd(0.2, 0.6),
        rnd(-0.05, 0.25),
        rnd(-0.3, 0.3),
        rnd(2, 4),
        0.035,
        0.02,
        climaV ? 0x8a6a42 : 0xffb060,
        climaV ? 0.4 : 0.8,
        0,
        0,
      );
  }
  relT -= dt;
  if (quadros.n % 12 === 0) vePedacos();
  if (relT <= 0 && clockHands) {
    relT = 0.5;
    const m = G.estado === 'menu' ? 4.2 * 60 : 720 - (G.resta / 600) * 60;
    clockHands[1].rotation.z = (-m / 60) * TAU;
    clockHands[0].rotation.z = (-m / 720) * TAU;
  }
}
