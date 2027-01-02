// Locomotiva a vapor com o tênder de carvão. Desenhada sobre a linha: o eixo dela é z = 18,5 e a frente aponta para −x.
import * as THREE from 'three';
import {PI, TAU} from '../../nucleo/util.ts';
import {semeia, sr} from '../../nucleo/sorteio.js';
import {corrente} from '../correntes.js';
import {det, prop} from '../pinceis.js';
import {brilho, vapor} from '../pose.js';
import {gancho, paraChoque, rodeiros} from './ferrovia.js';

const Y = 0.92, // altura dos engates
  Z0 = 18.5;

function corpo() {
  rodeiros([2.1, 3.7, 5.3], 0.75, 0.72);
  rodeiros([0.6, 7.1, 8.4], 0.5, 0.45);
  prop
    .rb(10.4, 0.42, 2.5, 'iron', 4.7, 1.16, 18.5)
    .cyl(1.02, 1.02, 6.2, 'verdi', 3.5, 2.35, 18.5, 'x', 28)
    .cyl(1.1, 1.1, 0.9, 'gun', 0.1, 2.35, 18.5, 'x', 28)
    .cyl(0.95, 1.05, 0.12, 'brass', -0.4, 2.35, 18.5, 'x', 28)
    .cyl(0.3, 0.3, 0.1, 'brassD', -0.48, 2.35, 18.5, 'x', 16);
  for (const x of [0.6, 2.2, 3.8, 5.4, 6.5]) prop.cyl(1.05, 1.05, 0.07, 'latao', x, 2.35, 18.5, 'x', 28);
  prop
    .lathe(
      [
        [0.3, 0],
        [0.26, 0.9],
        [0.5, 1.3],
        [0.52, 1.5],
        [0.34, 1.42],
        [0.3, 1.16],
      ],
      'latao',
      0.6,
      3.2,
      18.5,
    )
    .cyl(0.31, 0.31, 0.02, 'black', 0.6, 4.37, 18.5, 'y', 18)
    .dome(0.42, 'latao', 2.8, 3.25, 18.5, 1.1)
    .dome(0.36, 'loco', 4.6, 3.25, 18.5, 1.1)
    .cyl(0.24, 0.24, 0.4, 'lamp', -0.6, 3.3, 18.5, 'x', 14)
    .cyl(0.28, 0.28, 0.34, 'latao', -0.38, 3.3, 18.5, 'x', 14);
  brilho(-0.9, 3.3, 18.5, 2, 0xffc070);
  vapor(0.6, 4.7, 18.5, 0.9, 1.1);
  vapor(1, 0.5, 16.8, 0.8, 0.4);
  prop
    .lathe(
      [
        [1.2, 0],
        [0.8, 0.3],
        [0.1, 1.1],
        [0, 1.1],
      ],
      'gun',
      -1.4,
      0.1,
      18.5,
      'y',
      4,
      0.6,
      1,
    )
    .tube(
      [
        [1, 3, 17.4],
        [3, 3.05, 17.35],
        [6.6, 3.05, 17.35],
      ],
      0.05,
      'brass',
    )
    .tube(
      [
        [1, 3, 19.6],
        [3, 3.05, 19.65],
        [6.6, 3.05, 19.65],
      ],
      0.05,
      'brass',
    );
  for (const n of [-1, 1])
    prop
      .sph(0.062, 'brassD', 1, 3, 18.5 + n * 1.1, 1, 1, 1, 10)
      .sph(0.062, 'brassD', 6.6, 3.05, 18.5 + n * 1.15, 1, 1, 1, 10);
  for (const z of [17.45, 19.55])
    prop.box(4.6, 0.14, 0.1, 'steel', 3.6, 0.72, z).rb(1.1, 0.55, 0.5, 'brass', 0.6, 0.9, z);
  for (const n of [-1, 1]) {
    const Z = d => 18.5 + n * d;
    for (const x of [1.3, 3, 4.7, 6.4])
      prop
        .limb([x, 2.97, Z(0.76)], [x, x < 2 ? 3.01 : 3.05, Z(x < 2 ? 1.105 : 1.15)], 0.026, 0.026, 'brass', 7)
        .cyl(0.065, 0.065, 0.03, 'brassD', x, 2.99, Z(0.8), 'z', 10); // suportes do corrimão na caldeira
    for (const x of [2.1, 3.7, 5.3])
      prop
        .cyl(0.085, 0.085, 0.26, 'steel', x, 0.75, Z(0.97), 'z', 12)
        .cyl(0.06, 0.06, 0.58, 'steel', x, 0.55, Z(1.15), 'z', 12);
    prop
      .limb([2.1, 0.55, Z(1.42)], [2.1, 0.8, Z(1.43)], 0.05, 0.05, 'steel', 8)
      .cyl(0.12, 0.12, 0.34, 'gun', 0.6, 0.95, Z(1.36), 'z', 14);
  } // eixos e pinos que ligam as bielas às rodas
  prop.rb(0.2, 0.36, 2.35, 'iron', -0.56, 1.08, 18.5);
  for (const z of [17.8, 19.2]) prop.cyl(0.065, 0.065, 0.5, 'gun', -0.72, 0.97, z, 'x', 10);
  prop.box(2.4, 0.12, 2.7, 'verdi', 8.3, 1.4, 18.5);
  for (const z of [17.25, 19.75])
    prop
      .box(2.3, 1.1, 0.1, 'verdi', 8.3, 2, z)
      .box(0.14, 1.3, 0.12, 'brass', 7.2, 3.1, z)
      .box(0.14, 1.3, 0.12, 'brass', 9.4, 3.1, z);
  prop
    .casca(
      [
        [1.8, 0],
        [1.73, 0.1],
        [1.56, 0.2],
        [1.25, 0.29],
        [0.85, 0.355],
        [0.42, 0.39],
        [0, 0.4],
      ],
      0.04,
      'verdi',
      8.3,
      3.7,
      18.5,
      36,
      0.85,
      0.95,
    )
    .box(2.36, 0.07, 2.66, 'verdi', 8.3, 3.7, 18.5)
    .box(0.1, 2.4, 2.6, 'verdi', 7.15, 2.5, 18.5);
  for (const x of [7.75, 8.3, 8.85]) prop.box(0.07, 0.07, 2.5, 'iron', x, 3.64, 18.5);
  prop.medidor(0.2, 7.25, 2.7, 18.2, 0, PI / 2).medidor(0.15, 7.234, 2.75, 18.75, 0, PI / 2);
}

// bielas, rebites, apito, para-choques e placa
function ferragens() {
  for (const z of [17.12, 19.88]) {
    const n = z < 18 ? -1 : 1;
    prop
      .box(3.6, 0.13, 0.06, 'steel', 3.7, 0.55, z + n * 0.02)
      .box(2.2, 0.1, 0.06, 'steel', 1.6, 0.78, z + n * 0.06, 0, 0, 0.06);
    for (const x of [2.1, 3.7, 5.3]) det.cyl(0.1, 0.1, 0.12, 'brass', x, 0.55, z + n * 0.04, 'z', 14);
    det
      .cyl(0.16, 0.16, 0.1, 'brass', 0.6, 0.95, z + n * 0.16, 'z', 18)
      .cyl(0.07, 0.07, 1.06, 'steel', 1.12, 0.95, z + n * 0.02, 'x', 10)
      .rb(0.18, 0.3, 0.13, 'gun', 1.64, 0.86, z + n * 0.03, 0, 0, 0, 0.02);
    for (let i = 0; i < 26; i++) det.sph(0.026, 'steel', -0.4 + i * 0.4, 1.3, z - n * 0.13, 1, 1, 0.6, 5);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    det.sph(0.035, 'steel', -0.47, 2.35 + Math.cos(a) * 0.84, 18.5 + Math.sin(a) * 0.84, 1, 1, 1, 6);
  }
  det.box(0.05, 0.1, 1.5, 'steel', -0.5, 2.35, 18.5).tor(0.2, 0.025, 'brass', -0.56, 2.35, 18.5, 'x', TAU, 18);
  prop
    .cyl(0.05, 0.05, 0.4, 'brass', 6.2, 3.5, 18.3, 'y', 10)
    .dome(0.08, 'brass', 6.2, 3.645, 18.3, 1)
    .cyl(0.05, 0.05, 0.3, 'brass', 6.2, 3.45, 18.7, 'y', 10)
    .dome(0.08, 'brass', 6.2, 3.545, 18.7, 1);
  for (const z of [17.8, 19.2])
    prop.cyl(0.09, 0.09, 0.36, 'gun', -1.05, 0.95, z, 'x', 12).cyl(0.24, 0.24, 0.06, 'iron', -1.26, 0.95, z, 'x', 20);
  for (const z of [17.222, 19.778])
    det
      .push(8.3, 2.05, z, 0, z < 18 ? PI : 0)
      .rb(0.62, 0.24, 0.04, 'latao', 0, 0, 0.04)
      .rb(0.56, 0.18, 0.02, 'black', 0, 0, 0.062)
      .box(0.34, 0.08, 0.012, 'latao', 0, 0, 0.074)
      .pop();
}

function tender() {
  semeia(4242);
  rodeiros([11, 13.4]);
  for (let i = 0; i < 46; i++)
    prop.add(
      new THREE.IcosahedronGeometry(sr(0.14, 0.3), 0),
      'soot',
      sr(10.6, 13.7),
      2.3 + sr(0.16),
      sr(17.5, 19.5),
      sr(3),
      sr(3),
      0,
    );
}

export function locomotiva() {
  corpo();
  ferragens();
  tender();
  prop.limb([-1.3, 1.12, Z0], [-1.92, 0.86, Z0], 0.05, 0.04, 'gun', 8);
  det.tor(0.06, 0.022, 'steel', -1.97, 0.84, Z0, 'z', TAU, 14);
  gancho(9.52, 1, Z0, 1);
  gancho(10.3, 1, Z0, -1);
  corrente(det, [9.72, 0.98, Z0], [10.1, 0.98, Z0], 0.1, 1.05);
  for (const z of [-0.62, 0.62]) {
    det.tor(0.03, 0.01, 'steel', 9.55, 1.12, Z0 + z * 1.3, 'z', TAU, 10);
    corrente(det, [9.56, 1.1, Z0 + z * 1.3], [10.29, 1.1, Z0 + z * 1.3], 0.26, 0.6);
  }
  paraChoque(14, Y, Z0, 1);
  gancho(14, Y, Z0, 1);
  corrente(det, [14.2, Y - 0.03, Z0], [14.23, 0.3, Z0], 0, 1.1);
}
