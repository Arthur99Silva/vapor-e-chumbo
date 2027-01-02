// Corpo de um soldado: ossos, membros e quedas.
import * as THREE from 'three';
import {clamp, V3} from '../nucleo/util.js';
import {qE} from '../armas/trilhas.js';
import {ORDEM_OSSO, PAI_OSSO, REL, REP} from './esqueleto.js';
import {JUN} from './dados-malhas.js';

export const VA = Array.from({length: 14}, () => V3()),
  QA = Array.from({length: 10}, () => new THREE.Quaternion());
const _mB = new THREE.Matrix4();
export const EX = V3(1, 0, 0),
  EY = V3(0, 1, 0);

const baseQ = (q, y, n) => {
  const Y = VA[11].copy(y).normalize(),
    X = VA[12].copy(n).addScaledVector(Y, -n.dot(Y)).normalize();
  return q.setFromRotationMatrix(_mB.makeBasis(X, Y, VA[13].crossVectors(X, Y)));
};

// Esqueleto no espaço do soldado: orientação D e junta P de cada osso. No repouso todos têm orientação nula.
export class Corpo {
  constructor() {
    this.D = REP.map(() => new THREE.Quaternion());
    this.P = REP.map(p => p.clone());
  }
  deLocais(v) {
    const {D, P} = this;
    for (const b of ORDEM_OSSO) {
      const p = PAI_OSSO[b];
      D[b].fromArray(v, b * 4);
      if (p < 0) P[b].set(v[68], v[69], v[70]).add(REP[b]);
      else {
        D[b].premultiply(D[p]);
        P[b].copy(REL[b]).applyQuaternion(D[p]).add(P[p]);
      }
    }
  }
  paraLocais(v) {
    const {D, P} = this;
    for (let b = 0; b < 17; b++) {
      const p = PAI_OSSO[b];
      QA[0].copy(D[b]);
      if (p >= 0) QA[0].premultiply(QA[1].copy(D[p]).invert());
      QA[0].toArray(v, b * 4);
    }
    v[68] = P[0].x - REP[0].x;
    v[69] = P[0].y - REP[0].y;
    v[70] = P[0].z - REP[0].z;
  }
  junta(b) {
    const p = PAI_OSSO[b];
    this.P[b].copy(REL[b]).applyQuaternion(this.D[p]).add(this.P[p]);
  }
}

// Dois segmentos da junta a até W, dobrando para o lado do polo. Grava a orientação dos dois ossos e as juntas; devolve quanto faltou alcançar.
export const MEMBRO = [3, 6, 9, 11].map(a => {
  const r1 = REL[a + 1].clone(),
    r2 = a < 9 ? REL[a + 2].clone() : REL[a === 9 ? 13 : 14].clone(),
    d = r1.clone().add(r2).normalize(),
    p = a < 9 ? r1.clone().addScaledVector(d, -r1.dot(d)).normalize() : V3(0, 0, -1),
    n = V3().crossVectors(d, p);
  return {
    a,
    f: a < 9 ? a + 2 : a === 9 ? 13 : 14,
    l1: r1.length(),
    l2: r2.length(),
    q1: baseQ(new THREE.Quaternion(), r1, n).invert(),
    q2: baseQ(new THREE.Quaternion(), r2, n).invert(),
  };
});

export function alcanca(c, m, W, polo) {
  const S = c.P[m.a],
    d = VA[0].subVectors(W, S),
    L = m.l1 + m.l2,
    r0 = d.length(),
    r = clamp(r0, Math.abs(m.l1 - m.l2) + 0.02, L * 0.9985);
  d.multiplyScalar(1 / (r0 || 1));
  const p = VA[1].copy(polo).addScaledVector(d, -polo.dot(d)).normalize(),
    x = (m.l1 * m.l1 - m.l2 * m.l2 + r * r) / (2 * r),
    h = Math.sqrt(Math.max(0, m.l1 * m.l1 - x * x)),
    n = VA[2].crossVectors(d, p),
    M = c.P[m.a + 1].copy(S).addScaledVector(d, x).addScaledVector(p, h),
    F = c.P[m.f].copy(S).addScaledVector(d, r);
  baseQ(c.D[m.a], VA[3].subVectors(M, S), n).multiply(m.q1);
  baseQ(c.D[m.a + 1], VA[3].subVectors(F, M), n).multiply(m.q2);
  return Math.max(0, r0 - L);
}

export const MAO_BIND = ['mR', 'mL'].map(k =>
    new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().fromArray(JUN[k])).invert(),
  ),
  PUNHO = [V3(0.03, -0.012, 0.055), V3(-0.03, -0.012, 0.055)];

export const QCINTO = qE(-1.15, 0.5, 0.35),
  DIR8 = ['f', 't', 'd', 'e'],
  DIRV = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]; // direita, frente

// Mortes: para onde o corpo cai no espaço dele e o espaço livre que pede.
export const QUEDAS = {
  morre_tras: {x: 0, z: 1, l: 1.7},
  morre_frente: {x: 0, z: -1, l: 1.75},
  morre_esq: {x: -1, z: 0, l: 1.5},
  morre_dir: {x: 1, z: 0, l: 1.5},
  morre_joelhos: {x: 0, z: -1, l: 1.2},
  morre_voo: {x: 0, z: 1, l: 1.1},
};

export const rumoDe = (x, z) => Math.atan2(-x, -z),
  rumoQ = q => Math.atan2(2 * (q.w * q.y - q.x * q.z), 1 - 2 * (q.y * q.y + q.z * q.z));
