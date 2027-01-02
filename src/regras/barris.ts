// Barris de vapor: onde estão, quanto aguentam e se ainda estão de pé. O desenho fica em mundo/barris.js; quem os acerta, em combate.ts.
import {addCyl, type Colisor} from './colisao.ts';
import {emite} from './eventos.ts';

const VIDA = 45;
interface Barril {
  x: number;
  y: number;
  z: number;
  c: Colisor;
  hp: number;
  alive: boolean;
}

export const barrels: Barril[] = [];

export function barrel(x: number, z: number, y = 0) {
  const c = addCyl(x, z, 0.34, y, y + 1.02);
  c.barrel = barrels.length;
  c.off = false;
  barrels.push({x, y, z, c, hp: VIDA, alive: true});
}

export function resetBarrels() {
  for (const b of barrels) {
    b.hp = VIDA;
    b.alive = true;
    b.c.off = false;
  }
  emite('barris', {});
}

export function killBarrel(i: number) {
  barrels[i].alive = false;
  barrels[i].c.off = true;
  emite('barril', {i});
}
