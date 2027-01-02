// O laço principal: quantos passos a partida dá neste quadro, e o desenho do que há entre eles.
import {clamp, lerp} from './nucleo/util.ts';
import {G} from './regras/estado.ts';
import {MAPA} from './regras/mapa.ts';
import {PASSO, passoRegras} from './regras/passo.ts';
import {opt} from './regras/escolhas.ts';
import {camera, renderer} from './render/cena.js';
import {corta, devolve, entre, guarda, temPasso} from './render/entre-passos.js';
import {q} from './render/qualidade.js';
import {baixaResolucao, desenha, prK, quadros, qualidade} from './render/imagem.js';
import {repouso} from './armas/vista.js';
import {ambiente} from './mundo/ambiente.js';
import {stepFx} from './efeitos/tiros.js';
import {pes, sombraPes} from './atores/sombras.js';
import {encerra} from './partida/partida.js';
import {vm} from './jogador/vm.js';
import {vmSun} from './jogador/vista.js';
import {luzMao} from './jogador/luz.js';
import {olha} from './jogador/olhar.js';
import {armaNoAr} from './jogador/no-ar.js';
import {hud} from './ui/hud.js';
import {DEV} from './dev/estado.js';
import {passoCena} from './apresenta.js';

/** Um passo inteiro: as regras decidem, a cena mostra. */
export function simula(dt = PASSO) {
  passoRegras(dt);
  passoCena(dt);
}

let last = 0,
  falta = 0, // segundos de partida que a tela já pediu e os passos ainda não deram. De −PASSO a 0: o último passo está esse tanto à frente da tela
  acc = 0,
  lento = 0,
  mt = 0;

/** Numa tela de 60 Hz, cada quadro é um passo exato, sem sobra que se acumule. */
const ajusta = s => (Math.abs(s - PASSO) < PASSO * 0.03 ? PASSO : s);

function partida(dt) {
  DEV.antes(dt);
  if (!temPasso()) falta = 0;
  const s = ajusta(dt * G.ts * DEV.tempo(dt));
  falta += s;
  const n = Math.max(0, Math.ceil(falta / PASSO - 1e-6));
  olha(n);
  for (let i = 0; i < n; i++) {
    simula();
    guarda();
  }
  falta = Math.min(0, falta - n * PASSO);
  if (G.estado === 'acaba' && (G.tf -= dt) <= 0) encerra();
  else hud.step(dt);
  if (s) {
    stepFx(s);
    ambiente(s, G.t + falta);
  }
  sombraPes(1 + falta / PASSO);
}

/** Menu: a câmera passeia pelo mapa e a arma escolhida gira à frente. */
function vitrineDoMenu(dt) {
  mt += dt;
  const a = mt * 0.045 + 0.6;
  pes.count = 0;
  luzMao(dt);
  const {centro, volta, alto, olha} = MAPA.passeio;
  camera.position.set(
    centro[0] + Math.cos(a) * volta[0],
    alto + Math.sin(mt * 0.1) * 1.2,
    centro[1] + Math.sin(a) * volta[1],
  );
  camera.rotation.set(0, 0, 0);
  camera.lookAt(...olha);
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

/** Se o jogo engasga por mais de dois segundos, baixa primeiro a resolução e depois a qualidade. */
function cuidaDoRitmo(raw) {
  if (opt.q !== 'auto' || (G.estado !== 'jogo' && G.estado !== 'menu') || document.visibilityState !== 'visible')
    return;
  acc = lerp(acc || raw, raw, 0.04);
  lento = acc > 0.0235 ? lento + raw : 0;
  if (lento <= 2.2) return;
  lento = 0;
  acc = 0.016;
  if (prK > 0.72) baixaResolucao(0.16);
  else if (q.n > 0) {
    const n = q.n - 1;
    opt.q = String(n);
    qualidade();
    opt.q = 'auto';
  } else if (prK > 0.5) baixaResolucao(0.1);
}

export function quadro(now) {
  requestAnimationFrame(quadro);
  const raw = clamp((now - last) / 1000 || 0.016, 0.001, 0.25);
  last = now;
  const dt = Math.min(0.05, raw),
    t0 = performance.now(),
    jogando = G.estado === 'jogo' || G.estado === 'acaba';
  if (jogando) partida(dt);
  else if (G.estado !== 'pausa') {
    vitrineDoMenu(dt);
    corta();
  }
  cuidaDoRitmo(raw);
  renderer.info.reset();
  if (G.estado !== 'pausa' || quadros.n % 6 === 0) {
    const k = 1 + falta / PASSO;
    entre(k);
    if (jogando) DEV.porCima();
    desenha();
    devolve(k);
  }
  quadros.n++;
  DEV.mede(raw, performance.now() - t0);
}
