// Clipes de animação e a mistura entre eles.
import {clamp} from '../nucleo/util.ts';
import {CL, CME, CQA, NC} from './esqueleto.js';
import {Corpo, QUEDAS} from './corpo.js';
import {ANIMA_H} from './dados-malhas.js';

export function leClipes(B) {
  for (const k in ANIMA_H) {
    const [p, n, laco, v, L, pouso, dur] = ANIMA_H[k],
      a = new Float32Array(n * NC),
      N = n * NC;
    for (let c = 0; c < NC; c++) {
      const e = c < 68 || (c >= CQA && c < CME) ? 32000 : 16000;
      let s = 0;
      for (let f = 0; f < n; f++) {
        const i = p + c * n + f;
        s = (s + (B[i] | (B[i + N] << 8))) & 65535;
        a[f * NC + c] = (s > 32767 ? s - 65536 : s) / e;
      }
    }
    CL[k] = {a, n, laco, v, L, pouso, dur};
  }
  for (const k in QUEDAS) {
    const c = CL[k],
      r = new Mistura();
    r.soma(c, 1, 1);
    r.fim();
    const b = new Corpo();
    b.deLocais(r.v);
    c.fim = {q: b.P[0].clone(), c: b.P[2].clone()};
  }
}

// Soma ponderada de poses; os quatérnios entram sempre pelo caminho curto.
export class Mistura {
  constructor() {
    this.v = new Float32Array(NC);
    this.w = 0;
  }
  zera() {
    this.v.fill(0);
    this.w = 0;
  }
  soma(c, t, w) {
    if (w < 0.002) return;
    const n = c.n,
      f = c.laco ? (t - Math.floor(t)) * n : clamp(t, 0, 1) * (n - 1),
      i = Math.min(n - 1, f | 0),
      k = f - i,
      v = this.v,
      a = c.a,
      A = i * NC,
      B = (c.laco ? (i + 1) % n : Math.min(i + 1, n - 1)) * NC;
    for (let o = 0; o < 72; o += 4) {
      const q = o < 68 ? o : CQA,
        a0 = a[A + q],
        a1 = a[A + q + 1],
        a2 = a[A + q + 2],
        a3 = a[A + q + 3],
        s = a0 * a[B + q] + a1 * a[B + q + 1] + a2 * a[B + q + 2] + a3 * a[B + q + 3] < 0 ? -k : k,
        x = a0 * (1 - k) + a[B + q] * s,
        y = a1 * (1 - k) + a[B + q + 1] * s,
        z = a2 * (1 - k) + a[B + q + 2] * s,
        u = a3 * (1 - k) + a[B + q + 3] * s,
        g = x * v[q] + y * v[q + 1] + z * v[q + 2] + u * v[q + 3] < 0 ? -w : w;
      v[q] += x * g;
      v[q + 1] += y * g;
      v[q + 2] += z * g;
      v[q + 3] += u * g;
    }
    for (let q = 68; q < NC; q++) {
      if (q === CQA) q = CME;
      v[q] += (a[A + q] * (1 - k) + a[B + q] * k) * w;
    }
    this.w += w;
  }
  fim() {
    const v = this.v,
      s = 1 / (this.w || 1);
    for (let o = 0; o < 72; o += 4) {
      const q = o < 68 ? o : CQA,
        l = 1 / (Math.hypot(v[q], v[q + 1], v[q + 2], v[q + 3]) || 1);
      v[q] *= l;
      v[q + 1] *= l;
      v[q + 2] *= l;
      v[q + 3] *= l;
    }
    for (let q = 68; q < NC; q++) {
      if (q === CQA) q = CME;
      v[q] *= s;
    }
    return this;
  }
}
