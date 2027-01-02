// Vagão fechado e vagão-prancha.
import * as THREE from 'three';
import {PI} from '../../nucleo/util.ts';
import {corrente} from '../correntes.js';
import {det, prop} from '../pinceis.js';
import {brilho, lampada} from '../pose.js';
import {volante} from '../valvulas.js';
import {gancho, paraChoque, rodeiros} from './ferrovia.js';

const Y = 0.92, // altura dos engates
  Z = 18.5;

export function vagaoFechado() {
  rodeiros([-13.2, -6.2]);
  // teto abaulado, com três respiros
  {
    const f = new THREE.Shape();
    f.moveTo(-1.53, 3.58);
    f.absarc(0, 1.62, 2.5, PI / 2 + 0.66, PI / 2 - 0.66, true);
    f.lineTo(1.53, 3.58);
    f.closePath();
    const g = new THREE.ExtrudeGeometry(f, {depth: 9.3, bevelEnabled: false, curveSegments: 20});
    g.rotateY(PI / 2);
    prop.add(g, 'verdi', -14.35, 0, 18.5);
    for (let i = 0; i < 9; i++) {
      const x = -14.1 + i * 1.1;
      prop.add(
        new THREE.TorusGeometry(2.51, 0.035, 5, 20, 1.26).rotateZ(PI / 2 - 0.63).rotateY(PI / 2),
        'brassD',
        x,
        1.62,
        18.5,
      );
    }
    for (const x of [-12.4, -9.7, -7])
      prop.cyl(0.17, 0.2, 0.34, 'gun', x, 4.22, 18.5, 'y', 14).casca(
        [
          [0.32, 0],
          [0.22, 0.12],
          [0.05, 0.2],
          [0, 0.205],
        ],
        0.012,
        'gun',
        x,
        4.255,
        18.5,
        14,
      );
    for (const z of [17.05, 19.95]) prop.box(9.4, 0.14, 0.1, 'brass', -9.7, 3.6, z);
  }
  prop
    .cyl(0.05, 0.06, 0.42, 'brassD', -9.7, 3.45, 18.5, 'y', 10)
    .cyl(0.09, 0.09, 0.2, 'lamp', -9.7, 3.16, 18.5)
    .casca(
      [
        [0.2, 0],
        [0.12, 0.1],
        [0.03, 0.5],
      ],
      0.008,
      'brassD',
      -9.7,
      3.25,
      18.5,
    );
  brilho(-9.7, 3.16, 18.5, 1.1, 0xff9a3c);
  lampada(-9.7, 3, 18.5, 17);
  gancho(-5.2, Y, Z, 1);
  paraChoque(-5.2, Y, Z, 1);
  paraChoque(-14.2, Y, Z, -1);
  gancho(-14.2, Y, Z, -1);
  corrente(det, [-14.4, Y - 0.03, Z], [-14.43, 0.3, Z], 0, 1.1);
  for (let x = -14; x < -5; x += 1.1)
    for (const z of [17.07, 19.93])
      if (x < -11.1 || x > -8.3) {
        det.box(0.08, 2.6, 0.05, 'gun', x, 2.3, z);
        for (const y of [1.2, 2.3, 3.4]) det.sph(0.026, 'steel', x, y, z + (z < 18 ? -0.03 : 0.03), 1, 1, 1, 5);
      }
}

export function vagaoPrancha(s) {
  rodeiros([s * 21, s * 27]);
  for (const x of [21, 27])
    for (const z of [17.2, 19.8])
      det.rb(0.7, 0.16, 0.08, 'gun', s * x, 0.82, z).rb(0.4, 0.1, 0.09, 'steel', s * x, 0.7, z);
  for (const x of [20, 28])
    for (const z of [17.9, 19.1])
      prop
        .cyl(0.06, 0.06, 0.3, 'gun', s * (x + (x < 24 ? -0.15 : 0.15)), 0.82, z, 'x', 10)
        .cyl(0.17, 0.17, 0.05, 'iron', s * (x + (x < 24 ? -0.32 : 0.32)), 0.82, z, 'x', 16);
  for (let x = 20.6; x < 28; x += 1.2)
    det.box(0.09, 0.22, 0.06, 'gun', s * x, 0.9, 17.07).box(0.09, 0.22, 0.06, 'gun', s * x, 0.9, 19.93);
  volante(prop, 0.26, s * 28.05, 1.75, 18.5, s, 0, 'iron');
  prop.cyl(0.03, 0.03, 0.96, 'gun', s * 27.93, 1.38, 18.5, 'y', 7);
}
