// Mapa de ambiente para os reflexos.
import * as THREE from 'three';
import {TAU} from '../nucleo/util.ts';
import {sr} from '../nucleo/sorteio.js';
import {renderer, scene, skyMat, vmScene} from './cena.js';

export function makeEnv() {
  const pm = new THREE.PMREMGenerator(renderer),
    s = new THREE.Scene(),
    m = skyMat.clone();
  m.uniforms.k.value = 0.35;
  m.toneMapped = false;
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), m));
  const b = new THREE.MeshBasicMaterial({color: 0x101213});
  for (let i = 0; i < 14; i++) {
    const q = new THREE.Mesh(new THREE.BoxGeometry(6, sr(6, 17), 6), b),
      a = (i / 14) * TAU;
    q.position.set(Math.cos(a) * 26, 2, Math.sin(a) * 26);
    q.lookAt(0, 2, 0);
    s.add(q);
  }
  const e = pm.fromScene(s, 0.02).texture;
  scene.environment = e;
  scene.environmentIntensity = 1;
  vmScene.environment = e;
  vmScene.environmentIntensity = 1.7;
  pm.dispose();
}
