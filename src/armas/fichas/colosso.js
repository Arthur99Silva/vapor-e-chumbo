// Canhões do Steam Colossus, a série de abates que se pilota. Não é arma de mão: fica fora do contrato de pivôs, e mirar não move os braços.
import {emVolta} from '../forja.js';
import {ficha} from '../ficha.js';

ficha('colosso', {
  pivos: {muzzle: [0, 0, -0.8], iron_sight: {em: [0, 0, 0], recuo: 0}, coil: [0, 0, 0]},
  maquina: 1,
  timbre: 0.74,
  recuo: {z: 0.4, x: 0.5, r: 1, h: 0, k: 1, cam: 0.15, fov: 0.2},
  forma({corpo, roda}) {
    corpo
      .cyl(0.1, 0.1, 0.3, 'brass', 0, 0, -0.1, 'z', 22)
      .cyl(0.11, 0.11, 0.04, 'brassD', 0, 0, 0.04, 'z', 22)
      .cyl(0.11, 0.11, 0.04, 'copper', 0, 0, -0.24, 'z', 22)
      .cyl(0.07, 0.09, 0.5, 'iron', 0, -0.02, 0.28, 'z', 16)
      .tube(
        [
          [0.08, 0.06, 0.1],
          [0.15, 0.1, 0.0],
          [0.14, 0.06, -0.2],
          [0.06, 0.06, -0.27],
        ],
        0.014,
        'copper',
      )
      .cyl(0.075, 0.075, 0.03, 'gun', 0, 0, -0.72, 'z', 20);
    emVolta({n: 6, R: 0.048}, (x, y) => roda.cyl(0.018, 0.018, 0.54, 'gun', x, y, -0.5, 'z', 10));
    roda.linha(0).aneis({em: [-0.36, -0.55, -0.7], r: 0.07, e: 0.02, seg: 18});
  },
});
