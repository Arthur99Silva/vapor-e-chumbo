// Grande Caldeira, no meio da praça, e o eixo que leva a força dela às casas das bombas.
import {TAU} from '../../nucleo/util.ts';
import {Painter} from '../../render/pintor.ts';
import {steam} from '../../efeitos/particulas.js';
import {mx, pipe} from '../basicas.js';
import {trem} from '../engrenagens.js';
import {det, prop} from '../pinceis.js';
import {movers} from '../pontos.js';
import {brasa, brilho, brumaEmRoda, fumaca, lampada, aoMundo, poeNaCena, vapor, vaza} from '../pose.js';

// Quatro pistões em volta do costado.
function pistoes() {
  for (const [x, z, f] of [
    [2.7, -2.7, 0],
    [-2.7, -2.7, 1.6],
    [2.7, 2.7, 3.1],
    [-2.7, 2.7, 4.7],
  ]) {
    prop
      .cyl(0.3, 0.34, 1.5, 'brass', x, 1.75, z, 'y', 18)
      .cyl(0.37, 0.37, 0.14, 'brassD', x, 1.08, z, 'y', 18)
      .cyl(0.35, 0.35, 0.14, 'copper', x, 2.48, z, 'y', 18)
      .tube(
        [
          [x, 1.5, z],
          [x * 0.8, 1.92, z * 0.8],
          [x * 0.62, 2.1, z * 0.62],
          [x * 0.5, 2.12, z * 0.5],
        ],
        0.06,
        'copper',
        18,
      )
      .push(x * 0.537, 2.118, z * 0.537, 0, Math.atan2(x, z))
      .cyl(0.125, 0.125, 0.05, 'brassD', 0, 0, 0, 'z', 14)
      .cyl(0.085, 0.1, 0.06, 'copper', 0, 0, 0.05, 'z', 14)
      .pop();
    for (let i = 0; i < 8; i++)
      prop.sph(0.03, 'steel', x + Math.cos(i * 0.785) * 0.33, 2.55, z + Math.sin(i * 0.785) * 0.33, 1, 1, 1, 6);
    const p = new Painter();
    p.cyl(0.1, 0.1, 1.5, 'steel', 0, 0, 0, 'y', 14)
      .cyl(0.2, 0.2, 0.16, 'brass', 0, 0.78, 0, 'y', 16)
      .sph(0.09, 'copper', 0, 0.9, 0);
    const m = p.mesh();
    poeNaCena(m);
    const boca = aoMundo(x, 2.7, z);
    movers.push(t => {
      const s = Math.sin(t * 2.6 + f);
      m.position.set(x, 2.55 + s * 0.55, z);
      if (s > 0.985 && Math.random() < 0.3) steam(...boca, 1, 0.35, 0xf0e8da, 0.4);
    });
  }
}

// Passarela técnica em volta do topo, com guarda-corpo e escada de marinheiro.
function passarelaTecnica() {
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

// Trens de engrenagem, na frente e atrás: todo o conjunto trabalha abaixo da passarela, com eixo e mancal presos no costado.
function engrenagens() {
  for (const s of [-1, 1]) {
    const X0 = 0.63,
      Y0 = 3.6,
      E = trem(s * X0, Y0, s * 2.44, 0, s, 0.13, 0.5 * s, [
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
}

export function caldeira() {
  prop
    .cyl(2.35, 2.6, 0.7, 'iron', 0, 1.35, 0, 'y', 8)
    .cyl(2, 2, 5.4, 'cobre', 0, 4.2, 0, 'y', 32)
    .dome(2, 'cobre', 0, 6.9, 0, 0.7);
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
  fumaca(0, 11, 0, 0.6);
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
    brilho(s * 2.4, 2.35, 0, 2.2, 0xff7a28);
    lampada(s * 2.6, 2.3, 0, 34, 0xff7228);
    vapor(s * 3.3, 6.4, 0, 1.2, 0.9);
  });
  pistoes();
  passarelaTecnica();
  engrenagens();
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
  mx(s => {
    brasa(s * 2.3, 2.3, 0, 0.35);
    vaza(s * 3.3, 4.4, 0.22, s * 0.3, 0, 1, 6, s > 0 ? 0.255 : 0.502, 1.8);
  });
  brumaEmRoda(0, 0, 3.4, 6);
}

// Eixo de transmissão que cruza o pátio, da Grande Caldeira à casa das bombas do lado s.
export function eixoDeTransmissao(s) {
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
  poeNaCena(m);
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
  }
  prop
    .rb(0.5, 1.7, 0.5, 'gun', s * 20.2, 5, 1.4)
    .rb(0.6, 0.14, 0.6, 'brass', s * 20.2, 5.9, 1.4)
    .rb(1.5, 0.62, 0.6, 'iron', s * 1.98, 5.85, 1.4, 0, 0, 0, 0.05)
    .rb(0.1, 0.74, 0.72, 'brassD', s * 2.68, 5.85, 1.4, 0, 0, 0, 0.03);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) det.cyl(0.03, 0.03, 0.05, 'steel', s * 2.75, 5.85 + a * 0.29, 1.4 + b * 0.28, 'x', 6);
}
