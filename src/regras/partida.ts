// Monta a partida: zera tudo, sorteia com a semente e põe os dois times em campo.
import {limpaAgenda} from './agenda.ts';
import {nasceBot, novoBot} from './automatos.ts';
import {resetBarrels} from './barris.ts';
import {semeiaDado} from './dado.ts';
import {A, G, poeJogador} from './estado.ts';
import {emite} from './eventos.ts';
import {Jogador} from './jogador-estado.ts';
import {MAPA} from './mapa.ts';
import {nasceP} from './nasce-jogador.ts';
import {fechaValvulas} from './valvulas.ts';
import './premios.ts';
import './series-automatos.ts';
import './mata-mata.ts'; // por último: o abate que encerra a partida ainda rende medalha e série

const ALIADOS = ['Ambrose', 'Dorothea', 'Everett', 'Genevieve', 'Balthazar'],
  INIMIGOS = ['Tar', 'Anvil', 'Rivet', 'Ashes', 'Rust', 'Cinder'];

export const T_PARTIDA = 600;

/** Tira de campo os atores, as séries e tudo o que voa ou queima. */
export function esvaziaCampo() {
  limpaAgenda();
  A.length = 0;
  Object.assign(G, {ent: [], proj: [], nuvem: [], shells: [], sinais: [], sino: null});
  emite('esvazia', {});
}

export function montaPartida({lim, dif, semente}: {lim: number; dif: 0 | 1 | 2; semente: number}) {
  semeiaDado(semente);
  esvaziaCampo();
  Object.assign(G, {
    estado: 'jogo',
    t: 0,
    resta: T_PARTIDA,
    pts: [0, 0],
    lim,
    dif,
    semente,
    uav: [0, 0],
    ts: 1,
    tf: 0,
    first: false,
    lastSp: [0, 0],
    sentinelas: 0,
    dev: false,
  } satisfies Omit<typeof G, 'ent' | 'proj' | 'nuvem' | 'shells' | 'sinais' | 'sino'>);
  resetBarrels();
  fechaValvulas();
  const P = new Jogador('You', 0);
  poeJogador(P);
  A.push(P);
  nasceP(true);
  for (const n of ALIADOS.slice(0, MAPA.times[0])) nasceBot(novoBot(n, 0), true);
  for (const n of INIMIGOS.slice(0, MAPA.times[1])) nasceBot(novoBot(n, 1), true);
}
