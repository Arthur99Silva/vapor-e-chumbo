// Casa das bombas: um cômodo de tijolo com a bomba, o tanque e a saída de vapor no telhado.
import {PI} from '../../nucleo/util.ts';
import {balde, coluna, corda, painel, saco} from '../arquitetura.js';
import {pipe, spinGear} from '../basicas.js';
import {chapaParede} from '../cartazes.js';
import {chapinha, manometro, oleo} from '../miudezas.js';
import {det, prop} from '../pinceis.js';
import {brilho, lampada, vapor, vaza} from '../pose.js';
import {volante} from '../valvulas.js';

export function casaDasBombas(s) {
  const X = 20, // parede de dentro, parede de fora e altura
    Y = 28,
    H = 4;
  for (const z of [1.45, 2.6, 3.8, 4.95]) prop.box(3.1, 0.16, 0.08, 'iron', s * 24.1, H + 0.2, z);
  for (const x of [22.65, 24.1, 25.55]) prop.box(0.08, 0.16, 3.6, 'iron', s * x, H + 0.2, 3.2);
  prop.box(0.6, 0.18, 2.9, 'iron', s * (X + 0.2), 2.75, 0).box(0.6, 0.18, 2.9, 'iron', s * (Y - 0.2), 2.75, 3.1);
  prop.cyl(0.3, 0.3, 2.86, 'iron', s * 24.07, 1, 0.6, 'x', 12);
  prop.rb(2.6, 0.7, 0.7, 'iron', s * 24, 0.35, 0.62);
  spinGear(0.75, 14, s * 22.55, 1.3, 0.62, 'x', s * 1.1, 'brass', 0.14);
  pipe(
    [
      [s * 24, 2.6, -1.6],
      [s * 24, 3.7, -1.6],
      [s * 27.4, 3.7, -1.6],
      [s * 27.4, 0.1, -1.6],
    ],
    0.1,
  );
  vapor(s * 26, 8.6, -4, 0.8, 0.8);
  brilho(s * 24, 3.3, 3, 1.3, 0xff9a3c);
  prop
    .cyl(0.09, 0.09, 0.2, 'lamp', s * 24, 3.3, 3)
    .casca(
      [
        [0.3, 0],
        [0.1, 0.12],
        [0.03, 0.6],
      ],
      0.01,
      'brassD',
      s * 24,
      3.4,
      3,
    )
    .cyl(0.045, 0.05, 0.5, 'brassD', s * 24, 3.63, 3, 'y', 10)
    .limb([s * 24, 3.96, 3], [s * 24.08, 4.16, 3], 0.022, 0.022, 'iron', 7);
  lampada(s * 24, 3.1, 3, 32);
  lampada(s * 26.4, 2.7, -4.6, 22);
  brilho(s * 26.4, 2.9, -4.6, 1, 0xff9a3c);
  prop
    .cyl(0.06, 0.07, 0.44, 'brassD', s * 26.4, 3.19, -4.6, 'y', 10)
    .cyl(0.08, 0.08, 0.18, 'lamp', s * 26.4, 2.9, -4.6)
    .casca(
      [
        [0.26, 0],
        [0.1, 0.1],
        [0.02, 1.05],
      ],
      0.01,
      'brassD',
      s * 26.4,
      2.98,
      -4.6,
    );
  chapaParede(7, s * 20, 3.42, 0, -s, 0, 2.3, 0.44);
  coluna(s * 19.98, 0, 4, 5.4, -s, 0, 0.09);
  coluna(s * 28, 0, 4, -5.4, s, 0, 0.1);
  volante(det, 0.2, s * 19.6, 1.3, 5.4, -s, 0);
  painel(s * 27.55, 1.75, -3.4, -s, 0, 1.7, s > 0 ? 664682773 : 1073514440);
  for (const q of [-1, 1]) {
    prop.cyl(0.13, 0.13, 7.6, 'copper', s * 24, 3.35, q * 5.35, 'x', 14);
    for (let x = 20.8; x < 28; x += 1.4) det.cyl(0.19, 0.19, 0.07, 'brassD', s * x, 3.35, q * 5.35, 'x', 14);
  }
  prop.cyl(0.18, 0.18, 0.06, 'brassD', s * 24, 1, 0.91, 'z', 16).tube(
    [
      [s * 24, 1, 0.7],
      [s * 24, 0.97, 1.02],
      [s * 24, 0.5, 1.5],
      [s * 23.9, 0.2, 2.7],
      [s * 23.9, 0.16, 5.6],
    ],
    0.12,
    'copper',
    24,
    9,
  );
  det
    .limb([s * 24.6, 1.22, 0.74], [s * 24.6, 1.5, 0.88], 0.026, 0.026, 'latao', 8)
    .push(s * 24.6, 1.5, 0.95)
    .medidor(0.16)
    .pop();
  volante(det, 0.26, s * 23.4, 1.6, 1, 0, 1);
  prop
    .cyl(0.05, 0.07, 0.42, 'iron', s * 23.4, 1.42, 0.78, 'y', 10)
    .cyl(0.075, 0.075, 0.12, 'brassD', s * 23.4, 1.6, 0.8, 'z', 12);
  balde(s * 21.2, 0, -5);
  corda(s * 27, 0, 5.2);
  saco(s * 21.3, 0, 4.9, 0.4);
  manometro(s * 19.98, 2.15, 5.4, -s, 0, 0.25);
  manometro(s * 28, 2.05, -5.4, s, 0, 0.27);
  chapinha(13, s * 28, 2.3, 0.15, s, 0, 0.88, 0.26, s > 0 ? 0.0114 : 0.0003);
  if (s < 0) chapinha(12, s * 20, 2.3, -3.7, -s, 0, 0.88, 0.26);
  else chapinha(13, s * 20, 2.45, 4.1, -s, 0, 0.88, 0.26, 0.04);
  chapinha(16, s * 20.45, 1.75, -5.05, s, 0, 0.34, 0.48);
  oleo(s * 20.45, 2.5, -5.05, s, 0);
  vaza(s * 21.9, 3.35, 5.15, 0, -0.4, -0.9, 7, s > 0 ? 0.086 : 0.498, 1.4);
  // respiros e caixa de ar no telhado
  for (const [x, z] of [
    [21.6, 3.8],
    [22, -3],
    [25.6, 3],
  ]) {
    for (let i = 0; i < 4; i++) {
      const c = Math.cos((i * PI) / 2 + 0.6),
        e = Math.sin((i * PI) / 2 + 0.6);
      prop.limb(
        [s * x + c * 0.225, 4.7, z + e * 0.225],
        [s * x + c * 0.34, 4.86, z + e * 0.34],
        0.018,
        0.018,
        'gun',
        6,
      );
    }
    prop.cyl(0.22, 0.26, 0.6, 'verdi', s * x, 4.5, z, 'y', 14).casca(
      [
        [0.4, 0],
        [0.3, 0.16],
        [0.06, 0.3],
        [0, 0.31],
      ],
      0.014,
      'verdi',
      s * x,
      4.8,
      z,
      14,
    );
  }
  prop.rb(1.7, 0.7, 1.1, 'iron', s * 24.2, 4.6, 0).rb(1.8, 0.1, 1.2, 'brass', s * 24.2, 4.95, 0);
  det.box(8.4, 0.16, 0.1, 'brassD', s * 24, 4.22, 6.32).box(8.4, 0.16, 0.1, 'brassD', s * 24, 4.22, -6.32);
}
