// Sorteio com semente: o mapa e as texturas saem iguais em toda partida.
// Gerador com semente: o mapa e as texturas saem iguais em toda partida.
export let _s = 1337;

export const semeia = n => {
  _s = n;
};

export const sr = (a = 1, b) => {
  _s = (_s * 16807) % 2147483647;
  const r = _s / 2147483647;
  return b === undefined ? r * a : a + r * (b - a);
};

export const spick = a => a[(sr() * a.length) | 0];
