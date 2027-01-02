// A mesa de som: contexto, barramentos e gravações já carregadas.
export const BUF = {},
  somCarga = {total: 0, prontos: 0, falhas: [], eco: {}};

export const mesa = {
  AC: null,
  master: null,
  noiseB: null,
  voices: 0,
  mundo: null,
  ambB: null,
  ecoE: null,
  ecoS: {},
  lacos: [],
  giroL: null,
  lugarOk: false,
  zumbeL: null,
};
