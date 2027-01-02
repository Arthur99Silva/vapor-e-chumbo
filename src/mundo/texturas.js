// Texturas do cenário: pedra, tijolo, ferro, madeira, fachadas e telhado.
import {TAU} from '../nucleo/util.js';
import {semeia, spick, sr} from '../nucleo/sorteio.js';
import {blot, escorre, tex} from '../render/textura.js';

export function texCobble() {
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
          semeia(991 + r * 77 + ((c + C) % C) * 1313);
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
      semeia(5);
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
  semeia(12);
  blot(a, S, 26, ['#2c2a28', '#6d6961'], 20, 130, '40');
  const rh = S / R,
    cw = S / C,
    m = Math.max(1.6, rh * 0.13);
  for (let r = 0; r < R; r++)
    for (let c = -1; c <= C; c++) {
      semeia(71 + r * 131 + ((c + C) % C) * 977);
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
  semeia(40);
}

const BRICK = ['#6c4333', '#5f3a2c', '#784d39', '#4f3730', '#81573f', '#644436', '#57392e'];

export const texBrick = () =>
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

export function texIron() {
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

export function texWood() {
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
export function texFacade(seed, lit) {
  return tex(
    1024,
    (a, h, S, e) => {
      brickBase(a, h, S, 74, 30, BRICK, '#3d3a37');
      blot(a, S, 14, ['#0c0b0b', '#141010', '#8d877c'], 90, 330, '34');
      escorre(a, S, 12, '7,7,8', 0.34);
      semeia(seed);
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

export function texRoof() {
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
