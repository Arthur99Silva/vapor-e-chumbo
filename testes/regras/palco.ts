// Monta o pátio sem navegador: só colisão, barris, válvulas e rotas. É tudo de que as regras precisam.
import {readFileSync} from 'node:fs';
import {ajustes} from '../../src/regras/ajustes.ts';
import {W, type IdArma} from '../../src/regras/armas.ts';
import {barrels} from '../../src/regras/barris.ts';
import {COL, clear, type Colisor} from '../../src/regras/colisao.ts';
import {A, G, keys, mouse, P} from '../../src/regras/estado.ts';
import {classes, opt} from '../../src/regras/escolhas.ts';
import {emite, quando, type Eventos} from '../../src/regras/eventos.ts';
import {buildNav, NAV, OKN, walkLine} from '../../src/regras/navegacao.ts';
import {montaPartida} from '../../src/regras/partida.ts';
import {passoRegras} from '../../src/regras/passo.ts';
import {VALV, type Valvula} from '../../src/regras/valvulas.ts';
import type {Automato} from '../../src/regras/automatos.ts';
import {V3} from '../../src/nucleo/util.ts';

const mapa: {col: Colisor[]; barris: [number, number, number, number][]; valvulas: Omit<Valvula, 't' | 'pr'>[]} =
  JSON.parse(readFileSync(new URL('./mapa.json', import.meta.url), 'utf8'));
COL.push(...mapa.col);
for (const [x, y, z, i] of mapa.barris) barrels.push({x, y, z, c: COL[i], hp: 45, alive: true});
for (const v of mapa.valvulas) VALV.push({...v, t: 0, pr: -99});
buildNav();

/** Partida nova, com ninguém apertando nada. */
export function partida(o: Partial<Parameters<typeof montaPartida>[0]> = {}) {
  for (const k in keys) keys[k] = 0;
  Object.assign(mouse, {l: 0, r: 0, dx: 0, dy: 0});
  ajustes.bots = 'normal';
  ajustes.semFim = false;
  montaPartida({lim: 50, dif: 1, semente: 7, ...o});
}

/** Anda a partida; antes de cada passo chama f. */
export function passos(n: number, f?: (i: number) => void) {
  for (let i = 0; i < n; i++) {
    f?.(i);
    passoRegras();
  }
}

/** Um corredor reto, plano e sem nada no meio, com pelo menos tantos metros: [começo, fim], ao longo de x. */
export function pista(metros: number) {
  for (const i of OKN)
    for (const j of OKN) {
      const a = NAV[i],
        b = NAV[j];
      if (a.y || b.y || a.z !== b.z || b.x - a.x < metros || b.x - a.x > metros + 1) continue;
      if (walkLine(a, b) && [0.3, 1, 1.7].every(y => clear(V3(a.x, y, a.z), V3(b.x, y, b.z))))
        return [V3(a.x, 0, a.z), V3(b.x, 0, b.z)];
    }
  throw new Error(`não há pista de ${metros} m`);
}

/** Campo de tiro: o jogador numa ponta, olhando para um inimigo parado na outra, e mais ninguém. */
export function duelo(metros: number) {
  partida();
  const [a, b] = pista(metros);
  ajustes.bots = 'parados';
  for (const q of A)
    if (!q.isP) {
      q.alive = false;
      q.tResp = 1e9;
    }
  const alvo = A.find(q => q.team === 1) as Automato;
  Object.assign(alvo, {alive: true, hp: 100, max: 100, prot: 0});
  alvo.pos.copy(b).setX(a.x + metros);
  P.pos.copy(a);
  P.yaw = -Math.PI / 2;
  P.pitch = 0;
  P.prot = 0;
  passos(60); // a arma termina de subir
  return alvo;
}

/** Põe uma arma na mão do jogador, pronta. */
export function empunha(id: IdArma, mag = W[id].pente) {
  Object.assign(P, {cur: 0, tro: -1, sw: 0, rl: 0, cd: 0, mt: 0, gt: 0, tr: 0, ads: 0, giro: 0, cic: 0, rp: 0, ry: 0});
  P.arm[0] = {id, mag, res: W[id].res, cg: 1};
  P.wid = id;
  return P.arm[0];
}

/** Anota os eventos de um tipo enquanto f roda. */
export function ouve<K extends keyof Eventos>(nome: K, f: () => void) {
  const L: Eventos[K][] = [],
    para = quando(nome, e => L.push(e));
  f();
  para();
  return L;
}

/** O estado inteiro numa linha: duas partidas iguais dão o mesmo texto. */
export const retrato = () =>
  JSON.stringify([
    G.t,
    G.pts,
    A.map(a => [a.nome, a.pos.toArray(), a.vel.toArray(), a.yaw, a.pitch, a.hp, a.alive, a.k, a.d, a.as, a.sc, a.wid]),
    P.arm,
    P.olho.toArray(),
    G.proj.map(g => [g.tipo, g.p.toArray(), g.t]),
    G.ent.map(e => [e.tipo, e.pos.toArray(), e.t, e.hp]),
    barrels.map(b => b.hp),
  ]);

export {A, G, P, classes, emite, keys, mouse, opt};
