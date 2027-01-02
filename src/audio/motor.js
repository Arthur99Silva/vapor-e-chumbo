// Carga das gravações e início do áudio.
import {opt} from '../regras/escolhas.ts';
import {BUF, mesa, somCarga} from './mesa.js';
import {nz} from './sintese.js';
import {climaSom, montaLugar} from './lugar.js';
import {SONS} from './sons.js';

let somP = null;

// Busca em segundo plano, oito por vez, sem segurar a tela de início. Os ecos esperam o AudioContext: o convolver exige a taxa dele.
export function carregaSons() {
  if (somP) return somP;
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    fila = [];
  for (const k in SONS) for (let i = 1; i <= SONS[k][0]; i++) fila.push([k, i]);
  somCarga.total = fila.length;
  if (!OC) return (somP = Promise.resolve());
  const oc = new OC(1, 1, 44100),
    um = async () => {
      while (fila.length) {
        const [k, i] = fila.shift(),
          f = `sons/${k}-${i}.ogg`;
        try {
          const r = await fetch(f);
          if (!r.ok) throw new Error(r.status);
          const a = await r.arrayBuffer();
          if (k.startsWith('eco-')) somCarga.eco[k] = a;
          else {
            const b = await oc.decodeAudioData(a);
            (BUF[k] || (BUF[k] = [])).push(b);
          }
          somCarga.prontos++;
        } catch (e) {
          somCarga.falhas.push(f);
        }
      }
    };
  return (somP = Promise.all(Array.from({length: 8}, um)).then(() => {
    if (somCarga.falhas.length)
      console.info(`Sons: ${somCarga.falhas.length} de ${somCarga.total} não carregaram; esses usam a síntese`);
    montaLugar();
  }));
}

export function initAudio() {
  if (mesa.AC) {
    mesa.AC.resume();
    return;
  }
  try {
    mesa.AC = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'});
  } catch {
    return;
  }
  // mundo e interface entram no mesmo compressor; um limitador no fim segura a soma de tiros e explosões
  const comp = (lim, r, a, s, k) => {
      const c = mesa.AC.createDynamicsCompressor();
      c.threshold.value = lim;
      c.ratio.value = r;
      c.attack.value = a;
      c.release.value = s;
      c.knee.value = k;
      return c;
    },
    no = (v, d) => {
      const g = mesa.AC.createGain();
      g.gain.value = v;
      g.connect(d);
      return g;
    };
  const cp = comp(-15, 3.2, 0.004, 0.16, 14),
    li = comp(-2.5, 20, 0.001, 0.08, 0);
  cp.connect(li).connect(mesa.AC.destination);
  mesa.master = no(opt.vol, cp);
  mesa.mundo = no(1, mesa.master);
  mesa.ambB = no(0, mesa.mundo);
  mesa.ecoE = mesa.AC.createGain();
  mesa.ecoE.channelCount = 1;
  mesa.ecoE.channelCountMode = 'explicit';
  mesa.noiseB = mesa.AC.createBuffer(1, mesa.AC.sampleRate * 2, mesa.AC.sampleRate);
  const d = mesa.noiseB.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = mesa.AC.createBufferSource(),
    f = mesa.AC.createBiquadFilter();
  n.buffer = mesa.noiseB;
  n.loop = true;
  f.type = 'lowpass';
  f.frequency.value = 150;
  mesa.zumbeL = no(0, mesa.master);
  n.connect(f).connect(mesa.zumbeL);
  n.start(); // ronco da reserva, mudo quando há gravação
  const h = mesa.AC.createPanner();
  h.panningModel = 'HRTF';
  h.connect(no(0, mesa.master));
  nz(mesa.AC.currentTime, 0.05, 400, 1, 0.001, 'bandpass', h); // acorda a tabela de áudio 3D antes do primeiro tiro
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) mesa.AC.suspend();
    else mesa.AC.resume();
  });
  setInterval(climaSom, 200);
  montaLugar();
}
