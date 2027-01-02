// Índices das malhas e dos clipes assados. O .json é escrito por blender/empacota.py.
import dados from '../dados/soldados.json' with {type: 'json'};

/* Modelados no Blender (corpo humano de base CC0 do MakeHuman) e guardados em arquivos ao lado da página:
   soldados.png (malhas, em bytes) e soldado-cor/rel/orm/masc.webp (texturas assadas). Cada classe combina peças humanas e mecânicas. */
export const SOLD_H = dados.malhas,
  JUN = dados.juntas,
  ANIMA_H = dados.clipes;
