// Badalada do sino.
import * as THREE from 'three';
import {clamp, PI, V3} from '../nucleo/util.js';
import {G, P} from '../nucleo/estado.js';
import {scene} from '../render/cena.js';
import {bellMesh} from '../mundo/relogio.js';
import {snd} from '../audio/toca.js';
import {treme} from '../efeitos/tiros.js';
import {enemies} from '../atores/actor.js';
import {hurt} from '../atores/combate.js';
import {sairColosso} from '../jogador/colosso.js';
import {hud} from '../ui/hud.js';

export function badalada(dono) {
  G.sino = {dono, t: 0, n: 0};
  hud.avisa(
    'Final Toll',
    dono.team === P.team ? 'The Great Clock is about to strike' : 'The enemy bell is about to toll',
  );
}

export let ondaM = null;

export function stepSino(dt) {
  const s = G.sino;
  if (!s) return;
  s.t += dt;
  const T = [0.3, 1.7, 3.1];
  if (s.n < 3 && s.t > T[s.n]) {
    s.n++;
    snd('sino', null, 0.9);
    treme(0.35);
    if (s.n === 3) {
      hud.clarao(0.75);
      if (!ondaM) {
        ondaM = new THREE.Mesh(
          new THREE.TorusGeometry(1, 0.06, 8, 60).rotateX(PI / 2),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(5, 3, 1),
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          }),
        );
        scene.add(ondaM);
      }
      ondaM.visible = true;
    }
  }
  bellMesh.rotation.x = Math.sin(s.t * 4.5) * 0.5 * Math.min(1, s.t);
  if (s.n === 3) {
    const r = (s.t - 3.1) * 62;
    ondaM.position.set(0, 1.4, -43);
    ondaM.scale.set(r, r * 0.9, r);
    ondaM.material.opacity = clamp(1.4 - (s.t - 3.1) * 0.8, 0, 1);
    for (const e of enemies(s.dono.team))
      if (Math.hypot(e.pos.x, e.pos.z + 43) < r) {
        e.prot = 0;
        if (e.isP && P.mech) sairColosso(true);
        hurt(e, 9999, s.dono, 'badalada', {dir: V3(0, 0, 1), big: 1, dist: 0});
        if (G.estado !== 'jogo') break;
      }
    if (s.t > 5) {
      G.sino = null;
      ondaM.visible = false;
      bellMesh.rotation.x = 0;
    }
  }
}
