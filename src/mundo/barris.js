// Desenho dos barris de vapor. Onde estão e quanto aguentam fica em regras/barris.ts.
import * as THREE from 'three';
import {_m4} from '../nucleo/rascunho.ts';
import {TAU} from '../nucleo/util.ts';
import {barrels} from '../regras/barris.ts';
import {quando} from '../regras/eventos.ts';
import {matProp} from '../render/materiais.js';
import {AL_MAPA, comAlias} from '../render/paleta.ts';
import {Painter} from '../render/pintor.ts';
import {cenario} from '../render/cena.js';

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
  cenario.add(barrelMesh);
  poeTodos();
}

function poeTodos() {
  barrels.forEach((b, i) => barrelMesh.setMatrixAt(i, _m4.makeTranslation(b.x, b.y, b.z)));
  barrelMesh.instanceMatrix.needsUpdate = true;
}

quando('barris', poeTodos);

quando('barril', ({i}) => {
  barrelMesh.setMatrixAt(i, _m4.makeScale(0, 0, 0));
  barrelMesh.instanceMatrix.needsUpdate = true;
});
