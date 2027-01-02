// Peças soltas do pátio: barricada, muro, carga e respiros.
import * as THREE from 'three';
import {semeia, sr} from '../../nucleo/sorteio.js';
import {det, prop} from '../pinceis.js';
import {vapor} from '../pose.js';
import {volante} from '../valvulas.js';

// Tubo de vapor deitado, com um registro em pé e um manômetro.
export function barricadaDeTubo(s) {
  prop.cyl(0.62, 0.62, 5, 'copper', s * 23.6, 0.62, -11.4, 'x', 22);
  for (const x of [21.2, 23.6, 26]) prop.cyl(0.72, 0.72, 0.22, 'brassD', s * x, 0.62, -11.4, 'x', 22);
  prop
    .tor(0.34, 0.045, 'iron', s * 23, 1.5, -11.4, 'y')
    .box(0.66, 0.035, 0.05, 'iron', s * 23, 1.5, -11.4)
    .box(0.05, 0.035, 0.66, 'iron', s * 23, 1.5, -11.4)
    .cyl(0.085, 0.085, 0.08, 'brassD', s * 23, 1.51, -11.4, 'y', 12)
    .cyl(0.12, 0.14, 0.08, 'brassD', s * 23, 1.25, -11.4, 'y', 12)
    .cyl(0.05, 0.05, 0.4, 'iron', s * 23, 1.35, -11.4);
  volante(det, 0.24, s * 21, 0.62, -10.75, 0, 1);
  for (let i = 0; i < 12; i++)
    for (const x of [21.2, 23.6, 26])
      det.sph(
        0.035,
        'steel',
        s * (x + 0.1),
        0.62 + Math.cos(i * 0.5236) * 0.67,
        -11.4 + Math.sin(i * 0.5236) * 0.67,
        1,
        1,
        1,
        5,
      );
  det
    .limb([s * 24.3, 1.1, -11.1], [s * 24.3, 1.35, -10.98], 0.024, 0.024, 'latao', 8)
    .cyl(0.05, 0.05, 0.04, 'brassD', s * 24.3, 1.15, -11.07, 'y', 8)
    .push(s * 24.3, 1.36, -10.95, -0.3)
    .medidor(0.13)
    .pop();
}

// Pilastras do muro; os tijolos estão no corpo da peça.
export function muro({comp}) {
  for (let z = 1; z < comp; z += 2.3)
    prop.box(0.9, 0.24, 0.3, 'stone', 0, 0.12, z).box(0.78, 2.9, 0.22, 'stone', 0, 1.45, z);
}

export function pilhaDeTubos(s) {
  for (const [y, L] of [
    [0, 4],
    [1, 3],
    [2, 2],
  ])
    for (let i = 0; i < L; i++)
      prop
        .cyl(0.17, 0.17, 3.4, y % 2 ? 'copper' : 'verdi', s * 38, 0.18 + y * 0.3, -21 + (i - L / 2) * 0.36, 'x', 14)
        .cyl(0.2, 0.2, 0.06, 'brassD', s * 36.35, 0.18 + y * 0.3, -21 + (i - L / 2) * 0.36, 'x', 14);
}

/** Disco de ferro no chão de onde sobe vapor. */
export function respiro() {
  prop.cyl(0.5, 0.5, 0.04, 'iron', 0, 0.02, 0);
  vapor(0, 0.1, 0, 0.7, 0.5);
}

/** Bocal no topo de um tanque. */
export function suspiro() {
  prop.cyl(0.1, 0.12, 0.7, 'iron', 0, 0.35, 0, 'y', 14).cyl(0.16, 0.16, 0.06, 'brassD', 0, 0.69, 0, 'y', 14);
  vapor(0, 0.7, 0, 0.8, 0.7);
}

/** Carvão caído. */
export function carvao(s, {n, semente}) {
  semeia(semente);
  for (let i = 0; i < n; i++)
    det.add(
      new THREE.IcosahedronGeometry(sr(0.035, 0.1), 0),
      'soot',
      s * sr(-0.5, 0.5),
      0.04,
      sr(-0.3, 0.3),
      sr(3),
      sr(3),
      0,
    );
}
