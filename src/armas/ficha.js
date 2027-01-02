// Contrato de pivôs, registro das fichas e montagem da geometria.
import {AL_ARMA, comAlias} from '../render/paleta.js';
import {DET} from '../render/pintor.js';
import {Forja, PUNHO_RX} from './forja.js';

/* Cada arma é uma ficha registrada com ficha(id, {...}), uma por arquivo em fichas/. Nada no resto do jogo pergunta o nome da arma: pergunta o que está na ficha.
   Os dados de combate (dano, cadência, pente...) ficam em W, em dados.js.

   PIVÔS, em coordenadas da arma (punho na origem, cano para −z). Na cena cada um vira um nó com o nome pivot_<nome>. Uma lista [x, y, z] vale como {em: [x, y, z]}.
     root        a origem, na empunhadura
     muzzle      boca do cano: clarão, fumaça, bala.      alma: raio do fundo escuro da boca
     iron_sight  ponto da linha de visada sobre a alça. Mirando, a câmera para nele.      recuo: distância do olho até ele
     mag         pente, tambor ou cartucho.      pega: onde a mão o segura; cai: para onde o gasto é levado; sai: por onde escapa do encaixe; avulso: 1 se só aparece na mão (cartucho solto)
     bolt        ferrolho, cão, alavanca ou manivela.      pega: onde a mão o segura; curso: quanto anda em z; mao: 'D' se quem puxa é a direita
     trigger     pino do gatilho
     eject       por onde sai a cápsula ou o escape de vapor.      sai: velocidade [x, y, z]; par: meia distância entre duas câmaras
     hand_R      punho.      rake: inclinação do cabo
     hand_L      apoio da mão esquerda.      pose: forma da mão (POSE); ancora: 2 presa ao ferrolho, 3 presa aos canos
   Conforme a arma:
     coil        peça rotativa: engrenagem, tambor, feixe de canos, bobina.      livre: 1 se gira sozinha; eixo: 'x' (padrão) ou 'z'; bobinas: [[z, raio, comprimento]...]
     gauge       manômetro com ponteiro.      r, rx, ry
     rail        trilho das miras acopláveis
     hinge       dobradiça dos canos basculantes.      abre: ângulo
     breech      culatra que corre (curso) ou braço do tambor
     hammer      cão, quando é peça separada do ferrolho

   FICHA
     forma({corpo, mira, pente, bala, ferrolho, roda, canos, culatra, cao}, pivôs)   desenha as peças com a Forja. Só nasce a peça que a função pede; canos usa as coordenadas da arma
     detalhe(...)       acabamento que só o modelo de perto leva        gatilho: {h, s}
     acabamento         'aco' (padrão), 'latao' ou 'oliva'              gravura: 1 liga volutas, ramagens e plaquetas
     gravado            nome na plaqueta assada                          brilho: força do brilho na máscara assada
     base               1 se o modelo detalhado vem de malha importada (blender/importa.py), e não das operações de forma
     quadril            [x, y, z] somado à pose de quadril
     mec                como o ferrolho se move (MECANISMO, em jogador/camadas.js)
     recarga            [trilha, opções] (RECARGA, em trilhas.js)     ciclo: trilha entre um tiro e outro
     inspecao, saque    o que muda nas trilhas padrão
     recuo              coice visual: z para trás, x cano para cima, r rolagem, h subida, k rigidez (menor = mais pesado), cam rolagem da câmera, fov abertura em graus
     mira               curva de subida ao mirar: salto (quanto passa do ponto)
     balanco            intensidade de: giro (atraso ao virar; maior = mais pesada), passo, queda
     capsula            r, l, s (material do estojo); tiro: 1 sai a cada disparo; todas: 1 esvazia a câmara na recarga
     clarao, vapor      tamanho do clarão; 1 solta gás no disparo         tranco: 1 treme mais a câmera
     escapa             evento da recarga em que sai vapor por pivot_eject, nas que não cospem cápsula
     esquenta, timbre   calor por tiro; afinação dos sons de peça
     traco, crava       [espessura, velocidade] do rastro; 1 finca o projétil na parede
     boneco             na mão dos soldados: segura [x, y, z], recarga (clipe)
     vitrine            [escala, recuo] no menu                           reticulo: desenho do retículo (RETICULO, em ui/hud.js) */
export const PIVOS = ['root', 'muzzle', 'iron_sight', 'mag', 'bolt', 'trigger', 'eject', 'hand_R', 'hand_L'];

const PIVOS_EXTRA = ['coil', 'gauge', 'rail', 'hinge', 'breech', 'hammer'];

// Peça da ficha: [nome na malha assada, pivô que a move].
export const PECAS = {
  corpo: ['body', 'root'],
  mira: ['iron', 'root'],
  ferrolho: ['bolt', 'bolt'],
  roda: ['spin', 'coil'],
  gatilho: ['gat', 'trigger'],
  canos: ['cano', 'hinge'],
  culatra: ['culatra', 'breech'],
  cao: ['cao', 'hammer'],
  pente: ['mag', 'mag'],
  bala: ['bala', 'mag'],
};

// Acabamentos: aço azulado e nogueira na maioria; latão no corpo das que pedem.
export const ACABAMENTO = {
  aco: AL_ARMA,
  latao: {...AL_ARMA, brass: 'latao', brassD: 'gun'},
  oliva: {...AL_ARMA, verdi: 'oliva'},
};

export const ARSENAL = {},
  PADRAO = {
    quadril: [0, 0, 0],
    mec: 'corre',
    recarga: ['pente'],
    recuo: {z: 1, x: 1, r: 1, h: 0.12, k: 1, cam: 0.12, fov: 0.16},
    mira: {salto: 0.03},
    balanco: {giro: 1, passo: 1, queda: 1},
    clarao: 0.3,
    esquenta: 0,
    timbre: 1,
    traco: [0.022, 190],
    vitrine: [1.1, 0.16],
    reticulo: 'maquina',
  };

const PIVO_PADRAO = {root: {}, hand_R: {em: [0, -0.043, 0.0205], rake: PUNHO_RX}, hand_L: {pose: 'U', ancora: 0}};

export function ficha(id, f) {
  const V = {};
  for (const k of [...PIVOS, ...PIVOS_EXTRA]) {
    const v = f.pivos[k];
    if (v || PIVO_PADRAO[k]) V[k] = {em: [0, 0, 0], ...PIVO_PADRAO[k], ...(Array.isArray(v) ? {em: v} : v)};
  }
  const ruim = [
    ...Object.keys(f.pivos)
      .filter(k => !V[k])
      .map(k => k + ' não existe'),
    ...(f.maquina ? [] : faltaPivo(V).map(k => k + ' falta')),
  ];
  if (ruim.length) console.error(`Arma ${id}, pivôs: ${ruim.join(', ')}`);
  return (ARSENAL[id] = {
    ...PADRAO,
    ...f,
    id,
    acabamento: ACABAMENTO[f.acabamento || 'aco'],
    pivos: V,
    mira: {...PADRAO.mira, ...f.mira},
    balanco: {...PADRAO.balanco, ...f.balanco},
    boneco: {segura: [0.075, -0.1, -0.35], recarga: 'rec_pente', ...f.boneco},
    capsula: {r: 0.0048, l: 0.036, ...f.capsula},
  });
}

// Pivôs obrigatórios que faltam ou têm número inválido. A ficha de uma arma registrada devolve lista vazia.
export const faltaPivo = V =>
  PIVOS.filter(k => !V[k] || !V[k].em || V[k].em.length !== 3 || !V[k].em.every(Number.isFinite));

/* Geometria simples da arma: usada nos ícones, de longe e enquanto a versão do Blender não carrega. forjas recebe as peças abertas (grava.py lê dali). */
export function montaGun(id, forjas = {}) {
  const f = ARSENAL[id],
    V = f.pivos,
    O = {},
    d = {id, f, piv: V, geo: {}};
  for (const n in PECAS)
    Object.defineProperty(O, n, {
      get() {
        if (!forjas[n]) {
          forjas[n] = new Forja();
          if (n === 'canos') forjas[n].push(...V.hinge.em.map(x => -x));
        }
        return forjas[n];
      },
    });
  comAlias(f.acabamento, true, () => {
    f.forma(O, V);
    if (f.gatilho) O.gatilho.gatilho(f.gatilho);
    const {
      alma,
      em: [x, y, z],
    } = V.muzzle;
    if (alma) O.corpo.cyl(alma, alma, 0.003, 'soot', x, y, z + 0.0085, 'z', 14);
  });
  if (DET === 1 && f.detalhe) comAlias(f.acabamento, !!f.gravura, () => f.detalhe(O, V));
  for (const n in forjas) d.geo[PECAS[n][0]] = forjas[n].build();
  return d;
}

const gunDef = {};
export const gun = id => gunDef[id] || (gunDef[id] = montaGun(id)); // uma vez por arma

// Lista [geometria, posição] da arma montada, para bonecos e ícones. geo: malhas a usar; og: geometria da mira acoplada, se não for a de ferro.
export function pecas({geo, piv}, mira, og) {
  const L = [];
  for (const n in PECAS) {
    const [g, v] = PECAS[n];
    if (geo[g] && n !== 'bala' && n !== 'mira' && (n !== 'pente' || !piv.mag.avulso)) L.push([geo[g], piv[v].em]);
  }
  L.push(mira === 'ferro' ? [geo.iron, [0, 0, 0]] : [og, piv.rail.em]);
  return L;
}
