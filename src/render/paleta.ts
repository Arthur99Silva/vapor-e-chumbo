// Paleta (STY) e troca de materiais por contexto.
/* Direção de arte: fim de tarde depois da chuva. Ferro e carvão por baixo; latão no que a mão toca, no que mede e nas máquinas principais; vermelho só no que abre, explode ou é inimigo. */
/** Nome de um material: latão, aço, madeira... */
export type NomeEstilo = keyof typeof STY;
/** Material da paleta, ou [cor, metal, rugosidade, brilho]. Brilho negativo escolhe a textura de madeira, tecido ou couro. */
export type Estilo = NomeEstilo | Tinta;
export type Tinta = [cor: number, metal: number, rugosidade: number, brilho?: number];
type Troca = Partial<Record<NomeEstilo, NomeEstilo>>;

export const STY = {
  brass: [0xb8893f, 1, 0.3],
  brassD: [0x7a5a2c, 1, 0.42],
  copper: [0x8f5438, 1, 0.38],
  iron: [0x3b4042, 0.85, 0.58],
  steel: [0x868d91, 1, 0.34],
  gun: [0x2f3335, 0.9, 0.44],
  black: [0x141516, 0.5, 0.5],
  ouro: [0xd0a24e, 1, 0.26],
  latao: [0xb8893f, 1, 0.3],
  cobre: [0x8f5438, 1, 0.38],
  azul: [0x4d5153, 0.95, 0.38],
  velho: [0x55595a, 0.9, 0.52],
  tubo: [0x40474a, 0.62, 0.6],
  loco: [0x1e3a31, 0.45, 0.36],
  patina: [0x5f8c7d, 0.25, 0.75],
  cal: [0xa9a69c, 0, 0.9],
  oliva: [0x46553f, 0.3, 0.52],
  wood: [0x6b3b20, 0, 0.42, -1],
  woodL: [0x71604c, 0, 0.7, -1],
  woodD: [0x2e2019, 0, 0.5, -1],
  leather: [0x46301f, 0, 0.66, -3],
  leatherD: [0x261c16, 0, 0.74, -3],
  leatherR: [0x5a1c18, 0, 0.6, -3],
  bronze: [0x4a3524, 0.92, 0.42],
  glove: [0x4a3626, 0, 0.72, -3],
  cloth: [0x34383a, 0, 0.92, -2],
  coatA: [0x3a4246, 0, 0.88, -2],
  coatB: [0x4a2a21, 0, 0.88, -2],
  linho: [0x9d9482, 0, 0.92, -2],
  pele: [0x7d6a52, 0, 0.95, -2],
  la: [0x46433e, 0, 0.95, -2],
  verdi: [0x3f4f49, 0.4, 0.6],
  enamel: [0xd6d1c3, 0, 0.4],
  red: [0x93241a, 0.1, 0.52],
  stone: [0x6a675f, 0, 0.92],
  soot: [0x161616, 0.2, 0.9],
  rubber: [0x151515, 0, 0.9],
  vidro: [0x223033, 0.3, 0.06],
  teal: [0x9fd2f2, 0, 0.4, 2.6],
  ember: [0xff4318, 0, 0.4, 3.4],
  lamp: [0xffc482, 0, 0.4, 3.6],
  arc: [0x9fdcff, 0, 0.3, 2],
  arco: [0x2c6c92, 0, 0.3, 0.75],
  merc: [0xff3a22, 0, 0.3, 2.6],
  lit: [0xff8a3a, 0, 0.5, 1.5],
} satisfies Record<string, Tinta>;

/* Troca de materiais por contexto: o mesmo modelo muda de acabamento sem reescrever cada peça. */
export const AL_MAPA: Troca = {brass: 'velho', brassD: 'gun', ouro: 'velho', copper: 'tubo', verdi: 'loco'},
  AL_ARMA: Troca = {brass: 'azul', brassD: 'latao', ouro: 'latao', copper: 'cobre'},
  AL_ROUPA: Troca = {brass: 'azul', brassD: 'gun', ouro: 'latao', copper: 'gun'};

export const AL_MIRA: Troca = {brass: 'azul', brassD: 'gun', ouro: 'latao', copper: 'latao'};

export let ALIAS: Troca | null = AL_ARMA,
  ENFEITE = true; // desligado: volutas, engrenagens e plaquetas decorativas não são desenhadas

/** Roda f com outra troca de materiais, e com os enfeites ligados ou não. */
export const comAlias = <T>(al: Troca | null, enf: boolean, f: () => T) => {
  const a = ALIAS,
    e = ENFEITE;
  ALIAS = al;
  ENFEITE = enf;
  const r = f();
  ALIAS = a;
  ENFEITE = e;
  return r;
};
