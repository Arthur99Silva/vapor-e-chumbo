// Granadas, minas e nuvens.
import * as THREE from 'three';
import {clamp, pick, rnd, TAU, V3} from '../nucleo/util.js';
import {G} from '../nucleo/estado.js';
import {matGun} from '../render/materiais.js';
import {flashL, scene} from '../render/cena.js';
import {grenadeGeo} from '../armas/granadas.js';
import {clear, HIT, ray} from '../mundo/colisao.js';
import {abreValvula} from '../mundo/valvulas.js';
import {snd} from '../audio/toca.js';
import {PA, PN, spark, steam} from '../efeitos/particulas.js';
import {flash} from '../efeitos/tiros.js';
import {acende, fogoChao} from '../efeitos/fogo.js';
import {enemies} from '../atores/actor.js';
import {rayActors} from '../atores/tiro.js';
import {explode, hitBarrel, hurt} from '../atores/combate.js';

export function lanca(a, tipo, o, v) {
  const m = new THREE.Mesh(grenadeGeo(tipo), matGun);
  m.castShadow = true;
  m.scale.setScalar(tipo === 'mina' ? 1 : 1.25);
  scene.add(m);
  G.proj.push({
    a,
    tipo,
    m,
    p: o.clone(),
    v: v.clone(),
    t: tipo === 'frag' ? 2.5 : 6,
    w: V3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)),
    fix: 0,
  });
}

export function lancaBot(b, alvo) {
  const o = b.eye(),
    tipo = b.cls.g === 'mina' ? 'frag' : b.cls.g,
    dx = alvo.x - o.x,
    dz = alvo.z - o.z,
    d = Math.hypot(dx, dz),
    t = clamp(d / 14, 0.6, 1.5),
    vy = (alvo.y - o.y + 0.5 * 15 * t * t) / t;
  b.arr = 0.0001;
  lanca(b, tipo, o, V3(dx / t, vy, dz / t));
  snd('trava', o, 0.7);
}

export function stepProj(dt) {
  for (const g of G.proj) {
    g.t -= dt;
    if (g.fix) {
      if (g.tipo === 'mina') {
        g.fix += dt;
        if (g.fix > 1 && !g.bip) {
          g.bip = 1;
          snd('bip', g.p, 0.7);
        }
        if (g.fix > 1)
          for (const e of enemies(g.a.team))
            if (e.pos.distanceTo(g.p) < 2.1) {
              g.t = 0;
            }
        if (g.t <= 0) {
          explode(g.p.clone().setY(g.p.y + 0.2), 4.6, 150, g.a, 'mina');
          g.off = 1;
        } else if (g.fix < 2) g.t = 90;
      } else if (g.t <= 0) {
        explode(g.p, 6, 125, g.a, 'frag');
        g.off = 1;
      }
    } else {
      g.v.y -= (g.gv || 15) * dt;
      const L = g.v.length() * dt,
        n = g.v.clone().normalize(),
        h = ray(g.p.x, g.p.y, g.p.z, n.x, n.y, n.z, L + 0.06),
        hc = HIT.c,
        hx = HIT.nx,
        hy = HIT.ny,
        hz = HIT.nz;
      if (g.tipo === 'sinal') {
        const R = rayActors(g.p, n, Math.min(h, L + 0.06), g.a.team);
        if (R.a) {
          hurt(R.a, 45, g.a, 'sinal', {dir: n, dist: 0, hd: R.z === 'c'});
          if (R.a.alive) acende(R.a, g.a);
          spark(R.a.pos.x, R.a.pos.y + 1.1, R.a.pos.z, 16, 5);
          g.off = 1;
        } else if (R.e) {
          R.e.hurt(150, g.a, 'sinal');
          g.off = 1;
        }
        g.m.quaternion.setFromUnitVectors(V3(0, 0, -1), n);
        for (let i = 0; i < 3; i++)
          PA.emit(
            g.p.x - (n.x * L * i) / 3,
            g.p.y - (n.y * L * i) / 3,
            g.p.z - (n.z * L * i) / 3,
            rnd(-0.4, 0.4),
            rnd(-0.2, 0.6),
            rnd(-0.4, 0.4),
            0.3,
            0.34,
            0.05,
            0xff8a30,
            2.4,
          );
        if (Math.random() < 0.6) PN.emit(g.p.x, g.p.y, g.p.z, 0, 0.5, 0, 0.9, 0.1, 0.7, 0xb08a70, 0.4, -0.3, 1);
      }
      HIT.c = hc;
      HIT.nx = hx;
      HIT.ny = hy;
      HIT.nz = hz;
      if (g.off) {
        scene.remove(g.m);
        continue;
      }
      if (HIT.c && h < L + 0.06) {
        g.p.addScaledVector(n, Math.max(0, h - 0.06));
        if (g.tipo === 'sinal') {
          if (HIT.c.valv !== undefined) abreValvula(HIT.c.valv, g.a);
          if (HIT.c.barrel !== undefined) hitBarrel(HIT.c.barrel, 99, g.a);
          const y = g.p.y - ray(g.p.x + hx * 0.2, g.p.y + 0.05, g.p.z + hz * 0.2, 0, -1, 0, 30) + 0.05;
          fogoChao(V3(g.p.x + hx * 0.2, y, g.p.z + hz * 0.2), g.a);
          g.off = 1;
        } else if (g.tipo === 'vapor') {
          nuvem(g.p.clone(), g.a);
          g.off = 1;
        } else {
          const vn = g.v.x * HIT.nx + g.v.y * HIT.ny + g.v.z * HIT.nz;
          g.v.x -= 1.42 * vn * HIT.nx;
          g.v.y -= 1.42 * vn * HIT.ny;
          g.v.z -= 1.42 * vn * HIT.nz;
          g.v.multiplyScalar(g.tipo === 'mina' ? 0.3 : 0.66);
          if (Math.abs(vn) > 1.5) snd('quica', g.p, 0.7);
          if (HIT.ny > 0.6 && g.v.length() < (g.tipo === 'mina' ? 3 : 1)) {
            g.fix = 0.01;
            if (g.tipo === 'mina') {
              g.m.rotation.set(0, rnd(6), 0);
              g.p.y -= 0.055;
              snd('trava', g.p, 0.8);
            }
          }
        }
      } else g.p.addScaledVector(g.v, dt);
      if (g.tipo === 'vapor' && !g.off)
        for (const e of enemies(g.a.team))
          if (e.chest().distanceTo(g.p) < 0.9) {
            nuvem(g.p.clone(), g.a);
            g.off = 1;
            break;
          }
      if (!g.off && g.tipo !== 'sinal') {
        g.m.rotation.x += g.w.x * dt;
        g.m.rotation.y += g.w.y * dt;
        if (g.tipo !== 'mina' && Math.random() < dt * 40)
          PN.emit(g.p.x, g.p.y, g.p.z, 0, 0.3, 0, 0.7, 0.08, 0.4, 0xd8d0c2, 0.4, 0, 1);
      }
      if (!g.fix && g.t <= 0 && !g.off) {
        explode(g.p, 6, 125, g.a, 'frag');
        g.off = 1;
      }
    }
    g.m.position.copy(g.p);
    if (g.off) scene.remove(g.m);
  }
  G.proj = G.proj.filter(g => !g.off);
  for (const n of G.nuvem) {
    n.t -= dt;
    n.k -= dt;
    if (n.fogo) {
      if (Math.random() < dt * 90) {
        const a = rnd(TAU),
          r = Math.sqrt(Math.random()) * n.r * 0.85;
        PA.emit(
          n.p.x + Math.cos(a) * r,
          n.p.y + 0.1,
          n.p.z + Math.sin(a) * r,
          rnd(-0.3, 0.3),
          rnd(1.4, 3.2),
          rnd(-0.3, 0.3),
          rnd(0.3, 0.6),
          rnd(0.5, 0.9),
          0.1,
          pick([0xff7a1e, 0xffb040, 0xff4a10]),
          1.7,
          0,
          1,
        );
      }
      if (Math.random() < dt * 10)
        PN.emit(n.p.x, n.p.y + 1, n.p.z, rnd(-0.3, 0.3), 1.8, rnd(-0.3, 0.3), 1.8, 0.5, 2, 0x2b2420, 0.5, -0.4, 1);
      if (flashL.intensity < 6) flash(n.p.clone().setY(n.p.y + 0.8), 6 + rnd(3), 0xff8a3a);
    } else if (Math.random() < dt * 26) {
      const a = rnd(TAU),
        r = rnd(n.r);
      PN.emit(
        n.p.x + Math.cos(a) * r,
        n.p.y + 0.2,
        n.p.z + Math.sin(a) * r,
        rnd(-0.3, 0.3),
        rnd(0.5, 1.6),
        rnd(-0.3, 0.3),
        rnd(1, 2),
        1,
        2.8,
        0xf3ece0,
        0.62,
        -0.2,
        0.8,
      );
    }
    if (n.k <= 0) {
      n.k = 0.35;
      const c = n.p.clone().setY(n.p.y + 0.5);
      for (const e of enemies(n.a.team))
        if (
          Math.hypot(e.pos.x - n.p.x, e.pos.z - n.p.z) < n.r &&
          Math.abs(e.pos.y - n.p.y) < 2 &&
          clear(c, e.chest())
        ) {
          if (n.fogo) {
            if (!e.fogo) acende(e, n.a);
          } else hurt(e, n.dano || 15, n.a, n.wid || 'vapor', {dir: V3(), dist: 0});
        }
    }
  }
  G.nuvem = G.nuvem.filter(n => n.t > 0);
  for (const s of G.sinais) {
    s.t -= dt;
    if (Math.random() < dt * 34)
      PN.emit(
        s.x + rnd(-0.1, 0.1),
        s.y + 0.1,
        s.z + rnd(-0.1, 0.1),
        rnd(-0.2, 0.5),
        rnd(1.6, 3),
        rnd(-0.2, 0.2),
        rnd(1.4, 2.4),
        0.25,
        1.9,
        0xc8321a,
        0.6,
        -0.4,
        0.6,
      );
    if (Math.random() < dt * 20) PA.emit(s.x, s.y + 0.12, s.z, 0, 0.5, 0, 0.2, 0.5, 0.2, 0xff4a1e, 3);
  }
  G.sinais = G.sinais.filter(s => s.t > 0);
  for (const s of G.shells) {
    s.t -= dt;
    if (!s.w && s.t < 1.1) {
      s.w = 1;
      snd('assobio', V3(s.x, s.y, s.z), 0.8);
    }
    if (s.t < 0.75) {
      const y = s.y + s.t * 62;
      PA.emit(s.x, y, s.z, 0, 0, 0, 0.3, 0.5, 0.1, 0xff8a30, 2.5);
      PN.emit(s.x, y + 1, s.z, 0, 1, 0, 1, 0.3, 1.2, 0x5a4c40, 0.5, 0, 1);
    }
    if (s.t <= 0) explode(V3(s.x, s.y + 0.1, s.z), 6, 135, s.dono, 'morteiro');
  }
  G.shells = G.shells.filter(s => s.t > 0);
}

function nuvem(p, a) {
  G.nuvem.push({p, a, r: 3.3, t: 5, k: 0});
  steam(p.x, p.y + 0.3, p.z, 22, 1.8, 0xf3ece0, 0.7);
  snd('chiado', p, 1.4);
  snd('quica', p, 1);
}
