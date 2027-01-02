// Da ficha à geometria: desenha as peças de uma arma com a Forja.
import {comAlias} from '../render/paleta.ts';
import {DET} from '../render/pintor.ts';
import {ARSENAL, PECAS} from './ficha.ts';
import {Forja} from './forja.ts';

/* Geometria simples da arma: usada nos ícones, de longe e enquanto a versão do Blender não carrega. forjas recebe as peças abertas (grava.py lê dali). */
export function montaGun(id, forjas = {}) {
  const f = ARSENAL[id],
    V = f.pivos,
    O = {},
    d = {id, f, piv: V, geo: {}};
  for (const n in PECAS)
    Object.defineProperty(O, n, {
      get() {
        if (!forjas[n]) {
          forjas[n] = new Forja();
          if (n === 'canos') forjas[n].push(...V.hinge.em.map(x => -x));
        }
        return forjas[n];
      },
    });
  comAlias(f.acabamento, true, () => {
    f.forma(O, V);
    if (f.gatilho) O.gatilho.gatilho(f.gatilho);
    const {
      alma,
      em: [x, y, z],
    } = V.muzzle;
    if (alma) O.corpo.cyl(alma, alma, 0.003, 'soot', x, y, z + 0.0085, 'z', 14);
  });
  if (DET === 1 && f.detalhe) comAlias(f.acabamento, !!f.gravura, () => f.detalhe(O, V));
  for (const n in forjas) d.geo[PECAS[n][0]] = forjas[n].build();
  return d;
}

const gunDef = {};
export const gun = id => gunDef[id] || (gunDef[id] = montaGun(id)); // uma vez por arma

// Lista [geometria, posição] da arma montada, para bonecos e ícones. geo: malhas a usar; og: geometria da mira acoplada, se não for a de ferro.
export function pecas({geo, piv}, mira, og) {
  const L = [];
  for (const n in PECAS) {
    const [g, v] = PECAS[n];
    if (geo[g] && n !== 'bala' && n !== 'mira' && (n !== 'pente' || !piv.mag.avulso)) L.push([geo[g], piv[v].em]);
  }
  L.push(mira === 'ferro' ? [geo.iron, [0, 0, 0]] : [og, piv.rail.em]);
  return L;
}
