// Miniatura da retícula para o menu.
import * as THREE from 'three';
import {TAU} from '../nucleo/util.ts';
import {MIRA} from '../regras/armas.ts';
import {opt} from '../regras/escolhas.ts';
import {cv} from '../render/textura.js';
import {CORES, reticula} from '../armas/reticulas.js';

// Miniatura da retícula para o menu.
const retMini = {};

export function miniRet(m) {
  const cor = '#' + new THREE.Color(CORES[opt.cor] || CORES.brasa).getHexString(),
    K = m + cor;
  if (retMini[K]) return retMini[K];
  const x = cv(120),
    g = x.createRadialGradient(60, 50, 8, 60, 60, 60);
  g.addColorStop(0, '#a3abae');
  g.addColorStop(1, '#4b5357');
  x.fillStyle = g;
  x.beginPath();
  x.arc(60, 60, 56, 0, TAU);
  x.fill();
  if (m === 'ferro') {
    x.strokeStyle = '#1d1410';
    x.lineWidth = 7;
    x.beginPath();
    x.arc(60, 60, 34, 0, TAU);
    x.stroke();
    x.lineWidth = 3;
    x.beginPath();
    x.arc(60, 60, 17, 0, TAU);
    x.stroke();
    x.fillStyle = '#1d1410';
    x.fillRect(57.5, 60, 5, 34);
    x.fillStyle = cor;
    x.beginPath();
    x.arc(60, 60, 4.5, 0, TAU);
    x.fill();
  } else {
    const S = reticula(m).width,
      pip = MIRA[m].pip,
      w = pip ? S : S * 0.74,
      c = cv(120);
    c.drawImage(reticula(m), (S - w) / 2, (S - w) / 2, w, w, 4, 4, 112, 112);
    const im = c.getImageData(0, 0, 120, 120),
      d = im.data,
      Q = parseInt(cor.slice(1), 16);
    for (let i = 0; i < d.length; i += 4) {
      const e = d[i],
        l = d[i + 1],
        a = Math.max(e, l) * (d[i + 3] / 255);
      d[i] = l > e ? Q >> 16 : 24;
      d[i + 1] = l > e ? (Q >> 8) & 255 : 16;
      d[i + 2] = l > e ? Q & 255 : 12;
      d[i + 3] = Math.min(255, a * 1.5);
    }
    c.putImageData(im, 0, 0);
    x.save();
    x.beginPath();
    x.arc(60, 60, 54, 0, TAU);
    x.clip();
    x.drawImage(c.c, 0, 0);
    x.restore();
  }
  x.strokeStyle = '#14171a';
  x.lineWidth = 6;
  x.beginPath();
  x.arc(60, 60, 56, 0, TAU);
  x.stroke();
  return (retMini[K] = x.c.toDataURL());
}
