// Cena da arma em primeira pessoa: um nó por pivô da ficha.
import * as THREE from 'three';
import {PI, V3} from '../nucleo/util.ts';
import {MIRA} from '../regras/armas.ts';
import {matGun} from '../render/materiais.js';
import {Painter} from '../render/pintor.ts';
import {gun} from './monta-arma.js';
import {PECAS} from './ficha.ts';
import {CARGA1, inspecao, qE, RECARGA, saque} from './trilhas.js';
import {optica} from './miras.js';
import {vidroMat} from './reticulas.js';
import {lenteMat} from './luneta.js';
import {MAOS, matMao} from './maos.js';
import {vesteArma} from './modelos.js';

export const mao = s => MAOS[s > 0 ? 'mD' : 'mE'],
  antebraco = s => MAOS[s > 0 ? 'aD' : 'aE'];

/* Monta a cena da arma: um nó pivot_<nome> por pivô da ficha, com as malhas penduradas nele. Boca e ejeção acompanham os canos quando há dobradiça.
   o.piv: os nós; o.partes: as malhas pelo nome que têm no arquivo do Blender (vesteArma troca as simples pelas assadas). */
export function makeView(id, mira) {
  const d = gun(id),
    {f, piv: V, geo} = d,
    r = new THREE.Group(),
    mk = (g, mat = matGun) => {
      const m = new THREE.Mesh(g, mat);
      m.frustumCulled = false;
      return m;
    },
    o = {r, d, f, id, mira, piv: {root: r}};
  r.name = 'pivot_root';
  for (const k in V)
    if (k !== 'root') {
      const n = (o.piv[k] = new THREE.Group()),
        pai = V.hinge && (k === 'muzzle' || k === 'eject') ? 'hinge' : 'root';
      n.name = 'pivot_' + k;
      n.position.set(...V[k].em);
      if (pai === 'hinge') n.position.sub(V3(...V.hinge.em));
      n.userData.pai = pai;
    }
  for (const k in o.piv) if (k !== 'root') o.piv[o.piv[k].userData.pai].add(o.piv[k]);
  o.eixo = V.iron_sight.em[1];
  o.olho = V.iron_sight.em[2] + V.iron_sight.recuo;
  if (f.maquina) {
    o.lado = [];
    o.rodas = [];
    for (const s of [-1, 1]) {
      const h = new THREE.Group(),
        g = mk(geo.spin);
      h.position.set(s * 0.5, -0.36, -0.35);
      h.rotation.y = s * 0.07;
      h.add(mk(geo.body), g);
      o.rodas.push(g);
      o.lado.push(h);
      r.add(h);
    }
    return o;
  }
  const pt = (o.partes = {});
  for (const n in PECAS) {
    const [g, k] = PECAS[n];
    if (geo[g] && (n !== 'mira' || mira === 'ferro')) o.piv[k].add((pt[g] = mk(geo[g])));
  }
  if (V.gauge) {
    const q = V.gauge.r,
      n = new Painter();
    n.box(q * 0.1, q * 0.75, q * 0.06, 'red', 0, q * 0.3, q * 0.34).cyl(
      q * 0.13,
      q * 0.13,
      q * 0.1,
      'brass',
      0,
      0,
      q * 0.34,
      'z',
      10,
    );
    o.piv.gauge.rotation.set(V.gauge.rx || 0, V.gauge.ry || 0, 0, 'YXZ');
    o.piv.gauge.add((o.ndl = mk(n.build())));
  }
  if (V.coil && V.coil.bobinas)
    o.bob = V.coil.bobinas.map(([z, R]) => {
      const c = new THREE.MeshBasicMaterial({color: CARGA1.clone()}),
        m = mk(new THREE.CylinderGeometry(R * 0.93, R * 0.93, 0.0125, 32, 1, true).rotateX(PI / 2), c);
      m.position.set(0, V.muzzle.em[1], z);
      r.add(m);
      for (const s of [-1, 1]) {
        const l = mk(new THREE.CapsuleGeometry(0.0056, 0.007, 5, 14), c);
        l.position.set(s * 0.0275, 0.0985, z);
        r.add(l);
      }
      return c;
    }); // fenda da bobina e par de lâmpadas, acesos conforme a carga
  if (mira !== 'ferro') {
    const q = optica(mira),
      M = MIRA[mira],
      h = o.piv.rail;
    h.add((pt.mira = mk(q.geo)));
    const g = q.r ? new THREE.CircleGeometry(q.r, 48) : new THREE.PlaneGeometry(q.w * 2, q.hh * 2);
    o.lente = mk(g, M.pip ? lenteMat(mira) : vidroMat(mira));
    o.lente.position.set(0, q.eixo, q.vidro);
    o.lente.renderOrder = 4;
    h.add(o.lente);
    o.pip = M.pip;
    o.raio = q.r;
    o.er = M.er;
    o.eixo = V.rail.em[1] + q.eixo;
    o.olho = V.rail.em[2] + q.vidro + M.er;
    o.piv.iron_sight.position.set(0, o.eixo, V.rail.em[2] + q.vidro); // com luneta, a linha de visada passa a ser a dela
  }
  o.md = mk(mao(1));
  o.me = mk(mao(-1));
  o.ad = mk(antebraco(1));
  o.ae = mk(antebraco(-1));
  for (const m of [o.md, o.me, o.ad, o.ae]) m.material = matMao;
  o.ae.scale.set(0.84, 0.84, 1);
  o.ad.scale.set(0.92, 0.92, 1);
  r.add(o.md, o.me, o.ad, o.ae);
  o.qG = qPunho(V);
  o.tri = RECARGA[f.recarga[0]](V, f.recarga[1] || {});
  o.insp = inspecao(f);
  o.saq = saque(f);
  vesteArma(o);
  return o;
}

// Peças móveis na posição de descanso, para mostrar a arma no menu.
export function repouso(v) {
  const V = v.f.pivos,
    N = v.piv;
  for (const k of ['mag', 'bolt', 'coil', 'trigger', 'hinge', 'breech', 'hammer'])
    if (N[k]) {
      N[k].position.set(...V[k].em);
      N[k].rotation.set(0, 0, 0);
    }
  if (N.mag) N.mag.visible = !V.mag.avulso;
}

export const qPunho = V => qE(V.hand_R.rake + 0.15, 0, 0); // a mão fecha um pouco menos inclinada que o cabo: o indicador fica na altura do gatilho

export const maosVis = (v, on) => {
  if (v.md) v.md.visible = v.me.visible = v.ad.visible = v.ae.visible = on;
};
