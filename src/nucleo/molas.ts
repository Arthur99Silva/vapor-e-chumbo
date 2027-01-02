// Molas: o que volta ao repouso com peso.
import {damp} from './util.ts';

/** Mola amortecida, base de quase todo movimento secundário. */
export class Mola {
  x = 0;
  v = 0;
  k: number;
  c: number;
  constructor(k: number, c: number) {
    this.k = k;
    this.c = c;
  }
  vai(t: number, dt: number) {
    this.v += ((t - this.x) * this.k - this.v * this.c) * dt;
    return (this.x += this.v * dt);
  }
  zera() {
    this.x = this.v = 0;
  }
}

/** Coice com peso: bate() joga a massa de uma vez para longe; ela volta devagar, na cadência w, e passa um pouco do repouso antes de assentar. x segue a massa em um ou dois quadros. */
export class Tranco {
  x = 0;
  a = 0;
  v = 0;
  w: number;
  constructor(w = 14.5) {
    this.w = w;
  }
  bate(q: number) {
    this.a += q;
  }
  vai(dt: number) {
    const w = this.w;
    this.v += (-this.a * w * w - this.v * 1.24 * w) * dt;
    this.a += this.v * dt;
    return (this.x = damp(this.x, this.a, 70, dt));
  }
  zera() {
    this.x = this.a = this.v = 0;
  }
}
