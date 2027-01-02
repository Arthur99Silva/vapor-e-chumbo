// Compila os shaders antes da partida, para não travar no primeiro tiro.
import {matMan} from './render/materiais.js';
import {malha} from './render/pintor.js';
import {scene} from './render/cena.js';
import {desenha} from './render/imagem.js';
import {CLS_PADRAO, GRAN, MIRAS_DE, PRIM, SEC} from './armas/dados.js';
import {luzS, renderLuneta} from './armas/luneta.js';
import {grenadeGeo} from './armas/granadas.js';
import {CICLASSE, corpoGeo} from './atores/soldados.js';
import {armaPerto, armaTP} from './atores/armas3p.js';
import {labelSprite} from './atores/rotulo.js';
import {Man} from './atores/man.js';
import {Actor} from './atores/actor.js';
import {sentGeo} from './series/sentinela.js';
import {zepGeo} from './series/zepelim.js';
import {vm} from './jogador/vm.js';
import {arrG, view, vmFlash, wrG} from './jogador/vista.js';
import {menuUI} from './ui/menu.js';

// Monta modelos e compila shaders antes da partida, para nada engasgar no primeiro tiro.
export function aquece() {
  for (const t of [0, 1]) {
    sentGeo(t);
    zepGeo(t);
  }
  for (const h in CICLASSE) for (const n of [0, 1]) corpoGeo(h, n);
  for (const w of PRIM) {
    armaTP(w);
    armaPerto(w);
  }
  for (const k in GRAN) grenadeGeo(k);
  vm.quieto = 1;
  for (const id of PRIM) for (const m of MIRAS_DE[id]) view(id, m);
  for (const id of [...SEC, 'colosso']) view(id);
  vm.quieto = 0;
  menuUI();
  for (const k in vm.views) vm.views[k].r.visible = true;
  const m = malha(armaTP('rifle'), matMan);
  m.frustumCulled = false;
  m.position.set(0, 1, 0);
  m.scale.setScalar(0.001);
  scene.add(m);
  const bs = [0, 1].map(team => {
    const b = new Actor('x', team === 0 ? 1 : 1);
    b.team = team;
    b.cls = CLS_PADRAO[0];
    b.wid = 'rifle';
    b.man = new Man(b);
    b.man.dress();
    b.man.root.position.set(team, 0, 0);
    b.man.pele.frustumCulled = false;
    return b;
  });
  const s = labelSprite('.', '#fff');
  s.scale.set(0.0001, 0.0001, 1);
  scene.add(s);
  wrG.visible = arrG.visible = vmFlash.visible = true;
  vmFlash.scale.setScalar(0.001);
  luzS.on.value = 1;
  desenha();
  vm.amp = 4;
  renderLuneta(vm.views['agulha|luneta']);
  wrG.visible = arrG.visible = vmFlash.visible = false;
  s.visible = false;
  for (const b of bs) {
    scene.remove(b.man.root);
    if (b.man.tag) scene.remove(b.man.tag);
  }
  menuUI();
}
