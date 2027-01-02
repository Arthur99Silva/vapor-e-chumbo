// Carrega tudo, monta o mundo e liga o laço.
import {$} from './nucleo/util.js';
import {renderer} from './render/cena.js';
import {ligaClima, montaReflexos} from './render/clima.js';
import {qualidade} from './render/imagem.js';
import {carregaMaos} from './armas/maos.js';
import {buildWorld} from './mundo/monta.js';
import {buildNav} from './mundo/navegacao.js';
import {buildMapImg} from './mundo/mapa.js';
import {initFx} from './efeitos/tiros.js';
import {carregaSoldados} from './atores/soldados.js';
import {carregaArmas3p} from './atores/armas3p.js';
import {initView} from './jogador/vista.js';
import {renderIcons} from './ui/fotos.js';
import {menuUI} from './ui/menu.js';
import {quadro} from './laco.js';
import {aquece} from './aquece.js';
import './armas/fichas/todas.js';
import './series/automatos.js';
import './entrada.js';
import './dev/todos.js';

clearTimeout(window.__t); // o código chegou: daqui em diante o botão mostra o progresso, mesmo numa máquina lenta

(async () => {
  const b = $('jogar'),
    tick = async k => {
      b.textContent = `Acendendo a caldeira, ${Math.round(k * 100)}%`;
      await new Promise(r => setTimeout(r));
    };
  try {
    await tick(0.05);
    await Promise.race([
      Promise.all(
        ['400 40px "League Gothic"', '600 20px "Libre Franklin"', '700 20px "Libre Franklin"'].map(f =>
          document.fonts.load(f),
        ),
      ),
      new Promise(r => setTimeout(r, 2500)),
    ]).catch(() => {});
    const sol = Promise.all([carregaSoldados(), carregaMaos(), carregaArmas3p()]);
    await buildWorld(tick);
    await sol;
    initFx();
    initView();
    montaReflexos();
    ligaClima(1);
    buildNav();
    buildMapImg();
    await tick(0.95);
    renderIcons(renderer);
    menuUI();
    qualidade();
    await tick(0.98);
    aquece();
    b.textContent = 'Iniciar partida';
    b.disabled = false;
    requestAnimationFrame(quadro);
  } catch (e) {
    console.error(e);
    b.textContent = 'Este navegador não conseguiu iniciar o WebGL';
  }
})();
