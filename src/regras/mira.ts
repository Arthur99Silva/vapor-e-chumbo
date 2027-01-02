// Para onde o jogador aponta.
import {dirOf} from './ator.ts';
import {P} from './estado.ts';

export const mirP = () => dirOf(P.yaw + P.ox, P.pitch + P.oy);
