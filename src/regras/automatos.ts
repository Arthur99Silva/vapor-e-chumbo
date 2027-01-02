// Inteligência dos autômatos.
import type {Vector3} from 'three';
import {clamp, damp, V3, wrapA, type Ponto} from '../nucleo/util.ts';
import {ajustes} from './ajustes.ts';
import {CLS_PADRAO, VARIA, W, type Arma} from './armas.ts';
import {Actor, dirOf, enemies, type Alvo} from './ator.ts';
import {clear, moveBody} from './colisao.ts';
import {shoot} from './combate.ts';
import {dado, dadoDe, sorteio} from './dado.ts';
import {ALI, DIF} from './dificuldade.ts';
import {A, G, P} from './estado.ts';
import {emite} from './eventos.ts';
import {lancaBot} from './granadas.ts';
import {findPath, NAV, nearNode, OKN, walkLine, type No, type Rota} from './navegacao.ts';
import {HX} from './medidas.ts';
import {spawnAt} from './nascimento.ts';
import {ehBlindada} from './serie.ts';

export class Automato extends Actor {
  // visão
  tgt: Alvo | null = null;
  vis = false;
  /** Há quanto tempo vê o alvo, e quanto falta para olhar em volta de novo. */
  tOn = 0;
  tS = 0;
  /** Onde viu alguém ou de onde levou tiro pela última vez, e quando. */
  last: Vector3 | null = null;
  tLast = -99;
  alert = -9;

  // tiro
  mag = 0;
  cd = 0;
  burst = 0;
  pause = 0;
  /** Erro da mira, e quanto falta para errar diferente. */
  ex = 0;
  ey = 0;
  tErr = 0;
  /** Segundos até poder jogar granada. */
  tG = 0;

  // caminho
  path: Rota | null = null;
  pi = 0;
  wait = 0;
  /** Passo lateral: 1, −1 ou parado, e quanto falta para trocar. crq: agacha ao atirar. */
  str = 1;
  tStr = 0;
  crq = false;
  /** Tempo sem sair do lugar, e onde estava. */
  stuck = 0;
  lp = V3();
  /** Relógio em que começou a fugir, ou 0. */
  fug = 0;
  /** Tempo parado olhando em volta. */
  lk = 0;

  override levou(src: Actor) {
    if (this.vis) return;
    this.last = src.pos.clone();
    this.tLast = this.alert = G.t;
  }
}

export function novoBot(nome: string, team: 0 | 1) {
  const b = new Automato(nome, team);
  b.cls = dadoDe(CLS_PADRAO);
  b.wid = b.cls.p;
  A.push(b);
  emite('entra', {a: b});
  return b;
}

export function nasceBot(b: Automato, first = false) {
  b.cls = {...dadoDe(CLS_PADRAO)};
  if (sorteio() < W[b.cls.p].ia.rara) b.cls = {...CLS_PADRAO[0]};
  const irma = VARIA[b.cls.p];
  if (irma && sorteio() < 0.48) b.cls.p = irma;
  b.wid = b.cls.p;
  spawnAt(b, first);
  Object.assign(b, {
    path: null,
    pi: 0,
    tgt: null,
    vis: false,
    tOn: 0,
    tS: dado(0.2),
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
    tG: dado(6, 16),
    sprint: false,
  } satisfies Partial<Automato>);
  emite('nasce', {a: b});
}

/** Vapor tapa a linha de visão dos autômatos: serve de cortina. */
function nevoa(a: Ponto, b: Ponto) {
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

/** Olha em volta e escolhe o alvo. */
function sense(b: Automato) {
  const e = b.eye(),
    f = dirOf(b.yaw, 0);
  let best: Alvo | null = null,
    bs = 1e9;
  for (const t of A) {
    if (!t.alive || t.team === b.team || (t.isP && ajustes.fantasma)) continue;
    const d = t.pos.distanceTo(b.pos);
    if (d > (t.cls.v === 'fuligem' && !t.mechOn ? 32 : 58)) continue;
    const c = t.chest(),
      dx = (c.x - e.x) / d,
      dz = (c.z - e.z) / d;
    if (dx * f.x + dz * f.z < (d < 5 || b.alert > G.t - 1.5 || t === b.tgt ? -0.6 : 0.28)) continue;
    const s = d * (t === b.tgt ? 0.65 : 1);
    if (s < bs && (clear(e, c) || clear(e, t.eye())) && !nevoa(e, c)) {
      best = t;
      bs = s;
    }
  }
  if (!best)
    for (const t of G.ent)
      if (
        t.alive &&
        ehBlindada(t) &&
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
  } else if (G.uav[b.team] > G.t && sorteio() < 0.3) {
    const q = dadoDe(enemies(b.team));
    if (q && q.cls.v !== 'fuligem' && q.pos.distanceTo(b.pos) < 24 && b.wait <= 0 && (!b.path || sorteio() < 0.15))
      goTo(b, q.pos);
  }
}

function goTo(b: Automato, p: Ponto) {
  let k = findPath(nearNode(b.pos), nearNode(p));
  if (!k) {
    // em cima da plataforma ou de um vagão, sem caminho: desce pelo ponto livre mais próximo
    let n: No | null = null,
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
}

const noQualquer = () => NAV[dadoDe(OKN)];

/** Escolhe para onde andar: onde viu alguém, perto de um inimigo ou um canto do mapa. */
function novaMeta(b: Automato) {
  const en = enemies(b.team);
  if (b.last && G.t - b.tLast < 7 && sorteio() < 0.75) return goTo(b, b.last);
  if (en.length && sorteio() < 0.62) {
    const q = dadoDe(en);
    let best = noQualquer(),
      bd = 1e9;
    for (let i = 0; i < 9; i++) {
      const m = noQualquer(),
        d = Math.hypot(m.x - q.pos.x, m.z - q.pos.z);
      if (d < bd) {
        bd = d;
        best = m;
      }
    }
    return goTo(b, best);
  }
  let n = noQualquer();
  for (let i = 0; i < 5 && Math.abs(n.x) > HX * 0.65; i++) n = noQualquer();
  goTo(b, n);
}

/** Direção do próximo ponto da rota, em out. Falso quando ela acabou. */
function follow(b: Automato, out: Vector3) {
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

function atira(b: Automato, w: Arma, e: Vector3, pausa: number) {
  b.cd = (60 / w.rpm) * (w.auto ? 1 : 1.5);
  b.mag--;
  if (b.burst <= 0) b.burst = w.auto ? dado(3, 8) | 0 : 1;
  if (--b.burst <= 0) b.pause = dado(0.6, 1.6) * pausa * (w.auto ? 1 : 0.7);
  for (let i = 0; i < (w.bagos || 1); i++) {
    const s = w.bagos ? 0.05 : w.ia.abre;
    shoot(b, b.wid, e, dirOf(b.yaw + dado(-s, s), b.pitch + dado(-s, s)), null);
  }
  emite('disparo', {a: b, arma: b.wid, boca: null, dir: dirOf(b.yaw, b.pitch)});
}

const _d = V3();

export function stepBot(b: Automato, dt: number) {
  if (ajustes.fora) return;
  if (ajustes.bots === 'parados' && b.alive) {
    b.vel.x = b.vel.z = 0;
    b.cr = b.sprint = b.vis = false;
    b.rl = 0;
    return moveBody(b, dt);
  }
  if (!b.alive) {
    b.tResp -= dt;
    if (b.tResp <= 0 && G.estado === 'jogo') nasceBot(b);
    return;
  }
  const D = b.team === P.team ? ALI[G.dif] : DIF[G.dif],
    w = W[b.wid],
    manso = ajustes.bots === 'mansos';
  b.tS -= dt;
  if (b.tS <= 0) {
    b.tS = dado(0.09, 0.17);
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
  const mv = _d.set(0, 0, 0),
    T = b.tgt;
  let sp = 0,
    yw: number,
    pw = 0;
  b.cr = false;
  b.sprint = false;
  if (T && b.vis && T.alive) {
    b.tOn += dt;
    const e = b.eye(),
      c = T.chest(),
      ds = c.distanceTo(e);
    if (ds < 24 && b.id % 3 === 0 && T.eye) c.y += 0.3;
    b.tErr -= dt;
    if (b.tErr <= 0) {
      b.tErr = dado(0.18, 0.4);
      const tv = T.vel ? Math.hypot(T.vel.x, T.vel.z) : 0,
        k = D.er * (1 + tv * 0.1) * (0.5 + 1.1 * Math.exp(-b.tOn * 0.9));
      b.ex = dado(-k, k);
      b.ey = dado(-k, k) * 0.6;
    }
    const dx = c.x - e.x,
      dy = c.y - e.y,
      dz = c.z - e.z;
    yw = Math.atan2(-dx, -dz) + b.ex;
    pw = Math.atan2(dy, Math.hypot(dx, dz)) + b.ey;
    const er = Math.abs(wrapA(yw - b.yaw)) + Math.abs(pw - b.pitch),
      ok = b.tOn > D.re && er < 0.09 + 0.5 / ds && ds < w.alc[1] * 1.7;
    if (ok && b.rl <= 0 && b.cd <= 0 && b.pause <= 0 && b.mag > 0 && !manso) atira(b, w, e, D.bu);
    b.tStr -= dt;
    if (b.tStr <= 0) {
      b.tStr = dado(0.5, 1.4);
      b.str = sorteio() < 0.22 ? 0 : -b.str || 1;
      b.crq = sorteio() < w.ia.agacha;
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
      // ferido: procura um canto fora da vista de quem atira
      b.fug = G.t;
      let bn: No | null = null;
      for (let i = 0; i < 12; i++) {
        const n = noQualquer(),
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
    if (b.last && G.t - b.tLast < 2.2 && b.tG <= 0 && !manso && sorteio() < 0.5) {
      const ds = b.last.distanceTo(b.pos);
      if (ds > 8 && ds < 26) {
        b.tG = dado(14, 26);
        lancaBot(b, b.last);
      } else b.tG = 2;
    }
    if (!b.path && b.wait <= 0) {
      if (sorteio() < 0.3 && G.t - b.tLast > 3) b.wait = dado(0.6, 2.2);
      else novaMeta(b);
    }
    const olhaPara = (p: Ponto) => Math.atan2(b.pos.x - p.x, b.pos.z - p.z);
    if (b.wait <= 0 && follow(b, mv)) {
      const hot = b.last && G.t - b.tLast < 4;
      b.sprint = !!(!hot && b.path && b.path.length - b.pi > 5 && b.rl <= 0);
      sp = b.sprint ? 6 : 4.3;
      yw = Math.atan2(-mv.x, -mv.z);
      if (b.last && (hot || b.alert > G.t - 1.2)) yw = olhaPara(b.last);
    } else {
      b.lk += dt;
      yw = b.yaw + Math.sin(b.lk * 1.3 + b.id) * 0.03;
      if (b.last && G.t - b.tLast < 5) yw = olhaPara(b.last);
    }
  }
  const mt = D.tu * dt;
  b.yaw += clamp(wrapA(yw - b.yaw) * Math.min(1, dt * 14), -mt, mt);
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
}
