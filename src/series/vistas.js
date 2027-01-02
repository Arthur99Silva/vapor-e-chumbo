// O desenho de cada série em campo: aparece quando as regras põem uma e sai quando elas a tiram.
import {G} from '../regras/estado.ts';
import {quando} from '../regras/eventos.ts';
import {scene} from '../render/cena.js';
import {VistaCoruja} from './coruja.js';
import {VistaSentinela} from './sentinela.js';
import {VistaZepelim} from './zepelim.js';

const VISTAS = {coruja: VistaCoruja, sentinela: VistaSentinela, zepelim: VistaZepelim},
  emCampo = new Map();

export const desenhos = () => emCampo.values();

quando('esvazia', () => stepSeries(0));

export function stepSeries(dt) {
  for (const e of G.ent)
    if (!emCampo.has(e)) {
      const v = new VISTAS[e.tipo](e);
      emCampo.set(e, v);
      scene.add(v.g);
    }
  for (const [e, v] of emCampo)
    if (G.ent.includes(e)) v.passo(dt);
    else {
      scene.remove(v.g);
      emCampo.delete(e);
    }
}
