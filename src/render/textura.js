// Texturas procedurais: cor e relevo desenhados em canvas, com o mapa normal tirado do relevo.
import * as THREE from 'three';
import {spick, sr} from '../nucleo/sorteio.js';

export function cv(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', {willReadFrequently: true});
  x.c = c;
  return x;
}

export function grain(ctx, amt) {
  const {width: w, height: h} = ctx.c,
    im = ctx.getImageData(0, 0, w, h),
    d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (sr() - 0.5) * amt;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(im, 0, 0);
}

function normalFrom(ctx, k) {
  const S = ctx.c.width,
    H = ctx.c.height,
    s = ctx.getImageData(0, 0, S, H).data,
    o = cv(S, H),
    im = o.createImageData(S, H),
    d = im.data;
  const at = (x, y) => s[(((y + H) % H) * S + ((x + S) % S)) * 4];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < S; x++) {
      const dx = ((at(x - 1, y) - at(x + 1, y)) / 255) * k,
        dy = ((at(x, y - 1) - at(x, y + 1)) / 255) * k,
        l = Math.hypot(dx, dy, 1),
        i = (y * S + x) * 4;
      d[i] = ((dx / l) * 0.5 + 0.5) * 255;
      d[i + 1] = ((-dy / l) * 0.5 + 0.5) * 255;
      d[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      d[i + 3] = 255;
    }
  o.putImageData(im, 0, 0);
  return o.c;
}

export function toTex(c, srgb) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function tex(S, fn, k = 2, g = 16, tipo = 0) {
  const a = cv(S),
    h = cv(S),
    e = cv(S);
  h.fillStyle = '#808080';
  h.fillRect(0, 0, S, S);
  e.fillStyle = '#000';
  e.fillRect(0, 0, S, S);
  fn(a, h, S, e);
  grain(a, g);
  grain(h, 10);
  return {map: toTex(a.c, true), normalMap: toTex(normalFrom(h, k)), e: e.c, tipo};
}

export const blot = (c, S, n, cols, r0, r1, al) => {
  for (let i = 0; i < n; i++) {
    const x = sr(S),
      y = sr(S),
      r = sr(r0, r1),
      col = spick(cols);
    for (const ox of [-S, 0, S])
      for (const oy of [-S, 0, S]) {
        if (x + ox + r < 0 || x + ox - r > S || y + oy + r < 0 || y + oy - r > S) continue;
        const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        g.addColorStop(0, col + al);
        g.addColorStop(1, col + '00');
        c.fillStyle = g;
        c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
  }
};

// Fuligem que escorre: faixas verticais que emendam no topo e na base.
export const escorre = (a, S, n, cor, al) => {
  for (let i = 0; i < n; i++) {
    const x = sr(S),
      w = sr(S * 0.01, S * 0.06),
      k = sr(0.3, 1) * al;
    for (const o of [-S, 0, S]) {
      const g = a.createLinearGradient(x + o - w, 0, x + o + w, 0);
      g.addColorStop(0, `rgba(${cor},0)`);
      g.addColorStop(0.5, `rgba(${cor},${k})`);
      g.addColorStop(1, `rgba(${cor},0)`);
      a.fillStyle = g;
      a.fillRect(x + o - w, 0, w * 2, S);
    }
  }
};
