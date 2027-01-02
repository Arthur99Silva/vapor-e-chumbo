// Sons sintetizados, a reserva de quando falta gravação.
import {rnd} from '../nucleo/acaso.ts';
import {mesa} from './mesa.js';

export function nz(t, dur, fr0, q, g, type, out, fr1) {
  const s = mesa.AC.createBufferSource();
  s.buffer = mesa.noiseB;
  const f = mesa.AC.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(fr0, t);
  if (fr1) f.frequency.exponentialRampToValueAtTime(fr1, t + dur);
  f.Q.value = q;
  const a = mesa.AC.createGain();
  a.gain.setValueAtTime(g, t);
  a.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  s.connect(f).connect(a).connect(out);
  s.start(t, Math.random());
  s.stop(t + dur + 0.02);
}

export function osc(t, f0, f1, dur, g, type, out) {
  const o = mesa.AC.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  const a = mesa.AC.createGain();
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(g, t + 0.004);
  a.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  o.connect(a).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const SFX = {
  rifle(t, o) {
    nz(t, 0.13, 1500, 0.7, 0.75, 'bandpass', o, 380);
    osc(t, 170, 44, 0.13, 0.75, 'triangle', o);
    nz(t + 0.03, 0.24, 5200, 0.6, 0.1, 'highpass', o);
    osc(t + 0.02, 2300, 1900, 0.05, 0.05, 'square', o);
  },
  smg(t, o) {
    nz(t, 0.08, 2100, 0.8, 0.6, 'bandpass', o, 700);
    osc(t, 230, 70, 0.08, 0.5, 'triangle', o);
    osc(t + 0.015, 3100, 2700, 0.03, 0.04, 'square', o);
  },
  shot(t, o) {
    nz(t, 0.3, 900, 0.5, 1.1, 'lowpass', o, 160);
    osc(t, 130, 32, 0.28, 1.1, 'triangle', o);
    nz(t + 0.04, 0.5, 3600, 0.5, 0.14, 'highpass', o);
  },
  sniper(t, o) {
    nz(t, 0.42, 1300, 0.5, 1.1, 'lowpass', o, 130);
    osc(t, 240, 30, 0.34, 1, 'sawtooth', o);
    nz(t + 0.05, 0.8, 4200, 0.5, 0.13, 'highpass', o);
    osc(t, 1700, 900, 0.1, 0.1, 'square', o);
  },
  gat(t, o) {
    nz(t, 0.1, 1150, 0.8, 0.7, 'bandpass', o, 400);
    osc(t, 140, 46, 0.1, 0.75, 'triangle', o);
    osc(t, 900, 700, 0.03, 0.06, 'square', o);
  },
  arc(t, o) {
    for (let i = 0; i < 5; i++) nz(t + i * 0.032, 0.05, rnd(2600, 6000), 4, 0.5, 'bandpass', o);
    osc(t, 1500, 90, 0.24, 0.3, 'sawtooth', o);
    osc(t, 100, 100, 0.3, 0.24, 'square', o);
  },
  revolver(t, o) {
    nz(t, 0.2, 1150, 0.6, 0.95, 'lowpass', o, 220);
    osc(t, 210, 40, 0.18, 0.9, 'triangle', o);
    osc(t + 0.02, 1800, 1500, 0.08, 0.05, 'square', o);
  },
  pistol(t, o) {
    nz(t, 0.08, 2300, 1, 0.55, 'bandpass', o, 900);
    osc(t, 300, 80, 0.09, 0.5, 'triangle', o);
    osc(t, 1300, 2100, 0.06, 0.07, 'triangle', o);
  },
  magneto(t, o) {
    osc(t, 3400, 60, 0.17, 0.5, 'sawtooth', o);
    osc(t, 170, 28, 0.34, 1.1, 'triangle', o);
    nz(t, 0.06, 5200, 0.8, 0.8, 'highpass', o);
    nz(t + 0.015, 0.5, 2600, 0.7, 0.45, 'bandpass', o, 380);
    nz(t, 0.8, 520, 0.5, 0.6, 'lowpass', o, 70);
    osc(t, 1240, 1170, 0.6, 0.1, 'sine', o);
    osc(t, 1873, 1790, 0.42, 0.06, 'sine', o);
  },
  dente(t, o) {
    nz(t, 0.022, 2700, 5, 0.34, 'bandpass', o);
    osc(t, rnd(820, 960), 600, 0.02, 0.08, 'square', o);
  },
  carga(t, o) {
    osc(t, 294, 587, 0.22, 0.22, 'triangle', o);
    osc(t + 0.06, 1174, 1174, 0.26, 0.08, 'sine', o);
    nz(t, 0.06, 4800, 4, 0.36, 'bandpass', o);
    osc(t + 0.02, 520, 360, 0.05, 0.18, 'square', o);
  },
  boom(t, o) {
    nz(t, 1.3, 700, 0.4, 1.6, 'lowpass', o, 50);
    osc(t, 95, 22, 0.9, 1.5, 'sine', o);
    nz(t, 0.1, 3000, 0.5, 0.7, 'highpass', o);
    for (let i = 0; i < 6; i++) osc(t + 0.2 + rnd(0.8), rnd(900, 3400), rnd(700, 2600), 0.1, 0.035, 'triangle', o);
  },
  hit(t, o) {
    osc(t, 1900, 1500, 0.04, 0.22, 'square', o);
  },
  head(t, o) {
    osc(t, 2900, 2600, 0.1, 0.26, 'triangle', o);
    osc(t, 1450, 1300, 0.06, 0.16, 'square', o);
  },
  kill(t, o) {
    osc(t, 1050, 1050, 0.07, 0.2, 'triangle', o);
    osc(t + 0.07, 1570, 1570, 0.2, 0.24, 'triangle', o);
    osc(t + 0.07, 3140, 3140, 0.12, 0.07, 'sine', o);
  },
  hurt(t, o) {
    nz(t, 0.12, 500, 1, 0.6, 'bandpass', o);
    osc(t, 330, 160, 0.1, 0.25, 'square', o);
  },
  step(t, o) {
    nz(t, 0.06, rnd(260, 420), 1.4, 0.32, 'bandpass', o);
    osc(t, 1700, 1500, 0.015, 0.012, 'square', o);
  },
  stepM(t, o) {
    nz(t, 0.07, 900, 5, 0.3, 'bandpass', o);
    osc(t, 520, 480, 0.06, 0.04, 'triangle', o);
  },
  land(t, o) {
    nz(t, 0.14, 240, 1, 0.7, 'lowpass', o);
  },
  clic(t, o) {
    osc(t, 1300, 700, 0.03, 0.14, 'square', o);
  },
  trava(t, o) {
    nz(t, 0.04, 2600, 3, 0.3, 'bandpass', o);
    osc(t, 760, 540, 0.05, 0.14, 'square', o);
  },
  encaixe(t, o) {
    nz(t, 0.05, 1500, 3, 0.45, 'bandpass', o);
    osc(t, 420, 270, 0.07, 0.22, 'square', o);
    nz(t + 0.06, 0.3, 6000, 0.6, 0.1, 'highpass', o);
  },
  chiado(t, o) {
    nz(t, 0.6, 5000, 0.6, 0.22, 'highpass', o);
  },
  prego(t, o) {
    nz(t, 0.05, 3400, 1.2, 0.6, 'bandpass', o, 900);
    osc(t, 190, 60, 0.07, 0.6, 'triangle', o);
    osc(t + 0.008, 2600, 2100, 0.05, 0.1, 'square', o);
    nz(t + 0.03, 0.16, 6500, 0.8, 0.2, 'highpass', o);
  },
  vespa(t, o) {
    nz(t, 0.1, 1500, 0.8, 0.65, 'bandpass', o, 420);
    osc(t, 185, 55, 0.1, 0.62, 'triangle', o);
    osc(t + 0.02, 1500, 1200, 0.03, 0.06, 'square', o);
  },
  bombeio(t, o) {
    nz(t, 0.26, 1200, 0.5, 1.1, 'lowpass', o, 170);
    osc(t, 150, 34, 0.24, 1.05, 'triangle', o);
    nz(t + 0.03, 0.4, 3900, 0.5, 0.12, 'highpass', o);
  },
  alav(t, o) {
    nz(t, 0.24, 1700, 0.5, 1, 'lowpass', o, 200);
    osc(t, 260, 38, 0.22, 0.85, 'sawtooth', o);
    nz(t + 0.04, 0.5, 4600, 0.5, 0.1, 'highpass', o);
    osc(t, 2100, 1300, 0.06, 0.07, 'square', o);
  },
  lewis(t, o) {
    nz(t, 0.13, 1050, 0.8, 0.8, 'bandpass', o, 320);
    osc(t, 150, 42, 0.13, 0.8, 'triangle', o);
    osc(t + 0.01, 1100, 900, 0.04, 0.06, 'square', o);
  },
  sinal(t, o) {
    nz(t, 0.5, 1400, 0.7, 0.7, 'bandpass', o, 5200);
    osc(t, 120, 40, 0.2, 0.8, 'triangle', o);
  },
  chama(t, o) {
    nz(t, 0.9, 700, 0.8, 0.5, 'bandpass', o, 1500);
    nz(t, 0.3, 2800, 0.6, 0.25, 'highpass', o);
  },
  puxa(t, o) {
    nz(t, 0.09, 1300, 2.5, 0.5, 'bandpass', o, 700);
    osc(t + 0.05, 520, 360, 0.05, 0.2, 'square', o);
  },
  empurra(t, o) {
    nz(t, 0.08, 900, 2.5, 0.5, 'bandpass', o, 1900);
    osc(t + 0.05, 380, 260, 0.07, 0.28, 'square', o);
    osc(t + 0.055, 1500, 1100, 0.03, 0.08, 'square', o);
  },
  cartucho(t, o) {
    nz(t, 0.04, 2200, 3, 0.4, 'bandpass', o);
    osc(t, 620, 430, 0.05, 0.18, 'square', o);
  },
  valvula(t, o) {
    nz(t, 2.2, 4200, 0.5, 0.7, 'highpass', o);
    nz(t, 0.6, 900, 1, 0.6, 'bandpass', o, 2600);
    osc(t, 1350, 1700, 0.5, 0.07, 'triangle', o);
  },
  solta(t, o) {
    nz(t, 0.07, 900, 2, 0.35, 'bandpass', o);
    osc(t, 340, 220, 0.06, 0.14, 'square', o);
  },
  ferro(t, o) {
    nz(t, 0.06, 3200, 4, 0.4, 'bandpass', o);
    osc(t, 980, 620, 0.07, 0.16, 'square', o);
    nz(t + 0.05, 0.05, 1800, 3, 0.25, 'bandpass', o);
  },
  inspira(t, o) {
    nz(t, 0.5, 900, 1.2, 0.12, 'bandpass', o, 1900);
  },
  golpe(t, o) {
    nz(t, 0.18, 700, 1, 0.4, 'bandpass', o, 2200);
  },
  pancada(t, o) {
    osc(t, 600, 300, 0.18, 0.4, 'triangle', o);
    nz(t, 0.1, 1200, 1, 0.7, 'bandpass', o);
  },
  quica(t, o) {
    osc(t, 1900, 1600, 0.07, 0.16, 'triangle', o);
    nz(t, 0.03, 2000, 2, 0.2, 'bandpass', o);
  },
  bip(t, o) {
    osc(t, 1250, 1250, 0.06, 0.2, 'square', o);
  },
  morre(t, o) {
    nz(t, 0.5, 2600, 0.5, 0.4, 'highpass', o);
    for (let i = 0; i < 7; i++) osc(t + i * 0.045, rnd(600, 2600), rnd(400, 1800), 0.09, 0.09, 'triangle', o);
    osc(t, 200, 50, 0.3, 0.3, 'sawtooth', o);
  },
  assobio(t, o) {
    osc(t, 1700, 380, 1.1, 0.14, 'sine', o);
  },
  helice(t, o) {
    for (let i = 0; i < 5; i++) nz(t + i * 0.1, 0.09, 190, 2, 0.6, 'bandpass', o);
    osc(t, 52, 50, 0.5, 0.3, 'sawtooth', o);
  },
  sino(t, o) {
    for (const [f, g] of [
      [82, 0.9],
      [164, 0.5],
      [197, 0.45],
      [246, 0.35],
      [329, 0.3],
      [492, 0.2],
      [690, 0.1],
    ])
      osc(t, f, f * 0.996, 3.6, g * 0.5, 'sine', o);
    nz(t, 0.1, 900, 1, 0.4, 'bandpass', o);
  },
  serie(t, o) {
    [523, 659, 784, 1046].forEach((f, i) => {
      osc(t + i * 0.09, f, f, 0.3, 0.16, 'triangle', o);
      osc(t + i * 0.09, f * 2, f * 2, 0.16, 0.05, 'square', o);
    });
  },
  alerta(t, o) {
    for (const k of [0, 0.32, 0.64]) {
      osc(t + k, 460, 620, 0.26, 0.2, 'sawtooth', o);
    }
  },
  medalha(t, o) {
    osc(t, 880, 880, 0.12, 0.13, 'triangle', o);
    osc(t + 0.08, 1318, 1318, 0.25, 0.13, 'triangle', o);
  },
  vitoria(t, o) {
    [392, 523, 659, 784, 659, 784, 1046].forEach((f, i) => {
      for (const m of [1, 0.5, 1.5]) osc(t + i * 0.17, f * m, f * m, i > 5 ? 1.5 : 0.3, 0.1, 'sawtooth', o);
    });
  },
  derrota(t, o) {
    [392, 370, 311, 262].forEach((f, i) => {
      for (const m of [1, 0.5]) osc(t + i * 0.36, f * m, f * m * 0.98, i > 2 ? 1.6 : 0.5, 0.13, 'sawtooth', o);
    });
  },
  apito(t, o) {
    for (const f of [587, 740, 880]) osc(t, f, f * 1.01, 1, 0.09, 'triangle', o);
    nz(t, 1, 3000, 1, 0.12, 'bandpass', o);
  },
};
