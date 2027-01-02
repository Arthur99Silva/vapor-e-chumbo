// Tamanho do pátio, direção do sol e cor da névoa.
import * as THREE from 'three';
import {V3} from '../nucleo/util.js';

export const HX = 40,
  HZ = 26,
  SUN = V3(-0.56, 0.52, 0.64).normalize(),
  FOGC = new THREE.Color(0x9c9384);
