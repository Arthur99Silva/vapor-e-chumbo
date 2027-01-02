// Enfeites leves que contam história, todos sem colisão.
import * as THREE from 'three';
import {lerp, PI, TAU} from '../nucleo/util.ts';
import {_s, semeia, spick, sr} from '../nucleo/sorteio.js';
import {HX, HZ} from '../regras/medidas.ts';
import {fogos, glows, grelhas, juntas} from './pontos.js';
import {mx} from './pecas.js';
import {det} from './engrenagens.js';
import {cartaz} from './cartazes.js';
import {fio, isola, noPlano} from './arquitetura.js';
import {corrente} from './correntes.js';

/* Enfeites leves que contam história. Nenhum tem colisão: nada aqui chama addBox, addCyl, tb ou luz(), então rotas, coberturas e a luz calculada não mudam. */
const naParede = (x, y, z, nx, nz, f) => noPlano(det, x, y, z, nx, nz, f);

// Manômetro num cano: derivação, porca e mostrador. f: distância da parede até a frente do cano.
function manometro(x, y, z, nx, nz, f, r = 0.085) {
  naParede(x, y, z, nx, nz, p =>
    p
      .limb([0, 0, f - 0.05], [0, 0, f + 0.08], 0.02, 0.02, 'latao', 7)
      .cyl(0.032, 0.032, 0.03, 'steel', 0, 0, f + 0.03, 'z', 6),
  );
  det
    .push(x + nx * (f + 0.09), y, z + nz * (f + 0.09), 0, Math.atan2(nx, nz))
    .medidor(r)
    .pop();
}

function chapinha(k, x, y, z, nx, nz, w, h, rz = 0) {
  naParede(x, y, z, nx, nz, p => {
    p.push(0, 0, 0.012, 0, 0, rz)
      .rb(w + 0.05, h + 0.05, 0.022, 'iron', 0, 0, 0, 0, 0, 0, 0.006)
      .pop();
  });
  cartaz(k, x + nx * 0.032, y, z + nz * 0.032, nx, nz, w, h, rz);
}

// Corrente de carga pendurada, com gancho na ponta.
function pendente(x, y, z, L, k = 1.5) {
  corrente(det, [x, y, z], [x, y - L, z], 0, k);
  det.box(0.12, 0.06, 0.12, 'gun', x, y, z).cyl(0.03, 0.036, 0.09, 'gun', x, y - L - 0.03, z, 'y', 8);
  const q = sr() < 0.5,
    c = Math.cos(TAU * 0.76) * 0.06,
    e = Math.sin(TAU * 0.76) * 0.06,
    Y = y - L - 0.13;
  det
    .tor(0.06, 0.018, 'steel', x, Y, z, q ? 'x' : 'z', TAU * 0.76, 12)
    .sph(0.018, 'steel', q ? x : x + 0.06, Y, q ? z - 0.06 : z, 1, 1, 1, 6)
    .sph(0.018, 'steel', q ? x : x + c, Y + e, q ? z - c : z, 1, 1, 1, 6);
}

// Exaustor de parede: caixa de chapa, aletas e coifa; solta vapor em sopros.
function exaustor(x, y, z, nx, nz, fase) {
  naParede(x, y, z, nx, nz, p => {
    p.rb(0.78, 0.56, 0.16, 'iron', 0, 0, 0.08, 0, 0, 0, 0.015).box(0.64, 0.42, 0.02, 'soot', 0, 0, 0.162);
    for (let i = 0; i < 5; i++) p.box(0.64, 0.07, 0.012, 'gun', 0, -0.17 + i * 0.085, 0.185, 0.55);
    p.box(0.86, 0.03, 0.3, 'iron', 0, 0.31, 0.15, 0.22);
    for (const a of [-1, 1]) for (const b of [-1, 1]) p.sph(0.018, 'steel', a * 0.355, b * 0.245, 0.165, 1, 1, 0.6, 5);
  });
  juntas.push([x + nx * 0.24, y - 0.02, z + nz * 0.24, nx, 0.15, nz, 7.5, fase, 2.2]);
}

// Caixa de ligação com eletroduto e luz piloto.
function ligacao(x, y, z, nx, nz, H) {
  naParede(x, y, z, nx, nz, p => {
    p.rb(0.3, 0.42, 0.11, 'gun', 0, 0, 0.055, 0, 0, 0, 0.015)
      .rb(0.24, 0.36, 0.012, 'iron', 0, 0, 0.116, 0, 0, 0, 0.004)
      .sph(0.016, 'ember', 0.07, 0.11, 0.125, 1, 1, 0.6, 6)
      .box(0.07, 0.02, 0.02, 'latao', -0.05, -0.04, 0.128)
      .cyl(0.019, 0.019, H, 'iron', 0, 0.21 + H / 2, 0.035, 'y', 7);
    for (let k = 0.5; k < H; k += 0.8) p.box(0.09, 0.03, 0.03, 'gun', 0, 0.21 + k, 0.03);
  });
  glows.push([x + nx * 0.14, y + 0.11, z + nz * 0.14, 0.22, 0xff4a22]);
}

// Reservatório de óleo de lampião: vidro com óleo aceso em cinta de latão.
function oleo(x, y, z, nx, nz) {
  naParede(x, y, z, nx, nz, p => {
    const V = [0xe8b45a, 0, 0.3, 1.15];
    p.rb(0.2, 0.56, 0.04, 'gun', 0, 0, 0.02, 0, 0, 0, 0.01)
      .cyl(0.072, 0.072, 0.34, V, 0, 0, 0.13, 'y', 12)
      .cyl(0.082, 0.09, 0.07, 'latao', 0, -0.2, 0.13, 'y', 12)
      .lathe(
        [
          [0, 0],
          [0.084, 0],
          [0.084, 0.05],
          [0.03, 0.1],
          [0.02, 0.15],
          [0, 0.15],
        ],
        'latao',
        0,
        0.17,
        0.13,
        'y',
        12,
      );
    for (const k of [-0.07, 0.07]) p.tor(0.076, 0.008, 'brassD', 0, k, 0.13, 'y', TAU, 16);
    p.limb([0, 0.31, 0.13], [0, 0.42, 0.02], 0.012, 0.012, 'cobre', 6);
  });
  glows.push([x + nx * 0.13, y, z + nz * 0.13, 0.62, 0xd08a34]);
}

// Corvo pousado.
function corvo(x, y, z, r) {
  det
    .push(x, y, z, 0, r)
    .sph(0.07, 'soot', 0, 0.1, 0, 0.82, 0.86, 1.5, 8)
    .sph(0.043, 'soot', 0, 0.18, 0.085, 1, 1, 1.05, 7)
    .limb([0, 0.176, 0.12], [0, 0.163, 0.188], 0.013, 0.003, 'gun', 5)
    .limb([0, 0.09, -0.07], [0, 0.035, -0.25], 0.036, 0.014, 'soot', 5);
  for (const k of [-0.022, 0.022]) det.limb([k, 0.05, 0], [k, 0, 0.012], 0.005, 0.005, 'gun', 4);
  det.pop();
}

const garrafa = (x, y, z, h = 1, c = 'vidro') =>
  det.lathe(
    [
      [0, 0],
      [0.036, 0],
      [0.037, 0.12 * h],
      [0.014, 0.16 * h],
      [0.013, 0.21 * h],
      [0, 0.21 * h],
    ],
    c,
    x,
    y,
    z,
    'y',
    8,
  );

export function miudezas() {
  const _g = _s,
    N = -HZ,
    S = HZ;
  semeia(6262);
  mx(s => {
    // manômetros nos canos que já existem
    for (const y of [2.25]) manometro(s * 3.6, y, -12, 0, 1, 0.27);
    manometro(s * 15.4, 2.1, -12, 0, 1, 0.21);
    manometro(s * 19.98, 2.15, 5.4, -s, 0, 0.25);
    manometro(s * 28, 2.05, -5.4, s, 0, 0.27);
    for (const z of [-17.2, -20.4]) manometro(s * 15.5, 2.45, z, -s, 0, 0.27, 0.1);
    for (const z of [-13.3, 8.7]) manometro(s * 31.62, 1.95, z, s, 0, 0.21, 0.075);
    // placas
    chapinha(12, s * 14.2, 2.35, -12, 0, 1, 0.92, 0.27, sr(-0.03, 0.03));
    chapinha(13, s * 28, 2.3, 0.15, s, 0, 0.88, 0.26, sr(-0.03, 0.03));
    if (s < 0) chapinha(12, s * 20, 2.3, -3.7, -s, 0, 0.88, 0.26);
    else chapinha(13, s * 20, 2.45, 4.1, -s, 0, 0.88, 0.26, 0.04);
    chapinha(s > 0 ? 14 : 15, s * 31, 2.3, 9.15, -s, 0, 0.5, 0.31);
    chapinha(s > 0 ? 15 : 14, s * 31, 2.3, -12.85, -s, 0, 0.5, 0.31);
    chapinha(s > 0 ? 14 : 15, s * 33.8, 2.35, N, 0, 1, 0.56, 0.35, sr(-0.05, 0.05));
    chapinha(16, s * 20.45, 1.75, -5.05, s, 0, 0.34, 0.48);
    // exaustores, caixas de ligação e óleo
    exaustor(s * HX, 2.35, -4, -s, 0, sr());
    exaustor(s * 16, 2.55, -23.9, s, 0, sr());
    if (s > 0) exaustor(28, 2.5, N, 0, 1, sr());
    ligacao(s * HX, 1.62, -3.2, -s, 0, 1.5);
    ligacao(s * 16, 1.55, -22.9, s, 0, 3.86);
    ligacao(s * 12.55, 1.6, -12, 0, 1, 3.8);
    ligacao(s * 31.6, 1.6, -12.85, s, 0, 1.21);
    oleo(s * 20.45, 2.5, -5.05, s, 0);
    oleo(s * 9.7, 2.1, -12.5, 0, -1);
    oleo(s * 15.5, 2.2, -22.7, -s, 0);
    // correntes: pontes da fundição, passarelas e cobertura da estação. Terminam acima da cabeça
    pendente(s * 10, 5.35, -16.9, 1.7);
    pendente(s * 6, 5.35, -21.3, 1.25);
    pendente(s * 2, 5.35, -13.3, 1.5, 1.3);
    pendente(s * 12.5, 3.05, 3.1, 0.5, 1.1);
    pendente(s * 13.7, 3.05, -2.9, 0.42, 1.1);
    pendente(s * 5, 4.38, 23.3, 1.05, 1.2);
    corrente(det, [s * 12.2, 3.06, -4.2], [s * 12.2, 3.06, -0.4], 0.42, 1.3, 'iron');
    // rebites: vigas da fundição, bordas da passarela e testeira da estação
    for (const x of [2, 6, 10, 14])
      for (let z = -25.4; z < -12.4; z += 0.86)
        for (const k of [-1, 1]) det.sph(0.027, 'steel', s * x + k * 0.085, 5.5, z, 0.6, 1, 1, 5);
    for (const [x, k] of [
      [12, -1],
      [14.2, 1],
    ])
      for (let z = -4.7; z < 4.9; z += 0.62) det.sph(0.024, 'steel', s * (x + k * 0.012), 3.15, z, 0.6, 1, 1, 5);
    for (let x = 0.5; x < 20.4; x += 0.9) det.sph(0.024, 'steel', s * x, 4.3, 21.93, 1, 1, 0.6, 5);
    // cabos entre os prédios, em pares desencontrados, com corvos
    for (const [a, b, q] of [
      [[16.2, 5.95, -20.6], [27.4, 7.5, N + 0.1], 0.9],
      [[24.6, 4.5, -6.2], [26.4, 7.4, N + 0.1], 1.3],
      [[26.6, 4.5, 6.2], [33.6, 7.3, S - 0.1], 1.3],
      [[28.1, 4.5, 3], [HX - 0.1, 7.3, 9.4], 0.8],
    ])
      for (const k of [0, 1]) {
        const A = [s * (a[0] + k * 0.22), a[1] - k * 0.12, a[2]],
          B = [s * (b[0] + k * 0.3), b[1] - k * 0.2, b[2]];
        fio(A, B, 0, q * (1 + k * 0.22));
        isola(
          A,
          a[0] < 20 ? [s * 15.9, A[1] - 0.1, A[2] + k * 0.1] : [s * Math.min(a[0] + k * 0.22, 28.26), 4.2, A[2]],
        );
        isola(
          B,
          B[2] < -25
            ? [B[0], B[1] - 0.05, N - 0.02]
            : B[2] > 25
              ? [B[0], B[1] - 0.05, S + 0.02]
              : [s * (HX + 0.02), B[1] - 0.05, B[2]],
        );
      }
    {
      const t = 0.42,
        a = [24.6, 4.5, -6.2],
        b = [26.4, 7.4, N + 0.1];
      for (const e of [t, t + 0.035, t + 0.16])
        corvo(
          s * lerp(a[0], b[0], e),
          lerp(a[1], b[1], e) - Math.sin(e * PI) * 1.3 + 0.014,
          lerp(a[2], b[2], e),
          (s * PI) / 2 + sr(-0.5, 0.5),
        );
    }
    corvo(s * 31.3, 3.15, 12.9, sr(TAU));
    corvo(s * 31.25, 3.15, -8.2, sr(TAU));
    corvo(s * 4.6, 2.15, 4.8, sr(TAU));
    corvo(s * 21.4, 4.25, -5.6, sr(TAU));
    corvo(s * 13.9, 6.31, -11.8, sr(TAU));
    // restos pelo chão e nos bancos
    for (const [x, y, z] of [
      [3.3, 1.44, 25.2],
      [3.5, 1.44, 25.35],
      [4.6, 1.44, 25.15],
      [5.9, 0.97, -25.3],
      [6.15, 0.97, -25.5],
      [32.3, 0, 3.9],
      [32.45, 0, 3.72],
      [18.9, 0, -8.6],
      [43.2, 0, 24.4],
    ])
      garrafa(s * x, y, z, sr(0.85, 1.2), spick(['vidro', [0x2b3a22, 0.1, 0.12], [0x4a2a14, 0.1, 0.14]]));
    det.push(s * 29.9, 0.037, -4.9, 0, sr(TAU), PI / 2);
    det
      .lathe(
        [
          [0, 0],
          [0.036, 0],
          [0.037, 0.12],
          [0.014, 0.16],
          [0.013, 0.21],
          [0, 0.21],
        ],
        [0x2b3a22, 0.1, 0.12],
        0,
        0,
        0,
        'y',
        8,
      )
      .pop();
    for (const [x, z, n] of [
      [11.4, 16.7, 9],
      [13.2, 20.7, 8],
      [6.6, -24.6, 7],
      [33.9, -24.6, 7],
    ])
      for (let i = 0; i < n; i++)
        det.add(
          new THREE.IcosahedronGeometry(sr(0.035, 0.1), 0),
          'soot',
          s * (x + sr(-0.5, 0.5)),
          0.04,
          z + sr(-0.3, 0.3),
          sr(3),
          sr(3),
          0,
        );
    // juntas que vazam e grelhas que fumegam
    juntas.push(
      [s * 31.2, 3.42, N + 0.32, 0, -0.25, 1, 9, sr(), 1.6],
      [s * 15.4, 3.2, -11.72, s * 0.5, 0.1, 0.8, 6.5, sr(), 1.5],
      [s * 9.1, 4.62, -11.4, 0, -0.7, 0.6, 8, sr(), 1.9],
      [s * 3.6, 3.55, -11.7, -s * 0.6, 0, 0.7, 5.5, sr(), 1.5],
      [s * 21.9, 3.35, 5.15, 0, -0.4, -0.9, 7, sr(), 1.4],
      [s * 3.3, 4.4, 0.22, s * 0.3, 0, 1, 6, sr(), 1.8],
      [s * 31.85, 2.3, 8.7, s, 0.1, 0, 8.5, sr(), 1.3],
    );
    grelhas.push([s * 7.8, -10.6], [s * 17, 6.2], [s * 5.5, -17.4], [s * 9.6, 3.4], [s * 24, 14.4]);
    fogos.push([s * 8.4, 1.3, -18.1, 0.5], [s * 2.3, 2.3, 0, 0.35]);
  });
  fogos.push([0, 1.6, -18, 1.5], [0, 1.6, -18, 1.5]);
  semeia(_g);
}
