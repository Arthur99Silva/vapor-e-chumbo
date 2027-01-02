// O estado de quem joga, além do que todo ator tem.
import {Mola} from '../nucleo/molas.ts';
import {V3} from '../nucleo/util.ts';
import type {IdArma} from './armas.ts';
import {Actor, type Time} from './ator.ts';
import type {IdSerie} from './series.ts';

export interface ArmaNaMao {
  id: IdArma;
  mag: number;
  res: number;
  /** Carga da manivela, de 0 a 1. Fica na arma: trocar ou recarregar só interrompe a volta. */
  cg: number;
}

export class Jogador extends Actor {
  // armas
  arm: ArmaNaMao[] = [];
  /** Qual das duas está na mão. */
  cur = 0;
  /** Arma que vai entrar na mão, ou −1. */
  tro = -1;
  /** Segundos que faltam para a arma nova subir. */
  sw = 0;
  /** Segundos até poder atirar de novo. */
  cd = 0;
  /** O gatilho continua puxado: semiautomática espera soltar. */
  tr = 0;
  /** Tiros seguidos, para o desenho do recuo. */
  raf = 0;
  /** Abertura extra de quem atira sem parar. */
  bl = 0;
  /** Giro dos canos, de 0 a 1. */
  giro = 0;
  /** Recuo que falta subir, de lado, e o que falta descer. */
  rp = 0;
  ry = 0;
  arr = 0;
  /** Canhão do colosso que atira agora: 1 ou −1. */
  lado = 1;

  // recarga: rl vai de 0 a 1 em rt segundos, até a fração rv da animação. rf: começo, cartucho e fim das que carregam um a um; vz: começou vazia
  rt = 1;
  rv = 1;
  rf: 0 | 1 | 2 = 0;
  vz = false;

  // outras ações, todas em segundos que faltam ou de 0 a 1
  /** Golpe: segundos que faltam; mh: já acertou; mg: alterna os dois golpes. */
  mt = 0;
  mh = false;
  mg = false;
  /** Arremesso: segundos que faltam; gl: já soltou. */
  gt = 0;
  gl = false;
  gr = 2;
  /** Inspeção, ciclo entre tiros e mão na manivela. */
  ins = 0;
  cic = 0;
  mn = 0;

  // mira
  ads = 0;
  /** Ampliação escolhida na luneta, e a que se vê agora. */
  zm = 0;
  amp = 1;
  /** Fôlego, de 0 a 1. sg: prendendo; ofeg: acabou. */
  fol = 1;
  sg = false;
  ofeg = false;
  /** Balanço da luneta, somado à mira. */
  og = 1;
  ox = 0;
  oy = 0;
  /** Assistência: alvo, quando procurar de novo, último ângulo até ele e quanto o mouse desacelera. */
  al: Actor | null = null;
  at = 0;
  ay: number | null = null;
  ap = 0;
  ak = 1;

  // corpo
  /** Velocidade no chão e comando de lado deste passo. */
  mv = 0;
  ix = 0;
  /** Segundos de deslize que restam. */
  slide = 0;
  /** Onda do passo, em radianos, e metros desde o último. */
  bob = 0;
  steps = 0;
  /** Altura dos olhos, e a mola que os abaixa quando ele pousa. */
  eyeY = 1.2;
  dip = 0;
  queda = new Mola(190, 17);
  /** De onde ele vê e atira. */
  olho = V3();

  // séries
  mech: {hp: number; t: number} | null = null;
  pr: Partial<Record<IdSerie, number>> = {};
  /** O mapa de alvos está aberto. */
  mapa = false;
  multi = 0;
  tMulti = -9;
  xp = 0;
  /** Quem o derrubou por último, para a medalha de vingança. */
  lastK: Actor | null = null;

  constructor(nome: string, team: Time) {
    super(nome, team, true);
  }
  override get mechOn() {
    return !!this.mech;
  }
}
