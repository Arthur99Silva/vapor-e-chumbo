// Plataforma da estação, com cobertura, relógios, bancos e bagagem.
import {PI, TAU} from '../../nucleo/util.ts';
import {mx} from '../basicas.js';
import {cartaz} from '../cartazes.js';
import {pendente} from '../miudezas.js';
import {det, prop} from '../pinceis.js';
import {brilho, lampada} from '../pose.js';

const S = 26; // parede do fundo

export function estacao() {
  for (let x = -18; x <= 18; x += 6) {
    prop
      .cyl(0.09, 0.11, 3.5, 'verdi', x, 2.68, 22.9, 'y', 10)
      .cyl(0.2, 0.2, 0.25, 'brass', x, 1.06, 22.9)
      .limb([x, 3.6, 22.9], [x - 0.8, 4.38, 22.9], 0.035, 0.035, 'verdi', 6)
      .limb([x, 3.6, 22.9], [x + 0.8, 4.38, 22.9], 0.035, 0.035, 'verdi', 6);
    if (x % 12)
      (brilho(x, 3.9, 24, 1.2, 0xff9a3c),
        lampada(x, 3.7, 24, 42),
        prop
          .cyl(0.04, 0.05, 0.32, 'brassD', x, 4.16, 24, 'y', 10)
          .cyl(0.09, 0.09, 0.22, 'lamp', x, 3.9, 24)
          .casca(
            [
              [0.26, 0],
              [0.1, 0.1],
              [0.02, 0.4],
            ],
            0.01,
            'brassD',
            x,
            4,
            24,
          ));
  }
  prop.box(41, 0.3, 0.06, 'loco', 0, 4.3, 21.97).box(41.1, 0.05, 0.1, 'iron', 0, 4.13, 21.97);
  mx(s => {
    prop
      .box(2, 0.08, 0.5, 'woodL', s * 4, 1.4, 25.3)
      .box(2, 0.5, 0.06, 'woodL', s * 4, 1.75, 25.6)
      .box(0.08, 0.5, 0.5, 'iron', s * 3.1, 1.16, 25.3)
      .box(0.08, 0.5, 0.5, 'iron', s * 4.9, 1.16, 25.3)
      .box(0.06, 0.78, 0.05, 'iron', s * 3.1, 1.6, 25.56)
      .box(0.06, 0.78, 0.05, 'iron', s * 4.9, 1.6, 25.56);
  });
  cartaz(4, 0, 4.02, 21.95, 0, -1, 4.6, 0.86);
  prop.box(4.8, 1, 0.105, 'woodD', 0, 4.02, 22.0075);
  mx(s => {
    prop
      .box(2.14, 3.01, 0.34, 'stone', s * 12, 2.445, S - 0.15)
      .box(2, 0.46, 0.05, 'woodD', s * 12, 3.78, S - 0.471)
      .box(1.7, 0.1, 0.46, 'iron', s * 12, 3.99, S - 0.22);
    cartaz(8, s * 12, 3.78, S - 0.5, 0, -1, 1.9, 0.36);
    prop
      .cyl(0.05, 0.05, 0.5, 'gun', s * 9, 4.2, 23.6, 'y', 8)
      .cyl(0.42, 0.42, 0.22, 'latao', s * 9, 3.6, 23.6, 'x', 28)
      .tor(0.42, 0.04, 'ouro', s * 9 + 0.11, 3.6, 23.6, 'x', TAU, 30)
      .tor(0.42, 0.04, 'ouro', s * 9 - 0.11, 3.6, 23.6, 'x', TAU, 30);
    for (const k of [-1, 1]) cartaz(9, s * 9 + k * 0.125, 3.6, 23.6, k, 0, 0.76, 0.76);
    for (const [x, c, y, rz] of s > 0
      ? [
          [8, 2, 2.72, -0.0176],
          [16, 0, 2.35, -0.005],
        ]
      : [[4, 1, 2.66, -0.0178]])
      cartaz(c, s * x, y, S - 0.012, 0, -1, 0.78, 1.1, rz);
    // carrinho com malas
    prop.box(1.6, 0.08, 0.8, 'woodL', s * 14.6, 1.34, 24.9);
    for (const x of [-0.55, 0.55]) {
      const X = s * 14.6 + x;
      prop.cyl(0.02, 0.02, 0.94, 'gun', X, 1.14, 24.9, 'z', 8);
      for (const z of [-0.42, 0.42]) {
        prop
          .tor(0.165, 0.032, 'black', X, 1.14, 24.9 + z, 'z', TAU, 18)
          .cyl(0.045, 0.045, 0.09, 'brassD', X, 1.14, 24.9 + z, 'z', 12)
          .box(0.05, 0.2, 0.05, 'gun', X, 1.23, 24.9 + z * 0.82);
        for (let i = 0; i < 3; i++) prop.box(0.3, 0.022, 0.02, 'gun', X, 1.14, 24.9 + z, 0, 0, (i * PI) / 3);
      }
    }
    prop
      .rb(0.7, 0.34, 0.5, 'leather', s * 14.4, 1.56, 24.9)
      .rb(0.52, 0.28, 0.42, 'coatB', s * 14.95, 1.53, 24.95)
      .rb(0.6, 0.26, 0.42, 'leatherD', s * 14.45, 1.87, 24.88)
      .rb(0.02, 0.8, 0.02, 'gun', s * 13.85, 1.7, 24.9, 0, 0, s * 0.3);
    for (const x of [-0.18, 0.18]) det.rb(0.04, 0.36, 0.52, 'brassD', s * 14.4 + x, 1.56, 24.9);
  });
  mx(s => {
    pendente(s * 5, 4.38, 23.3, 1.05, 1.2, s < 0);
    for (let x = 0.5; x < 20.4; x += 0.9) det.sph(0.024, 'steel', s * x, 4.3, 21.93, 1, 1, 0.6, 5); // rebites da testeira
  });
  prop.box(43.8, 0.02, 0.13, 'cal', 0, 0.945, 22.56);
  for (let x = -21.5; x < 22; x += 0.9) if (Math.abs(x - 16.42) > 0.3) det.box(0.03, 0.5, 0.04, 'gun', x, 0.5, 22.38);
}
