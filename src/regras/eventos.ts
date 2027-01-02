// O que as regras contam ao resto do jogo. Elas emitem; som, HUD, partículas e animação ouvem e reagem por conta própria.
//   emite('abate', {...})            nas regras
//   quando('abate', e => ...)        em quem quer saber
// Os ouvintes rodam na hora, na ordem em que entraram, e não mudam nada das regras.
import type {Vector3} from 'three';
import type {Actor, Time} from './ator.ts';
import type {Causa, IdCanhao, IdArma, IdGranada} from './armas.ts';
import type {Material} from './colisao.ts';
import type {Acerto} from './raios.ts';
import type {IdSerie} from './series.ts';
import type {Projetil} from './granadas.ts';

/** Um tiro já resolvido: por onde passou e onde parou. */
export interface Tiro {
  a: Actor;
  arma: IdArma | IdCanhao;
  de: Vector3;
  dir: Vector3;
  /** Boca do cano; null quando é a da arma na mão de um autômato. */
  boca: Vector3 | null;
  /** O primeiro alvo, a parede ou o fim do alcance. */
  acerto: Acerto;
  fim: Vector3;
  /** Os outros alvos que um tiro perfurante atravessou, e até onde ele foi. */
  alem: Acerto[];
  ate: Vector3;
  /** Parede atrás de tudo, se houver. */
  parede: {mat: Material; n: Vector3} | null;
}

export type Medalha = 'primeira' | 'multi' | 'cabeca' | 'longe' | 'chave' | 'fim' | 'vinganca';
export type MotivoPontos = 'abate' | 'assistencia' | 'sentinela' | 'zepelim';
export type Recusa = 'faltam' | 'semLugar' | 'jaTem';

export interface Eventos {
  // partida
  /** Tudo zerado, ninguém em campo ainda. */
  /** Ninguém mais em campo: a partida vai recomeçar ou o mapa vai trocar. */
  esvazia: Record<string, never>;
  /** O placar chegou ao limite ou o tempo acabou. */
  acabou: Record<string, never>;
  /** Autômato criado, antes de nascer pela primeira vez. */
  entra: {a: Actor};
  nasce: {a: Actor};

  // combate
  tiro: Tiro;
  /** O gatilho disparou, uma vez por puxada, seja qual for o número de projéteis. */
  disparo: {a: Actor; arma: IdArma; boca: Vector3 | null; dir: Vector3};
  /** O raio da carabina salta de um corpo a outro. */
  salto: {de: Vector3; ate: Vector3};
  dano: {v: Actor; src: Actor | null; causa: Causa; dano: number; hd: boolean; dir: Vector3 | null};
  /** O jogador acertou uma série inimiga. */
  acertaSerie: {destruiu: boolean};
  abate: {
    v: Actor;
    /** Quem derrubou; null quando foi a própria pessoa. */
    src: Actor | null;
    causa: Causa;
    hd: boolean;
    dir: Vector3 | null;
    big: boolean;
    dist: number;
    /** Abates seguidos que a vítima tinha. */
    sk: number;
  };
  explosao: {p: Vector3; r: number};
  barril: {i: number};
  barris: Record<string, never>;
  valvula: {i: number; a: Actor};
  pegaFogo: {v: Actor};

  // granadas e fogo
  lanca: {a: Actor; g: Projetil};
  quica: {p: Vector3};
  minaArma: {p: Vector3};
  minaPronta: {p: Vector3};
  sinalAcerta: {v: Actor};
  nuvem: {p: Vector3};
  fogoChao: {p: Vector3};
  assobio: {p: Vector3};

  // séries
  serie: {k: IdSerie; dono: Actor};
  /** Entrou em campo. */
  serieEntra: {k: 'coruja' | 'sentinela' | 'zepelim'; p: Vector3; team: Time};
  seriePronta: {k: IdSerie};
  serieNegada: {k: IdSerie; motivo: Recusa; faltam: number};
  canhao: {k: IdCanhao; boca: Vector3; dir: Vector3};
  sentinelaCai: {p: Vector3};
  zepelimCai: {src: Actor | null; team: Time};
  zepelimBate: {p: Vector3};
  sino: {n: number};
  mapa: {on: boolean};

  // jogador
  pontos: {n: number; motivo: MotivoPontos; nome: string};
  medalha: {k: Medalha; n: number};
  passo: {mat: Material};
  pula: Record<string, never>;
  pousa: {forca: number};
  agacha: {desliza: boolean};
  mira: Record<string, never>;
  prendeFolego: Record<string, never>;
  semFolego: Record<string, never>;
  /** A troca de arma começou; armaNaMao avisa quando a nova aparece. */
  troca: Record<string, never>;
  armaNaMao: {trocou: boolean};
  /** Trechos que andaram neste passo, de 0 a 1, para quem toca sons e solta cápsulas no ponto certo. */
  recarregando: {de: number; ate: number; total: number};
  ciclo: {de: number; ate: number};
  inspecionando: {de: number; ate: number};
  gatilhoSeco: Record<string, never>;
  manivela: {cheia: boolean; dente: boolean};
  golpeia: Record<string, never>;
  golpe: {v: Actor | null; p: Vector3; n: Vector3 | null; mat: Material | null};
  pegaGranada: {g: IdGranada};
  soltaGranada: Record<string, never>;
  semGranada: Record<string, never>;
  colosso: {entra: boolean; destruido: boolean};
}

type Nome = keyof Eventos;
type Ouvinte<K extends Nome> = (e: Eventos[K]) => void;

const ouvintes: {[K in Nome]?: Ouvinte<K>[]} = {};

/** Ouve um evento. Devolve a função que para de ouvir. */
export function quando<K extends Nome>(nome: K, f: Ouvinte<K>) {
  const L = (ouvintes[nome] ??= []) as Ouvinte<K>[];
  L.push(f);
  return () => {
    const i = L.indexOf(f);
    if (i >= 0) L.splice(i, 1);
  };
}

export function emite<K extends Nome>(nome: K, e: Eventos[K]) {
  const L = ouvintes[nome];
  if (L) for (const f of L) f(e);
}
