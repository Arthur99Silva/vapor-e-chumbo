// Monta a partida: zera tudo, sorteia com a semente e põe os dois times em campo.
import {limpaAgenda} from './agenda.ts';
import {nasceBot, novoBot} from './automatos.ts';
import {resetBarrels} from './barris.ts';
import {semeiaDado} from './dado.ts';
import {A, G, poeJogador} from './estado.ts';
import {emite} from './eventos.ts';
import {Jogador} from './jogador-estado.ts';
import {nasceP} from './nasce-jogador.ts';
import {fechaValvulas} from './valvulas.ts';
import './premios.ts';
import './series-automatos.ts';
import './mata-mata.ts'; // por último: o abate que encerra a partida ainda rende medalha e série

const ALIADOS = ['Ambrose', 'Dorothea', 'Everett', 'Genevieve', 'Balthazar'],
  INIMIGOS = ['Tar', 'Anvil', 'Rivet', 'Ashes', 'Rust', 'Cinder'];

export const T_PARTIDA = 600;

export function montaPartida({lim, dif, semente}: {lim: number; dif: 0 | 1 | 2; semente: number}) {
  semeiaDado(semente);
  limpaAgenda();
  A.length = 0;
  Object.assign(G, {
    estado: 'jogo',
    t: 0,
    resta: T_PARTIDA,
    pts: [0, 0],
    lim,
    dif,
    semente,
    uav: [0, 0],
    ent: [],
    proj: [],
    nuvem: [],
    shells: [],
    sinais: [],
    sino: null,
    ts: 1,
    tf: 0,
    first: false,
    lastSp: [0, 0],
    sentinelas: 0,
    dev: false,
  } satisfies typeof G);
  resetBarrels();
  fechaValvulas();
  emite('comeca', {semente});
  const P = new Jogador('You', 0);
  poeJogador(P);
  A.push(P);
  nasceP(true);
  for (const n of ALIADOS) nasceBot(novoBot(n, 0), true);
  for (const n of INIMIGOS) nasceBot(novoBot(n, 1), true);
}
