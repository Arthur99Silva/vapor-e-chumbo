// Carruagem a vapor.
import * as THREE from 'three';
import {PI, TAU} from '../nucleo/util.ts';
import {addBox} from '../regras/colisao.ts';
import {luz} from '../render/lampadas.js';
import {glows, vents} from './pontos.js';
import {prop} from './pecas.js';
import {det} from './engrenagens.js';

/* Carruagem a vapor: caldeira deitada na frente, banco do condutor e cabine de coche atrás. +x é a frente. */
export function carruagem(x, z, s) {
  const cor = s > 0 ? [0x1f4034, 0.35, 0.34] : [0x6b1e16, 0.3, 0.36],
    fri = s > 0 ? [0xb98f42, 0.9, 0.34] : [0xc09a52, 0.9, 0.34],
    raio = s > 0 ? [0x8d3322, 0.05, 0.5] : [0x2c2620, 0.1, 0.5],
    p = prop,
    d = det,
    rot = s > 0 ? 0 : PI;
  p.push(x, 0, z, 0, rot);
  d.push(x, 0, z, 0, rot);
  const roda = (X, q, r, n) => {
      const Z = q * 0.78;
      p.tor(r - 0.028, 0.034, raio, X, r, Z, 'z', TAU, 34)
        .tor(r, 0.018, 'steel', X, r, Z - 0.02, 'z', TAU, 34)
        .tor(r, 0.018, 'steel', X, r, Z + 0.02, 'z', TAU, 34);
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * TAU,
          c = Math.cos(a),
          e = Math.sin(a);
        p.limb(
          [X + c * 0.07, r + e * 0.07, Z + q * 0.035],
          [X + c * (r - 0.04), r + e * (r - 0.04), Z],
          0.024,
          0.016,
          raio,
          7,
        );
      }
      p.cyl(0.095, 0.11, 0.17, 'gun', X, r, Z, 'z', 18)
        .cyl(0.062, 0.075, 0.1, 'latao', X, r, Z + q * 0.12, 'z', 16)
        .sph(0.05, 'latao', X, r, Z + q * 0.17, 1, 1, 0.6, 12);
      for (let i = 0; i < 6; i++)
        d.sph(
          0.012,
          'steel',
          X + Math.cos(i * 1.047) * 0.085,
          r + Math.sin(i * 1.047) * 0.085,
          Z + q * 0.092,
          1,
          1,
          0.7,
          5,
        );
    },
    para = (X, Y, r, a0, a1, q) => {
      const f = new THREE.Shape();
      f.absarc(0, 0, r + 0.025, a0, a1, false);
      f.absarc(0, 0, r, a1, a0, true);
      f.closePath();
      p.add(
        new THREE.ExtrudeGeometry(f, {depth: 0.32, bevelEnabled: false, curveSegments: 16}),
        cor,
        X,
        Y,
        q * 0.75 - 0.16,
      );
      d.push(X, Y, q * 0.91, 0, 0, a0)
        .tor(r + 0.013, 0.014, fri, 0, 0, 0, 'z', a1 - a0, 26)
        .pop();
      for (const k of X > 0 ? [-0.3, 0.3] : [0.45])
        p.limb(
          [X + k, 0.76, q * 0.46],
          [X + k, Y + Math.sqrt(r * r - k * k) + 0.012, q * 0.66],
          0.016,
          0.016,
          'gun',
          6,
        );
    },
    mola = (X, Y, q, l) => {
      for (let i = 0; i < 4; i++) {
        const w = l * (1 - i * 0.2);
        p.tube(
          [
            [X - w, Y + 0.1 - i * 0.016, q],
            [X, Y - 0.02 - i * 0.018, q],
            [X + w, Y + 0.1 - i * 0.016, q],
          ],
          0.013,
          'gun',
          10,
          4,
        );
      }
      p.rb(0.07, 0.12, 0.07, 'gun', X, Y - 0.03, q, 0, 0, 0, 0.01);
    };
  // chassi, eixos, molas e rodas
  for (const q of [-1, 1]) {
    p.rb(3.62, 0.1, 0.07, 'gun', 0.02, 0.74, q * 0.44, 0, 0, 0, 0.012);
    roda(-1.12, q, 0.66, 14);
    roda(1.22, q, 0.5, 12);
    para(-1.12, 0.66, 0.74, 0.5, 2.75, q);
    para(1.22, 0.5, 0.575, 0.35, 2.5, q);
    mola(-1.12, 0.62, q * 0.56, 0.46);
    mola(1.22, 0.56, q * 0.56, 0.36);
    // cilindro, haste e biela até a roda traseira
    p.cyl(0.115, 0.115, 0.46, 'gun', 0.62, 0.64, q * 0.62, 'x', 20)
      .cyl(0.128, 0.128, 0.05, 'latao', 0.4, 0.64, q * 0.62, 'x', 20)
      .cyl(0.128, 0.128, 0.05, 'latao', 0.84, 0.64, q * 0.62, 'x', 20)
      .cyl(0.024, 0.024, 0.5, 'steel', 0.15, 0.64, q * 0.62, 'x', 10)
      .rb(0.1, 0.11, 0.08, 'gun', -0.06, 0.64, q * 0.62, 0, 0, 0, 0.012)
      .limb([-0.06, 0.64, q * 0.68], [-0.86, 0.8, q * 0.72], 0.026, 0.032, 'steel', 8)
      .limb([-1.12, 0.66, q * 0.72], [-0.84, 0.81, q * 0.72], 0.045, 0.034, 'gun', 8)
      .cyl(0.04, 0.04, 0.07, 'latao', -0.86, 0.8, q * 0.72, 'z', 12)
      .tube(
        [
          [0.62, 0.76, q * 0.62],
          [0.66, 0.98, q * 0.52],
          [0.98, 1.08, q * 0.4],
        ],
        0.026,
        'cobre',
        12,
        7,
      );
    for (let i = 0; i < 6; i++)
      for (const X of [0.373, 0.867])
        d.sph(
          0.011,
          'steel',
          X,
          0.64 + Math.cos(i * 1.047) * 0.098,
          q * 0.62 + Math.sin(i * 1.047) * 0.098,
          0.7,
          1,
          1,
          5,
        );
    p.rb(0.66, 0.035, 0.26, 'gun', 0.42, 0.5, q * 0.8, 0, 0, 0, 0.01)
      .limb([0.18, 0.5, q * 0.74], [0.18, 0.74, q * 0.46], 0.014, 0.014, 'gun', 6)
      .limb([0.66, 0.5, q * 0.74], [0.66, 0.74, q * 0.46], 0.014, 0.014, 'gun', 6);
    for (let i = 0; i < 5; i++) d.box(0.6, 0.008, 0.02, 'steel', 0.42, 0.521, q * 0.8 - 0.09 + i * 0.045);
  }
  for (const X of [-1.12, 1.22]) p.cyl(0.036, 0.036, 1.5, 'steel', X, X < 0 ? 0.66 : 0.5, 0, 'z', 10);
  for (const X of [-1.7, -0.5, 0.3, 1.0, 1.78]) p.rb(0.08, 0.08, 0.9, 'gun', X, 0.74, 0, 0, 0, 0, 0.01);
  p.cyl(0.17, 0.17, 1.0, 'cobre', -0.42, 0.56, 0, 'x', 20)
    .cyl(0.18, 0.18, 0.035, 'latao', -0.75, 0.56, 0, 'x', 20)
    .cyl(0.18, 0.18, 0.035, 'latao', -0.1, 0.56, 0, 'x', 20);
  // cabine: perfil de coche com barriga curva, moldura e janelas
  {
    const f = new THREE.Shape();
    f.moveTo(-1.74, 1.28);
    f.bezierCurveTo(-1.72, 1.0, -1.5, 0.84, -1.2, 0.82);
    f.lineTo(-0.34, 0.82);
    f.bezierCurveTo(-0.12, 0.83, -0.02, 0.96, 0, 1.18);
    f.lineTo(0.02, 2.12);
    f.lineTo(-1.8, 2.12);
    f.closePath();
    p.add(
      new THREE.ExtrudeGeometry(f, {
        depth: 1.12,
        bevelEnabled: true,
        bevelSize: 0.03,
        bevelThickness: 0.035,
        bevelSegments: 2,
        curveSegments: 10,
      }),
      cor,
      0,
      0,
      -0.56,
    );
    for (const q of [-1, 1]) {
      const Z = q * 0.6;
      d.tube(
        [
          [-1.7, 1.3, Z],
          [-1.62, 1.04, Z],
          [-1.2, 0.9, Z],
          [-0.34, 0.9, Z],
          [-0.1, 1.02, Z],
          [-0.06, 1.3, Z],
        ],
        0.011,
        fri,
        26,
        5,
      ).limb([-1.7, 1.3, Z], [-0.06, 1.3, Z], 0.011, 0.011, fri, 5);
      for (const X of [-1.18, -0.62]) d.limb([X, 0.9, Z], [X, 2.08, Z], 0.008, 0.008, 'black', 5);
      for (const [X, w] of [
        [-1.45, 0.4],
        [-0.9, 0.42],
        [-0.33, 0.4],
      ]) {
        p.rb(w, 0.52, 0.02, 'vidro', X, 1.7, q * 0.594, 0, 0, 0, 0.006);
        for (const [a, b, l, h] of [
          [0, 0.27, w + 0.06, 0.035],
          [0, -0.27, w + 0.06, 0.035],
          [w / 2 + 0.012, 0, 0.03, 0.56],
          [-w / 2 - 0.012, 0, 0.03, 0.56],
        ])
          p.rb(l, h, 0.03, fri, X + a, 1.7 + b, q * 0.606, 0, 0, 0, 0.006);
        d.rb(w * 0.42, 0.5, 0.012, [0x5a1c18, 0, 0.9, -2], X - w * 0.27, 1.7, q * 0.603, 0, 0, 0, 0.004);
      }
      d.limb([-0.7, 1.22, q * 0.615], [-0.7, 1.22, q * 0.65], 0.01, 0.01, 'latao', 6).limb(
        [-0.74, 1.22, q * 0.65],
        [-0.62, 1.22, q * 0.65],
        0.011,
        0.011,
        'latao',
        6,
      );
      for (const y of [1.0, 1.35, 1.95]) d.cyl(0.014, 0.014, 0.07, 'latao', -1.18, y, q * 0.61, 'y', 8);
      // lampiões de coche
      p.limb([0.05, 1.72, q * 0.58], [0.12, 1.72, q * 0.74], 0.013, 0.013, 'latao', 6)
        .rb(0.13, 0.22, 0.13, 'gun', 0.13, 1.76, q * 0.77, 0, 0, 0, 0.012)
        .rb(0.1, 0.15, 0.137, 'lamp', 0.13, 1.76, q * 0.77, 0, 0, 0, 0.01)
        .rb(0.137, 0.15, 0.1, 'lamp', 0.13, 1.76, q * 0.77, 0, 0, 0, 0.01)
        .lathe(
          [
            [0, 0],
            [0.1, 0],
            [0.07, 0.05],
            [0.03, 0.07],
            [0.035, 0.12],
            [0, 0.14],
          ],
          'latao',
          0.13,
          1.855,
          q * 0.77,
          'y',
          12,
        )
        .lathe(
          [
            [0, -0.09],
            [0.03, -0.07],
            [0.045, 0],
          ],
          'latao',
          0.13,
          1.64,
          q * 0.77,
          'y',
          12,
        );
    }
  }
  // teto, grade e bagagem
  {
    const f = new THREE.Shape();
    f.moveTo(-0.74, 0);
    f.quadraticCurveTo(0, 0.16, 0.74, 0);
    f.lineTo(0.74, -0.05);
    f.lineTo(-0.74, -0.05);
    f.closePath();
    const g = new THREE.ExtrudeGeometry(f, {depth: 2.06, bevelEnabled: false, curveSegments: 12});
    g.rotateY(PI / 2);
    p.add(g, 'black', -1.92, 2.2, 0);
    for (const q of [-1, 1]) {
      d.limb([-1.92, 2.19, q * 0.745], [0.14, 2.19, q * 0.745], 0.016, 0.016, fri, 6);
      p.limb([-1.75, 2.42, q * 0.56], [-0.1, 2.42, q * 0.56], 0.014, 0.014, 'latao', 6);
      for (let i = 0; i < 5; i++)
        p.limb([-1.75 + i * 0.4125, 2.21, q * 0.56], [-1.75 + i * 0.4125, 2.42, q * 0.56], 0.011, 0.011, 'latao', 6);
    }
    for (const X of [-1.75, -0.1]) p.limb([X, 2.42, -0.56], [X, 2.42, 0.56], 0.014, 0.014, 'latao', 6);
  }
  p.rb(0.78, 0.3, 0.5, 'leather', -1.3, 2.42, -0.18, 0, 0.06, 0, 0.03)
    .rb(0.56, 0.24, 0.4, [0x3d2a22, 0, 0.7, -3], -0.55, 2.38, 0.14, 0, -0.12, 0, 0.03)
    .cyl(0.13, 0.13, 0.7, 'la', -1.32, 2.39, 0.33, 'x', 14);
  for (const X of [-1.52, -1.08]) d.rb(0.045, 0.31, 0.515, 'leatherD', X, 2.42, -0.18, 0, 0.06, 0, 0.01);
  for (const X of [-1.5, -1.12]) d.tor(0.133, 0.012, 'leatherD', X, 2.39, 0.33, 'x', TAU, 14);
  for (const X of [-0.7, -0.42]) d.rb(0.04, 0.25, 0.415, 'black', X, 2.38, 0.14, 0, -0.12, 0, 0.01);
  // posto do condutor: banco capitonê, assoalho, painel, volante e alavancas
  p.rb(1.02, 0.06, 1.12, 'woodD', 0.5, 0.83, 0, 0, 0, 0, 0.01)
    .rb(0.44, 0.3, 1.06, cor, 0.24, 1.0, 0, 0, 0, 0, 0.03)
    .rb(0.47, 0.13, 1.06, 'leather', 0.25, 1.2, 0, 0, 0, 0, 0.05);
  for (let i = 0; i < 5; i++)
    for (let k = 0; k < 2; k++)
      p.rb(0.1, 0.22, 0.205, 'leather', 0.055, 1.38 + k * 0.215, -0.42 + i * 0.21, 0, 0, 0.06, 0.045);
  {
    const f = new THREE.Shape();
    f.moveTo(0.98, 0.84);
    f.bezierCurveTo(1.0, 1.12, 0.92, 1.22, 0.86, 1.36);
    f.lineTo(0.9, 1.375);
    f.bezierCurveTo(0.97, 1.23, 1.05, 1.12, 1.03, 0.84);
    f.closePath();
    p.add(new THREE.ExtrudeGeometry(f, {depth: 1.08, bevelEnabled: false, curveSegments: 8}), cor, 0, 0, -0.54);
  }
  d.limb([0.88, 1.37, -0.54], [0.88, 1.37, 0.54], 0.015, 0.015, fri, 6);
  p.limb([0.86, 0.86, -0.24], [0.6, 1.45, -0.24], 0.018, 0.018, 'latao', 8);
  p.push(0.6, 1.45, -0.24, 0, 0, 0.42)
    .tor(0.17, 0.016, 'wood', 0, 0, 0, 'y', TAU, 26)
    .cyl(0.035, 0.035, 0.04, 'latao', 0, 0, 0, 'y', 12);
  for (let i = 0; i < 4; i++)
    p.limb([0, 0, 0], [Math.cos(i * 1.571) * 0.165, 0, Math.sin(i * 1.571) * 0.165], 0.009, 0.009, 'latao', 6);
  p.pop();
  for (const [Z, a] of [
    [0.12, 0.1],
    [0.22, -0.12],
    [0.4, 0.2],
  ]) {
    p.limb([0.72, 0.85, Z], [0.72 - Math.sin(a) * 0.5, 1.35, Z], 0.011, 0.011, 'steel', 6).sph(
      0.026,
      Z > 0.3 ? 'red' : 'black',
      0.72 - Math.sin(a) * 0.5,
      1.36,
      Z,
      1,
      1,
      1,
      8,
    );
  }
  for (const Z of [0.05, 0.27])
    d.push(0.9, 1.2, Z, 0.1, -PI / 2)
      .medidor(0.075)
      .pop();
  // caldeira, chaminé, domo e faróis
  p.cyl(0.37, 0.37, 0.86, 'cobre', 1.42, 1.16, 0, 'x', 30)
    .cyl(0.385, 0.385, 0.1, 'gun', 1.86, 1.16, 0, 'x', 30)
    .lathe(
      [
        [0.36, 0],
        [0.34, 0.035],
        [0.2, 0.075],
        [0, 0.09],
      ],
      'gun',
      1.91,
      1.16,
      0,
      'x',
      30,
    )
    .cyl(0.05, 0.05, 0.05, 'latao', 2.0, 1.16, 0, 'x', 12)
    .box(0.02, 0.03, 0.3, 'steel', 2.02, 1.16, 0, 0.5)
    .rb(0.7, 0.26, 0.5, 'gun', 1.4, 0.88, 0, 0, 0, 0, 0.04);
  for (const X of [1.02, 1.28, 1.56, 1.78]) p.cyl(0.38, 0.38, 0.04, 'latao', X, 1.16, 0, 'x', 30);
  for (let i = 0; i < 14; i++)
    d.sph(
      0.013,
      'steel',
      1.915,
      1.16 + Math.cos((i / 14) * TAU) * 0.352,
      Math.sin((i / 14) * TAU) * 0.352,
      0.7,
      1,
      1,
      5,
    );
  p.lathe(
    [
      [0.15, 0],
      [0.11, 0.04],
      [0.085, 0.1],
      [0.078, 0.62],
      [0.1, 0.68],
      [0.16, 0.9],
      [0.17, 0.93],
      [0.14, 0.95],
      [0.1, 0.92],
      [0.085, 0.72],
    ],
    'gun',
    1.66,
    1.48,
    0,
    'y',
    20,
  )
    .cyl(0.088, 0.088, 0.01, 'black', 1.66, 2.21, 0, 'y', 14)
    .cyl(0.092, 0.092, 0.035, 'latao', 1.66, 1.76, 0, 'y', 18)
    .cyl(0.092, 0.092, 0.035, 'latao', 1.66, 2.06, 0, 'y', 18)
    .cyl(0.13, 0.14, 0.12, 'latao', 1.26, 1.55, 0, 'y', 20)
    .dome(0.13, 'latao', 1.26, 1.61, 0, 0.85)
    .cyl(0.018, 0.018, 0.12, 'latao', 1.26, 1.76, 0, 'y', 8)
    .sph(0.03, 'latao', 1.26, 1.83, 0, 1, 1, 1, 8)
    .tube(
      [
        [1.26, 1.6, 0.1],
        [1.2, 1.62, 0.3],
        [1.05, 1.4, 0.38],
        [1.02, 1.05, 0.4],
      ],
      0.02,
      'cobre',
      14,
      7,
    )
    .tube(
      [
        [1.5, 1.53, -0.04],
        [1.4, 1.64, -0.14],
        [1.16, 1.52, -0.28],
        [0.98, 1.3, -0.3],
      ],
      0.015,
      'cobre',
      14,
      6,
    );
  for (const q of [-1, 1]) {
    p.limb([1.7, 1.0, q * 0.28], [1.82, 1.2, q * 0.56], 0.018, 0.018, 'gun', 7)
      .lathe(
        [
          [0, -0.13],
          [0.06, -0.12],
          [0.1, -0.05],
          [0.12, 0.05],
          [0.135, 0.08],
          [0.125, 0.1],
          [0.11, 0.08],
          [0.1, 0.055],
        ],
        'latao',
        1.84,
        1.24,
        q * 0.57,
        'x',
        18,
      )
      .cyl(0.108, 0.108, 0.02, 'lamp', 1.9, 1.24, q * 0.57, 'x', 18)
      .lathe(
        [
          [0, 0],
          [0.05, 0],
          [0.035, 0.04],
          [0.045, 0.07],
          [0, 0.09],
        ],
        'latao',
        1.83,
        1.35,
        q * 0.57,
        'y',
        10,
      );
    d.tor(0.115, 0.012, 'latao', 1.925, 1.24, q * 0.57, 'x', TAU, 18).box(
      0.012,
      0.21,
      0.012,
      'latao',
      1.925,
      1.24,
      q * 0.57,
    );
  }
  // para-choque dianteiro, estribo e lanterna traseira
  p.limb([1.98, 0.74, -0.6], [1.98, 0.74, 0.6], 0.032, 0.032, 'steel', 8);
  for (const q of [-1, 1])
    p.limb([1.78, 0.74, q * 0.44], [1.98, 0.74, q * 0.44], 0.024, 0.024, 'gun', 7).rb(
      0.09,
      0.1,
      0.09,
      'red',
      -1.755,
      1.12,
      q * 0.46,
      0,
      0,
      0,
      0.015,
    );
  p.rb(0.38, 0.05, 1.0, 'gun', -1.94, 0.74, 0, 0, 0, 0, 0.012).rb(
    0.26,
    0.3,
    0.8,
    'leatherD',
    -1.99,
    0.92,
    0,
    0,
    0,
    0,
    0.03,
  );
  for (const Z of [-0.22, 0.22]) d.rb(0.275, 0.31, 0.045, 'leather', -1.99, 0.92, Z, 0, 0, 0, 0.01);
  p.pop();
  d.pop();
  addBox(x - 2.05, 0, z - 0.92, x + 2.05, 2.25, z + 0.92, 'metal');
  for (const q of [-1, 1]) glows.push([x + s * 1.95, 1.24, z + q * 0.57, 0.85, 0xffb868]);
  luz(x + s * 2.35, 1.24, z, 15);
  for (const q of [-1, 1]) glows.push([x + s * 0.13, 1.76, z + q * 0.8, 0.5, 0xffa850]);
  vents.push([x + s * 1.66, 2.5, z, 0.35, 0.3]);
}
