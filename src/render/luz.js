// Luz pré-calculada: atlas das paredes, chão e volume de ar.
import * as THREE from 'three';
import {clamp, V3} from '../nucleo/util.ts';
import {HX, HZ} from '../regras/medidas.ts';
import {E_MAX, GRADE, LM_W, LMR, luzU, medeGrade} from './luz-dados.js';
import {arteU} from './arte.js';
import {sombrioJS} from './estilo.js';
import {forcaBrasa, hemi} from './cena.js';
import {CLIMA} from './climas.js';
import {LUZES} from './lampadas.js';
import {WB} from '../mundo/basicas.js';
import dados from '../dados/luz.json' with {type: 'json'}; // por mapa, a assinatura da geometria usada no cálculo

export let lmH = 4,
  luzAr = null;

// Cada face visível de cada bloco ganha um retângulo próprio no mapa das paredes.
export function empacota() {
  const F = [],
    a = V3(),
    b = V3(),
    c = V3(),
    n = V3();
  for (const k in WB)
    if (Array.isArray(WB[k]))
      for (const g of WB[k]) {
        const p = g.attributes.position,
          uv = new Float32Array(48);
        g.setAttribute('lm', new THREE.BufferAttribute(uv, 2));
        for (let f = 0; f < 6; f++) {
          a.fromBufferAttribute(p, f * 4 + 2);
          b.fromBufferAttribute(p, f * 4 + 3).sub(a);
          c.fromBufferAttribute(p, f * 4).sub(a);
          n.fromBufferAttribute(g.attributes.normal, f * 4);
          const x = a.x + (b.x + c.x) / 2,
            y = a.y + (b.y + c.y) / 2,
            z = a.z + (b.z + c.z) / 2,
            w = b.length(),
            h = c.length();
          const fora = Math.abs(x) > HX + 0.4 || Math.abs(z) > HZ + 0.4 || y > 9;
          if (
            (n.y < -0.5 && y < 0.05) ||
            (n.x * x > 0 && Math.abs(x) > HX - 0.1) ||
            (n.z * z > 0 && Math.abs(z) > HZ - 0.1) ||
            y > 40 ||
            Math.min(w, h) < 0.02
          ) {
            for (let i = 0; i < 4; i++) uv.set([1.5 / LM_W, -1], (f * 4 + i) * 2);
            continue;
          }
          const d = fora || (w > 30 && h > 6) ? 2.6 : Math.min(w, h) < 0.5 ? 5 : 8;
          F.push({
            uv,
            f,
            w: clamp(Math.ceil(w * d), 2, 620),
            h: clamp(Math.ceil(h * d), 2, 620),
            a: a.toArray(),
            b: b.toArray(),
            c: c.toArray(),
            n: n.toArray(),
            i: F.length,
          });
        }
      }
  F.sort((p, q) => q.h - p.h || q.w - p.w || p.i - q.i);
  let X = 4,
    Y = 0,
    L = 4; // canto 4 × 4: valor médio para faces que ninguém vê
  for (const r of F) {
    const w = r.w + 2,
      h = r.h + 2;
    if (X + w > LM_W) {
      Y += L;
      X = 0;
      L = 0;
    }
    L = Math.max(L, h);
    r.x = X + 1;
    r.y = Y + 1;
    X += w;
  }
  lmH = Math.ceil((Y + L) / 4) * 4;
  for (const r of F) {
    const u0 = (r.x + 0.5) / LM_W,
      u1 = (r.x + r.w - 0.5) / LM_W,
      v0 = (r.y + 0.5) / lmH,
      v1 = (r.y + r.h - 0.5) / lmH;
    r.uv.set([u0, v1, u1, v1, u0, v0, u1, v0], r.f * 8);
    LMR.push([r.x, r.y, r.w, r.h, ...r.a, ...r.b, ...r.c, ...r.n]);
  }
  for (const k in WB)
    if (Array.isArray(WB[k]))
      for (const g of WB[k]) {
        const u = g.attributes.lm.array;
        for (let i = 1; i < 48; i += 2) if (u[i] < 0) u[i] = 1.5 / lmH;
      }
}

/** Um número que muda quando uma parede ou uma lâmpada sai do lugar. */
export const assinatura = () => {
  let h = LMR.length;
  const soma = v => (h = (h * 31 + Math.round(v * 50)) | 0);
  for (const r of LMR) for (let i = 4; i < 13; i++) soma(r[i]);
  for (const l of LUZES) l.forEach(soma);
  return h;
};

/** Esquece a luz do mapa anterior: até a próxima chegar, vale a luz simples. */
export function esqueceLuz() {
  LMR.length = 0;
  luzAr = null;
  luzU.luzOn.value = 0;
  for (const k of ['luzA', 'luzB', 'luzC', 'luzD', 'luzP', 'luzG']) {
    luzU[k].value?.dispose();
    luzU[k].value = null;
  }
  hemi.intensity = CLIMA.hemiI;
}

/** Os três arquivos de luz do mapa: publico/luz-<mapa>-chao.webp, -paredes.webp e -ar.png. */
export async function carregaLuz(mapa) {
  medeGrade(HX, HZ);
  if (assinatura() !== dados[mapa]) {
    console.warn(`Luz pré-calculada não corresponde ao mapa ${mapa}; usando luz simples. Rode npm run luz`);
    return;
  }
  try {
    const op = {colorSpaceConversion: 'none', premultiplyAlpha: 'none'},
      img = async f => {
        try {
          const r = await fetch(f);
          if (!r.ok) throw new Error(f + ' ' + r.status);
          return await createImageBitmap(await r.blob(), op);
        } catch (e) {
          const i = new Image();
          i.src = f;
          await i.decode();
          return createImageBitmap(i, op);
        }
      },
      [ch, pa, ar] = await Promise.all(['chao.webp', 'paredes.webp', 'ar.png'].map(f => img(`luz-${mapa}-${f}`)));
    const T = b => {
      const t = new THREE.Texture(b);
      t.flipY = false;
      t.generateMipmaps = false;
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      return t;
    };
    luzU.luzG.value = T(ch);
    luzU.luzP.value = T(pa);
    const [nx, ny, nz] = GRADE.n,
      c = document.createElement('canvas');
    c.width = ar.width;
    c.height = ar.height;
    const g = c.getContext('2d', {willReadFrequently: true});
    g.drawImage(ar, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    luzAr = [];
    for (let k = 0; k < 4; k++) {
      const o = new Uint8Array(nx * ny * nz * 4);
      for (let j = 0; j < ny; j++)
        for (let z = 0; z < nz; z++) {
          const s = ((k * nz * (ny / 4) + (j >> 2) * nz + z) * c.width + (j & 3) * nx) * 4;
          o.set(d.subarray(s, s + nx * 4), (z * ny + j) * nx * 4);
        }
      const t = new THREE.Data3DTexture(o, nx, ny, nz);
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.unpackAlignment = 1;
      t.needsUpdate = true;
      luzAr.push(o);
      luzU['luz' + 'ABCD'[k]].value = t;
    }
    luzU.luzOn.value = 1;
    hemi.intensity = 0;
    forcaBrasa(CLIMA.mol); // o metal derretido mantém uma parte viva, para o brilho nos metais
  } catch (e) {
    console.warn('Sem luz pré-calculada', e);
  }
}

// Mesma leitura na CPU, para a arma na mão.
export function leLuz(p, out) {
  if (!luzAr) return null;
  const [nx, ny] = GRADE.n,
    f = [0, 1, 2].map(i => clamp((p.getComponent(i) - GRADE.o[i]) / GRADE.p[i], 0, GRADE.n[i] - 1.001)),
    i0 = f.map(Math.floor),
    t = f.map((v, i) => v - i0[i]);
  out.fill(0);
  for (let c = 0; c < 8; c++) {
    const x = c & 1,
      y = (c >> 1) & 1,
      z = c >> 2,
      w = (x ? t[0] : 1 - t[0]) * (y ? t[1] : 1 - t[1]) * (z ? t[2] : 1 - t[2]),
      i = (((i0[2] + z) * ny + i0[1] + y) * nx + i0[0] + x) * 4;
    for (let k = 0; k < 3; k++) {
      const e = (luzAr[0][i + k] / 255) ** 2 * E_MAX;
      out[k] += e * w;
      for (let j = 0; j < 3; j++) out[3 + j * 3 + k] += ((luzAr[1 + j][i + k] / 255) * 4 - 2) * e * w;
    }
  }
  if (arteU.sOn.value && arteU.aOn.value) {
    const n = sombrioJS(out);
    for (let k = 0; k < 3; k++) {
      const f = n[k] / (out[k] + 1e-4);
      for (let j = 0; j < 4; j++) out[j * 3 + k] *= f;
    }
  } // mesmo clima na arma da mão
  return out;
}
