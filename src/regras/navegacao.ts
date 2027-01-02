// Navegação dos autômatos: grade com andares e A*.
import {clamp, lerp, V3, type Ponto} from '../nucleo/util.ts';
import {COL} from './colisao.ts';
import {sorteio} from './dado.ts';
import {HX, HZ} from './medidas.ts';

/** Um lugar onde se pode ficar de pé. e: vizinhos; ok: alcançável. */
export interface No extends Ponto {
  i: number;
  j: number;
  e: number[];
  ok: number;
}
export type Rota = No[];

const CS = 0.8;
let NX = 0,
  NZ = 0;
export const NAV: No[] = [];
let cells: number[][] = [];

/** Refaz as rotas a partir de COL. x, z: um lugar de onde se alcança o mapa inteiro. */
export function buildNav([x0, z0]: readonly [x: number, z: number, ...unknown[]]) {
  const R = 0.4;
  NX = Math.floor((HX * 2) / CS);
  NZ = Math.floor((HZ * 2) / CS);
  NAV.length = OKN.length = 0;
  cells = new Array(NX * NZ);
  const blocked = (x: number, z: number, y: number) => {
    for (const c of COL) {
      if (c.y1 <= y + 0.5 || c.y0 >= y + 1.7) continue;
      if (c.k === 'c') {
        if (Math.hypot(x - c.x, z - c.z) < c.r + R) return true;
      } else if (Math.hypot(x - clamp(x, c.x0, c.x1), z - clamp(z, c.z0, c.z1)) < R) return true;
    }
    return false;
  };
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      const x = -HX + (i + 0.5) * CS,
        z = -HZ + (j + 0.5) * CS,
        L = [0];
      for (const c of COL)
        if (
          !c.ns &&
          c.y1 < 5 &&
          x >= c.x0 &&
          x <= c.x1 &&
          z >= c.z0 &&
          z <= c.z1 &&
          (c.k === 'b' || Math.hypot(x - c.x, z - c.z) < c.r)
        )
          L.push(c.y1);
      const a: number[] = (cells[j * NX + i] = []);
      for (const y of new Set(L))
        if (!blocked(x, z, y)) {
          a.push(NAV.length);
          NAV.push({x, y, z, i, j, e: [], ok: 0});
        }
    }
  const D = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ],
    lk = (n: No, i: number, j: number) => {
      if (i < 0 || j < 0 || i >= NX || j >= NZ) return -1;
      for (const k of cells[j * NX + i]) if (Math.abs(NAV[k].y - n.y) <= 0.5) return k;
      return -1;
    };
  for (const n of NAV)
    for (const [a, b] of D) {
      const k = lk(n, n.i + a, n.j + b);
      if (k < 0) continue;
      if (a && b && (lk(n, n.i + a, n.j) < 0 || lk(n, n.i, n.j + b) < 0)) continue;
      n.e.push(k);
    }
  const s = nearNode(V3(x0, 0, z0)),
    q = [s];
  NAV[s].ok = 1;
  while (q.length)
    for (const k of NAV[q.pop()!].e)
      if (!NAV[k].ok) {
        NAV[k].ok = 1;
        q.push(k);
      }
  NAV.forEach((n, i) => {
    n.e = n.e.filter(k => NAV[k].ok);
    if (n.ok) OKN.push(i);
  });
  for (const c of cells) for (let i = c.length - 1; i >= 0; i--) if (!NAV[c[i]].ok) c.splice(i, 1);
  gS = new Float32Array(NAV.length);
  fr = new Int32Array(NAV.length);
  stp = new Uint32Array(NAV.length);
  cls = new Uint32Array(NAV.length);
}

/** Índices dos nós alcançáveis. */
export const OKN: number[] = [];

let gS: Float32Array, fr: Int32Array, stp: Uint32Array, cls: Uint32Array;
let stamp = 0;

export function nearNode(p: Ponto) {
  const ci = clamp(Math.floor((p.x + HX) / CS), 0, NX - 1),
    cj = clamp(Math.floor((p.z + HZ) / CS), 0, NZ - 1);
  let b = -1,
    bd = 1e9;
  for (let r = 0; r < 5 && b < 0; r++)
    for (let j = Math.max(0, cj - r); j <= Math.min(NZ - 1, cj + r); j++)
      for (let i = Math.max(0, ci - r); i <= Math.min(NX - 1, ci + r); i++)
        for (const k of cells[j * NX + i]) {
          const n = NAV[k],
            d = Math.hypot(n.x - p.x, (n.y - p.y) * 3, n.z - p.z);
          if (d < bd) {
            bd = d;
            b = k;
          }
        }
  return b < 0 ? OKN[0] : b;
}

/** Rota do nó a ao nó b. O custo leva ruído por setor: cada rota escolhe corredores diferentes. */
export function findPath(a: number, b: number): Rota | null {
  stamp++;
  const E = NAV[b],
    sd = (sorteio() * 999) | 0,
    H: number[] = [],
    hk: number[] = [],
    nz = (n: No) => 1 + (((((n.i >> 3) * 37 + (n.j >> 3) * 91 + sd) * 2654435761) >>> 0) / 4294967296) * 1.3;
  const push = (k: number, f: number) => {
    let i = H.length;
    H.push(k);
    hk.push(f);
    while (i) {
      const p = (i - 1) >> 1;
      if (hk[p] <= f) break;
      H[i] = H[p];
      hk[i] = hk[p];
      i = p;
    }
    H[i] = k;
    hk[i] = f;
  };
  const pop = () => {
    const r = H[0],
      k = H.pop()!,
      f = hk.pop()!,
      n = H.length;
    if (n) {
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= n) break;
        if (c + 1 < n && hk[c + 1] < hk[c]) c++;
        if (hk[c] >= f) break;
        H[i] = H[c];
        hk[i] = hk[c];
        i = c;
      }
      H[i] = k;
      hk[i] = f;
    }
    return r;
  };
  gS[a] = 0;
  fr[a] = -1;
  stp[a] = stamp;
  push(a, 0);
  while (H.length) {
    const k = pop();
    if (cls[k] === stamp) continue;
    cls[k] = stamp;
    if (k === b) break;
    const n = NAV[k];
    for (const m of n.e) {
      const q = NAV[m],
        g = gS[k] + Math.hypot(q.x - n.x, q.z - n.z, q.y - n.y) * nz(q);
      if (stp[m] !== stamp || g < gS[m]) {
        stp[m] = stamp;
        gS[m] = g;
        fr[m] = k;
        push(m, g + Math.hypot(E.x - q.x, E.z - q.z));
      }
    }
  }
  if (cls[b] !== stamp) return null;
  const P: Rota = [];
  for (let k = b; k >= 0; k = fr[k]) P.push(NAV[k]);
  return P.reverse();
}

/** Dá para andar em linha reta de a até b. */
export function walkLine(a: Ponto, b: Ponto) {
  const l = Math.hypot(b.x - a.x, b.z - a.z),
    n = Math.ceil(l / 0.35);
  let y = a.y;
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      x = lerp(a.x, b.x, t),
      z = lerp(a.z, b.z, t),
      c = cells[clamp(Math.floor((z + HZ) / CS), 0, NZ - 1) * NX + clamp(Math.floor((x + HX) / CS), 0, NX - 1)];
    let f = -1;
    for (const k of c) if (Math.abs(NAV[k].y - y) < 0.52) f = k;
    if (f < 0) return false;
    y = NAV[f].y;
  }
  return Math.abs(y - b.y) < 0.5;
}
