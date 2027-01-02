// Tiro, dano, explosão e abate.
import type {Vector3} from 'three';
import {clamp, lerp, V3} from '../nucleo/util.ts';
import {daqui} from './agenda.ts';
import {ajustes} from './ajustes.ts';
import {CANHOES, W, balistica, type Causa, type IdArma, type IdCanhao} from './armas.ts';
import {enemies, type Actor} from './ator.ts';
import {barrels, killBarrel} from './barris.ts';
import {HIT, clear, ray} from './colisao.ts';
import {sairColosso} from './colosso.ts';
import {dado} from './dado.ts';
import {DIF} from './dificuldade.ts';
import {A, G, P} from './estado.ts';
import {emite} from './eventos.ts';
import {ganha} from './ganha.ts';
import {fechaMapa} from './mapa-de-alvos.ts';
import {rayActors, type Acerto} from './raios.ts';
import {ehBlindada, type Blindada} from './serie.ts';
import {abreValvula} from './valvulas.ts';

/** Como o golpe chegou. */
export interface Golpe {
  /** De onde para onde. */
  dir?: Vector3;
  /** Na cabeça. */
  hd?: boolean;
  /** Joga o corpo longe. */
  big?: boolean;
  /** Metros até quem atirou. */
  dist?: number;
}

/** Resolve um projétil que voa reto: acha o que ele acerta e aplica o dano. */
export function shoot(a: Actor, arma: IdArma | IdCanhao, o: Vector3, d: Vector3, boca: Vector3 | null) {
  const w = arma in CANHOES ? CANHOES[arma as IdCanhao] : W[arma as IdArma],
    wt = ray(o.x, o.y, o.z, d.x, d.y, d.z, 160),
    wc = HIT.c,
    n = V3(HIT.nx, HIT.ny, HIT.nz),
    R = rayActors(o, d, wt, a.team),
    fim = o.clone().addScaledVector(d, R.t),
    alem: Acerto[] = [];
  if (w.fura && (R.a || R.e)) {
    const fora = new Set<Actor | Blindada>([(R.a || R.e)!]);
    for (let q = R; (q.a || q.e) && alem.length < 5;) {
      q = rayActors(o, d, wt, a.team, fora);
      const alvo = q.a || q.e;
      if (alvo) fora.add(alvo);
      alem.push(q);
    }
  } // tiro perfurante: segue até a parede
  const ate = alem.length ? o.clone().addScaledVector(d, alem[alem.length - 1].t) : fim;
  emite('tiro', {a, arma, de: o, dir: d, boca, acerto: R, fim, alem, ate, parede: wc && {mat: wc.mat, n}});

  const dm = (t: number) => lerp(w.dano[0], w.dano[1], clamp((t - w.alc[0]) / (w.alc[1] - w.alc[0]), 0, 1)),
    zona = (q: Acerto, cab: number) => dm(q.t) * (q.z === 'c' ? cab : q.z === 'p' ? 0.85 : 1),
    parede = () => {
      if (!wc) return;
      if (wc.barrel !== undefined) hitBarrel(wc.barrel, dm(wt), a);
      if (wc.valv !== undefined) abreValvula(wc.valv, a);
    };
  if (R.a) {
    hurt(R.a, zona(R, w.cab), a, arma, {hd: R.z === 'c', dir: d, dist: R.t});
    if (w.arco) {
      let c = R.a;
      const vis = new Set([c]);
      for (let k = 0; k < 2; k++) {
        const m = enemies(a.team).filter(
          e => !vis.has(e) && e.pos.distanceTo(c.pos) < 6 && clear(c.chest(), e.chest()),
        )[0];
        if (!m) break;
        emite('salto', {de: c.chest(), ate: m.chest()});
        hurt(m, 26, a, arma, {dir: d, dist: 0});
        vis.add(m);
        c = m;
      }
    }
  } else if (R.e) R.e.hurt(dm(Math.min(R.t, w.alc[0])), a, arma);
  else parede();
  for (const q of alem) {
    if (q.a) hurt(q.a, zona(q, 2), a, arma, {hd: q.z === 'c', dir: d, dist: q.t});
    else if (q.e) q.e.hurt(dm(Math.min(q.t, w.alc[0])), a, arma);
    else parede();
  }
  a.shown = G.t;
}

export function hitBarrel(i: number, dmg: number, src: Actor | null) {
  const b = barrels[i];
  if (!b.alive) return;
  b.hp -= dmg;
  if (b.hp > 0) return;
  killBarrel(i);
  daqui(0.06, () => explode(V3(b.x, b.y + 0.5, b.z), 5.2, 130, src, 'barril'));
}

export function explode(p: Vector3, r: number, dmg: number, src: Actor | null, causa: Causa) {
  if (G.estado === 'menu') return;
  emite('explosao', {p, r});
  const o = p.clone();
  o.y += 0.35;
  for (const a of A) {
    if (!a.alive || (src && a.team === src.team && a !== src)) continue;
    const c = a.chest(),
      d = c.distanceTo(p);
    if (d > r || !(clear(o, c) || clear(o, a.eye()))) continue;
    hurt(a, dmg * (1 - (d / r) * 0.72) * (a === src ? 0.5 : 1), src, causa, {
      dir: c.sub(p).normalize(),
      big: true,
      dist: 0,
    });
  }
  for (const e of [...G.ent])
    if (e.alive && ehBlindada(e) && (!src || e.team !== src.team) && e.pos.distanceTo(p) < r + 1.5)
      e.hurt(dmg, src, causa);
  barrels.forEach((b, i) => {
    if (b.alive && Math.hypot(b.x - p.x, b.z - p.z, b.y - p.y) < r * 0.8)
      daqui(0.12 + dado(0.12), () => hitBarrel(i, 99, src));
  });
}

export function hurt(v: Actor, dmg: number, src: Actor | null, causa: Causa, o: Golpe = {}) {
  if (
    !v.alive ||
    G.estado !== 'jogo' ||
    (v.isP && ajustes.intocavel) ||
    (src && src.team === v.team && src !== v) ||
    v.prot > G.t
  )
    return;
  if (v.isP && src && !src.isP) {
    dmg *= DIF[G.dif].dm;
    const teto = balistica(causa)?.teto;
    if (teto && !o.hd && G.dif < 2) dmg = Math.min(dmg, teto);
  }
  v.tHurt = G.t;
  emite('dano', {v, src, causa, dano: dmg, hd: !!o.hd, dir: o.dir || null});
  if (v.isP && P.mech) {
    P.mech.hp -= dmg;
    if (P.mech.hp <= 0) sairColosso(true);
    return;
  }
  if (src && src !== v) v.by.set(src, (v.by.get(src) || 0) + dmg);
  v.hp -= dmg;
  if (src && src !== v) v.levou(src);
  if (v.hp <= 0) kill(v, src, causa, o);
}

export function kill(v: Actor, src: Actor | null, causa: Causa, o: Golpe = {}) {
  v.alive = false;
  v.hp = 0;
  v.d++;
  const de = src === v ? null : src,
    sk = v.streak;
  v.streak = 0;
  v.tResp = v.isP ? 4.5 : dado(3, 4.6);
  v.killer = de;
  for (const [a, d] of v.by)
    if (a !== src && a.team !== v.team && d > 25) {
      a.as++;
      a.sc += 25;
      if (a.isP) ganha(25, 'assistencia');
    }
  v.by.clear();
  if (de) {
    de.k++;
    de.streak++;
    de.sc += 100;
  }
  if (v.isP) {
    P.lastK = de;
    if (P.mech) sairColosso();
    P.ads = 0;
    fechaMapa();
  }
  emite('abate', {
    v,
    src: de,
    causa,
    hd: !!o.hd,
    dir: o.dir || null,
    big: !!(o.big || balistica(causa)?.derruba),
    dist: o.dist || 0,
    sk,
  });
}
