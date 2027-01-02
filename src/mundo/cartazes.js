// Cartazes e placas: um atlas só, uma malha só.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {clamp, TAU} from '../nucleo/util.ts';
import {semeia} from '../nucleo/sorteio.js';
import {blot, cv, escorre, grain, toTex} from '../render/textura.js';
import {ligaLuz} from '../render/estilo.js';
import {cenario} from '../render/cena.js';
import {noPlano} from './arquitetura.js';
import {det} from './pinceis.js';
import {aoMundo, viraN} from './pose.js';

// Cartazes e placas: um atlas só, uma malha só.
export const cartL = [];

// Placa de metal presa na parede: chapa encostada, moldura e quatro parafusos sextavados.
export function chapaParede(k, x, y, z, nx, nz, w, h) {
  noPlano(det, x, y, z, nx, nz, p => {
    p.box(w + 0.05, h + 0.05, 0.05, 'iron', 0, 0, 0)
      .box(w + 0.05, 0.018, 0.012, 'gun', 0, h / 2 + 0.016, 0.029)
      .box(w + 0.05, 0.018, 0.012, 'gun', 0, -h / 2 - 0.016, 0.029)
      .box(0.018, h + 0.05, 0.012, 'gun', w / 2 + 0.016, 0, 0.029)
      .box(0.018, h + 0.05, 0.012, 'gun', -w / 2 - 0.016, 0, 0.029);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        p.cyl(0.021, 0.021, 0.01, 'gun', a * (w / 2 - 0.038), b * (h / 2 - 0.038), 0.031, 'z', 12).cyl(
          0.014,
          0.014,
          0.018,
          'steel',
          a * (w / 2 - 0.038),
          b * (h / 2 - 0.038),
          0.038,
          'z',
          6,
        );
  });
  cartaz(k, x + nx * 0.0265, y, z + nz * 0.0265, nx, nz, w, h);
}

export function cartaz(k, x, y, z, nx, nz, w, h, rz = 0) {
  cartL.push([k, ...aoMundo(x, y, z), ...viraN(nx, nz), w, h, rz]);
}

const CEL = [
  [0, 0, 256, 360],
  [256, 0, 256, 360],
  [512, 0, 256, 360],
  [768, 0, 256, 360],
  [0, 380, 640, 120],
  [0, 510, 640, 120],
  [660, 380, 200, 200],
  [0, 640, 640, 120],
  [0, 770, 640, 120],
  [660, 600, 340, 340],
  [0, 900, 640, 120],
  [0, 1030, 640, 240],
  [660, 950, 340, 100],
  [660, 1060, 340, 100],
  [660, 1170, 160, 100],
  [840, 1170, 160, 100],
  [872, 380, 142, 200],
];

// O atlas com todas as figuras.
function atlas() {
  const c = cv(1024, 1280),
    T = '"League Gothic","Arial Narrow",Impact,sans-serif',
    Z = '"Libre Franklin","Franklin Gothic Medium",Arial,sans-serif';
  c.fillStyle = '#4a4742';
  c.fillRect(0, 0, 1024, 1280);
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  // cada linha é esticada até a largura da folha, como tipo de madeira apertado na rama
  const lin = (t, x, y, w, h, col, fam = T, p = 400) => {
      c.fillStyle = col;
      c.font = `${p} ${h}px ${fam}`;
      const m = c.measureText(t).width;
      c.save();
      c.translate(x, y);
      c.scale(clamp(w / m, 0.6, 1.9), 1);
      c.fillText(t, 0, 0);
      c.restore();
    },
    fio = (x, y, w, col, e = 3) => {
      c.fillStyle = col;
      c.fillRect(x - w / 2, y, w, e);
    };
  const folha = (i, a) => {
    const [x, y, w, h] = CEL[i];
    c.fillStyle = a;
    c.fillRect(x, y, w, h);
    return x + w / 2;
  };
  const K = '#1d1b19',
    V = '#982a1a';
  let x = folha(0, '#b8ae98');
  lin('Help Wanted', x, 52, 214, 38, K);
  fio(x, 64, 214, K);
  lin('Boilermen', x, 142, 214, 88, V);
  lin('Stokers', x, 222, 214, 88, K);
  fio(x, 238, 214, K, 6);
  lin('half shifts, weekly pay', x, 270, 208, 20, K, Z, 600);
  lin('Ask for the Guild', x, 314, 214, 40, K);
  lin('at Gate 3', x, 344, 150, 24, K);
  x = folha(1, '#a79c86');
  lin('Sunday', x, 86, 214, 78, K);
  fio(x, 98, 214, K, 6);
  lin('Airship', x, 168, 214, 76, K);
  lin('Regatta', x, 248, 214, 90, V);
  fio(x, 262, 214, K);
  lin('noon, above the river', x, 292, 208, 20, K, Z, 600);
  lin('Free entry', x, 336, 214, 40, K);
  x = folha(2, '#8f8a7e');
  lin('Swallow', x, 106, 214, 104, K);
  lin('Oil', x, 204, 200, 104, K);
  fio(x, 220, 214, K, 8);
  lin('for bearings, shafts', x, 256, 208, 22, K, Z, 600);
  lin('and all machinery', x, 282, 208, 22, K, Z, 600);
  lin('Half-gallon tin', x, 332, 214, 38, V);
  x = folha(3, '#b3ab9a');
  lin('Lost', x, 92, 214, 86, K);
  lin('one automaton', x, 148, 214, 50, K);
  fio(x, 162, 214, K);
  lin('answers to', x, 192, 130, 22, K, Z, 600);
  lin('Sprocket', x, 262, 214, 78, V);
  fio(x, 278, 214, K);
  lin('Reward paid in coal', x, 322, 214, 40, K);
  lin('14 Dyke Street', x, 346, 150, 18, K, Z, 500);
  const placa = (i, t, a, b) => {
    const [q, w, l, h] = CEL[i];
    c.fillStyle = a;
    c.fillRect(q, w, l, h);
    c.strokeStyle = b;
    c.lineWidth = 4;
    c.strokeRect(q + 9, w + 9, l - 18, h - 18);
    lin(t, q + l / 2, w + h * 0.77, l - 74, 84, b);
  };
  placa(4, 'Boiler Yard', '#17322d', '#dcae58');
  placa(5, 'North Foundry', '#1b1c1d', '#dcae58');
  placa(7, 'Pump House', '#17322d', '#dcae58');
  placa(8, 'Departures', '#1b1c1d', '#dcae58');
  placa(10, 'Harrow Tunnel', '#17322d', '#dcae58');
  {
    const [q, w, l, h] = CEL[11],
      X = q + l / 2;
    c.fillStyle = '#cfcabb';
    c.fillRect(q, w, l, h);
    c.strokeStyle = V;
    c.lineWidth = 12;
    c.strokeRect(q + 14, w + 14, l - 28, h - 28);
    lin('Line closed', X, w + 138, 540, 128, V);
    lin('Roof fall ahead. Keep out.', X, w + 200, 500, 40, K, Z, 700);
  }
  {
    const [q, w, l, h] = CEL[6];
    c.fillStyle = '#b48f2c';
    c.fillRect(q, w, l, h);
    c.strokeStyle = '#1a1815';
    c.lineWidth = 9;
    c.strokeRect(q + 10, w + 10, l - 20, h - 20);
    c.fillStyle = '#1a1815';
    for (const k of [-1, 0, 1]) {
      c.beginPath();
      c.moveTo(q + 100 + k * 40 - 8, w + 112);
      c.bezierCurveTo(q + 100 + k * 40 - 30, w + 86, q + 100 + k * 40 + 22, w + 70, q + 100 + k * 40 - 2, w + 34);
      c.lineTo(q + 100 + k * 40 + 10, w + 34);
      c.bezierCurveTo(q + 100 + k * 40 + 36, w + 72, q + 100 + k * 40 - 14, w + 88, q + 100 + k * 40 + 6, w + 112);
      c.fill();
    }
    lin('Steam', q + 100, w + 176, 130, 58, '#1a1815');
  }
  {
    const [q, w, l] = CEL[9],
      X = q + l / 2,
      Y = w + l / 2;
    c.fillStyle = '#c9c5b8';
    c.beginPath();
    c.arc(X, Y, l / 2, 0, TAU);
    c.fill();
    c.fillStyle = '#1d1b19';
    for (let i = 0; i < 60; i++) {
      c.save();
      c.translate(X, Y);
      c.rotate((i / 60) * TAU);
      c.fillRect(-2, -156, i % 5 ? 3 : 7, i % 5 ? 10 : 24);
      c.restore();
    }
    c.save();
    c.translate(X, Y);
    c.rotate(-0.95);
    c.fillRect(-6, -92, 12, 104);
    c.rotate(2.2);
    c.fillRect(-4, -136, 8, 150);
    c.restore();
  }
  // placas industriais gastas: pressão, mãos, números e óleo
  {
    const chapa = (i, a, b) => {
      const [q, w, l, h] = CEL[i];
      c.fillStyle = a;
      c.fillRect(q, w, l, h);
      c.strokeStyle = b;
      c.lineWidth = 5;
      c.strokeRect(q + 7, w + 7, l - 14, h - 14);
      c.fillStyle = '#16130f';
      for (const x of [q + 17, q + l - 17])
        for (const y of [w + 17, w + h - 17]) {
          c.beginPath();
          c.arc(x, y, 4.5, 0, TAU);
          c.fill();
        }
      return [q + l / 2, w, l, h];
    };
    let [X, Y, l] = chapa(12, '#7d2a1c', '#d8c9a4');
    lin('High pressure', X, Y + 72, l - 70, 62, '#dccdaa');
    [X, Y, l] = chapa(13, '#b48f2c', '#1a1815');
    lin('Mind your hands', X, Y + 72, l - 70, 60, '#1a1815');
    [X, Y, l] = chapa(14, '#23302e', '#b9a77c');
    lin('No. 7', X, Y + 78, l - 60, 72, '#cdbd94');
    [X, Y, l] = chapa(15, '#23302e', '#b9a77c');
    lin('No. 12', X, Y + 78, l - 50, 72, '#cdbd94');
    [X, Y, l] = chapa(16, '#2b2622', '#a86a34');
    lin('Lamp', X, Y + 84, l - 44, 58, '#c9853f');
    lin('oil', X, Y + 158, l - 60, 72, '#c9853f');
  }
  c.globalAlpha = 1;
  semeia(31);
  blot(c, 1024, 70, ['#14110e', '#4c4134', '#8f887a'], 20, 130, '34');
  escorre(c, 1024, 16, '16,14,12', 0.3);
  grain(c, 22);
  return toTex(c.c, true);
}

function papel() {
  const m = new THREE.MeshStandardMaterial({
    map: atlas(),
    roughness: 0.82,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  m.onBeforeCompile = s => ligaLuz(s, 0);
  return m;
}

let mat = null;

export function montaCartazes() {
  mat ||= papel();
  if (!cartL.length) return;
  const G0 = cartL.map(([k, x, y, z, nx, nz, w, h, rz]) => {
    const g = k === 9 ? new THREE.CircleGeometry(w / 2, 40) : new THREE.PlaneGeometry(w, h),
      u = g.attributes.uv,
      [a, b, l, t] = CEL[k];
    for (let i = 0; i < u.count; i++) u.setXY(i, (a + u.getX(i) * l) / 1024, 1 - (b + (1 - u.getY(i)) * t) / 1280);
    g.rotateZ(rz);
    g.rotateY(Math.atan2(nx, nz));
    g.translate(x, y, z);
    return g;
  });
  const m = new THREE.Mesh(mergeGeometries(G0), mat);
  m.receiveShadow = true;
  cenario.add(m);
}
