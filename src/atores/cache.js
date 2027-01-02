// Geometrias montadas uma vez só.
import {AL_ROUPA, comAlias} from '../render/paleta.js';

const mGeo = {};
export const cache = (k, f) => mGeo[k] || (mGeo[k] = comAlias(AL_ROUPA, false, f));
