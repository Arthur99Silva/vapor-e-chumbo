// Sombra de contato nos pés.
import * as THREE from 'three';
import {clamp, PI} from '../nucleo/util.ts';
import {_m4} from '../nucleo/rascunho.ts';
import {A} from '../regras/estado.ts';
import {ray} from '../regras/colisao.ts';
import {cv, toTex} from '../render/textura.js';
import {scene} from '../render/cena.js';
import {DEV} from '../dev/estado.js';

// Sombra de contato sob os pés de cada soldado (a do sol é projetada; esta existe também dentro dos galpões).
export const pes = (() => {
  const c = cv(64),
    g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(0,0,0,.62)');
  g.addColorStop(0.45, 'rgba(0,0,0,.3)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  const m = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1.5, 1.5).rotateX(-PI / 2),
    new THREE.MeshBasicMaterial({
      map: toTex(c.c),
      transparent: true,
      depthWrite: false,
      fog: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    }),
    16,
  );
  m.frustumCulled = false;
  m.count = 0;
  m.userData.semLuz = 1;
  m.renderOrder = 1;
  scene.add(m);
  return m;
})();

/** k: fração do caminho entre os dois últimos passos, para a sombra andar junto com o boneco. */
export function sombraPes(k = 1) {
  let n = 0;
  for (const a of DEV.L.length ? DEV.L.concat(A) : A)
    if (!a.isP && a.alive && n < 16) {
      const h = ray(a.pos.x, a.pos.y + 0.5, a.pos.z, 0, -1, 0, 3) - 0.5,
        t = clamp(1 - h * 0.8, 0, 1),
        e = a.man && a.man.root.entre,
        volta = e ? 1 - k : 0;
      if (t > 0.05) {
        _m4
          .makeScale(t, 1, t)
          .setPosition(
            a.pos.x - (e ? (e.ate[12] - e.de[12]) * volta : 0),
            a.pos.y - h + 0.025,
            a.pos.z - (e ? (e.ate[14] - e.de[14]) * volta : 0),
          );
        pes.setMatrixAt(n++, _m4);
      }
    }
  pes.count = n;
  pes.instanceMatrix.needsUpdate = true;
}
