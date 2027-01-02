import {campoDeTiro} from './campo-de-tiro.ts';
import type {Mapa} from './formato.ts';
import {patio} from './patio.ts';

/** Os mapas do jogo, pelo id. Mapa novo entra aqui. */
export const MAPAS: Record<string, Mapa> = Object.fromEntries([patio, campoDeTiro].map(m => [m.id, m]));
/** O mapa da partida comum. Os outros só se abrem pelo menu dev. */
export const MAPA_PADRAO = patio;
