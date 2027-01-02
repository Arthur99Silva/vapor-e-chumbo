// Traçantes, marcas, destroços, clarões e explosões.
import * as THREE from 'three';
import {clamp, PI, TAU, V3} from '../nucleo/util.ts';
import {pick, rnd} from '../nucleo/acaso.ts';
import {_e, _m4, _q} from '../nucleo/rascunho.ts';
import {HIT, ray} from '../regras/colisao.ts';
import {cv, toTex} from '../render/textura.js';
import {matProp} from '../render/materiais.js';
import {Painter} from '../render/pintor.ts';
import {MAPA} from '../regras/mapa.ts';
import {camera, flashL, scene} from '../render/cena.js';
import {snd, somBala, somCapsula} from '../audio/toca.js';
import {carregaSons} from '../audio/motor.js';
import {criaParticulas, PA, PN, spark} from './particulas.js';
import {clima, criaBruma, PB} from './ar.js';

export const POOL = {};

export function initFx() {
  carregaSons();
  criaParticulas();
  criaBruma();
  const tr = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.5, 0.12, 1, 5).rotateX(PI / 2),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
    90,
  );
  for (let i = 0; i < 90; i++) tr.setColorAt(i, COR_TR);
  POOL.tr = {m: tr, a: Array.from({length: 90}, () => ({l: 0})), i: 0};
  const h = cv(64),
    g = h.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(8,6,5,1)');
  g.addColorStop(0.3, 'rgba(14,11,9,.95)');
  g.addColorStop(0.42, 'rgba(150,135,110,.4)');
  g.addColorStop(1, 'rgba(20,15,10,0)');
  h.fillStyle = g;
  h.fillRect(0, 0, 64, 64);
  const dc = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: toTex(h.c, true),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    }),
    160,
  );
  POOL.dc = {m: dc, i: 0};
  const mk = (geo, n, mat = matProp) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    m.castShadow = true;
    return {
      m,
      i: 0,
      a: Array.from({length: n}, () => ({l: 0, p: V3(), v: V3(), q: new THREE.Quaternion(), w: V3(), s: 1})),
    };
  };
  const gp = new Painter();
  gp.gear(1, 11, 0.22, 'brass', 0, 0, 0, 'z', 0.3, 4);
  POOL.gear = mk(gp.build(), 110);
  const sp = new Painter();
  sp.cyl(0.5, 0.5, 2.6, 'latao', 0, 0, 0, 'y', 8).cyl(0.56, 0.56, 0.2, 'latao', 0, -1.3, 0, 'y', 8);
  POOL.shell = mk(sp.build(), 46);
  for (const k in POOL) {
    const m = POOL[k].m;
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(35048);
    clearInst(m);
    scene.add(m);
  }
  const pr = new Painter();
  pr.cyl(0.0035, 0.0022, 0.13, 'steel', 0, 0, 0.02, 'z', 6).cyl(0.0085, 0.0085, 0.004, 'steel', 0, 0, -0.045, 'z', 8);
  POOL.prego = {m: new THREE.InstancedMesh(pr.build(), matProp, 120), i: 0};
  clearInst(POOL.prego.m);
  POOL.prego.m.frustumCulled = false;
  scene.add(POOL.prego.m);
  const bolt = new THREE.BufferGeometry();
  bolt.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24 * 40 * 3), 3).setUsage(35048));
  POOL.bolt = {
    m: new THREE.LineSegments(
      bolt,
      new THREE.LineBasicMaterial({
        color: new THREE.Color(2.5, 6, 8),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    ),
    a: [],
    i: 0,
  };
  POOL.bolt.m.frustumCulled = false;
  scene.add(POOL.bolt.m);
}

export function clearInst(m) {
  _m4.makeScale(0, 0, 0);
  for (let i = 0; i < m.count; i++) m.setMatrixAt(i, _m4);
  m.instanceMatrix.needsUpdate = true;
}

const COR_TR = new THREE.Color(4, 2.5, 1);
export const COR_MAG = new THREE.Color(8, 0.55, 0.3);

export function tracer(a, b, w = 0.022, sp = 190, cor = COR_TR) {
  const P = POOL.tr,
    t = P.a[(P.i = (P.i + 1) % P.a.length)];
  P.m.setColorAt(P.i, cor);
  P.m.instanceColor.needsUpdate = true;
  t.fx = 0;
  t.a = a.clone();
  t.d = b.clone().sub(a);
  t.L = t.d.length();
  if (t.L < 2) return;
  t.d.normalize();
  t.x = 0;
  t.w = w;
  t.sp = sp;
  t.l = 1;
}

export function bolt(a, b, amp = 0.22) {
  const P = POOL.bolt;
  for (let k = 0; k < 2; k++) P.a.push({a: a.clone(), b: b.clone(), amp: amp * (k + 1), l: 0.16});
  if (P.a.length > 22) P.a.splice(0, P.a.length - 22);
}

// Feixe parado que afina até sumir.
export function feixe(a, b, w, dur, cor) {
  tracer(a, b, w, 1, cor);
  const t = POOL.tr.a[POOL.tr.i];
  if (t.L >= 2) t.fx = t.l = dur;
}

// Rastro do Fuzil Magneto: espiral de faíscas vermelhas em volta do feixe.
export function rastro(a, b) {
  const d = b.clone().sub(a),
    L = d.length();
  if (L < 1) return;
  d.normalize();
  const u = V3(-d.z, 0, d.x).normalize(),
    v = u.clone().cross(d),
    k = Math.min(150, (L * 7) | 0);
  for (let i = 0; i < k; i++) {
    const t = ((i + Math.random()) / k) * L,
      g = t * 2.4,
      r = 0.06,
      c = Math.cos(g),
      s = Math.sin(g),
      x = u.x * c + v.x * s,
      y = u.y * c + v.y * s,
      z = u.z * c + v.z * s;
    PA.emit(
      a.x + d.x * t + x * r,
      a.y + d.y * t + y * r,
      a.z + d.z * t + z * r,
      x * 0.3,
      y * 0.3,
      z * 0.3,
      rnd(0.4, 0.72),
      0.065,
      0.008,
      i % 4 ? 0xff2614 : 0xff9a78,
      1.5,
      0,
      1,
    );
  }
}

function decal(p, n, s = 0.09) {
  const P = POOL.dc;
  P.i = (P.i + 1) % P.m.count;
  _q.setFromUnitVectors(V3(0, 0, 1), n);
  _m4.compose(p.clone().addScaledVector(n, 0.012), _q, V3(s, s, s));
  P.m.setMatrixAt(P.i, _m4);
  P.m.instanceMatrix.needsUpdate = true;
}

export function crava(p, d) {
  const P = POOL.prego;
  P.i = (P.i + 1) % P.m.count;
  _q.setFromUnitVectors(V3(0, 0, 1), d);
  _m4.compose(p, _q, V3(1, 1, 1));
  P.m.setMatrixAt(P.i, _m4);
  P.m.instanceMatrix.needsUpdate = true;
} // pregos ficam cravados na parede

export function debris(k, p, v, s, life = 5) {
  const P = POOL[k],
    d = P.a[(P.i = (P.i + 1) % P.a.length)];
  d.p.copy(p);
  d.v.copy(v);
  d.w.set(rnd(-14, 14), rnd(-14, 14), rnd(-14, 14));
  d.q.random();
  d.s = s;
  d.l = life;
  d.c = 0;
}

export function gears(p, n, sp) {
  for (let i = 0; i < n; i++)
    debris('gear', p, V3(rnd(-sp, sp), rnd(sp * 0.3, sp * 1.1), rnd(-sp, sp)), rnd(0.035, 0.11), rnd(3, 6));
}

export function stepFx(dt) {
  PA.step(dt);
  PN.step(dt);
  clima(dt);
  PB.step(dt);
  const T = POOL.tr;
  for (let i = 0; i < T.a.length; i++) {
    const t = T.a[i];
    if (t.l <= 0) continue;
    if (t.fx) {
      t.l -= dt;
      const k = Math.max(0, t.l / t.fx) ** 1.5 * t.w;
      _m4.compose(
        t.a.clone().addScaledVector(t.d, t.L / 2),
        _q.setFromUnitVectors(V3(0, 0, 1), t.d),
        V3(k, k, k ? t.L : 0),
      );
      T.m.setMatrixAt(i, _m4);
      continue;
    }
    t.x += t.sp * dt;
    const e = Math.min(t.x, t.L),
      s = Math.max(0, t.x - 6.5);
    if (s >= t.L) {
      t.l = 0;
      _m4.makeScale(0, 0, 0);
    } else {
      const m = (e + s) / 2;
      _m4.compose(
        t.a.clone().addScaledVector(t.d, m),
        _q.setFromUnitVectors(V3(0, 0, 1), t.d),
        V3(t.w, t.w, Math.max(0.01, e - s)),
      );
    }
    T.m.setMatrixAt(i, _m4);
  }
  T.m.instanceMatrix.needsUpdate = true;
  for (const k of ['gear', 'shell']) {
    const P = POOL[k];
    for (let i = 0; i < P.a.length; i++) {
      const d = P.a[i];
      if (d.l <= 0) continue;
      d.l -= dt;
      if (d.v.lengthSq() > 0.002) {
        d.v.y -= 16 * dt;
        const sp = d.v.length() * dt;
        if (sp > 1e-4) {
          const n = d.v.clone().normalize(),
            h = ray(d.p.x, d.p.y, d.p.z, n.x, n.y, n.z, sp + 0.03);
          if (HIT.c && h < sp + 0.03) {
            d.p.addScaledVector(n, Math.max(0, h - 0.03));
            const vn = d.v.x * HIT.nx + d.v.y * HIT.ny + d.v.z * HIT.nz;
            if (k === 'shell') somCapsula(d, -vn);
            d.v.x -= 1.45 * vn * HIT.nx;
            d.v.y -= 1.45 * vn * HIT.ny;
            d.v.z -= 1.45 * vn * HIT.nz;
            d.v.multiplyScalar(0.62);
            d.w.multiplyScalar(0.6);
            if (d.v.length() < 0.5 && HIT.ny > 0.5) d.v.set(0, 0, 0);
          } else d.p.addScaledVector(d.v, dt);
        }
        _q.setFromEuler(_e.set(d.w.x * dt, d.w.y * dt, d.w.z * dt));
        d.q.premultiply(_q);
      }
      const s = d.l <= 0 ? 0 : d.s * Math.min(1, d.l * 2);
      _m4.compose(d.p, d.q, V3(s, s, s));
      P.m.setMatrixAt(i, _m4);
    }
    P.m.instanceMatrix.needsUpdate = true;
  }
  const B = POOL.bolt,
    a = B.m.geometry.attributes.position;
  let n = 0;
  B.a = B.a.filter(b => (b.l -= dt) > 0);
  for (const b of B.a) {
    const L = b.b.clone().sub(b.a),
      k = 18;
    let p = b.a.clone();
    for (let i = 1; i <= k; i++) {
      const q = b.a.clone().addScaledVector(L, i / k);
      if (i < k) q.add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(b.amp));
      a.setXYZ(n++, p.x, p.y, p.z);
      a.setXYZ(n++, q.x, q.y, q.z);
      p = q;
    }
  }
  B.m.geometry.setDrawRange(0, n);
  a.needsUpdate = true;
  flashL.intensity = Math.max(0, flashL.intensity - dt * flashL.intensity * 18 - dt * 4);
}

export function flash(p, i, col = 0xffb35c) {
  if (i < flashL.intensity) return;
  flashL.position.copy(p);
  flashL.color.set(col);
  flashL.intensity = i;
}

export function impact(p, n, mat, big = 1) {
  if (mat === 'metal') spark(p.x, p.y, p.z, 5 * big, 4, 0xffc070, n.x, n.y, n.z);
  else {
    spark(p.x, p.y, p.z, 1, 2.5, 0xffa050, n.x, n.y, n.z);
    PN.emit(
      p.x,
      p.y,
      p.z,
      n.x * 0.8,
      n.y * 0.8 + 0.3,
      n.z * 0.8,
      0.6,
      0.08,
      0.5 * big,
      mat === 'wood' ? 0x7a5636 : 0xa08c72,
      0.55,
      0,
      2,
    );
  }
  decal(p, n, rnd(0.07, 0.11) * MAPA.marcas);
  somBala(p, mat);
}

export let shake = 0;

export const poeTremor = v => {
    shake = v;
  },
  treme = v => poeTremor(Math.max(shake, v));

export function boomFx(p, r) {
  flash(p.clone().setY(p.y + 1), 90 * r);
  for (let i = 0; i < 26; i++) {
    const a = rnd(TAU),
      e = rnd(-0.2, 1),
      s = rnd(1, 3.6) * r * 0.5;
    PA.emit(
      p.x,
      p.y + 0.3,
      p.z,
      Math.cos(a) * s,
      e * s + 1,
      Math.sin(a) * s,
      rnd(0.22, 0.55),
      0.5 * r * 0.4,
      rnd(1.2, 2.4) * r * 0.34,
      pick([0xff7a22, 0xffb040, 0xff5210]),
      2.4,
      0,
      3,
    );
  }
  for (let i = 0; i < 18; i++) {
    const a = rnd(TAU),
      s = rnd(0.6, 2.6) * r * 0.45;
    PN.emit(
      p.x,
      p.y + 0.4,
      p.z,
      Math.cos(a) * s,
      rnd(0.6, 3),
      Math.sin(a) * s,
      rnd(1.1, 2.8),
      0.7,
      rnd(2.4, 4.6) * r * 0.28,
      pick([0x3a302a, 0x574a40, 0x857765]),
      0.8,
      -0.5,
      1.5,
    );
  }
  spark(p.x, p.y + 0.3, p.z, 34, 11);
  gears(p.clone().setY(p.y + 0.4), 9, 7);
  const d = p.distanceTo(camera.position);
  treme(clamp(1.5 - d / (r * 5), 0, 1.2));
  snd('boom', p, clamp(r / 5, 0.6, 1.5));
}
