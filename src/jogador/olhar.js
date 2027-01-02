// O mouse vira a mira a cada quadro da tela, fora do passo fixo: a 144 quadros por segundo ela responde 144 vezes por segundo.
import {clamp, lerp, PI, suave} from '../nucleo/util.ts';
import {opt} from '../regras/escolhas.ts';
import {mouse, P} from '../regras/estado.ts';
import {PASSO} from '../regras/passo.ts';
import {camera} from '../render/cena.js';
import {giraCamera} from '../render/entre-passos.js';
import {vm} from './vm.js';

let gx = 0,
  gy = 0; // quanto a mira girou desde o último passo

/** n: passos que este quadro vai dar. */
export function olha(n) {
  if (P.mapa) return; // o mouse move a mira do mapa
  const {dx, dy} = mouse;
  mouse.dx = mouse.dy = 0;
  if (!P.alive) return;
  // a sensibilidade acompanha a distância focal: o mesmo gesto cobre a mesma fração da tela em qualquer ampliação
  const ad = suave(P.ads),
    foc = Math.tan(((vm.fv || camera.fov) * PI) / 360) / Math.tan((opt.fov * PI) / 360),
    len = lerp(1, 1 / P.amp, vm.cur.pip ? ad : 0),
    sens = opt.sens * 0.0021 * foc * len * lerp(1, opt.sensM, ad) * P.ak,
    p0 = P.pitch;
  P.yaw -= dx * sens;
  P.pitch = clamp(P.pitch - dy * sens, -1.5, 1.5);
  giraCamera(-dx * sens, P.pitch - p0);
  // a arma fica para trás conforme a velocidade do giro
  gx -= dx * sens;
  gy += dy * sens;
  if (!n) return;
  vm.tx = clamp((gx / (n * PASSO)) * 0.0127, -0.07, 0.07);
  vm.ty = clamp((gy / (n * PASSO)) * 0.0127, -0.06, 0.06);
  gx = gy = 0;
}
