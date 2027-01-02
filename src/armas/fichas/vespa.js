// Wasp SMG: submetralhadora de coronha inteiriça e tambor deitado do lado esquerdo.
import {PI} from '../../nucleo/util.js';
import {ficha} from '../ficha.js';

ficha('vespa', {
  pivos: {
    muzzle: {em: [0, 0.04, -0.445], alma: 0.0068},
    iron_sight: {em: [0, 0.092, 0.02], recuo: 0.2},
    trigger: [0, -0.0125, -0.022],
    eject: [0.027, 0.05, -0.02],
    mag: {pega: [-0.15, 0.03, -0.12], cai: [-0.3, -0.3, 0.12], sai: [-0.085, 0, 0]},
    bolt: {em: [0.026, 0.052, -0.06], pega: [0.027, 0, 0], curso: 0.075, mao: 'D'},
    hand_L: [0, -0.0125, -0.17],
    coil: {em: [0.0255, 0.012, -0.13], livre: 1},
    rail: [0, 0.064, -0.05],
  },
  gatilho: {h: 0.024},
  gravado: 'WASP',
  esquenta: 0.05,
  timbre: 1.07,
  clarao: 0.22,
  reticulo: 'cruz',
  capsula: {r: 0.0044, l: 0.02},
  recuo: {z: 0.75, x: 0.7, r: 0.8, h: 0.06, k: 1.2, cam: 0.06, fov: 0.08},
  mira: {salto: 0.04},
  balanco: {giro: 0.88, passo: 1, queda: 0.9},
  recarga: ['pente', {sobe: 0.04}],
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    corpo
      .linha(0.04)
      .cano({de: 0.07, ate: -0.17, r: 0.026, seg: 26})
      .aneis({em: [0.07], r: 0.029, e: 0.022, seg: 26})
      .aneis({em: [-0.165], r: 0.029, e: 0.014, seg: 26})
      .dome(0.026, 'gun', 0, 0.04, 0.08, 0.5, PI / 2)
      .rb(0.0045, 0.012, 0.1, 'soot', 0.0245, 0.052, -0.02);
    corpo
      .cano({de: -0.17, ate: -0.43, r: 0.0105, s: 'steel', seg: 16})
      .cano({de: -0.175, ate: -0.415, r: 0.023, seg: 24, aberto: true})
      .aneis({em: [-0.415], r: 0.024, e: 0.012, seg: 24})
      .cano({de: -0.418, ate: -0.442, r: 0.013, boca: 0.019, s: 'brass'})
      .furos({filas: 6, n: 8, R: 0.0226, r: 0.0052, de: -0.2, passo: 0.035, defasa: 0.39});
    // fuste e coronha de uma peça só, da braçadeira ao ombro
    corpo
      .perfil(
        [
          [-0.212, 0.034],
          [-0.212, -0.002, 1],
          [-0.17, -0.0155, 1],
          [-0.05, -0.0165, 1],
          [0.06, -0.0155, 1],
          [0.12, -0.018, 1],
          [0.2, -0.046, 1],
          [0.27, -0.073, 1],
          [0.326, -0.09],
          [0.326, 0.03],
          [0.24, 0.036, 1],
          [0.16, 0.034, 1],
          [0.105, 0.038, 1],
          [0.085, 0.034],
        ],
        0.042,
        'wood',
        0,
        0.0165,
      )
      .perfil(
        [
          [0.322, 0.0315],
          [0.333, 0.032, 1],
          [0.338, 0.02, 1],
          [0.335, -0.03, 1],
          [0.338, -0.082, 1],
          [0.331, -0.0925, 1],
          [0.322, -0.0915],
        ],
        0.041,
        'brass',
        0,
        0.003,
      )
      .rb(0.046, 0.03, 0.012, 'brass', 0, 0.012, -0.203, 0, 0, 0, 0.003)
      .firme()
      .argola({y: -0.085, z: 0.27, pe: 0.013})
      .firme(0);
    corpo
      .cabo({e: 0.0345})
      .guardaMato({de: -0.05, ate: 0.004, y: -0.0145, h: 0.044})
      .parafusos({
        r: 0.0042,
        x: 0.02,
        em: [
          [0.008, 0.05],
          [0.008, -0.13],
        ],
        s: 'latao',
      });
    corpo.rb(0.036, 0.034, 0.044, 'brass', -0.022, 0.04, -0.14, 0, 0, 0, 0.003).tube(
      [
        [0.012, 0.062, 0.05],
        [0.02, 0.068, -0.02],
        [0.018, 0.066, -0.1],
        [0.008, 0.062, -0.16],
      ],
      0.0042,
      'copper',
    );
    ferrolho.puxador({base: [0.008, 0.01, 0.024, -0.001], haste: [0.0046, 0.026, 0.012], bola: [0.0082, 0.027]});
    mira.miraFerro(V.iron_sight.em, {base: 0.062, frente: -0.4, eixo: 0.04, cano: 0.0235});
    pente
      .rb(0.07, 0.026, 0.034, 'gun', -0.07, 0.04, -0.14, 0, 0, 0, 0.002)
      .linha(0.028, -0.142)
      .aneis({em: [-0.14], r: 0.05, e: 0.036, s: 'gun', seg: 30})
      .aneis({em: [-0.14], r: 0.043, e: 0.042, seg: 26})
      .aneis({em: [-0.14], r: 0.012, e: 0.05, s: 'steel', seg: 14})
      .voluta(0.036, 0.0022, 'copper', -0.142, 0.028, -0.1175, 'z')
      .gear(0.017, 10, 0.05, 'copper', -0.142, 0.028, -0.14, 'z', 0.3)
      .rebites({n: 10, R: 0.0465, r: 0.0028, z: -0.1215, lado: 1});
    bala
      .cartucho({x: -0.0315, y: 0.044, z: -0.139, r: 0.0044, l: 0.024})
      .cartucho({x: -0.0335, y: 0.035, z: -0.139, r: 0.0044, l: 0.024});
    roda.engrenagem({r: 0.018, dentes: 10, e: 0.007, eixo: [0.005, 0.016, -0.004]});
  },
  detalhe({corpo}) {
    corpo
      .linha(0.04)
      .cintas({n: 4, de: 0.02, passo: -0.008, R: 0.0263, r: 0.001, s: ['brass', 'ouro'], seg: 26})
      .argola({y: 0.0115, z: -0.42, R: 0.008, r: 0.0016, seg: 16})
      .mola(0.0055, 0.001, 0.05, 8, 'steel', -0.018, 0.06, -0.04);
  },
});
