// Teto da fundição.
import * as THREE from 'three';
import {PI} from '../nucleo/util.ts';
import {_s, semeia, sr} from '../nucleo/sorteio.js';
import {HZ} from '../regras/medidas.ts';
import {prop, tb} from './pecas.js';
import {det} from './engrenagens.js';

/* Teto da fundição: as colunas sustentam duas longarinas em I; nelas se apoiam as travessas, e nas travessas as chapas, a claraboia, o trilho da ponte
   rolante, o eixo das polias e as luminárias. Só desenho: as chapas que fazem colisão são os tb('roof') de sempre. */
function perfilI(x0, x1, y, z, h, w) {
  const l = x1 - x0,
    c = (x0 + x1) / 2;
  prop
    .box(l, h - 0.08, 0.05, 'iron', c, y, z)
    .box(l, 0.045, w, 'iron', c, y + h / 2 - 0.022, z)
    .box(l, 0.045, w, 'iron', c, y - h / 2 + 0.022, z);
}

export function tetoFundicao(FH) {
  const X = [-14, -10, -6, -2, 2, 6, 10, 14];
  for (const x of X) prop.box(0.16, 0.3, 13.9, 'iron', x, FH - 0.1, -19.1); // travessas, da parede sul à norte
  for (const z of [-15.4, -22.6]) {
    perfilI(-15.6, 15.6, 5.15, z, 0.4, 0.26);
    for (const x of X) {
      for (const k of [-1, 1]) prop.box(0.03, 0.3, 0.22, 'iron', x + k * 0.1, 5.15, z);
      det.box(0.3, 0.03, 0.34, 'gun', x, 5.35, z);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) det.sph(0.02, 'steel', x + a * 0.12, 5.32, z + b * 0.15, 1, 1, 1, 6);
    }
    for (const s of [-1, 1]) prop.box(0.1, 0.7, 0.6, 'iron', s * 15.47, 5.0, z);
  }
  for (let x = -15; x <= 15; x += 0.75)
    for (const z of [-15.4, -22.6])
      for (const k of [-1, 1]) det.sph(0.018, 'steel', x, 4.99, z + k * 0.1, 1, 0.7, 1, 5);
  // claraboia: caixilhos sobre os dois vãos, com restos de vidro nos cantos
  _s0 = _s;
  semeia(8118);
  for (const [a, b] of [
    [-22.6, -19.4],
    [-16.4, -13.6],
  ]) {
    const m = (a + b) / 2,
      l = b - a;
    for (const z of [a, b]) prop.box(32, 0.2, 0.09, 'iron', 0, FH + 0.3, z);
    prop.box(31.6, 0.12, 0.09, 'iron', 0, FH + 0.12, m);
    for (let x = -15; x <= 15; x++) {
      if (Math.abs(Math.abs(x) - 8.4) < 0.5 && a < -20) continue;
      det.box(0.045, 0.07, l, 'iron', x, FH + 0.22, m);
      for (const [z0, z1] of [
        [a, m],
        [m, b],
      ]) {
        if (x > 14 || sr() < 0.45) continue;
        const c = sr() < 0.5 ? 0 : 1,
          d = sr() < 0.5 ? z0 : z1,
          q = d === z0 ? 1 : -1,
          w = sr(0.25, 0.8),
          h = sr(0.3, (z1 - z0) * 0.85),
          f = new THREE.Shape();
        f.moveTo(0, 0);
        f.lineTo(w, 0);
        f.lineTo(w * sr(0.35, 0.8), h * sr(0.25, 0.5));
        f.lineTo(w * sr(0.1, 0.3), h);
        f.lineTo(0, h * 0.9);
        f.closePath();
        const g = new THREE.ShapeGeometry(f);
        if (c) g.scale(-1, 1, 1);
        g.rotateX((PI / 2) * q);
        const n = g.clone();
        n.index && n.setIndex([...n.index.array].reverse());
        n.attributes.normal.array.forEach((v, i, A) => {
          A[i] = -v;
        });
        for (const e of [g, n]) det.add(e, [0x4f6a66, 0.1, 0.12], x + c, FH + 0.21, d);
      }
    }
  }
  semeia(_s0);
  // trilho da ponte rolante, preso sob as travessas
  perfilI(-11.4, 11.4, 5.19, -14.1, 0.3, 0.2);
  for (const x of [-10, -6, -2, 2, 6, 10]) prop.box(0.24, 0.06, 0.3, 'gun', x, 5.345, -14.1);
  for (const s of [-1, 1]) prop.box(0.06, 0.36, 0.3, 'red', s * 11.35, 5.16, -14.1);
  // parede norte por dentro, com três janelas altas sobre a passarela
  tb('brick', -15.5, 0, -HZ, 15.5, FH, -HZ + 0.03, 0);
  for (const x of [-7.6, 0, 7.6]) {
    prop
      .box(2.3, 0.14, 0.2, 'stone', x, 3.92, -HZ + 0.1)
      .box(2.3, 0.18, 0.16, 'stone', x, 5.27, -HZ + 0.08)
      .box(0.14, 1.3, 0.14, 'stone', x - 1.08, 4.6, -HZ + 0.07)
      .box(0.14, 1.3, 0.14, 'stone', x + 1.08, 4.6, -HZ + 0.07)
      .box(2.06, 1.24, 0.03, [0xffb45e, 0, 0.5, 1.05], x, 4.59, -HZ + 0.045);
    for (let i = 1; i < 6; i++) prop.box(0.035, 1.24, 0.05, 'iron', x - 1.03 + i * 0.343, 4.59, -HZ + 0.07);
    for (const y of [4.3, 4.7, 5.0]) prop.box(2.06, 0.035, 0.05, 'iron', x, y, -HZ + 0.07);
  }
}

let _s0 = 0;
