// Skillet Machine Gun: metralhadora portátil de prato, com camisa aletada, caixa de mola-relógio à esquerda e bipé recolhido.
import {PI} from '../../nucleo/util.ts';
import {emVolta} from '../forja.ts';
import {ficha} from '../ficha.ts';
import type {Rodela} from '../../render/pintor.ts';

ficha('lewis', {
  pivos: {
    muzzle: {em: [0, 0.03, -0.75], alma: 0.0075},
    iron_sight: {em: [0, 0.152, 0.02], recuo: 0.2},
    trigger: [0, -0.019, -0.022],
    eject: [0.03, 0.03, -0.14],
    mag: {pega: [-0.082, 0.088, -0.13], cai: [-0.34, -0.26, 0.14], sai: [0, 0.06, 0], prato: [0, 0, -0.15]},
    bolt: {em: [0.032, 0.04, -0.06], pega: [0.029, 0, 0], curso: 0.085, mao: 'D'},
    hand_R: [0, -0.046, 0.0205],
    hand_L: {em: [0, -0.066, -0.3], pose: 'H'},
    coil: {em: [0.033, 0.012, -0.03], livre: 1},
    rail: [0, 0.125, 0],
  },
  gatilho: {h: 0.026},
  quadril: [0, -0.02, -0.02],
  gravado: 'SKILLET 47',
  esquenta: 0.045,
  timbre: 0.87,
  reticulo: 'tres',
  capsula: {r: 0.0052, l: 0.046},
  recuo: {z: 1, x: 0.8, r: 1, h: 0.12, k: 0.95, cam: 0.14, fov: 0.2},
  mira: {salto: 0.014},
  balanco: {giro: 1.3, passo: 1.1, queda: 1.25},
  boneco: {segura: [0.11, -0.18, -0.27], recarga: 'rec_prato'},
  recarga: ['pente', {peso: 1.3, sobe: -0.01, pega: 'U', alto: 1}],
  inspecao: {gira: 0.7},
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    const Y = 0.03;
    corpo
      .linha(Y)
      .cano({de: -0.23, ate: -0.65, r: 0.036, seg: 28})
      .aneis({em: [-0.24, -0.645], r: 0.04, e: 0.02, seg: 28})
      .cano({de: -0.65, ate: -0.7, r: 0.026, boca: 0.036, seg: 26})
      .cano({de: -0.66, ate: -0.74, r: 0.012, s: 'steel', seg: 16})
      .aneis({em: [-0.4, -0.52], r: 0.0385, e: 0.012, s: 'copper', seg: 28})
      .palhetas({
        n: 14,
        R: 0.038,
        z: -0.29,
        tam: [0.0022, 0.009, 0.035],
        s: 'gun',
        gira: a => a + PI / 2,
        lado: 1,
        exato: 1,
      });
    corpo
      .perfil(
        [
          [-0.23, 0.059],
          [0.05, 0.059],
          [0.066, 0.05],
          [0.07, -0.006],
          [0.06, -0.0165],
          [-0.23, -0.0165],
        ],
        0.056,
        'gun',
        0,
        0.003,
      )
      .rb(0.06, 0.02, 0.285, 'brass', 0, -0.012, -0.083, 0, 0, 0, 0.003)
      .rb(0.05, 0.016, 0.12, 'brass', 0, 0.063, -0.16, 0, 0, 0, 0.003)
      .cyl(0.012, 0.012, 0.022, 'steel', 0, 0.074, -0.15, 'y', 16);
    corpo
      .cabo({y: -0.0705})
      .coronha({caixa: [0.064, 0.05, -0.01], ombro: [0.306, 0.042, -0.084], e: 0.044})
      .guardaMato({de: -0.046, ate: 0.003, y: -0.02, h: 0.044})
      .perfil(
        [
          [0.018, 0.055],
          [0.024, 0.116],
          [0.046, 0.116],
          [0.056, 0.055],
        ],
        0.0165,
        'gun',
        0,
        0.002,
      )
      .rb(0.034, 0.012, 0.062, 'gun', 0, 0.119, 0.02, 0, 0, 0, 0.002); // torre da alça, acima do prato
    for (const s of [-1, 1])
      corpo
        .limb([s * 0.012, 0.006, -0.6], [s * 0.036, -0.02, -0.365], 0.0052, 0.0052, 'steel', 10)
        .rb(0.014, 0.014, 0.024, 'gun', s * 0.037, -0.0205, -0.355, 0, 0, 0, 0.002)
        .limb([s * 0.034, -0.017, -0.352], [s * 0.024, 0.004, -0.352], 0.005, 0.005, 'gun', 8);
    corpo
      .aneis({em: [-0.352], r: 0.039, e: 0.014, s: 'gun', seg: 28})
      .aneis({em: [-0.598], r: 0.0395, e: 0.012, s: 'gun', seg: 28}); // bipé recolhido, preso por duas braçadeiras
    corpo
      .punhoVertical({y: -0.066, z: -0.3, h: 0.088})
      .rb(0.03, 0.026, 0.04, 'gun', 0, -0.0125, -0.3, 0, 0, 0, 0.004)
      .aneis({em: [-0.3], r: 0.039, e: 0.018, s: 'gun', seg: 28})
      .cyl(0.03, 0.03, 0.036, 'brass', -0.034, 0.01, -0.05, 'x', 24)
      .voluta(0.022, 0.0018, 'copper', -0.0525, 0.01, -0.05, 'x'); // caixa da mola-relógio, como nas metralhadoras de prato
    ferrolho.puxador({base: [0.0085, 0.013, 0.03, -0.001], haste: [0.0046, 0.026, 0.013], bola: [0.0088, 0.029]});
    mira.miraFerro(V.iron_sight.em, {base: 0.1235, frente: -0.64, eixo: Y, cano: 0.04});
    const [, , Z] = V.mag.prato!;
    for (const [a, b, h, s, y, seg] of [
      [0.086, 0.09, 0.016, 'gun', 0.084, 36],
      [0.084, 0.086, 0.014, 'brass', 0.098, 36],
      [0.03, 0.034, 0.012, 'gun', 0.109, 22],
      [0.01, 0.01, 0.01, 'brass', 0.119, 14],
      [0.0125, 0.0155, 0.014, 'steel', 0.0735, 18],
    ] as Rodela[])
      pente.cyl(a, b, h, s, 0, y, Z, 'y', seg);
    emVolta({n: 24, R: 0.06, exato: 1}, (x, z, a, k) =>
      pente.box(0.004, 0.02, 0.05, k % 2 ? 'brassD' : 'gun', x, 0.094, Z + z, 0, a),
    );
    emVolta({n: 12, R: 0.08, exato: 1}, (x, z) => pente.sph(0.0034, 'steel', x, 0.1055, Z + z, 1, 1, 1, 6));
    emVolta({n: 16, R: 0, exato: 1}, (x, z, a) =>
      bala
        .push(0, 0.0745, Z, 0, a)
        .cyl(0.0042, 0.0042, 0.03, 'latao', 0, 0, 0.066, 'z', 10)
        .cyl(0.0012, 0.004, 0.014, 'cobre', 0, 0, 0.044, 'z', 10)
        .pop(),
    ); // coroa de cartuchos, vista por baixo no prato cheio
    roda.engrenagem({r: 0.022, dentes: 14, e: 0.008, raios: 5, eixo: [0.006, 0.016, -0.002]});
  },
  detalhe({corpo}) {
    corpo
      .filete({n: 9, x: 0.03, y: -0.012, de: 0.05, ate: -0.22})
      .parafusos({
        r: 0.0055,
        x: 0.0278,
        em: [
          [0.042, 0.045],
          [0.042, -0.21],
        ],
      })
      .cyl(0.008, 0.008, 0.022, 'copper', 0.035, 0.004, 0.04, 'x', 12);
    emVolta({n: 9, R: 0.0355, lado: 1, exato: 1}, (x, y) =>
      corpo.cyl(0.0032, 0.0032, 0.38, 'steel', x, 0.03 + y, -0.44, 'z', 6),
    );
  },
});
