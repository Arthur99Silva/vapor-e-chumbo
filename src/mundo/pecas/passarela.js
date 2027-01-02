// Passarela de ferro sobre colunas, com uma escada em cada ponta.
import {lerp} from '../../nucleo/util.ts';
import {pipe} from '../basicas.js';
import {corrente} from '../correntes.js';
import {pendente} from '../miudezas.js';
import {det, prop} from '../pinceis.js';

export function passarela(s) {
  const a = s * 12,
    b = s * 14.2;
  for (const q of [-1, 1]) {
    for (const x of [a, b]) {
      // corrimão preso na lateral dos degraus, do primeiro degrau até o guarda-corpo de cima
      const C = z => lerp(1.4, 4.22, (8.375 - z) / 3.375);
      prop
        .sph(0.045, 'latao', x, 1.4, q * 8.375, 1, 1, 1, 8)
        .limb([x, 1.4, q * 8.375], [x, 4.22, q * 5], 0.035, 0.035, 'latao', 7)
        .limb([x, 0.9, q * 8.375], [x, 3.72, q * 5], 0.018, 0.018, 'iron', 7);
      for (const i of [0, 3, 6]) {
        const z = 8.375 - 0.45 * i,
          y = 0.4 * (i + 1);
        prop.cyl(0.025, 0.025, C(z) - y + 0.2, 'iron', x, (C(z) + y - 0.2) / 2, q * z, 'y', 7);
        for (const h of [0.06, 0.16]) prop.sph(0.034, 'iron', x, y - h, q * z, 1, 1, 1, 6);
      }
    }
  }
  for (const z of [-4.4, 0, 4.4])
    for (const x of [a, b])
      prop.cyl(0.1, 0.1, 3.1, 'iron', x, 1.55, z, 'y', 10).cyl(0.18, 0.18, 0.2, 'brassD', x, 0.1, z);
  for (const z of [-2.2, 2.2]) prop.box(2.2, 0.16, 0.12, 'brassD', (a + b) / 2, 3, z);
  pipe(
    [
      [s * 13.1, 2.9, -5],
      [s * 13.1, 2.9, 5],
    ],
    0.1,
  );
  pendente(s * 12.5, 3.05, 3.1, 0.5, 1.1, s > 0);
  pendente(s * 13.7, 3.05, -2.9, 0.42, 1.1, true);
  corrente(det, [s * 12.2, 3.06, -4.2], [s * 12.2, 3.06, -0.4], 0.42, 1.3, 'iron');
  for (const [x, k] of [
    [12, -1],
    [14.2, 1],
  ])
    for (let z = -4.7; z < 4.9; z += 0.62) det.sph(0.024, 'steel', s * (x + k * 0.012), 3.15, z, 0.6, 1, 1, 5);
}
