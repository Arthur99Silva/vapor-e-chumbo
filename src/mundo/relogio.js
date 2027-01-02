// Torre do relógio.
import * as THREE from 'three';
import {TAU} from '../nucleo/util.js';
import {cv, toTex} from '../render/textura.js';
import {matProp} from '../render/materiais.js';
import {Painter} from '../render/pintor.js';
import {scene} from '../render/cena.js';
import {glows} from './pontos.js';
import {prop, tb} from './pecas.js';

export let clockHands = null,
  bellMesh = null;

export function clockTower() {
  const X = 0,
    Z = -43;
  tb('brick', X - 5, 0, Z - 5, X + 5, 30, Z + 5, 0);
  for (const y of [9, 18, 21.4]) tb('stone', X - 5.4, y, Z - 5.4, X + 5.4, y + 0.7, Z + 5.4, 0);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      tb('stone', X + a * 5.2 - 0.5, 0, Z + b * 5.2 - 0.5, X + a * 5.2 + 0.5, 31, Z + b * 5.2 + 0.5, 0);
      prop.lathe(
        [
          [0.9, 0],
          [0.7, 0.4],
          [0.5, 1.6],
          [0.1, 3.6],
          [0.06, 4.6],
        ],
        'patina',
        X + a * 5.2,
        31,
        Z + b * 5.2,
        'y',
        10,
      );
    }
  tb('stone', X - 6, 30, Z - 6, X + 6, 31, Z + 6, 0);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) tb('stone', X + a * 4 - 0.6, 31, Z + b * 4 - 0.6, X + a * 4 + 0.6, 36, Z + b * 4 + 0.6, 0);
  tb('stone', X - 5, 36, Z - 5, X + 5, 36.8, Z + 5, 0);
  prop.lathe(
    [
      [6.2, 0],
      [5, 1.4],
      [3, 4.6],
      [1.5, 7.4],
      [1.2, 8],
      [1.4, 8.4],
      [0.5, 10],
      [0.12, 13],
      [0.06, 16],
    ],
    'patina',
    X,
    36.8,
    Z,
    'y',
    4,
  );
  const b = new Painter();
  b.lathe(
    [
      [0, 2.6],
      [0.7, 2.5],
      [1, 1.9],
      [1.2, 0.8],
      [1.7, 0.1],
      [1.75, 0],
      [1.6, 0],
      [1, 0.9],
    ],
    'brass',
    0,
    -2.6,
    0,
    'y',
    24,
  )
    .sph(0.34, 'iron', 0, -2.6, 0)
    .cyl(0.07, 0.07, 2.5, 'iron', 0, -1.3, 0, 'y', 8);
  prop.cyl(0.16, 0.16, 0.7, 'iron', X, 35.8, Z, 'y', 10).cyl(0.34, 0.4, 0.2, 'iron', X, 35.95, Z, 'y', 12);
  bellMesh = b.mesh();
  bellMesh.position.set(X, 35.6, Z);
  scene.add(bellMesh);
  const S = 512,
    c = cv(S),
    g = c.createRadialGradient(256, 256, 30, 256, 256, 256);
  g.addColorStop(0, '#fbeecb');
  g.addColorStop(1, '#e2bd78');
  c.fillStyle = g;
  c.arc(256, 256, 256, 0, TAU);
  c.fill();
  c.strokeStyle = '#2a1a0c';
  c.lineWidth = 7;
  for (const r of [246, 176]) {
    c.beginPath();
    c.arc(256, 256, r, 0, TAU);
    c.stroke();
  }
  c.fillStyle = '#2a1a0c';
  c.font = '700 50px Georgia,serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => {
    c.save();
    c.translate(256, 256);
    c.rotate((i / 12) * TAU);
    c.fillText(t, 0, -210);
    c.restore();
  });
  for (let i = 0; i < 60; i++) {
    c.save();
    c.translate(256, 256);
    c.rotate((i / 60) * TAU);
    c.fillRect(-2, -176, 4, 12);
    c.restore();
  }
  const t = toTex(c.c, true),
    face = new THREE.Mesh(
      new THREE.CircleGeometry(3.7, 40),
      new THREE.MeshBasicMaterial({map: t, color: new THREE.Color(1.35, 1.16, 0.84), fog: false}),
    );
  face.position.set(X, 25.8, Z + 5.12);
  scene.add(face);
  prop.tor(3.85, 0.28, 'latao', X, 25.8, Z + 5.15, 'z', TAU, 40);
  clockHands = [2.1, 3].map((l, i) => {
    const p = new Painter();
    p.box(i ? 0.2 : 0.32, l, 0.08, 'black', 0, l / 2 - 0.3, 0).sph(0.3, 'brass', 0, 0, 0.05);
    const m = p.mesh(matProp, false);
    m.position.set(X, 25.8, Z + 5.3 + i * 0.08);
    scene.add(m);
    return m;
  });
  glows.push([X, 25.8, Z + 6, 10, 0x7a5424]);
}
