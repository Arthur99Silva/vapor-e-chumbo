// Coruja espiã: voa em círculo e mostra os inimigos no radar do time.
import {TAU, V3} from '../nucleo/util.ts';
import type {Time} from './ator.ts';
import {dado} from './dado.ts';
import {G} from './estado.ts';
import {emite} from './eventos.ts';
import type {Serie} from './serie.ts';

export class Coruja implements Serie {
  tipo = 'coruja' as const;
  team: Time;
  alive = true;
  t = 25;
  /** Ângulo no círculo. */
  a = dado(TAU);
  pos = V3();
  constructor(team: Time) {
    this.team = team;
    G.ent.push(this);
    G.uav[team] = G.t + 25;
    emite('serieEntra', {k: 'coruja', p: this.pos, team});
  }
  step(dt: number) {
    this.t -= dt;
    if (this.t <= 0) return this.fora();
    this.a += dt * 0.55;
    const r = 13,
      y = 11.5 + Math.sin(G.t * 1.3) * 0.6 + Math.max(0, this.t - 23.5, 1.5 - this.t) * 8;
    this.pos.set(Math.cos(this.a) * r, y, Math.sin(this.a) * r * 0.8);
  }
  fora() {
    this.alive = false;
  }
}
