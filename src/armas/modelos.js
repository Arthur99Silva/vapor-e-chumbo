// Armas remodeladas no Blender, baixadas quando entram em uso.
import * as THREE from 'three';
import {P} from '../regras/estado.ts';
import {opt} from '../regras/escolhas.ts';
import {bytesDaImagem, carregaImg, compoeTex, matAssado} from '../render/assado.js';
import {ARMA_H} from './dados-malhas.js';
import {vm} from '../jogador/vm.js';
import {DEV} from '../dev/estado.js';

/* Armas remodeladas: cada uma tem malha e texturas próprias, baixadas quando a arma entra em uso. Até chegarem, vale o modelo simples. */
export const MODELO = {};

let usoArma = 0;

export function leArma(B, H) {
  const g = {};
  for (const k in H) {
    let [p, nv, ni] = H[k];
    const d16 = (n, z) => {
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
      },
      P = [d16(nv, 1), d16(nv, 1), d16(nv, 1)],
      N = [d8(nv), d8(nv), d8(nv)],
      U = [d16(nv), d16(nv)],
      I = d16(ni),
      pos = new Float32Array(nv * 3),
      nor = new Int8Array(nv * 4),
      uv = new Uint16Array(nv * 2);
    for (let i = 0; i < nv; i++) {
      for (let c = 0; c < 3; c++) {
        pos[i * 3 + c] = P[c][i] / 30000;
        nor[i * 4 + c] = N[c][i];
      }
      uv[i * 2] = U[0][i];
      uv[i * 2 + 1] = U[1][i];
    }
    const q = (g[k] = new THREE.BufferGeometry());
    q.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    q.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
    q.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    q.setIndex(new THREE.BufferAttribute(Uint16Array.from(I), 1));
    q.computeBoundingSphere();
  }
  return g;
}

export function modeloArma(id) {
  if (!ARMA_H[id]) return null;
  const o = MODELO[id] || (MODELO[id] = {t: 0});
  o.t = ++usoArma;
  if (o.p || o.mat) return o.p;
  return (o.p = (async () => {
    const [ml, ...im] = await Promise.all(
      ['', '-cor', '-rel', '-orm', '-masc'].map((x, i) => carregaImg(`arma-${id}${x}.${i ? 'webp' : 'png'}`)),
    );
    o.g = leArma(bytesDaImagem(ml), ARMA_H[id]);
    const m = new THREE.Texture(im[3]);
    m.flipY = false;
    m.needsUpdate = true;
    const k = opt.q === '0' ? 2 : 1,
      w = im[0].width / k,
      h = im[0].height / k;
    o.tex = compoeTex(im.slice(0, 3), w, h);
    o.masc = m;
    o.mat = matAssado(o.tex, m, {luz: 0, tom: 0, propria: 1, forca: 4});
    for (const q in vm.views) vesteArma(vm.views[q]);
    const L = Object.keys(MODELO)
      .filter(q => MODELO[q].mat && q !== 'miras' && q !== id)
      .sort((a, b) => MODELO[a].t - MODELO[b].t);
    while (L.length > 3) {
      const q = L.shift(),
        x = MODELO[q];
      if ((vm.cur && vm.cur.id === q) || (P && P.arm && P.arm.some(a => a.id === q))) continue;
      delete MODELO[q];
      for (const v in vm.views) if (vm.views[v].id === q) vesteArma(vm.views[v]);
      for (const t of x.tex) t.alvo.dispose();
      x.masc.dispose();
      x.mat.dispose();
      for (const k in x.g) x.g[k].dispose();
    }
  })().catch(e => {
    console.warn('Modelo da arma não carregou', id, e);
    o.p = Promise.resolve();
  }));
}

// Troca as malhas da vista pelas remodeladas, ou volta às simples.
export function vesteArma(v) {
  if (!v.partes) return;
  const vr = DEV.modelos !== 'antigos',
    A = vr && MODELO[v.id],
    O = vr && MODELO.miras;
  for (const k in v.partes) {
    const m = v.partes[k],
      s =
        k === 'mira'
          ? O && O.mat && O.g[v.mira]
            ? [O.g[v.mira], O.mat]
            : null
          : A && A.mat && A.g[k]
            ? [A.g[k], A.mat]
            : null;
    if (!m.simples) m.simples = [m.geometry, m.material];
    [m.geometry, m.material] = s || m.simples;
  }
}
