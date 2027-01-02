// Peças básicas do cenário: blocos, canos, lampiões, escadas, caixotes e tanques.
import * as THREE from 'three';
import {lerp, PI, TAU, V3} from '../nucleo/util.ts';
import {addBox, addCyl} from '../regras/colisao.ts';
import {Painter} from '../render/pintor.ts';
import {scene} from '../render/cena.js';
import {luz} from '../render/lampadas.js';
import {chimneys, glows, spinners} from './pontos.js';

export const TILE = {cobble: 3.4, brick: 2.6, iron: 2, wood: 1.6, roof: 2.4, fac1: 8, fac2: 8, stone: 3};
export const WB = {},
  prop = new Painter();

export function tb(m, x0, y0, z0, x1, y1, z1, col = 1, o) {
  // bloco texturizado em coordenadas do mundo
  if (x0 > x1) [x0, x1] = [x1, x0];
  if (z0 > z1) [z0, z1] = [z1, z0];
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const p = g.attributes.position,
    n = g.attributes.normal,
    u = g.attributes.uv,
    T = TILE[m];
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(n.getX(i)) > 0.5) u.setXY(i, p.getZ(i) / T, p.getY(i) / T);
    else if (Math.abs(n.getY(i)) > 0.5) u.setXY(i, p.getX(i) / T, p.getZ(i) / T);
    else u.setXY(i, p.getX(i) / T, p.getY(i) / T);
  }
  (WB[m] || (WB[m] = [])).push(g);
  return col
    ? addBox(x0, y0, z0, x1, y1, z1, m === 'iron' || m === 'roof' ? 'metal' : m === 'wood' ? 'wood' : 'stone', o)
    : null;
}

export const mx = f => {
  f(1);
  f(-1);
};

export function crate(x, z, s = 1.1, y = 0, m = 'wood') {
  const h = s / 2;
  tb(m, x - h, y, z - h, x + h, y + s, z + h);
  const t = 0.07,
    k = m === 'wood' ? 'iron' : 'brassD';
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      prop.box(t * 1.5, s + 0.02, t * 1.5, k, x + a * h, y + h, z + b * h);
      prop.box(s, t, t, k, x, y + h + a * h, z + b * h);
      prop.box(t, t, s, k, x + a * h, y + h + b * h, z);
    }
}

export function pipe(pts, r = 0.12, s = 'copper', fl = 1) {
  const P = pts.map(p => V3(...p));
  for (let i = 0; i < P.length - 1; i++) {
    prop.limb(pts[i], pts[i + 1], r, r, s, 10);
    if (fl) {
      const d = P[i + 1].clone().sub(P[i]),
        l = d.length(),
        n = Math.max(1, (l / 2.4) | 0);
      d.normalize();
      for (let k = 0; k <= n; k++) {
        const q = P[i].clone().addScaledVector(d, (l * k) / n);
        prop.limb(
          q.clone().addScaledVector(d, -0.05).toArray(),
          q.clone().addScaledVector(d, 0.05).toArray(),
          r * 1.45,
          r * 1.45,
          'brassD',
          10,
        );
      }
    }
    if (i) prop.sph(r * 1.15, s, ...pts[i]);
  }
}

export function lamp(x, z, y = 0, h = 3.6) {
  luz(x, y + h - 0.12, z, 50);
  prop
    .cyl(0.05, 0.08, h, 'iron', x, y + h / 2, z)
    .cyl(0.14, 0.2, 0.35, 'iron', x, y + 0.17, z)
    .tor(0.1, 0.03, 'brassD', x, y + 1.2, z, 'y')
    .cyl(0.12, 0.07, 0.1, 'brass', x, y + h, z)
    .cyl(0.13, 0.1, 0.32, 'lamp', x, y + h + 0.2, z, 'y', 8)
    .casca(
      [
        [0.22, 0],
        [0.14, 0.1],
        [0.04, 0.16],
        [0.02, 0.26],
        [0, 0.265],
      ],
      0.008,
      'brass',
      x,
      y + h + 0.275,
      z,
    );
  for (let i = 0; i < 4; i++)
    prop.box(
      0.02,
      0.36,
      0.02,
      'brassD',
      x + Math.cos(i * 1.57 + 0.78) * 0.13,
      y + h + 0.2,
      z + Math.sin(i * 1.57 + 0.78) * 0.13,
    );
  addCyl(x, z, 0.1, y, y + h + 0.5);
  glows.push([x, y + h + 0.2, z, 1.4, 0xe8a45c]);
}

export function wallLamp(x, y, z, nx, nz) {
  luz(x + nx * 0.42, y - 0.22, z + nz * 0.42, 26);
  prop
    .limb([x - nx * 0.05, y, z - nz * 0.05], [x + nx * 0.35, y + 0.12, z + nz * 0.35], 0.025, 0.025, 'brassD')
    .push(x + nx * 0.005, y, z + nz * 0.005, 0, Math.atan2(nx, nz))
    .cyl(0.075, 0.085, 0.05, 'brassD', 0, 0, 0, 'z', 14)
    .pop()
    .cyl(0.1, 0.1, 0.22, 'lamp', x + nx * 0.38, y - 0.02, z + nz * 0.38, 'y', 10)
    .casca(
      [
        [0.17, 0],
        [0.1, 0.09],
        [0.02, 0.14],
        [0, 0.142],
      ],
      0.008,
      'brass',
      x + nx * 0.38,
      y + 0.09,
      z + nz * 0.38,
    )
    .cyl(0.11, 0.06, 0.06, 'brass', x + nx * 0.38, y - 0.15, z + nz * 0.38);
  glows.push([x + nx * 0.4, y, z + nz * 0.4, 1.25, 0xff9a3c]);
}

export function spinGear(r, t, x, y, z, ax, sp, sty = 'brass', d = 0.22, spk = 5) {
  const p = new Painter();
  p.gear(r, t, d, sty, 0, 0, 0, 'z', 0.3, spk).cyl(r * 0.2, r * 0.2, d * 1.5, 'gun', 0, 0, 0, 'z', 16);
  for (let i = 0; i < spk; i++)
    p.sph(
      r * 0.035,
      'steel',
      Math.cos((i / spk) * TAU) * r * 0.27,
      Math.sin((i / spk) * TAU) * r * 0.27,
      d * 0.55,
      1,
      1,
      1,
      8,
    );
  const m = p.mesh(),
    g = new THREE.Group();
  g.position.set(x, y, z);
  if (ax === 'x') g.rotation.y = PI / 2;
  if (ax === 'y') g.rotation.x = PI / 2;
  g.add(m);
  scene.add(g);
  spinners.push([m, sp]);
  return g;
}

export function stairs(x0, x1, z0, dz, n, y0, rise, run, m = 'iron') {
  for (let i = 0; i < n; i++) {
    const a = z0 + dz * run * i,
      b = z0 + dz * run * (i + 1);
    tb(m, x0, 0, a, x1, y0 + rise * (i + 1), b);
    prop.box(Math.abs(x1 - x0) + 0.04, 0.05, 0.07, 'brassD', (x0 + x1) / 2, y0 + rise * (i + 1) - 0.02, a + dz * 0.02);
  }
}

export function stairsX(z0, z1, x0, dx, n, y0, rise, run, m = 'iron') {
  for (let i = 0; i < n; i++) {
    const a = x0 + dx * run * i,
      b = x0 + dx * run * (i + 1);
    tb(m, a, 0, z0, b, y0 + rise * (i + 1), z1);
    prop.box(0.07, 0.05, Math.abs(z1 - z0) + 0.04, 'brassD', a + dx * 0.02, y0 + rise * (i + 1) - 0.02, (z0 + z1) / 2);
  }
}

export function rail(x0, z0, x1, z1, y, y2 = y) {
  const l = Math.hypot(x1 - x0, z1 - z0),
    n = Math.max(1, Math.round(l / 1.3));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    prop
      .cyl(0.025, 0.025, 1, 'iron', lerp(x0, x1, t), lerp(y, y2, t) + 0.5, lerp(z0, z1, t), 'y', 7)
      .sph(0.045, 'latao', lerp(x0, x1, t), lerp(y, y2, t) + 1.03, lerp(z0, z1, t), 1, 1, 1, 8);
  }
  for (const h of [0.5, 1])
    prop.limb(
      [x0, y + h, z0],
      [x1, y2 + h, z1],
      h > 0.6 ? 0.035 : 0.018,
      h > 0.6 ? 0.035 : 0.018,
      h > 0.6 ? 'latao' : 'iron',
      7,
    );
  if (y === y2) addBox(x0 - 0.04, y, z0 - 0.04, x1 + 0.04, y + 1.02, z1 + 0.04, 'metal', {ns: 1});
}

export function tank(x, z, r, h, y = 0, s = 'copper') {
  prop.cyl(r, r, h, s, x, y + h / 2, z, 'y', 26).dome(r * 0.992, s, x, y + h, z, 0.55);
  for (let k = 0; k <= 3; k++)
    prop.cyl(r + 0.04, r + 0.04, 0.12, 'brassD', x, y + 0.1 + ((h - 0.2) * k) / 3, z, 'y', 26);
  for (let i = 0; i < 16; i++)
    for (const k of [0, 1, 2, 3])
      prop.sph(
        0.04,
        'brass',
        x + Math.cos((i / 16) * TAU) * (r + 0.05),
        y + 0.1 + ((h - 0.2) * k) / 3,
        z + Math.sin((i / 16) * TAU) * (r + 0.05),
        1,
        1,
        1,
        6,
      );
  addCyl(x, z, r, y, y + h + r * 0.4);
}

export function chimney(x, z, r, y, h, sm) {
  prop.lathe(
    [
      [r * 1.25, 0],
      [r * 1.2, h * 0.05],
      [r, h * 0.08],
      [r * 0.78, h * 0.93],
      [r * 0.95, h * 0.95],
      [r * 0.95, h],
      [r * 0.7, h],
    ],
    [0x4a3a34, 0, 0.92],
    x,
    y,
    z,
    'y',
    16,
  );
  for (const k of [0.3, 0.55, 0.8])
    prop.cyl(r * (1.03 - k * 0.24), r * (1.03 - k * 0.24), 0.25, 'iron', x, y + h * k, z, 'y', 16);
  if (sm) chimneys.push([x, y + h, z, r]);
}
