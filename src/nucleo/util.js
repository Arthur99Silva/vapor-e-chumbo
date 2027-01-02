// Utilidades de número, sorteio comum, vetor e DOM.
import * as THREE from 'three';

export const TAU = Math.PI * 2,
  PI = Math.PI;

export const $ = id => document.getElementById(id);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = a => a[(Math.random() * a.length) | 0];

export const wrapA = a => {
  a = (a + PI) % TAU;
  return a < 0 ? a + PI : a - PI;
};

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const suave = t => t * t * (3 - 2 * t);
