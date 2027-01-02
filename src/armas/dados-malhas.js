// Índices das malhas das armas e das mãos, e a ordem das armas no atlas dos soldados. O .json é escrito por blender/empacota.py.
import dados from '../dados/armas.json' with {type: 'json'};

export const ARMA_H = dados.malhas,
  MAO_H = dados.maos,
  ATLAS = dados.atlas;
