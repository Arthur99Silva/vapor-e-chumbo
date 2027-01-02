// Contas de número, ângulo e vetor. Nada daqui toca a página nem sorteia.
import {Vector3} from 'three';

export const TAU = Math.PI * 2,
  PI = Math.PI;

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const damp = (a: number, b: number, k: number, dt: number) => lerp(a, b, 1 - Math.exp(-k * dt));
export const suave = (t: number) => t * t * (3 - 2 * t);

/** Ângulo entre −π e π. */
export const wrapA = (a: number) => {
  a = (a + PI) % TAU;
  return a < 0 ? a + PI : a - PI;
};

export const V3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

/** Um ponto sem os métodos do vetor. */
export type Ponto = {x: number; y: number; z: number};
