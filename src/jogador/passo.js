// O jogador a cada passo: andar, pular, mirar, atirar e lançar.
import {clamp, damp, lerp, PI, rnd, suave, V3, wrapA} from '../nucleo/util.js';
import {_v1} from '../nucleo/rascunho.js';
import {G, keys, mouse, P} from '../nucleo/estado.js';
import {camera} from '../render/cena.js';
import {MIRA} from '../armas/dados.js';
import {grenadeGeo} from '../armas/granadas.js';
import {clear, moveBody, ray} from '../mundo/colisao.js';
import {passo, snd} from '../audio/toca.js';
import {PN} from '../efeitos/particulas.js';
import {poeTremor, shake, treme} from '../efeitos/tiros.js';
import {dirOf, enemies} from '../atores/actor.js';
import {vm} from './vm.js';
import {arma, arrG, verP, W0} from './vista.js';
import {mirP} from './mira.js';
import {noMundo, poseArma, trilha} from './camadas.js';
import {ejeta} from './capsulas.js';
import {atiraP, manivela, recarrega, trocar} from './arma.js';
import {lanca} from './projeteis.js';
import {golpe} from './golpe.js';
import {sairColosso} from './colosso.js';
import {nasceP} from './nascimento.js';
import {hud} from '../ui/hud.js';
import {opt} from '../ui/opcoes.js';

// Assistência: perto de um inimigo visível a mira desacelera e acompanha parte do movimento dele.
function assiste(dt) {
  const on = opt.ass === '1';
  P.at = (P.at || 0) - dt;
  if (!on || P.mech) return 1;
  const e = camera.position,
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
  const t = P.al;
  if (!t || !t.alive) return 1;
  const c = t.chest(),
    y = Math.atan2(-(c.x - e.x), -(c.z - e.z)),
    p = Math.atan2(c.y - e.y, Math.hypot(c.x - e.x, c.z - e.z));
  if (P.ay !== null && P.ay !== undefined) {
    const k = lerp(0.28, 0.5, P.ads);
    P.yaw += clamp(wrapA(y - P.ay), -0.05, 0.05) * k;
    P.pitch += clamp(p - P.ap, -0.05, 0.05) * k;
  }
  P.ay = y;
  P.ap = p;
  return 0.52;
}

export function stepPlayer(dt) {
  const pk = P.cls.v,
    alive = P.alive;
  if (!alive) {
    P.tResp -= dt;
    hud.volta(P.tResp);
    const k = P.killer;
    if (k && k.alive) {
      const c = k.chest(),
        e = camera.position,
        y = Math.atan2(-(c.x - e.x), -(c.z - e.z)),
        p = Math.atan2(c.y - e.y, Math.hypot(c.x - e.x, c.z - e.z));
      P.yaw += wrapA(y - P.yaw) * Math.min(1, dt * 4);
      P.pitch = damp(P.pitch, p, 4, dt);
    }
    P.eyeY = damp(P.eyeY, 0.5, 5, dt);
    camera.position.y = damp(camera.position.y, P.pos.y + 0.5, 5, dt);
    camera.rotation.set(P.pitch, P.yaw, damp(camera.rotation.z, 0.3, 3, dt));
    mouse.dx = mouse.dy = 0;
    if (P.tResp <= 0 && (P.tResp < -9 || mouse.l || keys.Space || keys.KeyF)) nasceP();
    return;
  }
  if (P.tro >= 0 && P.sw < 0.42) {
    P.cur = P.tro;
    P.tro = -1;
    P.wid = P.arm[P.cur].id;
    P.zm = 0;
    verP();
    vm.amp = vm.cur.pip ? vm.cur.pip[0] : 1;
    snd('trava', null, 0.5);
    hud.armaT = '';
  }
  const w = W0(),
    a = arma(),
    v = vm.cur,
    mp = !!hud.mp; // com o mapa aberto, mouse e teclas movem a mira do mapa
  // olhar: a sensibilidade acompanha a distância focal, então o mesmo gesto cobre a mesma fração da tela em qualquer ampliação
  const ad = suave(P.ads),
    foc = Math.tan(((P.fv || camera.fov) * PI) / 360) / Math.tan((opt.fov * PI) / 360),
    len = lerp(1, 1 / vm.amp, v.pip ? ad : 0),
    sens = opt.sens * 0.0021 * foc * len * lerp(1, opt.sensM, ad) * assiste(dt);
  if (!mp) {
    P.yaw -= mouse.dx * sens;
    P.pitch = clamp(P.pitch - mouse.dy * sens, -1.5, 1.5);
    vm.tx = clamp(((-mouse.dx * sens) / dt) * 0.0127, -0.07, 0.07);
    vm.ty = clamp(((mouse.dy * sens) / dt) * 0.0127, -0.06, 0.06);
    mouse.dx = mouse.dy = 0;
  }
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
  // movimento
  let ix = mp ? 0 : (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0),
    iz = mp ? 0 : (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const l = Math.hypot(ix, iz);
  if (l > 1) {
    ix /= l;
    iz /= l;
  }
  const shift = keys.ShiftLeft || keys.ShiftRight,
    quer = shift && iz > 0.4 && !P.mech,
    atir = mouse.l && P.rl <= 0 && !mp;
  P.sprint = quer && !P.cr && !mouse.r && !atir && P.mt <= 0 && l > 0.1;
  if (keys._c) {
    keys._c = 0;
    if (!P.mech) {
      if (P.sprint && P.ground && Math.hypot(P.vel.x, P.vel.z) > 5) {
        P.slide = 0.7;
        P.cr = true;
        snd('golpe', null, 0.3);
      } else if (!P.cr || !clearHead()) P.cr = !P.cr;
      vm.s.q.v -= 0.5;
    }
  }
  if (P.cr && P.slide <= 0 && quer && !mouse.r && !clearHead()) P.cr = false;
  P.h = P.cr ? 1.12 : 1.75;
  if (P.slide > 0) P.slide -= dt;
  let sp = 4.75 * w.vel * (pk === 'botas' ? 1.09 : 1) * (P.sprint ? 1.5 : 1) * (P.cr ? 0.52 : 1) * lerp(1, 0.62, P.ads);
  if (P.slide > 0) sp = 8.6 * (P.slide / 0.7) ** 0.5;
  const sy = Math.sin(P.yaw),
    cy = Math.cos(P.yaw),
    sl = P.slide > 0,
    fx = sl ? 0 : ix,
    fz = sl ? 1 : iz,
    wx = cy * fx - sy * fz,
    wz = -sy * fx - cy * fz,
    ac = P.ground ? (sl ? 4 : 13) : 2.6;
  P.vel.x = damp(P.vel.x, wx * sp, ac, dt);
  P.vel.z = damp(P.vel.z, wz * sp, ac, dt);
  if (keys._j) {
    keys._j = 0;
    if (P.ground && !P.mech && !mp) {
      if (P.cr && !clearHead()) {
        P.cr = false;
      }
      P.vel.y = pk === 'botas' ? 8.2 : 7;
      P.ground = false;
      P.slide = 0;
      vm.s.q.v -= 0.7;
    }
  }
  const y0 = P.pos.y;
  moveBody(P, dt);
  if (P.ground) P.eyeY -= P.pos.y - y0 > 0.02 ? P.pos.y - y0 : 0;
  if (P.land > 4) {
    vm.s.q.v -= P.land * 0.13;
    vm.s.qr.v -= P.land * 0.2;
    vm.s.dip.v += Math.min(0.2, P.land * 0.018) * 27;
    vm.s.cam.v += rnd(-1, 1) * P.land * 0.018;
    snd('land', null, clamp(P.land / 12, 0.2, 1));
  }
  P.dip = clamp(vm.s.dip.vai(0, dt), -0.03, 0.2);
  const mv = Math.hypot(P.vel.x, P.vel.z);
  if (P.ground && !sl) {
    const b0 = vm.bob;
    vm.bob += mv * dt * (P.sprint ? 1.25 : 1.6);
    P.steps += mv * dt;
    if (P.mech ? P.steps > 2.6 : Math.floor(vm.bob / PI - 0.75) > Math.floor(b0 / PI - 0.75) && mv > 0.6) {
      P.steps = 0; // o passo soa quando a câmera chega embaixo
      snd(passo(P.on.mat), null, P.mech ? 1.4 : P.cr ? 0.15 : P.sprint ? 0.55 : 0.32);
      if (P.mech) {
        treme(0.22);
        snd('land', null, 0.7);
        vm.s.q.v -= 0.5;
      }
    }
  }
  // vida
  if (G.t - P.tHurt > 4.2 && P.hp < P.max) P.hp = Math.min(P.max, P.hp + 38 * dt);
  if (P.mech) {
    P.mech.t -= dt;
    if (P.mech.t <= 0) sairColosso();
  }
  // mira: tempo depende da arma e da lente; o balanço da luneta some enquanto se prende a respiração
  P.cd -= dt;
  P.sw -= dt;
  P.mt -= dt;
  P.bl = damp(P.bl, 0, 7, dt);
  const M = MIRA[v.mira] || MIRA.ferro,
    tad = w.tAds * M.t * (pk === 'maos' ? 0.65 : 1),
    mira = mouse.r && P.rl <= 0 && P.sw <= 0.12 && P.tro < 0 && P.mt <= 0 && P.gt <= 0 && !mp;
  if (mira) vm.ins = 0;
  if (mira && P.ads === 0) snd('clic', null, 0.18);
  P.ads = clamp(P.ads + (mira ? dt : -dt * 1.25) / tad, 0, 1);
  vm.amp = damp(vm.amp, v.pip ? v.pip[P.zm % v.pip.length] : 1, 14, dt);
  const seg = v.pip && shift && P.ads > 0.7 && P.fol > 0 && !P.ofeg;
  if (seg) {
    P.fol -= dt / 4.5;
    if (P.fol <= 0) {
      P.fol = 0;
      P.ofeg = 1;
      snd('golpe', null, 0.3);
    }
    if (!P.sg) snd('inspira', null, 0.5);
  } else {
    P.fol = Math.min(1, P.fol + dt / 3.2);
    if (P.fol > 0.45) P.ofeg = 0;
  }
  P.sg = seg;
  P.og = damp(P.og, seg ? 0.05 : P.ofeg ? 1.9 : 1, seg ? 9 : 3, dt);
  const ba = ad * (v.mira === 'luneta' ? 0.0046 : v.pip ? 0.002 : 0.0007) * P.og * (P.cr ? 0.5 : 1) * (1 + mv * 0.55);
  P.ox = Math.sin(G.t * 0.83) * ba + Math.sin(G.t * 2.1 + 1) * ba * 0.35;
  P.oy = Math.sin(G.t * 1.27 + 0.6) * ba * 0.8 + Math.cos(G.t * 2.6) * ba * 0.3;
  // armas
  if (P.rl > 0) {
    const o = P.rl;
    P.rl += dt / (P.rt * (pk === 'maos' ? 0.65 : 1));
    const T = trilha(v);
    for (const [k, s] of T.ev)
      if (k <= P.rv && o * P.rv < k && P.rl * P.rv >= k) {
        if ((s === 'puxa' || s === 'empurra') && !P.vz) continue;
        if (s === 'ejeta') {
          snd('encaixe', null, 0.5);
          ejeta(vm.cur.f.capsula.todas ? w.pente : Math.max(1, w.pente - a.mag));
        } else snd(s, null, 0.6);
        if (s === 'encaixe' || s === 'pancada' || s === 'cartucho') {
          vm.s.q.v += 0.2;
          vm.s.nd.v += rnd(5, 9);
        }
        if (v.f.escapa === s) {
          const p = noMundo(v.piv.eject, _v1);
          for (let i = 0; i < 5; i++)
            PN.emit(
              p.x,
              p.y,
              p.z,
              rnd(-0.12, 0.12),
              rnd(0.25, 0.5),
              rnd(-0.12, 0.12),
              rnd(0.35, 0.6),
              0.012,
              0.09,
              0xe9e2d4,
              0.3,
              -0.2,
              2,
            );
        }
      }
    if (w.um && P.rf === 1 && o < 0.71 && P.rl >= 0.71) {
      a.mag++;
      a.res--;
    }
    if (P.rl >= 1) {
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
  }
  const pr = mouse.l && P.sw <= 0 && P.tro < 0 && P.mt <= 0 && P.gt <= 0 && !P.sprint && !mp;
  if (w.giro) {
    P.giro = clamp(P.giro + (pr && a.mag > 0 && P.rl <= 0 ? dt : -dt * 0.8) / w.giro, 0, 1);
    vm.spin += P.giro * dt * 20;
  }
  if (w.manivela) {
    if (a.cg === undefined) a.cg = 1;
    manivela(dt, w, a);
  } else vm.mn = 0;
  if (pr && P.cd <= 0 && (!w.manivela || a.cg >= 1 || a.mag <= 0)) {
    if (P.rl > 0 && a.mag > 0 && !w.auto && !P.tr) P.rl = 0;
    if (P.rl <= 0 && a.mag > 0 && (w.auto || !P.tr) && (!w.giro || P.giro > 0.98)) atiraP(w, a);
    else if (a.mag <= 0 && !P.tr) {
      snd('clic', null, 0.8);
      if (a.res > 0) recarrega();
      else if (!P.mech) trocar(1 - P.cur);
    }
    P.tr = 1;
  }
  if (!mouse.l) P.tr = 0;
  if (a.mag <= 0 && P.rl <= 0 && P.cd < -0.15 && a.res > 0) recarrega();
  if (vm.cic > 0) {
    const o = vm.cic;
    vm.cic += dt / ((60 / w.rpm) * 0.9);
    for (const [k, s, e] of v.f.ciclo ? v.f.ciclo.ev : [])
      if (o < k && vm.cic >= k) {
        snd(s, null, 0.6);
        if (e) ejeta(1);
      }
    if (vm.cic >= 1) vm.cic = 0;
  }
  if (keys._r) {
    keys._r = 0;
    recarrega();
  }
  if (keys._f) {
    keys._f = 0;
    if (!P.mech && P.rl <= 0 && P.ads < 0.1 && P.sw <= 0 && P.gt <= 0 && P.mt <= 0 && vm.cic <= 0 && vm.mn <= 0)
      vm.ins = 0.0001;
  }
  if (vm.ins > 0) {
    const o = vm.ins;
    vm.ins += dt / 3.1;
    for (const [k, s] of (v.insp || {ev: []}).ev)
      if (o < k && vm.ins >= k) {
        if (s === 'gira') vm.spin += 0.52 * (v.insp.volta || 14);
        else snd(s, null, 0.4);
      }
    if (vm.ins >= 1 || P.sprint) vm.ins = 0;
  }
  if (keys._v) {
    keys._v = 0;
    if (P.mt <= 0 && P.gt <= 0 && !P.mech && !mp) {
      P.mt = 0.62;
      P.mh = 0;
      P.rl = 0;
      vm.ins = 0;
      P.mg = !P.mg;
      snd('golpe', null, 0.6);
    }
  }
  if (P.mt > 0 && !P.mh && P.mt < 0.42) {
    P.mh = 1;
    golpe();
  }
  if (keys._g) {
    keys._g = 0;
    if (P.gt <= 0 && P.mt <= 0 && !P.mech && !mp) {
      if (P.gr > 0) {
        P.gt = 0.78;
        P.gl = 0;
        P.rl = 0;
        vm.ins = 0;
        arrG.obj.geometry = grenadeGeo(P.cls.g);
        arrG.obj.scale.setScalar(P.cls.g === 'mina' ? 0.62 : 1);
        arrG.obj.visible = true;
        snd('clic', null, 0.7);
      } else hud.nota('No grenades');
    }
  }
  if (P.gt > 0) {
    P.gt -= dt;
    if (!P.gl && P.gt < 0.3) {
      P.gl = 1;
      P.gr--;
      arrG.obj.visible = false;
      snd('golpe', null, 0.5);
      const f = dirOf(P.yaw, P.pitch),
        t = P.cls.g;
      lanca(
        P,
        t,
        camera.position.clone().addScaledVector(f, 0.4),
        f.multiplyScalar(t === 'mina' ? 5 : 17).add(V3(P.vel.x * 0.5, t === 'mina' ? 1 : 3.4, P.vel.z * 0.5)),
      );
    }
  }
  // câmera
  const ey = P.mech ? 2.35 : P.slide > 0 ? 0.85 : P.cr ? 1.08 : 1.62;
  P.eyeY = damp(P.eyeY, ey, 12, dt);
  const bk = (1 - P.ads * 0.9) * (P.ground ? 1 : 0.2),
    by = Math.sin(vm.bob * 2) * 0.028 * clamp(mv / 6, 0, 1) * bk,
    bx = Math.cos(vm.bob) * 0.022 * clamp(mv / 6, 0, 1) * bk;
  poeTremor(Math.max(0, shake - dt * 2.1 * (shake + 0.3)));
  const q = shake * shake * 0.05 * (1 - ad * 0.5);
  P.inc = damp(P.inc || 0, -ix * 0.014 * clamp(mv / 5, 0, 1) + (P.slide > 0 ? 0.07 : 0), 9, dt);
  camera.position.set(P.pos.x + cy * bx, P.pos.y + P.eyeY + by - P.dip, P.pos.z - sy * bx);
  camera.rotation.set(P.pitch + P.oy + rnd(-q, q), P.yaw + P.ox + rnd(-q, q), rnd(-q, q) + P.inc + vm.s.cam.vai(0, dt));
  camera.rotation.x -= P.dip * 0.1 * (1 - ad);
  P.fk = damp(P.fk || 1, P.sprint ? 1.07 : P.slide > 0 ? 1.1 : 1, 8, dt);
  P.fv = lerp(opt.fov * P.fk, opt.fov * (v.pip ? 0.78 : w.zoom), ad);
  const fv = P.fv + vm.s.fov.vai(0, dt);
  if (Math.abs(camera.fov - fv) > 0.005) {
    camera.fov = fv;
    camera.updateProjectionMatrix();
  }
  poseArma(dt, W0(), arma(), mv);
}

const clearHead = () => ray(P.pos.x, P.pos.y + 1, P.pos.z, 0, 1, 0, 0.8) < 0.78; // verdadeiro se há teto sobre quem está agachado
