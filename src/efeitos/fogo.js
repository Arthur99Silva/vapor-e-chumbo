// Fogo no chão e o tiro de sinal.
import * as THREE from 'three';
import {pick, rnd, TAU, V3} from '../nucleo/util.js';
import {G, P} from '../nucleo/estado.js';
import {matGun} from '../render/materiais.js';
import {Painter} from '../render/pintor.js';
import {scene} from '../render/cena.js';
import {snd} from '../audio/toca.js';
import {PA, PN, spark} from './particulas.js';
import {flash} from './tiros.js';
import {hurt} from '../atores/combate.js';

let sinalG = null;

export function tiroSinal(a, o, d) {
  if (!sinalG) {
    const p = new Painter();
    p.cyl(0.014, 0.014, 0.05, 'red', 0, 0, 0, 'z', 10).sph(0.02, [0xffd27a, 0, 0.5, 9], 0, 0, -0.03, 1, 1, 1, 10);
    sinalG = p.build();
  }
  const m = new THREE.Mesh(sinalG, matGun);
  scene.add(m);
  m.position.copy(o);
  m.quaternion.setFromUnitVectors(V3(0, 0, -1), d);
  G.proj.push({
    a,
    tipo: 'sinal',
    m,
    p: o.clone(),
    v: d.multiplyScalar(56).add(V3(0, 0.6, 0)),
    t: 3,
    w: V3(),
    fix: 0,
    gv: 6,
  });
}

export function fogoChao(p, a) {
  G.nuvem.push({p, a, r: 1.8, t: 4.5, k: 0.2, fogo: 1});
  flash(p.clone().setY(p.y + 0.4), 30);
  spark(p.x, p.y + 0.1, p.z, 18, 6);
  snd('chama', p, 1.1);
}

export function acende(v, a) {
  v.fogo = {t: 3.1, k: 0.3, a};
  snd('chama', v.pos, 0.9);
}

export function stepFogo(v, dt) {
  const f = v.fogo;
  if (!f) return;
  if (!v.alive || (v.isP && P.mech)) {
    v.fogo = null;
    return;
  }
  f.t -= dt;
  f.k -= dt;
  const p = v.pos,
    s = v.sz();
  if (!v.isP && Math.random() < dt * 60) {
    const a = rnd(TAU);
    PA.emit(
      p.x + Math.cos(a) * 0.22,
      p.y + rnd(0.3, 1.5) * s,
      p.z + Math.sin(a) * 0.22,
      rnd(-0.2, 0.2),
      rnd(1.2, 2.6),
      rnd(-0.2, 0.2),
      rnd(0.25, 0.5),
      rnd(0.35, 0.6),
      0.1,
      pick([0xff7a1e, 0xffb040, 0xff4a10]),
      2,
      0,
      1,
    );
  }
  if (!v.isP && Math.random() < dt * 14)
    PN.emit(p.x, p.y + 1.6 * s, p.z, rnd(-0.2, 0.2), 1.6, rnd(-0.2, 0.2), 1.2, 0.3, 1.2, 0x2b2420, 0.5, -0.4, 1);
  if (f.k <= 0) {
    f.k = 0.35;
    hurt(v, 12.5, f.a, 'sinal', {dir: V3(), dist: 0, dot: 1});
  }
  if (f.t <= 0) v.fogo = null;
}
