// Soldados ciborgues: carga dos módulos e montagem de cada classe.
import * as THREE from 'three';
import {V3} from '../nucleo/util.ts';
import {opt} from '../regras/escolhas.ts';
import {renderer} from '../render/cena.js';
import {bytesDaImagem, carregaImg, compoeTex, leMalha, matAssado} from '../render/assado.js';
import {TC} from './times.js';
import {ESP_OSSO} from './esqueleto.js';
import {leClipes} from './clipes.js';
import {SOLD_H} from './dados-malhas.js';

export const CICLASSE = {
  // braço direito, braço esquerdo, perna direita, perna esquerda: H humano, M mecânico; tom multiplica a pele dos braços
  pith: {b: 'HM', p: 'HM', tom: [0.94, 0.9, 0.88], k: 1},
  aviator: {b: 'HH', p: 'MM', tom: [0.62, 0.56, 0.5], k: 0.93},
  welder: {b: 'MH', p: 'HH', tom: [0.98, 0.98, 0.98], k: 1.09},
  top: {b: 'HM', p: 'MH', tom: [1.08, 1.12, 1.2], k: 0.97},
  bowler: {b: 'MM', p: 'HH', tom: [1, 1, 1], k: 1.07},
  galva: {b: 'MH', p: 'HH', tom: [1.08, 1.12, 1.2], k: 0.95},
};

function juntaCorpo(L) {
  // [malha, espelhada, tom]
  let nv = 0,
    ni = 0;
  for (const [m] of L) {
    nv += m.nv;
    ni += m.ni;
  }
  const pos = new Float32Array(nv * 3),
    nor = new Int8Array(nv * 4),
    uv = new Uint16Array(nv * 2),
    si = new Uint8Array(nv * 4),
    sw = new Uint8Array(nv * 4),
    tom = new Uint8Array(nv * 4),
    ix = new Uint32Array(ni);
  let o = 0,
    q = 0;
  for (const [m, e, t] of L) {
    const s = e ? -1 : 1;
    for (let i = 0; i < m.nv; i++) {
      const a = o + i;
      pos[a * 3] = (m.P[0][i] / 16000) * s;
      pos[a * 3 + 1] = m.P[1][i] / 16000;
      pos[a * 3 + 2] = m.P[2][i] / 16000;
      nor[a * 4] = m.N[0][i] * s;
      nor[a * 4 + 1] = m.N[1][i];
      nor[a * 4 + 2] = m.N[2][i];
      uv[a * 2] = m.U[0][i];
      uv[a * 2 + 1] = m.U[1][i];
      for (let k = 0; k < 4; k++) {
        const b = m.O[k][i];
        si[a * 4 + k] = e ? ESP_OSSO[b] : b;
        sw[a * 4 + k] = m.W[k][i];
      }
      for (let k = 0; k < 3; k++) tom[a * 4 + k] = t[k] * 200;
    }
    for (let i = 0; i < m.ni; i += 3) {
      ix[q++] = o + m.I[i];
      ix[q++] = o + m.I[i + (e ? 2 : 1)];
      ix[q++] = o + m.I[i + (e ? 1 : 2)];
    }
    o += m.nv;
  }
  const g = new THREE.BufferGeometry(),
    A = (n, a, k, z) => g.setAttribute(n, new THREE.BufferAttribute(a, k, z));
  A('position', pos, 3);
  A('normal', nor, 4, true);
  A('uv', uv, 2, true);
  A('skinIndex', si, 4);
  A('skinWeight', sw, 4, true);
  A('tom', tom, 4, true);
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  g.boundingSphere = new THREE.Sphere(V3(0, 1, 0), 1.35);
  g.boundingBox = new THREE.Box3(V3(-1.2, -0.3, -1.2), V3(1.2, 2.4, 1.2));
  return g;
}

export const SOLD = {m: [{}, {}], g: {}, mat: null};

export async function carregaSoldados() {
  const [malhas, clipes, ...im] = await Promise.all(
      [
        'soldados.png',
        'animacoes.png',
        'soldado-cor.webp',
        'soldado-rel.webp',
        'soldado-orm.webp',
        'soldado-masc.webp',
      ].map(f => carregaImg(f)),
    ),
    B = bytesDaImagem(malhas);
  leClipes(bytesDaImagem(clipes));
  for (const k in SOLD_H) {
    const n = k.endsWith('~') ? 1 : 0;
    SOLD.m[n][n ? k.slice(0, -1) : k] = leMalha(B, SOLD_H[k]);
  }
  const mt = new THREE.Texture(im[3]);
  mt.flipY = false;
  mt.anisotropy = 4;
  mt.needsUpdate = true;
  const px = Math.min(4096, renderer.capabilities.maxTextureSize) / (opt.q === '0' ? 2 : 1);
  SOLD.tex = compoeTex(im.slice(0, 3), px, px / 2);
  SOLD.masc = mt;
  SOLD.mat = TC.map(c => matAssado(SOLD.tex, mt, {time: c.pano, brilho: c.bri, rim: 0.3}));
}

export const corpoGeo = (hat, n) =>
  SOLD.g[hat + n] ||
  (SOLD.g[hat + n] = (() => {
    const c = CICLASSE[hat],
      M = SOLD.m[n],
      B = [1, 1, 1],
      t = c.tom,
      L = [
        [M.tronco, 0, B],
        [M.calca, 0, B],
        [M['cab_' + hat], 0, B],
        [M['kit_' + hat], 0, B],
      ];
    if (hat !== 'top') L.push([M.caldeira, 0, B]);
    for (const e of [0, 1]) {
      if (c.b[e] === 'H') L.push([M.bracoH, e, t], [M.maoH, e, t]);
      else L.push([M.bracoM, e, B]);
      L.push([c.p[e] === 'H' ? M.bota : M.pernaM, e, B]);
    }
    return juntaCorpo(L);
  })());
