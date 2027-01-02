// Auto Nailer: fuzil pneumático. Pistão em cima, tambor de fita de pregos embaixo, tanque de ar como coronha.
import {PI, TAU} from '../../nucleo/util.ts';
import {ficha} from '../ficha.ts';
import type {Forja} from '../forja.ts';

ficha('pregos', {
  pivos: {
    muzzle: [0, 0.034, -0.56],
    iron_sight: {em: [0, 0.135, -0.13], recuo: 0.33},
    trigger: [0, -0.0165, -0.022],
    eject: [0.022, 0.076, -0.1],
    mag: {pega: [-0.056, -0.105, -0.132]},
    bolt: {em: [0, 0.076, -0.07], pega: [-0.041, 0, 0.05], curso: 0.05},
    hand_L: [0, -0.022, -0.36],
    coil: {em: [0.034, 0.02, -0.03], livre: 1},
    rail: [0, 0.1, -0.1],
  },
  gatilho: {h: 0.026},
  acabamento: 'oliva',
  gravado: 'AUTO NAILER',
  timbre: 1.04,
  clarao: 0.1,
  vapor: 1,
  escapa: 'trava',
  crava: 1,
  traco: [0.022, 130],
  reticulo: 'pregos',
  recuo: {z: 0.95, x: 0.85, r: 0.7, h: 0.1, k: 1.1, cam: 0.1, fov: 0.14},
  mira: {salto: 0.028},
  balanco: {giro: 1.05, passo: 1, queda: 1.05},
  capsula: {tiro: 0},
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    corpo
      .rb(0.056, 0.07, 0.26, 'verdi', 0, 0.024, -0.07)
      .rb(0.06, 0.014, 0.27, 'brass', 0, -0.012, -0.07)
      .rb(0.06, 0.012, 0.27, 'brass', 0, 0.058, -0.07)
      .cabo()
      .guardaMato({de: -0.05, ate: 0.004, y: -0.018});
    // tanque de ar como coronha, com apoio de couro e soleira
    corpo
      .linha(0.01)
      .aneis({em: [0.19], r: 0.03, e: 0.2, s: 'copper', seg: 24})
      .dome(0.03, 'brass', 0, 0.01, 0.285, 0.7, PI / 2)
      .aneis({em: [0.1, 0.27], r: 0.0325, e: 0.012, seg: 24})
      .cyl(0.022, 0.022, 0.07, 'gun', 0, 0.016, 0.072, 'z', 16);
    corpo
      .perfil(
        [
          [0.085, 0.062],
          [0.15, 0.059, 1],
          [0.24, 0.058, 1],
          [0.306, 0.056],
          [0.306, 0.034],
          [0.2, 0.034],
          [0.085, 0.034],
        ],
        0.034,
        'leather',
        0,
        0.009,
      )
      .perfil(
        [
          [0.298, 0.06],
          [0.311, 0.061, 1],
          [0.317, 0.05, 1],
          [0.313, -0.02, 1],
          [0.316, -0.07, 1],
          [0.309, -0.082, 1],
          [0.298, -0.08],
        ],
        0.042,
        'gun',
        0,
        0.004,
      )
      .rb(0.03, 0.02, 0.03, 'gun', 0, -0.03, 0.286, 0.5, 0, 0, 0.004);
    corpo
      .rb(0.036, 0.036, 0.3, 'gun', 0, 0.034, -0.34)
      .rb(0.042, 0.02, 0.1, 'brass', 0, 0.034, -0.26)
      .rb(0.05, 0.05, 0.03, 'brass', 0, 0.034, -0.47, 0, 0, 0, 0.003)
      .rb(0.022, 0.022, 0.07, 'steel', 0, 0.034, -0.52)
      .cyl(0.0045, 0.0045, 0.06, 'soot', 0, 0.034, -0.545, 'z', 8)
      .ranhuras({n: 5, de: -0.31, passo: 0.034, tam: [0.003, 0.012, 0.026], x: [-0.0185, 0.0185], y: 0.034});
    for (const s of [-1, 1])
      corpo
        .linha(0.057, s * 0.022)
        .aneis({em: [-0.33], r: 0.0062, e: 0.24, s: 'copper', seg: 12})
        .aneis({em: [-0.22, -0.44], r: 0.0085, e: 0.012, seg: 12});
    corpo.ranhuras({em: [-0.28, -0.4], tam: [0.05, 0.012, 0.01], y: 0.052, s: 'gun', quina: 0.002}); // tubos de ar sobre o cano
    corpo
      .tube(
        [
          [-0.008, 0.0, 0.135],
          [-0.03, -0.012, 0.115],
          [-0.05, -0.02, 0.08],
          [-0.05, 0.0, 0.0],
          [-0.046, 0.03, -0.08],
          [-0.028, 0.043, -0.125],
        ],
        0.0075,
        'rubber',
        22,
      )
      .cyl(0.0105, 0.0105, 0.016, 'brass', -0.031, 0.043, -0.125, 'x', 14)
      .rb(0.042, 0.03, 0.12, 'wood', 0, 0.006, -0.36)
      .tube(
        [
          [-0.012, -0.026, -0.13],
          [-0.012, -0.01, -0.16],
          [-0.012, 0.012, -0.19],
          [-0.012, 0.026, -0.215],
        ],
        0.003,
        'brass',
        12,
      )
      .rb(0.044, 0.02, 0.064, 'brass', 0, -0.024, -0.132);
    corpo
      .linha(0.076)
      .aneis({em: [-0.13], r: 0.022, e: 0.13, seg: 22})
      .aneis({em: [-0.07, -0.19], r: 0.0245, e: 0.01, s: 'copper', seg: 22})
      .aneis({em: [-0.13], r: 0.0242, e: 0.022, s: 'gun', seg: 24})
      .rb(0.03, 0.016, 0.11, 'gun', 0, 0.062, -0.13, 0, 0, 0, 0.002); // cilindro do pistão: a alça fica nele, que é fixo; só a haste recua
    ferrolho
      .cyl(0.017, 0.017, 0.1, 'steel', 0, 0, 0.02, 'z', 18)
      .cyl(0.021, 0.021, 0.016, 'brass', 0, 0, 0.065, 'z', 18)
      .cyl(0.0045, 0.0045, 0.026, 'steel', -0.026, 0, 0.05, 'x')
      .sph(0.0085, 'brass', -0.041, 0, 0.05);
    mira.miraFerro(V.iron_sight.em, {base: 0.0965, frente: -0.47, eixo: 0.034, cano: 0.025, face: 1});
    // tambor alinhado ao cano: cada prego fica com a cabeça para o atirador e a ponta para a frente, preso por dois arames de cobre
    const Y = -0.1,
      Z = -0.132,
      prego = (q: Forja, x: number, y: number) =>
        q
          .firme()
          .cyl(0.0024, 0.0024, 0.052, 'steel', x, y, Z, 'z', 7)
          .cyl(0.0024, 0.0002, 0.009, 'steel', x, y, Z - 0.0305, 'z', 7)
          .cyl(0.0046, 0.0046, 0.0024, 'steel', x, y, Z + 0.027, 'z', 9)
          .firme(0);
    pente
      .linha(Y)
      .aneis({em: [Z], r: 0.0475, e: 0.044, s: 'verdi', seg: 30})
      .aneis({em: [Z + 0.0205, Z - 0.0205], r: 0.05, e: 0.007, seg: 32})
      .cyl(0.036, 0.04, 0.009, 'verdi', 0, Y, Z + 0.0275, 'z', 28)
      .cyl(0.04, 0.03, 0.012, 'verdi', 0, Y, Z - 0.029, 'z', 28)
      .rebites({n: 8, R: 0.0445, r: 0.0024, z: Z + 0.0245, fase: 0.39, lado: 1})
      .gear(0.025, 12, 0.006, 'copper', 0, Y, Z + 0.034, 'z', 0.3, 4)
      .aneis({em: [Z + 0.034], r: 0.0075, e: 0.014, seg: 14})
      .sph(0.006, 'steel', 0, Y, Z + 0.041, 1, 1, 0.6, 10)
      .cyl(0.009, 0.006, 0.008, 'brass', 0, Y, Z - 0.038, 'z', 14);
    for (let k = 0; k < 21; k++) {
      const a = 0.42 + (k * (TAU - 0.84)) / 20;
      prego(pente, Math.sin(a) * 0.0518, Y + Math.cos(a) * 0.0518);
    }
    for (const z of [-0.011, 0.011])
      pente
        .push(0, Y, Z + z, 0, 0, PI / 2 + 0.42)
        .tor(0.0545, 0.0015, 'copper', 0, 0, 0, 'z', TAU - 0.84, 40)
        .pop();
    pente
      .ranhuras({em: [Z + 0.0205, Z - 0.0205], tam: [0.034, 0.042, 0.007], y: -0.041, s: 'gun', quina: 0})
      .ranhuras({em: [Z], tam: [0.004, 0.036, 0.036], x: [-0.0155, 0.0155], y: -0.036, s: 'gun', quina: 0});
    for (const y of [-0.0385, -0.028, -0.0175]) prego(bala, 0, y);
    roda.engrenagem({r: 0.022, dentes: 14, e: 0.009, raios: 5, eixo: [0.006, 0.018, -0.002], seg: 14});
  },
  detalhe({corpo}) {
    corpo
      .filete({n: 8, x: 0.0285, y: 0.05, de: 0.03, ate: -0.17, r: 0.0021, s: 'steel'})
      .parafusos({r: 0.005, x: 0.028, em: [[0.024, -0.18]]})
      .parafusos({r: 0.0045, x: 0.018, em: [[0.034, -0.44]]})
      .linha(0.01)
      .cintas({em: [0.185], R: 0.034, r: 0.0016, s: 'copper', seg: 26})
      .mola(0.0085, 0.0013, 0.06, 7, 'steel', 0, 0.034, -0.515)
      .cyl(0.0085, 0.0085, 0.018, 'red', 0.034, -0.0, 0.1, 'x', 14);
  },
});
