// Som do lugar: máquinas em loop, eco e a posição de quem ouve.
import {pick, rnd} from '../nucleo/acaso.ts';
import {TAU, V3} from '../nucleo/util.ts';
import {G, P} from '../regras/estado.ts';
import {W} from '../regras/armas.ts';
import {arteU} from '../render/arte.js';
import {camera} from '../render/cena.js';
import {grelhas} from '../mundo/pontos.js';
import {BUF, mesa, somCarga} from './mesa.js';
import {nz, osc} from './sintese.js';
import {poe, snd} from './toca.js';
import {SONS} from './sons.js';
import {DEV} from '../dev/estado.js';

/* Cenário: fundo do pátio e máquinas em loop, cada uma no seu lugar do mapa. [som, x, y, z, alcance, volume] */
const LACOS = [
  ['lp-caldeira', 0, 2.2, 0, 3.4, 1],
  ['lp-fornalha', 0, 1.7, -18, 3, 1],
  ['lp-fornalha', 8.4, 1.3, -18.1, 1.5, 0.5],
  ['lp-fornalha', -8.4, 1.3, -18.1, 1.5, 0.5],
  ['lp-engrenagens', -13.1, 3.5, -11.7, 2.2, 1],
  ['lp-engrenagens', 19.7, 2.7, -3.7, 1.8, 0.8],
  ['lp-engrenagens', 28, 11.6, -25.4, 5, 1],
  ['lp-engrenagens', 11, 5.8, 1.4, 1.8, 0.55],
  ['lp-engrenagens', -11, 5.8, 1.4, 1.8, 0.55],
  ['lp-bomba', 24, 1, 0, 2.6, 1],
  ['lp-bomba', -24, 1, 0, 2.6, 1],
  ['lp-relogio', 0, 15, -36, 15, 1],
];

export function montaLugar() {
  if (!mesa.AC || mesa.lugarOk || !BUF['lp-patio']) return;
  mesa.lugarOk = true;
  const laco = (k, d, v) => {
    const s = mesa.AC.createBufferSource(),
      g = mesa.AC.createGain(),
      b = BUF[k][0];
    s.buffer = b;
    s.loop = true;
    g.gain.value = v * SONS[k][1];
    s.connect(g).connect(d);
    s.start(0, rnd(b.duration));
    return [s, g];
  };
  for (const l of [-0.85, 0.85]) {
    const p = mesa.AC.createStereoPanner();
    p.pan.value = l;
    p.connect(mesa.ambB);
    laco('lp-patio', p, 0.8);
  } // o mesmo fundo em dois pontos diferentes: abre o estéreo
  for (const [k, x, y, z, r, v] of [...LACOS, ...grelhas.map(([x, z]) => ['lp-grelha', x, 0.1, z, 1.1, 1])]) {
    if (!BUF[k]) continue;
    const p = mesa.AC.createPanner();
    p.panningModel = 'equalpower';
    p.distanceModel = 'inverse';
    p.refDistance = r;
    p.rolloffFactor = 1.7;
    poe(p, x, y, z);
    p.connect(mesa.ambB);
    mesa.lacos.push(laco(k, p, v));
  }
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
    den = Math.abs(c.x) < 16 && c.z < -12 && c.z > -26;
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
