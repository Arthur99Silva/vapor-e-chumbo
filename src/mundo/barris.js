// Barris de vapor, que explodem com tiro.
import * as THREE from 'three';
import {TAU} from '../nucleo/util.js';
import {_m4} from '../nucleo/rascunho.js';
import {matProp} from '../render/materiais.js';
import {AL_MAPA, comAlias} from '../render/paleta.js';
import {Painter} from '../render/pintor.js';
import {scene} from '../render/cena.js';
import {addCyl} from './colisao.js';

export const barrels = [];

export function barrel(x, z, y = 0) {
  const c = addCyl(x, z, 0.34, y, y + 1.02);
  c.barrel = barrels.length;
  barrels.push({x, y, z, c, hp: 45, alive: true});
}

let barrelMesh = null;

export function montaBarris() {
  const bp = new Painter();
  comAlias(AL_MAPA, true, () =>
    bp
      .cyl(0.31, 0.31, 0.9, 'red', 0, 0.5, 0, 'y', 20)
      .rb(0.2, 0.13, 0.012, 'cal', 0, 0.52, 0.306)
      .rb(0.2, 0.13, 0.012, 'cal', 0, 0.52, -0.306)
      .box(0.13, 0.018, 0.016, 'soot', 0, 0.545, 0.307)
      .box(0.09, 0.018, 0.016, 'soot', 0, 0.505, 0.307)
      .dome(0.305, 'red', 0, 0.94, 0, 0.3)
      .cyl(0.335, 0.335, 0.06, 'brass', 0, 0.22, 0, 'y', 20)
      .cyl(0.335, 0.335, 0.06, 'brass', 0, 0.78, 0, 'y', 20)
      .cyl(0.33, 0.33, 0.06, 'iron', 0, 0.03, 0, 'y', 20)
      .cyl(0.05, 0.05, 0.1, 'brass', 0, 1.06, 0)
      .cyl(0.08, 0.08, 0.016, 'brass', 0, 1.1, 0, 'y', 14)
      .tor(0.09, 0.018, 'brass', 0, 1.1, 0, 'y', TAU, 14),
  );
  barrelMesh = new THREE.InstancedMesh(bp.build(), matProp, barrels.length);
  barrelMesh.castShadow = barrelMesh.receiveShadow = true;
  barrelMesh.frustumCulled = false;
  scene.add(barrelMesh);
  resetBarrels();
}

export function resetBarrels() {
  barrels.forEach((b, i) => {
    b.hp = 45;
    b.alive = true;
    b.c.off = false;
    _m4.makeTranslation(b.x, b.y, b.z);
    barrelMesh.setMatrixAt(i, _m4);
  });
  barrelMesh.instanceMatrix.needsUpdate = true;
}

export function killBarrel(i) {
  barrels[i].alive = false;
  barrels[i].c.off = true;
  _m4.makeScale(0, 0, 0);
  barrelMesh.setMatrixAt(i, _m4);
  barrelMesh.instanceMatrix.needsUpdate = true;
}
