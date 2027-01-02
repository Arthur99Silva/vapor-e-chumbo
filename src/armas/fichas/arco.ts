// Arc Carbine: tubo de descarga azul entre quatro barras de cobre, bobina cônica na ponta, pilha de vidro como carregador.
import {PI} from '../../nucleo/util.ts';
import {emVolta} from '../forja.ts';
import {ficha} from '../ficha.ts';
import type {Estilo} from '../../render/paleta.ts';

ficha('arco', {
  pivos: {
    muzzle: [0, 0.05, -0.61],
    iron_sight: {em: [0, 0.1, 0], recuo: 0.2},
    trigger: [0, -0.0185, -0.022],
    eject: [-0.034, 0.0775, -0.105],
    mag: {pega: [0, -0.1, -0.12]},
    bolt: {em: [0, 0.045, 0], pega: [0.057, 0, 0], curso: 0.05, mao: 'D'},
    hand_L: [0, -0.018, -0.3],
    coil: {em: [0.0345, 0.02, -0.06], livre: 1},
    gauge: {em: [0.034, 0.07, 0.04], r: 0.016, rx: -0.5, ry: 0.28},
    rail: [0, 0.068, -0.06],
  },
  gatilho: {h: 0.026, s: 'copper'},
  gravado: 'ARC CARBINE',
  brilho: 0.36,
  timbre: 1.04,
  escapa: 'trava',
  reticulo: 'raio',
  recuo: {z: 1.6, x: 1.7, r: 1, h: 0.25, k: 0.9, cam: 0.3, fov: 0.7},
  mira: {salto: 0.03},
  balanco: {giro: 0.95, passo: 1, queda: 0.95},
  forma({corpo, mira, pente, ferrolho, roda}, V) {
    corpo
      .perfil(
        [
          [-0.19, 0.057],
          [0.035, 0.057],
          [0.05, 0.046],
          [0.052, -0.01],
          [0.042, -0.0215],
          [-0.19, -0.0215],
        ],
        0.056,
        'gun',
        0,
        0.003,
      )
      .rb(0.06, 0.03, 0.14, 'brass', 0, 0.036, -0.07, 0, 0, 0, 0.003)
      .rb(0.026, 0.013, 0.2, 'gun', 0, 0.0615, -0.07, 0, 0, 0, 0.002)
      .cyl(0.0262, 0.0262, 0.026, 'brass', 0, -0.021, -0.12, 'y', 28);
    corpo
      .cabo()
      .coronha({caixa: [0.048, 0.05, -0.014], ombro: [0.286, 0.042, -0.08]})
      .guardaMato({de: -0.05, ate: 0.004, y: -0.02});
    // tubo de descarga entre dois flanges e quatro barras
    corpo
      .linha(0.05)
      .cano({de: -0.2, ate: -0.4, r: 0.02, s: 'arco'})
      .aneis({em: [-0.2], r: 0.032, e: 0.03, seg: 24})
      .aneis({em: [-0.405], r: 0.03, e: 0.024, seg: 24});
    emVolta({n: 4, R: 0.028, fase: PI / 4, exato: 1}, (x, y) =>
      corpo.cyl(0.0045, 0.0045, 0.2, 'copper', x, 0.05 + y, -0.3, 'z', 10),
    );
    corpo
      .cintas({n: 6, de: -0.43, passo: 0.018, R: 0.0262, r: 0.0045, s: 'copper', seg: 22, afina: 0.0024})
      .lathe(
        [
          [0.0235, 0],
          [0.0125, 0.11],
          [0.0085, 0.13],
        ],
        'black',
        0,
        0.05,
        -0.415,
        '-z',
        20,
      )
      .cano({de: -0.405, ate: -0.555, r: 0.008, boca: 0.01, s: 'steel', seg: 14})
      .sph(0.017, 'brass', 0, 0.05, -0.57)
      .sph(0.009, 'arco', 0, 0.05, -0.59);
    corpo
      .perfil(
        [
          [-0.222, 0.03],
          [-0.222, -0.008],
          [-0.25, -0.0155, 1],
          [-0.32, -0.0165, 1],
          [-0.368, -0.006, 1],
          [-0.376, 0.01],
          [-0.376, 0.03],
        ],
        0.042,
        'wood',
        0,
        0.014,
      )
      .ranhuras({em: [-0.237, -0.362], tam: [0.046, 0.022, 0.012], y: 0.026, s: 'brass', quina: 0.003});
    for (const z of [-0.105, -0.15])
      corpo
        .cyl(0.0085, 0.0085, 0.034, 'enamel', -0.034, 0.05, z, 'y', 14)
        .cyl(0.0104, 0.0104, 0.006, 'brass', -0.034, 0.036, z, 'y', 14)
        .sph(0.0075, 'arco', -0.034, 0.07, z, 1, 1, 1, 12); // isoladores
    corpo
      .tube(
        [
          [-0.034, 0.07, -0.15],
          [-0.034, 0.08, -0.17],
          [-0.026, 0.082, -0.19],
          [-0.01, 0.078, -0.205],
        ],
        0.003,
        'copper',
      )
      .limb([0.024, 0.052, 0.03], [0.034, 0.066, 0.036], 0.0042, 0.0042, 'brass', 8)
      .manometro(V.gauge);
    ferrolho.puxador({
      base: [0.008, 0.012, 0.03, 0.03],
      haste: [0.0042, 0.022, 0.043],
      bola: [0.0085, 0.057, 'enamel'],
    });
    mira.miraFerro(V.iron_sight.em, {base: 0.0665, frente: -0.405, eixo: 0.05, cano: 0.03});
    const Z = -0.12,
      pilha = (r: number, h: number, s: Estilo, y: number, seg = 20) => pente.cyl(r, r, h, s, 0, y, Z, 'y', seg);
    pilha(0.021, 0.09, 'copper', -0.06);
    pilha(0.024, 0.014, 'brass', -0.108);
    pilha(0.0195, 0.032, 'arco', -0.075);
    pilha(0.0225, 0.006, 'brass', -0.0565);
    pilha(0.0225, 0.006, 'brass', -0.0935);
    pilha(0.008, 0.01, 'steel', -0.012, 14);
    pente.firme();
    emVolta({n: 6, R: 0.0222, fase: 0.5, lado: 1}, (x, z) =>
      pente.cyl(0.0026, 0.0026, 0.036, 'brass', x, -0.075, Z + z, 'y', 7),
    );
    pente.firme(0); // grade em volta do vidro
    roda.engrenagem({r: 0.026, dentes: 14, e: 0.01, s: 'brass', raios: 5, eixo: [0.006, 0.016, -0.002, 'copper']});
  },
  detalhe({corpo}) {
    corpo
      .parafusos({
        r: 0.005,
        x: 0.0278,
        em: [
          [0.004, 0.03],
          [0.004, -0.17],
        ],
      })
      .linha(0.05)
      .cintas({n: 14, de: -0.22, passo: 0.0125, R: 0.0213, r: 0.0013, s: 'copper', seg: 18})
      .tube(
        [
          [0.02, 0.0, 0.06],
          [0.036, -0.01, 0.03],
          [0.034, -0.022, -0.03],
          [0.02, -0.018, -0.09],
        ],
        0.0036,
        'rubber',
        16,
      )
      .cyl(0.006, 0.006, 0.01, 'brass', 0.021, 0.001, 0.062, 'z', 10);
  },
});
