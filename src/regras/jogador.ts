// O jogador a cada passo: andar, pular, mirar, atirar e lançar.
// O giro do mouse entra por fora, a cada quadro da tela (jogador/olhar.js), para a mira não ter atraso.
import {clamp, damp, lerp, PI, suave, V3, wrapA} from '../nucleo/util.ts';
import {arma, pipP, miraP, W0} from './arma-na-mao.ts';
import {MIRA, type Arma, type IdMira} from './armas.ts';
import {dirOf, enemies} from './ator.ts';
import {clear, moveBody, ray} from './colisao.ts';
import {sairColosso} from './colosso.ts';
import {opt} from './escolhas.ts';
import {G, keys, mouse, P} from './estado.ts';
import {emite} from './eventos.ts';
import {atiraP, manivela, recarrega, trocar} from './gatilho.ts';
import {golpe} from './golpe.ts';
import {lanca} from './granadas.ts';
import type {ArmaNaMao} from './jogador-estado.ts';
import {mirP} from './mira.ts';
import {nasceP} from './nasce-jogador.ts';

/** Duração do golpe, do arremesso e da inspeção, em segundos. */
export const T_GOLPE = 0.62,
  T_ARREMESSO = 0.78,
  T_INSPECAO = 3.1;

/** Consome um aperto de tecla. */
const apertou = (k: string) => {
  if (!keys[k]) return false;
  keys[k] = 0;
  return true;
};

/** Há teto sobre quem está agachado. */
const tetoBaixo = () => ray(P.pos.x, P.pos.y + 1, P.pos.z, 0, 1, 0, 0.8) < 0.78;

/** Do olho até o peito do alvo: giro e inclinação. */
function anguloAte(c: {x: number; y: number; z: number}): [number, number] {
  const e = P.olho;
  return [Math.atan2(-(c.x - e.x), -(c.z - e.z)), Math.atan2(c.y - e.y, Math.hypot(c.x - e.x, c.z - e.z))];
}

function morto(dt: number) {
  P.tResp -= dt;
  const k = P.killer;
  if (k && k.alive) {
    const [y, p] = anguloAte(k.chest());
    P.yaw += wrapA(y - P.yaw) * Math.min(1, dt * 4);
    P.pitch = damp(P.pitch, p, 4, dt);
  }
  P.eyeY = damp(P.eyeY, 0.5, 5, dt);
  P.olho.y = damp(P.olho.y, P.pos.y + 0.5, 5, dt);
  if (P.tResp <= 0 && (P.tResp < -9 || mouse.l || keys.Space || keys.KeyF)) nasceP();
}

/** Assistência: perto de um inimigo visível a mira desacelera (P.ak) e acompanha parte do movimento dele. */
function assiste(dt: number) {
  P.at -= dt;
  P.ak = 1;
  if (opt.ass !== '1' || P.mech) return;
  const e = P.olho,
    f = mirP();
  if (P.at <= 0) {
    P.at = 0.09;
    let b = null,
      bd = lerp(0.105, 0.05, P.ads);
    for (const t of enemies(P.team)) {
      const c = t.chest().sub(e),
        d = c.length();
      if (d > 55) continue;
      const an = Math.acos(clamp(c.normalize().dot(f), -1, 1));
      if (an < bd + 0.35 / d && clear(e, t.chest())) {
        bd = an;
        b = t;
      }
    }
    if (b !== P.al) {
      P.al = b;
      P.ay = null;
    }
  }
  if (!P.al || !P.al.alive) return;
  const [y, p] = anguloAte(P.al.chest());
  if (P.ay !== null) {
    const k = lerp(0.28, 0.5, P.ads);
    P.yaw += clamp(wrapA(y - P.ay), -0.05, 0.05) * k;
    P.pitch += clamp(p - P.ap, -0.05, 0.05) * k;
  }
  P.ay = y;
  P.ap = p;
  P.ak = 0.52;
}

/** O recuo sobe em poucos quadros e desce devagar quando se para de atirar. */
function recuo(dt: number) {
  const kp = P.rp * Math.min(1, dt * 26);
  P.rp -= kp;
  P.pitch = Math.min(1.5, P.pitch + kp);
  P.arr += kp;
  const ky = P.ry * Math.min(1, dt * 26);
  P.ry -= ky;
  P.yaw += ky;
  if (P.cd < -0.05 && P.arr > 0) {
    const b = Math.min(P.arr, P.arr * dt * 8);
    P.arr -= b;
    P.pitch -= b * 0.7;
  }
  if (P.cd < -0.2) P.raf = 0;
}

function anda(dt: number, w: Arma) {
  const mp = P.mapa,
    tecla = (a: string, b: string) => (keys[a] || keys[b] ? 1 : 0),
    botas = P.cls.v === 'botas';
  let ix = mp ? 0 : tecla('KeyD', 'ArrowRight') - tecla('KeyA', 'ArrowLeft'),
    iz = mp ? 0 : tecla('KeyW', 'ArrowUp') - tecla('KeyS', 'ArrowDown');
  const l = Math.hypot(ix, iz);
  if (l > 1) {
    ix /= l;
    iz /= l;
  }
  P.ix = ix;
  const quer = (keys.ShiftLeft || keys.ShiftRight) && iz > 0.4 && !P.mech,
    atira = mouse.l && P.rl <= 0 && !mp;
  P.sprint = !!(quer && !P.cr && !mouse.r && !atira && P.mt <= 0 && l > 0.1);
  if (apertou('_c') && !P.mech) {
    const desliza = P.sprint && P.ground && Math.hypot(P.vel.x, P.vel.z) > 5;
    if (desliza) {
      P.slide = 0.7;
      P.cr = true;
    } else if (!P.cr || !tetoBaixo()) P.cr = !P.cr;
    emite('agacha', {desliza});
  }
  if (P.cr && P.slide <= 0 && quer && !mouse.r && !tetoBaixo()) P.cr = false;
  P.h = P.cr ? 1.12 : 1.75;
  if (P.slide > 0) P.slide -= dt;
  const sl = P.slide > 0,
    sp = sl
      ? 8.6 * (P.slide / 0.7) ** 0.5
      : 4.75 * w.vel * (botas ? 1.09 : 1) * (P.sprint ? 1.5 : 1) * (P.cr ? 0.52 : 1) * lerp(1, 0.62, P.ads),
    sy = Math.sin(P.yaw),
    cy = Math.cos(P.yaw),
    fx = sl ? 0 : ix,
    fz = sl ? 1 : iz,
    ac = P.ground ? (sl ? 4 : 13) : 2.6;
  P.vel.x = damp(P.vel.x, (cy * fx - sy * fz) * sp, ac, dt);
  P.vel.z = damp(P.vel.z, (-sy * fx - cy * fz) * sp, ac, dt);
  if (apertou('_j') && P.ground && !P.mech && !mp) {
    if (P.cr && !tetoBaixo()) P.cr = false;
    P.vel.y = botas ? 8.2 : 7;
    P.ground = false;
    P.slide = 0;
    emite('pula', {});
  }
  const y0 = P.pos.y;
  moveBody(P, dt);
  if (P.ground) P.eyeY -= P.pos.y - y0 > 0.02 ? P.pos.y - y0 : 0;
  if (P.land > 4) {
    P.queda.v += Math.min(0.2, P.land * 0.018) * 27;
    emite('pousa', {forca: P.land});
  }
  P.dip = clamp(P.queda.vai(0, dt), -0.03, 0.2);
  const mv = (P.mv = Math.hypot(P.vel.x, P.vel.z));
  if (P.ground && !sl) {
    const b0 = P.bob;
    P.bob += mv * dt * (P.sprint ? 1.25 : 1.6);
    P.steps += mv * dt;
    // o passo soa quando a câmera chega embaixo
    if (P.mech ? P.steps > 2.6 : Math.floor(P.bob / PI - 0.75) > Math.floor(b0 / PI - 0.75) && mv > 0.6) {
      P.steps = 0;
      emite('passo', {mat: P.on!.mat});
    }
  }
}

/** Tempo de mira depende da arma e da lente; o balanço da luneta some enquanto se prende a respiração. */
function aponta(dt: number, w: Arma, m: IdMira) {
  const M = MIRA[m],
    shift = keys.ShiftLeft || keys.ShiftRight,
    mira = mouse.r && P.rl <= 0 && P.sw <= 0.12 && P.tro < 0 && P.mt <= 0 && P.gt <= 0 && !P.mapa;
  if (mira) {
    P.ins = 0;
    if (P.ads === 0) emite('mira', {});
  }
  const ad = suave(P.ads);
  P.ads = clamp(P.ads + (mira ? dt : -dt * 1.25) / (w.tAds * M.t * (P.cls.v === 'maos' ? 0.65 : 1)), 0, 1);
  P.amp = damp(P.amp, M.pip ? M.pip[P.zm % M.pip.length] : 1, 14, dt);
  const seg = !!(M.pip && shift && P.ads > 0.7 && P.fol > 0 && !P.ofeg);
  if (seg) {
    P.fol -= dt / 4.5;
    if (P.fol <= 0) {
      P.fol = 0;
      P.ofeg = true;
      emite('semFolego', {});
    }
    if (!P.sg) emite('prendeFolego', {});
  } else {
    P.fol = Math.min(1, P.fol + dt / 3.2);
    if (P.fol > 0.45) P.ofeg = false;
  }
  P.sg = seg;
  P.og = damp(P.og, seg ? 0.05 : P.ofeg ? 1.9 : 1, seg ? 9 : 3, dt);
  const ba = ad * (m === 'luneta' ? 0.0046 : M.pip ? 0.002 : 0.0007) * P.og * (P.cr ? 0.5 : 1) * (1 + P.mv * 0.55);
  P.ox = Math.sin(G.t * 0.83) * ba + Math.sin(G.t * 2.1 + 1) * ba * 0.35;
  P.oy = Math.sin(G.t * 1.27 + 0.6) * ba * 0.8 + Math.cos(G.t * 2.6) * ba * 0.3;
}

function recarregando(dt: number, w: Arma, a: ArmaNaMao) {
  if (P.rl <= 0) return;
  const o = P.rl;
  P.rl += dt / (P.rt * (P.cls.v === 'maos' ? 0.65 : 1));
  emite('recarregando', {de: o * P.rv, ate: P.rl * P.rv, total: P.rv});
  if (w.um && P.rf === 1 && o < 0.71 && P.rl >= 0.71) {
    a.mag++;
    a.res--;
  }
  if (P.rl < 1) return;
  if (!w.um) {
    P.rl = 0;
    const n = Math.min(w.pente - a.mag, a.res);
    a.mag += n;
    a.res -= n;
  } else if (P.rf === 2) P.rl = 0;
  else if (a.mag < w.pente && a.res > 0) {
    P.rf = 1;
    P.rl = 0.0001;
    P.rt = w.rec;
  } else {
    P.rf = 2;
    P.rl = 0.0001;
    P.rt = P.vz ? 0.66 : 0.4;
  }
}

function dispara(dt: number, w: Arma, a: ArmaNaMao) {
  const pr = mouse.l && P.sw <= 0 && P.tro < 0 && P.mt <= 0 && P.gt <= 0 && !P.sprint && !P.mapa;
  if (w.giro) P.giro = clamp(P.giro + (pr && a.mag > 0 && P.rl <= 0 ? dt : -dt * 0.8) / w.giro, 0, 1);
  if (w.manivela) manivela(dt, w.manivela, a);
  else P.mn = 0;
  if (pr && P.cd <= 0 && (!w.manivela || a.cg >= 1 || a.mag <= 0)) {
    if (P.rl > 0 && a.mag > 0 && !w.auto && !P.tr) P.rl = 0;
    if (P.rl <= 0 && a.mag > 0 && (w.auto || !P.tr) && (!w.giro || P.giro > 0.98)) atiraP(w, a);
    else if (a.mag <= 0 && !P.tr) {
      emite('gatilhoSeco', {});
      if (a.res > 0) recarrega();
      else if (!P.mech) trocar(1 - P.cur);
    }
    P.tr = 1;
  }
  if (!mouse.l) P.tr = 0;
  if (a.mag <= 0 && P.rl <= 0 && P.cd < -0.15 && a.res > 0) recarrega();
  if (P.cic > 0) {
    const o = P.cic;
    P.cic += dt / ((60 / w.rpm) * 0.9);
    emite('ciclo', {de: o, ate: P.cic});
    if (P.cic >= 1) P.cic = 0;
  }
  if (apertou('_r')) recarrega();
}

function inspeciona(dt: number) {
  if (
    apertou('_f') &&
    !P.mech &&
    P.rl <= 0 &&
    P.ads < 0.1 &&
    P.sw <= 0 &&
    P.gt <= 0 &&
    P.mt <= 0 &&
    P.cic <= 0 &&
    P.mn <= 0
  )
    P.ins = 0.0001;
  if (P.ins <= 0) return;
  const o = P.ins;
  P.ins += dt / T_INSPECAO;
  emite('inspecionando', {de: o, ate: P.ins});
  if (P.ins >= 1 || P.sprint) P.ins = 0;
}

function golpeia() {
  if (apertou('_v') && P.mt <= 0 && P.gt <= 0 && !P.mech && !P.mapa) {
    P.mt = T_GOLPE;
    P.mh = false;
    P.rl = 0;
    P.ins = 0;
    P.mg = !P.mg;
    emite('golpeia', {});
  }
  if (P.mt > 0 && !P.mh && P.mt < 0.42) {
    P.mh = true;
    golpe();
  }
}

function arremessa(dt: number) {
  if (apertou('_g') && P.gt <= 0 && P.mt <= 0 && !P.mech && !P.mapa) {
    if (P.gr > 0) {
      P.gt = T_ARREMESSO;
      P.gl = false;
      P.rl = 0;
      P.ins = 0;
      emite('pegaGranada', {g: P.cls.g});
    } else emite('semGranada', {});
  }
  if (P.gt <= 0) return;
  P.gt -= dt;
  if (P.gl || P.gt >= 0.3) return;
  P.gl = true;
  P.gr--;
  emite('soltaGranada', {});
  const f = dirOf(P.yaw, P.pitch),
    mina = P.cls.g === 'mina';
  lanca(
    P,
    P.cls.g,
    P.olho.clone().addScaledVector(f, 0.4),
    f.multiplyScalar(mina ? 5 : 17).add(V3(P.vel.x * 0.5, mina ? 1 : 3.4, P.vel.z * 0.5)),
  );
}

/** Altura e balanço da cabeça. */
function cabeca(dt: number) {
  P.eyeY = damp(P.eyeY, P.mech ? 2.35 : P.slide > 0 ? 0.85 : P.cr ? 1.08 : 1.62, 12, dt);
  const k = (1 - P.ads * 0.9) * (P.ground ? 1 : 0.2),
    anda = clamp(P.mv / 6, 0, 1),
    by = Math.sin(P.bob * 2) * 0.028 * anda * k,
    bx = Math.cos(P.bob) * 0.022 * anda * k;
  P.olho.set(P.pos.x + Math.cos(P.yaw) * bx, P.pos.y + P.eyeY + by - P.dip, P.pos.z - Math.sin(P.yaw) * bx);
}

export function stepPlayer(dt: number) {
  if (!P.alive) return morto(dt);
  if (P.tro >= 0 && P.sw < 0.42) {
    P.cur = P.tro;
    P.tro = -1;
    P.wid = P.arm[P.cur].id;
    P.zm = 0;
    P.amp = pipP()?.[0] ?? 1;
    emite('armaNaMao', {trocou: true});
  }
  const w = W0(),
    a = arma(),
    m = miraP();
  assiste(dt);
  recuo(dt);
  anda(dt, w);
  if (G.t - P.tHurt > 4.2 && P.hp < P.max) P.hp = Math.min(P.max, P.hp + 38 * dt);
  if (P.mech) {
    P.mech.t -= dt;
    if (P.mech.t <= 0) sairColosso();
  }
  P.cd -= dt;
  P.sw -= dt;
  P.mt -= dt;
  P.bl = damp(P.bl, 0, 7, dt);
  aponta(dt, w, m);
  recarregando(dt, w, a);
  dispara(dt, w, a);
  inspeciona(dt);
  golpeia();
  arremessa(dt);
  cabeca(dt);
}
