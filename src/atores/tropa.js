// O boneco de cada autômato: nasce com ele, reage ao que as regras contam e anda a cada passo.
import {V3} from '../nucleo/util.ts';
import {A, P} from '../regras/estado.ts';
import {ajustes} from '../regras/ajustes.ts';
import {quando} from '../regras/eventos.ts';
import {camera, scene} from '../render/cena.js';
import {passo, snd} from '../audio/toca.js';
import {Man} from './man.js';

const bonecos = [];

/** De onde sai o tiro: a boca da arma na mão do boneco. */
export const bocaDe = a => a.man.muzzle(V3());

quando('esvazia', () => {
  for (const m of bonecos) {
    m.reset();
    scene.remove(m.root);
    if (m.tag) scene.remove(m.tag);
  }
  bonecos.length = 0;
});

quando('entra', ({a}) => {
  a.man = new Man(a);
  bonecos.push(a.man);
});

quando('nasce', ({a}) => {
  if (a.man) a.man.dress();
});

quando('dano', ({v, dano, dir}) => {
  if (v.man && dano > 4) v.man.flinch(dir || V3(), Math.min(1.4, dano / 40));
});

quando('abate', ({v, dir, big}) => {
  if (v.man) v.man.die(dir || V3(), big);
});

quando('disparo', ({a}) => {
  if (a.man) a.man.rec = 1;
});

quando('lanca', ({a}) => {
  if (a.man) a.man.arr = 0.0001;
});

export function stepTropa(dt) {
  if (ajustes.fora) return;
  for (const a of A) {
    const m = a.man;
    if (!m) continue;
    m.step(dt);
    if (!m.som || !a.alive) continue;
    const f = m.som;
    m.som = 0;
    // o som sai quando o pé toca o chão, e só os inimigos se ouvem
    if (a.ground && a.team !== P.team && a.pos.distanceTo(camera.position) < 22)
      snd(passo(a.on.mat), a.pos, (a.sprint ? 0.75 : a.cr ? 0.2 : 0.36) * f);
  }
}
