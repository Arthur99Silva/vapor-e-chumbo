// Começo, pausa e fim da partida, na tela. Montar os times e zerar o placar é com regras/partida.ts.
import {$} from '../nucleo/dom.js';
import {MAPA_PADRAO} from '../mapas/todos.ts';
import {MAPA} from '../regras/mapa.ts';
import {opt} from '../regras/escolhas.ts';
import {A, G, keys, mouse, P} from '../regras/estado.ts';
import {fechaMapa} from '../regras/mapa-de-alvos.ts';
import {montaPartida} from '../regras/partida.ts';
import {corta} from '../render/entre-passos.js';
import {maosVis} from '../armas/vista.js';
import {initAudio} from '../audio/motor.js';
import {snd} from '../audio/toca.js';
import {prende} from './cursor.js';
import {trocaMapa} from './mapa.js';
import {vm} from '../jogador/vm.js';
import {arrG, vmFlash, vmL, wrG} from '../jogador/vista.js';
import {hud} from '../ui/hud.js';
import {menuUI} from '../ui/menu.js';
import {salva} from '../ui/opcoes.js';
import {tabela} from '../ui/placar.js';
import {DEV} from '../dev/estado.js';

/** semente: repete uma partida; sem ela, cada uma é diferente. */
export function comeca(semente = (Math.random() * 2 ** 32) >>> 0) {
  initAudio();
  DEV.limpa();
  montaPartida({lim: opt.lim, dif: opt.dif, semente});
  G.dev = MAPA !== MAPA_PADRAO; // fora do mapa da partida não vale experiência
  corta();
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

/** A partida comum é sempre no mapa padrão: sair do campo de tiro para o menu traz o pátio de volta. */
export function menu() {
  DEV.zera();
  G.estado = 'menu';
  trocaMapa(MAPA_PADRAO.id);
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
  fechaMapa();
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
