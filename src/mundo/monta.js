// Monta o mundo inteiro e anima o que se move nele.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PI} from '../nucleo/util.ts';
import {HX, HZ} from '../regras/medidas.ts';
import {blot, tex, toTex} from '../render/textura.js';
import {worldMat} from '../render/materiais.js';
import {scene, sky, skyMat} from '../render/cena.js';
import {makeEnv} from '../render/ambiente.js';
import {carregaLuz, empacota} from '../render/luz.js';
import {texBrick, texCobble, texFacade, texIron, texRoof, texWood} from './texturas.js';
import {movers, spinners} from './pontos.js';
import {TILE, WB} from './pecas.js';
import {montaBarris} from './barris.js';
import {montaHalos} from './halos.js';
import {montaFumaca, smokeS} from './fumaca.js';
import {buildMap} from './patio.js';
import {groundLayer} from './chao.js';
import {giraEng, montaEng} from './engrenagens.js';
import {montaVolantes} from './valvulas.js';
import {montaCartazes} from './cartazes.js';
import {montaProps} from './blocos.js';

export async function buildWorld(tick) {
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
  const st = tex(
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
  T.stone = st;
  buildMap();
  await tick(0.68);
  empacota();
  const M = {
    brick: worldMat(T.brick),
    iron: worldMat(T.iron, {metalness: 0.3, roughness: 0.56}),
    wood: worldMat(T.wood, {roughness: 0.72}),
    roof: worldMat(T.roof, {metalness: 0.55, roughness: 0.58, noGrime: 1}),
    stone: worldMat(T.stone, {roughness: 0.9}),
  };
  for (const f of ['fac1', 'fac2'])
    M[f] = worldMat(T[f], {
      emissiveMap: toTex(T[f].e, true),
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.9,
    });
  for (const k in WB)
    if (Array.isArray(WB[k])) {
      const m = new THREE.Mesh(mergeGeometries(WB[k]), M[k]);
      m.castShadow = true;
      m.receiveShadow = true;
      m.material.shadowSide = THREE.DoubleSide;
      m.userData.wb = k;
      scene.add(m);
    }
  const gt = T.cobble;
  const gm = worldMat(gt, {noGrime: 1, roughness: 0.56, luz: 2});
  const G = new THREE.PlaneGeometry(HX * 2 + 20, HZ * 2 + 20),
    u = G.attributes.uv,
    p = G.attributes.position;
  for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / TILE.cobble, p.getY(i) / TILE.cobble);
  const ground = new THREE.Mesh(G, gm);
  ground.rotation.x = -PI / 2;
  ground.userData.wb = 'cobble';
  ground.receiveShadow = true;
  scene.add(ground);
  const far = new THREE.Mesh(
    new THREE.CircleGeometry(190, 40),
    new THREE.MeshStandardMaterial({color: 0x34383a, roughness: 1}),
  );
  far.rotation.x = -PI / 2;
  far.position.y = -0.1;
  scene.add(far);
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
  await carregaLuz();
  T.fac1.e = T.fac2.e = null;
  await tick(0.9);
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
