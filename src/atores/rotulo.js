// Nome sobre a cabeça dos aliados.
import * as THREE from 'three';
import {cv} from '../render/textura.js';

export function labelSprite(txt, col) {
  const c = cv(256, 64);
  c.font = '700 30px "Libre Franklin",Arial,sans-serif';
  c.textAlign = 'center';
  c.lineWidth = 6;
  c.strokeStyle = 'rgba(0,0,0,.75)';
  c.strokeText(txt, 128, 26);
  c.fillStyle = col;
  c.fillText(txt, 128, 26);
  c.beginPath();
  c.moveTo(118, 42);
  c.lineTo(138, 42);
  c.lineTo(128, 56);
  c.fill();
  const t = new THREE.CanvasTexture(c.c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: t,
      depthTest: false,
      transparent: true,
      fog: false,
      toneMapped: false,
      sizeAttenuation: false,
    }),
  );
  s.scale.set(0.15, 0.0375, 1);
  s.renderOrder = 9;
  return s;
}
