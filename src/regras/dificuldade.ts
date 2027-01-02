// Níveis de dificuldade dos inimigos e dos aliados.

interface Nivel {
  /** Segundos entre ver e atirar. */
  re: number;
  /** Erro da mira em rad. */
  er: number;
  /** Velocidade de giro em rad/s. */
  tu: number;
  /** Fator no dano que causam ao jogador. */
  dm: number;
  /** Fator na pausa entre rajadas. */
  bu: number;
}

export const DIF: [Nivel, Nivel, Nivel] = [
  {re: 0.62, er: 0.085, tu: 4.2, dm: 0.5, bu: 0.5},
  {re: 0.4, er: 0.055, tu: 6.5, dm: 0.72, bu: 0.34},
  {re: 0.24, er: 0.032, tu: 9.5, dm: 0.95, bu: 0.22},
];

export const ALI: [Nivel, Nivel, Nivel] = [DIF[1], DIF[1], {re: 0.29, er: 0.04, tu: 8, dm: 1, bu: 0.26}];
