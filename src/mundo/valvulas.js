// Válvulas de alívio: um tiro solta o jato.
import * as THREE from 'three';
import {clamp, rnd, TAU, V3} from '../nucleo/util.js';
import {_m4, _q, _up, _v1, _v2} from '../nucleo/rascunho.js';
import {G} from '../nucleo/estado.js';
import {matProp} from '../render/materiais.js';
import {Painter} from '../render/pintor.js';
import {scene} from '../render/cena.js';
import {addBox} from './colisao.js';
import {prop} from './pecas.js';
import {_ez, det, VALV, ZE} from './engrenagens.js';
import {chapaParede} from './cartazes.js';
import {snd} from '../audio/toca.js';
import {PN, spark} from '../efeitos/particulas.js';
import {hud} from '../ui/hud.js';

// Volante de registro (roda vermelha com raios), virado para a direção n.
export function volante(P, r, x, y, z, nx, nz, s = 'iron') {
  P.push(x, y, z, 0, Math.atan2(nx, nz));
  P.tor(r, r * 0.13, s, 0, 0, 0, 'z', TAU, 22)
    .cyl(r * 0.2, r * 0.24, r * 0.3, 'brass', 0, 0, 0, 'z', 12)
    .cyl(r * 0.07, r * 0.07, r * 0.9, 'steel', 0, 0, -r * 0.4, 'z', 8);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    P.limb([0, 0, 0], [Math.cos(a) * r, Math.sin(a) * r, 0], r * 0.075, r * 0.06, s, 6);
  }
  P.pop();
}

let volM = null;

/* Válvula de alívio: um tiro nela solta um jato por 7 s. Queima e cega o time adversário de quem abriu. */
export function valvula(x, z, nx, nz, y = 0, baixa = 0) {
  // latão e vermelho de verdade: precisa ser vista de longe
  const i = VALV.length,
    cx = x + nx * 0.24,
    cz = z + nz * 0.24,
    tx = -nz,
    tz = nx;
  prop
    .cyl(0.085, 0.085, 1.5, 'cobre', cx, y + 0.75, cz, 'y', 14)
    .cyl(0.13, 0.13, 0.07, 'brassD', cx, y + 0.1, cz, 'y', 14)
    .cyl(0.13, 0.13, 0.07, 'brassD', cx, y + 1.32, cz, 'y', 14)
    .sph(0.135, 'latao', cx, y + 0.86, cz, 1, 1.05, 1, 16)
    .dome(0.09, 'latao', cx, y + 1.5, cz, 1);
  if (baixa)
    prop
      .tube(
        [
          [cx, y + 1.42, cz],
          [x + nx * 0.02, y + 1.42, z + nz * 0.02],
          [x - nx * 0.2, y + 1.36, z - nz * 0.2],
          [x - nx * 0.24, y + baixa - 0.02, z - nz * 0.24],
        ],
        0.07,
        'cobre',
        14,
        10,
      )
      .cyl(0.13, 0.14, 0.05, 'brassD', x - nx * 0.24, y + baixa + 0.03, z - nz * 0.24, 'y', 14);
  else
    prop
      .limb([cx, y + 1.42, cz], [x - nx * 0.05, y + 1.42, z - nz * 0.05], 0.07, 0.07, 'cobre', 12)
      .cyl(0.12, 0.12, 0.03, 'brassD', x + nx * 0.015, y + 1.42, z + nz * 0.015, nx ? 'x' : 'z', 14);
  prop.limb([cx, y + 0.42, cz], [cx + nx * 0.22, y + 0.42, cz + nz * 0.22], 0.06, 0.1, 'latao', 14);
  for (const k of [-1, 1])
    det
      .sph(0.02, 'steel', cx + tx * 0.1 * k, y + 1.36, cz + tz * 0.1 * k, 1, 1, 1, 6)
      .sph(0.02, 'steel', cx + tx * 0.1 * k, y + 0.14, cz + tz * 0.1 * k, 1, 1, 1, 6);
  for (let k = 0; k < 4; k++)
    det.cyl(0.0885, 0.0885, 0.05, k % 2 ? 'red' : 'enamel', cx, y + 0.5 + k * 0.05, cz, 'y', 14);
  det
    .push(cx + nx * 0.02 + tx * 0.24, y + 1.34, cz + nz * 0.02 + tz * 0.24, 0, Math.atan2(nx, nz))
    .medidor(0.085)
    .pop()
    .limb([cx, y + 1.34, cz], [cx + tx * 0.24, y + 1.34, cz + tz * 0.24], 0.022, 0.022, 'brass', 8);
  const c = addBox(cx - 0.17, y + 0.1, cz - 0.17, cx + 0.17, y + 1.55, cz + 0.17, 'metal');
  c.valv = i;
  VALV.push({
    x: cx + nx * 0.2,
    y: y + 0.86,
    z: cz + nz * 0.2,
    jx: cx + nx * 0.3,
    jy: y + 0.42,
    jz: cz + nz * 0.3,
    nx,
    nz,
    py: y,
    t: 0,
    pr: -99,
    a: 0,
  });
  chapaParede(6, x - tx * 0.58, baixa ? y + 0.5 : y + 1.5, z - tz * 0.58, nx, nz, 0.5, 0.5);
}

export function montaVolantes() {
  const p = new Painter();
  volante(p, 0.2, 0, 0, 0, 0, 1, 'red');
  volM = new THREE.InstancedMesh(p.build(), matProp, VALV.length);
  volM.castShadow = true;
  volM.frustumCulled = false;
  scene.add(volM);
  giraVolantes(true);
}

function giraVolantes(f) {
  let m = f;
  for (const v of VALV) if (v.t > 0) m = true;
  if (!m) return;
  VALV.forEach((v, i) => {
    _q.setFromAxisAngle(_up, Math.atan2(v.nx, v.nz)).multiply(_ez.setFromAxisAngle(ZE, v.a));
    _m4.compose(_v1.set(v.x, v.y, v.z), _q, _v2.set(1, 1, 1));
    volM.setMatrixAt(i, _m4);
  });
  volM.instanceMatrix.needsUpdate = true;
}

export function abreValvula(i, a) {
  const v = VALV[i];
  if (!v || v.t > 0 || G.t < v.pr || !a || G.estado !== 'jogo') return;
  v.t = 7;
  v.pr = G.t + 20;
  G.nuvem.push({
    p: V3(v.jx + v.nx * 1.7, v.py, v.jz + v.nz * 1.7),
    a,
    r: 2.9,
    t: 7,
    k: 0.25,
    dano: 11,
    wid: 'valvula',
    v,
  });
  snd('valvula', V3(v.x, v.y, v.z), 1.3);
  snd('encaixe', V3(v.x, v.y, v.z), 1);
  spark(v.x, v.y, v.z, 10, 4);
  if (a.isP) hud.nota('Valve open: the jet burns and blinds enemies');
}

export function stepValvulas(dt) {
  for (const v of VALV) {
    if (v.t <= 0) continue;
    v.t -= dt;
    v.a += dt * 9 * clamp(v.t - 5, 0, 1);
    if (Math.random() < dt * 70) {
      const s = rnd(4, 8);
      PN.emit(
        v.jx,
        v.jy,
        v.jz,
        v.nx * s + rnd(-0.8, 0.8),
        rnd(-0.1, 1.3),
        v.nz * s + rnd(-0.8, 0.8),
        rnd(0.6, 1.2),
        0.16,
        rnd(1.3, 2.4),
        0xf6f0e4,
        0.62,
        -0.5,
        1.9,
      );
    }
    v.s = (v.s || 0) - dt;
    if (v.s <= 0) {
      v.s = 1.6;
      if (v.t > 1.5) snd('chiado', V3(v.jx, v.jy, v.jz), 1.2);
    }
  }
  giraVolantes(false);
}
