// Um passo da partida: a única porta de entrada das regras. Não desenha, não toca som e não depende da tela.
import {stepAgenda} from './agenda.ts';
import {stepBot, type Automato} from './automatos.ts';
import {A, G} from './estado.ts';
import {fimJogo} from './fim.ts';
import {stepFogo} from './fogo.ts';
import {stepProj} from './granadas.ts';
import {stepPlayer} from './jogador.ts';
import {stepSino} from './sino.ts';
import {stepValvulas} from './valvulas.ts';

/** Duração de um passo, em segundos: a partida anda sempre a 60 passos por segundo, em qualquer computador. */
export const PASSO = 1 / 60;

export function passoRegras(dt = PASSO) {
  G.t += dt;
  stepAgenda(dt);
  if (G.estado === 'jogo') {
    G.resta -= dt;
    if (G.resta <= 0) {
      G.resta = 0;
      fimJogo();
    }
  }
  stepPlayer(dt);
  for (const a of A) {
    if (!a.isP) stepBot(a as Automato, dt);
    stepFogo(a, dt);
  }
  for (const e of G.ent) if (e.alive) e.step(dt);
  G.ent = G.ent.filter(e => e.alive);
  stepProj(dt);
  stepValvulas(dt);
  stepSino(dt);
}
