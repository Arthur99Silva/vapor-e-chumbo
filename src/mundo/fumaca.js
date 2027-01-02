// Colunas de fumaça das chaminés.
import * as THREE from 'three';
import {TAU} from '../nucleo/util.ts';
import {sr} from '../nucleo/sorteio.js';
import {cv} from '../render/textura.js';
import {cenario} from '../render/cena.js';
import {chimneys} from './pontos.js';

export let puffTex = null;
export const smokeS = [];

// Um floco de fumaça, usado também pelas partículas.
function floco() {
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
  return new THREE.CanvasTexture(pc.c);
}

export function montaFumaca() {
  puffTex ||= floco();
  smokeS.length = 0;
  for (const [x, y, z, r] of chimneys)
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({map: puffTex, color: 0x3a3d40, transparent: true, depthWrite: false, opacity: 0.5}),
      );
      s.userData = {x, y, z, r, o: i / 6, a: sr(TAU)};
      smokeS.push(s);
      cenario.add(s);
    }
}
