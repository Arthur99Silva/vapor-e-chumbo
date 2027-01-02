// Cápsulas ejetadas.
import * as THREE from 'three';
import {lerp, PI, suave, V3} from '../nucleo/util.ts';
import {rnd} from '../nucleo/acaso.ts';
import {_qm, _v1, _v2, EIXO_X} from '../nucleo/rascunho.ts';
import {P} from '../regras/estado.ts';
import {dirOf} from '../regras/ator.ts';
import {matGun} from '../render/materiais.js';
import {Painter} from '../render/pintor.ts';
import {camera, vmCam, vmScene} from '../render/cena.js';
import {ARSENAL} from '../armas/ficha.ts';
import {debris} from '../efeitos/tiros.js';
import {vm} from './vm.js';

/* Cápsulas: saem da janela da própria arma, no espaço dela, e passam para o mundo quando já estão longe da mão. */
const CAPS = {L: [], geo: {}};
vm.capsulas = [];

function capsulaGeo(id) {
  if (CAPS.geo[id]) return CAPS.geo[id];
  const {r, l, s: c} = ARSENAL[id].capsula,
    p = new Painter();
  if (c)
    p.cyl(r, r, l * 0.74, c, 0, 0, -l * 0.13, 'z', 14).cyl(
      r * 1.04,
      r * 1.04,
      l * 0.26,
      'latao',
      0,
      0,
      l * 0.36,
      'z',
      14,
    );
  else
    p.cyl(r * 0.86, r, l * 0.18, 'latao', 0, 0, -l * 0.41, 'z', 12).cyl(
      r,
      r,
      l * 0.82,
      'latao',
      0,
      0,
      l * 0.09,
      'z',
      12,
    );
  p.cyl(r * 1.14, r * 1.14, l * 0.05, 'latao', 0, 0, l * 0.5, 'z', 14).cyl(
    r * 0.8,
    r * 0.8,
    0.0006,
    'soot',
    0,
    0,
    -l * 0.502,
    'z',
    10,
  );
  return (CAPS.geo[id] = p.build());
}

export function ejeta(n) {
  const v = vm.cur,
    {f, piv: N} = v,
    r = vm.root,
    E = f.pivos.eject,
    K = f.capsula;
  if (f.maquina) return capsula(n);
  const [ex, ey, ez] = E.sai || [1.7, 1.25, 0.35];
  r.updateMatrix();
  for (let i = 0; i < n; i++) {
    let c = CAPS.L.find(q => q.t <= 0);
    if (!c) {
      if (CAPS.L.length > 11) return;
      const m = new THREE.Mesh(CAPS.geo.x, matGun);
      m.frustumCulled = false;
      vmScene.add(m);
      vm.capsulas.push(m);
      CAPS.L.push((c = {m, p: V3(), v: V3(), w: V3(), q: new THREE.Quaternion(), t: 0}));
    }
    c.m.geometry = capsulaGeo(f.id);
    const s = (a, b) => a + rnd(-b, b);
    c.t = 0.42;
    if (N.hinge) {
      const lado = E.par ? (n > 1 && i ? E.par : -E.par) : 0;
      c.p
        .copy(N.eject.position)
        .add(_v1.set(lado, 0, 0.02))
        .applyAxisAngle(EIXO_X, N.hinge.rotation.x)
        .add(N.hinge.position);
      c.v.set(s(ex, 0.12), s(ey, 0.15), s(ez, 0.1));
      c.q.setFromAxisAngle(EIXO_X, N.hinge.rotation.x);
      c.w.set(s(-9, 3), s(0, 2), s(0, 3));
    } // da câmara aberta, com o cano
    else if (K.todas) {
      const a = N.coil.rotation.z + i * 1.047;
      c.p.copy(N.coil.position).add(_v1.set(Math.sin(a) * 0.0163, Math.cos(a) * 0.0163, 0.012));
      c.v.set(s(ex, 0.1), s(ey, 0.08), s(ez, 0.15));
      c.q.identity();
      c.w.set(s(0, 5), s(0, 3), 0);
      c.t = 0.5;
    } // de cada câmara do tambor
    else {
      c.p.copy(N.eject.position);
      c.v.set(s(ex, 0.25), s(ey, 0.2), s(ez, 0.15));
      c.q.identity();
      c.w.set(s(6, 5), s(-14, 5), s(4, 5));
    } // pela janela
    c.p.applyMatrix4(r.matrix);
    c.v.applyQuaternion(r.quaternion);
    c.q.premultiply(r.quaternion);
    c.m.visible = true;
  }
}

export function stepCapsulas(dt) {
  for (const c of CAPS.L) {
    if (c.t <= 0) continue;
    c.t -= dt;
    c.v.y -= 7.5 * dt;
    c.p.addScaledVector(c.v, dt);
    const w = c.w.length();
    if (w > 0.01) c.q.premultiply(_qm.setFromAxisAngle(_v1.copy(c.w).multiplyScalar(1 / w), w * dt));
    c.m.position.copy(c.p);
    c.m.quaternion.copy(c.q);
    if (c.t <= 0) {
      c.m.visible = false;
      const k = Math.tan((camera.fov * PI) / 360) / Math.tan((vmCam.fov * PI) / 360);
      _v1.set(c.p.x * k, c.p.y * k, Math.min(-0.25, c.p.z)).applyMatrix4(camera.matrixWorld);
      _v2.copy(c.v).applyQuaternion(camera.quaternion);
      debris('shell', _v1, _v2, 0.009, 2.5);
    }
  }
}

function capsula(n) {
  const e = camera.position,
    f = dirOf(P.yaw, P.pitch),
    r = V3(Math.cos(P.yaw), 0, -Math.sin(P.yaw)),
    k = suave(P.ads);
  for (let i = 0; i < n; i++)
    debris(
      'shell',
      e
        .clone()
        .addScaledVector(f, 0.5)
        .addScaledVector(r, lerp(0.16, 0.05, k))
        .add(V3(rnd(-0.02, 0.02), lerp(-0.12, -0.07, k), rnd(-0.02, 0.02))),
      r
        .clone()
        .multiplyScalar(n > 1 ? rnd(-0.5, 0.5) : rnd(1.6, 2.8))
        .add(V3(0, n > 1 ? rnd(0.2, 0.8) : rnd(1.4, 2.4), 0)),
      0.009,
      2.5,
    );
}
