// Adereços fundidos por região, para a câmera descartar o que não vê.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {_v1} from '../nucleo/rascunho.ts';
import {G, P} from '../regras/estado.ts';
import {matProp} from '../render/materiais.js';
import {malha} from '../render/pintor.ts';
import {HX, HZ} from '../regras/medidas.ts';
import {camera, cenario} from '../render/cena.js';
import {q} from '../render/qualidade.js';
import {det, prop} from './pinceis.js';
import {vm} from '../jogador/vm.js';

/** Malhas de miudezas, que somem de longe. */
const pedacos = [];

/** Junta adereços em blocos por região, para a câmera descartar o que não vê. */
export function montaProps() {
  const X = HX + 10, // daqui para fora é paisagem: quatro blocos, um por canto
    Z = HZ + 11;
  pedacos.length = 0;
  for (const [P, sombra] of [
    [prop, 1],
    [det, 0],
  ]) {
    const C = {};
    for (const g of P.g) {
      g.computeBoundingBox();
      const c = g.boundingBox.getCenter(_v1),
        longe = Math.abs(c.x) > X || Math.abs(c.z) > Z,
        k = longe ? 'f' + (c.x > 0) + (c.z > 0) : Math.floor((c.x + X) / 16.7) + '|' + Math.floor((c.z + Z) / 15);
      (C[k] || (C[k] = [])).push(g);
    }
    for (const k in C) {
      const g = mergeGeometries(C[k], false);
      g.computeBoundingSphere();
      const m = malha(g, matProp, !!sombra);
      m.receiveShadow = true;
      m.userData.cena = 1;
      if (k[0] === 'f') m.castShadow = false;
      cenario.add(m);
      if (!sombra) pedacos.push(m);
    }
    P.g = [];
  }
}

export function vePedacos() {
  const c = camera.position,
    z = P && P.ads > 0.3 && vm.cur && vm.cur.pip,
    L = z ? 200 : G.estado === 'menu' ? 60 : [26, 36, 46][q.n] || 36;
  for (const m of pedacos) {
    const s = m.geometry.boundingSphere;
    m.visible = s.center.distanceTo(c) - s.radius < L;
  }
}
