// O laço principal.
import {clamp, lerp} from './nucleo/util.js';
import {A, G} from './nucleo/estado.js';
import {camera, renderer} from './render/cena.js';
import {q} from './render/qualidade.js';
import {baixaResolucao, desenha, prK, quadros, qualidade} from './render/imagem.js';
import {repouso} from './armas/vista.js';
import {stepValvulas} from './mundo/valvulas.js';
import {ambiente} from './mundo/ambiente.js';
import {stepFx} from './efeitos/tiros.js';
import {stepFogo} from './efeitos/fogo.js';
import {stepBot} from './atores/bots.js';
import {pes, sombraPes} from './atores/sombras.js';
import {stepSino} from './series/sino.js';
import {vm} from './jogador/vm.js';
import {vmSun} from './jogador/vista.js';
import {luzMao} from './jogador/luz.js';
import {stepProj} from './jogador/projeteis.js';
import {stepPlayer} from './jogador/passo.js';
import {armaNoAr} from './jogador/no-ar.js';
import {encerra} from './partida/partida.js';
import {fimJogo} from './partida/fim.js';
import {hud} from './ui/hud.js';
import {opt} from './ui/opcoes.js';
import {DEV} from './dev/estado.js';

export function simula(dt) {
  G.t += dt;
  if (G.estado === 'jogo') {
    G.resta -= dt;
    if (G.resta <= 0) {
      G.resta = 0;
      fimJogo();
    }
  }
  stepPlayer(dt);
  DEV.poe();
  DEV.passo(dt);
  for (const a of A) {
    if (!a.isP) stepBot(a, dt);
    stepFogo(a, dt);
  }
  for (const e of G.ent) if (e.alive) e.step(dt);
  G.ent = G.ent.filter(e => e.alive);
  stepProj(dt);
  stepValvulas(dt);
  stepSino(dt);
}

let last = 0,
  acc = 0,
  lento = 0,
  mt = 0;

export function quadro(now) {
  requestAnimationFrame(quadro);
  const raw = clamp((now - last) / 1000 || 0.016, 0.001, 0.25);
  last = now;
  const dt = Math.min(0.05, raw),
    t0 = performance.now();
  if (G.estado === 'jogo' || G.estado === 'acaba') {
    DEV.antes(dt);
    const s = dt * G.ts * DEV.tempo(dt),
      n = Math.ceil(s / 0.026);
    for (let i = 0; i < n; i++) simula(s / n);
    if (!n) DEV.poe();
    if (G.estado === 'acaba' && (G.tf -= dt) <= 0) encerra();
    else hud.step(dt);
    if (n) {
      stepFx(s);
      ambiente(s, G.t);
    }
    sombraPes();
  } else if (G.estado !== 'pausa') {
    // menu: câmera passeia pelo pátio, arma escolhida gira à frente
    mt += dt;
    const a = mt * 0.045 + 0.6;
    pes.count = 0;
    luzMao(dt);
    camera.position.set(Math.cos(a) * 25, 5.4 + Math.sin(mt * 0.1) * 1.2, 2 + Math.sin(a) * 13);
    camera.rotation.set(0, 0, 0);
    camera.lookAt(0, 4.4, -5);
    if (camera.fov !== 58) {
      camera.fov = 58;
      camera.updateProjectionMatrix();
    }
    G.t = mt;
    stepFx(dt);
    ambiente(dt, mt);
    if (G.estado === 'menu') {
      const v = vm.cur;
      repouso(v);
      armaNoAr(v, 0.12, 1.25 + Math.sin(mt * 0.35) * 0.7, 1);
      if (v.piv.coil) v.piv.coil.rotation[v.f.pivos.coil.eixo || 'x'] = mt;
      vmSun.position.set(-2, 3, 3);
      vmSun.intensity = 3.4;
    } else vm.root.visible = false;
  }
  if (opt.q === 'auto' && (G.estado === 'jogo' || G.estado === 'menu') && document.visibilityState === 'visible') {
    acc = lerp(acc || raw, raw, 0.04);
    lento = acc > 0.0235 ? lento + raw : 0;
    if (lento > 2.2) {
      lento = 0;
      acc = 0.016;
      if (prK > 0.72) {
        baixaResolucao(0.16);
      } else if (q.n > 0) {
        const n = q.n - 1;
        opt.q = String(n);
        qualidade();
        opt.q = 'auto';
      } else if (prK > 0.5) {
        baixaResolucao(0.1);
      }
    }
  }
  renderer.info.reset();
  if (G.estado !== 'pausa' || quadros.n % 6 === 0) desenha();
  quadros.n++;
  DEV.mede(raw, performance.now() - t0);
}
