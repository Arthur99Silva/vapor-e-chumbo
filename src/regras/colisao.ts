// Colisores, raios e movimento de corpo.
import {clamp, type Ponto} from '../nucleo/util.ts';
import type {Actor} from './ator.ts';
import {HX, HZ} from './medidas.ts';

export type Material = 'stone' | 'metal' | 'wood';

interface Base {
  mat: Material;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
  /** Deixa a bala passar. */
  ns?: number;
  /** Desligado: barril que já explodiu. */
  off?: boolean;
  /** Índice do barril ou da válvula que este colisor representa. */
  barrel?: number;
  valv?: number;
  ground?: 1;
}
type Caixa = Base & {k: 'b'};
type Cilindro = Base & {k: 'c'; x: number; z: number; r: number};
export type Colisor = Caixa | Cilindro;
type Extra = Pick<Base, 'ns'>;

export const COL: Colisor[] = [];

export const addBox = (
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  mat: Material = 'stone',
  o?: Extra,
) => {
  const c: Caixa = {
    k: 'b',
    x0: Math.min(x0, x1),
    x1: Math.max(x0, x1),
    y0,
    y1,
    z0: Math.min(z0, z1),
    z1: Math.max(z0, z1),
    mat,
    ...o,
  };
  COL.push(c);
  return c;
};

export const addCyl = (x: number, z: number, r: number, y0: number, y1: number, mat: Material = 'metal', o?: Extra) => {
  const c: Cilindro = {k: 'c', x, z, r, y0, y1, mat, x0: x - r, x1: x + r, z0: z - r, z1: z + r, ...o};
  COL.push(c);
  return c;
};

/** O que o último ray() achou. Outro ray() apaga: guarde o que precisar antes. */
export const HIT: {t: number; c: Colisor | null; nx: number; ny: number; nz: number} = {
  t: 0,
  c: null,
  nx: 0,
  ny: 0,
  nz: 0,
};

/** Distância até a parede mais próxima, ou max. Preenche HIT. */
export function ray(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number) {
  let best = max;
  HIT.c = null;
  if (dy < 0) {
    const t = -oy / dy;
    if (t > 0 && t < best) {
      best = t;
      HIT.c = GROUND;
      HIT.nx = 0;
      HIT.ny = 1;
      HIT.nz = 0;
    }
  }
  const ix = 1 / (dx || 1e-9),
    iy = 1 / (dy || 1e-9),
    iz = 1 / (dz || 1e-9);
  for (let i = 0; i < COL.length; i++) {
    const c = COL[i];
    if (c.off || c.ns) continue;
    let a = (c.x0 - ox) * ix,
      b = (c.x1 - ox) * ix,
      t0 = a < b ? a : b,
      t1 = a < b ? b : a,
      ax = 0;
    a = (c.y0 - oy) * iy;
    b = (c.y1 - oy) * iy;
    let lo = a < b ? a : b,
      hi = a < b ? b : a;
    if (lo > t0) {
      t0 = lo;
      ax = 1;
    }
    if (hi < t1) t1 = hi;
    const ty0 = lo,
      ty1 = hi;
    if (t0 > t1) continue;
    a = (c.z0 - oz) * iz;
    b = (c.z1 - oz) * iz;
    lo = a < b ? a : b;
    hi = a < b ? b : a;
    if (lo > t0) {
      t0 = lo;
      ax = 2;
    }
    if (hi < t1) t1 = hi;
    if (t0 > t1 || t1 < 0 || t0 >= best) continue;
    if (c.k === 'c') {
      const ex = ox - c.x,
        ez = oz - c.z,
        A = dx * dx + dz * dz,
        B = ex * dx + ez * dz,
        C = ex * ex + ez * ez - c.r * c.r,
        D = B * B - A * C;
      if (D < 0) continue;
      const s = Math.sqrt(D),
        q0 = (-B - s) / (A || 1e-9),
        q1 = (-B + s) / (A || 1e-9),
        e0 = Math.max(q0, ty0),
        e1 = Math.min(q1, ty1);
      if (e0 > e1 || e0 < 0 || e0 >= best) continue;
      best = e0;
      HIT.c = c;
      if (q0 > ty0) {
        HIT.nx = (ex + dx * e0) / c.r;
        HIT.ny = 0;
        HIT.nz = (ez + dz * e0) / c.r;
      } else {
        HIT.nx = 0;
        HIT.ny = dy < 0 ? 1 : -1;
        HIT.nz = 0;
      }
      continue;
    }
    if (t0 < 0) continue;
    best = t0;
    HIT.c = c;
    HIT.nx = ax ? 0 : -Math.sign(dx);
    HIT.ny = ax === 1 ? -Math.sign(dy) : 0;
    HIT.nz = ax === 2 ? -Math.sign(dz) : 0;
  }
  return (HIT.t = best);
}

const GROUND: Colisor = {k: 'b', mat: 'stone', ground: 1, x0: -1e9, x1: 1e9, y0: -1, y1: 0, z0: -1e9, z1: 1e9};

/** Nada entre os dois pontos. */
export function clear(a: Ponto, b: Ponto) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    dz = b.z - a.z,
    l = Math.hypot(dx, dy, dz) || 1e-6;
  return ray(a.x, a.y, a.z, dx / l, dy / l, dz / l, l) >= l - 0.02;
}

/** Anda, sobe degrau, desliza na parede e cai. */
export function moveBody(b: Actor, dt: number) {
  const st = b.ground ? 0.52 : 0.32;
  b.pos.x += b.vel.x * dt;
  b.pos.z += b.vel.z * dt;
  for (let it = 0; it < 2; it++)
    for (let i = 0; i < COL.length; i++) {
      const c = COL[i];
      if (c.off || c.y1 <= b.pos.y + st || c.y0 >= b.pos.y + b.h) continue;
      const r = b.r;
      if (b.pos.x < c.x0 - r || b.pos.x > c.x1 + r || b.pos.z < c.z0 - r || b.pos.z > c.z1 + r) continue;
      if (c.k === 'c') {
        const dx = b.pos.x - c.x,
          dz = b.pos.z - c.z,
          d = Math.hypot(dx, dz) || 1e-5,
          m = c.r + r;
        if (d < m) {
          b.pos.x = c.x + (dx / d) * m;
          b.pos.z = c.z + (dz / d) * m;
        }
        continue;
      }
      const px = clamp(b.pos.x, c.x0, c.x1),
        pz = clamp(b.pos.z, c.z0, c.z1),
        dx = b.pos.x - px,
        dz = b.pos.z - pz,
        d = Math.hypot(dx, dz);
      if (d > r) continue;
      if (d > 1e-5) {
        b.pos.x = px + (dx / d) * r;
        b.pos.z = pz + (dz / d) * r;
      } else {
        const e = [b.pos.x - c.x0, c.x1 - b.pos.x, b.pos.z - c.z0, c.z1 - b.pos.z],
          k = e.indexOf(Math.min(...e));
        if (k === 0) b.pos.x = c.x0 - r;
        else if (k === 1) b.pos.x = c.x1 + r;
        else if (k === 2) b.pos.z = c.z0 - r;
        else b.pos.z = c.z1 + r;
      }
    }
  b.pos.x = clamp(b.pos.x, -HX + b.r, HX - b.r);
  b.pos.z = clamp(b.pos.z, -HZ + b.r, HZ - b.r);
  let g = 0,
    ce = 99;
  const f = b.r * 0.7;
  b.on = GROUND;
  for (let i = 0; i < COL.length; i++) {
    const c = COL[i];
    if (c.off || b.pos.x < c.x0 - f || b.pos.x > c.x1 + f || b.pos.z < c.z0 - f || b.pos.z > c.z1 + f) continue;
    if (c.k === 'c' && Math.hypot(b.pos.x - c.x, b.pos.z - c.z) > c.r + f) continue;
    if (c.y1 <= b.pos.y + st + 0.001) {
      if (c.y1 > g) {
        g = c.y1;
        b.on = c;
      }
    } else if (c.y0 >= b.pos.y + b.h - 0.4 && c.y0 < ce) ce = c.y0;
  }
  b.vel.y -= 21 * dt;
  const ny = b.pos.y + b.vel.y * dt;
  b.land = 0;
  if (ny <= g || (b.ground && b.vel.y <= 0 && b.pos.y - g < 0.56)) {
    if (!b.ground) b.land = -b.vel.y;
    b.pos.y = g;
    b.vel.y = 0;
    b.ground = true;
  } else {
    b.pos.y = ny;
    b.ground = false;
    if (ny + b.h > ce) {
      b.pos.y = Math.max(g, ce - b.h);
      if (b.vel.y > 0) b.vel.y = 0;
    }
  }
}
