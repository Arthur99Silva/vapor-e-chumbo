// Medidas do atlas de luz e os uniformes que os materiais leem.
export const LMR = [],
  LM_W = 1024,
  GRADE = {o: [-39.75, 0.2, -25.75], p: [0.5, 0.55, 0.5], n: [160, 12, 104]},
  E_MAX = 14;

export const luzU = {
  luzOn: {value: 0},
  luzA: {value: null},
  luzB: {value: null},
  luzC: {value: null},
  luzD: {value: null},
  luzP: {value: null},
  luzG: {value: null},
};

export const vec = v => `vec3(${v.map(x => x.toFixed(5)).join(',')})`;
