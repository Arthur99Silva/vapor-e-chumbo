// Trilhos, sinal, coluna d'água e o que é comum a tudo o que anda na linha: rodas, engates e para-choques.
import {clamp, suave, TAU} from '../../nucleo/util.ts';
import {Painter} from '../../render/pintor.ts';
import {det, prop} from '../pinceis.js';
import {movers} from '../pontos.js';
import {brumaEmFaixa, poeNaCena} from '../pose.js';
import {volante} from '../valvulas.js';

/** Rodeiros: x de cada par, altura do eixo e raio. */
export const rodeiros = (xs, y = 0.55, r = 0.5) => {
  for (const x of xs)
    for (const z of [17.7, 19.3])
      prop
        .cyl(r, r, 0.14, 'iron', x, y, z, 'z', 18)
        .tor(r, 0.05, 'steel', x, y, z, 'z', TAU, 18)
        .cyl(0.12, 0.12, 0.2, 'brass', x, y, z, 'z', 10);
};

/** Gancho de engate na ponta do vagão. d: para que lado de x ele sai. */
export function gancho(x, y, z, d) {
  det
    .box(0.05, 0.34, 0.26, 'gun', x, y, z)
    .limb([x, y, z], [x + d * 0.16, y, z], 0.035, 0.03, 'steel', 8)
    .tor(0.055, 0.02, 'steel', x + d * 0.2, y + 0.02, z, 'z', TAU * 0.78, 14);
}

/** Par de para-choques de mola. */
export function paraChoque(x, y, z, d) {
  for (const k of [-0.7, 0.7])
    prop
      .lathe(
        [
          [0, 0],
          [0.13, 0],
          [0.13, 0.06],
          [0.085, 0.09],
          [0.07, 0.3],
          [0, 0.3],
        ],
        'gun',
        x,
        y,
        z + k,
        d > 0 ? 'x' : '-x',
        14,
      )
      .cyl(0.2, 0.2, 0.045, 'iron', x + d * 0.32, y, z + k, 'x', 20);
}

/** meio: metade do comprimento. */
export function trilhos({meio}) {
  const l = meio * 2;
  for (const z of [17.75, 19.25]) prop.box(l, 0.09, 0.1, 'steel', 0, 0.1, z).box(l, 0.05, 0.2, 'iron', 0, 0.04, z);
  for (let x = 0.25 - meio; x < meio; x += 1.05) prop.box(0.32, 0.09, 2.5, [0x3b2517, 0, 0.9], x, 0.03, 18.5);
  brumaEmFaixa(0, 18.5, meio - 7, 2.4);
}

// Sinal de braço: desce quando o trem pode passar.
export function sinalFerroviario(s) {
  prop
    .cyl(0.08, 0.12, 5.4, 'gun', 0, 2.7, 0, 'y', 12)
    .cyl(0.24, 0.28, 0.2, 'brassD', 0, 0.1, 0)
    .sph(0.13, 'brass', 0, 5.45, 0);
  for (let y = 0.6; y < 4.8; y += 0.4) det.box(0.34, 0.03, 0.03, 'steel', 0, y, 0.12);
  for (const k of [-0.165, 0.165]) {
    det.cyl(0.016, 0.016, 4.84, 'steel', k, 2.42, 0.12, 'y', 6);
    for (const y of [0.8, 2.6, 4.4]) det.limb([k * 0.3, y, 0.04], [k, y, 0.12], 0.014, 0.014, 'gun', 5);
  }
  const q = new Painter();
  q.rb(0.34, 0.56, 0.03, 'gun', -0.19, -0.11, -0.012, 0, 0, 0, 0.012)
    .rb(1.3, 0.24, 0.05, 'red', 0.62, 0, 0)
    .rb(0.16, 0.245, 0.055, 'enamel', 1.02, 0, 0)
    .cyl(0.09, 0.09, 0.1, 'brass', 0, 0, 0, 'z', 14)
    .cyl(0.1, 0.1, 0.05, 'ember', -0.2, 0.02, 0, 'z', 14)
    .cyl(0.1, 0.1, 0.05, 'teal', -0.2, -0.24, 0, 'z', 14);
  const m = q.mesh();
  m.position.set(0, 4.9, -0.1);
  poeNaCena(m);
  movers.push(t => {
    const u = (t * 0.08 + (s > 0 ? 0.5 : 0)) % 1;
    m.rotation.z = -0.75 * suave(clamp(Math.sin(u * TAU) * 3 + 0.5, 0, 1));
  });
}

// Coluna d'água, com o bico virado para a linha, 2 m ao sul.
export function colunaDagua() {
  prop
    .cyl(0.17, 0.24, 3.6, 'verdi', 0, 1.8, 0, 'y', 16)
    .tube(
      [
        [0, 3.5, 0],
        [0, 3.95, 0.2],
        [0, 3.9, 1.2],
        [0, 3.75, 1.9],
        [0, 3.1, 2],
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
      0,
      3.07,
      2,
      'y',
      16,
    )
    .cyl(0.14, 0.14, 0.02, 'black', 0, 3.1, 2, 'y', 14)
    .cyl(0.3, 0.34, 0.22, 'brassD', 0, 0.11, 0)
    .sph(0.24, 'brass', 0, 3.75, 0);
  volante(prop, 0.3, 0.32, 1.5, 0, 1, 0);
}
