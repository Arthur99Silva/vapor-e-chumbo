// Fundição: galpão de tijolo com telhado de chapa, e o cadinho no meio dele.
import * as THREE from 'three';
import {damp, PI, TAU} from '../../nucleo/util.ts';
import {semeia, sr} from '../../nucleo/sorteio.js';
import {Painter} from '../../render/pintor.ts';
import {acendeBrasa} from '../../render/cena.js';
import {balde, coluna, corda, grade, noPlano, painel, saco} from '../arquitetura.js';
import {mx, pipe, spinGear} from '../basicas.js';
import {chapaParede} from '../cartazes.js';
import {corrente} from '../correntes.js';
import {chapinha, exaustor, ligacao, manometro, oleo, pendente} from '../miudezas.js';
import {det, prop} from '../pinceis.js';
import {movers} from '../pontos.js';
import {brasa, brilho, fumega, lampada, aoMundo, poeNaCena, vapor, vaza} from '../pose.js';
import {volante} from '../valvulas.js';

const FZ = -12, // parede sul, por fora
  FH = 5.6, // altura das paredes
  N = -26; // fundo

/* Teto da fundição: as colunas sustentam duas longarinas em I; nelas se apoiam as travessas, e nas travessas as chapas, a claraboia, o trilho da ponte
   rolante, o eixo das polias e as luminárias. As chapas, que colidem, estão no corpo da peça. */
function perfilI(x0, x1, y, z, h, w) {
  const l = x1 - x0,
    c = (x0 + x1) / 2;
  prop
    .box(l, h - 0.08, 0.05, 'iron', c, y, z)
    .box(l, 0.045, w, 'iron', c, y + h / 2 - 0.022, z)
    .box(l, 0.045, w, 'iron', c, y - h / 2 + 0.022, z);
}

function teto() {
  const X = [-14, -10, -6, -2, 2, 6, 10, 14];
  for (const x of X) prop.box(0.16, 0.3, 13.9, 'iron', x, FH - 0.1, -19.1); // travessas, da parede sul à norte
  for (const z of [-15.4, -22.6]) {
    perfilI(-15.6, 15.6, 5.15, z, 0.4, 0.26);
    for (const x of X) {
      for (const k of [-1, 1]) prop.box(0.03, 0.3, 0.22, 'iron', x + k * 0.1, 5.15, z);
      det.box(0.3, 0.03, 0.34, 'gun', x, 5.35, z);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) det.sph(0.02, 'steel', x + a * 0.12, 5.32, z + b * 0.15, 1, 1, 1, 6);
    }
    for (const s of [-1, 1]) prop.box(0.1, 0.7, 0.6, 'iron', s * 15.47, 5.0, z);
  }
  for (let x = -15; x <= 15; x += 0.75)
    for (const z of [-15.4, -22.6])
      for (const k of [-1, 1]) det.sph(0.018, 'steel', x, 4.99, z + k * 0.1, 1, 0.7, 1, 5);
  // claraboia: caixilhos sobre os dois vãos, com restos de vidro nos cantos
  semeia(8118);
  for (const [a, b] of [
    [-22.6, -19.4],
    [-16.4, -13.6],
  ]) {
    const m = (a + b) / 2,
      l = b - a;
    for (const z of [a, b]) prop.box(32, 0.2, 0.09, 'iron', 0, FH + 0.3, z);
    prop.box(31.6, 0.12, 0.09, 'iron', 0, FH + 0.12, m);
    for (let x = -15; x <= 15; x++) {
      if (Math.abs(Math.abs(x) - 8.4) < 0.5 && a < -20) continue;
      det.box(0.045, 0.07, l, 'iron', x, FH + 0.22, m);
      for (const [z0, z1] of [
        [a, m],
        [m, b],
      ]) {
        if (x > 14 || sr() < 0.45) continue;
        const c = sr() < 0.5 ? 0 : 1,
          d = sr() < 0.5 ? z0 : z1,
          q = d === z0 ? 1 : -1,
          w = sr(0.25, 0.8),
          h = sr(0.3, (z1 - z0) * 0.85),
          f = new THREE.Shape();
        f.moveTo(0, 0);
        f.lineTo(w, 0);
        f.lineTo(w * sr(0.35, 0.8), h * sr(0.25, 0.5));
        f.lineTo(w * sr(0.1, 0.3), h);
        f.lineTo(0, h * 0.9);
        f.closePath();
        const g = new THREE.ShapeGeometry(f);
        if (c) g.scale(-1, 1, 1);
        g.rotateX((PI / 2) * q);
        const n = g.clone();
        n.index && n.setIndex([...n.index.array].reverse());
        n.attributes.normal.array.forEach((v, i, A) => {
          A[i] = -v;
        });
        for (const e of [g, n]) det.add(e, [0x4f6a66, 0.1, 0.12], x + c, FH + 0.21, d);
      }
    }
  }
  // trilho da ponte rolante, preso sob as travessas
  perfilI(-11.4, 11.4, 5.19, -14.1, 0.3, 0.2);
  for (const x of [-10, -6, -2, 2, 6, 10]) prop.box(0.24, 0.06, 0.3, 'gun', x, 5.345, -14.1);
  for (const s of [-1, 1]) prop.box(0.06, 0.36, 0.3, 'red', s * 11.35, 5.16, -14.1);
  // parede norte por dentro, com três janelas altas sobre a passarela
  for (const x of [-7.6, 0, 7.6]) {
    prop
      .box(2.3, 0.14, 0.2, 'stone', x, 3.92, N + 0.1)
      .box(2.3, 0.18, 0.16, 'stone', x, 5.27, N + 0.08)
      .box(0.14, 1.3, 0.14, 'stone', x - 1.08, 4.6, N + 0.07)
      .box(0.14, 1.3, 0.14, 'stone', x + 1.08, 4.6, N + 0.07)
      .box(2.06, 1.24, 0.03, [0xffb45e, 0, 0.5, 1.05], x, 4.59, N + 0.045);
    for (let i = 1; i < 6; i++) prop.box(0.035, 1.24, 0.05, 'iron', x - 1.03 + i * 0.343, 4.59, N + 0.07);
    for (const y of [4.3, 4.7, 5.0]) prop.box(2.06, 0.035, 0.05, 'iron', x, y, N + 0.07);
  }
}

// Carro com a caçamba de metal derretido, correndo sob o telhado.
function ponteRolante() {
  const g = new THREE.Group(),
    p = new Painter();
  p.rb(0.62, 0.16, 0.44, 'gun', 0, 0, 0, 0, 0, 0, 0.02);
  for (const k of [-1, 1]) {
    p.rb(0.56, 0.44, 0.035, 'gun', 0, 0.2, k * 0.2, 0, 0, 0, 0.012);
    for (const e of [-0.17, 0.17])
      p.cyl(0.062, 0.062, 0.09, 'steel', e, 0.272, k * 0.1, 'z', 14).cyl(
        0.022,
        0.022,
        0.16,
        'brass',
        e,
        0.272,
        k * 0.17,
        'z',
        8,
      );
  }
  p.cyl(0.05, 0.06, 0.08, 'steel', 0, -0.1, 0, 'y', 12);
  const car = p.mesh(),
    q = new Painter();
  corrente(q, [0, -0.04, 0], [0, -0.93, 0], 0, 0.62, 'iron');
  q.lathe(
    [
      [0, 0],
      [0.1, 0],
      [0.34, 0.08],
      [0.4, 0.5],
      [0.44, 0.52],
      [0.38, 0.54],
      [0.3, 0.5],
    ],
    'iron',
    0,
    -1.65,
    0,
    'y',
    18,
  )
    .cyl(0.36, 0.36, 0.03, [0xff6a1c, 0, 0.5, 5], 0, -1.16, 0, 'y', 16)
    .tube(
      [
        [-0.4, -1.2, 0],
        [-0.3, -0.98, 0],
        [0, -0.92, 0],
        [0.3, -0.98, 0],
        [0.4, -1.2, 0],
      ],
      0.025,
      'steel',
    );
  const cor = q.mesh();
  g.add(car, cor);
  poeNaCena(g);
  let vx = 0;
  movers.push((t, dt) => {
    const x = Math.sin(t * 0.22) * 10;
    const v = Math.cos(t * 0.22) * 2.2;
    vx = damp(vx, v, 1.5, dt || 0.016);
    g.position.set(x, 4.874, -14.1);
    cor.rotation.z = (vx - v) * 0.22 + Math.sin(t * 1.7) * 0.03;
    cor.rotation.x = Math.sin(t * 1.3) * 0.03;
  });
}

// Eixo das polias e as correias dos esmeris.
function polias() {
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
  poeNaCena(m);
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

// Coletor de vapor sobre as portas, canos, placas e saídas de ar.
function porFora() {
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
    manometro(s * 3.6, 2.25, -12, 0, 1, 0.27);
    manometro(s * 15.4, 2.1, -12, 0, 1, 0.21);
    chapinha(12, s * 14.2, 2.35, -12, 0, 1, 0.92, 0.27, s > 0 ? -0.0271 : -0.0169);
    exaustor(s * 16, 2.55, -23.9, s, 0, s > 0 ? 0.188 : 0.698);
    ligacao(s * 16, 1.55, -22.9, s, 0, 3.86);
    ligacao(s * 12.55, 1.6, -12, 0, 1, 3.8);
    vaza(s * 15.4, 3.2, -11.72, s * 0.5, 0.1, 0.8, 6.5, s > 0 ? 0.578 : 0.712, 1.5);
    vaza(s * 9.1, 4.62, -11.4, 0, -0.7, 0.6, 8, s > 0 ? 0.463 : 0.613, 1.9);
    vaza(s * 3.6, 3.55, -11.7, -s * 0.6, 0, 0.7, 5.5, s > 0 ? 0.21 : 0.67, 1.5);
  });
  chapaParede(5, 0, 4.14, -12, 0, 1, 3.4, 0.64);
}

// Painel, bancadas, bigornas, lingotes e o que se guarda pelos cantos.
function porDentro() {
  painel(0, 1.7, -25.98, 0, 1, 3.3, 9091);
  mx(s => {
    prop
      .box(3, 0.1, 0.9, 'wood', s * 5, 0.92, -25.4)
      .box(0.12, 0.9, 0.8, 'gun', s * 3.7, 0.45, -25.4)
      .box(0.12, 0.9, 0.8, 'gun', s * 6.3, 0.45, -25.4)
      .box(2.6, 0.06, 0.7, 'iron', s * 5, 0.3, -25.4);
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
    det
      .cyl(0.016, 0.016, 0.42, 'wood', s * 10.95, 0.74, -19.15, 'x', 6)
      .rb(0.08, 0.08, 0.16, 'steel', s * 11.16, 0.75, -19.15);
    // pilha de lingotes
    for (let y = 0; y < 3; y++)
      for (let i = 0; i < 4 - y; i++)
        prop
          .push(s * (2.9 + (y % 2) * 0.06), 0.09 + y * 0.16, -20.9 - (i + y * 0.5) * 0.32, 0, 0)
          .rb(0.72, 0.15, 0.25, 'latao', 0, 0, 0, 0, 0, 0, 0.03)
          .pop();
    for (const z of [-17.2, -20.4]) {
      coluna(s * 15.5, 0, 5.63, z, -s, 0, 0.1, 'copper');
      manometro(s * 15.5, 2.45, z, -s, 0, 0.27, 0.1);
    }
    volante(det, 0.2, s * 15.18, 1.5, -20.4, -s, 0);
    painel(s * 15.48, 1.75, -14.1, -s, 0, 1.3, s > 0 ? 633629664 : 1423311963);
    balde(s * 1.7, 0, -14.6);
    balde(s * 2.1, 0, -15);
    corda(s * 14.6, 0, -13);
    saco(s * 14.4, 0, -17.6, 0.3);
    saco(s * 14.5, 0.28, -17.5, 0.5);
    saco(s * 14.3, 0, -18.1, -0.2);
    grade(s * 5.5, -17.4, 1.6, 0.9);
    fumega(s * 5.5, -17.4);
    brasa(s * 8.4, 1.3, -18.1, 0.5);
    oleo(s * 9.7, 2.1, -12.5, 0, -1);
    oleo(s * 15.5, 2.2, -22.7, -s, 0);
    // ganchos pendurados das travessas, acima da cabeça
    pendente(s * 10, 5.35, -16.9, 1.7, 1.5, s < 0);
    pendente(s * 6, 5.35, -21.3, 1.25, 1.5, true);
    pendente(s * 2, 5.35, -13.3, 1.5, 1.3, false);
    for (const x of [2, 6, 10, 14])
      for (let z = -25.4; z < -12.4; z += 0.86)
        for (const k of [-1, 1]) det.sph(0.027, 'steel', s * x + k * 0.085, 5.5, z, 0.6, 1, 1, 5);
  });
}

export function fundicao() {
  mx(s => {
    prop.box(3.2, 0.22, 0.76, 'iron', s * 7.8, 3.05, FZ - 0.25);
    prop.box(0.7, 0.22, 4.9, 'iron', s * 15.75, 3.45, -19.1);
  });
  prop.box(5.4, 0.2, 0.7, 'iron', 0, 3.5, FZ - 0.25);
  teto();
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
      }
    for (const x of [3.4, 6.8, 10]) {
      prop
        .cyl(0.08, 0.08, 2.95, 'iron', s * x, 1.48, -23.5, 'y', 12)
        .cyl(0.16, 0.18, 0.08, 'iron', s * x, 0.04, -23.5, 'y', 12)
        .limb([s * x, 2.3, -23.5], [s * x, 2.94, -24.3], 0.035, 0.035, 'iron', 6)
        .box(0.12, 0.12, 2.5, 'iron', s * x, 2.89, -24.7);
    }
    prop
      .cyl(0.9, 0.9, 2, 'copper', s * 8.4, 2, -19.4, 'z', 20)
      .tor(0.93, 0.06, 'brass', s * 8.4, 2, -18.8, 'z')
      .tor(0.93, 0.06, 'brass', s * 8.4, 2, -20, 'z')
      .dome(0.9, 'copper', s * 8.4, 2, -18.4, 0.4, PI / 2);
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
    spinGear(0.8, 14, s * 8.4, 1.9, -20.75, 'z', s * 0.9, 'brass', 0.16);
    prop
      .cyl(0.085, 0.085, 0.46, 'steel', s * 8.4, 1.9, -20.56, 'z', 14)
      .cyl(0.2, 0.26, 0.12, 'iron', s * 8.4, 1.9, -20.45, 'z', 18);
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
      brilho(s * x, 4.1, z, 1.3, 0xff9a3c);
      lampada(s * x, 3.9, z, 46);
    }
  });
  for (const x of [-11, 11]) prop.box(2.9, 0.16, 2.9, 'iron', x, FH + 0.3, -24.35); // base das chaminés
  ponteRolante();
  porFora();
  porDentro();
  polias();
}

// Cadinho com metal derretido, e a coifa que leva o calor para cima do telhado.
export function cadinho() {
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
  brilho(0, 1.7, -18, 5, 0xff6a20);
  vapor(0, 1.7, -18, 0.7, 0.5);
  acendeBrasa(...aoMundo(0, 2.6, -18));
  for (const [x, z] of [
    [0, 1.2],
    [1.1, -0.6],
    [-1.1, -0.6],
  ])
    lampada(x, 2.3, -18 + z, 70, 0xff7426);
  lampada(0, 3.35, -17.8, 190, 0xff6e22);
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
  for (let i = 0; i < 2; i++) brasa(0, 1.6, -18, 1.5); // solta o dobro das outras
}
