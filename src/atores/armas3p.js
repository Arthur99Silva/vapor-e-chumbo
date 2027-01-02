// Armas na mão dos soldados.
import * as THREE from 'three';
import {miraDe} from '../regras/armas.ts';
import {opt} from '../regras/escolhas.ts';
import {AL_MIRA, comAlias} from '../render/paleta.ts';
import {leve, Painter} from '../render/pintor.ts';
import {bytesDaImagem, carregaImg, compoeTex, matAssado} from '../render/assado.js';
import {ARSENAL, PECAS} from '../armas/ficha.ts';
import {montaGun, pecas} from '../armas/monta-arma.js';
import {OPTICA} from '../armas/miras.js';
import {leArma} from '../armas/modelos.js';
import {ARMA_H, ATLAS} from '../armas/dados-malhas.js';
import {cache} from './cache.js';

/* Armas na mão dos soldados: as mesmas malhas, montadas em repouso, com um atlas só: células de 512 px na ordem abaixo, numa grade quadrada que cresce com a lista. A ordem fica em src/dados/armas.json, lida também por blender/empacota.py. */
export const TP = {
  g: {},
  mat: null,
  ord: ATLAS,
};

export async function carregaArmas3p() {
  try {
    const [tx, ml] = await Promise.all([
      Promise.all(['cor', 'rel', 'orm', 'masc'].map(x => carregaImg(`armas-${x}.webp`))),
      Promise.all(TP.ord.map(id => carregaImg(`arma-${id}.png`))),
    ]);
    TP.ord.forEach((id, i) => {
      TP.g[id] = leArma(bytesDaImagem(ml[i]), ARMA_H[id]);
    });
    const m = new THREE.Texture(tx[3]);
    m.flipY = false;
    m.needsUpdate = true;
    const px = opt.q === '0' ? 1024 : 2048;
    TP.mat = matAssado(compoeTex(tx.slice(0, 3), px, px), m, {tom: 0, propria: 1, forca: 3, rim: 0.3});
  } catch (e) {
    console.warn('Armas dos soldados não carregaram', e);
  }
}

function arma3p(id, parte) {
  // parte: nada = inteira, 'sem' = sem o pente, 'pente' = só ele (durante a recarga). As três dividem os mesmos dados: o pente fica no fim do índice.
  if (parte) {
    const t = armaPerto(id),
      q = new THREE.BufferGeometry();
    for (const k in t.attributes) q.setAttribute(k, t.attributes[k]);
    q.setIndex(t.index);
    q.boundingSphere = t.boundingSphere;
    if (parte === 'sem') q.setDrawRange(0, t.corpo);
    else q.setDrawRange(t.corpo, t.index.count - t.corpo);
    return q;
  }
  const V = ARSENAL[id].pivos,
    mi = miraDe(id),
    G = TP.g[id],
    L = [];
  for (const n in PECAS) {
    const [g, k] = PECAS[n];
    if (G[g] && !['mira', 'pente', 'bala'].includes(n)) L.push([G[g], V[k].em, id]);
  }
  L.push(mi === 'ferro' ? [G.iron, [0, 0, 0], id] : [TP.g.miras[mi], V.rail.em, 'miras']);
  if (G.mag) L.push([G.mag, [0, 0, 0], id]);
  const Q = L.filter(q => q[0]),
    nv = Q.reduce((s, q) => s + q[0].attributes.position.count, 0),
    ni = Q.reduce((s, q) => s + q[0].index.count, 0),
    pos = new Float32Array(nv * 3),
    nor = new Int8Array(nv * 4),
    uv = new Uint16Array(nv * 2),
    ix = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
  let v = 0,
    k = 0;
  for (const [g, o, cel] of Q) {
    const p = g.attributes.position.array,
      u = g.attributes.uv.array,
      I = g.index.array,
      n = p.length / 3,
      N = Math.ceil(Math.sqrt(TP.ord.length)),
      c = TP.ord.indexOf(cel),
      cx = Math.round(((c % N) * 65536) / N),
      cy = Math.round((((c / N) | 0) * 65536) / N);
    nor.set(g.attributes.normal.array, v * 4);
    for (let i = 0; i < n; i++) {
      for (let e = 0; e < 3; e++) pos[(v + i) * 3 + e] = p[i * 3 + e] + o[e];
      uv[(v + i) * 2] = cx + ((u[i * 2] / N) | 0);
      uv[(v + i) * 2 + 1] = cy + ((u[i * 2 + 1] / N) | 0);
    }
    for (let i = 0; i < I.length; i++) ix[k + i] = I[i] + v;
    v += n;
    k += I.length;
  }
  const q = new THREE.BufferGeometry();
  q.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  q.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  q.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
  q.setIndex(new THREE.BufferAttribute(ix, 1));
  q.computeBoundingSphere();
  q.corpo = ni - (G.mag ? G.mag.index.count : 0);
  if (V.mag.avulso) q.setDrawRange(0, q.corpo);
  return q; // cartucho avulso só aparece na mão
}

export const baixa = id => cache('gl' + id, () => leve(0.5, () => montaGun(id)));
const baixaO = m => cache('ol' + m, () => leve(0.5, () => comAlias(AL_MIRA, true, () => OPTICA[m]().p.build())));

// Arma na mão do soldado, com a mira padrão; origem no punho.
export const armaPerto = (id, parte) =>
  TP.mat && TP.g[id] ? cache('t3' + id + (parte || ''), () => arma3p(id, parte)) : null;

export const armaTP = id =>
  cache('tp' + id, () =>
    leve(0.55, () => {
      const p = new Painter(),
        m = miraDe(id);
      for (const [g, o] of pecas(baixa(id), m, m === 'ferro' ? null : baixaO(m))) p.junta(g, [o[0], o[1], o[2]]);
      return p.build();
    }),
  );
