// Tiro, dano, explosão e abate.
import {clamp, lerp, rnd, V3} from '../nucleo/util.js';
import {A, G, P} from '../nucleo/estado.js';
import {camera} from '../render/cena.js';
import {W} from '../armas/dados.js';
import {ARSENAL, PADRAO} from '../armas/ficha.js';
import {clear, HIT, ray} from '../mundo/colisao.js';
import {barrels, killBarrel} from '../mundo/barris.js';
import {abreValvula} from '../mundo/valvulas.js';
import {snd} from '../audio/toca.js';
import {spark, steam} from '../efeitos/particulas.js';
import {bolt, boomFx, COR_MAG, crava, feixe, gears, impact, rastro, tracer, treme} from '../efeitos/tiros.js';
import {enemies} from './actor.js';
import {rayActors} from './tiro.js';
import {DIF} from '../partida/dificuldade.js';
import {sairColosso} from '../jogador/colosso.js';
import {ganha, premia} from '../jogador/premios.js';
import {morri} from '../jogador/morte.js';
import {fimJogo} from '../partida/fim.js';
import {hud} from '../ui/hud.js';
import {DEV} from '../dev/estado.js';

export function shoot(a, wid, o, d, mz) {
  const w = W[wid],
    wt = ray(o.x, o.y, o.z, d.x, d.y, d.z, 160),
    wc = HIT.c,
    n = V3(HIT.nx, HIT.ny, HIT.nz),
    R = rayActors(o, d, wt, a.team),
    end = o.clone().addScaledVector(d, R.t),
    alem = [];
  let hit = null;
  if (w.fura && (R.a || R.e)) {
    const fora = new Set([R.a || R.e]);
    for (let q = R; (q.a || q.e) && alem.length < 5;) {
      q = rayActors(o, d, wt, a.team, fora);
      fora.add(q.a || q.e);
      alem.push(q);
    }
  } // tiro perfurante: segue até a parede
  const fim = alem.length ? o.clone().addScaledVector(d, alem[alem.length - 1].t) : end;
  const dm = t => lerp(w.dano[0], w.dano[1], clamp((t - w.alc[0]) / (w.alc[1] - w.alc[0]), 0, 1));
  if (w.arco) bolt(mz, end, 0.12 + R.t * 0.008);
  else if (w.fura) {
    feixe(mz, fim, 0.05, 0.3, COR_MAG);
    rastro(mz, fim);
    spark(fim.x, fim.y, fim.z, 12, 5, 0xff3a24, -d.x, 0.4, -d.z);
  } else tracer(mz, end, ...(ARSENAL[wid] || PADRAO).traco);
  if (R.a) {
    const hd = R.z === 'c',
      q = dm(R.t) * (hd ? w.cab : R.z === 'p' ? 0.85 : 1);
    spark(end.x, end.y, end.z, 4, 3, hd ? 0xfff0c0 : 0xffa040, -d.x, 0.3, -d.z);
    if (Math.random() < 0.35) gears(end, 1, 2.5);
    hurt(R.a, q, a, wid, {hd, dir: d, dist: R.t});
    hit = {a: R.a, hd};
    if (w.arco) {
      let c = R.a;
      const vis = new Set([c]);
      for (let k = 0; k < 2; k++) {
        const m = enemies(a.team).filter(
          e => !vis.has(e) && e.pos.distanceTo(c.pos) < 6 && clear(c.chest(), e.chest()),
        )[0];
        if (!m) break;
        bolt(c.chest(), m.chest(), 0.3);
        hurt(m, 26, a, wid, {dir: d, dist: 0});
        vis.add(m);
        c = m;
      }
    }
  } else if (R.e) {
    spark(end.x, end.y, end.z, 5, 4);
    R.e.hurt(dm(Math.min(R.t, w.alc[0])), a, wid);
    hit = {e: R.e};
  } else if (wc) {
    if (wc.barrel !== undefined) hitBarrel(wc.barrel, dm(wt), a);
    if (wc.valv !== undefined) abreValvula(wc.valv, a);
    impact(end, n, wc.mat);
    if (ARSENAL[wid] && ARSENAL[wid].crava) crava(end, d);
  }
  for (const q of alem) {
    if (q.a)
      hurt(q.a, dm(q.t) * (q.z === 'c' ? 2 : q.z === 'p' ? 0.85 : 1), a, wid, {hd: q.z === 'c', dir: d, dist: q.t});
    else if (q.e) q.e.hurt(dm(Math.min(q.t, w.alc[0])), a, wid);
    else if (wc) {
      if (wc.barrel !== undefined) hitBarrel(wc.barrel, dm(wt), a);
      if (wc.valv !== undefined) abreValvula(wc.valv, a);
      impact(fim, n, wc.mat);
    }
  }
  if (P && P.alive && a.team !== P.team && !(R.a === P)) {
    const e = camera.position,
      t = clamp(e.clone().sub(mz).dot(d), 0, R.t),
      q = mz.clone().addScaledVector(d, t).distanceTo(e);
    if (q < 1.4 && t > 3 && Math.random() < 0.5) snd('zunido', mz.clone().addScaledVector(d, t), 0.8);
  }
  a.shown = G.t;
  return hit;
}

export function hitBarrel(i, dmg, src) {
  const b = barrels[i];
  if (!b.alive) return;
  b.hp -= dmg;
  if (b.hp > 0) return;
  killBarrel(i);
  setTimeout(() => explode(V3(b.x, b.y + 0.5, b.z), 5.2, 130, src, 'barril'), 60);
}

export function explode(p, r, dmg, src, wid) {
  if (G.estado === 'menu') return;
  boomFx(p, r);
  const o = p.clone();
  o.y += 0.35;
  for (const a of A) {
    if (!a.alive || (src && a.team === src.team && a !== src)) continue;
    const c = a.chest(),
      d = c.distanceTo(p);
    if (d > r || !(clear(o, c) || clear(o, a.eye()))) continue;
    hurt(a, dmg * (1 - (d / r) * 0.72) * (a === src ? 0.5 : 1), src, wid, {dir: c.sub(p).normalize(), big: 1, dist: 0});
  }
  for (const e of [...G.ent])
    if (e.alive && e.hurt && (!src || e.team !== src.team) && e.pos.distanceTo(p) < r + 1.5) e.hurt(dmg, src, wid);
  barrels.forEach((b, i) => {
    if (b.alive && Math.hypot(b.x - p.x, b.z - p.z, b.y - p.y) < r * 0.8)
      setTimeout(() => hitBarrel(i, 99, src), 120 + rnd(120));
  });
}

export function hurt(v, dmg, src, wid, o = {}) {
  if (
    !v.alive ||
    G.estado !== 'jogo' ||
    (v.isP && DEV.protege()) ||
    (src && src.team === v.team && src !== v) ||
    v.prot > G.t
  )
    return;
  if (v.isP && src && !src.isP) {
    dmg *= DIF[G.dif].dm;
    if (W[wid] && W[wid].teto && !o.hd && G.dif < 2) dmg = Math.min(dmg, W[wid].teto);
  }
  if (v.man && dmg > 4) v.man.flinch(o.dir || V3(), Math.min(1.4, dmg / 40));
  if (src && src.isP && v !== src) {
    hud.marca(o.hd, false);
    snd(o.hd ? 'head' : 'hit', null, 0.7);
  }
  v.tHurt = G.t;
  if (v.isP) {
    hud.dir(src);
    snd('hurt', null, 0.6);
    treme(0.25);
    if (P.mech) {
      P.mech.hp -= dmg;
      if (P.mech.hp <= 0) sairColosso(true);
      return;
    }
  }
  if (src && src !== v) v.by.set(src, (v.by.get(src) || 0) + dmg);
  v.hp -= dmg;
  if (!v.isP && src && src !== v && !v.vis) {
    v.last = src.pos.clone();
    v.tLast = G.t;
    v.alert = G.t;
  }
  if (v.hp <= 0) kill(v, src, wid, o);
}

// Quem quer saber de um abate dos autômatos entra aqui; assim as séries dependem do combate, e não o contrário.
export const aoAbater = [];

export function kill(v, src, wid, o) {
  v.alive = false;
  v.hp = 0;
  v.d++;
  const suic = !src || src === v,
    sk = v.streak;
  v.streak = 0;
  v.tResp = v.isP ? 4.5 : rnd(3, 4.6);
  v.killer = suic ? null : src;
  const c = v.chest();
  steam(c.x, c.y, c.z, 7, 0.8);
  spark(c.x, c.y, c.z, 14, 5);
  gears(c, 7, 4);
  snd('morre', c, 0.9);
  if (v.man) v.man.die(o.dir || V3(0, 0, 0), o.big || (W[wid] && W[wid].derruba));
  G.pts[suic ? 1 - v.team : src.team]++;
  for (const [a, d] of v.by)
    if (a !== src && a.team !== v.team && d > 25) {
      a.as++;
      a.sc += 25;
      if (a.isP) ganha(25, 'Assist');
    }
  v.by.clear();
  hud.feed(src, v, wid, o.hd);
  if (!suic) {
    src.k++;
    src.streak++;
    src.sc += 100;
    if (src.isP) premia(v, wid, o, sk);
    else for (const f of aoAbater) f(src);
  }
  if (v.isP) morri(src, wid);
  if (Math.max(...G.pts) >= G.lim && !DEV.semFim) fimJogo();
}
