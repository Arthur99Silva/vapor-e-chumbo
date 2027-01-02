// Sorteio das regras: com a mesma semente e os mesmos comandos, a partida sai igual.
// Só as regras sorteiam aqui. Fumaça, faísca e som usam nucleo/acaso.ts, para um efeito a mais não mudar a partida.

let n = 1;

export const semeiaDado = (semente: number) => {
  n = semente >>> 0;
};

/** Número de 0 a 1 (mulberry32). */
export function sorteio() {
  n = (n + 0x6d2b79f5) | 0;
  let t = Math.imul(n ^ (n >>> 15), 1 | n);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const dado = (a = 1, b?: number) => (b === undefined ? sorteio() * a : a + sorteio() * (b - a));
export const dadoDe = <T>(L: readonly T[]): T => L[(sorteio() * L.length) | 0];
