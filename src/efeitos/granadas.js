// Desenho das granadas no ar, da mina, do sinalizador, das nuvens e dos morteiros que caem.
import * as THREE from 'three';
import {rnd} from '../nucleo/acaso.ts';
import {TAU, V3} from '../nucleo/util.ts';
import {A, G} from '../regras/estado.ts';
import {matGun} from '../render/materiais.js';
import {Painter} from '../render/pintor.ts';
import {flashL, scene} from '../render/cena.js';
import {grenadeGeo} from '../armas/granadas.js';
import {chamasNoChao, chamasNoCorpo} from './fogo.js';
import {PA, PN} from './particulas.js';
import {flash} from './tiros.js';

const FRENTE = V3(0, 0, -1),
  noAr = new Map();
let sinalG = null;

export const malhasNoAr = () => noAr.values();

function malhaDe(g) {
  if (g.tipo === 'sinal' && !sinalG) {
    const p = new Painter();
    p.cyl(0.014, 0.014, 0.05, 'red', 0, 0, 0, 'z', 10).sph(0.02, [0xffd27a, 0, 0.5, 9], 0, 0, -0.03, 1, 1, 1, 10);
    sinalG = p.build();
  }
  const m = new THREE.Mesh(g.tipo === 'sinal' ? sinalG : grenadeGeo(g.tipo), matGun);
  if (g.tipo !== 'sinal') {
    m.castShadow = true;
    m.scale.setScalar(g.tipo === 'mina' ? 1 : 1.25);
    m.userData.w = V3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)); // tomba no ar
  }
  m.userData.de = g.p.clone();
  return m;
}

function rastroDoSinal(g, m) {
  const d = m.userData.de,
    n = g.v.clone().normalize();
  m.quaternion.setFromUnitVectors(FRENTE, n);
  for (let i = 0; i < 3; i++)
    PA.emit(
      g.p.x + ((d.x - g.p.x) * i) / 3,
      g.p.y + ((d.y - g.p.y) * i) / 3,
      g.p.z + ((d.z - g.p.z) * i) / 3,
      rnd(-0.4, 0.4),
      rnd(-0.2, 0.6),
      rnd(-0.4, 0.4),
      0.3,
      0.34,
      0.05,
      0xff8a30,
      2.4,
    );
  if (Math.random() < 0.6) PN.emit(g.p.x, g.p.y, g.p.z, 0, 0.5, 0, 0.9, 0.1, 0.7, 0xb08a70, 0.4, -0.3, 1);
  d.copy(g.p);
}

function voando(g, m, dt) {
  const {w} = m.userData;
  if (g.tipo === 'sinal') return rastroDoSinal(g, m);
  if (g.fix) {
    if (g.tipo === 'mina' && w.x) {
      m.rotation.set(0, rnd(6), 0); // assenta deitada, virada para um lado qualquer
      w.set(0, 0, 0);
    }
    return;
  }
  m.rotation.x += w.x * dt;
  m.rotation.y += w.y * dt;
  if (g.tipo !== 'mina' && Math.random() < dt * 40)
    PN.emit(g.p.x, g.p.y, g.p.z, 0, 0.3, 0, 0.7, 0.08, 0.4, 0xd8d0c2, 0.4, 0, 1);
}

function vapor({p, r}, dt) {
  if (Math.random() >= dt * 26) return;
  const a = rnd(TAU),
    d = rnd(r);
  PN.emit(
    p.x + Math.cos(a) * d,
    p.y + 0.2,
    p.z + Math.sin(a) * d,
    rnd(-0.3, 0.3),
    rnd(0.5, 1.6),
    rnd(-0.3, 0.3),
    rnd(1, 2),
    1,
    2.8,
    0xf3ece0,
    0.62,
    -0.2,
    0.8,
  );
}

function fumacaDoAlvo(s, dt) {
  if (Math.random() < dt * 34)
    PN.emit(
      s.x + rnd(-0.1, 0.1),
      s.y + 0.1,
      s.z + rnd(-0.1, 0.1),
      rnd(-0.2, 0.5),
      rnd(1.6, 3),
      rnd(-0.2, 0.2),
      rnd(1.4, 2.4),
      0.25,
      1.9,
      0xc8321a,
      0.6,
      -0.4,
      0.6,
    );
  if (Math.random() < dt * 20) PA.emit(s.x, s.y + 0.12, s.z, 0, 0.5, 0, 0.2, 0.5, 0.2, 0xff4a1e, 3);
}

function morteiroCaindo(s) {
  const y = s.y + s.t * 62;
  PA.emit(s.x, y, s.z, 0, 0, 0, 0.3, 0.5, 0.1, 0xff8a30, 2.5);
  PN.emit(s.x, y + 1, s.z, 0, 1, 0, 1, 0.3, 1.2, 0x5a4c40, 0.5, 0, 1);
}

export function stepGranadas(dt) {
  for (const g of G.proj) {
    let m = noAr.get(g);
    if (!m) {
      noAr.set(g, (m = malhaDe(g)));
      scene.add(m);
    }
    voando(g, m, dt);
    m.position.copy(g.p);
  }
  for (const [g, m] of noAr)
    if (!G.proj.includes(g)) {
      scene.remove(m);
      noAr.delete(g);
    }
  for (const n of G.nuvem)
    if (n.fogo) {
      chamasNoChao(n, dt);
      if (flashL.intensity < 6) flash(n.p.clone().setY(n.p.y + 0.8), 6 + rnd(3), 0xff8a3a);
    } else vapor(n, dt);
  for (const s of G.sinais) fumacaDoAlvo(s, dt);
  for (const s of G.shells) if (s.t < 0.75) morteiroCaindo(s);
  for (const a of A) if (a.fogo && !a.isP) chamasNoCorpo(a, dt);
}
