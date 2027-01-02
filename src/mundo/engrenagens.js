// Trens de engrenagens que giram na razão certa.
import * as THREE from 'three';
import {PI, TAU, V3} from '../nucleo/util.js';
import {_m4, _q, _up, _v1} from '../nucleo/rascunho.js';
import {matProp} from '../render/materiais.js';
import {linCol, Painter} from '../render/pintor.js';
import {scene} from '../render/cena.js';
import {prop} from './pecas.js';

/* det: miudezas que não projetam sombra e somem de longe. prop: o que tem volume e faz sombra. */
export const det = new Painter(),
  ENG = {},
  VALV = [],
  pedacos = [];

const EC = {latao: 0xb28440, aco: 0x7a8286, cobre: 0x7a543f, ferro: 0x43494c};

// Engrenagem em unidade de módulo (raio primitivo = dentes ÷ 2), para trens que encaixam de verdade.
function engGeo(t) {
  const ro = t / 2 + 0.92,
    ri = t / 2 - 1.12,
    st = TAU / t,
    s = new THREE.Shape();
  for (let i = 0; i < t; i++)
    for (const [f, q] of [
      [-0.29, ri],
      [-0.235, t / 2],
      [-0.13, ro],
      [0.13, ro],
      [0.235, t / 2],
      [0.29, ri],
    ]) {
      const a = (i + f) * st,
        x = Math.cos(a) * q,
        y = Math.sin(a) * q;
      i || f > -0.29 ? s.lineTo(x, y) : s.moveTo(x, y);
    }
  s.closePath();
  const n = t > 34 ? 6 : t > 16 ? 5 : t > 13 ? 4 : 0,
    hub = t > 16 ? t * 0.13 : t * 0.2,
    c = new THREE.Path();
  c.absarc(0, 0, hub * 0.42, 0, TAU, true);
  s.holes.push(c);
  for (let i = 0; i < n; i++) {
    const a0 = ((i + 0.13) / n) * TAU,
      a1 = ((i + 0.87) / n) * TAU,
      p = new THREE.Path(),
      R = ri * 0.84,
      r = hub * 1.35,
      k = (0.1 * R) / r;
    p.absarc(0, 0, R, a0, a1, false);
    p.absarc(0, 0, r, a1 - k, a0 + k, true);
    p.closePath();
    s.holes.push(p);
  }
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.5,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.12,
    bevelSegments: 1,
    curveSegments: 10,
  });
  g.translate(0, 0, -0.75);
  const p = new Painter(),
    M = [0xf4f4f4, 1, 0.42],
    E = [0x9a9a9a, 1, 0.5];
  p.add(g, M)
    .cyl(hub, hub, 3, M, 0, 0, 0, 'z', 24)
    .cyl(hub * 0.5, hub * 0.5, 3.7, E, 0, 0, 0, 'z', 14)
    .tor(ri * 0.92, 0.28, E, 0, 0, 0.95, 'z', TAU, 40)
    .tor(hub * 0.8, 0.22, E, 0, 0, 1.55, 'z', TAU, 26);
  for (let i = 0; i < 6; i++)
    p.cyl(
      0.3,
      0.3,
      0.5,
      E,
      Math.cos(i * 1.047 + 0.5) * hub * 0.74,
      Math.sin(i * 1.047 + 0.5) * hub * 0.74,
      1.6,
      'z',
      6,
    );
  if (n)
    for (let i = 0; i < n * 2; i++)
      p.sph(0.26, E, Math.cos((i / n) * PI) * ri * 0.92, Math.sin((i / n) * PI) * ri * 0.92, 1.1, 1, 1, 0.7, 7);
  return p.build();
}

/* Trem de engrenagens numa parede. lista: [dentes, índice da motriz, ângulo até ela, cor]. A fase é calculada para dente cair em vão. */
export function trem(x, y, z, face, m, w, lista) {
  const E = [];
  lista.forEach(([t, pai, an, cor], i) => {
    let px = 0,
      py = 0,
      vel = w,
      fase = 0;
    if (i) {
      const A = E[pai],
        a = (an * PI) / 180,
        d = ((A.t + t) * m) / 2;
      px = A.px + Math.cos(a) * d;
      py = A.py + Math.sin(a) * d;
      vel = (-A.vel * A.t) / t;
      fase = a + PI + ((a - A.fase) * A.t - PI) / t;
    }
    const e = {t, px, py, vel, fase, m, face, o: V3(x, y, z), dz: (i % 2) * 0.15 * m, cor: EC[cor]};
    E.push(e);
    (ENG[t] || (ENG[t] = [])).push(e);
  });
  const at = (e, f = 0) =>
      face === 'z'
        ? [x + e.px, y + e.py, z + f]
        : face === '-z'
          ? [x - e.px, y + e.py, z - f]
          : face === 'x'
            ? [x + f, y + e.py, z - e.px]
            : [x - f, y + e.py, z + e.px],
    ax = face.replace('-', ''); // eixos, mancais e placa de fundo
  for (const e of E) {
    const c = at(e, -m * 2.6),
      r = Math.max(0.05, e.t * m * 0.09);
    prop.cyl(r, r, m * 5, 'gun', ...c, ax, 12);
    det.cyl(r * 2.1, r * 2.4, m * 1.4, 'iron', ...at(e, -m * 3.4), ax, 16);
  }
  return E;
}

const _eq = {z: 0, '-z': PI, x: PI / 2, '-x': -PI / 2};

export function montaEng() {
  for (const t in ENG) {
    const L = ENG[t],
      g = new THREE.InstancedMesh(engGeo(+t), matProp, L.length);
    g.castShadow = g.receiveShadow = true;
    L.forEach((e, i) => {
      e.q = new THREE.Quaternion().setFromAxisAngle(_up, _eq[e.face]);
      const c = V3(e.px, e.py, e.dz).applyQuaternion(e.q).add(e.o);
      e.p = c;
      g.setColorAt(i, linCol(e.cor));
    });
    g.frustumCulled = false;
    L.mesh = g;
    scene.add(g);
  }
  giraEng(0);
}

export const _ez = new THREE.Quaternion(),
  ZE = V3(0, 0, 1);

export function giraEng(t) {
  for (const k in ENG) {
    const L = ENG[k];
    L.forEach((e, i) => {
      _ez.setFromAxisAngle(ZE, e.fase + e.vel * t);
      _q.copy(e.q).multiply(_ez);
      _m4.compose(e.p, _q, _v1.set(e.m, e.m, e.m));
      L.mesh.setMatrixAt(i, _m4);
    });
    L.mesh.instanceMatrix.needsUpdate = true;
  }
}
