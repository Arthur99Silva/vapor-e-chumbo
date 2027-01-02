// Granadas, minas, sinalizador, nuvens de vapor e os morteiros que caem.
import type {Vector3} from 'three';
import {clamp, V3, type Ponto} from '../nucleo/util.ts';
import type {Causa, IdGranada} from './armas.ts';
import {enemies, type Actor} from './ator.ts';
import {HIT, clear, ray} from './colisao.ts';
import {explode, hitBarrel, hurt} from './combate.ts';
import {G} from './estado.ts';
import {emite} from './eventos.ts';
import {acende, fogoChao} from './fogo.ts';
import {rayActors} from './raios.ts';
import {abreValvula} from './valvulas.ts';

export interface Projetil {
  a: Actor;
  tipo: IdGranada | 'sinal';
  p: Vector3;
  v: Vector3;
  /** Segundos até explodir ou sumir. */
  t: number;
  /** Gravidade. */
  gv: number;
  /** Parado no chão: há quantos segundos. */
  fix: number;
  /** A mina já avisou que armou. */
  bip?: boolean;
  /** Acabou: sai da lista no fim do passo. */
  off?: boolean;
}

/** Vapor ou fogo que fere quem é do outro time. */
export interface Nuvem {
  p: Vector3;
  a: Actor;
  r: number;
  t: number;
  /** Segundos até ferir de novo. */
  k: number;
  fogo?: boolean;
  dano?: number;
  causa?: Causa;
}

const DIRETO = 45; // dano do sinalizador em quem ele acerta

export function lanca(a: Actor, tipo: IdGranada, o: Vector3, v: Vector3) {
  const g: Projetil = {a, tipo, p: o.clone(), v: v.clone(), t: tipo === 'frag' ? 2.5 : 6, gv: 15, fix: 0};
  G.proj.push(g);
  emite('lanca', {a, g});
}

/** Autômato joga a granada em arco até o alvo. */
export function lancaBot(b: Actor, alvo: Ponto) {
  const o = b.eye(),
    dx = alvo.x - o.x,
    dz = alvo.z - o.z,
    d = Math.hypot(dx, dz),
    t = clamp(d / 14, 0.6, 1.5),
    vy = (alvo.y - o.y + 0.5 * 15 * t * t) / t;
  lanca(b, b.cls.g === 'mina' ? 'frag' : b.cls.g, o, V3(dx / t, vy, dz / t));
}

export function tiroSinal(a: Actor, o: Vector3, d: Vector3) {
  const g: Projetil = {
    a,
    tipo: 'sinal',
    p: o.clone(),
    v: d
      .clone()
      .multiplyScalar(56)
      .add(V3(0, 0.6, 0)),
    t: 3,
    gv: 6,
    fix: 0,
  };
  G.proj.push(g);
  emite('lanca', {a, g});
}

function nuvem(g: Projetil) {
  const p = g.p.clone();
  G.nuvem.push({p, a: g.a, r: 3.3, t: 5, k: 0});
  g.off = true;
  emite('nuvem', {p});
}

const detona = (g: Projetil) => {
  explode(g.p, 6, 125, g.a, 'frag');
  g.off = true;
};

/** No chão: a granada espera o pavio; a mina, alguém passar. */
function parada(g: Projetil, dt: number) {
  if (g.tipo !== 'mina') {
    if (g.t <= 0) detona(g);
    return;
  }
  g.fix += dt;
  if (g.fix > 1) {
    if (!g.bip) {
      g.bip = true;
      emite('minaPronta', {p: g.p});
    }
    for (const e of enemies(g.a.team)) if (e.pos.distanceTo(g.p) < 2.1) g.t = 0;
  }
  if (g.t <= 0) {
    explode(g.p.clone().setY(g.p.y + 0.2), 4.6, 150, g.a, 'mina');
    g.off = true;
  } else if (g.fix < 2) g.t = 90;
}

/** O sinalizador em voo acerta alguém. */
function sinalAcerta(g: Projetil, n: Vector3, l: number) {
  const R = rayActors(g.p, n, l, g.a.team);
  if (R.a) {
    hurt(R.a, DIRETO, g.a, 'sinal', {dir: n, dist: 0, hd: R.z === 'c'});
    if (R.a.alive) acende(R.a, g.a);
    emite('sinalAcerta', {v: R.a});
    g.off = true;
  } else if (R.e) {
    R.e.hurt(150, g.a, 'sinal');
    g.off = true;
  }
}

function voa(g: Projetil, dt: number) {
  g.v.y -= g.gv * dt;
  const L = g.v.length() * dt + 0.06,
    n = g.v.clone().normalize(),
    h = ray(g.p.x, g.p.y, g.p.z, n.x, n.y, n.z, L),
    {c, nx, ny, nz} = HIT;
  if (g.tipo === 'sinal') sinalAcerta(g, n, Math.min(h, L));
  if (g.off) return;
  if (c && h < L) {
    g.p.addScaledVector(n, Math.max(0, h - 0.06));
    if (g.tipo === 'sinal') {
      if (c.valv !== undefined) abreValvula(c.valv, g.a);
      if (c.barrel !== undefined) hitBarrel(c.barrel, 99, g.a);
      const x = g.p.x + nx * 0.2,
        z = g.p.z + nz * 0.2;
      fogoChao(V3(x, g.p.y - ray(x, g.p.y + 0.05, z, 0, -1, 0, 30) + 0.05, z), g.a);
      g.off = true;
    } else if (g.tipo === 'vapor') nuvem(g);
    else {
      const mina = g.tipo === 'mina',
        vn = g.v.x * nx + g.v.y * ny + g.v.z * nz;
      g.v.x -= 1.42 * vn * nx;
      g.v.y -= 1.42 * vn * ny;
      g.v.z -= 1.42 * vn * nz;
      g.v.multiplyScalar(mina ? 0.3 : 0.66);
      if (Math.abs(vn) > 1.5) emite('quica', {p: g.p});
      if (ny > 0.6 && g.v.length() < (mina ? 3 : 1)) {
        g.fix = 0.01;
        if (mina) {
          g.p.y -= 0.055;
          emite('minaArma', {p: g.p});
        }
      }
    }
  } else g.p.addScaledVector(g.v, dt);
  if (g.tipo === 'vapor' && !g.off)
    for (const e of enemies(g.a.team))
      if (e.chest().distanceTo(g.p) < 0.9) {
        nuvem(g);
        break;
      }
  if (!g.fix && g.t <= 0 && !g.off) detona(g);
}

function stepNuvens(dt: number) {
  for (const n of G.nuvem) {
    n.t -= dt;
    n.k -= dt;
    if (n.k > 0) continue;
    n.k = 0.35;
    const c = n.p.clone().setY(n.p.y + 0.5);
    for (const e of enemies(n.a.team))
      if (Math.hypot(e.pos.x - n.p.x, e.pos.z - n.p.z) < n.r && Math.abs(e.pos.y - n.p.y) < 2 && clear(c, e.chest())) {
        if (n.fogo) {
          if (!e.fogo) acende(e, n.a);
        } else hurt(e, n.dano || 15, n.a, n.causa || 'vapor', {dir: V3(), dist: 0});
      }
  }
  G.nuvem = G.nuvem.filter(n => n.t > 0);
}

function stepMorteiros(dt: number) {
  for (const s of G.sinais) s.t -= dt;
  G.sinais = G.sinais.filter(s => s.t > 0);
  for (const s of G.shells) {
    s.t -= dt;
    if (!s.avisou && s.t < 1.1) {
      s.avisou = true;
      emite('assobio', {p: V3(s.x, s.y, s.z)});
    }
    if (s.t <= 0) explode(V3(s.x, s.y + 0.1, s.z), 6, 135, s.dono, 'morteiro');
  }
  G.shells = G.shells.filter(s => s.t > 0);
}

export function stepProj(dt: number) {
  for (const g of G.proj) {
    g.t -= dt;
    if (g.fix) parada(g, dt);
    else voa(g, dt);
  }
  G.proj = G.proj.filter(g => !g.off);
  stepNuvens(dt);
  stepMorteiros(dt);
}
