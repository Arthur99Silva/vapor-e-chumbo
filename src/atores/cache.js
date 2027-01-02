// Geometrias montadas uma vez só.
import {AL_ROUPA, comAlias} from '../render/paleta.ts';

const mGeo = {};
export const cache = (k, f) => mGeo[k] || (mGeo[k] = comAlias(AL_ROUPA, false, f));
