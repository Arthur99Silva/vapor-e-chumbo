// Menu dev: câmera do jogador, livre e da vitrine.
import {clamp, damp} from '../nucleo/util.ts';
import {mouse, P} from '../regras/estado.ts';
import {dirOf} from '../regras/ator.ts';
import {opt} from '../regras/escolhas.ts';
import {MAPA} from '../regras/mapa.ts';
import {fechaMapa} from '../regras/mapa-de-alvos.ts';
import {camera} from '../render/cena.js';
import {vm} from '../jogador/vm.js';
import {arrG, vmFlash, vmL, wrG} from '../jogador/vista.js';
import {armaNoAr} from '../jogador/no-ar.js';
import {hud} from '../ui/hud.js';
import {DEV} from './estado.js';

/* Câmeras: a do jogador, a livre (funciona com o tempo parado) e a da vitrine, que orbita os modelos */
DEV.camera = m => {
  if (m === DEV.cam) return;
  const de = DEV.cam;
  if (de === 'vitrine') {
    DEV.desmonta();
    camera.clearViewOffset();
  }
  if (m !== 'jogador') {
    DEV.poeNoAr(0);
    DEV.mirando = 0;
    mouse.r = mouse.l = 0;
    P.ads = 0;
    fechaMapa();
    hud.tele(false);
  }
  if (m === 'livre') {
    DEV.cp.copy(camera.position);
    DEV.cy = camera.rotation.y;
    DEV.cpi = camera.rotation.x;
  }
  if (m === 'jogador' && !DEV.ts) DEV.ts = 1;
  DEV.cam = m;
  if (m === 'vitrine') {
    DEV.oy = MAPA.vitrine[DEV.lugar].yaw;
    DEV.op = 0.06;
    DEV.monta();
  }
  DEV.ajustaBots();
  DEV.classes();
};

DEV.antes = dt => {
  if (DEV.mirando) mouse.r = 1;
  const k = DEV.k,
    x = DEV.dx,
    y = DEV.dy;
  DEV.dx = DEV.dy = 0;
  if (DEV.cam === 'livre') {
    DEV.cy -= x * 0.0023;
    DEV.cpi = clamp(DEV.cpi - y * 0.0023, -1.55, 1.55);
    const f = dirOf(DEV.cy, DEV.cpi),
      v = 7 * DEV.cv * (k.ShiftLeft || k.ShiftRight ? 3 : 1) * dt,
      a = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0),
      l = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0),
      u = (k.KeyE || k.Space ? 1 : 0) - (k.KeyQ || k.KeyC ? 1 : 0);
    DEV.cp.addScaledVector(f, a * v);
    DEV.cp.x += Math.cos(DEV.cy) * l * v;
    DEV.cp.z -= Math.sin(DEV.cy) * l * v;
    DEV.cp.y = clamp(DEV.cp.y + u * v, 0.15, 60);
  } else if (DEV.cam === 'vitrine') {
    DEV.oy -= x * 0.007;
    DEV.op = clamp(DEV.op + y * 0.005, -0.25, 1.35);
    DEV.od = damp(DEV.od, DEV.dq, 9, dt);
    DEV.oh = damp(DEV.oh, DEV.hq, 9, dt);
  } else if (DEV.noAr) {
    DEV.ar[1] += x * 0.008;
    DEV.ar[0] = clamp(DEV.ar[0] + y * 0.008, -1.3, 1.3);
  }
  if (DEV.rotas) DEV.desenhaRotas();
};

// Roda logo depois do jogador, para o resto do passo (detalhe dos modelos, som, cenário) já usar esta câmera.
DEV.poe = () => {
  if (DEV.cam === 'jogador') {
    if (DEV.noAr && P.alive && !P.mech) armaNoAr(vm.cur, DEV.ar[0], DEV.ar[1], DEV.ar[2]);
    else if (DEV.semArma) vm.root.visible = vmFlash.visible = false;
    return;
  }
  vm.root.visible = vmFlash.visible = wrG.visible = arrG.visible = false;
  vmL.intensity = 0;
  let fv = opt.fov;
  if (DEV.cam === 'livre') {
    camera.position.copy(DEV.cp);
    camera.rotation.set(DEV.cpi, DEV.cy, 0);
  } else {
    const c = DEV.centro,
      d = dirOf(DEV.oy, 0),
      h = Math.cos(DEV.op);
    fv = 40;
    camera.position.set(
      c.x + d.x * h * DEV.od,
      Math.max(c.y + 0.12, c.y + DEV.oh + Math.sin(DEV.op) * DEV.od),
      c.z + d.z * h * DEV.od,
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(c.x, c.y + DEV.oh, c.z);
    const w = innerWidth,
      x = DEV.aberto && !DEV.oculto ? clamp(w * 0.33, 390, 430) / 2 : 0;
    if (
      !camera.view ||
      !camera.view.enabled ||
      camera.view.offsetX !== -x ||
      camera.view.fullWidth !== w ||
      camera.view.fullHeight !== innerHeight
    )
      camera.setViewOffset(w, innerHeight, -x, 0, w, innerHeight);
  }
  if (camera.fov !== fv) {
    camera.fov = fv;
    camera.updateProjectionMatrix();
  }
};

// A cada quadro, por cima do meio do caminho: a câmera livre e a da vitrine não esperam o passo da partida.
DEV.porCima = () => {
  if (DEV.cam === 'jogador' && !DEV.noAr && !DEV.semArma) return;
  if (DEV.noAr) vm.root.matrixAutoUpdate = true;
  DEV.poe();
};

DEV.tempo = dt => {
  if (DEV.um) {
    DEV.um = 0;
    return 1 / 60 / dt;
  }
  return DEV.ts;
};
