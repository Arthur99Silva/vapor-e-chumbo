// Correntes de elos, ganchos e engates dos vagões.
import * as THREE from 'three';
import {PI, TAU, V3} from '../nucleo/util.ts';
import {prop} from './pecas.js';
import {det} from './engrenagens.js';

/* Corrente de elos de verdade: cada elo oval passa por dentro do seguinte, girado 90°. Segue a curva de peso próprio e deita no chão se chegar a ele. */
function eloGeo(L, R, r) {
  const P = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      c = Math.cos(a),
      s = Math.sin(a);
    P.push(V3(s * R, 0, c * R + (Math.abs(c) < 0.01 ? 0 : Math.sign(c) * L)));
  }
  P.splice(9, 1, V3(-R, 0, 0));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true, 'catmullrom', 0.5), 18, r, 6, true);
}

export function corrente(D, a, b, sag, k = 1, s = 'steel', chao = -9) {
  const A = V3(...a),
    B = V3(...b),
    L = 0.062 * k,
    R = 0.04 * k,
    r = 0.0155 * k,
    passo = 2 * (L + R - r),
    pt = t => {
      const p = A.clone().lerp(B, t);
      p.y = Math.max(chao + R * 0.8, p.y - 4 * sag * t * (1 - t));
      return p;
    },
    S = [0];
  let p = pt(0);
  for (let i = 1; i <= 160; i++) {
    const q = pt(i / 160);
    S.push(S[i - 1] + q.distanceTo(p));
    p = q;
  }
  const n = Math.max(1, Math.round(S[160] / passo)),
    em = d => {
      let i = 1;
      while (i < 160 && S[i] < d) i++;
      return pt((i - 1 + (d - S[i - 1]) / (S[i] - S[i - 1] || 1)) / 160);
    },
    g0 = eloGeo(Math.max(L * 0.5, S[160] / n / 2 - R + r), R, r);
  for (let i = 0; i < n; i++) {
    const p0 = em((S[160] * i) / n),
      p1 = em((S[160] * (i + 1)) / n),
      l = D.eixo(p0.toArray(), p1.toArray());
    D.push(0, 0, l / 2, 0, 0, ((i % 2 ? 1 : -1) * PI) / 4)
      .add(g0.clone(), s)
      .pop()
      .pop();
  }
}

// Gancho, para-choques de mola e correntes entre os vagões.
function gancho(x, y, z, d) {
  det
    .box(0.05, 0.34, 0.26, 'gun', x, y, z)
    .limb([x, y, z], [x + d * 0.16, y, z], 0.035, 0.03, 'steel', 8)
    .tor(0.055, 0.02, 'steel', x + d * 0.2, y + 0.02, z, 'z', TAU * 0.78, 14);
}

function paraChoque(x, y, z, d) {
  for (const k of [-0.7, 0.7])
    prop
      .lathe(
        [
          [0, 0],
          [0.13, 0],
          [0.13, 0.06],
          [0.085, 0.09],
          [0.07, 0.3],
          [0, 0.3],
        ],
        'gun',
        x,
        y,
        z + k,
        d > 0 ? 'x' : '-x',
        14,
      )
      .cyl(0.2, 0.2, 0.045, 'iron', x + d * 0.32, y, z + k, 'x', 20);
}

export function engates() {
  const Y = 0.92,
    Z = 18.5;
  gancho(-5.2, Y, Z, 1);
  prop.limb([-1.3, 1.12, Z], [-1.92, 0.86, Z], 0.05, 0.04, 'gun', 8);
  det.tor(0.06, 0.022, 'steel', -1.97, 0.84, Z, 'z', TAU, 14);
  corrente(det, [-4.98, Y, Z], [-1.99, 0.82, Z], 0.72, 1.25, 'steel', 0.15);
  paraChoque(-5.2, Y, Z, 1);
  paraChoque(-14.2, Y, Z, -1);
  gancho(-14.2, Y, Z, -1);
  corrente(det, [-14.4, Y - 0.03, Z], [-14.43, 0.3, Z], 0, 1.1);
  gancho(9.52, 1, Z, 1);
  gancho(10.3, 1, Z, -1);
  corrente(det, [9.72, 0.98, Z], [10.1, 0.98, Z], 0.1, 1.05);
  for (const z of [-0.62, 0.62]) {
    det.tor(0.03, 0.01, 'steel', 9.55, 1.12, Z + z * 1.3, 'z', TAU, 10);
    corrente(det, [9.56, 1.1, Z + z * 1.3], [10.29, 1.1, Z + z * 1.3], 0.26, 0.6);
  }
  paraChoque(14, Y, Z, 1);
  gancho(14, Y, Z, 1);
  corrente(det, [14.2, Y - 0.03, Z], [14.23, 0.3, Z], 0, 1.1);
}
