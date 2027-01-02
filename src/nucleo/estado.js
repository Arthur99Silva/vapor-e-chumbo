// O estado da partida: relógio e placar (G), atores (A), quem joga (P) e a entrada.
export const G = {
  estado: 'menu',
  t: 0,
  resta: 600,
  pts: [0, 0],
  lim: 50,
  dif: 1,
  uav: [0, 0],
  ent: [],
  proj: [],
  nuvem: [],
  minas: [],
  shells: [],
  sinais: [],
  ts: 1,
  first: false,
};

export const A = [];
export let P = null; // atores; P é quem joga

export const poeJogador = a => {
  P = a;
};

export const keys = {},
  mouse = {l: 0, r: 0, dx: 0, dy: 0};
