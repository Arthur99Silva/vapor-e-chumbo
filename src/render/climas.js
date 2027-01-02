// Os dois climas do jogo e qual está valendo.
/* Dois climas inteiros, trocados ao vivo: o sombrio (crepúsculo de tempestade) e o claro (fim de tarde). Só luz, céu, névoa e reflexo: nada aqui toca em colisão ou visão dos autômatos. */
const CLIMAS = [
  {
    sol: 0xffbe74,
    solI: 5.2,
    nev: 0x9c9384,
    den: 0.0105,
    hemi: [0xb2c4d0, 0x86735c],
    hemiI: 2.25,
    mol: 24,
    fum: 0x3a3d40,
    rel: [1.35, 1.16, 0.84],
    mao: 0xffc27c,
    halo: 1,
    haloC: 1,
  },
  {
    sol: 0xa3ada0,
    solI: 1.15,
    nev: 0x465049,
    den: 0.0128,
    hemi: [0x3a4a4c, 0x241c14],
    hemiI: 1.1,
    mol: 34,
    fum: 0x1b1f20,
    rel: [1.12, 0.78, 0.34],
    mao: 0x35403d,
    halo: 1.55,
    haloC: 1.25,
  },
];

export let CLIMA = CLIMAS[1];
export const trocaClima = v => (CLIMA = CLIMAS[v]);
export const climaE = [null, null];
