// Enfeites leves que contam história, todos sem colisão.
import {PI, TAU} from '../nucleo/util.ts';
import {noPlano} from './arquitetura.js';
import {cartaz} from './cartazes.js';
import {corrente} from './correntes.js';
import {det} from './pinceis.js';
import {brilho, vaza} from './pose.js';

/* Enfeites leves que contam história. Nenhum tem colisão: nada aqui chama addBox, addCyl, tb ou lampada(), então rotas, coberturas e a luz calculada não mudam. */
const naParede = (x, y, z, nx, nz, f) => noPlano(det, x, y, z, nx, nz, f);

/** Manômetro num cano: derivação, porca e mostrador. f: distância da parede até a frente do cano. */
export function manometro(x, y, z, nx, nz, f, r = 0.085) {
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

export function chapinha(k, x, y, z, nx, nz, w, h, rz = 0) {
  naParede(x, y, z, nx, nz, p => {
    p.push(0, 0, 0.012, 0, 0, rz)
      .rb(w + 0.05, h + 0.05, 0.022, 'iron', 0, 0, 0, 0, 0, 0, 0.006)
      .pop();
  });
  cartaz(k, x + nx * 0.032, y, z + nz * 0.032, nx, nz, w, h, rz);
}

/** Corrente de carga pendurada, com gancho na ponta. */
export function pendente(x, y, z, L, k, deLado) {
  corrente(det, [x, y, z], [x, y - L, z], 0, k);
  det.box(0.12, 0.06, 0.12, 'gun', x, y, z).cyl(0.03, 0.036, 0.09, 'gun', x, y - L - 0.03, z, 'y', 8);
  const q = deLado,
    c = Math.cos(TAU * 0.76) * 0.06,
    e = Math.sin(TAU * 0.76) * 0.06,
    Y = y - L - 0.13;
  det
    .tor(0.06, 0.018, 'steel', x, Y, z, q ? 'x' : 'z', TAU * 0.76, 12)
    .sph(0.018, 'steel', q ? x : x + 0.06, Y, q ? z - 0.06 : z, 1, 1, 1, 6)
    .sph(0.018, 'steel', q ? x : x + c, Y + e, q ? z - c : z, 1, 1, 1, 6);
}

/** Exaustor de parede: caixa de chapa, aletas e coifa; solta vapor em sopros. */
export function exaustor(x, y, z, nx, nz, fase) {
  naParede(x, y, z, nx, nz, p => {
    p.rb(0.78, 0.56, 0.16, 'iron', 0, 0, 0.08, 0, 0, 0, 0.015).box(0.64, 0.42, 0.02, 'soot', 0, 0, 0.162);
    for (let i = 0; i < 5; i++) p.box(0.64, 0.07, 0.012, 'gun', 0, -0.17 + i * 0.085, 0.185, 0.55);
    p.box(0.86, 0.03, 0.3, 'iron', 0, 0.31, 0.15, 0.22);
    for (const a of [-1, 1]) for (const b of [-1, 1]) p.sph(0.018, 'steel', a * 0.355, b * 0.245, 0.165, 1, 1, 0.6, 5);
  });
  vaza(x + nx * 0.24, y - 0.02, z + nz * 0.24, nx, 0.15, nz, 7.5, fase, 2.2);
}

/** Caixa de ligação com eletroduto e luz piloto. */
export function ligacao(x, y, z, nx, nz, H) {
  naParede(x, y, z, nx, nz, p => {
    p.rb(0.3, 0.42, 0.11, 'gun', 0, 0, 0.055, 0, 0, 0, 0.015)
      .rb(0.24, 0.36, 0.012, 'iron', 0, 0, 0.116, 0, 0, 0, 0.004)
      .sph(0.016, 'ember', 0.07, 0.11, 0.125, 1, 1, 0.6, 6)
      .box(0.07, 0.02, 0.02, 'latao', -0.05, -0.04, 0.128)
      .cyl(0.019, 0.019, H, 'iron', 0, 0.21 + H / 2, 0.035, 'y', 7);
    for (let k = 0.5; k < H; k += 0.8) p.box(0.09, 0.03, 0.03, 'gun', 0, 0.21 + k, 0.03);
  });
  brilho(x + nx * 0.14, y + 0.11, z + nz * 0.14, 0.22, 0xff4a22);
}

/** Reservatório de óleo de lampião: vidro com óleo aceso em cinta de latão. */
export function oleo(x, y, z, nx, nz) {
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
  brilho(x + nx * 0.13, y, z + nz * 0.13, 0.62, 0xd08a34);
}

/** Corvo pousado. */
export function corvo(x, y, z, r) {
  det
    .push(x, y, z, 0, r)
    .sph(0.07, 'soot', 0, 0.1, 0, 0.82, 0.86, 1.5, 8)
    .sph(0.043, 'soot', 0, 0.18, 0.085, 1, 1, 1.05, 7)
    .limb([0, 0.176, 0.12], [0, 0.163, 0.188], 0.013, 0.003, 'gun', 5)
    .limb([0, 0.09, -0.07], [0, 0.035, -0.25], 0.036, 0.014, 'soot', 5);
  for (const k of [-0.022, 0.022]) det.limb([k, 0.05, 0], [k, 0, 0.012], 0.005, 0.005, 'gun', 4);
  det.pop();
}

const VIDROS = ['vidro', [0x2b3a22, 0.1, 0.12], [0x4a2a14, 0.1, 0.14]];

/** h: escala da altura; cor: qual dos VIDROS. */
export const garrafa = (x, y, z, h, cor) =>
  det.lathe(
    [
      [0, 0],
      [0.036, 0],
      [0.037, 0.12 * h],
      [0.014, 0.16 * h],
      [0.013, 0.21 * h],
      [0, 0.21 * h],
    ],
    VIDROS[cor],
    x,
    y,
    z,
    'y',
    8,
  );

export function garrafaCaida(x, y, z, r) {
  det.push(x, y, z, 0, r, PI / 2);
  garrafa(0, 0, 0, 1, 1);
  det.pop();
}
