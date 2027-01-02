// Raio contra os corpos.
import type {Vector3} from 'three';
import type {Actor, Time} from './ator.ts';
import {A, G} from './estado.ts';
import {ehBlindada, type Blindada} from './serie.ts';

/** c: cabeça; t: tronco; p: pernas. */
export type Zona = 'c' | 't' | 'p';
export interface Acerto {
  /** Distância. */
  t: number;
  a: Actor | null;
  e: Blindada | null;
  z: Zona;
}

/** Cilindro em pé. */
export function rCyl(o: Vector3, d: Vector3, cx: number, cz: number, r: number, y0: number, y1: number) {
  const ex = o.x - cx,
    ez = o.z - cz,
    a = d.x * d.x + d.z * d.z || 1e-9,
    b = ex * d.x + ez * d.z,
    c = ex * ex + ez * ez - r * r,
    D = b * b - a * c;
  if (D < 0) return 1e9;
  const s = Math.sqrt(D);
  let t0 = (-b - s) / a,
    t1 = (-b + s) / a;
  const iy = 1 / (d.y || 1e-9);
  let u = (y0 - o.y) * iy,
    v = (y1 - o.y) * iy;
  if (u > v) [u, v] = [v, u];
  t0 = Math.max(t0, u);
  t1 = Math.min(t1, v);
  return t0 > t1 || t0 < 0 ? 1e9 : t0;
}

export function rSph(o: Vector3, d: Vector3, x: number, y: number, z: number, r: number) {
  const ex = o.x - x,
    ey = o.y - y,
    ez = o.z - z,
    b = ex * d.x + ey * d.y + ez * d.z,
    c = ex * ex + ey * ey + ez * ez - r * r,
    D = b * b - c;
  if (D < 0) return 1e9;
  const t = -b - Math.sqrt(D);
  return t < 0 ? 1e9 : t;
}

/** O primeiro corpo que não é do time. fora: quem o raio ignora. */
export function rayActors(o: Vector3, d: Vector3, max: number, team: Time, fora?: Set<Actor | Blindada>): Acerto {
  let R: Acerto = {t: max, a: null, e: null, z: 't'};
  for (const a of A) {
    if (!a.alive || a.team === team || (fora && fora.has(a))) continue;
    const s = a.sz(),
      p = a.pos;
    if (rSph(o, d, p.x, p.y + 0.9 * s, p.z, 1.25 * s) > max && Math.hypot(o.x - p.x, o.z - p.z) > 2) continue;
    const zonas: [Zona, number][] = [
      ['c', rSph(o, d, p.x, p.y + 1.63 * s, p.z, 0.17 * (s > 1 ? 1.2 : 1))],
      ['t', rCyl(o, d, p.x, p.z, 0.29 * (s > 1 ? 1.5 : 1), p.y + 0.72 * s, p.y + 1.46 * s)],
      ['p', rCyl(o, d, p.x, p.z, 0.21, p.y, p.y + 0.72 * s)],
    ];
    for (const [z, t] of zonas) if (t < R.t) R = {t, a, e: null, z};
  }
  for (const e of G.ent) {
    if (!e.alive || e.team === team || !ehBlindada(e) || (fora && fora.has(e))) continue;
    const t = e.hitT(o, d);
    if (t < R.t) R = {t, a: null, e, z: 't'};
  }
  return R;
}
