// O pátio: piso, prédios, trilhos, passarelas e a locomotiva.
import * as THREE from 'three';
import {lerp, PI, TAU} from '../nucleo/util.ts';
import {semeia, spick, sr} from '../nucleo/sorteio.js';
import {HX, HZ} from '../regras/medidas.ts';
import {addBox, addCyl} from '../regras/colisao.ts';
import {barrel} from '../regras/barris.ts';
import {AL_MAPA, comAlias} from '../render/paleta.ts';
import {reserva, scene} from '../render/cena.js';
import {luz} from '../render/lampadas.js';
import {chimneys, glows, vents} from './pontos.js';
import {chimney, crate, lamp, mx, pipe, prop, rail, spinGear, stairs, stairsX, tank, tb, wallLamp} from './pecas.js';
import {tetoFundicao} from './fundicao.js';
import {maquinas} from './maquinas.js';
import {clockTower} from './relogio.js';
import {detalhes} from './detalhes.js';
import {beco, tubosFachada, tunel} from './tuneis.js';
import {carruagem} from './carruagem.js';

export function buildMap() {
  comAlias(AL_MAPA, true, montaPatio);
}

function montaPatio() {
  semeia(4242);
  // Praça central: a Grande Caldeira
  tb('iron', -6, 0, -5, 6, 1, 5);
  mx(s => {
    stairsX(-2.4, 2.4, s * 7.2, -s, 2, 0, 0.34, 0.6);
    stairs(-1.8, 1.8, s * 6.2, -s, 2, 0, 0.34, 0.6);
    for (const q of [-1, 1]) {
      tb('brick', s * 4.2, 1, q * 4.6, s * 6, 2.05, q * 5);
      tb('brick', s * 5.6, 1, q * 3.2, s * 6, 2.05, q * 4.6);
      tb('stone', s * 4.1, 2.05, q * 4.5, s * 6.1, 2.15, q * 5.1);
      tb('stone', s * 5.5, 2.05, q * 3.1, s * 6.1, 2.15, q * 4.5);
    }
  });
  prop
    .cyl(2.35, 2.6, 0.7, 'iron', 0, 1.35, 0, 'y', 8)
    .cyl(2, 2, 5.4, 'cobre', 0, 4.2, 0, 'y', 32)
    .dome(2, 'cobre', 0, 6.9, 0, 0.7);
  addCyl(0, 0, 2.5, 1, 1.75);
  addCyl(0, 0, 2.05, 1.7, 8);
  for (const y of [1.8, 3, 4.6, 6.1, 6.9]) {
    prop.cyl(2.07, 2.07, 0.2, 'latao', 0, y, 0, 'y', 32);
    for (let i = 0; i < 16; i++)
      prop.sph(0.045, 'brassD', Math.cos((i / 16) * TAU) * 2.09, y, Math.sin((i / 16) * TAU) * 2.09, 1, 1, 1, 6);
  }
  prop.cyl(0.5, 0.6, 2.6, 'iron', 0, 9.2, 0, 'y', 16).lathe(
    [
      [0.5, 0],
      [0.62, 0.3],
      [1, 0.8],
      [0.95, 0.9],
      [0.4, 0.5],
    ],
    'latao',
    0,
    10.3,
    0,
  );
  chimneys.push([0, 11, 0, 0.6]);
  mx(s => {
    pipe(
      [
        [s * 1.9, 6.1, 0],
        [s * 3.3, 6.1, 0],
        [s * 3.3, 1.02, 0],
      ],
      0.17,
      'copper',
    );
    addCyl(s * 3.3, 0, 0.2, 1, 6.5);
    prop
      .tor(0.28, 0.04, 'iron', s * 3.3, 2.5, 0.3, 'z')
      .box(0.54, 0.04, 0.04, 'iron', s * 3.3, 2.5, 0.3)
      .box(0.04, 0.54, 0.04, 'iron', s * 3.3, 2.5, 0.3)
      .cyl(0.06, 0.06, 0.08, 'brassD', s * 3.3, 2.5, 0.31, 'z', 12)
      .cyl(0.032, 0.032, 0.2, 'steel', s * 3.3, 2.5, 0.22, 'z', 8)
      .cyl(0.07, 0.085, 0.07, 'brassD', s * 3.3, 2.5, 0.185, 'z', 12);
    prop
      .cyl(0.62, 0.62, 0.9, 'lit', s * 1.55, 2.35, 0, 'x', 14)
      .cyl(0.75, 0.75, 0.3, 'iron', s * 1.98, 2.35, 0, 'x', 14);
    for (let i = -2; i < 3; i++) prop.box(0.06, 1.1, 0.05, 'gun', s * 2.14, 2.35, i * 0.2);
    glows.push([s * 2.4, 2.35, 0, 2.2, 0xff7a28]);
    luz(s * 2.6, 2.3, 0, 34, 0xff7228);
    vents.push([s * 3.3, 6.4, 0, 1.2, 0.9]);
  });

  // Fundição (norte)
  const FZ = -12,
    FH = 5.6; // parede sul com duas portas e um janelão
  mx(s => {
    tb('brick', s * 2.6, 0, FZ - 0.5, s * 6.4, FH, FZ);
    tb('brick', s * 9.2, 0, FZ - 0.5, s * 16, FH, FZ);
    tb('brick', s * 6.4, 3, FZ - 0.5, s * 9.2, FH, FZ);
    prop.box(3.2, 0.22, 0.76, 'iron', s * 7.8, 3.05, FZ - 0.25);
    tb('stone', s * 6.1, 0, FZ - 0.6, s * 6.45, 3.02, FZ + 0.1, 0);
    tb('stone', s * 9.15, 0, FZ - 0.6, s * 9.5, 3.02, FZ + 0.1, 0);
    tb('brick', s * 15.5, 0, -16.8, s * 16, FH, FZ - 0.5);
    tb('brick', s * 15.5, 0, -HZ, s * 16, FH, -21.4);
    tb('brick', s * 15.5, 3.4, -21.4, s * 16, FH, -16.8);
    prop.box(0.7, 0.22, 4.9, 'iron', s * 15.75, 3.45, -19.1);
  });
  tb('brick', -2.6, 0, FZ - 0.5, 2.6, 1.15, FZ);
  tb('brick', -2.6, 3.5, FZ - 0.5, 2.6, FH, FZ);
  tb('stone', -2.7, 1.15, FZ - 0.6, 2.7, 1.25, FZ + 0.1, 0);
  prop.box(5.4, 0.2, 0.7, 'iron', 0, 3.5, FZ - 0.25);
  for (const [a, b] of [
    [-26, -22.6],
    [-19.4, -16.4],
    [-13.6, -11.7],
  ])
    tb('roof', -16.2, FH, a, 16.2, FH + 0.25, b);
  tetoFundicao(FH);
  for (const x of [-16.1, -8, 0, 8, 16.1]) tb('iron', x - 0.15, FH - 0.02, -25.98, x + 0.15, FH + 0.3, -11.66, 0);
  tb('stone', -16.3, FH + 0.25, -12.1, 16.3, FH + 0.7, -11.6, 0);
  // cadinho com metal derretido
  prop
    .lathe(
      [
        [1.5, 0],
        [1.9, 0.4],
        [2, 1.3],
        [2.12, 1.45],
        [2.05, 1.6],
        [1.8, 1.55],
        [1.75, 1.3],
      ],
      'iron',
      0,
      0,
      -18,
      'y',
      26,
    )
    .cyl(1.78, 1.78, 0.06, [0xff6a1c, 0, 0.5, 7], 0, 1.36, -18, 'y', 24);
  addCyl(0, -18, 2.05, 0, 1.55);
  glows.push([0, 1.7, -18, 5, 0xff6a20]);
  vents.push([0, 1.7, -18, 0.7, 0.5]);
  const mol = new THREE.PointLight(0xff7a2c, 46, 17, 1.7);
  mol.position.set(0, 2.6, -18);
  scene.add(mol);
  reserva.mol = mol;
  for (const [x, z] of [
    [0, 1.2],
    [1.1, -0.6],
    [-1.1, -0.6],
  ])
    luz(x, 2.3, -18 + z, 70, 0xff7426);
  luz(0, 3.35, -17.8, 190, 0xff6e22);
  prop
    .lathe(
      [
        [2.2, 0],
        [1.4, 1.1],
        [0.5, 1.5],
        [0.45, 2],
      ],
      'copper',
      0,
      3.7,
      -18,
      'y',
      30,
    )
    .lathe(
      [
        [0.42, 2],
        [0.47, 1.48],
        [1.36, 1.07],
        [2.16, 0],
        [2.2, 0],
      ],
      'brassD',
      0,
      3.7,
      -18,
      'y',
      30,
    )
    .tor(2.2, 0.06, 'brass', 0, 3.7, -18, 'y', TAU, 36)
    .cyl(0.45, 0.45, 1.9, 'copper', 0, 6.55, -18, 'y', 22)
    .cyl(0.56, 0.62, 0.16, 'iron', 0, 5.92, -18, 'y', 22)
    .cyl(0.5, 0.5, 0.1, 'brassD', 0, 7.1, -18, 'y', 22)
    .casca(
      [
        [0.74, 0],
        [0.5, 0.2],
        [0.1, 0.34],
        [0, 0.36],
      ],
      0.02,
      'iron',
      0,
      7.72,
      -18,
      20,
    );
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + PI / 4;
    prop
      .limb(
        [Math.cos(a) * 0.44, 7.45, -18 + Math.sin(a) * 0.44],
        [Math.cos(a) * 0.55, 7.89, -18 + Math.sin(a) * 0.55],
        0.025,
        0.025,
        'iron',
        6,
      )
      .limb(
        [Math.sign(Math.cos(a)) * 1.28, 4.52, -18 + Math.sin(a) * 1.3],
        [Math.sign(Math.cos(a)) * 2, 5.38, -18 + Math.sin(a) * 1.3],
        0.028,
        0.028,
        'iron',
        7,
      );
  }
  mx(s => {
    prop
      .cyl(0.24, 0.24, 0.06, 'brassD', s * 1.95, 0.4, -18, 'x', 16)
      .tube(
        [
          [s * 1.75, 0.4, -18],
          [s * 2.2, 0.42, -18.02],
          [s * 3.4, 0.5, -18.4],
          [s * 3.8, 0.3, -19.6],
          [s * 3.62, 0.24, -22.5],
          [s * 3.6, 0.2, -23],
          [s * 3.6, -0.12, -23.28],
        ],
        0.16,
        'copper',
        30,
      )
      .cyl(0.25, 0.27, 0.05, 'brassD', s * 3.6, 0.025, -23.24, 'y', 16);
  });
  mx(s => {
    for (const z of [-15.4, -22.6])
      for (const x of [5, 11]) {
        prop
          .cyl(0.24, 0.24, 4.7, 'iron', s * x, 2.35, z, 'y', 16)
          .cyl(0.4, 0.4, 0.3, 'brassD', s * x, 0.15, z, 'y', 16)
          .cyl(0.36, 0.25, 0.3, 'brassD', s * x, 4.72, z, 'y', 16)
          .box(0.78, 0.09, 0.56, 'iron', s * x, 4.905, z);
        for (const k of [-1, 1])
          prop.limb([s * x + k * 0.2, 4.3, z], [s * x + k * 0.82, 4.97, z], 0.05, 0.05, 'iron', 7);
        addCyl(s * x, z, 0.3, 0, FH);
      }
    stairsX(-HZ, -23.4, s * 13.7, -s, 7, 0, 0.44, 0.5);
    tb('iron', s * 10.2, 2.95, -HZ, 0, 3.08, -23.4);
    rail(Math.min(0, s * 10.2), -23.4, Math.max(0, s * 10.2), -23.4, 3.08);
    rail(s * 13.55, -23.44, s * 10.2, -23.44, 0.44, 3.08);
    for (const x of [3.4, 6.8, 10]) {
      prop
        .cyl(0.08, 0.08, 2.95, 'iron', s * x, 1.48, -23.5, 'y', 12)
        .cyl(0.16, 0.18, 0.08, 'iron', s * x, 0.04, -23.5, 'y', 12)
        .limb([s * x, 2.3, -23.5], [s * x, 2.94, -24.3], 0.035, 0.035, 'iron', 6)
        .box(0.12, 0.12, 2.5, 'iron', s * x, 2.89, -24.7);
    }
    tb('iron', s * 7.2, 0, -20.6, s * 9.6, 1.15, -18.2);
    prop
      .cyl(0.9, 0.9, 2, 'copper', s * 8.4, 2, -19.4, 'z', 20)
      .tor(0.93, 0.06, 'brass', s * 8.4, 2, -18.8, 'z')
      .tor(0.93, 0.06, 'brass', s * 8.4, 2, -20, 'z')
      .dome(0.9, 'copper', s * 8.4, 2, -18.4, 0.4, PI / 2);
    addBox(s * 7.5, 1.15, -20.4, s * 9.3, 2.9, -18.2, 'metal');
    prop.medidor(0.3, s * 8.4, 2.1, -17.98);
    pipe(
      [
        [s * 8.4, 2.8, -19.9],
        [s * 8.4, 7, -19.9],
      ],
      0.13,
    );
    for (let i = 0; i < 3; i++) {
      const c = Math.cos((i * TAU) / 3 + 0.5),
        e = Math.sin((i * TAU) / 3 + 0.5);
      prop.limb(
        [s * 8.4 + c * 0.13, 6.86, -19.9 + e * 0.13],
        [s * 8.4 + c * 0.27, 7.16, -19.9 + e * 0.27],
        0.016,
        0.016,
        'iron',
        6,
      );
    }
    prop
      .casca(
        [
          [0.34, 0],
          [0.16, 0.14],
          [0, 0.2],
        ],
        0.012,
        'iron',
        s * 8.4,
        7.1,
        -19.9,
        16,
      )
      .box(0.5, 0.07, 0.1, 'iron', s * 8.2, 5.74, -19.9)
      .cyl(0.19, 0.19, 0.1, 'iron', s * 8.4, 5.74, -19.9, 'y', 14);
    crate(s * 13.6, -14, 1.2);
    crate(s * 13.4, -14.1, 0.8, 1.2);
    crate(s * 3.6, -13.6, 1);
    spinGear(0.8, 14, s * 8.4, 1.9, -20.75, 'z', s * 0.9, 'brass', 0.16);
    prop
      .cyl(0.085, 0.085, 0.46, 'steel', s * 8.4, 1.9, -20.56, 'z', 14)
      .cyl(0.2, 0.26, 0.12, 'iron', s * 8.4, 1.9, -20.45, 'z', 18);
    wallLamp(s * 10, 3.1, FZ + 0.02, 0, 1);
    wallLamp(s * 4.4, 3.1, FZ + 0.02, 0, 1);
    wallLamp(s * 16.02, 2.8, -15.9, s, 0);
    wallLamp(s * 12, 2.6, FZ - 0.52, 0, -1);
    for (const [x, z, y] of [
      [2.5, -15.4, 4.95],
      [8, -15.4, 4.95],
      [14, -19, 5.36],
    ]) {
      prop
        .cyl(0.1, 0.1, 0.22, 'lamp', s * x, 4.1, z)
        .cyl(0.045, 0.06, 0.22, 'brassD', s * x, 4.3, z, 'y', 10)
        .casca(
          [
            [0.34, 0],
            [0.13, 0.14],
            [0.06, 0.18],
            [0.05, 0.28],
            [0.02, 0.3],
          ],
          0.01,
          'brassD',
          s * x,
          4.2,
          z,
        )
        .cyl(0.016, 0.016, y - 4.45, 'iron', s * x, (y + 4.45) / 2, z, 'y', 7)
        .cyl(0.07, 0.07, 0.05, 'iron', s * x, y - 0.02, z, 'y', 12);
      glows.push([s * x, 4.1, z, 1.3, 0xff9a3c]);
      luz(s * x, 3.9, z, 46);
    }
  });
  for (const x of [-11, 11]) {
    chimney(x, -24.35, 1, FH + 0.2, 11, 1);
    prop.box(2.9, 0.16, 2.9, 'iron', x, FH + 0.3, -24.35);
  }

  // Passarelas leste e oeste
  mx(s => {
    const a = s * 12,
      b = s * 14.2;
    tb('iron', a, 3.08, -5, b, 3.22, 5);
    for (const q of [-1, 1]) {
      stairs(Math.min(a, b), Math.max(a, b), q * 8.6, -q, 8, 0, 0.4, 0.45);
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
    rail(a, -5, a, 5, 3.22);
    rail(b, -5, b, 5, 3.22);
    for (const z of [-4.4, 0, 4.4])
      for (const x of [a, b]) {
        prop.cyl(0.1, 0.1, 3.1, 'iron', x, 1.55, z, 'y', 10).cyl(0.18, 0.18, 0.2, 'brassD', x, 0.1, z);
        addCyl(x, z, 0.11, 0, 3.08);
      }
    for (const z of [-2.2, 2.2]) prop.box(2.2, 0.16, 0.12, 'brassD', (a + b) / 2, 3, z);
    pipe(
      [
        [s * 13.1, 2.9, -5],
        [s * 13.1, 2.9, 5],
      ],
      0.1,
    );
    tb('iron', a + s * 0.1, 3.22, -1.1, a + s * 0.2, 4.25, 1.1);
  });

  // Casas das bombas
  mx(s => {
    const X = 20,
      Y = 28,
      H = 4,
      t = 0.45;
    const w = (x0, z0, x1, z1, y0 = 0, y1 = H) => tb('brick', s * x0, y0, z0, s * x1, y1, z1);
    w(X, -6, X + t, -1.3);
    w(X, 1.3, X + t, 6);
    w(X, -1.3, X + t, 1.3, 2.7);
    w(Y - t, -6, Y, 1.8);
    w(Y - t, 4.4, Y, 6);
    w(Y - t, 1.8, Y, 4.4, 2.7);
    for (const q of [-1, 1]) {
      const z0 = q > 0 ? 6 - t : -6,
        z1 = z0 + t;
      w(X + t, z0, 22.6, z1);
      w(25.4, z0, Y - t, z1);
      w(22.6, z0, 25.4, z1, 0, 1.1);
      w(22.6, z0, 25.4, z1, 2.6);
      tb('stone', s * 22.4, 1.1, z0 - 0.08, s * 25.6, 1.18, z1 + 0.08, 0);
    }
    tb('roof', s * (X - 0.3), H, -6.3, s * (Y + 0.3), H + 0.25, 1.4);
    tb('roof', s * (X - 0.3), H, 5, s * (Y + 0.3), H + 0.25, 6.3);
    tb('roof', s * (X - 0.3), H, 1.4, s * 22.6, H + 0.25, 5);
    tb('roof', s * 25.6, H, 1.4, s * (Y + 0.3), H + 0.25, 5);
    addBox(s * 22.6, H, 1.4, s * 25.6, H + 0.25, 5, 'metal');
    for (const z of [1.45, 2.6, 3.8, 4.95]) prop.box(3.1, 0.16, 0.08, 'iron', s * 24.1, H + 0.2, z);
    for (const x of [22.65, 24.1, 25.55]) prop.box(0.08, 0.16, 3.6, 'iron', s * x, H + 0.2, 3.2);
    prop.box(0.6, 0.18, 2.9, 'iron', s * (X + 0.2), 2.75, 0).box(0.6, 0.18, 2.9, 'iron', s * (Y - 0.2), 2.75, 3.1);
    tank(s * 24, -1.6, 0.95, 2.1, 0, 'cobre');
    prop.cyl(0.3, 0.3, 2.86, 'iron', s * 24.07, 1, 0.6, 'x', 12);
    addBox(s * 22.7, 0, 0.3, s * 25.3, 1.25, 0.95, 'metal');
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
    chimney(s * 26, -4, 0.5, H, 4.4, 0);
    vents.push([s * 26, 8.6, -4, 0.8, 0.8]);
    glows.push([s * 24, 3.3, 3, 1.3, 0xff9a3c]);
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
    wallLamp(s * (X - 0.02), 3, 1.9, -s, 0);
    wallLamp(s * (Y + 0.02), 3, 0.8, s, 0);
    luz(s * 24, 3.1, 3, 32);
    luz(s * 26.4, 2.7, -4.6, 22);
    glows.push([s * 26.4, 2.9, -4.6, 1, 0xff9a3c]);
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
  });

  // Ferrovia (sul)
  for (const z of [17.75, 19.25]) prop.box(90, 0.09, 0.1, 'steel', 0, 0.1, z).box(90, 0.05, 0.2, 'iron', 0, 0.04, z);
  for (let x = -44.75; x < 45; x += 1.05) prop.box(0.32, 0.09, 2.5, [0x3b2517, 0, 0.9], x, 0.03, 18.5);
  const wheels = (xs, y = 0.55, r = 0.5) => {
    for (const x of xs)
      for (const z of [17.7, 19.3])
        prop
          .cyl(r, r, 0.14, 'iron', x, y, z, 'z', 18)
          .tor(r, 0.05, 'steel', x, y, z, 'z', TAU, 18)
          .cyl(0.12, 0.12, 0.2, 'brass', x, y, z, 'z', 10);
  };
  // locomotiva
  wheels([2.1, 3.7, 5.3], 0.75, 0.72);
  wheels([0.6, 7.1, 8.4], 0.5, 0.45);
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
  glows.push([-0.9, 3.3, 18.5, 2, 0xffc070]);
  vents.push([0.6, 4.7, 18.5, 0.9, 1.1], [1, 0.5, 16.8, 0.8, 0.4]);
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
  addBox(-1.2, 0, 17.2, 9.6, 1.4, 19.8, 'metal');
  addBox(-0.5, 1.4, 17.45, 7.2, 3.35, 19.55, 'metal');
  addBox(7.1, 1.4, 17.2, 9.5, 2.55, 19.8, 'metal');
  addBox(7, 3.7, 17, 9.8, 4, 20, 'metal');
  // tênder de carvão, vagão fechado e vagões-prancha
  wheels([11, 13.4]);
  tb('iron', 10.3, 0.95, 17.2, 14, 2.3, 19.8);
  addBox(10.3, 0, 17.3, 14, 0.95, 19.7, 'metal');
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
  wheels([-13.2, -6.2]);
  tb('wood', -14.2, 0.8, 17.1, -5.2, 1, 19.9);
  addBox(-14.2, 0, 17.4, -5.2, 0.8, 19.6, 'metal');
  for (const z of [
    [17.1, 17.25],
    [19.75, 19.9],
  ]) {
    tb('wood', -14.2, 1, z[0], -11, 3.6, z[1]);
    tb('wood', -8.4, 1, z[0], -5.2, 3.6, z[1]);
    tb('wood', -11, 3.2, z[0], -8.4, 3.6, z[1]);
  }
  for (const x of [-14.2, -5.35]) tb('wood', x, 1, 17.1, x + 0.15, 3.6, 19.9);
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
  addBox(-14.3, 3.6, 17, -5.1, 4.1, 20, 'metal');
  crate(-12.9, 19, 0.9, 1);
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
  glows.push([-9.7, 3.16, 18.5, 1.1, 0xff9a3c]);
  luz(-9.7, 3, 18.5, 17);
  crate(-6.4, 17.9, 0.9, 1);
  tb('wood', -11, 0, 16.4, -8.4, 0.5, 17.1);
  tb('wood', -11, 0, 19.9, -8.4, 0.5, 20.6);
  mx(s => {
    wheels([s * 21, s * 27]);
    tb('wood', s * 20, 0.8, 17.1, s * 28, 1, 19.9);
    addBox(s * 20, 0, 17.4, s * 28, 0.8, 19.6, 'metal');
    crate(s * 21.2, 18.4, 1.3, 1);
    crate(s * 26.6, 18.7, 1.4, 1);
    crate(s * 25, 17.9, 0.8, 1);
    tb('wood', s * 23, 0, 16.5, s * 24.4, 0.5, 17.1);
    tb('wood', s * 23, 0, 19.9, s * 24.4, 0.5, 20.5);
  });
  // plataforma da estação
  tb('stone', -22, 0, 22.4, 22, 0.94, HZ);
  tb('brick', -22, 0.94, HZ - 0.3, 22, 1.4, HZ, 0);
  mx(s => {
    stairsX(22.4, HZ, s * 23.2, -s, 2, 0, 0.33, 0.6, 'stone');
    stairs(s > 0 ? 12.5 : -15.5, s > 0 ? 15.5 : -12.5, 21.2, 1, 2, 0, 0.33, 0.6, 'stone');
  });
  stairs(-1.5, 1.5, 21.2, 1, 2, 0, 0.33, 0.6, 'stone');
  tb('roof', -20.5, 4.4, 22, 20.5, 4.6, HZ);
  for (let x = -18; x <= 18; x += 6) {
    prop
      .cyl(0.09, 0.11, 3.5, 'verdi', x, 2.68, 22.9, 'y', 10)
      .cyl(0.2, 0.2, 0.25, 'brass', x, 1.06, 22.9)
      .limb([x, 3.6, 22.9], [x - 0.8, 4.38, 22.9], 0.035, 0.035, 'verdi', 6)
      .limb([x, 3.6, 22.9], [x + 0.8, 4.38, 22.9], 0.035, 0.035, 'verdi', 6);
    addCyl(x, 22.9, 0.13, 0.94, 4.4);
    if (x % 12)
      (glows.push([x, 3.9, 24, 1.2, 0xff9a3c]),
        luz(x, 3.7, 24, 42),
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
    crate(s * 8, 24.9, 1.1, 0.94);
    crate(s * 9.2, 25, 0.9, 0.94);
    crate(s * 18.6, 24.4, 1.2, 0.94);
    prop
      .box(2, 0.08, 0.5, 'woodL', s * 4, 1.4, 25.3)
      .box(2, 0.5, 0.06, 'woodL', s * 4, 1.75, 25.6)
      .box(0.08, 0.5, 0.5, 'iron', s * 3.1, 1.16, 25.3)
      .box(0.08, 0.5, 0.5, 'iron', s * 4.9, 1.16, 25.3)
      .box(0.06, 0.78, 0.05, 'iron', s * 3.1, 1.6, 25.56)
      .box(0.06, 0.78, 0.05, 'iron', s * 4.9, 1.6, 25.56);
    addBox(s * 3, 0.94, 25, s * 5, 1.44, 25.6, 'wood');
  });

  // Coberturas do pátio
  mx(s => {
    tb('brick', s * 8.4, 0, 9.4, s * 11.6, 1.15, 9.85);
    tb('stone', s * 8.3, 1.15, 9.3, s * 11.7, 1.27, 9.95, 0);
    tb('brick', s * 2.4, 0, 10.8, s * 4.9, 1.1, 11.2);
    tb('stone', s * 2.3, 1.1, 10.7, s * 5, 1.22, 11.3, 0);
    crate(s * 17.2, 11.6, 1.3);
    crate(s * 17.1, 13, 1.1);
    crate(s * 17.2, 11.6, 0.9, 1.3);
    crate(s * 10, -8.6, 1.2);
    crate(s * 3.6, -8.2, 1.1);
    crate(s * 18.2, -9.6, 1.3);
    crate(s * 18.4, -9.6, 0.8, 1.3);
    crate(s * 19.5, -10, 0.9);
    // tubulação deitada como barricada
    prop.cyl(0.62, 0.62, 5, 'copper', s * 23.6, 0.62, -11.4, 'x', 22);
    for (const x of [21.2, 23.6, 26]) prop.cyl(0.72, 0.72, 0.22, 'brassD', s * x, 0.62, -11.4, 'x', 22);
    prop
      .tor(0.34, 0.045, 'iron', s * 23, 1.5, -11.4, 'y')
      .box(0.66, 0.035, 0.05, 'iron', s * 23, 1.5, -11.4)
      .box(0.05, 0.035, 0.66, 'iron', s * 23, 1.5, -11.4)
      .cyl(0.085, 0.085, 0.08, 'brassD', s * 23, 1.51, -11.4, 'y', 12)
      .cyl(0.12, 0.14, 0.08, 'brassD', s * 23, 1.25, -11.4, 'y', 12)
      .cyl(0.05, 0.05, 0.4, 'iron', s * 23, 1.35, -11.4);
    addBox(s * 21, 0, -12, s * 26.2, 1.24, -10.8, 'metal');
    // carruagem a vapor
    carruagem(s * 24.1, 11.4, s);
    // muros e tanques dos acampamentos
    tb('brick', s * 31, 0, -15, s * 31.6, 3, -7);
    tb('brick', s * 31, 0, 7, s * 31.6, 3, 14.6);
    tb('stone', s * 30.9, 3, -15.1, s * 31.7, 3.15, -6.9, 0);
    tb('stone', s * 30.9, 3, 6.9, s * 31.7, 3.15, 14.7, 0);
    tb('iron', s * 32, 0, -2.6, s * 32.5, 1.4, 2.6);
    tank(s * 36.6, -22.4, 2, 4.4, 0, 'cobre');
    tank(s * 31.6, -23.4, 1.3, 3, 0, 'verdi');
    pipe(
      [
        [s * 36.6, 3.2, -22.4],
        [s * 31.6, 3.2, -23.4],
      ],
      0.15,
    );
    pipe(
      [
        [s * 31.3, 2.2, -14.98],
        [s * 31.3, 2.2, -22.2],
      ],
      0.1,
    );
    crate(s * 36, 10, 1.4);
    crate(s * 37.4, 10.4, 1.1);
    crate(s * 36.6, 23.6, 1.3);
    crate(s * 30, 24, 1.3);
    crate(s * 28.8, 24.4, 1);
    prop
      .cyl(0.1, 0.12, 0.7, 'iron', s * 31.6, 3.9, -23.4, 'y', 14)
      .cyl(0.16, 0.16, 0.06, 'brassD', s * 31.6, 4.24, -23.4, 'y', 14);
    vents.push([s * 31.6, 4.25, -23.4, 0.8, 0.7]);
    lamp(s * 8.5, 7.2);
    lamp(s * 18.4, -7);
    lamp(s * 29.6, 15.6);
    lamp(s * 29.6, -8.6);
    if (s < 0) lamp(s * 18.6, 8);
    for (const [x, z] of [
      [7.9, -9.2],
      [19.6, 10.4],
      [29.6, -4.6],
      [16.8, 15.4],
      [12.6, -11.2],
      [35, -8],
    ])
      barrel(s * x, z);
    barrel(s * 9.2, -24.9, 3.08);
    vents.push([s * 20, 0.1, 14.6, 0.7, 0.5], [s * 10.6, 0.1, -6.4, 0.7, 0.5]);
    prop.cyl(0.5, 0.5, 0.04, 'iron', s * 20, 0.02, 14.6).cyl(0.5, 0.5, 0.04, 'iron', s * 10.6, 0.02, -6.4);
  });

  // Muralha de prédios em volta e horizonte
  const fac = (x0, z0, x1, z1, h, k, vao) => {
    if (vao) {
      tb(k, x0, 0, z0, x1, h, vao[0], 0);
      tb(k, x0, 0, vao[1], x1, h, z1, 0);
      tb(k, x0, vao[2], vao[0], x1, h, vao[1], 0);
    } else tb(k, x0, 0, z0, x1, h, z1, 0);
    tb(
      'stone',
      Math.min(x0, x1) - 0.35,
      h,
      Math.min(z0, z1) - 0.35,
      Math.max(x0, x1) + 0.35,
      h + 0.6,
      Math.max(z0, z1) + 0.35,
      0,
    );
    tb(
      'roof',
      Math.min(x0, x1) + 0.4,
      h + 0.6,
      Math.min(z0, z1) + 0.4,
      Math.max(x0, x1) - 0.4,
      h + 1.5,
      Math.max(z0, z1) - 0.4,
      0,
    );
  };
  let x = -48;
  while (x < 48) {
    const w = 8;
    fac(x, -HZ - 9, x + w, -HZ, spick([8, 8, 16]), spick(['fac1', 'fac2']));
    if (sr() < 0.6) chimney(x + 4, -HZ - 5, sr(0.7, 1.1), 9, sr(9, 14), sr() < 0.5);
    x += w;
  }
  x = -48;
  while (x < 48) {
    fac(x, HZ, x + 8, HZ + 9, spick([8, 8, 8, 16]), spick(['fac1', 'fac2']));
    if (sr() < 0.5) chimney(x + 4, HZ + 5, sr(0.7, 1), 9, sr(7, 12), sr() < 0.4);
    x += 8;
  }
  mx(s => {
    for (let z = -24; z < 24; z += 8) {
      const h = spick([8, 16, 8]),
        k = spick(['fac1', 'fac2']);
      if (z === 16) fac(s * HX, z, s * (HX + 9), z + 8, 8, 'brick', [16.45, 20.55, 4.55]);
      else fac(s * HX, z, s * (HX + 9), z + 8, h, k);
    }
    tunel(s);
    mx(q => beco(s, q));
  });
  tubosFachada();
  addBox(-HX - 3, 0, -HZ - 3, HX + 3, 30, -HZ, 'stone');
  addBox(-HX - 3, 0, HZ, HX + 3, 30, HZ + 3, 'stone');
  addBox(-HX - 3, 0, -HZ, -HX, 30, HZ, 'stone');
  addBox(HX, 0, -HZ, HX + 3, 30, HZ, 'stone');
  semeia(777);
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * TAU + sr(-0.05, 0.05),
      d = sr(66, 125),
      X = Math.cos(a) * d * 1.15,
      Z = Math.sin(a) * d,
      w = sr(8, 18),
      h = sr(9, 27);
    if (Math.abs(X) < 14 && Z < -30 && Z > -80) continue;
    prop.box(
      w,
      h,
      w * sr(0.6, 1.2),
      spick([
        [0x453b37, 0, 0.9],
        [0x3c3a39, 0, 0.9],
        [0x4a4c4c, 0.1, 0.9],
      ]),
      X,
      h / 2,
      Z,
    );
    if (sr() < 0.35) prop.dome(w * 0.42, 'patina', X, h, Z, 1.1);
    else if (sr() < 0.75) chimney(X + sr(-3, 3), Z, sr(1, 1.9), h - 1, sr(9, 20), sr() < 0.45);
  }
  clockTower();
  maquinas();
  detalhes();
}
