// Mãos em primeira pessoa: a direita é de carne, a esquerda é mecânica.
import * as THREE from 'three';
import {bytesDaImagem, carregaImg, compoeTex, matAssado} from '../render/assado.js';
import {TC} from '../atores/times.js';
import {MAO_H} from './dados-malhas.js';

/* Mãos em primeira pessoa: a direita é de carne, com luva sem dedos; a esquerda é mecânica. Formas misturadas sobre a mão fechada: 0 aberta, 1 indicador fora do gatilho, 2 pinça, 3 concha. */
export let matMao = null;

export const MAOS = {};

export async function carregaMaos() {
  const [ml, ...im] = await Promise.all(
      ['maos.png', 'maos-cor.webp', 'maos-rel.webp', 'maos-orm.webp', 'maos-masc.webp'].map(f => carregaImg(f)),
    ),
    B = bytesDaImagem(ml);
  for (const k in MAO_H) {
    let [p, nv, ni, ab] = MAO_H[k];
    const e = k[1] === 'E',
      sx = e ? -1 : 1,
      d16 = (n, z) => {
        const a = new Int32Array(n);
        let s = 0;
        for (let i = 0; i < n; i++) {
          s = (s + (B[p + i] | (B[p + n + i] << 8))) & 65535;
          a[i] = z && s > 32767 ? s - 65536 : s;
        }
        p += n * 2;
        return a;
      },
      d8 = n => {
        const a = new Int8Array(n);
        let s = 0;
        for (let i = 0; i < n; i++) {
          s = (s + B[p + i]) & 255;
          a[i] = s;
        }
        p += n;
        return a;
      };
    const v3 = (r, f, C, k) => {
        const o = new r(nv * 3);
        for (let i = 0; i < nv; i++) for (let c = 0; c < 3; c++) o[i * 3 + c] = C[c][i] * k * (c ? 1 : sx);
        return new THREE.BufferAttribute(o, 3, f);
      },
      P = [d16(nv, 1), d16(nv, 1), d16(nv, 1)],
      N = [d8(nv), d8(nv), d8(nv)],
      U = [d16(nv), d16(nv)],
      g = new THREE.BufferGeometry(),
      uv = new Uint16Array(nv * 2);
    for (let i = 0; i < nv; i++) {
      uv[i * 2] = U[0][i];
      uv[i * 2 + 1] = U[1][i];
    }
    g.setAttribute('position', v3(Float32Array, false, P, 1 / 32000));
    g.setAttribute('normal', v3(Float32Array, false, N, 1 / 127));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    g.morphAttributes.position = [];
    g.morphAttributes.normal = [];
    for (let f = 0; f < ab; f++) {
      const Q = [d16(nv, 1), d16(nv, 1), d16(nv, 1)],
        M = [d8(nv), d8(nv), d8(nv)];
      g.morphAttributes.position.push(v3(Float32Array, false, Q, 1 / 32000));
      g.morphAttributes.normal.push(v3(Float32Array, false, M, 1 / 127));
    }
    if (!ab) g.morphAttributes = {};
    const I = d16(ni),
      ix = new Uint16Array(ni);
    for (let i = 0; i < ni; i += 3) {
      ix[i] = I[i];
      ix[i + 1] = I[i + (e ? 2 : 1)];
      ix[i + 2] = I[i + (e ? 1 : 2)];
    }
    g.setIndex(new THREE.BufferAttribute(ix, 1));
    g.computeBoundingSphere();
    MAOS[k] = g;
  }
  const t = new THREE.Texture(im[3]);
  t.flipY = false;
  t.needsUpdate = true;
  const w = im[0].width,
    h = im[0].height;
  matMao = matAssado(compoeTex(im.slice(0, 3), w, h), t, {time: TC[0].pano, brilho: TC[0].bri, luz: 0, tom: 0});
}
