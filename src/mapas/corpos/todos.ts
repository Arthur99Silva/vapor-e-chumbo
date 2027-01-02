import type {Corpos} from './corpo.ts';
import {CIDADE} from './cidade.ts';
import {FERROVIA} from './ferrovia.ts';
import {PRACA} from './praca.ts';
import {QUINTAL} from './quintal.ts';
import {TIRO} from './tiro.ts';

/** O corpo de cada peça que tem um. Quem falta aqui é só enfeite. */
export const CORPOS: Corpos = {...PRACA, ...FERROVIA, ...CIDADE, ...QUINTAL, ...TIRO};
