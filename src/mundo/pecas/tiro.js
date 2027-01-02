// Campo de tiro: alvos de chapa, quadro de agrupamento, balcão e marcas de distância.
import * as THREE from 'three';
import {TAU} from '../../nucleo/util.ts';
import {ligaLuz} from '../../render/estilo.js';
import {cv, toTex} from '../../render/textura.js';
import {det, prop} from '../pinceis.js';
import {poeNaCena} from '../pose.js';

export function alvoDeChapa() {
  prop
    .box(0.48, 0.73, 0.04, 'cal', 0, 1.085, 0)
    .box(0.2, 0.29, 0.04, 'cal', 0, 1.595, 0)
    .box(0.06, 0.66, 0.05, 'iron', 0, 0.4, -0.03)
    .box(0.6, 0.12, 0.32, 'iron', 0, 0.06, 0)
    .limb([0, 0.1, -0.14], [0, 0.8, -0.035], 0.022, 0.022, 'gun', 7);
  // zonas de dano: cabeça e tronco
  det.tor(0.07, 0.006, 'red', 0, 1.6, 0.021, 'z', TAU, 22).tor(0.13, 0.007, 'red', 0, 1.2, 0.021, 'z', TAU, 28);
  det.cyl(0.02, 0.02, 0.004, 'red', 0, 1.2, 0.021, 'z', 12);
  for (const x of [-0.2, 0.2]) for (const y of [0.78, 1.39]) det.sph(0.014, 'steel', x, y, 0.021, 1, 1, 0.5, 6);
}

export function painelDeAgrupamento() {
  prop.box(3, 3, 0.05, 'cal', 0, 1.8, -0.025);
  for (const x of [-1.54, 1.54]) prop.box(0.1, 3.4, 0.12, 'woodD', x, 1.7, -0.03);
  prop.box(3.2, 0.1, 0.12, 'woodD', 0, 3.36, -0.03).box(3.2, 0.1, 0.12, 'woodD', 0, 0.26, -0.03);
  for (const x of [-1.2, 1.2]) prop.limb([x, 2.6, -0.06], [x, 0, -1.1], 0.05, 0.05, 'woodD', 8);
  // um risco a cada 25 cm; a cada metro, um mais grosso
  for (let i = -5; i <= 5; i++) {
    const l = i % 4 ? 0.006 : 0.016;
    det.box(l, 2.98, 0.004, i % 4 ? 'iron' : 'soot', i * 0.25, 1.8, 0.001);
    det.box(2.98, l, 0.004, i % 4 ? 'iron' : 'soot', 0, 1.8 + i * 0.25, 0.001);
  }
  det.cyl(0.05, 0.05, 0.006, 'red', 0, 1.8, 0.002, 'z', 20);
}

// Ferragem do balcão; o tijolo e o tampo estão no corpo da peça.
export function bancada({comp}) {
  for (const k of [-1, 1]) prop.box(0.12, 0.94, 0.5, 'iron', (k * comp) / 2, 0.47, 0);
  det.box(comp + 0.22, 0.03, 0.03, 'brassD', 0, 0.96, 0.33).box(comp + 0.22, 0.03, 0.03, 'brassD', 0, 0.96, -0.33);
}

/* ───── Distâncias ───── */

const NUMEROS = [10, 20, 30, 40, 50, 60, 70, 80];
let placa = null;

// Uma folha só com todos os números, de dez em dez metros.
function folha() {
  const c = cv(1024, 128);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '400 104px "League Gothic","Arial Narrow",Impact,sans-serif';
  NUMEROS.forEach((n, i) => {
    c.fillStyle = '#17322d';
    c.fillRect(i * 128, 0, 128, 128);
    c.strokeStyle = c.fillStyle = '#dcae58';
    c.lineWidth = 4;
    c.strokeRect(i * 128 + 7, 7, 114, 114);
    c.fillText(n, i * 128 + 64, 70);
  });
  const m = new THREE.MeshStandardMaterial({map: toTex(c.c, true), roughness: 0.7});
  m.onBeforeCompile = s => ligaLuz(s, 0);
  return m;
}

export function marcaDeDistancia({metros, comp}) {
  prop.box(comp, 0.02, 0.1, 'cal', comp / 2, 0.01, 0);
  prop.cyl(0.03, 0.03, 1.5, 'gun', 0, 0.75, -0.02, 'y', 8).rb(0.64, 0.64, 0.03, 'iron', 0, 1.6, 0, 0, 0, 0, 0.01);
  placa ||= folha();
  const g = new THREE.PlaneGeometry(0.58, 0.58),
    u = g.attributes.uv,
    i = NUMEROS.indexOf(metros);
  for (let k = 0; k < u.count; k++) u.setX(k, (i + u.getX(k)) / NUMEROS.length);
  const m = new THREE.Mesh(g, placa);
  m.position.set(0, 1.6, 0.017);
  m.receiveShadow = true;
  poeNaCena(m);
}
