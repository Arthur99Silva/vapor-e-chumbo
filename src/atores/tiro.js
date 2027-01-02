// Raio contra os corpos.
import {A, G} from '../nucleo/estado.js';

export function rCyl(o, d, cx, cz, r, y0, y1) {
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

export function rSph(o, d, x, y, z, r) {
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

export function rayActors(o, d, max, team, fora) {
  let R = {t: max, a: null, z: ''};
  for (const a of A) {
    if (!a.alive || a.team === team || (fora && fora.has(a))) continue;
    const s = a.sz(),
      p = a.pos;
    if (rSph(o, d, p.x, p.y + 0.9 * s, p.z, 1.25 * s) > max && Math.hypot(o.x - p.x, o.z - p.z) > 2) continue;
    for (const [z, t] of [
      ['c', rSph(o, d, p.x, p.y + 1.63 * s, p.z, 0.17 * (s > 1 ? 1.2 : 1))],
      ['t', rCyl(o, d, p.x, p.z, 0.29 * (s > 1 ? 1.5 : 1), p.y + 0.72 * s, p.y + 1.46 * s)],
      ['p', rCyl(o, d, p.x, p.z, 0.21, p.y, p.y + 0.72 * s)],
    ])
      if (t < R.t) R = {t, a, z};
  }
  for (const e of G.ent) {
    if (!e.alive || e.team === team || !e.hitT || (fora && fora.has(e))) continue;
    const t = e.hitT(o, d);
    if (t < R.t) R = {t, e, z: 't'};
  }
  return R;
}
