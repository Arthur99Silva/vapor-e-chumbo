// Medidas do atlas de luz e os uniformes que os materiais leem.
import {Vector2, Vector3} from 'three';

export const LMR = [],
  LM_W = 1024,
  E_MAX = 14;

/** Grade de sondas no ar: origem, passo e quantas. medeGrade() a ajusta ao tamanho do mapa. */
export const GRADE = {o: [0, 0.2, 0], p: [0.5, 0.55, 0.5], n: [0, 12, 0]};

export const luzU = {
  luzOn: {value: 0},
  luzA: {value: null},
  luzB: {value: null},
  luzC: {value: null},
  luzD: {value: null},
  luzP: {value: null},
  luzG: {value: null},
  /** Da grade: origem recuada meio passo, e tamanho. Do chão: metade do tamanho do mapa. */
  luzO: {value: new Vector3()},
  luzN: {value: new Vector3()},
  luzT: {value: new Vector2()},
};

export function medeGrade(HX, HZ) {
  GRADE.o = [0.25 - HX, 0.2, 0.25 - HZ];
  GRADE.n = [HX * 4, 12, HZ * 4];
  luzU.luzO.value.fromArray(GRADE.o.map((o, i) => o - GRADE.p[i] / 2));
  luzU.luzN.value.fromArray(GRADE.n.map((n, i) => n * GRADE.p[i]));
  luzU.luzT.value.set(HX, HZ);
}

export const vec = v => `vec3(${v.map(x => x.toFixed(5)).join(',')})`;
