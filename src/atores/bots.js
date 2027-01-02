// Inteligência dos autômatos.
import {clamp, damp, pick, rnd, V3, wrapA} from '../nucleo/util.js';
import {A, G, P} from '../nucleo/estado.js';
import {camera} from '../render/cena.js';
import {CLS_PADRAO, VARIA, W} from '../armas/dados.js';
import {clear, moveBody} from '../mundo/colisao.js';
import {findPath, NAV, nearNode, OKN, walkLine} from '../mundo/navegacao.js';
import {passo, snd} from '../audio/toca.js';
import {PA, PN} from '../efeitos/particulas.js';
import {debris, flash} from '../efeitos/tiros.js';
import {Man} from './man.js';
import {Actor, dirOf, enemies} from './actor.js';
import {shoot} from './combate.js';
import {spawnAt} from './nascimento.js';
import {ALI, DIF} from '../partida/dificuldade.js';
import {lancaBot} from '../jogador/projeteis.js';
import {DEV} from '../dev/estado.js';

export function novoBot(nome, team) {
  const b = new Actor(nome, team);
  b.cls = pick(CLS_PADRAO);
  b.wid = b.cls.p;
  b.man = new Man(b);
  A.push(b);
  return b;
}

export function nasceBot(b, first) {
  b.cls = {...pick(CLS_PADRAO)};
  if (Math.random() < W[b.cls.p].ia.rara) b.cls = {...CLS_PADRAO[0]};
  if (VARIA[b.cls.p] && Math.random() < 0.48) b.cls.p = VARIA[b.cls.p];
  b.wid = b.cls.p;
  spawnAt(b, first);
  Object.assign(b, {
    path: null,
    pi: 0,
    tgt: null,
    vis: false,
    tOn: 0,
    tS: rnd(0.2),
    mag: W[b.wid].pente,
    cd: 0,
    burst: 0,
    pause: 0,
    ex: 0,
    ey: 0,
    tErr: 0,
    str: 1,
    tStr: 0,
    last: null,
    tLast: -99,
    alert: -9,
    stuck: 0,
    lp: b.pos.clone(),
    wait: 0,
    tG: rnd(6, 16),
    sprint: false,
  });
  b.man.dress();
}

const aimP = (t, o) => t.chest(o);

// Vapor tapa a linha de visão dos autômatos: serve de cortina.
function nevoa(a, b) {
  for (const n of G.nuvem) {
    if (n.fogo) continue;
    const dx = b.x - a.x,
      dz = b.z - a.z,
      l = dx * dx + dz * dz || 1,
      t = clamp(((n.p.x - a.x) * dx + (n.p.z - a.z) * dz) / l, 0, 1);
    if (
      Math.hypot(a.x + dx * t - n.p.x, a.z + dz * t - n.p.z) < n.r * 0.72 &&
      Math.abs(a.y + (b.y - a.y) * t - n.p.y - 0.9) < 2
    )
      return true;
  }
  return false;
}

function sense(b) {
  const e = b.eye();
  let best = null,
    bs = 1e9;
  const f = dirOf(b.yaw, 0);
  for (const t of A) {
    if (!t.alive || t.team === b.team || (t.isP && (DEV.fantasma || DEV.cam !== 'jogador'))) continue;
    const d = t.pos.distanceTo(b.pos);
    if (d > (t.cls.v === 'fuligem' && !t.mechOn ? 32 : 58)) continue;
    const c = t.chest(),
      dx = (c.x - e.x) / d,
      dz = (c.z - e.z) / d;
    if (dx * f.x + dz * f.z < (d < 5 || b.alert > G.t - 1.5 || t === b.tgt ? -0.6 : 0.28)) continue;
    const s = d * (t === b.tgt ? 0.65 : 1);
    if (s < bs && (clear(e, c) || clear(e, t.eye())) && !nevoa(e, c, b.team)) {
      best = t;
      bs = s;
    }
  }
  if (!best)
    for (const t of G.ent)
      if (
        t.alive &&
        t.hitT &&
        t.team !== b.team &&
        t.pos.distanceTo(b.pos) < 45 &&
        (b.id % 2 || !t.zep) &&
        clear(e, t.chest())
      ) {
        best = t;
        break;
      }
  if (best !== b.tgt) {
    b.tOn = 0;
    b.tgt = best;
  }
  b.vis = !!best;
  if (best) {
    b.last = best.pos.clone();
    b.tLast = G.t;
  } else if (G.uav[b.team] > G.t && Math.random() < 0.3) {
    const q = pick(enemies(b.team));
    if (q && q.cls.v !== 'fuligem' && q.pos.distanceTo(b.pos) < 24 && b.wait <= 0 && (!b.path || Math.random() < 0.15))
      goTo(b, q.pos);
  }
}

function goTo(b, p) {
  let k = findPath(nearNode(b.pos), nearNode(p));
  if (!k) {
    // em cima da plataforma ou de um vagão, sem caminho: desce pelo ponto livre mais próximo
    let n = null,
      bd = 1e9;
    for (const i of OKN) {
      const q = NAV[i],
        d = Math.hypot(q.x - b.pos.x, q.z - b.pos.z) + Math.max(0, q.y - b.pos.y) * 9;
      if (d > 0.5 && d < bd) {
        bd = d;
        n = q;
      }
    }
    k = n && [n, n];
  }
  b.path = k;
  b.pi = 1;
  return !!k;
}

function novaMeta(b) {
  const en = enemies(b.team);
  if (b.last && G.t - b.tLast < 7 && Math.random() < 0.75) return goTo(b, b.last);
  if (en.length && Math.random() < 0.62) {
    const q = pick(en),
      n = NAV[pick(OKN)];
    let best = n,
      bd = 1e9;
    for (let i = 0; i < 9; i++) {
      const m = NAV[pick(OKN)],
        d = Math.hypot(m.x - q.pos.x, m.z - q.pos.z);
      if (d < bd) {
        bd = d;
        best = m;
      }
    }
    return goTo(b, best);
  }
  let n = NAV[pick(OKN)];
  for (let i = 0; i < 5 && Math.abs(n.x) > 26; i++) n = NAV[pick(OKN)];
  goTo(b, n);
}

function follow(b, out) {
  const p = b.path;
  if (!p || b.pi >= p.length) {
    b.path = null;
    return false;
  }
  for (let k = Math.min(p.length - 1, b.pi + 5); k > b.pi; k--)
    if (walkLine(b.pos, p[k])) {
      b.pi = k;
      break;
    }
  const n = p[b.pi],
    dx = n.x - b.pos.x,
    dz = n.z - b.pos.z,
    d = Math.hypot(dx, dz);
  if (d < 0.45) {
    b.pi++;
    if (b.pi >= p.length) {
      b.path = null;
      return false;
    }
  }
  out.set(dx / (d || 1), 0, dz / (d || 1));
  return true;
}

const _d = V3();
export const _mz = V3();

export function stepBot(b, dt) {
  if (DEV.fora) return;
  if (DEV.bots === 'parados' && b.alive) {
    b.vel.x = b.vel.z = 0;
    b.cr = b.sprint = b.vis = false;
    b.rl = 0;
    moveBody(b, dt);
    return b.man.step(dt);
  }
  if (!b.alive) {
    if (b.man) b.man.step(dt);
    b.tResp -= dt;
    if (b.tResp <= 0 && G.estado === 'jogo') nasceBot(b);
    return;
  }
  const D = b.team === P.team ? ALI[G.dif] : DIF[G.dif],
    w = W[b.wid];
  b.tS -= dt;
  if (b.tS <= 0) {
    b.tS = rnd(0.09, 0.17);
    sense(b);
  }
  b.cd -= dt;
  b.pause -= dt;
  b.tG -= dt;
  if (G.t - b.tHurt > 5 && b.hp < b.max) b.hp = Math.min(b.max, b.hp + 25 * dt);
  if (b.rl > 0) {
    b.rl += dt / (w.um ? 2.6 : w.rec * 1.15);
    if (b.rl >= 1) {
      b.rl = 0;
      b.mag = w.pente;
    }
  } else if (b.mag <= 0 || (!b.vis && b.mag < w.pente * 0.4 && G.t - b.tLast > 2)) b.rl = 0.001;
  const mv = _d.set(0, 0, 0);
  let sp = 0,
    yw,
    pw = 0;
  const T = b.tgt;
  b.cr = false;
  b.sprint = false;
  if (T && b.vis && T.alive) {
    b.tOn += dt;
    const e = b.eye(),
      c = aimP(T, V3()),
      ds = c.distanceTo(e);
    if (ds < 24 && b.id % 3 === 0 && T.eye) c.y += 0.3;
    b.tErr -= dt;
    if (b.tErr <= 0) {
      b.tErr = rnd(0.18, 0.4);
      const tv = T.vel ? Math.hypot(T.vel.x, T.vel.z) : 0,
        k = D.er * (1 + tv * 0.1) * (0.5 + 1.1 * Math.exp(-b.tOn * 0.9));
      b.ex = rnd(-k, k);
      b.ey = rnd(-k, k) * 0.6;
    }
    const dx = c.x - e.x,
      dy = c.y - e.y,
      dz = c.z - e.z;
    yw = Math.atan2(-dx, -dz) + b.ex;
    pw = Math.atan2(dy, Math.hypot(dx, dz)) + b.ey;
    const er = Math.abs(wrapA(yw - b.yaw)) + Math.abs(pw - b.pitch),
      ok = b.tOn > D.re && er < 0.09 + 0.5 / ds && ds < w.alc[1] * 1.7;
    if (ok && b.rl <= 0 && b.cd <= 0 && b.pause <= 0 && b.mag > 0 && DEV.bots !== 'mansos') {
      b.cd = (60 / w.rpm) * (w.auto ? 1 : 1.5);
      b.mag--;
      if (b.burst <= 0) b.burst = w.auto ? rnd(3, 8) | 0 : 1;
      if (--b.burst <= 0) b.pause = rnd(0.6, 1.6) * D.bu * (w.auto ? 1 : 0.7);
      const mz = b.man.muzzle(_mz).clone(),
        hip = w.ia.abre;
      if (w.manivela) for (let i = 0; i < 6; i++) snd('dente', mz, 0.7, 0.36 + i * 0.11);
      for (let i = 0; i < (w.bagos || 1); i++) {
        const s = w.bagos ? 0.05 : hip,
          d = dirOf(b.yaw + rnd(-s, s), b.pitch + rnd(-s, s));
        shoot(b, b.wid, e, d, mz);
      }
      b.man.rec = 1;
      PA.emit(mz.x, mz.y, mz.z, 0, 0, 0, 0.06, 0.5, 0.7, w.cor || 0xffb050, 3);
      if (Math.random() < 0.4)
        PN.emit(mz.x, mz.y, mz.z, rnd(-0.3, 0.3), 0.6, rnd(-0.3, 0.3), 0.7, 0.1, 0.6, 0xddd5c8, 0.3, -0.3, 1);
      snd(w.som, mz, 0.75);
      if (mz.distanceTo(camera.position) < 16) flash(mz, 7, w.cor || 0xffb35c);
      if (w.auto && Math.random() < 0.5)
        debris(
          'shell',
          b.eye().addScaledVector(dirOf(b.yaw, 0), 0.3),
          V3(Math.cos(b.yaw) * 2, 2, -Math.sin(b.yaw) * 2),
          0.011,
          2.5,
        );
    }
    b.tStr -= dt;
    if (b.tStr <= 0) {
      b.tStr = rnd(0.5, 1.4);
      b.str = Math.random() < 0.22 ? 0 : -b.str || 1;
      b.crq = Math.random() < w.ia.agacha;
    }
    const sx = Math.cos(b.yaw),
      sz = -Math.sin(b.yaw),
      near = w.ia.perto;
    if (near && ds > near && !T.zep) {
      if (!b.path || b.pi >= b.path.length) goTo(b, T.pos);
      if (follow(b, mv)) sp = 4.6;
      mv.x += sx * b.str * 0.5;
      mv.z += sz * b.str * 0.5;
    } else {
      const q = {x: b.pos.x + sx * b.str * 0.9, y: b.pos.y, z: b.pos.z + sz * b.str * 0.9};
      if (b.str && walkLine(b.pos, q)) {
        mv.set(sx * b.str, 0, sz * b.str);
        sp = 2.9;
      } else b.str = -b.str;
      b.cr = b.crq && b.ground;
      if (b.cr) sp *= 0.5;
    }
    if (b.hp < 38 && b.tG < 9 && !b.fug) {
      b.fug = G.t;
      let bn = null;
      for (let i = 0; i < 12; i++) {
        const n = NAV[pick(OKN)],
          dd = Math.hypot(n.x - b.pos.x, n.z - b.pos.z);
        if (dd > 2 && dd < 12 && !clear(V3(n.x, n.y + 1.4, n.z), T.eye ? T.eye() : T.pos)) {
          bn = n;
          break;
        }
      }
      if (bn) goTo(b, bn);
    }
    if (b.fug && G.t - b.fug < 2.4 && follow(b, mv)) {
      sp = 5;
      b.cr = false;
    } else if (b.fug && G.t - b.fug > 6) b.fug = 0;
  } else {
    if (b.fug && G.t - b.fug > 6) b.fug = 0;
    b.wait -= dt;
    if (b.last && G.t - b.tLast < 2.2 && b.tG <= 0 && DEV.bots !== 'mansos' && Math.random() < 0.5) {
      const ds = b.last.distanceTo(b.pos);
      if (ds > 8 && ds < 26) {
        b.tG = rnd(14, 26);
        lancaBot(b, b.last);
      } else b.tG = 2;
    }
    if (!b.path && b.wait <= 0) {
      if (Math.random() < 0.3 && G.t - b.tLast > 3) b.wait = rnd(0.6, 2.2);
      else novaMeta(b);
    }
    if (b.wait <= 0 && follow(b, mv)) {
      const hot = b.last && G.t - b.tLast < 4;
      b.sprint = !hot && b.path && b.path.length - b.pi > 5 && b.rl <= 0;
      sp = b.sprint ? 6 : 4.3;
      yw = Math.atan2(-mv.x, -mv.z);
      if (hot || b.alert > G.t - 1.2) yw = Math.atan2(b.pos.x - b.last.x, b.pos.z - b.last.z);
    } else {
      b.lk = (b.lk || 0) + dt;
      yw = b.yaw + Math.sin(b.lk * 1.3 + b.id) * 0.03;
      if (b.last && G.t - b.tLast < 5) yw = Math.atan2(b.pos.x - b.last.x, b.pos.z - b.last.z);
    }
  }
  const dy = wrapA(yw - b.yaw),
    mt = D.tu * dt;
  b.yaw += clamp(dy * Math.min(1, dt * 14), -mt, mt);
  b.pitch = clamp(damp(b.pitch, pw, 11, dt), -1.2, 1.2);
  for (const q of A)
    if (q !== b && q.alive && Math.abs(q.pos.y - b.pos.y) < 1) {
      const dx = b.pos.x - q.pos.x,
        dz = b.pos.z - q.pos.z,
        d = dx * dx + dz * dz;
      if (d < 0.8 && d > 1e-6) {
        mv.x += (dx / d) * 0.5;
        mv.z += (dz / d) * 0.5;
        if (!sp) sp = 1.5;
      }
    }
  sp *= w.vel * (b.cls.v === 'botas' ? 1.09 : 1);
  const l = Math.hypot(mv.x, mv.z) || 1;
  b.vel.x = damp(b.vel.x, (mv.x / l) * sp, 10, dt);
  b.vel.z = damp(b.vel.z, (mv.z / l) * sp, 10, dt);
  moveBody(b, dt);
  b.stuck += dt;
  if (b.stuck > 0.9) {
    b.stuck = 0;
    if (sp > 2 && b.path && b.lp.distanceTo(b.pos) < 0.35) {
      if (b.ground) b.vel.y = 6.4;
      b.path = null;
    }
    b.lp.copy(b.pos);
  }
  b.man.step(dt);
  if (b.man.som) {
    const f = b.man.som;
    b.man.som = 0;
    if (b.ground && b.pos.distanceTo(camera.position) < 22 && b.team !== P.team)
      snd(passo(b.on.mat), b.pos, (b.sprint ? 0.75 : b.cr ? 0.2 : 0.36) * f);
  } // o som sai quando o pé toca o chão
}
