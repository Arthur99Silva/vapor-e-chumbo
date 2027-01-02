// Menu dev: abrir, fechar, teclado e mouse.
import {$} from '../nucleo/dom.js';
import {clamp} from '../nucleo/util.ts';
import {G, keys, mouse} from '../regras/estado.ts';
import {camera} from '../render/cena.js';
import {comeca} from '../partida/partida.js';
import {prende, solto} from '../partida/cursor.js';
import {hud} from '../ui/hud.js';
import {DEV, DEV0} from './estado.js';

/* Estado e entrada */
DEV.pronto = () => !$('jogar').disabled;

DEV.protege = () => DEV.imortal || DEV.aberto || DEV.cam !== 'jogador';

DEV.abre = () => {
  if (DEV.aberto || !DEV.pronto() || G.estado === 'acaba') return;
  const E = G.estado,
    novo = E === 'menu' || E === 'fim';
  DEV.aberto = true;
  DEV.oculto = false;
  if (novo) {
    comeca();
    Object.assign(DEV, {imortal: 1, muni: 'reserva', bots: 'mansos', semFim: 1});
    hud.avisa('Sala de testes', 'Os autômatos não atiram e a partida não acaba');
  } else if (E === 'pausa') {
    G.estado = 'jogo';
    $('pausa').hidden = true;
  }
  G.dev = true;
  hud.mira(false);
  if (document.pointerLockElement) document.exitPointerLock();
  DEV.soltaTudo();
  $('dev').hidden = false;
  if (DEV.aba === 'soldados' && DEV.cam === 'jogador') DEV.camera('vitrine');
  DEV.pinta();
  $('dev').querySelector('[aria-selected=true]').focus({preventScroll: true});
};

DEV.fecha = () => {
  if (!DEV.aberto) return;
  DEV.aberto = false;
  $('dev').hidden = true;
  DEV.soltaTudo();
  DEV.mirando = 0;
  DEV.poeNoAr(0);
  if (DEV.cam === 'vitrine') DEV.camera('jogador');
  if (!DEV.ts && DEV.cam === 'jogador') DEV.ts = 1;
  DEV.classes();
  if (G.estado === 'jogo') prende();
};

DEV.soltaTudo = () => {
  for (const k in keys) keys[k] = 0;
  for (const k in DEV.k) DEV.k[k] = 0;
  mouse.l = mouse.r = DEV.arr = DEV.dx = DEV.dy = 0;
};

DEV.limpa = () => {
  DEV.desmonta();
  DEV.cam = 'jogador';
  DEV.fora = false;
  camera.clearViewOffset();
  DEV.classes();
};

DEV.zera = () => {
  Object.assign(DEV, DEV0);
  DEV.aberto = false;
  $('dev').hidden = true;
  DEV.limpa();
  DEV.poeNoAr(0);
  DEV.imagem();
  DEV.veste();
  DEV.linhas();
};

DEV.classes = () => {
  document.body.classList.toggle('semhud', !!(DEV.semHud || DEV.cam !== 'jogador'));
  document.body.classList.toggle('comdev', DEV.aberto && !DEV.oculto);
  $('dev').classList.toggle('oculto', DEV.oculto);
};

DEV.tecla = e => {
  const c = e.code;
  if (c === 'F2' || c === 'Backquote') {
    if (!e.repeat && DEV.pronto()) {
      DEV.aberto ? DEV.fecha() : DEV.abre();
    }
    e.preventDefault();
    return true;
  }
  if (G.estado !== 'jogo' || (!DEV.aberto && DEV.cam === 'jogador')) return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return true;
  if (c === 'Escape') {
    e.preventDefault();
    if (DEV.aberto) DEV.fecha();
    else DEV.abre();
    return true;
  }
  if (
    e.target.closest &&
    e.target.closest('#dev') &&
    (/^(Tab|Space|Enter|Arrow|Home|End|Page)/.test(c) || e.target.tagName === 'SELECT')
  )
    return true;
  if (c === 'KeyH' && DEV.aberto) {
    if (!e.repeat) {
      DEV.oculto = !DEV.oculto;
      DEV.classes();
    }
    return true;
  }
  if (c === 'KeyP') return true;
  if (DEV.cam === 'jogador') return false;
  if (/^(Space|Arrow|Tab)/.test(c)) e.preventDefault();
  DEV.k[c] = 1;
  return true;
};

DEV.move = e => {
  if (G.estado !== 'jogo' || (!DEV.aberto && DEV.cam === 'jogador')) return false;
  if (DEV.aberto && hud.mp) return false;
  if ((!DEV.aberto || DEV.arr) && Math.abs(e.movementX) < 500 && Math.abs(e.movementY) < 500) {
    if (DEV.cam === 'jogador' && !DEV.noAr) {
      mouse.dx -= e.movementX * 1.6;
      mouse.dy -= e.movementY * 1.6;
    } else {
      const g = DEV.arr && DEV.cam === 'livre' ? -1.6 : 1;
      DEV.dx += e.movementX * g;
      DEV.dy += e.movementY * g;
    }
  }
  return true;
};

DEV.clique = e => {
  if (G.estado !== 'jogo') return false;
  if (DEV.aberto) {
    if (e.target.id === 'c') DEV.arr = 1;
    return true;
  }
  if (DEV.cam !== 'jogador') {
    if (!document.pointerLockElement && !solto) prende();
    return true;
  }
  return false;
};

DEV.roda = e => {
  if (G.estado !== 'jogo' || (!DEV.aberto && DEV.cam === 'jogador')) return false;
  if (e.target.closest('#dev')) return true;
  const s = Math.sign(e.deltaY);
  if (DEV.cam === 'vitrine') DEV.dq = clamp(DEV.dq * (1 + s * 0.12), 0.55, 12);
  else if (DEV.cam === 'livre') {
    DEV.cv = clamp(DEV.cv * (1 - s * 0.18), 0.15, 6);
  } else if (DEV.noAr) DEV.ar[2] = clamp(DEV.ar[2] * (1 - s * 0.1), 0.5, 3);
  return true;
};
