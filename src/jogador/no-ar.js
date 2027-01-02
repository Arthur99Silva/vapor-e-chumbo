// Arma girando sozinha: menu e menu dev.
import {clamp, PI, V3} from '../nucleo/util.ts';
import {vmCam} from '../render/cena.js';
import {maosVis} from '../armas/vista.js';
import {vm} from './vm.js';

// Arma suspensa diante da câmera, sem as mãos: vitrine do menu principal e do menu dev.
export function armaNoAr(v, ax, ay, zoom) {
  const est = innerWidth <= 820,
    tn = Math.tan((vmCam.fov * PI) / 360),
    z = -1.35,
    X = est ? 0 : 0.42,
    Y = est ? 0.5 : -0.02,
    [L, off] = v.f.vitrine;
  vm.root.visible = true;
  maosVis(v, false);
  vm.root.position.set(X * tn * z * -1 * vmCam.aspect, Y * tn * -z, z);
  vm.root.rotation.set(ax, ay, 0, 'YXZ');
  vm.root.scale.setScalar(L * zoom * (est ? 0.72 : clamp(vmCam.aspect / 1.6, 0.6, 1.15)));
  vm.root.position.add(V3(0, 0, off).multiplyScalar(vm.root.scale.x).applyEuler(vm.root.rotation));
}
