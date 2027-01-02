// Hummingbird SMG: submetralhadora de latão com camisa furada de cobre, tambor e coronha de arame.
import {ficha} from '../ficha.ts';

ficha('smg', {
  pivos: {
    muzzle: {em: [0, 0.042, -0.47], alma: 0.0068},
    iron_sight: {em: [0, 0.11, 0.02], recuo: 0.2},
    trigger: [0, -0.016, -0.024],
    eject: [0.03, 0.052, -0.09],
    mag: {pega: [-0.035, -0.06, -0.11], cai: [-0.1, -0.36, 0.08]},
    bolt: {em: [-0.028, 0.05, -0.13], pega: [-0.026, 0, 0], curso: 0.07},
    hand_L: {em: [0, -0.05, -0.2], pose: 'H'},
    coil: {em: [0.034, 0.042, -0.05], livre: 1},
    rail: [0, 0.079, -0.02],
  },
  gatilho: {h: 0.024, s: 'gun'},
  acabamento: 'latao',
  gravura: 1,
  gravado: 'HUMMINGBIRD',
  esquenta: 0.045,
  timbre: 1.13,
  clarao: 0.22,
  reticulo: 'cruz',
  capsula: {r: 0.0044, l: 0.02},
  recuo: {z: 0.8, x: 0.8, r: 1.2, h: 0.08, k: 1.3, cam: 0.08, fov: 0.1},
  mira: {salto: 0.045},
  balanco: {giro: 0.8, passo: 0.95, queda: 0.85},
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    corpo
      .linha(0.042)
      .cano({de: 0.055, ate: -0.215, r: 0.03, s: 'brass', seg: 26})
      .aneis({em: [0.05, -0.2], r: 0.033, e: 0.02, s: 'brassD', seg: 26})
      .perfil(
        [
          [-0.17, 0.026],
          [-0.17, -0.004],
          [-0.156, -0.019],
          [0.034, -0.019],
          [0.049, -0.006],
          [0.049, 0.026],
        ],
        0.038,
        'gun',
        0,
        0.003,
      )
      .box(0.012, 0.008, 0.13, 'soot', 0, 0.07, -0.09)
      .rb(0.022, 0.012, 0.05, 'gun', 0, 0.0745, 0.02)
      .rb(0.022, 0.012, 0.05, 'gun', 0, 0.0745, -0.185);
    corpo
      .cano({de: -0.2, ate: -0.44, r: 0.011})
      .cano({de: -0.21, ate: -0.37, r: 0.024, s: 'copper', seg: 22, aberto: true})
      .aneis({em: [-0.3685], r: 0.025, e: 0.01, seg: 22})
      .furos({filas: 4, n: 6, R: 0.0235, r: 0.0055, de: -0.235, passo: 0.036})
      .cano({de: -0.435, ate: -0.465, r: 0.022, boca: 0.016, s: 'brass', seg: 20});
    corpo
      .rb(0.03, 0.03, 0.046, 'gun', 0, 0.009, -0.2, 0, 0, 0, 0.004)
      .punhoVertical({y: -0.05, z: -0.2, h: 0.088, r: 0.0165})
      .cabo()
      .guardaMato({de: -0.053, ate: 0.004, y: -0.018});
    // coronha de arame com ombreira de madeira
    corpo
      .tube(
        [
          [0, 0.056, 0.046],
          [0, 0.062, 0.1],
          [0, 0.06, 0.17],
          [0, 0.05, 0.262],
          [0, -0.01, 0.29],
          [0, -0.066, 0.274],
          [0, -0.056, 0.18],
          [0, -0.03, 0.1],
          [0, -0.008, 0.044],
        ],
        0.0062,
        'steel',
        40,
        9,
      )
      .rb(0.022, 0.022, 0.022, 'gun', 0, 0.056, 0.062, 0, 0, 0, 0.004)
      .rb(0.022, 0.02, 0.024, 'gun', 0, -0.012, 0.05, 0, 0, 0, 0.004)
      .perfil(
        [
          [0.272, 0.05],
          [0.286, 0.047, 1],
          [0.302, -0.01, 1],
          [0.291, -0.066, 1],
          [0.278, -0.072],
          [0.284, -0.02, 1],
        ],
        0.026,
        'wood',
        0,
        0.008,
      )
      .tube(
        [
          [-0.018, 0.06, 0.046],
          [-0.04, 0.068, -0.02],
          [-0.04, 0.066, -0.12],
          [-0.016, 0.058, -0.2],
        ],
        0.0055,
        'copper',
      );
    mira.miraFerro(V.iron_sight.em, {base: 0.079, frente: -0.415, eixo: 0.042, cano: 0.011});
    ferrolho.puxador({base: [0.008, 0.012, 0.026, -0.003], haste: [0.005, 0.022, -0.014], bola: [0.0085, -0.026]});
    roda.engrenagem({r: 0.022, dentes: 10, e: 0.008, eixo: [0.005, 0.014, -0.003]});
    pente
      .linha(-0.045)
      .aneis({em: [-0.115], r: 0.055, e: 0.036, s: 'gun', seg: 26})
      .aneis({em: [-0.115], r: 0.045, e: 0.042, seg: 22})
      .gear(0.032, 10, 0.046, 'copper', 0, -0.045, -0.115, 'z', 0.3, 5)
      .rb(0.024, 0.05, 0.03, 'gun', 0, 0.004, -0.115)
      .rebites({n: 8, R: 0.05, r: 0.0035, z: -0.096});
    bala.cartucho({y: 0.031, z: -0.113, r: 0.0044, l: 0.024});
  },
  detalhe({corpo}) {
    corpo
      .linha(0.042)
      .cintas({n: 3, de: -0.15, passo: -0.012, R: 0.0303, r: 0.0012, s: 'ouro', seg: 28})
      .volutas({R: 0.015, x: 0.0302, em: [0.042, -0.02], gira: 0.5})
      .parafusos({
        r: 0.0045,
        x: 0.0186,
        em: [
          [0.006, -0.12],
          [0.006, 0.025],
        ],
      })
      .plaqueta({x: 0.0193, y: 0.004, z: -0.05, w: 0.05, h: 0.016})
      .mola(0.0062, 0.0011, 0.06, 8, 'steel', 0.012, 0.074, -0.01)
      .gear(0.013, 12, 0.005, 'copper', 0, 0.042, 0.062, 'z', 0.3, 4);
  },
});
