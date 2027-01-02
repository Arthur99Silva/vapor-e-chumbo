// Teclado, mouse e botões dos menus.
import {$} from './nucleo/dom.js';
import {clamp} from './nucleo/util.ts';
import {G, keys, mouse, P} from './regras/estado.ts';
import {HX, HZ} from './regras/medidas.ts';
import {trocar} from './regras/gatilho.ts';
import {usaSerie} from './regras/usa-serie.ts';
import {classes, opt} from './regras/escolhas.ts';
import {mesa} from './audio/mesa.js';
import {snd} from './audio/toca.js';
import {comeca, menu, pausa, volta} from './partida/partida.js';
import {prende, solto} from './partida/cursor.js';
import {vm} from './jogador/vm.js';
import {hud} from './ui/hud.js';
import {salva} from './ui/opcoes.js';
import {DEV} from './dev/estado.js';

document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && G.estado === 'jogo' && !solto && !DEV.aberto) {
    if (DEV.cam === 'jogador') pausa();
    else DEV.abre();
  }
});

addEventListener('blur', () => {
  if (!DEV.aberto) pausa();
});

document.addEventListener('mousemove', e => {
  if (DEV.move(e)) return;
  if (G.estado !== 'jogo' || (!document.pointerLockElement && !solto)) return;
  if (Math.abs(e.movementX) > 500 || Math.abs(e.movementY) > 500) return;
  if (hud.mp && !document.pointerLockElement) {
    const r = $('alvos').querySelector('canvas').getBoundingClientRect();
    hud.mp.x = clamp((((e.clientX - r.left) / r.width) * 2 - 1) * HX, 1 - HX, HX - 1);
    hud.mp.z = clamp((((e.clientY - r.top) / r.height) * 2 - 1) * HZ, 1 - HZ, HZ - 1);
    return;
  }
  mouse.dx += e.movementX;
  mouse.dy += e.movementY;
});

document.addEventListener('mousedown', e => {
  if (DEV.clique(e)) return;
  if (G.estado !== 'jogo' || e.target.closest('#morto button')) return;
  if (!document.pointerLockElement && !solto) return prende();
  if (hud.mp) {
    if (e.button === 0) hud.clicaMapa();
    else hud.desfaz();
    return;
  }
  if (e.button === 0) mouse.l = 1;
  if (e.button === 2) mouse.r = opt.alt ? 1 - mouse.r : 1;
});

document.addEventListener('mouseup', e => {
  DEV.arr = 0;
  if (e.button === 0) mouse.l = 0;
  if (e.button === 2 && !opt.alt) mouse.r = 0;
});

document.addEventListener('contextmenu', e => e.preventDefault());

document.addEventListener(
  'wheel',
  e => {
    if (DEV.roda(e)) return;
    if (G.estado === 'jogo' && !hud.mp && Math.abs(e.deltaY) > 5) {
      if (P.ads > 0.3 && vm.cur.pip) {
        if (vm.cur.pip.length > 1) {
          const z = e.deltaY < 0 ? 1 : 0;
          if (z !== P.zm) {
            P.zm = z;
            snd('clic', null, 0.5);
          }
        }
      } else if (!(P.sw > 0.2)) trocar(1 - P.cur);
    }
  },
  {passive: true},
);

addEventListener('keydown', e => {
  if (DEV.tecla(e)) return;
  if (G.estado === 'pausa' && e.code === 'Escape') return;
  if (G.estado !== 'jogo') return;
  const c = e.code;
  if (/^(Tab|Space|Arrow|Digit|Key|Enter|Backspace|F1|Quote|Slash)/.test(c) && !e.ctrlKey && !e.metaKey)
    e.preventDefault();
  if (e.repeat) return;
  keys[c] = 1;
  if (hud.mp && (c === 'Space' || c === 'Enter')) return hud.clicaMapa();
  if (hud.mp && c === 'Backspace') return hud.desfaz();
  if (c === 'KeyF') keys._f = 1;
  if (c === 'KeyZ' && vm.cur.pip) {
    P.zm = 1 - P.zm;
    snd('clic', null, 0.5);
  }
  if (c === 'Escape') {
    if (hud.mp) hud.mira(false);
    else pausa();
  }
  if (c === 'KeyP') {
    if (document.pointerLockElement) document.exitPointerLock();
    pausa();
  }
  if (c === 'KeyC') keys._c = 1;
  if (c === 'Space') keys._j = 1;
  if (c === 'KeyR') keys._r = 1;
  if (c === 'KeyV') keys._v = 1;
  if (c === 'KeyG') keys._g = 1;
  if (c === 'KeyM' && mesa.master) {
    opt.vol = opt.vol ? 0 : 0.7;
    mesa.master.gain.value = opt.vol;
    $('o-vol').value = opt.vol;
  }
  const n = /^(?:Digit|Numpad)([1-6])$/.exec(c);
  if (n) {
    const i = +n[1];
    if (!P.alive) {
      if (classes[i - 1]) {
        opt.cls = i - 1;
        salva();
        hud.cls();
      }
    } else if (hud.mp) {
      if (i > 2) hud.mira(false);
    } else if (i < 3) trocar(i - 1);
    else usaSerie(i - 3);
  }
});

addEventListener('keyup', e => {
  keys[e.code] = DEV.k[e.code] = 0;
});

$('morto').onclick = e => {
  const b = e.target.closest('button');
  if (b) {
    opt.cls = +b.dataset.c;
    salva();
    hud.cls();
  }
};

$('jogar').onclick = $('b-dnv').onclick = () => {
  DEV.zera();
  comeca();
};

$('b-dev').onclick = $('b-devp').onclick = () => DEV.abre();
$('b-menu').onclick = menu;
$('b-volta').onclick = volta;
$('b-fs').hidden = !document.fullscreenEnabled;

$('b-fs').onclick = () => {
  const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  r &&
    r.catch(() => {
      $('b-fs').hidden = true;
    });
};

$('b-sair').onclick = () => {
  G.estado = 'menu';
  menu();
};
