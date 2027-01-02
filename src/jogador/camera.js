// A câmera do jogador a cada passo: fica nos olhos dele e soma tremor, rolagem e abertura da lente.
import {rnd} from '../nucleo/acaso.ts';
import {clamp, damp, lerp, suave} from '../nucleo/util.ts';
import {W0} from '../regras/arma-na-mao.ts';
import {opt} from '../regras/escolhas.ts';
import {P} from '../regras/estado.ts';
import {camera} from '../render/cena.js';
import {poeTremor, shake} from '../efeitos/tiros.js';
import {vm} from './vm.js';

export function stepCamera(dt) {
  camera.position.copy(P.olho);
  if (!P.alive) {
    camera.rotation.set(P.pitch, P.yaw, damp(camera.rotation.z, 0.3, 3, dt)); // tomba de lado
    return;
  }
  const ad = suave(P.ads),
    desliza = P.slide > 0;
  poeTremor(Math.max(0, shake - dt * 2.1 * (shake + 0.3)));
  const q = shake * shake * 0.05 * (1 - ad * 0.5);
  vm.inc = damp(vm.inc, -P.ix * 0.014 * clamp(P.mv / 5, 0, 1) + (desliza ? 0.07 : 0), 9, dt);
  camera.rotation.set(
    P.pitch + P.oy + rnd(-q, q),
    P.yaw + P.ox + rnd(-q, q),
    rnd(-q, q) + vm.inc + vm.s.cam.vai(0, dt),
  );
  camera.rotation.x -= P.dip * 0.1 * (1 - ad);
  vm.fk = damp(vm.fk, P.sprint ? 1.07 : desliza ? 1.1 : 1, 8, dt);
  vm.fv = lerp(opt.fov * vm.fk, opt.fov * (vm.cur.pip ? 0.78 : W0().zoom), ad);
  const fv = vm.fv + vm.s.fov.vai(0, dt);
  if (Math.abs(camera.fov - fv) > 0.005) {
    camera.fov = fv;
    camera.updateProjectionMatrix();
  }
}
