// Animações e enquadramentos do menu dev. Os lugares são de cada mapa: visitas e vitrine, em mapas/.
export const FOCO = {corpo: [0.96, 3.3], rosto: [1.62, 1.05], arma: [1.32, 1.7], pernas: [0.5, 1.9]};

export const ANIMS = {
    parado: 'Parado',
    andar: 'Andar',
    correr: 'Correr',
    disparar: 'Disparada',
    lado: 'De lado',
    costado: 'De costas',
    curva: 'Em curva',
    agachar: 'Agachar',
    rastejar: 'Andar agachado',
    pular: 'Pular',
    mirar: 'Mirar',
    atirar: 'Atirar',
    atingido: 'Ser atingido',
    recarregar: 'Recarregar',
    arremessar: 'Arremessar',
    costas: 'Cair de costas',
    frente: 'Cair de frente',
    esquerda: 'Tombar à esquerda',
    direita: 'Tombar à direita',
    joelhos: 'Cair de joelhos',
    explosao: 'Explosão',
  },
  QUEDA = {
    costas: 'morre_tras',
    frente: 'morre_frente',
    esquerda: 'morre_esq',
    direita: 'morre_dir',
    joelhos: 'morre_joelhos',
    explosao: 'morre_voo',
  };

export const nTri = g => ((g.index ? g.index.count : g.attributes.position.count) / 3) | 0,
  mil = n => n.toLocaleString('pt-BR');
