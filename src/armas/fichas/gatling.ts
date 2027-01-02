// Crank Gatling: seis canos que giram à frente de um corpo de latão, manivela à direita e tambor embaixo.
import {PI} from '../../nucleo/util.ts';
import {emVolta} from '../forja.ts';
import {ficha} from '../ficha.ts';

ficha('gatling', {
  pivos: {
    muzzle: [0, 0.06, -0.66],
    iron_sight: {em: [0, 0.134, -0.03], recuo: 0.2},
    trigger: [0, -0.042, -0.02],
    eject: [0.055, 0.0, -0.13],
    mag: {pega: [-0.082, -0.152, -0.1], cai: [-0.14, -0.34, 0.1], sai: [0, -0.06, 0]},
    bolt: {em: [0.062, 0.03, -0.05], pega: [0.045, 0.052, 0], mao: 'D'},
    hand_R: [0, -0.0545, 0.0205],
    hand_L: {em: [0, -0.082, -0.31], pose: 'H'},
    coil: {em: [0, 0.03, 0], eixo: 'z'},
    rail: [0, 0.1, -0.07],
  },
  gatilho: {h: 0.026},
  quadril: [0, -0.02, -0.02],
  acabamento: 'latao',
  gravura: 1,
  gravado: 'GATLING 76',
  mec: 'manivela',
  esquenta: 0.035,
  timbre: 0.84,
  reticulo: 'canos',
  capsula: {r: 0.0052, l: 0.046},
  recuo: {z: 0.7, x: 0.5, r: 1, h: 0.1, k: 1.1, cam: 0.12, fov: 0.14},
  mira: {salto: 0.01},
  balanco: {giro: 1.45, passo: 1.15, queda: 1.35},
  boneco: {segura: [0.13, -0.26, -0.24]},
  recarga: ['pente', {peso: 1.5, sobe: 0.05, quica: 0}],
  inspecao: {gira: 0.62, tipo: 'mostra', som: 'gira'},
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    corpo
      .linha(0.03)
      .cano({de: 0, ate: -0.2, r: 0.062, s: 'brass', seg: 30})
      .aneis({em: [-0.01, -0.19], r: 0.067, e: 0.022, s: 'brassD', seg: 30})
      .dome(0.06, 'copper', 0, 0.03, 0, 0.5, PI / 2)
      .rebites({n: 10, R: 0.058, r: 0.006, z: 0.004, seg: 7});
    // armação do punho, sob o corpo; alimentação embaixo, com boca, guias e trava
    corpo
      .perfil(
        [
          [-0.07, -0.02],
          [0.03, -0.006, 1],
          [0.052, -0.012],
          [0.056, -0.03],
          [0.046, -0.044],
          [-0.046, -0.047],
          [-0.066, -0.046],
        ],
        0.036,
        'gun',
        0,
        0.004,
      )
      .cabo({y: -0.0785})
      .guardaMato({de: -0.046, ate: 0.002, y: -0.044, h: 0.044});
    corpo
      .rb(0.06, 0.034, 0.104, 'gun', 0, -0.046, -0.123, 0, 0, 0, 0.004)
      .rb(0.068, 0.012, 0.112, 'brass', 0, -0.0635, -0.123, 0, 0, 0, 0.0035)
      .ranhuras({em: [-0.123], tam: [0.009, 0.05, 0.03], x: [-0.0345, 0.0345], y: -0.034, s: 'gun', quina: 0.002})
      .parafusos({r: 0.0042, x: 0.0388, em: [[-0.022, -0.123]], s: 'latao'})
      .parafusos({r: 0.0036, x: 0.0388, em: [[-0.048, -0.123]]})
      .rb(0.016, 0.026, 0.01, 'steel', 0, -0.058, -0.064, 0.2, 0, 0, 0.002);
    corpo
      .punhoVertical({y: -0.082, z: -0.31, h: 0.09, r: 0.0155})
      .rb(0.03, 0.018, 0.044, 'gun', 0, -0.0335, -0.31, 0, 0, 0, 0.003)
      .rb(0.02, 0.018, 0.41, 'gun', 0, -0.0285, -0.398, 0, 0, 0, 0.003);
    corpo
      .rb(0.03, 0.05, 0.1, 'gun', -0.066, 0.04, -0.1, 0, 0, 0, 0.003)
      .tube(
        [
          [0.048, 0.07, 0],
          [0.07, 0.066, -0.04],
          [0.07, 0.02, -0.16],
          [0.05, 0.0, -0.2],
        ],
        0.008,
        'copper',
      )
      .tube(
        [
          [0.03, 0.08, 0.0],
          [0.045, 0.086, -0.05],
          [0.045, 0.083, -0.15],
          [0.03, 0.08, -0.2],
        ],
        0.006,
        'copper',
      )
      .rb(0.03, 0.014, 0.17, 'gun', 0, 0.0935, -0.09, 0, 0, 0, 0.002);
    corpo.aneis({em: [-0.6], r: 0.05, e: 0.02, s: 'gun', seg: 28}).cintas({em: [-0.6], R: 0.05, r: 0.006, seg: 30});
    ferrolho
      .cyl(0.026, 0.026, 0.012, 'brass', 0, 0, 0, 'x', 22)
      .gear(0.03, 16, 0.006, 'copper', 0.008, 0, 0, 'x', 0.3, 5)
      .rb(0.008, 0.062, 0.012, 'steel', 0.016, 0.026, 0)
      .cyl(0.0085, 0.0085, 0.036, 'wood', 0.036, 0.052, 0, 'x', 14)
      .sph(0.0095, 'brass', 0.056, 0.052, 0); // manivela
    mira.miraFerro(V.iron_sight.em, {base: 0.0985, frente: -0.6, eixo: 0.03, cano: 0.054, face: 1});
    const Y = -0.148,
      Z = -0.123;
    pente
      .linha(Y)
      .aneis({em: [Z], r: 0.066, e: 0.078, s: 'copper', seg: 32})
      .aneis({em: [Z + 0.034, Z - 0.034], r: 0.07, e: 0.012, seg: 32})
      .gear(0.045, 10, 0.012, 'brassD', 0, Y, Z + 0.043, 'z', 0.3, 5)
      .aneis({em: [Z], r: 0.012, e: 0.1, s: 'steel', seg: 16})
      .rb(0.044, 0.05, 0.07, 'gun', 0, -0.083, Z, 0, 0, 0, 0.003)
      .rb(0.048, 0.008, 0.074, 'brass', 0, -0.094, Z)
      .rebites({n: 10, R: 0.0655, r: 0.0032, z: Z + 0.0405, lado: 1});
    for (const s of [-1, 1])
      pente.tube(
        [
          [s * 0.066, Y + 0.02, Z + 0.022],
          [s * 0.084, Y + 0.006, Z + 0.022],
          [s * 0.084, Y - 0.024, Z + 0.022],
          [s * 0.064, Y - 0.036, Z + 0.022],
        ],
        0.0042,
        'steel',
        16,
        8,
      );
    for (const x of [-0.011, 0, 0.011]) bala.cartucho({x, y: -0.0555, z: Z, r: 0.0048, l: 0.044});
    emVolta({n: 6, R: 0.03}, (x, y) => roda.cyl(0.0105, 0.0105, 0.46, 'gun', x, y, -0.4, 'z', 12));
    roda
      .linha(0)
      .aneis({em: [-0.24, -0.42, -0.56], r: 0.045, e: 0.014, seg: 22})
      .aneis({em: [-0.4], r: 0.012, e: 0.46, s: 'steel', seg: 14}); // feixe de canos
  },
  detalhe({corpo}) {
    corpo.linha(0.03);
    for (const z of [-0.01, -0.19]) corpo.rebites({n: 16, R: 0.067, r: 0.0028, z, s: 'ouro', exato: 1});
    corpo
      .plaqueta({x: 0.0622, y: 0.035, z: -0.145, w: 0.05, h: 0.022})
      .voluta(0.03, 0.0014, 'brassD', 0, 0.03, 0.0315, 'z')
      .mola(0.0075, 0.0012, 0.1, 12, 'steel', -0.03, 0.083, -0.1)
      .cintas({em: [-0.05], R: 0.0505, r: 0.0016, s: 'copper', seg: 30})
      .gear(0.017, 14, 0.008, 'copper', -0.026, 0.088, -0.05, 'y', 0.3);
  },
});
