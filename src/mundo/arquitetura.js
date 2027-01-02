// Peças de arquitetura: portas, sacadas, calhas, fios e painéis.
import {lerp, PI, TAU, V3} from '../nucleo/util.ts';
import {sr} from '../nucleo/sorteio.js';
import {addBox} from '../regras/colisao.ts';
import {luz} from '../render/lampadas.js';
import {glows} from './pontos.js';
import {prop} from './pecas.js';
import {det} from './engrenagens.js';

/* n = (nx, nz) aponta para fora da parede */
export const noPlano = (P, x, y, z, nx, nz, f) => {
  P.push(x, y, z, 0, Math.atan2(nx, nz));
  f(P);
  P.pop();
};

let nPorta = 0;

export function porta(x, y, z, nx, nz, toldo) {
  noPlano(prop, x, y, z, nx, nz, p => {
    p.box(1.9, 0.16, 0.5, 'stone', 0, 0.06, 0.16)
      .box(0.2, 2.7, 0.22, 'stone', -0.86, 1.35, 0.06)
      .box(0.2, 2.7, 0.22, 'stone', 0.86, 1.35, 0.06)
      .box(2.1, 0.28, 0.28, 'stone', 0, 2.8, 0.08)
      .box(
        1.56,
        2.6,
        0.08,
        [[0x234a42, 0.1, 0.55], [0x6a261c, 0.1, 0.55], [0x2c4a5e, 0.1, 0.55], 'wood'][nPorta++ % 4],
        0,
        1.36,
        0.03,
      );
    if (toldo)
      p.box(2.3, 0.06, 1, 'iron', 0, 2.98, 0.5, 0.16)
        .limb([-1, 2.45, -0.02], [-1, 2.94, 0.8], 0.02, 0.02, 'gun', 6)
        .limb([1, 2.45, -0.02], [1, 2.94, 0.8], 0.02, 0.02, 'gun', 6);
  });
  noPlano(det, x, y, z, nx, nz, p => {
    for (let i = 0; i < 7; i++) p.box(0.03, 2.5, 0.02, 'soot', -0.66 + i * 0.22, 1.36, 0.075);
    for (const k of [0.5, 1.35, 2.2])
      for (const s of [-1, 1])
        p.rb(0.66, 0.09, 0.03, 'gun', s * 0.4, k, 0.09)
          .sph(0.026, 'steel', s * 0.68, k, 0.105)
          .sph(0.026, 'steel', s * 0.4, k, 0.105)
          .sph(0.026, 'steel', s * 0.14, k, 0.105);
    p.tor(0.06, 0.014, 'latao', 0.12, 1.12, 0.12, 'z', TAU, 16).sph(0.03, 'latao', 0.12, 1.2, 0.1);
  });
}

export function calha2(x, y0, y1, z, nx, nz) {
  noPlano(det, x, 0, z, nx, nz, p => {
    p.cyl(0.075, 0.075, y1 - y0, 'verdi', 0, (y0 + y1) / 2, 0.11, 'y', 10)
      .lathe(
        [
          [0.08, 0],
          [0.2, 0.22],
          [0.21, 0.34],
          [0.17, 0.34],
        ],
        'verdi',
        0,
        y1 - 0.1,
        0.13,
        'y',
        10,
      )
      .limb([0, y0 + 0.12, 0.11], [0, y0, 0.32], 0.075, 0.08, 'verdi', 10);
    for (let y = y0 + 0.5; y < y1; y += 1.5)
      p.cyl(0.095, 0.095, 0.07, 'brassD', 0, y, 0.11, 'y', 10).box(0.26, 0.06, 0.05, 'gun', 0, y, 0.03);
  });
}

export function sacada(x, y, z, nx, nz) {
  noPlano(prop, x, y, z, nx, nz, p => {
    p.box(2.5, 0.14, 0.95, 'stone', 0, 0, 0.47).box(2.6, 0.08, 1, 'brassD', 0, -0.1, 0.47);
    for (const s of [-1, 1]) p.box(0.16, 0.5, 0.55, 'stone', s * 0.95, -0.35, 0.28);
  });
  noPlano(det, x, y, z, nx, nz, p => {
    p.box(2.5, 0.05, 0.05, 'brass', 0, 0.98, 0.9).box(2.5, 0.03, 0.03, 'gun', 0, 0.16, 0.9);
    for (const s of [-1, 1])
      p.box(0.05, 0.05, 0.9, 'brass', s * 1.22, 0.98, 0.45)
        .box(0.03, 0.03, 0.9, 'gun', s * 1.22, 0.16, 0.45)
        .cyl(0.04, 0.04, 1, 'gun', s * 1.22, 0.5, 0.9, 'y', 8)
        .sph(0.065, 'brass', s * 1.22, 1.07, 0.9);
    for (let i = 0; i < 11; i++) p.cyl(0.013, 0.013, 0.82, 'gun', -1.05 + i * 0.21, 0.57, 0.9, 'y', 5);
  });
}

export function placaPend(x, y, z, nx, nz, k) {
  noPlano(prop, x, y, z, nx, nz, p => {
    p.limb([0, 0, 0], [0, 0, 1.15], 0.028, 0.028, 'gun', 7)
      .limb([0, -0.5, 0], [0, 0, 0.75], 0.02, 0.02, 'gun', 7)
      .tor(0.12, 0.018, 'gun', 0, -0.13, 0.2, 'x', TAU, 14)
      .rb(0.07, 0.72, 0.8, k ? 'coatB' : 'coatA', 0, -0.52, 0.68, 0, 0, 0, 0.03)
      .rb(0.08, 0.06, 0.84, 'brass', 0, -0.15, 0.68)
      .rb(0.08, 0.06, 0.84, 'brass', 0, -0.89, 0.68);
    if (k) p.gear(0.24, 12, 0.11, 'brass', 0, -0.52, 0.68, 'x', 0.4, 5);
    else
      p.lathe(
        [
          [0.0, -0.2],
          [0.12, -0.18],
          [0.15, -0.05],
          [0.06, 0.08],
          [0.055, 0.2],
          [0.0, 0.2],
        ],
        'brass',
        0,
        -0.52,
        0.68,
        'y',
        14,
      );
  });
}

// Isolador de porcelana num pino de ferro: p é a ponta do cabo, q onde o pino está fincado.
export function isola(p, q) {
  const P = V3(...p),
    d = P.clone()
      .sub(V3(...q))
      .normalize(),
    c = k => P.clone().addScaledVector(d, k).toArray();
  det
    .limb(q, c(0.03), 0.016, 0.013, 'gun', 6)
    .limb(c(-0.07), c(-0.035), 0.038, 0.03, 'enamel', 9)
    .limb(c(-0.035), c(0.03), 0.03, 0.022, 'enamel', 9);
}

export function fio(a, b, n, q = 1) {
  const P = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    P.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * PI) * q, lerp(a[2], b[2], t)]);
  }
  det.tube(P, 0.014, 'rubber', 22, 4);
  if (n)
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1),
        x = lerp(a[0], b[0], t),
        y = lerp(a[1], b[1], t) - Math.sin(t * PI) * q - 0.16,
        z = lerp(a[2], b[2], t);
      det.cyl(0.035, 0.05, 0.1, 'brass', x, y + 0.1, z, 'y', 8).sph(0.07, 'lamp', x, y, z, 1, 1.15, 1, 9);
      glows.push([x, y, z, 0.85, 0xffa040]);
      luz(x, y, z, 8);
    }
}

// Tubo com flanges, abraçadeiras, registros e manômetros ao longo de uma parede.
export function coluna(x, y0, y1, z, nx, nz, r = 0.09, s = 'copper') {
  noPlano(prop, x, 0, z, nx, nz, p => {
    p.cyl(r, r, y1 - y0, s, 0, (y0 + y1) / 2, r + 0.07, 'y', 12);
  });
  noPlano(det, x, 0, z, nx, nz, p => {
    for (let y = y0 + 0.25; y < y1; y += 1.3) {
      p.cyl(r * 1.5, r * 1.5, 0.06, 'brassD', 0, y, r + 0.07, 'y', 12).cyl(
        r * 1.5,
        r * 1.5,
        0.06,
        'brassD',
        0,
        y + 0.075,
        r + 0.07,
        'y',
        12,
      );
      for (const k of [-1, 1]) p.sph(0.017, 'steel', k * r * 1.25, y + 0.115, r + 0.16, 1, 1, 1, 5);
    }
  });
}

export function painel(x, y, z, nx, nz, w = 1.7) {
  noPlano(prop, x, y, z, nx, nz, p => {
    p.rb(w, 1.15, 0.14, 'gun', 0, 0, 0.07, 0, 0, 0, 0.04)
      .rb(w + 0.1, 0.09, 0.18, 'brass', 0, 0.58, 0.08)
      .rb(w + 0.1, 0.09, 0.18, 'brass', 0, -0.58, 0.08);
  });
  noPlano(det, x, y, z, nx, nz, p => {
    const n = Math.floor(w / 0.42);
    for (let i = 0; i < n; i++) {
      const X = (i - (n - 1) / 2) * 0.42;
      p.dial(0.15, X, 0.26, 0.17);
      p.push(X, 0.26, 0.2, 0, 0, sr(-2, 2)).box(0.012, 0.1, 0.008, 'red', 0, 0.045, 0.03).pop();
      p.cyl(0.03, 0.035, 0.05, 'soot', X, 0.0, 0.16, 'z', 10);
      const a = sr(-0.6, 0.6);
      p.box(0.05, 0.2, 0.02, 'soot', X, -0.3, 0.15)
        .limb([X, -0.3, 0.15], [X, -0.3 + Math.sin(a) * 0.16, 0.32], 0.012, 0.012, 'steel', 6)
        .sph(0.032, i % 3 ? 'black' : 'red', X, -0.3 + Math.sin(a) * 0.16, 0.33);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) p.sph(0.022, 'steel', a * (w / 2 - 0.06), b * 0.5, 0.145);
  });
}

export const grade = (x, z, w, d) => {
  det
    .box(w, 0.03, 0.07, 'gun', x, 0.02, z - d / 2)
    .box(w, 0.03, 0.07, 'gun', x, 0.02, z + d / 2)
    .box(0.07, 0.03, d, 'gun', x - w / 2, 0.02, z)
    .box(0.07, 0.03, d, 'gun', x + w / 2, 0.02, z)
    .box(w, 0.012, d, 'soot', x, 0.006, z);
  for (let i = 1; i < w / 0.13; i++) det.box(0.045, 0.026, d, 'iron', x - w / 2 + i * 0.13, 0.018, z);
};

export const bueiro = (x, z) => {
  det
    .cyl(0.52, 0.52, 0.03, 'iron', x, 0.015, z, 'y', 26)
    .tor(0.5, 0.02, 'gun', x, 0.028, z, 'y', TAU, 30)
    .gear(0.34, 14, 0.03, 'gun', x, 0.022, z, 'y', 0.4, 5);
};

export const saco = (x, y, z, r = 0, s = 'la') =>
  prop.push(x, y, z, 0, r).rb(0.62, 0.3, 0.4, s, 0, 0.15, 0, 0, 0, 0, 0.13).pop();

export const corda = (x, y, z) => {
  for (let i = 0; i < 4; i++) det.tor(0.2 - (i % 2) * 0.02, 0.032, 'linho', x, y + 0.03 + i * 0.055, z, 'y', TAU, 18);
};

export const balde = (x, y, z) =>
  det
    .lathe(
      [
        [0.0, 0],
        [0.12, 0],
        [0.16, 0.28],
        [0.17, 0.29],
        [0.15, 0.29],
        [0.115, 0.03],
      ],
      'steel',
      x,
      y,
      z,
      'y',
      14,
    )
    .tor(0.16, 0.008, 'gun', x, y + 0.3, z, 'x', PI, 12);

export function bobina(x, y, z, r, w) {
  prop
    .cyl(r, r, 0.07, 'woodL', x, y + r, z - w / 2, 'z', 20)
    .cyl(r, r, 0.07, 'woodL', x, y + r, z + w / 2, 'z', 20)
    .cyl(r * 0.72, r * 0.72, w, 'copper', x, y + r, z, 'z', 18);
  for (let i = 0; i < 6; i++)
    det.tor(r * 0.73, 0.025, 'copper', x, y + r, z - w / 2 + ((i + 0.5) * w) / 6, 'z', TAU, 20);
  det.cyl(r * 0.2, r * 0.2, w + 0.16, 'gun', x, y + r, z, 'z', 12);
  addBox(x - r, y, z - w / 2, x + r, y + r * 1.9, z + w / 2, 'wood');
}
