// Colunas de fumaça das chaminés.
import * as THREE from 'three';
import {TAU} from '../nucleo/util.js';
import {sr} from '../nucleo/sorteio.js';
import {cv} from '../render/textura.js';
import {scene} from '../render/cena.js';
import {chimneys} from './pontos.js';

export let puffTex = null;
export const smokeS = [];

export function montaFumaca() {
  const pc = cv(128);
  for (let i = 0; i < 34; i++) {
    const a = sr(TAU),
      r = Math.sqrt(sr()) * 34,
      x = 64 + Math.cos(a) * r,
      y = 64 + Math.sin(a) * r,
      k = sr(13, 27),
      g = pc.createRadialGradient(x, y, 0, x, y, k);
    g.addColorStop(0, `rgba(255,255,255,${sr(0.05, 0.2)})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    pc.fillStyle = g;
    pc.fillRect(0, 0, 128, 128);
  }
  puffTex = new THREE.CanvasTexture(pc.c);
  for (const [x, y, z, r] of chimneys)
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({map: puffTex, color: 0x3a3d40, transparent: true, depthWrite: false, opacity: 0.5}),
      );
      s.userData = {x, y, z, r, o: i / 6, a: sr(TAU)};
      smokeS.push(s);
      scene.add(s);
    }
}
