// Quadros-chave e as curvas que passam por eles.
import {clamp} from '../nucleo/util.js';

// Curva que passa por todos os quadros sem parar neles: cúbica com tangente contínua que nunca ultrapassa o ponto (PCHIP).
export const tangente = (t0, t1, t2, v0, v1, v2) => {
  const h0 = t1 - t0,
    h1 = t2 - t1;
  if (h0 < 1e-5 || h1 < 1e-5) return 0;
  const d0 = (v1 - v0) / h0,
    d1 = (v2 - v1) / h1;
  if (d0 * d1 <= 0) return 0;
  const a = 2 * h1 + h0,
    b = h1 + 2 * h0;
  return (a + b) / (a / d0 + b / d1);
};

export const cubica = (v0, v1, m0, m1, h, k) => {
  const q = k * k,
    c = q * k;
  return v0 * (2 * c - 3 * q + 1) + v1 * (3 * q - 2 * c) + (m0 * (c - 2 * q + k) + m1 * (c - q)) * h;
};

export function kf(T, t, o) {
  const n = T.length,
    C = T[0].length - 1;
  let M = T.tg;
  if (!M) {
    M = T.tg = new Float32Array(n * C);
    for (let i = 1; i < n - 1; i++)
      for (let j = 0; j < C; j++)
        M[i * C + j] = tangente(T[i - 1][0], T[i][0], T[i + 1][0], T[i - 1][j + 1], T[i][j + 1], T[i + 1][j + 1]);
  }
  let i = 0;
  while (i < n - 2 && t > T[i + 1][0]) i++;
  const a = T[i],
    b = T[i + 1] || a,
    h = b[0] - a[0],
    k = h > 0 ? clamp((t - a[0]) / h, 0, 1) : 0;
  for (let j = 0; j < C; j++) o[j] = cubica(a[j + 1], b[j + 1], M[i * C + j], M[Math.min(n - 1, i + 1) * C + j], h, k);
  return o;
}
