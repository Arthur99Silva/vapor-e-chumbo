// Quem desenha cada parte do mapa e cada peça com nome. As peças estão listadas, com o que aceitam, em mapas/formato.ts.
import {NORMAL} from '../mapas/formato.ts';
import {
  balde,
  bobina,
  bueiro,
  calha2,
  coluna,
  corda,
  fio,
  grade,
  isola,
  placaPend,
  porta,
  sacada,
  saco,
} from './arquitetura.js';
import {caixa, chimney, lamp, pipe, rail, stairs, tank, tb, wallLamp} from './basicas.js';
import {cartaz} from './cartazes.js';
import {corrente} from './correntes.js';
import {trem} from './engrenagens.js';
import {chapinha, corvo, exaustor, garrafa, garrafaCaida, ligacao, manometro} from './miudezas.js';
import {casaDasBombas} from './pecas/bombas.js';
import {caldeira, eixoDeTransmissao} from './pecas/caldeira.js';
import {carruagem} from './pecas/carruagem.js';
import {canosDeRodape, estandarte, horizonte, tuboDeFachada} from './pecas/cidade.js';
import {estacao} from './pecas/estacao.js';
import {colunaDagua, sinalFerroviario, trilhos} from './pecas/ferrovia.js';
import {cadinho, fundicao} from './pecas/fundicao.js';
import {locomotiva} from './pecas/locomotiva.js';
import {passarela} from './pecas/passarela.js';
import {barricadaDeTubo, carvao, muro, pilhaDeTubos, respiro, suspiro} from './pecas/quintal.js';
import {alvoDeChapa, bancada, marcaDeDistancia, painelDeAgrupamento} from './pecas/tiro.js';
import {torreDoRelogio} from './pecas/torre.js';
import {beco, tunel} from './pecas/tunel.js';
import {vagaoFechado, vagaoPrancha} from './pecas/vagoes.js';
import {det} from './pinceis.js';
import {fumega, naPose, vaza} from './pose.js';
import {desenhaValvula} from './valvulas.js';

/** Peças que se põem em qualquer lugar e giro: desenham nas próprias medidas. s: o lado. */
const COM_POSE = {
  caldeira,
  eixoDeTransmissao,
  fundicao,
  cadinho,
  passarela,
  casaDasBombas,
  trilhos: (s, p) => trilhos(p),
  locomotiva,
  vagaoFechado,
  vagaoPrancha,
  estacao,
  sinalFerroviario,
  colunaDagua,
  tunel,
  beco,
  torreDoRelogio,
  horizonte: (s, p) => horizonte(p),
  carruagem,
  barricadaDeTubo,
  muro: (s, p) => muro(p),
  pilhaDeTubos,
  respiro,
  suspiro,
  carvao,
  alvoDeChapa,
  painelDeAgrupamento,
  bancada: (s, p) => bancada(p),
  marcaDeDistancia: (s, p) => marcaDeDistancia(p),
};

/** Peças de parede, de chão e de cabo: recebem direto o lugar no mundo. n: para onde a parede olha. */
const NO_LUGAR = {
  porta: (p, n) => porta(p.x, p.y, p.z, ...n, p.cor, p.toldo),
  sacada: (p, n) => sacada(p.x, p.y, p.z, ...n),
  calha: (p, n) => calha2(p.x, p.y, p.y + p.alto, p.z, ...n),
  placaSuspensa: (p, n) => placaPend(p.x, p.y, p.z, ...n, p.de === 'engrenagem'),
  estandarte: (p, n) => estandarte(p.x, p.y, p.z, ...n, p.time),
  tuboDeFachada: (p, n) => tuboDeFachada(p.pontos, ...n, p.r),
  canosDeRodape: (p, n) => canosDeRodape(p.x, p.z, ...n, p.comp, p.lado),
  cartaz: (p, n) => cartaz(p.k, p.x, p.y, p.z, ...n, p.w, p.h, p.inclina),
  chapa: (p, n) => chapinha(p.k, p.x, p.y, p.z, ...n, p.w, p.h, p.inclina),
  engrenagens: (p, n) => trem(p.x, p.y, p.z, ...n, p.modulo, p.vel, p.rodas),
  coluna: (p, n) => coluna(p.x, p.y, p.y + p.alto, p.z, ...n, p.r, p.cor),
  manometro: (p, n) => manometro(p.x, p.y, p.z, ...n, p.longe, p.r),
  exaustor: (p, n) => exaustor(p.x, p.y, p.z, ...n, p.fase),
  ligacao: (p, n) => ligacao(p.x, p.y, p.z, ...n, p.alto),
  relogioDePressao: p => det.push(p.x, p.y, p.z, 0, p.rot).medidor(p.r).pop(),
  bobina: p => bobina(p.x, p.y, p.z, p.r, p.w),
  bueiro(p) {
    bueiro(p.x, p.z);
    if (p.fumega) fumega(p.x, p.z);
  },
  grade(p) {
    grade(p.x, p.z, p.w, p.d);
    if (p.fumega) fumega(p.x, p.z);
  },
  saco: p => saco(p.x, p.y, p.z, p.rot, p.cor),
  corda: p => corda(p.x, p.y, p.z),
  balde: p => balde(p.x, p.y, p.z),
  garrafa: p => garrafa(p.x, p.y, p.z, p.alto, p.cor),
  garrafaCaida: p => garrafaCaida(p.x, p.y, p.z, p.rot),
  corvo: p => corvo(p.x, p.y, p.z, p.rot),
  fio: p => fio(...p.pontos, p.lampadas, p.folga),
  isolador: p => isola(...p.pontos),
  corrente: p => corrente(det, ...p.pontos, p.folga, p.elo, 'steel', p.chao),
  vazamento: p => vaza(p.x, p.y, p.z, ...p.dir, p.cada, p.fase, p.forca),
};

/** Nomes que o catálogo sabe desenhar. */
export const DESENHADAS = [...Object.keys(COM_POSE), ...Object.keys(NO_LUGAR)];

/** Uma função por tipo de parte. Quem não está aqui não se vê: colisão, som, eco e mancha no chão. */
export const DESENHA = {
  bloco: p => tb(p.mat, p.x0, p.y0, p.z0, p.x1, p.y1, p.z1),
  escada: stairs,
  corrimao: rail,
  caixote: caixa,
  tanque: tank,
  cano: p => pipe(p.pontos, p.r, p.cor),
  chamine: p => chimney(p.x, p.z, p.r, p.y, p.h, p.fumaca),
  lampiao: lamp,
  arandela: wallLamp,
  valvula: p => desenhaValvula(p.x, p.y, p.z, ...NORMAL[p.face], p.baixa),
  peca(p) {
    const f = COM_POSE[p.nome];
    if (f) naPose(p.pose, () => f(p.lado, p));
    else NO_LUGAR[p.nome](p, p.face && NORMAL[p.face]);
  },
};
