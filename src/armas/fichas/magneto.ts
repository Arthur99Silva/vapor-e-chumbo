// Magneto Rifle: gerador de ímãs em ferradura com manivela à esquerda, três bobinas no cano, garrafa de Leyden na coronha, pilha como carregador.
import * as THREE from 'three';
import {PI, TAU} from '../../nucleo/util.ts';
import {emVolta} from '../forja.ts';
import {ficha} from '../ficha.ts';
import type {Rodela} from '../../render/pintor.ts';
import type {Estilo} from '../../render/paleta.ts';

ficha('magneto', {
  pivos: {
    muzzle: {em: [0, 0.05, -0.745], alma: 0.0068},
    iron_sight: {em: [0, 0.12, 0], recuo: 0.2},
    trigger: [0, -0.027, -0.022],
    eject: [-0.031, 0.0815, -0.13],
    mag: {pega: [0, -0.122, -0.125]},
    bolt: {em: [-0.0405, 0.02, -0.07], pega: [-0.056, -0.05, 0]},
    hand_R: [0, -0.046, 0.0205],
    hand_L: [0, -0.021, -0.33],
    coil: {
      em: [0.0425, 0.02, -0.07],
      bobinas: [
        [-0.245, 0.033, 0.076],
        [-0.345, 0.029, 0.068],
        [-0.437, 0.025, 0.06],
      ],
    },
    gauge: {em: [-0.036, 0.088, 0.034], r: 0.018, rx: -0.5, ry: -0.28},
    rail: [0, 0.083, -0.07],
  },
  gatilho: {h: 0.026},
  gravado: 'MAGNETO',
  mec: 'gerador',
  timbre: 0.95,
  escapa: 'trava',
  clarao: 0.46,
  tranco: 1,
  reticulo: 'polos',
  vitrine: [0.9, 0.22],
  recuo: {z: 2.8, x: 2.2, r: 1.1, h: 0.4, k: 0.65, cam: 0.7, fov: 2},
  mira: {salto: 0.02},
  balanco: {giro: 1.15, passo: 1.05, queda: 1.1},
  inspecao: {tipo: 'mostra', som: 'dente'},
  forma({corpo, mira, pente, ferrolho, roda}, V) {
    const EIXO = 0.05,
      ANEIS = V.coil.bobinas!.map(([z]) => z);
    corpo
      .rb(0.036, 0.08, 0.2, 'gun', 0, 0.022, -0.07)
      .rb(0.042, 0.02, 0.21, 'brass', 0, 0.066, -0.07)
      .rb(0.026, 0.01, 0.175, 'gun', 0, 0.079, -0.07, 0, 0, 0, 0.002)
      .rb(0.046, 0.084, 0.012, 'brass', 0, 0.022, 0.034)
      .rb(0.048, 0.076, 0.014, 'brass', 0, 0.034, -0.172)
      .rb(0.044, 0.012, 0.072, 'brassD', 0, -0.017, -0.125)
      .cyl(0.0268, 0.0268, 0.02, 'brass', 0, -0.029, -0.125, 'y', 32)
      .tor(0.0268, 0.0018, 'ouro', 0, -0.0385, -0.125, 'y', TAU, 32);
    for (const s of [-1, 1])
      corpo
        .rb(0.0042, 0.024, 0.011, 'steel', s * 0.0252, -0.045, -0.125)
        .sph(0.0036, 'brass', s * 0.0258, -0.0545, -0.125, 0.7, 1, 1, 10)
        .ferradura({x: s * 0.0235, y: 0.02, z: -0.1, R: 0.041, r: 0.023, l: 0.058, e: 0.011, s: 'red'})
        .cyl(0.021, 0.021, 0.018, 'brass', s * 0.027, 0.02, -0.07, 'x', 26); // garras da pilha e ímãs
    corpo
      .tube(
        [
          [0.012, -0.03, -0.152],
          [0.016, -0.034, -0.17],
          [0.02, -0.02, -0.186],
          [0.022, 0.004, -0.182],
        ],
        0.0026,
        'copper',
        12,
      )
      .rb(0.034, 0.022, 0.072, 'gun', 0, -0.0225, 0.0, 0, 0, 0, 0.004)
      .cabo({y: -0.0705})
      .guardaMato({de: -0.046, ate: 0.003, y: -0.028, h: 0.042});
    corpo
      .perfil(
        [
          [0.034, 0.044],
          [0.09, 0.041, 1],
          [0.18, 0.04, 1],
          [0.298, 0.037],
          [0.298, 0.004],
          [0.2, -0.004, 1],
          [0.12, -0.008, 1],
          [0.07, -0.004, 1],
          [0.034, -0.006],
        ],
        0.038,
        'wood',
        0,
        0.0145,
      )
      .perfil(
        [
          [0.294, 0.0385],
          [0.304, 0.039, 1],
          [0.3095, 0.028, 1],
          [0.306, -0.02, 1],
          [0.309, -0.078, 1],
          [0.303, -0.088, 1],
          [0.294, -0.0865],
        ],
        0.042,
        'brass',
        0,
        0.003,
      )
      .tube(
        [
          [0, -0.03, 0.034],
          [0, -0.058, 0.062],
          [0, -0.0745, 0.1],
          [0, -0.079, 0.2],
          [0, -0.077, 0.297],
        ],
        0.0062,
        'brass',
        22,
        9,
      );
    // garrafa de Leyden sob a coronha
    corpo
      .linha(-0.042)
      .aneis({em: [0.218], r: 0.021, e: 0.092, s: 'steel', seg: 24})
      .aneis({em: [0.152], r: 0.0205, e: 0.046, s: 'vidro', seg: 24})
      .cano({de: 0.129, ate: 0.115, r: 0.021, boca: 0.013, s: 'black', seg: 20})
      .sph(0.0085, 'brass', 0, -0.042, 0.107)
      .cintas({em: [0.174, 0.262], R: 0.0215, r: 0.0022, seg: 24})
      .aneis({em: [0.19, 0.245], r: 0.0228, e: 0.01, seg: 24})
      .tube(
        [
          [0, -0.042, 0.104],
          [0.004, -0.03, 0.078],
          [0.014, -0.006, 0.054],
          [0.016, 0.008, 0.036],
        ],
        0.0028,
        'copper',
        14,
      );
    corpo
      .ranhuras({em: [0.19, 0.245], tam: [0.012, 0.03, 0.01], y: -0.011, s: 'brass', quina: 0.002})
      .ranhuras({em: [0.19, 0.245], tam: [0.01, 0.018, 0.01], y: -0.07, s: 'brass', quina: 0.002});
    corpo
      .linha(EIXO)
      .cano({de: -0.17, ate: -0.73, r: 0.0105, s: 'steel', seg: 20})
      .rb(0.044, 0.03, 0.25, 'wood', 0, -0.003, -0.325)
      .rb(0.047, 0.033, 0.012, 'brass', 0, -0.003, -0.455)
      .cyl(0.005, 0.005, 0.2, 'gun', 0, 0.006, -0.56, 'z', 12)
      .rb(0.013, 0.056, 0.01, 'brass', 0, 0.026, -0.655, 0, 0, 0, 0.002)
      .aneis({em: [-0.655], r: 0.0165, e: 0.022, seg: 22})
      .ranhuras({em: ANEIS, tam: [0.016, 0.02, 0.012], y: 0.013, s: 'brass', quina: 0.002});
    for (const [z, R, l] of V.coil.bobinas!) {
      // bobina: flanges de ebonite, espiras de cobre e fenda central que acende com a carga
      const n = Math.floor((l / 2 - 0.013) / 0.0058);
      corpo
        .aneis({em: [z], r: R * 0.84, e: l - 0.01, s: 'brassD', seg: 26})
        .aneis({em: [z - l / 2, z + l / 2], r: R + 0.004, e: 0.006, s: 'black', seg: 30})
        .cintas({em: [z - l / 2, z + l / 2], R: R + 0.0042, r: 0.0013, s: 'ouro', seg: 30})
        .cintas({n, de: z - 0.0105, passo: 0.0058, R: R * 0.88, r: 0.0033, s: 'copper', seg: 28})
        .cintas({n, de: z + 0.0105, passo: -0.0058, R: R * 0.88, r: 0.0033, s: 'copper', seg: 28});
      for (const s of [-1, 1])
        corpo
          .cyl(0.0072, 0.0072, 0.02, 'enamel', s * 0.0275, 0.082, z, 'z', 14)
          .cyl(0.0058, 0.007, 0.006, 'brass', s * 0.0275, 0.091, z, 'y', 14)
          .limb([s * 0.0265, 0.0795, z], [s * R * 0.55, 0.05 + R * 0.7, z], 0.0036, 0.0036, 'brass', 8)
          .tube(
            [
              [s * 0.0275, 0.082, z + 0.01],
              [s * 0.025, 0.078, z + 0.014],
              [s * R * 0.6, 0.05 + R * 0.78, z + 0.018],
            ],
            0.0018,
            'copper',
            8,
          );
    }
    for (const s of [-1, 1])
      corpo
        .cyl(0.0036, 0.0036, 0.31, 'copper', s * 0.0275, 0.082, -0.332, 'z', 10)
        .cyl(0.0062, 0.0062, 0.012, 'brass', s * 0.0275, 0.082, -0.184, 'z', 12)
        .limb([s * 0.0275, 0.082, -0.18], [s * 0.018, 0.068, -0.168], 0.0036, 0.0036, 'brass', 8)
        .sph(0.0058, 'brass', s * 0.0275, 0.082, -0.488, 1, 1, 1, 10); // barramentos
    corpo.aneis({em: [-0.486], r: 0.016, e: 0.018, seg: 22}).lathe(
      [
        [0.0115, 0],
        [0.0145, 0.022],
        [0.0205, 0.046],
        [0.0225, 0.05],
        [0.0195, 0.052],
        [0.0105, 0.03],
      ],
      'brass',
      0,
      EIXO,
      -0.69,
      '-z',
      28,
    );
    for (let k = 0; k < 4; k++)
      corpo.lathe(
        [
          [0.0105, 0],
          [0.0225 - k * 0.0018, 0.003],
          [0.0225 - k * 0.0018, 0.006],
          [0.0125, 0.014],
        ],
        'enamel',
        0,
        EIXO,
        -0.525 - k * 0.0165,
        '-z',
        26,
      );
    corpo
      .cap(0.0085, 0.034, 'merc', -0.031, 0.073, -0.13, PI / 2)
      .linha(0.073, -0.031)
      .aneis({em: [-0.155, -0.105], r: 0.0102, e: 0.01, seg: 14})
      .ranhuras({em: [-0.155, -0.105], tam: [0.014, 0.009, 0.008], x: -0.022, y: 0.07, s: 'brass', quina: 0})
      .limb([-0.016, 0.07, 0.018], [-0.033, 0.085, 0.03], 0.0046, 0.0046, 'brass', 10)
      .manometro(V.gauge); // válvula de mercúrio e mostrador
    ferrolho
      .gear(0.0225, 18, 0.006, 'copper', 0, 0, 0, 'x', 0.3, 5)
      .cyl(0.0085, 0.0085, 0.02, 'brass', -0.006, 0, 0, 'x', 16)
      .rb(0.0055, 0.058, 0.0125, 'steel', -0.0125, -0.024, 0)
      .cyl(0.0095, 0.0095, 0.007, 'steel', -0.0125, -0.05, 0, 'x', 14)
      .cyl(0.0036, 0.0036, 0.06, 'steel', -0.044, -0.05, 0, 'x', 8)
      .lathe(
        [
          [0.006, 0],
          [0.0104, 0.006],
          [0.0086, 0.026],
          [0.0098, 0.044],
          [0.0078, 0.055],
        ],
        'wood',
        -0.0755,
        -0.05,
        0,
        'x',
        18,
      )
      .cyl(0.0098, 0.0098, 0.003, 'brass', -0.0185, -0.05, 0, 'x', 14)
      .sph(0.0072, 'brass', -0.0765, -0.05, 0, 0.7, 1, 1, 12)
      .sph(0.0085, 'brass', -0.0125, 0.01, 0, 0.6, 1, 1, 10); // manivela
    mira.miraFerro(V.iron_sight.em, {base: 0.0825, frente: -0.655, eixo: EIXO, cano: 0.0165});
    // carregador: pilha cilíndrica com polo em cima, rótulo esmaltado e visor de carga. camada: [raio de cima, de baixo, altura, material, y]
    const Y = -0.084,
      Z = -0.125;
    for (const [a, b, h, s, y, seg = 32] of [
      [0.0215, 0.0215, 0.1, 'copper', Y],
      [0.0195, 0.0215, 0.005, 'black', -0.0315, 28],
      [0.0095, 0.0095, 0.009, 'brass', -0.0255, 18],
      [0.0058, 0.0058, 0.006, 'steel', -0.0185, 14],
      [0.0222, 0.0222, 0.05, 'enamel', Y],
      [0.0226, 0.0205, 0.008, 'brass', -0.137, 30],
      [0.0125, 0.0115, 0.004, 'steel', -0.1425, 20],
      [0.0225, 0.0225, 0.0055, 'red', -0.0625],
      [0.0225, 0.0225, 0.0055, 'red', -0.1055],
    ] as Rodela[])
      pente.cyl(a, b, h, s, 0, y, Z, 'y', seg);
    for (const y of [-0.0375, -0.0565, -0.1115, -0.129]) pente.tor(0.0216, 0.0013, 'brass', 0, y, Z, 'y', TAU, 32);
    const faixa = (g: number, w: number, h: number, y: number, s: Estilo) =>
      pente.add(new THREE.CylinderGeometry(0.0225, 0.0225, h, 8, 1, true, g - w / 0.045, w / 0.0225), s, 0, Y + y, Z);
    for (const g of [-PI / 2, PI / 2]) {
      faixa(g, 0.0052, 0.0185, 0.0065, 'red');
      faixa(g, 0.0185, 0.0052, 0.0065, 'red');
      faixa(g, 0.0165, 0.0046, -0.0125, 'black');
    } // sinais de mais e menos
    for (const g of [-0.62, 2.5])
      pente
        .push(0, Y, Z, 0, g)
        .rb(0.0098, 0.037, 0.003, 'brass', 0, 0, 0.0215, 0, 0, 0, 0.001)
        .box(0.0056, 0.031, 0.003, 'merc', 0, 0, 0.0222)
        .box(0.0062, 0.0012, 0.0032, 'brass', 0, 0.008, 0.0223)
        .box(0.0062, 0.0012, 0.0032, 'brass', 0, -0.008, 0.0223)
        .pop();
    roda
      .tor(0.033, 0.0044, 'brass', 0, 0, 0, 'x', TAU, 30)
      .cyl(0.0075, 0.0075, 0.02, 'brass', 0.0, 0, 0, 'x', 14)
      .firme();
    emVolta({n: 5, R: 0.018, exato: 1}, (z, y, a) => roda.rb(0.0045, 0.034, 0.0065, 'steel', 0, y, z, a));
    roda.firme(0); // volante do gerador
  },
  detalhe({corpo}) {
    corpo
      .parafusos({
        r: 0.0042,
        x: 0.0288,
        em: [
          [-0.012, -0.035],
          [0.052, -0.035],
        ],
      })
      .parafusos({r: 0.0045, x: 0.0288, em: [[0.02, -0.1325]]})
      .parafusos({r: 0.004, x: 0.0233, em: [[-0.003, -0.448]]})
      .filete({n: 7, x: 0.0212, y: 0.066, de: 0.02, ate: -0.165, r: 0.0017});
    corpo
      .linha(0.05)
      .cintas({n: 5, de: -0.615, passo: 0.005, R: 0.0108, r: 0.0011, s: ['brass', 'ouro'], seg: 20})
      .cintas({em: [-0.7225], R: 0.0165, r: 0.0014, s: 'ouro', seg: 26})
      .argola({y: -0.025, z: -0.44, R: 0.008, r: 0.0016, seg: 16})
      .mola(0.0058, 0.001, 0.05, 8, 'steel', 0.027, 0.073, -0.13)
      .cyl(0.0045, 0.0045, 0.06, 'steel', 0.025, 0.073, -0.13, 'z', 10);
    emVolta({n: 12, R: 0.0175, exato: 1}, (z, y) =>
      corpo.sph(0.0015, 'steel', -0.0365, 0.02 + y, -0.07 + z, 1, 1, 1, 6),
    );
  },
});
