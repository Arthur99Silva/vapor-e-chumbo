// Som do lugar: máquinas em loop, eco e a posição de quem ouve.
import {pick, rnd} from '../nucleo/acaso.ts';
import {TAU, V3} from '../nucleo/util.ts';
import {G, P} from '../regras/estado.ts';
import {W} from '../regras/armas.ts';
import {PLANTA} from '../regras/mapa.ts';
import {arteU} from '../render/arte.js';
import {camera} from '../render/cena.js';
import {grelhas} from '../mundo/pontos.js';
import {BUF, mesa, somCarga} from './mesa.js';
import {nz, osc} from './sintese.js';
import {poe, snd} from './toca.js';
import {SONS} from './sons.js';
import {DEV} from '../dev/estado.js';

// Um som em laço, a partir de um ponto qualquer dele, para dois iguais não baterem juntos.
function laco(k, d, v) {
  const s = mesa.AC.createBufferSource(),
    g = mesa.AC.createGain(),
    b = BUF[k][0];
  s.buffer = b;
  s.loop = true;
  g.gain.value = v * SONS[k][1];
  s.connect(g).connect(d);
  s.start(0, rnd(b.duration));
  return [s, g];
}

let galpoes = [];

/** As máquinas do mapa em uso, cada uma no seu lugar. Troca as do mapa anterior. */
export function montaMaquinas() {
  galpoes = PLANTA.filter(p => p.tipo === 'galpao');
  if (!mesa.lugarOk) return; // as gravações ainda não chegaram: montaLugar() chama de novo
  for (const [s] of mesa.lacos) s.stop();
  mesa.lacos = [];
  for (const {som: k, x, y, z, alcance, volume} of [
    ...PLANTA.filter(p => p.tipo === 'som'),
    ...grelhas.map(([x, z]) => ({som: 'lp-grelha', x, y: 0.1, z, alcance: 1.1, volume: 1})),
  ]) {
    if (!BUF[k]) continue;
    const p = mesa.AC.createPanner();
    p.panningModel = 'equalpower';
    p.distanceModel = 'inverse';
    p.refDistance = alcance;
    p.rolloffFactor = 1.7;
    poe(p, x, y, z);
    p.connect(mesa.ambB);
    mesa.lacos.push(laco(k, p, volume));
  }
}

/** O fundo, as máquinas e os ecos. Roda uma vez, quando as gravações chegam. */
export function montaLugar() {
  if (!mesa.AC || mesa.lugarOk || !BUF['lp-patio']) return;
  mesa.lugarOk = true;
  for (const l of [-0.85, 0.85]) {
    const p = mesa.AC.createStereoPanner();
    p.pan.value = l;
    p.connect(mesa.ambB);
    laco('lp-patio', p, 0.8);
  } // o mesmo fundo em dois pontos diferentes: abre o estéreo
  montaMaquinas();
  if (BUF['lp-giro']) {
    mesa.giroL = laco('lp-giro', mesa.mundo, 0);
  }
  for (const k in somCarga.eco)
    mesa.AC.decodeAudioData(somCarga.eco[k])
      .then(b => {
        const c = mesa.AC.createConvolver(),
          g = mesa.AC.createGain();
        c.buffer = b;
        g.gain.value = 0;
        mesa.ecoE.connect(c).connect(g).connect(mesa.mundo);
        mesa.ecoS[k] = g;
      })
      .catch(() => somCarga.falhas.push(k));
}

// Cinco vezes por segundo: volume do ambiente por tela, eco de dentro ou de fora e o que acontece além dos muros.
let longeT = 9;

export function climaSom() {
  if (!mesa.AC || mesa.AC.state !== 'running') return;
  const t = mesa.AC.currentTime,
    E = G.estado,
    v = (g, x, k = 0.25) => g.gain.setTargetAtTime(x, t, k),
    rec = DEV.som !== 'sintese';
  v(mesa.ambB, rec ? ({jogo: 0.68, acaba: 0.4, menu: 0.4, pausa: 0.12}[E] ?? 0.22) : 0);
  const c = camera.position,
    den = galpoes.some(g => c.x > g.x0 && c.x < g.x1 && c.z > g.z0 && c.z < g.z1);
  if (mesa.ecoS['eco-patio']) v(mesa.ecoS['eco-patio'], den ? 0.08 : 0.4);
  if (mesa.ecoS['eco-galpao']) v(mesa.ecoS['eco-galpao'], den ? 0.5 : 0);
  if (mesa.giroL && E !== 'jogo') v(mesa.giroL[1], 0, 0.05);
  if (rec && E !== 'pausa' && (longeT -= 0.2) <= 0) {
    longeT = rnd(11, 26);
    const a = rnd(TAU),
      k = pick(
        arteU.sOn.value
          ? ['ao-longe-trem', 'ao-longe-martelo', 'ao-longe-trovao', 'ao-longe-trovao']
          : ['ao-longe-trem', 'ao-longe-martelo', 'ao-longe-martelo'],
      );
    if (BUF[k]) snd(k, V3(c.x + Math.sin(a) * 6, c.y + 2, c.z + Math.cos(a) * 6), 1);
  }
  const res = !BUF['lp-patio'] || !rec;
  v(mesa.zumbeL, res ? 0.16 : 0);
  if (res) {
    if (E === 'pausa' || (climaSom.n = (climaSom.n || 0) + 1) % 8) return;
    for (const k of [0, 0.42]) {
      nz(t + k, 0.09, 420, 3, 0.035, 'bandpass', mesa.master);
      osc(t + k, 74, 52, 0.16, 0.05, 'sine', mesa.master);
    }
  } // sem as gravações, a batida sintetizada das máquinas
}

// A cada quadro: o ouvido acompanha a câmera; motor das armas de manivela e cano giratório sobe de tom com o giro.
const _ov = V3(),
  _oc = V3();

export function ouvido() {
  if (!mesa.AC || mesa.AC.state !== 'running') return;
  const L = mesa.AC.listener,
    p = camera.position;
  _ov.set(0, 0, -1).applyQuaternion(camera.quaternion);
  _oc.set(0, 1, 0).applyQuaternion(camera.quaternion);
  if (L.positionX) {
    L.positionX.value = p.x;
    L.positionY.value = p.y;
    L.positionZ.value = p.z;
    L.forwardX.value = _ov.x;
    L.forwardY.value = _ov.y;
    L.forwardZ.value = _ov.z;
    L.upX.value = _oc.x;
    L.upY.value = _oc.y;
    L.upZ.value = _oc.z;
  } else {
    L.setPosition(p.x, p.y, p.z);
    L.setOrientation(_ov.x, _ov.y, _ov.z, _oc.x, _oc.y, _oc.z);
  }
  if (mesa.giroL) {
    const g = G.estado === 'jogo' && P && P.alive && W[P.wid] && W[P.wid].giro && DEV.som !== 'sintese' ? P.giro : 0,
      t = mesa.AC.currentTime;
    mesa.giroL[1].gain.setTargetAtTime(g * 0.9 * SONS['lp-giro'][1], t, 0.03);
    mesa.giroL[0].playbackRate.setTargetAtTime(0.45 + g * 0.75, t, 0.04);
  }
}
