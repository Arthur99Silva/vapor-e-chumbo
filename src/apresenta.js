// O que se vê e se ouve de um passo da partida, depois que as regras já decidiram tudo.
import {A, G, P} from './regras/estado.ts';
import {scene} from './render/cena.js';
import {acompanha} from './render/entre-passos.js';
import {stepJatos} from './mundo/valvulas.js';
import {bellMesh} from './mundo/pecas/torre.js';
import {malhasNoAr, stepGranadas} from './efeitos/granadas.js';
import {stepTropa} from './atores/tropa.js';
import {stepOnda} from './series/sino.js';
import {desenhos, stepSeries} from './series/vistas.js';
import {stepCamera} from './jogador/camera.js';
import {poseArma} from './jogador/camadas.js';
import {giraCanos} from './jogador/reacoes.js';
import {vm} from './jogador/vm.js';
import {arrG, vmFlash, wrG} from './jogador/vista.js';
import {DEV} from './dev/estado.js';
import './audio/reacoes.js';
import './efeitos/reacoes.js';
import './ui/reacoes.js';

export function passoCena(dt) {
  stepCamera(dt);
  if (P.alive) {
    giraCanos(dt);
    poseArma(dt);
  }
  DEV.poe();
  DEV.passo(dt);
  stepTropa(dt);
  stepSeries(dt);
  stepGranadas(dt);
  stepJatos(dt);
  stepOnda();
}

// O que se move a cada passo, para o desenho preencher o meio do caminho.
function* bonecos(L) {
  for (const {man: m} of L)
    if (m) {
      yield m.root;
      if (m.gun.parent === scene) yield m.gun; // caiu da mão
      if (m.tag) yield m.tag;
    }
}
acompanha(() => [vm.root, wrG, arrG, vmFlash, ...vm.capsulas]);
acompanha(() => bonecos(A));
acompanha(() => bonecos(DEV.L));
acompanha(malhasNoAr);
acompanha(function* () {
  for (const v of desenhos()) yield v.g;
  if (G.sino && bellMesh) yield bellMesh;
});
