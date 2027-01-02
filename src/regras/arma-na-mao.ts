// A arma e a mira que o jogador usa agora.
import {MIRA, W, miraDe, type IdMira} from './armas.ts';
import {P} from './estado.ts';
import type {ArmaNaMao} from './jogador-estado.ts';

const CANHOES_DO_COLOSSO: ArmaNaMao = {id: 'colosso', mag: 999, res: 0, cg: 1};

export const arma = () => (P.mech ? CANHOES_DO_COLOSSO : P.arm[P.cur]),
  W0 = () => W[arma().id],
  /** Mira acoplada: só a primária leva. */
  miraP = (): IdMira => miraDe(arma().id, P.cur ? 'ferro' : P.cls.m),
  /** Ampliações da luneta na mão, se houver. */
  pipP = () => MIRA[miraP()].pip;
