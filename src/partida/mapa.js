// Troca de mapa com o jogo aberto: regras, desenho, luz e som, com um aviso na tela enquanto monta.
import {$} from '../nucleo/dom.js';
import {MAPAS} from '../mapas/todos.ts';
import {G} from '../regras/estado.ts';
import {MAPA, usaMapa} from '../regras/mapa.ts';
import {esvaziaCampo} from '../regras/partida.ts';
import {refazClima} from '../render/clima.js';
import {montaMaquinas} from '../audio/lugar.js';
import {desmontaMundo, montaMundo} from '../mundo/monta.js';
import {DEV} from '../dev/estado.js';

/** Dois quadros: o bastante para o aviso aparecer antes de a montagem prender a página. */
const respira = () => new Promise(f => requestAnimationFrame(() => setTimeout(f, 30)));

/** A partida em andamento acaba e o jogo fica no estado de menu: quem chama começa outra, ou mostra o menu. */
export async function trocaMapa(id) {
  const m = MAPAS[id];
  if (m === MAPA) return;
  $('troca').textContent = `Montando: ${m.nome}`;
  $('troca').hidden = false;
  $('jogar').disabled = true; // nem o botão nem o F2 começam partida num mapa pela metade
  try {
    await respira();
    G.estado = 'menu';
    esvaziaCampo();
    desmontaMundo();
    usaMapa(m);
    await montaMundo();
    refazClima();
    montaMaquinas();
    DEV.trocouMapa();
  } finally {
    $('jogar').disabled = false;
    $('troca').hidden = true;
  }
}
