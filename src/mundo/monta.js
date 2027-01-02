// Desenha o mapa em uso, tira da cena o que estava lá e anima o que se move nele.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PI} from '../nucleo/util.ts';
import {MAPA, PLANTA} from '../regras/mapa.ts';
import {HX, HZ} from '../regras/medidas.ts';
import {blot, tex, toTex} from '../render/textura.js';
import {worldMat} from '../render/materiais.js';
import {AL_MAPA, comAlias} from '../render/paleta.ts';
import {apagaBrasa, cenario, scene, sky, skyMat} from '../render/cena.js';
import {makeEnv} from '../render/ambiente.js';
import {LUZES} from '../render/lampadas.js';
import {carregaLuz, empacota, esqueceLuz} from '../render/luz.js';
import {texBrick, texCobble, texFacade, texIron, texRoof, texWood} from './texturas.js';
import {montaBarris} from './barris.js';
import {TILE, WB} from './basicas.js';
import {montaProps} from './blocos.js';
import {cartL, montaCartazes} from './cartazes.js';
import {DESENHA} from './catalogo.js';
import {groundLayer} from './chao.js';
import {ENG, giraEng, montaEng} from './engrenagens.js';
import {montaFumaca, smokeS} from './fumaca.js';
import {montaHalos} from './halos.js';
import {buildMapImg} from './mapa.js';
import {tiraTorre} from './pecas/torre.js';
import {limpaPontos, movers, spinners} from './pontos.js';
import {montaVolantes} from './valvulas.js';

/** Material de cada textura de bloco, e o do chão. Os mesmos em todo mapa. */
const M = {};

/** Céu, reflexos e texturas: uma vez só. */
export async function preparaMundo(tick) {
  scene.add(sky);
  makeEnv();
  await tick(0.12);
  const T = {};
  T.cobble = texCobble();
  await tick(0.2);
  T.brick = texBrick();
  T.iron = texIron();
  await tick(0.32);
  T.wood = texWood();
  T.roof = texRoof();
  await tick(0.4);
  T.fac1 = texFacade(31, [0, 3]);
  await tick(0.5);
  T.fac2 = texFacade(57, [1]);
  await tick(0.58);
  T.stone = tex(
    256,
    (a, h, S) => {
      a.fillStyle = '#6e6b64';
      a.fillRect(0, 0, S, S);
      blot(a, S, 24, ['#3f3d39', '#86827a', '#232220'], 16, 80, '66');
      h.strokeStyle = '#333';
      h.lineWidth = 4;
      a.strokeStyle = '#33312e';
      a.lineWidth = 3;
      for (const c of [a, h]) {
        c.strokeRect(0, 0, S, S / 2);
        c.strokeRect(S / 2, S / 2, S, S / 2);
      }
    },
    2,
  );
  Object.assign(M, {
    brick: worldMat(T.brick),
    iron: worldMat(T.iron, {metalness: 0.3, roughness: 0.56}),
    wood: worldMat(T.wood, {roughness: 0.72}),
    roof: worldMat(T.roof, {metalness: 0.55, roughness: 0.58, noGrime: 1}),
    stone: worldMat(T.stone, {roughness: 0.9}),
    cobble: worldMat(T.cobble, {noGrime: 1, roughness: 0.56, luz: 2}),
    longe: new THREE.MeshStandardMaterial({color: 0x34383a, roughness: 1}),
  });
  for (const f of ['fac1', 'fac2']) {
    M[f] = worldMat(T[f], {
      emissiveMap: toTex(T[f].e, true),
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.9,
    });
    T[f].e = null;
  }
}

function blocos() {
  for (const k in WB) {
    const m = new THREE.Mesh(mergeGeometries(WB[k]), M[k]);
    m.castShadow = true;
    m.receiveShadow = true;
    m.material.shadowSide = THREE.DoubleSide;
    m.userData.wb = k;
    cenario.add(m);
  }
}

function chao() {
  const g = new THREE.PlaneGeometry(HX * 2 + 20, HZ * 2 + 20),
    u = g.attributes.uv,
    p = g.attributes.position;
  for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / TILE.cobble, p.getY(i) / TILE.cobble);
  const m = new THREE.Mesh(g, M.cobble);
  m.rotation.x = -PI / 2;
  m.userData.wb = 'cobble';
  m.receiveShadow = true;
  const longe = new THREE.Mesh(new THREE.CircleGeometry(190, 40), M.longe);
  longe.rotation.x = -PI / 2;
  longe.position.y = -0.1;
  cenario.add(m, longe);
}

/** Desenha o mapa que as regras estão usando (regras/mapa.ts). */
export async function montaMundo(tick = async () => {}) {
  comAlias(AL_MAPA, true, () => {
    for (const p of PLANTA) DESENHA[p.tipo]?.(p);
  });
  await tick(0.68);
  empacota();
  blocos();
  chao();
  montaProps();
  await tick(0.76);
  montaEng();
  montaVolantes();
  montaCartazes();
  await tick(0.82);
  groundLayer();
  montaBarris();
  montaHalos();
  montaFumaca();
  buildMapImg();
  await carregaLuz(MAPA.id);
  await tick(0.9);
}

/** Tira o mapa da cena e da placa de vídeo. */
export function desmontaMundo() {
  cenario.traverse(o => {
    if (o.isInstancedMesh) o.dispose();
    if (o.isSprite) o.material.dispose();
    else o.geometry?.dispose();
  });
  cenario.clear();
  for (const L of [WB, ENG]) for (const k in L) delete L[k];
  cartL.length = LUZES.length = 0;
  limpaPontos();
  tiraTorre();
  apagaBrasa();
  esqueceLuz();
}

export function animWorld(dt, t) {
  skyMat.uniforms.t.value = t;
  for (const [m, s] of spinners) m.rotation.z += s * dt;
  for (const f of movers) f(t, dt);
  giraEng(t);
  for (const s of smokeS) {
    const u = s.userData,
      k = (t * 0.045 + u.o) % 1;
    s.position.set(u.x + k * 9 + Math.sin(u.a + k * 5) * 0.8, u.y + k * 15 * (1 - k * 0.3), u.z - k * 4);
    const z = u.r * (1.6 + k * 9);
    s.scale.set(z, z, 1);
    s.material.opacity = Math.min(1, k * 8) * (1 - k) * 0.55;
    s.material.rotation = u.a + k * 1.6;
  }
}
