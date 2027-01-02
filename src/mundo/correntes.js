// Correntes de elos.
import * as THREE from 'three';
import {PI, TAU, V3} from '../nucleo/util.ts';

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
