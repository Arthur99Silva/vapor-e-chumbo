// Captura do ponteiro.
import {$} from '../nucleo/util.js';
import {G} from '../nucleo/estado.js';
import {hud} from '../ui/hud.js';
import {DEV} from '../dev/estado.js';

// Captura do ponteiro. Se o navegador recusar, a mira segue o mouse solto sobre a página.
export let solto = false;

export function prende() {
  if (document.pointerLockElement || DEV.aberto) return;
  const c = $('c');
  c.focus({preventScroll: true});
  const t = n => {
    let r;
    const erro = () => {
      if (n) setTimeout(() => G.estado === 'jogo' && t(n - 1), 1400);
      else {
        solto = true;
        hud.nota('Free mouse: hold right click to aim, move to look');
      }
    };
    try {
      r = c.requestPointerLock({unadjustedMovement: false});
    } catch {
      return erro();
    }
    if (r && r.catch)
      r.then(() => {
        solto = false;
      }, erro);
  };
  t(1);
}
