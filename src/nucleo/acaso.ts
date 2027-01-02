// Sorteio do que é só imagem e som. As regras da partida sorteiam com semente, em regras/dado.ts.

export const rnd = (a = 1, b?: number) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = <T>(L: readonly T[]): T => L[(Math.random() * L.length) | 0];
