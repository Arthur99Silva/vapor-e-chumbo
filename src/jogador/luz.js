// Luz do lugar aplicada à arma e às mãos.
import {clamp} from '../nucleo/util.ts';
import {camera} from '../render/cena.js';
import {leLuz} from '../render/luz.js';
import {_luz, luzM, vmHemi, vmLado} from './vista.js';

// A arma e as mãos recebem a luz calculada do ponto onde o jogador está: céu, chão e a lâmpada mais próxima.
export function luzMao(dt) {
  if (!leLuz(camera.position, _luz)) return;
  const k = 1 - Math.exp(-9 * dt),
    qi = camera.quaternion.clone().invert();
  const lu = _luz[0] * 0.3 + _luz[1] * 0.5 + _luz[2] * 0.2,
    fr = lu > 1.4 ? (1.4 + (lu - 1.4) * 0.4) / lu : 1;
  for (let i = 0; i < 12; i++) luzM[i] += (_luz[i] * fr - luzM[i]) * k;
  const [r, g, b, xr, xg, xb, yr, yg, yb, zr, zg, zb] = luzM,
    piso = 0.22;
  vmHemi.color.setRGB(
    r + Math.max(yr, -r * 0.7) + piso,
    g + Math.max(yg, -g * 0.7) + piso,
    b + Math.max(yb, -b * 0.7) + piso,
  );
  vmHemi.groundColor.setRGB(
    Math.max(r - yr, r * 0.2) + piso,
    Math.max(g - yg, g * 0.2) + piso * 0.9,
    Math.max(b - yb, b * 0.2) + piso * 0.8,
  );
  vmHemi.intensity = 1;
  vmHemi.position.set(0, 1, 0).applyQuaternion(qi);
  const x = xr * 0.3 + xg * 0.5 + xb * 0.2,
    z = zr * 0.3 + zg * 0.5 + zb * 0.2,
    l = Math.hypot(x, z) || 1e-4;
  vmLado.color.setRGB(
    Math.max(0, (xr * x + zr * z) / l),
    Math.max(0, (xg * x + zg * z) / l),
    Math.max(0, (xb * x + zb * z) / l),
  );
  const d = vmLado.position.set(x / l, 0.15, z / l).applyQuaternion(qi);
  vmLado.intensity = 1.15 * clamp(0.55 + d.z * 0.6, 0.15, 1);
  d.z = Math.max(d.z, 0.4);
  d.normalize().multiplyScalar(5); // luz vinda da frente só raspa a arma: enfraquece vmScene.environmentIntensity = clamp((r * .3 + g * .5 + b * .2) * .9 + .2, .4, 1.4);
}
