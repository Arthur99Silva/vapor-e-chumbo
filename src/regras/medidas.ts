// Tamanho do mapa em uso e direção do sol.
import {V3} from '../nucleo/util.ts';

/** Metade do tamanho: x vai de −HX a HX, z de −HZ a HZ. Mudam com o mapa: quem guarda uma conta feita com eles precisa refazê-la. */
export let HX = 40,
  HZ = 26;

export const mede = (leste: number, sul: number) => {
  HX = leste;
  HZ = sul;
};

/** O mesmo em todo mapa: a luz calculada e os shaders contam com ele. */
export const SUN = V3(-0.56, 0.52, 0.64).normalize();
