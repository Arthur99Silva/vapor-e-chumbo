// O corpo de uma peça: os blocos dela e onde se bate. O enfeite fica em mundo/pecas/, desenhado em código.
import type {NomePeca, P3, Partes, PecaDe} from '../formato.ts';

export interface Corpo<N extends NomePeca> {
  /** O ponto da peça que o mapa posiciona, nas medidas em que ela foi desenhada. Sem ele, é a origem. */
  pivo?: (p: PecaDe<N>) => P3;
  /** Blocos, colisões, luzes e sons, nas mesmas medidas do desenho. */
  corpo?: (p: PecaDe<N>) => Partes;
  /** Não há versão espelhada dela: dentro de espelho(), dá meia-volta. As outras desenham o lado −1, ou são iguais dos dois lados. */
  meiaVolta?: true;
}
export type Corpos = {[N in NomePeca]?: Corpo<N>};
