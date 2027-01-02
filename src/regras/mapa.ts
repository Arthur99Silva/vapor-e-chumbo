// O mapa em uso: da planta saem as colisões, os barris, as válvulas, os lugares de nascer e as rotas.
import {degraus, planta, type NaPlanta} from '../mapas/planta.ts';
import {NORMAL, type Mapa, type Textura} from '../mapas/formato.ts';
import {barrel, barrels} from './barris.ts';
import {addBox, addCyl, COL, type Material} from './colisao.ts';
import {mede} from './medidas.ts';
import {buildNav} from './navegacao.ts';
import {novaValvula, VALV} from './valvulas.ts';

export let MAPA: Mapa;
/** As partes do mapa em uso, já no lugar. O desenho e o som saem da mesma lista. */
export let PLANTA: NaPlanta[] = [];

const MATERIAL: Record<Textura, Material> = {
  iron: 'metal',
  roof: 'metal',
  wood: 'wood',
  brick: 'stone',
  stone: 'stone',
  fac1: 'stone',
  fac2: 'stone',
};

function solido(p: NaPlanta) {
  switch (p.tipo) {
    case 'bloco':
      if (!p.oco) addBox(p.x0, p.y0, p.z0, p.x1, p.y1, p.z1, MATERIAL[p.mat]);
      break;
    case 'barreira':
      addBox(p.x0, p.y0, p.z0, p.x1, p.y1, p.z1, p.mat);
      break;
    case 'poste':
      addCyl(p.x, p.z, p.r, p.y0, p.y1);
      break;
    case 'escada':
      for (const d of degraus(p)) addBox(...d, MATERIAL[p.mat]);
      break;
    case 'corrimao':
      if (p.y === p.y2)
        addBox(
          Math.min(p.x0, p.x1) - 0.04,
          p.y,
          Math.min(p.z0, p.z1) - 0.04,
          Math.max(p.x0, p.x1) + 0.04,
          p.y + 1.02,
          Math.max(p.z0, p.z1) + 0.04,
          'metal',
          {ns: 1},
        );
      break;
    case 'caixote': {
      const h = p.tam / 2;
      addBox(p.x - h, p.y, p.z - h, p.x + h, p.y + p.tam, p.z + h, MATERIAL[p.mat]);
      break;
    }
    case 'lampiao':
      addCyl(p.x, p.z, 0.1, p.y, p.y + 3.6 + 0.5);
      break;
    case 'tanque':
      addCyl(p.x, p.z, p.r, p.y, p.y + p.h + p.r * 0.4);
      break;
    case 'barril':
      barrel(p.x, p.z, p.y);
      break;
    case 'valvula':
      novaValvula(p.x, p.y, p.z, ...NORMAL[p.face]);
      break;
  }
}

/** Troca o mapa das regras. A partida em andamento deixa de valer: comece outra depois. */
export function usaMapa(m: Mapa) {
  const {leste: X, sul: Z} = m.tamanho;
  MAPA = m;
  mede(X, Z);
  COL.length = barrels.length = VALV.length = 0;
  PLANTA = planta(m);
  PLANTA.forEach(solido);
  // a volta do mapa
  addBox(-X - 3, 0, -Z - 3, X + 3, 30, -Z);
  addBox(-X - 3, 0, Z, X + 3, 30, Z + 3);
  addBox(-X - 3, 0, -Z, -X, 30, Z);
  addBox(X, 0, -Z, X + 3, 30, Z);
  buildNav(m.nascimentos[0]);
}
