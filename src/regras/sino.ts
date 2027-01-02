// Badalada do sino: três toques, e no terceiro uma onda que sai da torre derruba o time inimigo.
import {V3} from '../nucleo/util.ts';
import {enemies, type Actor} from './ator.ts';
import {sairColosso} from './colosso.ts';
import {hurt} from './combate.ts';
import {G, P} from './estado.ts';
import {emite} from './eventos.ts';
import {MAPA} from './mapa.ts';

export interface Badalada {
  dono: Actor;
  t: number;
  /** Toques já dados. */
  n: number;
}

const TOQUES = [0.3, 1.7, 3.1];
/** Raio da onda, em metros, com o relógio da badalada em t. */
export const onda = (t: number) => (t - TOQUES[2]) * 62;

export function badalada(dono: Actor) {
  G.sino = {dono, t: 0, n: 0};
  emite('serie', {k: 'badalada', dono});
}

export function stepSino(dt: number) {
  const s = G.sino;
  if (!s) return;
  s.t += dt;
  if (s.n < 3 && s.t > TOQUES[s.n]) {
    s.n++;
    emite('sino', {n: s.n});
  }
  if (s.n < 3) return;
  const r = onda(s.t),
    [x, z] = MAPA.sino;
  for (const e of enemies(s.dono.team))
    if (Math.hypot(e.pos.x - x, e.pos.z - z) < r) {
      e.prot = 0;
      if (e.isP && P.mech) sairColosso(true);
      hurt(e, 9999, s.dono, 'badalada', {dir: V3(0, 0, 1), big: true, dist: 0});
      if (G.estado !== 'jogo') break;
    }
  if (s.t > 5) G.sino = null;
}
