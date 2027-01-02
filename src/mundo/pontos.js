// De onde saem vapor, brilho, fumaça e fagulhas, e o que se move no cenário. Quem preenche é pose.js, conforme cada peça é desenhada.
export const movers = [],
  spinners = [],
  vents = [],
  glows = [],
  chimneys = [];

/* Vida no ar, só imagem: cinza que cai, faíscas que sobem das fornalhas e vapor fino que escapa das juntas em sopros.
   juntas: [x, y, z, dx, dy, dz, intervalo, fase, força]; grelhas: [x, z] soltam vapor mole o tempo todo; fogos: [x, y, z, raio]. */
export const juntas = [],
  grelhas = [],
  fogos = [];
/** Bruma rasa: faixa {x, z, meio, largo, deitada} ou roda {x, z, r0, r1}. */
export const brumas = [];

/** Esvazia tudo, para outro mapa. */
export function limpaPontos() {
  for (const L of [movers, spinners, vents, glows, chimneys, juntas, grelhas, fogos, brumas]) L.length = 0;
}
