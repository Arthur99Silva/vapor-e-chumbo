// Tintas da arte estilizada e os uniformes que ligam e desligam cada camada.
import * as THREE from 'three';

/* Pintado e de brinquedo, não fotográfico: luz que dobra o corpo, pele que esquenta na passagem para a sombra, contorno quente de um lado e frio do outro,
   sombra azul-ardósia contra luz âmbar. Tudo passa por aOn (0 a 1): em 0 a imagem volta a ser a anterior. F2, aba Imagem, liga e desliga. */
/* Clima sombrio (sOn) e micro-acabamento (dOn) seguem a mesma ideia: 0 devolve a imagem anterior. tt: tempo, para a névoa andar. sOn começa em 0 porque o reflexo do clima claro é fotografado do céu logo na carga; ligaClima sobe depois. */
export const arteU = {
  aOn: {value: 1},
  sOn: {value: 0},
  dOn: {value: 1},
  tt: {value: 0},
  calor: {value: new THREE.Vector4(0, 0, 0, 0)},
}; // calor: boca do cano no espaço da câmera e temperatura

export const ARTE_U = '\n#ifndef ARTE_U\n#define ARTE_U\nuniform float aOn,sOn,dOn,tt;\n#endif\n';

export const ARDOSIA = [0.74, 0.9, 1.4],
  AMBAR = [1.13, 0.99, 0.76],
  SEPIA = [0.43, 0.262, 0.128],
  NEBLINA = [0.098, 0.124, 0.113],
  BRASA = [0.3, 0.115, 0.035]; // tinta da sombra, tinta da luz de lâmpada e cor da névoa baixa
