// Vapor Pistol: pistola semiautomática a gás. Carregador reto dentro do cabo, ferrolho de topo que trava aberto; três garrafas fixas sob o cano.
import {TAU} from '../../nucleo/util.js';
import {emVolta, PUNHO_RX} from '../forja.js';
import {ficha} from '../ficha.js';

ficha('mola', {
  pivos: {
    muzzle: {em: [0, 0.058, -0.337], alma: 0.0062},
    iron_sight: {em: [0, 0.0935, -0.058], recuo: 0.36},
    trigger: [0, 0.0015, -0.032],
    eject: [0.012, 0.084, -0.03],
    mag: {pega: [0, -0.1065, 0.0425], cai: [-0.02, -0.42, 0.12], eixo: [0, -0.9638, 0.2667]},
    bolt: {em: [0, 0.078, -0.008], pega: [0, 0.012, 0.026], curso: 0.034},
    hand_R: [0, -0.031, 0.0225],
    hand_L: {em: [-0.012, -0.06, 0.03], pose: 'P'},
    coil: {em: [-0.0315, 0.04, -0.098], livre: 1},
  },
  gatilho: {h: 0.021, s: 'latao'},
  quadril: [0, 0, -0.075],
  gravado: 'VAPOR',
  timbre: 1.2,
  vapor: 1,
  reticulo: 'tracos',
  capsula: {r: 0.0045, l: 0.018, tiro: 1},
  recuo: {z: 1.1, x: 1.6, r: 1, h: 0.2, k: 1.2, cam: 0.1, fov: 0.2},
  mira: {salto: 0.055},
  balanco: {giro: 0.65, passo: 0.9, queda: 0.75},
  boneco: {segura: [0.045, -0.05, -0.46]},
  vitrine: [1.9, 0.12],
  recarga: ['pistola'],
  inspecao: {tipo: 'mostra'}, // o antebraço cobriria a pistola se a mão puxasse o ferrolho
  forma({corpo, mira, pente, bala, ferrolho, roda}) {
    const CABO = [0, -0.0445, 0.0265, PUNHO_RX]; // eixo do cabo, por onde o carregador corre
    // armação em chapa de bronze escuro, com a traseira inclinada, e cabo oco que nasce dela
    corpo
      .perfil(
        [
          [0.052, 0.036],
          [0.034, 0.069],
          [-0.066, 0.069],
          [-0.082, 0.056],
          [-0.082, 0.018],
          [-0.066, 0.0],
          [-0.012, 0.0],
          [0.004, 0.008],
          [0.046, 0.012],
        ],
        0.0305,
        'bronze',
        0,
        0.0022,
      )
      .perfil(
        [
          [-0.0095, 0.006],
          [-0.0065, -0.012, 1],
          [-0.0005, -0.03, 1],
          [0.0035, -0.052, 1],
          [0.0115, -0.078, 1],
          [0.0165, -0.1],
          [0.0615, -0.0885],
          [0.0565, -0.066, 1],
          [0.0485, -0.04, 1],
          [0.0415, -0.016, 1],
          [0.0445, 0.004, 1],
          [0.0475, 0.018],
          [0.02, 0.02],
        ],
        0.0285,
        'bronze',
        0,
        0.006,
      );
    corpo.push(...CABO);
    for (let k = 0; k < 7; k++)
      corpo.rb(
        0.0335 - Math.abs(k - 3) * 0.0003,
        0.0112,
        0.0475 + Math.sin(k * 1.7) * 0.001,
        'leatherR',
        0,
        0.0295 - k * 0.0103,
        0,
        k % 2 ? 0.12 : -0.1,
        0,
        ((k % 3) - 1) * 0.04,
        0.0042,
      ); // tiras de couro enroladas
    for (const q of [-1, 1]) {
      for (const s of [-1, 1]) corpo.rb(0.0026, 0.066, 0.0072, 'leatherR', s * 0.0168, 0, 0, q * 0.5, 0, 0, 0.0012);
      corpo.parafusos({r: 0.0032, x: 0.0142, em: [[0.041, q * 0.006 + 0.004]], s: 'latao'});
    }
    corpo
      .rb(0.0345, 0.0095, 0.0505, 'latao', 0, -0.0485, 0.0005, 0, 0, 0, 0.003)
      .rb(0.0295, 0.004, 0.044, 'gun', 0, -0.0545, 0.0005, 0, 0, 0, 0.0012)
      .pop(); // boca do cabo, por onde o carregador entra
    for (const s of [-1, 1])
      corpo
        .cyl(0.0042, 0.0042, 0.004, 'steel', s * 0.0158, -0.0035, -0.0035, 'x', 14)
        .cyl(0.0056, 0.0056, 0.002, 'latao', s * 0.0152, -0.0035, -0.0035, 'x', 16)
        .rb(0.0028, 0.017, 0.064, 'brassD', s * 0.0162, 0.054, -0.012, 0, 0, 0, 0.0012); // retém do carregador e costado
    for (let k = 0; k < 6; k++)
      for (const s of [-1, 1]) corpo.box(0.0036, 0.011, 0.0026, 'soot', s * 0.0166, 0.054, 0.008 - k * 0.0068, 0.35);
    corpo
      .parafusos({
        r: 0.0036,
        x: 0.0156,
        em: [
          [0.022, 0.016],
          [0.016, -0.056],
        ],
        s: 'latao',
      })
      .parafusos({r: 0.0028, x: 0.0156, em: [[0.06, -0.056]], s: 'latao'});
    corpo
      .push(0, 0.0528, 0.0452, -0.5)
      .rb(0.0175, 0.0235, 0.0028, 'latao', 0, 0, 0.0006, 0, 0, 0, 0.0011)
      .gear(0.0064, 10, 0.0022, 'cobre', 0, 0, 0.0028, 'z', 0.36);
    for (const q of [-1, 1]) corpo.paraf(0.0019, 0, q * 0.0088, 0.002, 'z', 'steel');
    corpo.pop();
    // câmara redonda de latão, com flanges aparafusados
    const CY = 0.04,
      CZ = -0.098;
    corpo.cyl(0.0285, 0.0285, 0.037, 'latao', 0, CY, CZ, 'x', 30);
    for (const s of [-1, 1]) {
      corpo
        .cyl(0.031, 0.031, 0.0045, 'bronze', s * 0.0165, CY, CZ, 'x', 30)
        .cyl(0.019, 0.021, 0.006, 'latao', s * 0.021, CY, CZ, 'x', 26);
      emVolta({n: 8, R: 0.0258, fase: 0.39, exato: 1}, (y, z) =>
        corpo.sph(0.0021, 'steel', s * 0.0192, CY + y, CZ + z, 1, 1, 1, 7),
      );
    }
    corpo
      .gear(0.0145, 12, 0.0045, 'cobre', 0.0262, CY, CZ, 'x', 0.34, 5)
      .cyl(0.0045, 0.0045, 0.009, 'steel', 0.0285, CY, CZ, 'x', 10);
    // cano com aletas e boca em sino
    corpo
      .linha(0.058)
      .cano({de: -0.116, ate: -0.316, r: 0.0092, s: 'latao'})
      .aneis({em: [-0.134], r: 0.0125, e: 0.02, s: 'bronze', seg: 18})
      .aneis({n: 5, de: -0.15, passo: 0.0062, r: 0.0135, e: 0.0026, s: 'cobre'})
      .lathe(
        [
          [0.0092, 0],
          [0.0125, 0.002],
          [0.0125, 0.012],
          [0.0108, 0.014],
          [0.0108, 0.02],
          [0.0142, 0.031],
          [0.0142, 0.035],
          [0.0072, 0.035],
          [0.0062, 0.028],
        ],
        'latao',
        0,
        0.058,
        -0.3,
        '-z',
        22,
      );
    // ponte superior com trilho e montante da frente
    corpo
      .rb(0.019, 0.0105, 0.222, 'bronze', 0, 0.0765, -0.171, 0, 0, 0, 0.0018)
      .ranhuras({n: 11, de: -0.09, passo: 0.0165, tam: [0.0205, 0.003, 0.005], y: 0.0815})
      .rb(0.0225, 0.062, 0.0125, 'bronze', 0, 0.049, -0.279, -0.1, 0, 0, 0.002)
      .rb(0.0245, 0.013, 0.017, 'latao', 0, 0.058, -0.2805, 0, 0, 0, 0.002)
      .parafusos({
        r: 0.0026,
        x: 0.0113,
        em: [
          [0.073, -0.277],
          [0.027, -0.281],
        ],
        s: 'latao',
      })
      .rb(0.017, 0.0075, 0.172, 'latao', 0, 0.0345, -0.195, 0, 0, 0, 0.0018);
    // três garrafas de gás rosqueadas no tubo-mestre, presas por uma cinta de couro
    const GARRAFAS = [-0.15, -0.196, -0.242];
    GARRAFAS.forEach((z, k) => {
      corpo
        .cyl(0.0102, 0.0102, 0.007, 'bronze', 0, 0.0305, z, 'y', 14)
        .lathe(
          [
            [0, 0.0285],
            [0.0056, 0.0285],
            [0.0056, 0.0205],
            [0.0074, 0.0185],
            [0.0118, 0.0135],
            [0.0138, 0.0075],
            [0.0138, -0.0385],
            [0.0126, -0.0405],
            [0, -0.0405],
          ],
          k ? 'latao' : 'cobre',
          0,
          0,
          z,
          'y',
          20,
        )
        .lathe(
          [
            [0.0126, -0.04],
            [0.0146, -0.041],
            [0.0146, -0.0495],
            [0.0132, -0.0515],
            [0.0085, -0.0565],
            [0, -0.0575],
          ],
          'bronze',
          0,
          0,
          z,
          'y',
          20,
        )
        .cyl(0.0144, 0.0144, 0.0032, 'bronze', 0, 0.0065, z, 'y', 20);
      for (const s of [-1, 1])
        corpo
          .rb(0.0022, 0.0205, 0.0066, 'bronze', s * 0.0135, -0.0285, z, 0, 0, 0, 0.0008)
          .box(0.0028, 0.0145, 0.0032, 'ember', s * 0.0136, -0.0285, z); // visor
      const x = -0.0205 - k * 0.0036,
        y0 = 0.053 - k * 0.0125,
        baixo = -0.006 - k * 0.012;
      corpo
        .tube(
          [
            [-0.02, y0, -0.108],
            [x, y0 + 0.001, -0.124 - k * 0.004],
            [x - 0.003, (y0 + baixo) / 2 + 0.012, z + 0.012 - k * 0.001],
            [x - 0.001, baixo * 0.55 + 0.008, z - 0.012],
            [-0.0145, 0.021, z - 0.0105],
            [-0.008, 0.0315, z - 0.006],
          ],
          0.0029,
          'latao',
          26,
          7,
        )
        .cyl(0.0046, 0.0046, 0.0065, 'bronze', -0.0215, y0, -0.1085, 'z', 10); // tubo da câmara à garrafa
    });
    corpo
      .rb(0.0318, 0.0185, 0.1235, 'leather', 0, -0.0085, -0.196, 0, 0, 0, 0.0085)
      .rb(0.0328, 0.0028, 0.1, 'leatherD', 0, -0.001, -0.196, 0, 0, 0, 0.001)
      .rb(0.0328, 0.0028, 0.1, 'leatherD', 0, -0.016, -0.196, 0, 0, 0, 0.001)
      .ranhuras({
        em: [-0.173],
        tam: [0.0036, 0.0225, 0.013],
        x: [-0.0162, 0.0162],
        y: -0.0085,
        s: 'latao',
        quina: 0.0012,
      })
      .parafusos({r: 0.0034, x: 0.0158, em: [[-0.0085, -0.219]], s: 'steel'});
    corpo.tube(
      [
        [0, 0.003, -0.064],
        [0, -0.016, -0.069],
        [0, -0.0345, -0.055],
        [0, -0.037, -0.034],
        [0, -0.032, -0.014],
        [0, -0.02, -0.0025],
      ],
      0.0034,
      'bronze',
      24,
      8,
    ); // guarda-mato
    // ferrolho de topo: corre para trás e trava aberto com o pente vazio
    ferrolho
      .rb(0.0245, 0.0165, 0.083, 'gun', 0, -0.001, 0, 0, 0, 0, 0.003)
      .rb(0.0275, 0.0045, 0.077, 'bronze', 0, -0.0068, 0, 0, 0, 0, 0.0012)
      .ranhuras({n: 7, de: 0.036, passo: 0.0056, tam: [0.0256, 0.0115, 0.0024], y: 0.001})
      .box(0.0256, 0.006, 0.022, 'soot', 0.0006, 0.0022, -0.022);
    ferrolho
      .firme()
      .push(0, -0.0035, 0.0375, 1.42)
      .cyl(0.0052, 0.0062, 0.014, 'latao', 0, 0.003, 0, 'y', 14)
      .cyl(0.0068, 0.0068, 0.0035, 'bronze', 0, 0.0105, 0, 'y', 14)
      .cyl(0.0046, 0.0046, 0.0105, 'latao', 0, 0.0165, 0, 'y', 14)
      .cyl(0.0034, 0.0034, 0.001, 'soot', 0, 0.0221, 0, 'y', 10)
      .pop()
      .cyl(0.003, 0.003, 0.016, 'steel', -0.0155, -0.003, 0.01, 'x', 8)
      .sph(0.0052, 'latao', -0.0245, -0.003, 0.01, 1, 1, 1, 12)
      .firme(0);
    mira
      .entalhe({
        z: -0.058,
        x: 0.0066,
        base: [0.019, 0.0062, 0.014, 0.0834],
        poste: [0.0044, 0.0135, 0.0105, 0.0895],
        ponto: [0.0016, 0.0925, 0.0054],
      })
      .firme()
      .perfil(
        [
          [-0.262, 0.0805],
          [-0.267, 0.0935, 1],
          [-0.272, 0.0955],
          [-0.2795, 0.0955],
          [-0.281, 0.0805],
        ],
        0.0042,
        'gun',
        0,
        0.0006,
      )
      .firme(0)
      .sph(0.0021, 'ember', 0, 0.0935, -0.2665, 1, 1, 1, 8);
    // carregador reto: corpo de chapa, furos de conferência e sapata; só a sapata aparece com ele encaixado
    pente
      .push(...CABO)
      .rb(0.0178, 0.104, 0.031, 'gun', 0, -0.0005, 0, 0, 0, 0, 0.0022)
      .rb(0.0196, 0.006, 0.0325, 'latao', 0, 0.049, 0, 0, 0, 0, 0.0012)
      .rb(0.0285, 0.0085, 0.0425, 'gun', 0, -0.0608, 0.0005, 0, 0, 0, 0.0026)
      .rb(0.0255, 0.0035, 0.039, 'latao', 0, -0.0553, 0.0005, 0, 0, 0, 0.001);
    for (const s of [-1, 1])
      for (let k = 0; k < 5; k++)
        pente.cyl(0.0024, 0.0024, 0.0008, 'latao', s * 0.0089, 0.03 - k * 0.0165, -0.004, 'x', 10);
    pente.pop();
    bala
      .push(...CABO)
      .cartucho({y: 0.0565, z: 0.001, r: 0.0046, l: 0.018})
      .pop();
    roda
      .tor(0.0165, 0.0021, 'steel', 0, 0, 0, 'x', TAU, 24)
      .cyl(0.0042, 0.0042, 0.016, 'latao', 0.004, 0, 0, 'x', 12)
      .sph(0.0046, 'latao', -0.0035, 0, 0, 0.7, 1, 1, 10);
    emVolta({n: 4, R: 0.0165, fase: 0.4, exato: 1}, (y, z) =>
      roda.limb([0, 0, 0], [0, y, z], 0.0024, 0.0022, 'steel', 7),
    ); // volante da válvula, no lado esquerdo da câmara
  },
  detalhe({corpo}) {
    corpo
      .filete({n: 5, x: 0.0154, y: 0.0065, de: -0.02, ate: -0.058, r: 0.0013, s: 'latao'})
      .linha(0.058)
      .cintas({em: [-0.262], R: 0.0132, r: 0.0011, s: 'cobre', seg: 22})
      .cintas({em: [-0.246, -0.226], R: 0.0098, r: 0.0009, s: 'steel', seg: 18});
  },
});
