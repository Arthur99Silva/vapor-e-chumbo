// Vetores e matrizes reaproveitados, para não criar objeto a cada quadro.
import * as THREE from 'three';
import {V3} from './util.ts';

export const _m4 = new THREE.Matrix4(),
  _q = new THREE.Quaternion(),
  _e = new THREE.Euler(),
  _up = V3(0, 1, 0);

export const EIXO_X = V3(1, 0, 0),
  _v1 = V3(),
  _v2 = V3(),
  _v3 = V3();
export const _qm = new THREE.Quaternion();
