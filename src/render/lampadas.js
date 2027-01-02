// Lista de lâmpadas do cenário, lida pelo cálculo da luz.
import * as THREE from 'three';

/* Um traçador de raios (fora do jogo) calcula a luz do céu, o sol rebatido e cada lâmpada, e grava em três imagens ao lado da página:
   luz-chao.webp e luz-paredes.webp  irradiância em cada ponto do piso e dos blocos (com sombra de contato e luz rebatida);
   luz-ar.png                        grade de sondas no ar (harmônicos esféricos de ordem 1), para adereços, soldados e a arma na mão.
   O sol direto continua dinâmico. Mudou a geometria do mapa ou uma lâmpada? A luz precisa ser calculada de novo (a assinatura em src/dados/luz.json deixa de bater). */
export const LUZES = [],
  luz = (x, y, z, I, c = 0xffc27c) => LUZES.push([x, y, z, I, ...new THREE.Color(c).toArray()]);
