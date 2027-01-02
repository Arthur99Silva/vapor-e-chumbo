// Começo, pausa e fim da partida.
import {$} from '../nucleo/util.js';
import {A, G, keys, mouse, P, poeJogador} from '../nucleo/estado.js';
import {scene} from '../render/cena.js';
import {maosVis} from '../armas/vista.js';
import {resetBarrels} from '../mundo/barris.js';
import {bellMesh} from '../mundo/relogio.js';
import {VALV} from '../mundo/engrenagens.js';
import {snd} from '../audio/toca.js';
import {initAudio} from '../audio/motor.js';
import {PA, PN} from '../efeitos/particulas.js';
import {clearInst, POOL} from '../efeitos/tiros.js';
import {Actor} from '../atores/actor.js';
import {nasceBot, novoBot} from '../atores/bots.js';
import {ondaM} from '../series/sino.js';
import {vm} from '../jogador/vm.js';
import {arrG, vmFlash, vmL, wrG} from '../jogador/vista.js';
import {nasceP} from '../jogador/nascimento.js';
import {prende} from './cursor.js';
import {hud} from '../ui/hud.js';
import {tabela} from '../ui/placar.js';
import {opt, salva} from '../ui/opcoes.js';
import {menuUI} from '../ui/menu.js';
import {DEV} from '../dev/estado.js';

const NA = ['Ambrose', 'Dorothea', 'Everett', 'Genevieve', 'Balthazar'],
  NB = ['Tar', 'Anvil', 'Rivet', 'Ashes', 'Rust', 'Cinder'];

export function comeca() {
  initAudio();
  DEV.limpa();
  for (const a of A)
    if (a.man) {
      a.man.reset();
      scene.remove(a.man.root);
      if (a.man.tag) scene.remove(a.man.tag);
    }
  A.length = 0;
  for (const e of G.ent) scene.remove(e.g);
  for (const g of G.proj) scene.remove(g.m);
  Object.assign(G, {
    t: 0,
    resta: 600,
    pts: [0, 0],
    lim: opt.lim,
    dif: opt.dif,
    uav: [0, 0],
    ent: [],
    proj: [],
    nuvem: [],
    minas: [],
    shells: [],
    sinais: [],
    ts: 1,
    first: false,
    sino: null,
    lastSp: null,
    estado: 'jogo',
    vf: null,
    dev: false,
  });
  if (ondaM) ondaM.visible = false;
  bellMesh.rotation.x = 0;
  resetBarrels();
  for (const v of VALV) {
    v.t = 0;
    v.pr = -99;
  }
  clearInst(POOL.prego.m);
  PA.clear();
  PN.clear();
  clearInst(POOL.dc.m);
  poeJogador(new Actor('You', 0, true));
  P.pr = {};
  P.xp = 0;
  A.push(P);
  nasceP(true);
  for (const n of NA) nasceBot(novoBot(n, 0), true);
  for (const n of NB) nasceBot(novoBot(n, 1), true);
  $('menu').hidden = $('fim').hidden = $('pausa').hidden = true;
  $('hud').hidden = false;
  $('feed').innerHTML = $('medalha').innerHTML = $('pts').innerHTML = '';
  vm.root.scale.setScalar(1);
  for (const k in vm.views) maosVis(vm.views[k], true);
  hud.avisa('Team Deathmatch', `Brass Guild versus Soot Order. First to ${G.lim} kills`);
  snd('serie', null, 0.7, 0.1);
  prende();
}

export function encerra() {
  G.estado = 'fim';
  G.ts = 1;
  const [a, b] = G.pts,
    v = a > b,
    e = a === b;
  const bon = v ? 500 : e ? 250 : 150;
  if (!G.dev) {
    opt.xp += P.xp + bon;
    salva();
  }
  $('hud').hidden = $('morto').hidden = $('placar').hidden = true;
  $('hud').hidden = true;
  if (document.pointerLockElement) document.exitPointerLock();
  $('fi-t').textContent = v ? 'Vitória' : e ? 'Empate' : 'Derrota';
  const mv = [...A].sort((x, y) => y.sc - x.sc)[0];
  $('fi-s').textContent =
    `${a} a ${b}. Destaque da partida: ${mv.isP ? 'você' : mv.nome}, com ${mv.k} ${mv.k === 1 ? 'abate' : 'abates'}. ${G.dev ? 'Partida de teste, sem experiência.' : `Você ganhou ${P.xp + bon} pontos de experiência.`}`;
  $('fi-pl').innerHTML = tabela(true);
  $('fim').hidden = false;
  snd(v ? 'vitoria' : 'derrota', null, 0.7);
  $('b-dnv').focus({preventScroll: true});
}

export function menu() {
  DEV.zera();
  G.estado = 'menu';
  $('fim').hidden = $('pausa').hidden = $('hud').hidden = $('morto').hidden = true;
  $('hud').hidden = true;
  $('menu').hidden = false;
  vmFlash.visible = wrG.visible = arrG.visible = false;
  hud.tele(false);
  vmL.intensity = 0;
  menuUI();
}

export function pausa() {
  if (G.estado !== 'jogo') return;
  hud.mira(false);
  G.estado = 'pausa';
  $('pausa').hidden = false;
  for (const k in keys) keys[k] = 0;
  mouse.l = mouse.r = 0;
}

export function volta() {
  if (G.estado !== 'pausa') return;
  G.estado = 'jogo';
  $('pausa').hidden = true;
  prende();
}
