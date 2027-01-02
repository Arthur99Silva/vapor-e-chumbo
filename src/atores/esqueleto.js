// Ossos: ordem, hierarquia e pose de repouso.
import * as THREE from 'three';
import {V3} from '../nucleo/util.js';
import {JUN} from './dados-malhas.js';

export const ESP_OSSO = [0, 1, 2, 6, 7, 8, 3, 4, 5, 11, 12, 9, 10, 14, 13, 15, 16]; // o osso do outro lado, para a peça espelhada

/* Os clipes vêm do Blender (blender/anima.py -> animacoes.png). Aqui eles se misturam pela velocidade real do corpo e recebem por cima o que só o
   jogo sabe: para onde mira, o coice, o tiro que levou, a inclinação da curva, o degrau debaixo de cada pé. Nada disto muda acerto, dano ou movimento. */
export const PAI_OSSO = [-1, 15, 16, 1, 3, 4, 1, 6, 7, 0, 9, 0, 11, 10, 12, 0, 1],
  ORDEM_OSSO = [0, 15, 1, 16, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 11, 12, 14];

export const REP = [
  [0, 0.95, 0],
  [0, 1.17, 0.015],
  [0, 1.535, -0.03],
  JUN.oR,
  JUN.cR,
  JUN.pR,
  JUN.oL,
  JUN.cL,
  JUN.pL,
  JUN.q,
  JUN.k,
  [-JUN.q[0], JUN.q[1], JUN.q[2]],
  [-JUN.k[0], JUN.k[1], JUN.k[2]],
  [0.1541, 0.073, -0.0185],
  [-0.1541, 0.073, -0.0185],
  [0, 1.03, 0.01],
  [0, 1.475, -0.015],
].map(v => V3(...v));

export const REL = REP.map((p, i) => (PAI_OSSO[i] < 0 ? p.clone() : p.clone().sub(REP[PAI_OSSO[i]]))),
  INV_OSSO = REP.map(p => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)),
  BOLA = V3(0, -0.066, -0.135),
  SOLA = [V3(-0.03, -0.08, 0.085), V3(0.03, -0.08, 0.085), V3(-0.035, -0.07, -0.21), V3(0.035, -0.07, -0.21)],
  MEIO_OMBRO = V3(0, 1.38, 0).sub(REP[1]);

export const NC = 94,
  CPE = 71,
  CAP = 77,
  CARMA = 79,
  CQA = 82,
  CME = 86,
  CL = {}; // canais: 17 quatérnios, quadril, tornozelos, apoio, arma (posição e giro), mão esquerda
