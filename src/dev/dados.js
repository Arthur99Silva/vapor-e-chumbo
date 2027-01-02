// Lugares, animações e câmeras prontas do menu dev.
import {PI} from '../nucleo/util.ts';

export const LUGARES = {
  patio: {nome: 'Pátio, no sol', p: [-7, 13.2], yaw: PI / 2, dist: 1.05},
  sombra: {nome: 'Base, na sombra', p: [-36.3, 0], yaw: PI, dist: 1.05},
};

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

export const PONTOS = {
  caldeira: ['Caldeira central', 0, 10.4, 0],
  locomotiva: ['Locomotiva', 1.5, 13.2, PI - 0.35],
  fundicao: ['North Foundry', 0, -13.4, 0],
  passarela: ['Passarela', -13, 0, -PI / 2, 5],
  galpao: ['Pump House', -21.6, 4.2, 0.75],
  relogio: ['Torre do relógio', -9, 15.4, -0.16],
  guilda: ['Base do Brass Guild', -36, 5, -PI / 2 - 0.25],
  fuligem: ['Base do Soot Order', 36, 5, PI / 2 + 0.25],
};

export const nTri = g => ((g.index ? g.index.count : g.attributes.position.count) / 3) | 0,
  mil = n => n.toLocaleString('pt-BR');
