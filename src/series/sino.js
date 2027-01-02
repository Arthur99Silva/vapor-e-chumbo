// Desenho da badalada: o sino balança e uma onda sai da torre.
import * as THREE from 'three';
import {clamp, PI} from '../nucleo/util.ts';
import {G} from '../regras/estado.ts';
import {quando} from '../regras/eventos.ts';
import {onda} from '../regras/sino.ts';
import {scene} from '../render/cena.js';
import {bellMesh} from '../mundo/relogio.js';

let anel = null,
  balanca = false;

const para = () => {
  balanca = false;
  if (anel) anel.visible = false;
  bellMesh.rotation.x = 0;
};
quando('comeca', para);

function montaAnel() {
  anel = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.06, 8, 60).rotateX(PI / 2),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(5, 3, 1),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  anel.position.set(0, 1.4, -43);
  scene.add(anel);
}

export function stepOnda() {
  const s = G.sino;
  if (!s) {
    if (balanca) para();
    return;
  }
  balanca = true;
  bellMesh.rotation.x = Math.sin(s.t * 4.5) * 0.5 * Math.min(1, s.t);
  if (s.n < 3) return;
  if (!anel) montaAnel();
  const r = Math.max(0.001, onda(s.t));
  anel.visible = true;
  anel.scale.set(r, r * 0.9, r);
  anel.material.opacity = clamp(1.4 - (s.t - 3.1) * 0.8, 0, 1);
}
