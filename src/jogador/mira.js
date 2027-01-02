// Para onde o jogador aponta.
import {P} from '../nucleo/estado.js';
import {dirOf} from '../atores/actor.js';

export const mirP = () => dirOf(P.yaw + P.ox, P.pitch + P.oy);
