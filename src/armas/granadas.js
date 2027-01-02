// Modelos das granadas e da chave inglesa.
import {Painter} from '../render/pintor.js';

export function wrench(p) {
  p.cyl(0.013, 0.013, 0.3, 'steel', 0, 0, -0.15, 'z', 10)
    .cyl(0.018, 0.018, 0.12, 'leather', 0, 0, -0.03, 'z', 12)
    .rb(0.026, 0.06, 0.07, 'steel', 0, 0.012, -0.33)
    .rb(0.024, 0.026, 0.06, 'steel', 0, 0.05, -0.39)
    .rb(0.024, 0.024, 0.055, 'brass', 0, -0.018, -0.39)
    .gear(0.02, 10, 0.032, 'brass', 0, 0.0, -0.35, 'x', 0.3);
}

export const gGeo = {};

export function grenadeGeo(k) {
  if (gGeo[k]) return gGeo[k];
  const p = new Painter();
  if (k === 'frag') {
    p.sph(0.048, 'brass', 0, 0, 0)
      .gear(0.056, 12, 0.016, 'gun', 0, 0, 0, 'y', 0.5)
      .gear(0.056, 12, 0.012, 'copper', 0, 0, 0, 'x', 0.5)
      .cyl(0.014, 0.018, 0.03, 'steel', 0, 0.055, 0)
      .tor(0.014, 0.003, 'steel', 0.02, 0.066, 0, 'z');
  } else if (k === 'vapor') {
    p.cyl(0.03, 0.034, 0.09, 'copper', 0, 0, 0)
      .dome(0.03, 'copper', 0, 0.045, 0, 0.8)
      .cyl(0.01, 0.01, 0.03, 'brass', 0, 0.075, 0)
      .cyl(0.0355, 0.0355, 0.012, 'brass', 0, -0.03, 0)
      .cyl(0.0345, 0.0345, 0.02, 'teal', 0, 0.01, 0)
      .gear(0.018, 8, 0.008, 'brass', 0, 0.092, 0, 'y');
  } else {
    p.cyl(0.13, 0.15, 0.05, 'gun', 0, 0.025, 0, 'y', 20)
      .cyl(0.1, 0.1, 0.03, 'brass', 0, 0.06, 0, 'y', 20)
      .gear(0.09, 14, 0.02, 'copper', 0, 0.08, 0, 'y', 0.3, 5)
      .sph(0.02, 'ember', 0, 0.1, 0);
  }
  return (gGeo[k] = p.build());
}
