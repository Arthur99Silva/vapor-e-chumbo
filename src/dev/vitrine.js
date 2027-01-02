// Menu dev: vitrine dos soldados.
import {damp, V3} from '../nucleo/util.ts';
import {CLS_PADRAO, W} from '../regras/armas.ts';
import {ray} from '../regras/colisao.ts';
import {Actor} from '../regras/ator.ts';
import {MAPA} from '../regras/mapa.ts';
import {scene} from '../render/cena.js';
import {snd} from '../audio/toca.js';
import {PA} from '../efeitos/particulas.js';
import {QUEDAS} from '../atores/corpo.js';
import {Man} from '../atores/man.js';
import {DEV} from './estado.js';
import {FOCO, QUEDA} from './dados.js';

/* Vitrine dos soldados */
DEV.desmonta = () => {
  for (const a of DEV.L) {
    scene.remove(a.man.root, a.man.gun);
    a.man.pele.skeleton.dispose();
  }
  DEV.L = [];
};

DEV.monta = () => {
  DEV.desmonta();
  const L = CLS_PADRAO.filter(c => DEV.quem === 'todos' || DEV.quem === c.hat),
    g = MAPA.vitrine[DEV.lugar],
    {x: x0, z: z0} = g,
    rx = Math.cos(g.yaw),
    rz = -Math.sin(g.yaw),
    chao = (x, z) => 1.6 - ray(x, 1.6, z, 0, -1, 0, 9);
  DEV.centro = V3(x0, chao(x0, z0), z0);
  DEV.L = L.map((c, i) => {
    const a = new Actor(c.nome, DEV.time),
      o = ((L.length - 1) / 2 - i) * g.dist,
      x = x0 + rx * o,
      z = z0 + rz * o;
    a.id = i * 3;
    a.cls = {...c};
    a.wid = DEV.armaV === 'classe' ? c.p : DEV.armaV;
    a.base = V3(x, chao(x, z), z);
    a.pos.copy(a.base);
    a.yaw = g.yaw;
    a.alive = true;
    a.ta = 0;
    a.man = new Man(a);
    if (a.man.tag) {
      scene.remove(a.man.tag);
      a.man.tag = null;
    }
    a.man.dress();
    return a;
  });
  DEV.enquadra();
};

DEV.enquadra = () => {
  if (DEV.quem === 'todos') {
    DEV.dq = 8.6;
    DEV.hq = 1;
  } else [DEV.hq, DEV.dq] = FOCO[DEV.foco];
  if (DEV.cam !== 'vitrine') {
    DEV.od = DEV.dq;
    DEV.oh = DEV.hq;
  }
};

DEV.anima = (a, dt) => {
  const n = DEV.anim,
    m = a.man,
    q = QUEDA[n];
  a.ta += dt;
  if (DEV.gira && !m.cai) a.yaw += dt * 0.6;
  a.vel.set(0, 0, 0);
  a.pitch = a.land = 0;
  a.sprint = false;
  a.cr = n === 'agachar' || n === 'rastejar';
  a.ground = true;
  a.vis = ['mirar', 'atirar', 'lado', 'costado', 'rastejar', 'atingido'].includes(n);
  a.pos.copy(a.base);
  if (q !== undefined) {
    if (!m.cai) {
      if (a.ta > 0.7) {
        const k = QUEDAS[q],
          c = Math.cos(a.yaw),
          s = Math.sin(a.yaw),
          v = q === 'morre_joelhos' ? -1 : 1;
        DEV.queda = q;
        m.die(V3((k.x * c + k.z * s) * v, 0, (-k.x * s + k.z * c) * v), q === 'morre_voo');
        DEV.queda = null;
      }
    } else if (m.dt > 3.8) {
      a.ta = 0;
      m.dress();
    }
  } else if (m.cai) {
    m.dress();
    a.ta = 0;
  }
  const k = Math.sin(a.ta * 1.6) > 0 ? 1 : -1,
    anda = (v, x = 0) => {
      const c = Math.cos(a.yaw),
        s = Math.sin(a.yaw);
      a.va = a.va || V3();
      a.va.x = damp(a.va.x, x, 10, dt);
      a.va.z = damp(a.va.z, v, 10, dt);
      a.vel.set(a.va.x * c - a.va.z * s, 0, -a.va.x * s - a.va.z * c);
    }; // a esteira: o chão é que passa por baixo
  if (n === 'andar') anda(1.9);
  else if (n === 'correr') anda(4.3);
  else if (n === 'disparar') {
    anda(6);
    a.sprint = true;
  } else if (n === 'curva') {
    anda(6);
    a.sprint = true;
    if (!DEV.gira) a.yaw += dt * Math.sin(a.ta * 0.9) * 2.6;
  } else if (n === 'lado') anda(0, 2.9 * k);
  else if (n === 'costado') anda(-2.9);
  else if (n === 'rastejar') anda(1.5);
  else if (a.va && a.va.length() > 0.05) anda(0);
  m.esteira = a.vel;
  if (n === 'atingido') {
    a.th = (a.th || 0) - dt;
    if (a.th <= 0) {
      a.th = 1.1;
      a.nh = (a.nh || 0) + 1;
      const u = a.yaw + a.nh * 1.6;
      m.flinch(V3(Math.sin(u), 0, Math.cos(u)), 0.9);
    }
  } else if (n === 'mirar') a.pitch = Math.sin(a.ta * 1.1) * 0.6;
  if (n === 'recarregar') {
    const u = (a.ta % 2.9) / 2.2;
    a.rl = u < 1 ? Math.max(0.001, u) : 0;
  } else a.rl = 0;
  if (n === 'arremessar') {
    if (!(m.arr > 0) && a.ta > 1.5) {
      m.arr = 0.001;
      a.ta = 0;
    }
  } else m.arr = 0;
  if (n === 'pular') {
    const u = a.ta % 1.7;
    if (u < 0.9) {
      a.pos.y += 7 * u - 7.78 * u * u;
      a.ground = false;
      a.voou = 1;
    } else if (a.voou) {
      a.voou = 0;
      a.land = 6;
    }
  }
  if (n === 'atirar') {
    const w = W[a.wid];
    a.cd = (a.cd || 0) - dt;
    if (a.cd <= 0) {
      a.cd = Math.max(60 / w.rpm, 0.09);
      m.rec = 1;
      const p = m.muzzle(V3());
      PA.emit(p.x, p.y, p.z, 0, 0, 0, 0.06, 0.5, 0.7, w.cor || 0xffb050, 3);
      if (DEV.L.length === 1) snd(w.som, p.clone(), 0.4);
    }
  }
  m.step(dt);
};
