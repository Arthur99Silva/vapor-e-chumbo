// Menu dev: o que cada botão faz.
import {clamp, PI, V3} from '../nucleo/util.ts';
import {rnd} from '../nucleo/acaso.ts';
import {MAPA_PADRAO} from '../mapas/todos.ts';
import {A, G, keys, mouse, P} from '../regras/estado.ts';
import {PRIM, SEC, W} from '../regras/armas.ts';
import {ray} from '../regras/colisao.ts';
import {barrels, resetBarrels} from '../regras/barris.ts';
import {abreValvula, VALV} from '../regras/valvulas.ts';
import {dirOf} from '../regras/ator.ts';
import {hitBarrel, kill} from '../regras/combate.ts';
import {nasceBot} from '../regras/automatos.ts';
import {Sentinela} from '../regras/sentinela.ts';
import {Zepelim} from '../regras/zepelim.ts';
import {Coruja} from '../regras/coruja.ts';
import {barragem} from '../regras/barragem.ts';
import {badalada} from '../regras/sino.ts';
import {arma} from '../regras/arma-na-mao.ts';
import {recarrega, trocar} from '../regras/gatilho.ts';
import {entrarColosso} from '../regras/colosso.ts';
import {nasceP} from '../regras/nasce-jogador.ts';
import {fimJogo} from '../regras/fim.ts';
import {MAPA} from '../regras/mapa.ts';
import {abreMapa} from '../regras/mapa-de-alvos.ts';
import {HX, HZ} from '../regras/medidas.ts';
import {camera} from '../render/cena.js';
import {snd} from '../audio/toca.js';
import {initAudio} from '../audio/motor.js';
import {limpaMarcas} from '../efeitos/reacoes.js';
import {trocaMapa} from '../partida/mapa.js';
import {comeca} from '../partida/partida.js';
import {hud} from '../ui/hud.js';
import {DEV, DEV0} from './estado.js';
import {QUEDA} from './dados.js';

/* Ações dos botões */
const inimigo = () => A.find(a => a.team === 1 && a.alive) || A.find(a => a.team === 1),
  abate = t => {
    for (const b of A)
      if (!b.isP && b.alive && b.team === t) {
        b.prot = 0;
        b.hp = 0;
        kill(b, t ? P : inimigo(), t ? arma().id : 'rifle', {dir: V3(rnd(-1, 1), 0, rnd(-1, 1)), dist: 0});
      }
  };

export const noJogador = () => {
  if (DEV.cam !== 'jogador') DEV.camera('jogador');
  if (!P.alive) nasceP();
};

export const ACAO = {
  recarrega() {
    const a = arma();
    P.rl = 0;
    P.sw = 0;
    a.mag = Math.min(a.mag, W[a.id].pente >> 1);
    a.res = Math.max(a.res, W[a.id].pente);
    recarrega();
  },
  vazia() {
    const a = arma();
    P.rl = 0;
    P.sw = 0;
    a.mag = 0;
    a.res = Math.max(a.res, W[a.id].pente);
    recarrega();
  },
  inspeciona() {
    keys._f = 1;
  },
  troca() {
    trocar(1 - P.cur);
  },
  golpe() {
    keys._v = 1;
  },
  arremessa() {
    P.gr = Math.max(1, P.gr);
    keys._g = 1;
  },
  morrer() {
    noJogador();
    P.prot = 0;
    P.hp = 0;
    kill(P, inimigo(), 'rifle', {dir: V3()});
  },
  renascer() {
    DEV.camera('jogador');
    nasceP();
  },
  traz() {
    noJogador();
    if (DEV.bots === 'fora') DEV.bots = 'parados';
    DEV.ajustaBots();
    const b = inimigo();
    if (!b.alive) nasceBot(b);
    const f = dirOf(P.yaw, 0),
      t = Math.min(5, ray(P.pos.x, P.pos.y + 1, P.pos.z, f.x, 0, f.z, 5.6) - 0.6);
    if (t < 1.4) return hud.nota('Sem espaço à frente');
    b.pos.set(P.pos.x + f.x * t, P.pos.y + 0.1, P.pos.z + f.z * t);
    b.vel.set(0, 0, 0);
    b.yaw = P.yaw + PI;
    b.path = null;
    b.prot = 0;
    b.wait = 9;
  },
  matai() {
    abate(1);
  },
  mataa() {
    abate(0);
  },
  renasce() {
    DEV.fora = false;
    for (const b of A) if (!b.isP) nasceBot(b, true);
    DEV.ajustaBots();
  },
  vence() {
    G.pts = [50, 31];
    DEV.fecha();
    fimJogo();
  },
  perde() {
    G.pts = [31, 50];
    DEV.fecha();
    fimJogo();
  },
  repete() {
    comeca(G.semente);
    G.dev = true;
    DEV.ajustaBots();
  },
  valvulas() {
    VALV.forEach((v, i) => {
      v.pr = -99;
      abreValvula(i, P);
    });
  },
  repoe() {
    resetBarrels();
  },
  marcas() {
    limpaMarcas();
  },
  estoura() {
    barrels.forEach((b, i) => {
      if (b.alive) hitBarrel(i, 99, P);
    });
  },
  quadro() {
    DEV.ts = 0;
    DEV.um = 1;
  },
  zera() {
    const a = DEV.aba;
    Object.assign(DEV, DEV0, {ts: 1, cam: DEV.cam});
    DEV.camera('jogador');
    DEV.poeNoAr(0);
    DEV.imagem();
    DEV.veste();
    DEV.linhas();
    DEV.ajustaBots();
    DEV.aba = a === 'soldados' ? 'armas' : a;
  },
};

/** Outro mapa, com uma partida nova de teste. No campo de tiro ela começa vazia; os soldados entram pelo menu. */
DEV.mapa = async id => {
  await trocaMapa(id);
  comeca();
  Object.assign(DEV, {imortal: 1, muni: 'reserva', bots: MAPA === MAPA_PADRAO ? 'mansos' : 'fora', semFim: 1});
  G.dev = true;
  DEV.ajustaBots();
  hud.avisa(MAPA.nome, 'Partida de teste: não acaba e ninguém atira em você');
  DEV.pinta();
};

// Toca um som avulso, na cabeça do jogador ou a 35 m, para ouvir a versão de longe.
export const SONS_DEV = {
  Tiros: () => PRIM.concat(SEC).map(i => [W[i].som, W[i].nome]),
  Mecanismo: () =>
    Object.entries({
      puxa: 'Puxar o ferrolho',
      empurra: 'Fechar o ferrolho',
      encaixe: 'Encaixar o pente',
      cartucho: 'Cartucho',
      solta: 'Soltar o pente',
      trava: 'Trava',
      ferro: 'Ferragem',
      dente: 'Manivela',
      carga: 'Bateria pronta',
      clic: 'Gatilho seco',
      capsula: 'Cápsula no chão',
      'lp-giro': 'Cano giratório',
    }),
  'Balas e corpo': () =>
    Object.entries({
      bateM: 'Bala no metal',
      bateP: 'Bala na pedra',
      bateW: 'Bala na madeira',
      ricochete: 'Ricochete',
      zunido: 'Bala passando',
      hurt: 'Você atingido',
      morre: 'Autômato caindo',
      golpe: 'Golpe no ar',
      pancada: 'Golpe certeiro',
      step: 'Passo na pedra',
      stepM: 'Passo no metal',
      stepW: 'Passo na madeira',
      land: 'Queda',
    }),
  'Explosões e vapor': () =>
    Object.entries({
      boom: 'Explosão',
      chama: 'Fogo',
      valvula: 'Válvula',
      chiado: 'Vapor',
      jato: 'Junta vazando',
      quica: 'Granada quicando',
    }),
  'Interface e séries': () =>
    Object.entries({
      hit: 'Acerto',
      head: 'Acerto na cabeça',
      kill: 'Abate',
      medalha: 'Medalha',
      serie: 'Série pronta',
      alerta: 'Alerta inimigo',
      bip: 'Mina armada',
      apito: 'Apito a vapor',
      assobio: 'Morteiro caindo',
      helice: 'Hélice',
      sino: 'Sino da torre',
      vitoria: 'Vitória',
      derrota: 'Derrota',
    }),
  Cenário: () =>
    Object.entries({
      'lp-caldeira': 'Caldeira',
      'lp-fornalha': 'Fornalha',
      'lp-engrenagens': 'Engrenagens',
      'lp-bomba': 'Bombas',
      'lp-relogio': 'Relógio',
      'lp-grelha': 'Grelha',
      'ao-longe-trem': 'Trem ao longe',
      'ao-longe-martelo': 'Martelo ao longe',
      'ao-longe-trovao': 'Trovão',
    }),
};

DEV.toca = k => {
  initAudio();
  const f = dirOf(DEV.cam === 'livre' ? camera.rotation.y : P.yaw, 0);
  snd(k, DEV.somLonge ? camera.position.clone().addScaledVector(f, 35) : null, 1);
};

DEV.serie = (k, t) => {
  noJogador();
  const d = t ? inimigo() : P;
  if (k === 'colosso') {
    if (!P.mech) {
      DEV.poeNoAr(0);
      entrarColosso();
    }
  } else if (k === 'badalada') {
    if (!G.sino) badalada(d);
  } else if (k === 'coruja') {
    new Coruja(t);
    hud.avisa(t ? 'Enemy owl airborne' : 'Owl airborne', t ? '' : 'Enemies shown on radar');
  } else if (k === 'zepelim') {
    for (const e of G.ent) if (e.zep && e.alive && e.team === t) e.fora();
    new Zepelim(t, d);
    hud.avisa(t ? 'Enemy zeppelin' : 'Zeppelin in position', '');
  } else if (k === 'sentinela') {
    const f = dirOf(P.yaw, 0),
      m = t ? 7 : 2.2,
      l = Math.min(m, ray(P.pos.x, P.pos.y + 0.8, P.pos.z, f.x, 0, f.z, m + 0.4) - 0.4);
    if (l < 0.5) return hud.nota('Sem espaço à frente');
    const x = P.pos.x + f.x * l,
      z = P.pos.z + f.z * l;
    new Sentinela(t, d, V3(x, P.pos.y + 1 - ray(x, P.pos.y + 1, z, 0, -1, 0, 9), z), P.yaw + (t ? PI : 0));
  } else if (k === 'morteiro') {
    if (t) {
      const f = dirOf(P.yaw, 0);
      barragem(
        d,
        [9, 14, 19].map(l => V3(clamp(P.pos.x + f.x * l, 2 - HX, HX - 2), 0, clamp(P.pos.z + f.z * l, 2 - HZ, HZ - 2))),
      );
    } else {
      P.pr.morteiro = (P.pr.morteiro || 0) + 1;
      DEV.fecha();
      abreMapa();
    }
  }
};

// Valores que pedem mais do que guardar o número.
export const APOS = {
  bots: () => DEV.ajustaBots(),
  arte: () => DEV.imagem(),
  clima: () => DEV.imagem(),
  detalhe: () => DEV.imagem(),
  luz: () => DEV.imagem(),
  sombra: () => DEV.imagem(),
  nevoa: () => DEV.imagem(),
  visao: () => DEV.imagem(),
  modelos: () => DEV.veste(),
  caixas: () => DEV.linhas(),
  rotas: () => DEV.linhas(),
  semHud: () => DEV.classes(),
  lod: () => DEV.veste(),
  quem: () => DEV.monta(),
  time: () => DEV.monta(),
  armaV: () => DEV.monta(),
  foco: () => DEV.enquadra(),
  lugar: () => {
    DEV.oy = MAPA.vitrine[DEV.lugar].yaw;
    DEV.monta();
  },
  anim: () => {
    for (const a of DEV.L) {
      a.ta = QUEDA[DEV.anim] !== undefined ? 0.3 : 0;
      a.man.arr = 0;
      if (a.man.cai) a.man.dress();
    }
  },
  ts: () => {
    if (!DEV.ts && DEV.cam === 'jogador') DEV.camera('livre');
  },
  mirando: () => {
    if (!DEV.mirando) mouse.r = 0;
  },
};
