// Toca um som: gravação, distância, eco e posição 3D.
import {clamp, suave} from '../nucleo/util.ts';
import {rnd} from '../nucleo/acaso.ts';
import {P} from '../regras/estado.ts';
import {camera} from '../render/cena.js';
import {ARSENAL} from '../armas/ficha.ts';
import {BUF, mesa} from './mesa.js';
import {SFX} from './sintese.js';
import {SONS} from './sons.js';
import {DEV} from '../dev/estado.js';

export const poe = (o, x, y, z) => {
  if (o.positionX) {
    o.positionX.value = x;
    o.positionY.value = y;
    o.positionZ.value = z;
  } else o.setPosition(x, y, z);
};

/* Variação e camadas */
const FIXO = new Set(
  'hit head kill medalha serie bip alerta apito sino vitoria derrota carga helice assobio inspira ao-longe-trem ao-longe-martelo ao-longe-trovao'.split(
    ' ',
  ),
); // afinação e volume exatos

const SECO = new Set('hit head kill medalha serie bip alerta vitoria derrota inspira sino apito'.split(' ')); // interface e música: sem eco do lugar
const MECA = new Set('puxa empurra encaixe trava solta cartucho ferro clic dente'.split(' ')); // peça pesada soa mais grave

const AO_LONGE = {
  rifle: 'longe-fuzil',
  alav: 'longe-precisao',
  sniper: 'longe-precisao',
  magneto: 'longe-precisao',
  gat: 'longe-pesado',
  lewis: 'longe-pesado',
  shot: 'longe-espingarda',
  bombeio: 'longe-espingarda',
  revolver: 'longe-fuzil',
  smg: 'longe-leve',
  vespa: 'longe-leve',
  prego: 'longe-leve',
  pistol: 'longe-leve',
  boom: 'longe-boom',
};

export const passo = m => (m === 'metal' ? 'stepM' : m === 'wood' ? 'stepW' : 'step');

// Bala no cenário: o material decide o som; às vezes ela ricocheteia. No máximo um a cada 22 ms, para a chumbada não virar chiado.
let balaT = 0,
  capT = 0;

export function somBala(p, mat) {
  if (!mesa.AC) return;
  const t = mesa.AC.currentTime;
  if (t - balaT < 0.022) return;
  balaT = t;
  snd(mat === 'metal' ? 'bateM' : mat === 'wood' ? 'bateW' : 'bateP', p);
  if (Math.random() < (mat === 'metal' ? 0.2 : mat === 'wood' ? 0 : 0.08)) snd('ricochete', p, 0.9, 0.012);
}

export function somCapsula(d, v) {
  if (!mesa.AC || d.c || v < 1.1) return;
  d.c = 1;
  const t = mesa.AC.currentTime;
  if (t - capT < 0.05) return;
  capT = t;
  snd('capsula', d.p, clamp(v / 4, 0.35, 1));
}

const FAR = new Set(['boom', 'sniper', 'magneto', 'sino', 'apito', 'helice', 'assobio']),
  ultimo = {};

/* Uma voz: gravação → ganho → ar (o agudo some com a distância) → posição 3D → mundo, com uma parte para o eco do lugar. */
function voz(k, p, v, d, dl, rt) {
  const L = BUF[k],
    n = L.length;
  L.u = n > 1 ? ((L.u ?? 0) + 1 + ((Math.random() * (n - 1)) | 0)) % n : 0;
  const t = mesa.AC.currentTime + dl,
    s = mesa.AC.createBufferSource(),
    g = mesa.AC.createGain();
  s.buffer = L[L.u];
  s.playbackRate.value = rt;
  g.gain.value = v * SONS[k][1];
  s.connect(g);
  let o = g;
  if (d > 7) {
    const lp = mesa.AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = clamp(17000 * Math.exp(-d / 30), 900, 17000);
    o.connect(lp);
    o = lp;
  }
  if (!SECO.has(k)) {
    const e = mesa.AC.createGain();
    e.gain.value = k.startsWith('longe-') || k.startsWith('ao-') ? 0.06 : 0.17 + Math.min(0.25, d / 60);
    o.connect(e).connect(mesa.ecoE);
    s.fx = e;
  }
  if (p && d > 0.35) {
    const pn = mesa.AC.createPanner();
    pn.panningModel = mesa.voices < 20 ? 'HRTF' : 'equalpower';
    pn.distanceModel = 'linear';
    pn.rolloffFactor = 0;
    poe(pn, p.x, p.y, p.z);
    o.connect(pn);
    o = pn;
  } // a queda com a distância já está no ganho: aqui só a direção
  o.connect(mesa.mundo);
  mesa.voices++;
  s.onended = () => {
    mesa.voices--;
    o.disconnect();
    if (s.fx) s.fx.disconnect();
  };
  s.start(t);
  return g;
}

export function snd(k, p, vol = 1, dl = 0) {
  if (!mesa.AC || mesa.AC.state !== 'running') return;
  if (DEV.som === 'sintese' || !BUF[k]) {
    if (SFX[k]) sintetiza(k, p, vol, dl);
    return;
  }
  let v = vol,
    d = 0,
    lg = 0;
  if (p) {
    d = Math.hypot(p.x - camera.position.x, p.y - camera.position.y, p.z - camera.position.z);
    const L = AO_LONGE[k],
      r = FAR.has(k) ? 24 : 9;
    lg = L && BUF[L] ? suave(clamp((d - 9) / 24, 0, 1)) : 0;
    if (d > r * 8 && !lg) return;
    v *= 1 / (1 + (d / r) ** 1.7);
  }
  if (mesa.voices > 52 || (mesa.voices > 30 && v < 0.07 && !lg)) return;
  const rt =
      (FIXO.has(k) ? 1 : rnd(0.93, 1.07)) * (!p && MECA.has(k) && P && ARSENAL[P.wid] ? ARSENAL[P.wid].timbre : 1),
    q = FIXO.has(k) ? 1 : rnd(0.86, 1);
  if (lg > 0.04)
    voz(AO_LONGE[k], p, (vol * q * lg) / (1 + (d / 30) ** 1.7), d * 0.35, dl + Math.min(0.16, d / 343), rt); // de longe chega a outra gravação, atrasada pela velocidade do som
  if (v * (1 - lg) < 0.012) return;
  const g = voz(k, p, v * q * (1 - lg * 0.85), d, dl, rt);
  if (!p && AO_LONGE[k]) {
    const u = ultimo[k],
      t = mesa.AC.currentTime;
    if (u && t - u[1] < 0.4) u[0].gain.setTargetAtTime(0, t + 0.03, 0.045);
    ultimo[k] = [g, t];
  } // rajada própria: o tiro novo encurta a cauda do anterior
}

function sintetiza(k, p, vol, dl) {
  if (mesa.voices > 26) return;
  const g = mesa.AC.createGain();
  let v = vol;
  if (p) {
    const dx = p.x - camera.position.x,
      dy = p.y - camera.position.y,
      dz = p.z - camera.position.z,
      d = Math.hypot(dx, dy, dz),
      rng = FAR.has(k) ? 24 : 9;
    if (d > rng * 8) return;
    v *= 1 / (1 + (d / rng) ** 1.7);
    if (v < 0.012) return;
    const r = (dx * Math.cos(camera.rotation.y) - dz * Math.sin(camera.rotation.y)) / (d || 1),
      pn = mesa.AC.createStereoPanner();
    pn.pan.value = clamp(r * 0.8, -1, 1) * Math.min(1, d / 3);
    const lp = mesa.AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = clamp(17000 * Math.exp(-d / 26), 700, 17000);
    g.connect(lp).connect(pn).connect(mesa.master);
  } else g.connect(mesa.master);
  g.gain.value = v;
  mesa.voices++;
  setTimeout(() => mesa.voices--, 320);
  SFX[k](mesa.AC.currentTime + dl, g);
}
