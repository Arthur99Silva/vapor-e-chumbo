// Vista de cima usada no radar e no mapa da barragem.
import {TAU} from '../nucleo/util.ts';
import {HX, HZ} from '../regras/medidas.ts';
import {COL} from '../regras/colisao.ts';
import {cv} from '../render/textura.js';

// Vista de cima usada no radar e no mapa da barragem.
export let mapImg;

export function buildMapImg() {
  const K = 14,
    c = cv(HX * 2 * K, HZ * 2 * K);
  c.fillStyle = '#202427';
  c.fillRect(0, 0, c.c.width, c.c.height);
  const L = [...COL].filter(k => k.y1 < 25).sort((a, b) => a.y1 - b.y1);
  for (const k of L) {
    c.fillStyle = k.ns
      ? '#7f878b'
      : k.y0 > 2.4
        ? 'rgba(150,160,165,.26)'
        : k.y1 > 1.9
          ? '#b9bec0'
          : k.y1 > 0.9
            ? '#737c80'
            : '#41494d';
    if (k.k === 'c') {
      c.beginPath();
      c.arc((k.x + HX) * K, (k.z + HZ) * K, k.r * K, 0, TAU);
      c.fill();
    } else c.fillRect((k.x0 + HX) * K, (k.z0 + HZ) * K, (k.x1 - k.x0) * K, (k.z1 - k.z0) * K);
  }
  mapImg = document.createElement('canvas');
  mapImg.width = c.c.width;
  mapImg.height = c.c.height;
  mapImg.getContext('2d').drawImage(c.c, 0, 0);
}
