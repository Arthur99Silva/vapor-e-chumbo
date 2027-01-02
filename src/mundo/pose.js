// O lugar da peça que está sendo desenhada. Ela desenha nas próprias medidas; aqui as medidas viram pontos do mundo.
import * as THREE from 'three';
import {PI} from '../nucleo/util.ts';
import {luz} from '../render/lampadas.js';
import {cenario} from '../render/cena.js';
import {det, prop} from './pinceis.js';
import {brumas, chimneys, fogos, glows, grelhas, juntas, vents} from './pontos.js';

let pose = null;

/** Roda f com os pincéis na pose da peça: {giro, x, y, z}, de mapas/planta.ts. */
export function naPose(p, f) {
  if (!p.giro && !p.x && !p.y && !p.z) return f();
  pose = {...p, r: (p.giro * PI) / 180};
  for (const P of [prop, det]) P.push(p.x, p.y, p.z, 0, pose.r);
  f();
  for (const P of [prop, det]) P.pop();
  pose = null;
}

/** Direção da peça, no mundo. */
export const viraN = (x, z) =>
  !pose || !pose.giro ? [x, z] : pose.giro === 90 ? [z, -x] : pose.giro === 180 ? [-x, -z] : [-z, x];

/** Ponto da peça, no mundo. */
export function aoMundo(x, y, z) {
  if (!pose) return [x, y, z];
  const [a, b] = viraN(x, z);
  return [a + pose.x, y + pose.y, b + pose.z];
}

/** Põe na cena um objeto solto: o que gira, balança ou tem material próprio. */
export function poeNaCena(o) {
  if (!pose) return cenario.add(o);
  const g = new THREE.Group();
  g.position.set(pose.x, pose.y, pose.z);
  g.rotation.y = pose.r;
  g.add(o);
  cenario.add(g);
}

/** Lâmpada da luz calculada. Não aparece: quem desenha o bulbo é a peça, e o halo é o brilho(). */
export const lampada = (x, y, z, I, cor) => luz(...aoMundo(x, y, z), I, cor);
/** Halo de uma luz: tamanho e cor. */
export const brilho = (x, y, z, tam, cor) => glows.push([...aoMundo(x, y, z), tam, cor]);
/** Vapor que sobe o tempo todo. */
export const vapor = (x, y, z, tam, forca) => vents.push([...aoMundo(x, y, z), tam, forca]);
/** Coluna de fumaça de chaminé. */
export const fumaca = (x, y, z, r) => chimneys.push([...aoMundo(x, y, z), r]);
/** Junta que solta vapor em sopros, na direção dx, dy, dz. */
export function vaza(x, y, z, dx, dy, dz, cada, fase, forca) {
  const [a, b] = viraN(dx, dz);
  juntas.push([...aoMundo(x, y, z), a, dy, b, cada, fase, forca]);
}
/** Grelha de onde sai vapor mole, com o som dela. */
export function fumega(x, z) {
  const [a, , b] = aoMundo(x, 0, z);
  grelhas.push([a, b]);
}
/** Brasas que soltam fagulhas: raio em que elas nascem. */
export const brasa = (x, y, z, r) => fogos.push([...aoMundo(x, y, z), r]);

/** Bruma rasa em faixa (ao longo de x da peça, meio comprimento e meia largura) ou em roda (raio de dentro e de fora). */
export function brumaEmFaixa(x, z, meio, largo) {
  const [a, , b] = aoMundo(x, 0, z),
    deitada = !!pose && pose.giro % 180 === 90;
  brumas.push({x: a, z: b, meio, largo, deitada});
}
export function brumaEmRoda(x, z, r0, r1) {
  const [a, , b] = aoMundo(x, 0, z);
  brumas.push({x: a, z: b, r0, r1});
}
