// Detalhes do pátio, prédio a prédio.
import {clamp, PI, suave, TAU} from '../nucleo/util.ts';
import {semeia, sr} from '../nucleo/sorteio.js';
import {HX, HZ} from '../regras/medidas.ts';
import {addBox, addCyl, COL} from '../regras/colisao.ts';
import {Painter} from '../render/pintor.ts';
import {scene} from '../render/cena.js';
import {movers} from './pontos.js';
import {mx, prop} from './pecas.js';
import {det, trem} from './engrenagens.js';
import {valvula, volante} from './valvulas.js';
import {cartaz, chapaParede} from './cartazes.js';
import {
  balde,
  bobina,
  bueiro,
  calha2,
  coluna,
  corda,
  fio,
  grade,
  isola,
  noPlano,
  painel,
  placaPend,
  porta,
  sacada,
  saco,
} from './arquitetura.js';
import {miudezas} from './miudezas.js';
import {engates} from './correntes.js';

export function detalhes() {
  semeia(9091);
  const N = -HZ,
    S = HZ;
  /* Trens de engrenagens */
  mx(s => {
    if (s < 0)
      trem(s * 13.1, 3.45, -11.76, 'z', 0.06, 0.5 * s, [
        [28, 0, 0, 'latao'],
        [12, 0, -20, 'aco'],
        [18, 1, 40, 'cobre'],
        [12, 0, 200, 'ferro'],
      ]);
    if (s > 0)
      trem(s * 19.79, 2.75, -3.75, s > 0 ? '-x' : 'x', 0.052, 0.7, [
        [28, 0, 0, 'cobre'],
        [18, 0, 155, 'latao'],
        [12, 0, 30, 'aco'],
        [12, 1, 215, 'ferro'],
      ]);
    if (s > 0)
      trem(s * 28, 11.6, N + 0.55, 'z', 0.21, 0.16 * s, [
        [40, 0, 0, 'ferro'],
        [18, 0, 25, 'latao'],
        [12, 1, 80, 'cobre'],
        [28, 0, 197, 'cobre'],
        [12, 3, 250, 'aco'],
      ]);
  });
  trem(0, 13.6, -37.02, 'z', 0.24, 0.12, [
    [40, 0, 0, 'latao'],
    [18, 0, 40, 'cobre'],
    [18, 0, 140, 'cobre'],
    [12, 0, 270, 'aco'],
    [12, 1, 100, 'ferro'],
    [12, 2, 80, 'ferro'],
  ]);
  /* Eixo de transmissão que cruza o pátio, da Grande Caldeira às casas das bombas */
  mx(s => {
    const q = new Painter();
    q.cyl(0.075, 0.075, 17.96, 'steel', 0, 0, 0, 'x', 14);
    for (let i = 0; i < 6; i++)
      q.cyl(0.15, 0.15, 0.26, 'latao', -7.2 + i * 2.9, 0, 0, 'x', 16).cyl(
        0.19,
        0.19,
        0.06,
        'brassD',
        -7.2 + i * 2.9,
        0,
        0,
        'x',
        16,
      );
    for (const x of [-4.4, 2.4, 6.2]) {
      q.cyl(0.52, 0.52, 0.07, 'iron', x - 0.14, 0, 0, 'x', 26)
        .cyl(0.52, 0.52, 0.07, 'iron', x + 0.14, 0, 0, 'x', 26)
        .cyl(0.44, 0.44, 0.26, 'copper', x, 0, 0, 'x', 24);
      for (let i = 0; i < 6; i++)
        q.cyl(0.07, 0.07, 0.4, 'steel', x, Math.cos(i * 1.047) * 0.28, Math.sin(i * 1.047) * 0.28, 'x', 8);
    }
    q.cyl(0.24, 0.24, 0.08, 'brass', -8.35, 0, 0, 'x', 20).gear(0.42, 14, 0.2, 'brass', 8.6, 0, 0, 'x', 0.3, 4);
    const m = q.mesh();
    m.position.set(s * 11.1, 5.85, 1.4);
    scene.add(m);
    movers.push(t => {
      m.rotation.x = t * 1.6 * s;
    });
    for (const x of [5.75, 16.6]) {
      const y0 = x < 7 ? 1 : 0;
      prop
        .cyl(0.085, 0.11, 5.6 - y0, 'gun', s * x, y0 + (5.6 - y0) / 2, 1.4, 'y', 12)
        .cyl(0.2, 0.24, 0.16, 'brassD', s * x, y0 + 0.08, 1.4, 'y', 14)
        .rb(0.3, 0.4, 0.34, 'brass', s * x, 5.82, 1.4);
      for (const k of [-0.42, 0.42])
        prop
          .limb([s * x, 4.9, 1.4], [s * (x + k), 5.76, 1.4], 0.035, 0.035, 'gun', 8)
          .cyl(0.13, 0.13, 0.12, 'brassD', s * (x + k), 5.85, 1.4, 'x', 16);
      addCyl(s * x, 1.4, 0.12, y0, 5.6);
    }
    prop
      .rb(0.5, 1.7, 0.5, 'gun', s * 20.2, 5, 1.4)
      .rb(0.6, 0.14, 0.6, 'brass', s * 20.2, 5.9, 1.4)
      .rb(1.5, 0.62, 0.6, 'iron', s * 1.98, 5.85, 1.4, 0, 0, 0, 0.05)
      .rb(0.1, 0.74, 0.72, 'brassD', s * 2.68, 5.85, 1.4, 0, 0, 0, 0.03);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) det.cyl(0.03, 0.03, 0.05, 'steel', s * 2.75, 5.85 + a * 0.29, 1.4 + b * 0.28, 'x', 6);
  });
  /* Válvulas de alívio que funcionam */
  mx(s => {
    valvula(s * 5.2, -12, 0, 1);
    valvula(s * 20, 2.35, -s, 0);
    valvula(s * 28, -2.6, s, 0);
    valvula(s * 17, 22.4, 0, -1, 0, 0.94);
    valvula(s * 15.5, -23, -s, 0);
  });
  valvula(3.3, 5, 0, 1, 0, 1);
  valvula(-3.3, -5, 0, -1, 0, 1);
  /* Fundição por fora: coletor de vapor sobre as portas */
  prop.cyl(0.2, 0.2, 31, 'copper', 0, 4.75, -11.62, 'x', 18);
  for (let x = -15; x <= 15; x += 2.5)
    det
      .cyl(0.29, 0.29, 0.09, 'brassD', x, 4.75, -11.62, 'x', 18)
      .cyl(0.29, 0.29, 0.09, 'brassD', x + 0.11, 4.75, -11.62, 'x', 18);
  for (let x = -15; x < 15; x += 2.5) det.box(0.08, 0.5, 0.4, 'gun', x + 0.8, 4.75, -11.83);
  mx(s => {
    coluna(s * 3.6, 0, 4.7, -12, 0, 1, 0.1);
    volante(det, 0.22, s * 3.6, 1.35, -11.62, 0, 1);
    coluna(s * 15.4, 0, 5.62, -12, 0, 1, 0.07, 'verdi');
    prop.sph(0.2, 'copper', s * 15.5, 4.75, -11.62, 0.55, 1, 1, 16);
  });
  chapaParede(5, 0, 4.14, -12, 0, 1, 3.4, 0.64);
  cartaz(0, 12.4, 1.75, -11.988, 0, 1, 0.78, 1.1, -0.02);
  /* Fundição por dentro */
  painel(0, 1.7, -25.98, 0, 1, 3.3);
  mx(s => {
    prop
      .box(3, 0.1, 0.9, 'wood', s * 5, 0.92, -25.4)
      .box(0.12, 0.9, 0.8, 'gun', s * 3.7, 0.45, -25.4)
      .box(0.12, 0.9, 0.8, 'gun', s * 6.3, 0.45, -25.4)
      .box(2.6, 0.06, 0.7, 'iron', s * 5, 0.3, -25.4);
    addBox(s * 3.5, 0, -25.85, s * 6.5, 0.97, -24.95, 'wood');
    prop.rb(0.24, 0.2, 0.34, 'iron', s * 4.2, 1.07, -25.2).rb(0.3, 0.1, 0.14, 'iron', s * 4.2, 1.2, -25.05);
    det
      .cyl(0.018, 0.018, 0.3, 'steel', s * 4.2, 1.1, -24.95, 'x', 8)
      .cyl(0.026, 0.026, 0.2, 'steel', s * 4.2, 1.1, -25.02, 'z', 10); // bancada com torno
    noPlano(det, s * 5, 1.75, -25.96, 0, 1, p => {
      p.box(2.4, 0.95, 0.04, 'woodL', 0, 0, 0.02);
      for (let i = 0; i < 9; i++) {
        const X = -1.05 + i * 0.26;
        p.sph(0.014, 'steel', X, 0.36, 0.06, 1, 1, 1, 6);
        if (i % 3 === 0)
          p.box(0.035, 0.42, 0.02, 'steel', X, 0.1, 0.06).tor(0.05, 0.016, 'steel', X, -0.14, 0.06, 'z', PI * 1.5, 12);
        else if (i % 3 === 1)
          p.cyl(0.02, 0.02, 0.34, 'wood', X, 0.1, 0.07, 'y', 8).rb(0.17, 0.08, 0.07, 'iron', X, 0.28, 0.07);
        else
          p.cyl(0.018, 0.024, 0.18, 'red', X, 0.22, 0.07, 'y', 8).cyl(
            0.007,
            0.007,
            0.26,
            'steel',
            X,
            0.02,
            0.07,
            'y',
            6,
          );
      }
    });
    prop
      .lathe(
        [
          [0.2, 0],
          [0.16, 0.1],
          [0.13, 0.4],
          [0.2, 0.5],
          [0, 0.5],
        ],
        'iron',
        s * 11,
        0,
        -19.2,
        'y',
        12,
      )
      .rb(0.66, 0.2, 0.26, 'iron', s * 11, 0.6, -19.2)
      .lathe(
        [
          [0, 0],
          [0.12, 0],
          [0.02, 0.34],
          [0, 0.34],
        ],
        'iron',
        s * 11.3,
        0.6,
        -19.2,
        s > 0 ? 'x' : '-x',
        10,
      );
    addBox(s * 10.6, 0, -19.4, s * 11.6, 0.72, -19, 'metal');
    det
      .cyl(0.016, 0.016, 0.42, 'wood', s * 10.95, 0.74, -19.15, 'x', 6)
      .rb(0.08, 0.08, 0.16, 'steel', s * 11.16, 0.75, -19.15);
    for (let y = 0; y < 3; y++)
      for (let i = 0; i < 4 - y; i++)
        prop
          .push(s * (2.9 + (y % 2) * 0.06), 0.09 + y * 0.16, -20.9 - (i + y * 0.5) * 0.32, 0, 0)
          .rb(0.72, 0.15, 0.25, 'latao', 0, 0, 0, 0, 0, 0, 0.03)
          .pop();
    addBox(s * 2.5, 0, -22.1, s * 3.3, 0.5, -20.7, 'metal'); // pilha de lingotes
    for (const z of [-17.2, -20.4]) {
      coluna(s * 15.5, 0, 5.63, z, -s, 0, 0.1, 'copper');
    }
    volante(det, 0.2, s * 15.18, 1.5, -20.4, -s, 0);
    painel(s * 15.48, 1.75, -14.1, -s, 0, 1.3);
    balde(s * 1.7, 0, -14.6);
    balde(s * 2.1, 0, -15);
    corda(s * 14.6, 0, -13);
    saco(s * 14.4, 0, -17.6, 0.3);
    saco(s * 14.5, 0.28, -17.5, 0.5);
    saco(s * 14.3, 0, -18.1, -0.2);
    grade(s * 5.5, -17.4, 1.6, 0.9);
  });
  {
    const q = new Painter();
    q.cyl(0.07, 0.07, 29, 'steel', 0, 0, 0, 'x', 12);
    for (let x = -12; x <= 12; x += 4)
      q.cyl(0.36, 0.36, 0.18, x % 8 ? 'copper' : 'brass', x + 1, 0, 0, 'x', 22)
        .cyl(0.4, 0.4, 0.03, 'gun', x + 0.9, 0, 0, 'x', 22)
        .cyl(0.4, 0.4, 0.03, 'gun', x + 1.1, 0, 0, 'x', 22);
    const Y = 4.72,
      Z = -21.85,
      m = q.mesh();
    m.position.set(0, Y, Z);
    scene.add(m);
    movers.push(t => {
      m.rotation.x = t * 2.2;
    });
    for (let x = -13; x <= 13; x += 6.5)
      prop
        .rb(0.2, 0.26, 0.26, 'brass', x, Y, Z)
        .limb([x, 5.02, -22.56], [x, Y + 0.04, Z - 0.08], 0.05, 0.05, 'gun', 8)
        .limb([x, 5.24, -22.56], [x, Y + 0.12, Z], 0.035, 0.035, 'gun', 8)
        .box(0.22, 0.36, 0.05, 'gun', x, 5.14, -22.53); // mãos-francesas
    mx(s => {
      const y = 1.5,
        z = -20.25,
        r0 = 0.37,
        r1 = 0.24,
        a = Math.atan2(z - Z, Y - y),
        l = Math.hypot(z - Z, Y - y);
      for (const k of [-1, 1]) {
        const u = Math.atan2(r0 - r1, l) * k;
        det
          .push(
            s * 9.47,
            (Y + y) / 2 + (Math.sin(a) * k * (r0 + r1)) / 2,
            (Z + z) / 2 + (Math.cos(a) * k * (r0 + r1)) / 2,
            -a + u,
          )
          .box(0.13, l, 0.012, 'leatherD', 0, 0, 0)
          .pop();
      }
      prop.cyl(r1, r1, 0.15, 'gun', s * 9.47, y, z, 'x', 20).cyl(0.04, 0.04, 0.34, 'steel', s * 9.47, y, z, 'x', 10);
      for (const e of [-0.11, 0.11]) prop.rb(0.05, 0.42, 0.18, 'iron', s * 9.47 + e, 1.34, z, 0, 0, 0, 0.015);
      prop.rb(0.36, 0.05, 0.34, 'iron', s * 9.44, 1.17, z, 0, 0, 0, 0.01);
    });
  }
  /* Grande Caldeira: passarela técnica, escada, rebites, placa e piso com engrenagem embutida */
  {
    const Y = 6.56,
      A = -0.38,
      ab = 0.1,
      R = 2.68,
      pos = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r],
      n = 26;
    prop.cyl(2.805, 2.805, 0.07, 'iron', 0, Y, 0, 'y', 44).lathe(
      [
        [2.81, -0.065],
        [2.81, 0.065],
        [2.76, 0.065],
        [2.76, -0.065],
        [2.81, -0.065],
      ],
      'gun',
      0,
      Y - 0.05,
      0,
      'y',
      44,
    );
    for (let i = 0; i <= n; i++) {
      const a = A + ab + (i / n) * (TAU - ab * 2);
      det.cyl(0.02, 0.02, 0.9, 'gun', ...pos(a, R, Y + 0.48), 'y', 6);
      if (i % 2 === 0) prop.limb(pos(a, 1.98, Y - 0.5), pos(a, 2.66, Y - 0.06), 0.03, 0.03, 'brassD', 6);
    }
    for (const [y, r, s] of [
      [0.93, 0.035, 'latao'],
      [0.48, 0.018, 'gun'],
      [0.1, 0.03, 'gun'],
    ]) {
      const P = [];
      for (let i = 0; i <= 60; i++) P.push(pos(A + ab + (i / 60) * (TAU - ab * 2), R, Y + y));
      det.tube(P, r, s, 90, 7);
    }
    // escada de marinheiro: sai da plataforma, passa pela borda da passarela e entra no vão do corrimão
    const c = Math.cos(A),
      e = Math.sin(A),
      L = 2.93,
      q = 0.2,
      lado = (k, r, y) => [c * r - e * k * q, y, e * r + c * k * q];
    for (const k of [-1, 1]) {
      prop
        .limb(lado(k, L, 1), lado(k, L, Y + 1.0), 0.028, 0.028, 'gun', 8)
        .tube(
          [
            lado(k, L, Y + 0.98),
            lado(k, L - 0.03, Y + 1.1),
            lado(k, L - 0.16, Y + 1.1),
            pos(A + k * (ab + 0.005), R, Y + 0.93),
          ],
          0.026,
          'gun',
          10,
          7,
        )
        .cyl(0.06, 0.07, 0.05, 'iron', ...lado(k, L, 1.02), 'y', 10);
      for (const y of [2.2, 3.9, 5.6]) prop.limb(lado(k, 1.98, y), lado(k, L, y), 0.022, 0.022, 'gun', 6);
    }
    for (let y = 1.3; y < Y + 0.1; y += 0.3) det.limb(lado(-1, L, y), lado(1, L, y), 0.017, 0.017, 'steel', 6);
  }
  /* Trens de engrenagem da caldeira, na frente e atrás: todo o conjunto trabalha abaixo da passarela, com eixo e mancal presos no costado. */
  for (const s of [-1, 1]) {
    const X0 = 0.63,
      Y0 = 3.6,
      E = trem(s * X0, Y0, s * 2.44, s > 0 ? 'z' : '-z', 0.13, 0.5 * s, [
        [22, 0, 0, 'latao'],
        [12, 0, 150, 'aco'],
      ]);
    for (const g of E) {
      const x = s * X0 + s * g.px,
        y = Y0 + g.py,
        zb = Math.sqrt(Math.max(0.2, 4 - x * x));
      prop
        .cyl(0.3, 0.36, 0.16, 'iron', x, y, s * 2.14, 'z', 18)
        .cyl(0.2, 0.2, 2.2 - zb + 0.1, 'iron', x, y, (s * (2.2 + zb - 0.1)) / 2, 'z', 14);
      if (Math.abs(x) > 1)
        prop
          .limb([s * -1.0, y - 0.55, s * 1.7], [x, y - 0.12, s * 2.1], 0.07, 0.07, 'iron', 8)
          .limb([s * -1.0, y + 0.45, s * 1.7], [x, y + 0.1, s * 2.1], 0.05, 0.05, 'iron', 8);
      for (let i = 0; i < 6; i++)
        det.cyl(
          0.025,
          0.025,
          0.04,
          'steel',
          x + Math.cos(i * 1.047) * 0.26,
          y + Math.sin(i * 1.047) * 0.26,
          s * 2.23,
          'z',
          6,
        );
    }
  }
  mx(s => {
    prop.cyl(0.24, 0.24, 0.16, 'brassD', s * 3.3, 3.5, 0, 'y', 16); // canos de vapor
    for (const q of [-1, 1]) {
      prop
        .tube(
          [
            [s * 1.38, 5.14, q * 1.38],
            [s * 1.95, 5.33, q * 1.95],
            [s * 2.62, 5.2, q * 2.6],
            [s * 2.74, 4.6, q * 2.72],
            [s * 2.7, 2.5, q * 2.7],
          ],
          0.1,
          'copper',
          26,
          9,
        )
        .cyl(0.15, 0.15, 0.08, 'brassD', s * 2.71, 3.5, q * 2.71, 'y', 14);
      prop
        .push(s * 1.44, 5.165, q * 1.44, 0, Math.atan2(s, q))
        .cyl(0.17, 0.17, 0.07, 'brassD', 0, 0, 0, 'z', 14)
        .pop();
    }
  });
  for (const s of [-1, 1]) {
    for (let x = -5.6; x <= 5.7; x += 0.7)
      det.sph(0.035, 'steel', x, 0.9, s * 5.02, 1, 1, 0.6, 6).sph(0.035, 'steel', x, 0.12, s * 5.02, 1, 1, 0.6, 6);
    for (let z = -4.6; z <= 4.7; z += 0.7) det.sph(0.035, 'steel', s * 6.02, 0.9, z, 0.6, 1, 1, 6);
    prop.box(12.1, 0.08, 0.14, 'brass', 0, 0.98, s * 5).box(0.14, 0.08, 10.1, 'brass', s * 6, 0.98, 0);
  }
  /* Casas das bombas */
  mx(s => {
    chapaParede(7, s * 20, 3.42, 0, -s, 0, 2.3, 0.44);
    coluna(s * 19.98, 0, 4, 5.4, -s, 0, 0.09);
    coluna(s * 28, 0, 4, -5.4, s, 0, 0.1);
    volante(det, 0.2, s * 19.6, 1.3, 5.4, -s, 0);
    painel(s * 27.55, 1.75, -3.4, -s, 0, 1.7);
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
    saco(s * 21.3, 0, 4.9, 0.4); // telhado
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
  });
  /* Fachadas: portas, sacadas, calhas, placas, cartazes */
  mx(s => {
    let k = 0;
    for (const x of [20, 36]) porta(s * x, 0, N, 0, 1, k++ % 2 ? 'coatB' : 'coatA');
    if (s > 0) sacada(26, 4.5, N, 0, 1);
    for (const x of [16.6, 32]) calha2(s * x, 0, 7.8, N, 0, 1);
    for (const [x, c] of s > 0 ? [[24.2, 1]] : [[28, 3]])
      cartaz(c, s * x, 1.85, N + 0.012, 0, 1, 0.8, 1.12, sr(-0.05, 0.05));
    for (const x of [28, 36]) porta(s * x, 0, S, 0, -1, k++ % 2 ? 'coatA' : 'coatB');
    porta(s * 12, 0.94, S - 0.3, 0, -1);
    if (s < 0) sacada(s * 34, 4.5, S, 0, -1);
    for (const x of [24, 32]) calha2(s * x, 0, 7.8, S, 0, -1);
    if (s < 0) placaPend(s * 30.9, 4, S, 0, -1, 0);
    for (const [x, c] of s > 0 ? [[31.2, 2]] : []) cartaz(c, s * x, 1.85, S - 0.012, 0, -1, 0.8, 1.12, sr(-0.05, 0.05));
    for (const z of [-12, 12]) porta(s * HX, 0, z, -s, 0, z > 0 ? 'coatA' : 'coatB');
    sacada(s * HX, 4.5, s > 0 ? -2 : -18, -s, 0);
    for (const z of [-16, 14.9]) calha2(s * HX, 0, 7.8, z, -s, 0);
    if (s > 0) placaPend(s * HX, 4.1, -15, -s, 0, 1);
    for (const [z, c] of s > 0
      ? [[4, 1]]
      : [
          [-8.7, 0],
          [22.9, 3],
        ])
      cartaz(c, s * (HX - 0.012), 1.85, z, -s, 0, 0.8, 1.12, sr(-0.05, 0.05));
  });
  // canos corridos no rodapé das fachadas
  mx(s => {
    for (const [z, n] of [
      [N, 1],
      [S, -1],
    ]) {
      const T = n > 0 ? [[21.35, 34.65]] : [[29.35, 34.65]];
      for (const [a, b] of T)
        for (const [y, r, q] of [
          [0.42, 0.1, 'copper'],
          [0.74, 0.07, 'verdi'],
        ]) {
          prop.cyl(r, r, b - a, q, (s * (a + b)) / 2, y, z + n * 0.22, 'x', 12);
          for (const x of [a, b])
            prop
              .sph(r * 1.02, q, s * x, y, z + n * 0.22, 1, 1, 1, 10)
              .limb([s * x, y, z + n * 0.22], [s * x, y, z - n * 0.05], r, r, q, 12)
              .cyl(r * 1.6, r * 1.6, 0.04, 'brassD', s * x, y, z + n * 0.02, 'z', 12);
          for (let x = a + 1.1; x < b - 0.4; x += 2.1)
            det
              .cyl(r * 1.45, r * 1.45, 0.08, 'brassD', s * x, y, z + n * 0.22, 'x', 12)
              .box(0.07, 0.16, 0.2, 'gun', s * (x + 0.6), y, z + n * 0.1);
        }
    }
  });
  /* Ferrovia */
  mx(s => {
    for (const [x] of [[21], [27]])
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
    // sinal ferroviário e coluna d'água
    prop
      .cyl(0.08, 0.12, 5.4, 'gun', s * 31.4, 2.7, 21.3, 'y', 12)
      .cyl(0.24, 0.28, 0.2, 'brassD', s * 31.4, 0.1, 21.3)
      .sph(0.13, 'brass', s * 31.4, 5.45, 21.3);
    addCyl(s * 31.4, 21.3, 0.13, 0, 5.4);
    for (let y = 0.6; y < 4.8; y += 0.4) det.box(0.34, 0.03, 0.03, 'steel', s * 31.4, y, 21.42);
    for (const k of [-0.165, 0.165]) {
      det.cyl(0.016, 0.016, 4.84, 'steel', s * 31.4 + k, 2.42, 21.42, 'y', 6);
      for (const y of [0.8, 2.6, 4.4])
        det.limb([s * 31.4 + k * 0.3, y, 21.34], [s * 31.4 + k, y, 21.42], 0.014, 0.014, 'gun', 5);
    }
    const q = new Painter();
    q.rb(0.34, 0.56, 0.03, 'gun', -0.19, -0.11, -0.012, 0, 0, 0, 0.012)
      .rb(1.3, 0.24, 0.05, 'red', 0.62, 0, 0)
      .rb(0.16, 0.245, 0.055, 'enamel', 1.02, 0, 0)
      .cyl(0.09, 0.09, 0.1, 'brass', 0, 0, 0, 'z', 14)
      .cyl(0.1, 0.1, 0.05, 'ember', -0.2, 0.02, 0, 'z', 14)
      .cyl(0.1, 0.1, 0.05, 'teal', -0.2, -0.24, 0, 'z', 14);
    const m = q.mesh();
    m.position.set(s * 31.4, 4.9, 21.2);
    scene.add(m);
    movers.push(t => {
      const u = (t * 0.08 + (s > 0 ? 0.5 : 0)) % 1;
      m.rotation.z = -0.75 * suave(clamp(Math.sin(u * TAU) * 3 + 0.5, 0, 1));
    });
  });
  prop
    .cyl(0.17, 0.24, 3.6, 'verdi', -17.6, 1.8, 16.2, 'y', 16)
    .tube(
      [
        [-17.6, 3.5, 16.2],
        [-17.6, 3.95, 16.4],
        [-17.6, 3.9, 17.4],
        [-17.6, 3.75, 18.1],
        [-17.6, 3.1, 18.2],
      ],
      0.14,
      'verdi',
      16,
      10,
    )
    .lathe(
      [
        [0.13, 0.03],
        [0.13, 0],
        [0.18, 0],
        [0.18, 0.09],
        [0.13, 0.11],
      ],
      'brassD',
      -17.6,
      3.07,
      18.2,
      'y',
      16,
    )
    .cyl(0.14, 0.14, 0.02, 'black', -17.6, 3.1, 18.2, 'y', 14)
    .cyl(0.3, 0.34, 0.22, 'brassD', -17.6, 0.11, 16.2)
    .sph(0.24, 'brass', -17.6, 3.75, 16.2);
  volante(prop, 0.3, -17.28, 1.5, 16.2, 1, 0);
  addCyl(-17.6, 16.2, 0.24, 0, 3.6);
  // locomotiva: bielas, corrimãos, rebites, apito, para-choques e placa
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
  engates();
  for (let x = -14; x < -5; x += 1.1)
    for (const z of [17.07, 19.93])
      if (x < -11.1 || x > -8.3) {
        det.box(0.08, 2.6, 0.05, 'gun', x, 2.3, z);
        for (const y of [1.2, 2.3, 3.4]) det.sph(0.026, 'steel', x, y, z + (z < 18 ? -0.03 : 0.03), 1, 1, 1, 5);
      }
  /* Estação */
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
    for (const [x, c, y] of s > 0
      ? [
          [8, 2, 2.72],
          [16, 0, 2.35],
        ]
      : [[4, 1, 2.66]])
      cartaz(c, s * x, y, S - 0.012, 0, -1, 0.78, 1.1, sr(-0.03, 0.03));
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
    addBox(s * 13.8, 0.94, 24.45, s * 15.4, 2, 25.35, 'wood');
  });
  prop.box(43.8, 0.02, 0.13, 'cal', 0, 0.945, 22.56);
  for (let x = -21.5; x < 22; x += 0.9) if (Math.abs(x - 16.42) > 0.3) det.box(0.03, 0.5, 0.04, 'gun', x, 0.5, 22.38);
  /* Cabos de força; só dois levam lâmpadas */
  fio([19.8, 4.4, 5.8], [2.25, 7.49, 1.46], 8, 1.5);
  fio([-19.8, 4.4, -5.8], [-2.25, 7.49, -1.46], 0, 1.3);
  fio([-28.2, 4.3, 5.8], [-39.7, 6.8, 3], 0, 1.1);
  fio([-20, 4.4, 6.2], [-12, 4.7, 21.9], 7, 1.1);
  fio([-19.9, 4.5, 6.3], [-12.3, 4.8, 21.9], 0, 1.35);
  for (const [x, y, z] of [
    [19.8, 4.4, 5.8],
    [-19.8, 4.4, -5.8],
    [-28.2, 4.3, 5.8],
    [-20, 4.4, 6.2],
    [-19.9, 4.5, 6.3],
  ])
    isola([x, y, z], [x - Math.sign(x) * (Math.abs(x) > 28 ? 0.06 : -0.06), 4.2, z]);
  isola([-39.7, 6.8, 3], [-40.02, 6.74, 3]);
  isola([-12, 4.7, 21.9], [-12, 4.56, 22.05]);
  isola([-12.3, 4.8, 21.9], [-12.3, 4.56, 22.05]);
  /* Pátio: grades, bueiros, bobinas, sacos, tubos empilhados, fardos */
  mx(s => {
    bueiro(s * 9.6, 3.4);
    bueiro(s * 17.6, -2.6);
    bueiro(s * 30, 2);
    bueiro(s * 24, 14.4);
    grade(s * 10.6, -6.4, 1.5, 1.1);
    grade(s * 20, 14.6, 1.5, 1.1);
    grade(s * 7.8, -10.6, 2.6, 1);
    grade(s * 17, 6.2, 1.4, 0.8);
    bobina(s * 29.7, 0, 9.8, 0.62, 0.8);
    bobina(s * 34.6, 0, -15.2, 0.7, 0.9);
    for (const [y, L] of [
      [0, 4],
      [1, 3],
      [2, 2],
    ])
      for (let i = 0; i < L; i++)
        prop
          .cyl(0.17, 0.17, 3.4, y % 2 ? 'copper' : 'verdi', s * 38, 0.18 + y * 0.3, -21 + (i - L / 2) * 0.36, 'x', 14)
          .cyl(0.2, 0.2, 0.06, 'brassD', s * 36.35, 0.18 + y * 0.3, -21 + (i - L / 2) * 0.36, 'x', 14);
    addBox(s * 36.3, 0, -21.95, s * 39.7, 0.95, -20.4, 'metal');
    for (const [x, y, z, r] of [
      [32.6, 0, 5.2, 0],
      [32.6, 0, 4.7, 0.15],
      [32.65, 0.27, 4.95, 0.05],
      [32.55, 0, -5.1, 0.1],
      [32.6, 0, -4.6, -0.1],
      [32.6, 0.27, -4.85, 0],
      [30.2, 0, -12.6, 1.4],
      [30.25, 0.27, -12.7, 1.5],
      [19, 0, 9.4, 0.3],
      [18.9, 0, -11, 0.8],
    ])
      saco(s * x, y, z, r, z > 0 ? 'la' : 'linho');
    addBox(s * 32.2, 0, 4.4, s * 33, 0.5, 5.5, 'wood');
    addBox(s * 32.2, 0, -5.4, s * 33, 0.5, -4.3, 'wood');
    corda(s * 30.4, 0, 7.4);
    corda(s * 9.2, 0.0, 8.9);
    balde(s * 18.4, 0, 12.8);
    balde(s * 30.3, 0, -8);
    for (const [z0, z1] of [
      [-15, -7],
      [7, 14.6],
    ]) {
      for (let z = z0 + 1; z < z1; z += 2.3)
        prop.box(0.9, 0.24, 0.3, 'stone', s * 31.3, 0.12, z).box(0.78, 2.9, 0.22, 'stone', s * 31.3, 1.45, z);
      if (s > 0 && z0 < 0) cartaz(3, s * 30.988, 1.9, (z0 + z1) / 2 - 0.1, -s, 0, 0.8, 1.12, 0.04);
      coluna(s * 31.62, 0.2, 3, z0 + 1.7, s, 0, 0.07, 'verdi');
    }
    // detalhes dos tanques, da barricada de tubo e da carruagem
    det
      .push(s * 34.75, 2.4, -21.7, 0, s > 0 ? -0.8 : 0.8)
      .medidor(0.2)
      .pop();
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
  });
  /* Caixotes: cantoneiras com parafusos e etiqueta */
  for (const c of COL)
    if (c.mat === 'wood' && c.y1 - c.y0 > 0.75 && Math.abs(c.x1 - c.x0 - (c.z1 - c.z0)) < 0.01 && c.x1 - c.x0 < 1.5) {
      const w = c.x1 - c.x0,
        x = (c.x0 + c.x1) / 2,
        y = (c.y0 + c.y1) / 2,
        z = (c.z0 + c.z1) / 2;
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          for (const n of [-1, 1])
            det.sph(0.022, 'steel', x + a * w * 0.5, y + b * w * 0.42, z + n * (w / 2 + 0.05), 1, 1, 0.7, 5);
      for (const n of [-1, 1])
        det
          .box(w * 0.9, 0.05, 0.05, 'iron', x, y, z + n * (w / 2 + 0.012), 0, 0, PI / 4)
          .rb(w * 0.34, w * 0.2, 0.012, 'linho', x + w * 0.16, y + w * 0.24, z + n * (w / 2 + 0.012));
    }
  miudezas();
}
