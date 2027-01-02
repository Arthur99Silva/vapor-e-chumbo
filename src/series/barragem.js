// Barragem de morteiros.
import {clamp, rnd} from '../nucleo/util.js';
import {G, P} from '../nucleo/estado.js';
import {ray} from '../mundo/colisao.js';
import {snd} from '../audio/toca.js';
import {hud} from '../ui/hud.js';

export function barragem(dono, pts) {
  // cada ponto recebe cinco granadas de morteiro
  snd('alerta', null, 0.6);
  hud.avisa(
    dono.team === P.team ? 'Barrage inbound' : 'Enemy mortars',
    dono.team === P.team ? `Called in by ${dono.nome}` : 'Find a roof',
  );
  pts.forEach((p, k) => {
    G.sinais.push({x: p.x, y: 46 - ray(p.x, 46, p.z, 0, -1, 0, 46), z: p.z, t: 2.4 + k * 1.1});
    for (let i = 0; i < 5; i++) {
      const x = clamp(p.x + rnd(-3.6, 3.6), -39, 39),
        z = clamp(p.z + rnd(-3.6, 3.6), -25, 25),
        y = 46 - ray(x, 46, z, 0, -1, 0, 46);
      G.shells.push({x, y, z, t: 1.7 + k * 1.1 + i * 0.32, dono, w: 0});
    }
  });
}

hud.aoMarcar = barragem;
