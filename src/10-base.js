import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

/* ═════════ Utilidades ═════════ */
const TAU = Math.PI * 2,
  PI = Math.PI;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const pick = a => a[(Math.random() * a.length) | 0];
const wrapA = a => {
  a = (a + PI) % TAU;
  return a < 0 ? a + PI : a - PI;
};
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Mola amortecida, base de quase todo movimento secundário.
class Mola {
  constructor(k, c) {
    this.x = this.v = 0;
    this.k = k;
    this.c = c;
  }
  vai(t, dt) {
    this.v += ((t - this.x) * this.k - this.v * this.c) * dt;
    return (this.x += this.v * dt);
  }
  zera() {
    this.x = this.v = 0;
  }
}
// Coice com peso: bate() joga a massa de uma vez para longe; ela volta devagar, na cadência w, e passa um pouco do repouso antes de assentar. x segue a massa em um ou dois quadros.
class Tranco {
  constructor(w = 14.5) {
    this.w = w;
    this.zera();
  }
  bate(q) {
    this.a += q;
  }
  vai(dt) {
    const w = this.w;
    this.v += (-this.a * w * w - this.v * 1.24 * w) * dt;
    this.a += this.v * dt;
    return (this.x = damp(this.x, this.a, 70, dt));
  }
  zera() {
    this.x = this.a = this.v = 0;
  }
}
// Gerador com semente: o mapa e as texturas saem iguais em toda partida.
let _s = 1337;
const sr = (a = 1, b) => {
  _s = (_s * 16807) % 2147483647;
  const r = _s / 2147483647;
  return b === undefined ? r * a : a + r * (b - a);
};
const spick = a => a[(sr() * a.length) | 0];

/* ═════════ Texturas procedurais (cor + relevo → normal map) ═════════ */
function cv(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', {willReadFrequently: true});
  x.c = c;
  return x;
}
function grain(ctx, amt) {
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
function toTex(c, srgb) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function tex(S, fn, k = 2, g = 16, tipo = 0) {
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
const blot = (c, S, n, cols, r0, r1, al) => {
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
const escorre = (a, S, n, cor, al) => {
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
function texCobble() {
  // paralelepípedo de granito, 17 × 26 cm, molhado
  return tex(
    1024,
    (a, h, S) => {
      a.fillStyle = '#17181a';
      a.fillRect(0, 0, S, S);
      h.fillStyle = '#181818';
      h.fillRect(0, 0, S, S);
      const R = 20,
        C = 13,
        rh = S / R,
        cw = S / C;
      for (let r = 0; r < R; r++)
        for (let c = -1; c <= C; c++) {
          _s = 991 + r * 77 + ((c + C) % C) * 1313;
          sr();
          sr();
          const x = (c + (r % 2) * 0.5) * cw + sr(1, 6),
            y = r * rh + sr(1, 5),
            w = cw - sr(5, 13),
            hh = rh - sr(4, 10),
            v = sr(50, 92) | 0,
            f = sr() < 0.18 ? 9 : sr(-4, 2),
            k = sr(5, 13),
            al = sr(120, 235) | 0;
          a.fillStyle = `rgb(${(v + f) | 0},${v | 0},${(v + 3 - f * 0.6) | 0})`;
          a.beginPath();
          a.roundRect(x, y, w, hh, k);
          a.fill();
          const g = a.createLinearGradient(0, y, 0, y + hh);
          g.addColorStop(0, 'rgba(210,220,225,.09)');
          g.addColorStop(0.5, 'rgba(0,0,0,0)');
          g.addColorStop(1, 'rgba(0,0,0,.34)');
          a.fillStyle = g;
          a.fill();
          const q = h.createRadialGradient(
            x + w * sr(0.35, 0.65),
            y + hh * sr(0.35, 0.65),
            1,
            x + w / 2,
            y + hh / 2,
            cw * 0.6,
          );
          q.addColorStop(0, `rgb(${al},${al},${al})`);
          q.addColorStop(0.6, `rgb(${(al * 0.86) | 0},${(al * 0.86) | 0},${(al * 0.86) | 0})`);
          q.addColorStop(1, '#3a3a3a');
          h.fillStyle = q;
          h.beginPath();
          h.roundRect(x, y, w, hh, k);
          h.fill();
        }
      _s = 5;
      blot(a, S, 22, ['#0c0d0e', '#2b2621', '#3c4043'], 40, 190, '3c');
    },
    2.8,
    12,
    3,
  );
}
function brickBase(a, h, S, R, C, cols, mortar) {
  a.fillStyle = mortar;
  a.fillRect(0, 0, S, S);
  h.fillStyle = '#4a4a4a';
  h.fillRect(0, 0, S, S);
  _s = 12;
  blot(a, S, 26, ['#2c2a28', '#6d6961'], 20, 130, '40');
  const rh = S / R,
    cw = S / C,
    m = Math.max(1.6, rh * 0.13);
  for (let r = 0; r < R; r++)
    for (let c = -1; c <= C; c++) {
      _s = 71 + r * 131 + ((c + C) % C) * 977;
      sr();
      sr();
      const x = (c + (r % 2) * 0.5) * cw + m / 2 + sr(-0.7, 0.7),
        y = r * rh + m / 2 + sr(-0.6, 0.6),
        w = cw - m - sr(0, 1.6),
        hh = rh - m - sr(0, 1.2),
        d = sr(); // d: queimado, lascado ou comum
      a.fillStyle = d < 0.07 ? '#2b2422' : d < 0.1 ? '#8a7464' : spick(cols);
      a.fillRect(x, y, w, hh);
      a.fillStyle = `rgba(${sr() < 0.6 ? '0,0,0' : '220,205,190'},${sr(0.02, 0.15)})`;
      a.fillRect(x, y, w, hh);
      const v = d > 0.965 ? 70 : sr(140, 232) | 0;
      h.fillStyle = `rgb(${v},${v},${v})`;
      h.fillRect(x, y, w, hh);
      if (d > 0.965) {
        a.fillStyle = 'rgba(20,16,14,.55)';
        a.fillRect(x, y, w, hh);
      } else if (sr() < 0.3) {
        h.fillStyle = 'rgba(70,70,70,.8)';
        const l = sr(2, w * 0.3);
        h.fillRect(sr() < 0.5 ? x : x + w - l, y, l, hh * sr(0.3, 1));
      }
    }
  _s = 40;
}
const BRICK = ['#6c4333', '#5f3a2c', '#784d39', '#4f3730', '#81573f', '#644436', '#57392e'];
const texBrick = () =>
  tex(
    1024,
    (a, h, S) => {
      brickBase(a, h, S, 34, 11, BRICK, '#46433f');
      blot(a, S, 16, ['#0d0c0c', '#15110f', '#9a9488'], 80, 330, '2c');
      escorre(a, S, 13, '8,8,9', 0.3);
      escorre(a, S, 4, '176,172,160', 0.1);
    },
    2.6,
    14,
    1,
  );
function texIron() {
  // chapas grandes, rebite discreto, ferrugem saindo das emendas
  return tex(
    1024,
    (a, h, S) => {
      a.fillStyle = '#4c5254';
      a.fillRect(0, 0, S, S);
      blot(a, S, 40, ['#33393c', '#584538', '#646b6e', '#3b332f'], 40, 260, '4a');
      escorre(a, S, 10, '12,12,12', 0.28);
      h.fillStyle = '#a0a0a0';
      h.fillRect(0, 0, S, S);
      blot(h, S, 30, ['#7c7c7c', '#b4b4b4'], 60, 220, '40');
      for (let i = 0; i < 110; i++) {
        a.strokeStyle = `rgba(190,198,200,${sr(0.02, 0.1)})`;
        a.lineWidth = sr(0.5, 1.6);
        a.beginPath();
        const x = sr(S),
          y = sr(S);
        a.moveTo(x, y);
        a.lineTo(x + sr(-90, 90), y + sr(-10, 10));
        a.stroke();
      }
      for (const [x, y] of [
        [0, 0],
        [S / 2, S / 2],
      ])
        for (const o of [0, -S]) {
          const X = x + o,
            w = S,
            H = S / 2;
          a.strokeStyle = '#121415';
          a.lineWidth = 4;
          a.strokeRect(X, y, w, H);
          h.strokeStyle = '#2c2c2c';
          h.lineWidth = 6;
          h.strokeRect(X, y, w, H);
          for (let i = 0; i < 8; i++)
            for (const py of [y + 20, y + H - 20]) {
              const px = X + 40 + (i * (w - 80)) / 7;
              if (px < -9 || px > S + 9) continue;
              a.fillStyle = '#1c2022';
              a.beginPath();
              a.arc(px + 1, py + 2, 8, 0, TAU);
              a.fill();
              a.fillStyle = '#4c5356';
              a.beginPath();
              a.arc(px, py, 6.4, 0, TAU);
              a.fill();
              h.fillStyle = '#f2f2f2';
              h.beginPath();
              h.arc(px, py, 7.4, 0, TAU);
              h.fill();
              if (sr() < 0.3) {
                const g = a.createLinearGradient(0, py, 0, py + 120);
                g.addColorStop(0, 'rgba(98,54,30,.42)');
                g.addColorStop(1, 'rgba(98,54,30,0)');
                a.fillStyle = g;
                a.fillRect(px - 4, py + 4, sr(5, 11), 116);
              }
            }
        }
    },
    2.4,
    12,
    2,
  );
}
function texWood() {
  // tábuas cinza, castigadas pelo tempo
  return tex(
    512,
    (a, h, S) => {
      const N = 6,
        w = S / N;
      for (let i = 0; i < N; i++) {
        const v = sr(0.68, 1.12),
          q = sr(-6, 9);
        a.fillStyle = `rgb(${(84 * v + q) | 0},${(72 * v) | 0},${(60 * v - q * 0.5) | 0})`;
        a.fillRect(i * w, 0, w, S);
        h.fillStyle = '#b5b5b5';
        h.fillRect(i * w, 0, w, S);
        for (let k = 0; k < 22; k++) {
          const x = i * w + sr(3, w - 3);
          a.strokeStyle = `rgba(${sr() < 0.66 ? '18,15,12' : '168,158,144'},${sr(0.08, 0.34)})`;
          a.lineWidth = sr(0.5, 2.2);
          a.beginPath();
          a.moveTo(x, 0);
          a.bezierCurveTo(x + sr(-6, 6), S * 0.3, x + sr(-6, 6), S * 0.7, x, S);
          a.stroke();
          h.strokeStyle = 'rgba(60,60,60,.4)';
          h.beginPath();
          h.moveTo(x, 0);
          h.lineTo(x, S);
          h.stroke();
        }
        a.fillStyle = '#0e0c0a';
        a.fillRect(i * w, 0, 4, S);
        h.fillStyle = '#202020';
        h.fillRect(i * w, 0, 6, S);
        for (const y of [26, S - 26]) {
          const x = w / 2 + sr(-9, 9);
          a.fillStyle = '#171513';
          a.beginPath();
          a.arc(i * w + x, y, 3.4, 0, TAU);
          a.fill();
        }
      }
      blot(a, S, 9, ['#0b0a09', '#1d1915'], 30, 120, '40');
    },
    2,
  );
}
// Fachada: módulo de 8×8 m com quatro janelas em arco, algumas acesas.
function texFacade(seed, lit) {
  return tex(
    1024,
    (a, h, S, e) => {
      brickBase(a, h, S, 74, 30, BRICK, '#3d3a37');
      blot(a, S, 14, ['#0c0b0b', '#141010', '#8d877c'], 90, 330, '34');
      escorre(a, S, 12, '7,7,8', 0.34);
      _s = seed;
      for (let i = 0; i < 4; i++) {
        const x = ((i % 2) * S) / 2 + 156,
          y = (i > 1 ? S / 2 : 0) + 122,
          w = 200,
          H = 296,
          on = lit.includes(i),
          tap = !on && sr() < 0.3; // tap: vão fechado com tábuas
        const arch = c => {
          c.beginPath();
          c.moveTo(x, y + H);
          c.lineTo(x, y + 52);
          c.quadraticCurveTo(x + w / 2, y - 22, x + w, y + 52);
          c.lineTo(x + w, y + H);
          c.closePath();
        };
        a.fillStyle = '#57514a';
        a.save();
        a.translate(x + w / 2, y + H / 2);
        a.scale(1.13, 1.075);
        a.translate(-x - w / 2, -y - H / 2);
        arch(a);
        a.fill();
        a.restore();
        h.fillStyle = '#dadada';
        h.save();
        h.translate(x + w / 2, y + H / 2);
        h.scale(1.13, 1.075);
        h.translate(-x - w / 2, -y - H / 2);
        arch(h);
        h.fill();
        h.restore();
        const g = a.createLinearGradient(0, y, 0, y + H);
        if (on) {
          g.addColorStop(0, '#8d6a3c');
          g.addColorStop(1, '#b98a4c');
        } else {
          g.addColorStop(0, '#59656a');
          g.addColorStop(0.45, '#262d30');
          g.addColorStop(1, '#101314');
        }
        a.fillStyle = g;
        arch(a);
        a.fill();
        h.fillStyle = '#404040';
        arch(h);
        h.fill();
        if (tap) {
          a.save();
          arch(a);
          a.clip();
          h.save();
          arch(h);
          h.clip();
          for (let k = 0; k < 6; k++) {
            const v = sr(40, 66) | 0,
              r = sr(-0.05, 0.05),
              Y = y + 14 + k * 49;
            for (const [c, col] of [
              [a, `rgb(${v + 6},${v},${v - 6})`],
              [h, '#c8c8c8'],
            ]) {
              c.save();
              c.translate(x + w / 2, Y + 20);
              c.rotate(r);
              c.fillStyle = col;
              c.fillRect(-w, -20, w * 2, 39);
              c.restore();
            }
          }
          a.restore();
          h.restore();
          continue;
        }
        if (on) {
          const q = e.createRadialGradient(x + w * 0.4, y + H * 0.7, 10, x + w / 2, y + H * 0.6, H * 0.7);
          q.addColorStop(0, '#d99a52');
          q.addColorStop(1, '#4a2c12');
          e.fillStyle = q;
          arch(e);
          e.fill();
        }
        for (const [c, col, lw] of [
          [a, '#1b1c1d', 7],
          [h, '#b0b0b0', 7],
          [e, '#000', 7],
        ]) {
          c.strokeStyle = col;
          c.lineWidth = lw;
          arch(c);
          c.stroke();
          c.beginPath();
          for (const k of [1 / 4, 1 / 2, 3 / 4]) {
            c.moveTo(x + w * k, y + 8);
            c.lineTo(x + w * k, y + H);
          }
          for (const k of [0.2, 0.4, 0.6, 0.8]) {
            c.moveTo(x, y + H * k);
            c.lineTo(x + w, y + H * k);
          }
          c.stroke();
        }
        for (let k = 0; k < 20; k++) {
          const c = k % 4,
            r = (k / 4) | 0,
            d = sr() * (on ? 3.4 : 1);
          if (d > 0.24) continue;
          a.fillStyle = d < 0.07 ? '#0a0b0b' : d < 0.15 ? '#5b5a55' : 'rgba(150,160,164,.3)';
          a.fillRect(x + (c * w) / 4 + 5, y + (r * H) / 5 + 5, w / 4 - 9, H / 5 - 9);
          e.fillStyle = '#000';
          if (d < 0.15) e.fillRect(x + (c * w) / 4 + 4, y + (r * H) / 5 + 4, w / 4 - 8, H / 5 - 8);
        } // vidros quebrados, tapados e sujos
        a.fillStyle = '#625c54';
        a.fillRect(x - 22, y + H, w + 44, 19);
        a.fillStyle = 'rgba(0,0,0,.5)';
        a.fillRect(x - 18, y + H + 19, w + 36, 10);
        h.fillStyle = '#fff';
        h.fillRect(x - 22, y + H, w + 44, 19);
        for (let k = 0; k < 5; k++) {
          const X = x + sr(-14, w),
            l = sr(60, 150),
            W = sr(8, 34),
            gg = a.createLinearGradient(0, y + H + 18, 0, y + H + 18 + l);
          gg.addColorStop(0, 'rgba(5,5,6,.5)');
          gg.addColorStop(1, 'rgba(5,5,6,0)');
          a.fillStyle = gg;
          a.fillRect(X, y + H + 18, W, l);
        }
      }
      a.fillStyle = '#5a554d';
      a.fillRect(0, 0, S, 17);
      a.fillStyle = 'rgba(0,0,0,.5)';
      a.fillRect(0, 17, S, 9);
      h.fillStyle = '#fff';
      h.fillRect(0, 0, S, 17);
    },
    2.4,
    12,
    1,
  );
}
function texRoof() {
  return tex(
    256,
    (a, h, S) => {
      for (let i = 0; i < S; i++) {
        const k = Math.sin((i / S) * TAU * 8) * 0.5 + 0.5,
          v = 32 + k * 30;
        a.fillStyle = `rgb(${v | 0},${(v * 1.03) | 0},${(v * 1.06) | 0})`;
        a.fillRect(i, 0, 1, S);
        h.fillStyle = `rgb(${(k * 255) | 0},${(k * 255) | 0},${(k * 255) | 0})`;
        h.fillRect(i, 0, 1, S);
      }
      blot(a, S, 14, ['#4a3326', '#0f0f10', '#5d6264'], 14, 60, '55');
    },
    1.4,
  );
}

/* ═════════ Materiais ═════════ */
const HASH = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// Material "pintado": cor, metal, rugosidade e brilho por vértice; um só material cobre armas, bonecos e adereços.
// O quarto valor de STY, quando negativo, escolhe a superfície: -1 madeira, -2 tecido, -3 couro. Metal é detectado pelo segundo.
// O shader acrescenta veio, trama, grão, arranhões e quinas gastas, com relevo de verdade (perturba a normal).
function paintMaterial(o) {
  const {esc: E, pat = 0.5, rim = 0, quina = [120, 420], fino = 1, cova = 1, luz = 1} = o,
    m = new THREE.MeshStandardMaterial({vertexColors: true, metalness: 1, roughness: 1});
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 mr;varying vec3 vMR;varying vec3 vOP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMR=mr;vOP=position;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vMR;varying vec3 vOP;${HASH}
      vec3 relevo(vec3 p,vec3 n,float h,float fd){vec3 sx=dFdx(p),sy=dFdy(p),a=cross(sy,n),b=cross(n,sx);float d=dot(sx,a)*fd;return normalize(abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b));}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 q=vOP*${E.toFixed(1)};float wn=vn(q)*.6+vn(q*3.1)*.4,sup=floor(.5-min(vMR.z,0.)),alt=0.,rgx=0.,px=length(fwidth(vOP));diffuseColor.rgb*=mix(mix(.74,.88,aOn),mix(1.14,1.1,aOn),wn);bool met=vMR.x>.6;float aS=1.-.65*aOn;
        float perto=1.-smoothstep(${(0.0009 * fino).toFixed(5)},${(0.0042 * fino).toFixed(5)},px);
        vec3 nq=normalize(vNormal);float cu=length(fwidth(nq))/max(px,1e-6),qn=smoothstep(${quina[0].toFixed(1)},${quina[1].toFixed(1)},cu)*smoothstep(.25,.6,wn+.12);
        if(met){if(vColor.r>vColor.b*1.7)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.1,.08),smoothstep(.62,.8,vn(q*.8+7.))*${pat.toFixed(2)}*(1.-qn)*aS);
          float ris=vn(vOP*vec3(1500.,90.,420.)/${fino.toFixed(1)}),fos=smoothstep(.72,.86,vn(vOP*${(cova < 0.4 ? 210 : 640).toFixed(1)}/${fino.toFixed(1)}+3.));fos*=${cova.toFixed(2)}*aS;diffuseColor.rgb*=1.-fos*.3*perto;{float lA=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(diffuseColor.rgb,max(mix(vec3(lA),diffuseColor.rgb,1.2),vec3(0.))*1.1,aOn);}alt=(ris*.00005-fos*.00022)*perto*${fino.toFixed(1)};rgx=(ris-.5)*.16*perto+fos*.2*perto;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(1.35+.3*aOn)+.09,qn*(.75+.2*aOn));rgx-=qn*.12+.05*aOn;}
        else if(sup==1.){float w=vn(vOP*vec3(60.,60.,7.)/${fino.toFixed(1)}),r=sin((vOP.y*210./${fino.toFixed(1)}+vOP.x*120./${fino.toFixed(1)}+w*9.))*.5+.5,f=vn(vOP*vec3(1100.,1100.,46.)/${fino.toFixed(1)});diffuseColor.rgb*=mix(mix(.58,.8,aOn),mix(1.26,1.14,aOn),r*.55+f*.45);alt=(f*.00018+r*.00012)*perto*${fino.toFixed(1)};rgx=(f-.5)*.2;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+.02,qn*.4);}
        else if(sup==2.){float k=${(620 / fino).toFixed(1)};float t=sin((vOP.x+vOP.z)*k+sin(vOP.y*k*.5)*1.2)*sin(vOP.y*k),dob=vn(vOP*vec3(26.,9.,26.)/${fino.toFixed(1)});diffuseColor.rgb*=mix(1.,.95+t*.05,perto)*mix(.8,1.12,dob);alt=(t*.00006*perto+dob*.0055)*${fino.toFixed(1)};}
        else if(sup==3.){float g=vn(vOP*760./${fino.toFixed(1)}),c=abs(vn(vOP*vec3(95.,60.,95.)/${fino.toFixed(1)})-.5)*2.;diffuseColor.rgb*=mix(1.,.82+g*.3,perto)*mix(.72,1.1,smoothstep(0.,.35,c));alt=(g*.0002*perto+smoothstep(0.,.3,c)*.0011)*${fino.toFixed(1)};rgx=(g-.5)*.18*perto;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+.03,qn*.5);}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        'float roughnessFactor=clamp(vMR.y+(wn-.5)*.28*(1.-.5*aOn)+rgx+(met||vMR.y<.2?0.:.14*aOn),.05,1.);',
      )
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMR.x;')
      .replace(
        '#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\nif(alt!=0.)normal=relevo(-vViewPosition,normal,alt,faceDirection);',
      )
      .replace(
        '#include <emissivemap_fragment>',
        'totalEmissiveRadiance+=vColor.rgb*max(vMR.z,0.);' +
          (rim
            ? `float rf=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);float lg=smoothstep(7.,30.,length(vViewPosition));totalEmissiveRadiance+=(vec3(.34,.38,.42)+vColor.rgb*1.6)*rf*${rim.toFixed(2)}*(1.+lg*1.1)+vColor.rgb*lg*.16;`
            : ''),
      );
  };
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    if (rim || !luz) estilo(s);
    if (luz) ligaLuz(s, 0);
  };
  m.customProgramCacheKey = () => 'paint' + JSON.stringify(o);
  return m;
}
const matProp = paintMaterial({esc: 1.6, quina: [16, 60], fino: 9, cova: 0.25}),
  matGun = paintMaterial({esc: 70, pat: 0.1, cova: 0.18, luz: 0}),
  matMan = paintMaterial({esc: 16, pat: 0.3, rim: 0.36, quina: [55, 190], fino: 2.6, cova: 0.5});
/* Micro-acabamento por superfície, todo no shader e desligável (dOn). molha vai de 0 a 1: alisa o relevo, baixa a rugosidade e recebe o reflexo das lâmpadas em ligaLuz.
   Tijolo: grão de pincel, umidade que sobe do chão com borda irregular, limo e salitre. Ferro: ferrugem nas manchas, escorrida para baixo. Calçamento: poças rasas e pedra úmida. */
const MICRO = [
  '',
  `{float pg=vn(vWP*vec3(13.,34.,13.))*.6+vn(vWP*vec3(41.,70.,41.)+9.)*.4,sb=vWP.y-.12-gm*1.15;float um=(1.-smoothstep(0.,.75,sb))*dOn,bd=exp(-pow((sb-.62)/.13,2.))*dOn;
    diffuseColor.rgb*=1.+(pg-.5)*.30*dOn;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.58,.50),um*.85);diffuseColor.rgb+=vec3(.030,.032,.028)*bd*smoothstep(.4,.75,pg);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.036,.018),um*smoothstep(.56,.78,pg*.5+gm*.5)*.55);molha=um*.42*smoothstep(.35,.65,pg);}`,
  `{float r1=vn(vWP*vec3(2.3,2.9,2.3)+3.),r2=vn(vWP*vec3(11.,2.2,11.)),fr=smoothstep(.56,.80,r1*.62+r2*.42+(1.-smoothstep(0.,1.,vWP.y))*.10)*dOn,gr=vn(vWP*58.);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.085,.036,.016),vec3(.155,.074,.032),gr),fr*.68);diffuseColor.rgb*=1.+(gr-.5)*.16*dOn;ferr=fr;}`,
  `{float p1=vn(vec3(vWP.xz*.42,1.7))*.62+vn(vec3(vWP.xz*1.35,5.1))*.38,pz=smoothstep(.575,.665,p1+.05*gm)*dOn,jt=dot(texture2D(map,vMapUv,.6).rgb,vec3(.33));
    float ud=dOn*mix(.22,.5,smoothstep(.30,.58,p1));molha=max(pz*.97,ud*.55*(1.-smoothstep(.06,.02,jt)));diffuseColor.rgb*=1.-.34*ud-.38*pz;diffuseColor.rgb*=1.+(vn(vWP*vec3(23.,1.,23.))-.5)*.18*dOn;}`,
];
const MICRO_R = [
  '',
  'roughnessFactor=mix(roughnessFactor,.34,molha);',
  'roughnessFactor=mix(roughnessFactor,.9,ferr);',
  'roughnessFactor=mix(roughnessFactor,mix(.30,.07,smoothstep(.55,.95,molha)),smoothstep(.02,.5,molha));',
];
// Paredes e chão: escurece perto do solo, como fuligem acumulada.
function worldMat(t, {noGrime, luz = 1, ...o} = {}) {
  const tipo = t.tipo || 0; // 1 tijolo, 2 chapa de ferro, 3 calçamento
  const m = new THREE.MeshStandardMaterial({map: t.map, normalMap: t.normalMap, roughness: 0.85, metalness: 0, ...o});
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;float ferr=0.;' + HASH)
      .replace(
        '#include <map_fragment>',
        '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,diffuse*mix(texture2D(map,vMapUv,.9).rgb,texture2D(map,vMapUv,5.).rgb,.56),.88*aOn);',
      )
      .replace(
        '#include <normal_fragment_maps>',
        THREE.ShaderChunk.normal_fragment_maps.replace(
          'mapN.xy *= normalScale;',
          'mapN.xy *= normalScale * (1. - .45 * aOn) * (1. - .92 * molha);',
        ),
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat gm=vn(vWP*.35)*.6+vn(vWP*1.3)*.4;diffuseColor.rgb*=mix(mix(.7,.86,aOn),mix(1.2,1.16,aOn),gm);{float lA=dot(diffuseColor.rgb,vec3(.3,.5,.2));vec3 cA=max(mix(vec3(lA),diffuseColor.rgb,1.28),vec3(0.))*1.12*mix(vec3(.93,.98,1.1),vec3(1.08,.99,.9),vn(vWP*.21+4.));diffuseColor.rgb=mix(diffuseColor.rgb,cA,aOn);}' +
          (noGrime
            ? ''
            : 'diffuseColor.rgb*=mix(mix(.4,.58,aOn),1.,smoothstep(-.1,1.7,vWP.y+gm*.9));diffuseColor.rgb*=mix(1.,mix(.62,.84,aOn),smoothstep(.5,.85,vn(vec3(vWP.x*1.9,vWP.y*.16,vWP.z*1.9))));') +
          MICRO[tipo],
      )
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;${MICRO_R[tipo]}`)
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(vec3(1.),mix(vec3(1.38,1.12,.74),vec3(1.5,.92,.40),sOn),aOn);',
      ); // janelas mais âmbar; no clima sombrio, óleo sujo
  };
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    ligaLuz(s, luz);
  };
  m.customProgramCacheKey = () => 'world' + (noGrime ? 1 : 0) + luz + '|' + tipo;
  return m;
}

/* ═════════ Pintor: monta modelos a partir de formas simples e funde tudo ═════════ */
/* Direção de arte: fim de tarde depois da chuva. Ferro e carvão por baixo; latão no que a mão toca, no que mede e nas máquinas principais; vermelho só no que abre, explode ou é inimigo. */
const STY = {
  brass: [0xb8893f, 1, 0.3],
  brassD: [0x7a5a2c, 1, 0.42],
  copper: [0x8f5438, 1, 0.38],
  iron: [0x3b4042, 0.85, 0.58],
  steel: [0x868d91, 1, 0.34],
  gun: [0x2f3335, 0.9, 0.44],
  black: [0x141516, 0.5, 0.5],
  ouro: [0xd0a24e, 1, 0.26],
  latao: [0xb8893f, 1, 0.3],
  cobre: [0x8f5438, 1, 0.38],
  azul: [0x4d5153, 0.95, 0.38],
  velho: [0x55595a, 0.9, 0.52],
  tubo: [0x40474a, 0.62, 0.6],
  loco: [0x1e3a31, 0.45, 0.36],
  patina: [0x5f8c7d, 0.25, 0.75],
  cal: [0xa9a69c, 0, 0.9],
  oliva: [0x46553f, 0.3, 0.52],
  wood: [0x6b3b20, 0, 0.42, -1],
  woodL: [0x71604c, 0, 0.7, -1],
  woodD: [0x2e2019, 0, 0.5, -1],
  leather: [0x46301f, 0, 0.66, -3],
  leatherD: [0x261c16, 0, 0.74, -3],
  leatherR: [0x5a1c18, 0, 0.6, -3],
  bronze: [0x4a3524, 0.92, 0.42],
  glove: [0x4a3626, 0, 0.72, -3],
  cloth: [0x34383a, 0, 0.92, -2],
  coatA: [0x3a4246, 0, 0.88, -2],
  coatB: [0x4a2a21, 0, 0.88, -2],
  linho: [0x9d9482, 0, 0.92, -2],
  pele: [0x7d6a52, 0, 0.95, -2],
  la: [0x46433e, 0, 0.95, -2],
  verdi: [0x3f4f49, 0.4, 0.6],
  enamel: [0xd6d1c3, 0, 0.4],
  red: [0x93241a, 0.1, 0.52],
  stone: [0x6a675f, 0, 0.92],
  soot: [0x161616, 0.2, 0.9],
  rubber: [0x151515, 0, 0.9],
  vidro: [0x223033, 0.3, 0.06],
  teal: [0x9fd2f2, 0, 0.4, 2.6],
  ember: [0xff4318, 0, 0.4, 3.4],
  lamp: [0xffc482, 0, 0.4, 3.6],
  arc: [0x9fdcff, 0, 0.3, 2],
  arco: [0x2c6c92, 0, 0.3, 0.75],
  merc: [0xff3a22, 0, 0.3, 2.6],
  lit: [0xff8a3a, 0, 0.5, 1.5],
};
/* Troca de materiais por contexto: o mesmo modelo muda de acabamento sem reescrever cada peça. */
const AL_MAPA = {brass: 'velho', brassD: 'gun', ouro: 'velho', copper: 'tubo', verdi: 'loco'},
  AL_ARMA = {brass: 'azul', brassD: 'latao', ouro: 'latao', copper: 'cobre'},
  AL_ROUPA = {brass: 'azul', brassD: 'gun', ouro: 'latao', copper: 'gun'},
  AL_GUILDA = {brass: 'latao', brassD: 'gun', ouro: 'latao', copper: 'cobre'},
  AL_LUVA = {brass: 'gun', brassD: 'latao', ouro: 'latao', copper: 'latao'},
  AL_MIRA = {brass: 'azul', brassD: 'gun', ouro: 'latao', copper: 'latao'};
let ALIAS = AL_ARMA,
  ENFEITE = true,
  MOSTRADOR = true; // ENFEITE desligado: volutas, engrenagens e plaquetas decorativas não são desenhadas
const comAlias = (al, enf, f) => {
  const a = ALIAS,
    e = ENFEITE;
  ALIAS = al;
  ENFEITE = enf;
  const r = f();
  ALIAS = a;
  ENFEITE = e;
  return r;
};
const _m4 = new THREE.Matrix4(),
  _q = new THREE.Quaternion(),
  _e = new THREE.Euler(),
  _up = V3(0, 1, 0);
const colOf = {};
const linCol = h => colOf[h] || (colOf[h] = new THREE.Color(h));
function gearGeo(r, teeth, depth, hole = 0.3, spokes = 0, bevel = 0.06) {
  const s = new THREE.Shape(),
    st = TAU / teeth,
    ri = r * (1 - Math.min(0.26, 2.6 / teeth));
  for (let i = 0; i < teeth; i++) {
    const a = i * st;
    for (const [f, q] of [
      [-0.27, ri],
      [-0.17, r],
      [0.17, r],
      [0.27, ri],
    ]) {
      const x = Math.cos(a + f * st) * q,
        y = Math.sin(a + f * st) * q;
      i || f > -0.27 ? s.lineTo(x, y) : s.moveTo(x, y);
    }
  }
  s.closePath();
  const c = new THREE.Path();
  c.absarc(0, 0, r * hole * (spokes ? 0.5 : 1), 0, TAU, true);
  s.holes.push(c);
  for (let i = 0; i < spokes; i++) {
    const a0 = ((i + 0.14) / spokes) * TAU,
      a1 = ((i + 0.86) / spokes) * TAU,
      p = new THREE.Path();
    p.absarc(0, 0, ri * 0.82, a0, a1, false);
    p.absarc(0, 0, r * 0.36, a1 - 0.06, a0 + 0.06, true);
    p.closePath();
    s.holes.push(p);
  }
  const b = bevel * depth;
  const g = new THREE.ExtrudeGeometry(s, {
    depth: depth - b * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: b,
    bevelSize: Math.min(b, r * 0.03),
    bevelSegments: 1,
    curveSegments: 6,
  });
  g.translate(0, 0, -depth / 2 + b);
  return g;
}
// DET reduz os segmentos das curvas: 1 para o que fica perto da câmera, menos para bonecos.
let DET = 1;
const sg = (n, m = 6) => Math.max(m, Math.round(n * DET));
// Contorno fechado [z, y]: pontos com um terceiro valor são atravessados em curva, os outros são canto vivo.
function tracado(P, n = 5) {
  const R = [],
    N = P.length,
    at = i => P[(i + N) % N],
    un = (a, b) => {
      const x = b[0] - a[0],
        y = b[1] - a[1],
        l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    };
  for (let i = 0; i < N; i++) {
    const a = at(i),
      b = at(i + 1);
    R.push([a[0], a[1]]);
    if (!a[2] && !b[2]) continue;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      A = un(a[2] ? at(i - 1) : a, b),
      B = un(a, b[2] ? at(i + 2) : b);
    for (let k = 1; k < n; k++) {
      const t = k / n,
        q = t * t,
        c = q * t,
        h0 = 2 * c - 3 * q + 1,
        h1 = c - 2 * q + t,
        h2 = 3 * q - 2 * c,
        h3 = c - q;
      R.push([0, 1].map(e => h0 * a[e] + h1 * A[e] * L + h2 * b[e] + h3 * B[e] * L));
    }
  }
  return R;
}
class Painter {
  constructor() {
    this.g = [];
    this.m = new THREE.Matrix4();
    this.st = [];
  }
  push(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
    this.st.push(this.m.clone());
    this.m.multiply(
      new THREE.Matrix4().compose(
        V3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
        V3(s, s, s),
      ),
    );
    return this;
  }
  pop() {
    this.m = this.st.pop();
    return this;
  }
  add(g, sty, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (ALIAS && ALIAS[sty]) sty = ALIAS[sty];
    const s = Array.isArray(sty) ? sty : STY[sty],
      n = g.attributes.position.count,
      c = linCol(s[0]),
      col = new Float32Array(n * 3),
      mr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      mr[i * 3] = s[1];
      mr[i * 3 + 1] = s[2];
      mr[i * 3 + 2] = s[3] || 0;
    }
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('mr', new THREE.BufferAttribute(mr, 3));
    if (!g.index) {
      const ix = new Uint32Array(n);
      for (let i = 0; i < n; i++) ix[i] = i;
      g.setIndex(new THREE.BufferAttribute(ix, 1));
    }
    _e.set(rx, ry, rz, 'YXZ');
    _m4.compose(V3(x, y, z), _q.setFromEuler(_e), V3(1, 1, 1)).premultiply(this.m);
    g.applyMatrix4(_m4);
    this.g.push(g);
    return this;
  }
  box(w, h, d, s, x, y, z, rx, ry, rz) {
    return this.add(new THREE.BoxGeometry(w, h, d), s, x, y, z, rx, ry, rz);
  }
  rb(w, h, d, s, x, y, z, rx, ry, rz, r) {
    return this.add(
      new RoundedBoxGeometry(w, h, d, DET < 1 ? 1 : 2, r || Math.min(w, h, d) * 0.22),
      s,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  cyl(r1, r2, h, s, x, y, z, ax = 'y', seg = 14, open = false) {
    const g = new THREE.CylinderGeometry(r1, r2, h, sg(seg), 1, open);
    if (ax === 'z') g.rotateX(PI / 2);
    if (ax === 'x') g.rotateZ(PI / 2);
    return this.add(g, s, x, y, z);
  }
  sph(r, s, x, y, z, sx = 1, sy = 1, sz = 1, seg = 14) {
    const g = new THREE.SphereGeometry(r, sg(seg, 5), sg(Math.max(6, (seg * 0.7) | 0), 4));
    g.scale(sx, sy, sz);
    return this.add(g, s, x, y, z);
  }
  dome(r, s, x, y, z, k = 1, rx = 0, ry = 0, rz = 0) {
    const g = new THREE.SphereGeometry(r, sg(18, 8), sg(8, 4), 0, TAU, 0, PI / 2);
    g.scale(1, k, 1);
    return this.add(g, s, x, y, z, rx, ry, rz);
  }
  tor(R, r, s, x, y, z, ax = 'z', arc = TAU, seg = 20) {
    const g = new THREE.TorusGeometry(R, r, sg(6, 4), sg(seg, 8), arc);
    if (ax === 'y') g.rotateX(PI / 2);
    if (ax === 'x') g.rotateY(PI / 2);
    return this.add(g, s, x, y, z);
  }
  cap(r, l, s, x, y, z, rx, ry, rz) {
    return this.add(new THREE.CapsuleGeometry(r, l, sg(4, 2), sg(10)), s, x, y, z, rx, ry, rz);
  }
  lathe(pts, s, x, y, z, ax = 'y', seg = 18, sx = 1, sz = 1) {
    const g = new THREE.LatheGeometry(
      pts.map(p => new THREE.Vector2(p[0], p[1])),
      seg < 8 ? seg : sg(seg, 8),
    );
    g.scale(sx, 1, sz);
    if (ax === 'z') g.rotateX(PI / 2);
    if (ax === '-z') g.rotateX(-PI / 2);
    if (ax === 'x') g.rotateZ(-PI / 2);
    if (ax === '-x') g.rotateZ(PI / 2);
    return this.add(g, s, x, y, z);
  }
  tube(pts, r, s, seg = 14, rs = 7) {
    return this.add(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          pts.map(p => V3(...p)),
          false,
          'catmullrom',
          0.35,
        ),
        sg(seg),
        r,
        sg(rs, 4),
      ),
      s,
    );
  }
  gear(r, t, d, s, x, y, z, ax = 'z', hole, sp) {
    if (!ENFEITE) return this;
    const g = gearGeo(r, t, d, hole, sp);
    if (ax === 'x') g.rotateY(PI / 2);
    if (ax === 'y') g.rotateX(PI / 2);
    return this.add(g, s, x, y, z);
  }
  limb(a, b, r1, r2, s, seg = 9) {
    const A = V3(...a),
      B = V3(...b),
      d = B.clone().sub(A),
      l = d.length(),
      g = new THREE.CylinderGeometry(r2, r1, l, sg(seg));
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(_up, d.normalize()));
    A.add(B).multiplyScalar(0.5);
    return this.add(g, s, A.x, A.y, A.z);
  }
  // Peça recortada de perfil: contorno [z, y] com espessura e no eixo x e quinas boleadas de raio r. Em madeira o raio é grande e a peça sai esculpida.
  // torno de chapa com espessura e: desenha também o lado de dentro, para abajures, chapéus e tetos que se veem por baixo
  casca(pts, e, s, x, y, z, seg = 18, sx = 1, sz = 1) {
    const k = pts.length - 1,
      D = pts.map(([r, h], i) => {
        const a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(k, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [r < 0.002 ? 0 : Math.max(0.001, r - (e * (b[1] - a[1])) / l), h + (e * (b[0] - a[0])) / l];
      });
    return this.lathe([...pts, ...D.reverse(), pts[0]], s, x, y, z, 'y', seg, sx, sz);
  }
  perfil(P, e, s, x = 0, r = 0.0016) {
    const T = tracado(P, DET < 1 ? 2 : 4),
      f = new THREE.Shape();
    T.forEach(([z, y], i) => (i ? f.lineTo(-z, y) : f.moveTo(-z, y)));
    f.closePath();
    const b = Math.min(r, e * 0.44),
      g = new THREE.ExtrudeGeometry(f, {
        depth: e - b * 2,
        bevelEnabled: true,
        bevelThickness: b,
        bevelSize: b * 0.9,
        bevelOffset: -b * 0.9,
        bevelSegments: r > 0.004 && DET ? 3 : 1,
        curveSegments: 1,
      });
    g.translate(0, 0, -(e - b * 2) / 2);
    g.rotateY(PI / 2);
    return this.add(g, s, x, 0, 0);
  }
  // Painel quadriculado nas duas faces de um cabo; o relevo só existe no modelo do Blender.
  zigrina(P, e, x = 0) {
    for (const k of [-1, 1]) this.perfil(P, 0.0012, 'woodD', x + (k * e) / 2, 0.0003);
    return this;
  }
  firme(v = 1) {
    this.fm = v;
    return this;
  } // peças finas que precisam existir também no modelo do jogo, e não só no relevo assado
  // Referencial com +z de a para b (devolve o comprimento) e enxerto de geometria pronta.
  eixo(a, b) {
    const A = V3(...a),
      d = V3(...b).sub(A),
      l = d.length();
    this.st.push(this.m.clone());
    this.m.multiply(
      new THREE.Matrix4().compose(
        A,
        new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), d.normalize()),
        V3(1, 1, 1),
      ),
    );
    return l;
  }
  junta(g, pos = [0, 0, 0], q = new THREE.Quaternion(), k = 1) {
    const c = g.clone();
    c.morphAttributes = {};
    c.applyMatrix4(new THREE.Matrix4().compose(V3(...pos), q, V3(k, k, k)).premultiply(this.m));
    this.g.push(c);
    return this;
  }
  // Parafuso com fenda, mola helicoidal, voluta gravada e fila de rebites.
  paraf(r, x, y, z, ax = 'x', s = 'steel') {
    const d = {x: [r * 0.7, 0, 0], y: [0, r * 0.7, 0], z: [0, 0, r * 0.7]}[ax.replace('-', '')],
      n = ax[0] === '-' ? -1 : 1,
      f = ax.replace('-', '');
    this.cyl(r, r * 1.12, r * 0.7, s, x + (n * d[0]) / 2, y + (n * d[1]) / 2, z + (n * d[2]) / 2, f, 10);
    const b =
      f === 'x'
        ? [r * 0.1, r * 0.28, r * 1.7]
        : f === 'y'
          ? [r * 1.7, r * 0.1, r * 0.28]
          : [r * 1.7, r * 0.28, r * 0.1];
    return this.box(...b, 'soot', x + n * d[0] * 1.02, y + n * d[1] * 1.02, z + n * d[2] * 1.02);
  }
  mola(R, r, l, v, s, x, y, z, ax = 'z') {
    const P = [];
    for (let i = 0; i <= v * 8; i++) {
      const a = (i / 8) * TAU,
        t = (i / (v * 8) - 0.5) * l,
        c = Math.cos(a) * R,
        e = Math.sin(a) * R;
      P.push(ax === 'z' ? [x + c, y + e, z + t] : ax === 'x' ? [x + t, y + c, z + e] : [x + c, y + t, z + e]);
    }
    return this.tube(P, r, s, v * 9, 5);
  }
  voluta(R, r, s, x, y, z, ax = 'x', gir = 0, m = 1) {
    if (!ENFEITE) return this;
    const P = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22,
        a = gir + m * t * 9.2,
        q = R * (1 - t * 0.88),
        c = Math.cos(a) * q,
        e = Math.sin(a) * q;
      P.push(ax === 'x' ? [x, y + e, z + c] : ax === 'y' ? [x + c, y, z + e] : [x + c, y + e, z]);
    }
    return this.tube(P, r, s, 26, 4);
  }
  fila(n, a, b, r, s) {
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0.5;
      this.sph(r, s, lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), 1, 1, 1, 7);
    }
    return this;
  }
  // Manômetro esmaltado voltado para +z.
  dial(r, x, y, z, rx = 0, ry = 0) {
    if (!MOSTRADOR) return this;
    this.push(x, y, z, rx, ry);
    this.cyl(r * 1.16, r * 1.16, r * 0.5, 'brass', 0, 0, 0, 'z', 18);
    this.cyl(r, r, r * 0.1, 'enamel', 0, 0, r * 0.25, 'z', 18);
    for (let i = 0; i < 9; i++) {
      const a = -2.2 + i * 0.55;
      this.box(
        r * 0.07,
        r * 0.2,
        r * 0.04,
        'black',
        Math.sin(a) * r * 0.78,
        Math.cos(a) * r * 0.78,
        r * 0.31,
        0,
        0,
        -a,
      );
    }
    this.tor(r * 1.06, r * 0.1, 'brass', 0, 0, r * 0.27, 'z', TAU, 18);
    return this.pop();
  }
  // Manômetro do cenário: o mesmo mostrador, com ponteiro. Nas armas o ponteiro é peça à parte, porque se mexe.
  medidor(r, x = 0, y = 0, z = 0, rx = 0, ry = 0) {
    this.dial(r, x, y, z, rx, ry).push(x, y, z, rx, ry);
    const e = this.m.elements,
      a = Math.sin(e[12] * 12.9 + e[13] * 7.7 + e[14] * 3.1) * 1.25;
    return this.push(0, 0, r * 0.37, 0, 0, a)
      .box(r * 0.075, r * 0.86, r * 0.03, 'red', 0, r * 0.25, 0)
      .pop()
      .cyl(r * 0.13, r * 0.13, r * 0.09, 'black', 0, 0, r * 0.36, 'z', 12)
      .pop();
  }
  build() {
    const g = mergeGeometries(this.g, false);
    g.computeBoundingSphere();
    return g;
  }
  mesh(mat = matProp, shadow = true) {
    return malha(this.build(), mat, shadow);
  }
}
const malha = (g, mat = matProp, shadow = true) => {
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = shadow;
  return m;
};
