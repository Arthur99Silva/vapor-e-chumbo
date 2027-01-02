// Os dois pincéis do cenário. Tudo o que é desenhado com eles vira poucas malhas em blocos.js.
import {Painter} from '../render/pintor.ts';

/** prop: o que tem volume e faz sombra. det: miudezas que não projetam sombra e somem de longe. */
export const prop = new Painter(),
  det = new Painter();
