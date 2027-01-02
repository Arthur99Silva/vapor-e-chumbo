// Forja: o Pintor com os componentes que as armas têm em comum.
import * as THREE from 'three';
import {lerp, PI, TAU} from '../nucleo/util.ts';
import {ENFEITE, type Estilo} from '../render/paleta.ts';
import {Painter, sg, type Canto, type P2, type P3} from '../render/pintor.ts';

/* Forja é o Painter com os componentes que se repetem nas armas: canos, anéis, miras, coronhas, parafusos, tanques, engrenagens, gatilhos.
   Cada componente recebe um objeto com parâmetros nomeados e devolve a própria Forja, para encadear com as primitivas (cyl, rb, perfil, tube...).
   O Blender refaz estas mesmas peças a partir do que grava.py anota; receitas de malha importada (blender/importa.py) usam os mesmos nomes.

   Coordenadas: punho na origem, cano para −z, y para cima, x para a direita.
   linha(y, x)    eixo em torno do qual canos, anéis e cintas são feitos até a próxima chamada
   em: [z, z...]  posições soltas; ou n, de, passo: série que começa em de e anda passo para a frente
   s              material da paleta (STY); uma lista alterna ao longo da série */
type Serie = {em: number[]; n?: never; de?: never; passo?: never} | {em?: never; n: number; de: number; passo: number};
/** Um material só, ou vários que se alternam. */
type Vez = Estilo | Estilo[];
const serie = (o: Serie) => o.em || Array.from({length: o.n}, (_, k) => o.de - k * o.passo),
  vez = (s: Vez, k: number) => (Array.isArray(s) && typeof s[0] !== 'number' ? s[k % s.length] : s) as Estilo;

// Ângulos em volta de um eixo: o primeiro ponto fica em cima, ou do lado com lado: 1. O passo é arredondado em milésimos de radiano, como nas armas já assadas; exato: 1 dispensa o arredondamento.
interface Volta {
  n: number;
  R: number;
  fase?: number;
  lado?: 1;
  exato?: 1;
}
export function emVolta({n, R, fase = 0, lado, exato}: Volta, f: (u: number, v: number, a: number, k: number) => void) {
  const passo = exato ? TAU / n : +(TAU / n).toFixed(3);
  for (let k = 0; k < n; k++) {
    const a = k * passo + fase,
      s = Math.sin(a) * R,
      c = Math.cos(a) * R;
    f(lado ? c : s, lado ? s : c, a, k);
  }
}

interface Ramagem {
  x: number;
  y: number;
  de: number;
  ate: number;
  h: number;
  n: number;
  s?: Estilo;
  r?: number;
}

export class Forja extends Painter {
  lx = 0;
  ly = 0;
  linha(y: number, x = 0) {
    this.ly = y;
    this.lx = x;
    return this;
  }

  /* ── Canos e anéis, em torno da linha ── */
  // de: ponta de trás; ate: ponta da frente; boca: raio na frente, se afina ou abre.
  cano({
    de,
    ate,
    r,
    boca = r,
    s = 'gun',
    seg = 18,
    aberto = false,
  }: {
    de: number;
    ate: number;
    r: number;
    boca?: number;
    s?: Estilo;
    seg?: number;
    aberto?: boolean;
  }) {
    return this.cyl(r, boca, de - ate, s, this.lx, this.ly, (de + ate) / 2, 'z', seg, aberto);
  }
  aneis({r, e, s = 'brass', seg = 20, ...o}: {r: number; e: number; s?: Vez; seg?: number} & Serie) {
    serie(o).forEach((z, k) => this.cyl(r, r, e, vez(s, k), this.lx, this.ly, z, 'z', seg));
    return this;
  }
  // Cintas de seção redonda: abraçadeiras, espiras de bobina e filetes. afina: quanto o raio cai a cada volta.
  cintas({
    R,
    r,
    s = 'brass',
    seg = 20,
    afina = 0,
    ...o
  }: {
    R: number;
    r: number;
    s?: Vez;
    seg?: number;
    afina?: number;
  } & Serie) {
    serie(o).forEach((z, k) => this.tor(R - k * afina, r, vez(s, k), this.lx, this.ly, z, 'z', TAU, seg));
    return this;
  }
  // Cano oitavado, com uma face para cima.
  oitavado({R, de, ate, s = 'gun'}: {R: number; de: number; ate: number; s?: Estilo}) {
    const P: P2[] = [];
    for (let k = 0; k < 8; k++) {
      const a = ((k + 0.5) * PI) / 4;
      P.push([Math.cos(a) * R, Math.sin(a) * R]);
    }
    return this.push(0, this.ly, (de + ate) / 2, 0, PI / 2)
      .perfil(P, Math.abs(ate - de), s, 0, 0.0009)
      .pop();
  }
  // Furos de camisa de cano: fileiras de n bolinhas escuras, com a de baixo desencontrada de defasa radianos.
  furos({
    filas,
    n,
    R,
    r,
    de,
    passo,
    defasa = 0,
  }: {
    filas: number;
    n: number;
    R: number;
    r: number;
    de: number;
    passo: number;
    defasa?: number;
  }) {
    for (let k = 0; k < filas; k++) this.rebites({n, R, r, z: de - k * passo, s: 'soot', fase: (k % 2) * defasa});
    return this;
  }

  /* ── Rebites, parafusos e ranhuras ── */
  rebites({n, R, r, z, s = 'steel', seg = 6, ...o}: {r: number; z: number; s?: Estilo; seg?: number} & Volta) {
    emVolta({n, R, ...o}, (u, v) => this.sph(r, s, this.lx + u, this.ly + v, z, 1, 1, 1, seg));
    return this;
  }
  // Palhetas ou raias de w × h × d em volta da linha. gira: devolve a rolagem de cada uma.
  palhetas({n, R, z, tam, s, gira, ...o}: {z: number; tam: P3; s: Vez; gira?: (a: number) => number} & Volta) {
    emVolta({n, R, ...o}, (u, v, a, k) =>
      this.box(...tam, vez(s, k), this.lx + u, this.ly + v, z, 0, 0, gira ? gira(a) : 0),
    );
    return this;
  }
  // Mesma coisa dos dois lados da arma: x é a distância ao meio.
  parafusos({r, x, em, s}: {r: number; x: number; em: P2[]; s?: Estilo}) {
    for (const [y, z] of em) for (const q of [-1, 1]) this.paraf(r, q * x, y, z, q > 0 ? 'x' : '-x', s);
    return this;
  }
  cravos({
    r,
    x,
    y,
    em,
    s = 'brassD',
    seg = 7,
  }: {
    r: number;
    x: number;
    y: number;
    em: number[];
    s?: Estilo;
    seg?: number;
  }) {
    for (const z of em) for (const q of [-1, 1]) this.sph(r, s, q * x, y, z, 1, 1, 1, seg);
    return this;
  }
  filete({
    n,
    x,
    y,
    de,
    ate,
    y1 = y,
    r = 0.0019,
    s = 'ouro',
  }: {
    n: number;
    x: number;
    y: number;
    de: number;
    ate: number;
    y1?: number;
    r?: number;
    s?: Estilo;
  }) {
    for (const q of [-1, 1]) this.fila(n, [q * x, y, de], [q * x, y1, ate], r, s);
    return this;
  }
  volutas({
    R,
    x,
    em,
    r = 0.001,
    s = 'ouro',
    gira = 0,
    sentido = 1,
  }: {
    R: number;
    x: number;
    em: P2;
    r?: number;
    s?: Estilo;
    gira?: number;
    sentido?: number;
  }) {
    const [y, z] = em;
    for (const q of [-1, 1]) this.voluta(R, r, s, q * x, y, z, 'x', gira, q * sentido);
    return this;
  }
  ramagens(o: Ramagem) {
    return this.ramagem(o).ramagem({...o, x: -o.x});
  }
  // Serrilhado, respiros e dentes de trilho. x: uma posição ou uma lista; quina: raio da quina (0: a de sempre); sem quina, corte reto.
  ranhuras({
    tam,
    x = 0,
    y,
    s = 'soot',
    quina,
    ...o
  }: {
    tam: P3;
    x?: number | number[];
    y: number;
    s?: Estilo;
    quina?: number;
  } & Serie) {
    for (const z of serie(o))
      for (const u of [x].flat())
        if (quina === undefined) this.box(...tam, s, u, y, z);
        else this.rb(...tam, s, u, y, z, 0, 0, 0, quina || undefined);
    return this;
  }

  /* ── Miras de ferro: y é a linha de visada ── */
  // Alça: sai de uma sapata embutida no trilho, com coluna central, travessa e duas orelhas que seguram o anel.
  alca({base, y, z}: {base: number; y: number; z: number}) {
    const h = y - base;
    this.firme()
      .rb(0.034, 0.011, 0.038, 'gun', 0, base + 0.0045, z, 0, 0, 0, 0.0016)
      .rb(0.011, h - 0.0135, 0.011, 'gun', 0, base + (h - 0.0135) / 2 + 0.002, z, 0, 0, 0, 0.0012)
      .rb(0.034, 0.0054, 0.01, 'gun', 0, y - 0.0128, z, 0, 0, 0, 0.0012);
    for (const s of [-1, 1])
      this.rb(0.0048, h + 0.013, 0.018, 'gun', s * 0.0165, base + h * 0.5 + 0.0045, z, 0, 0, -s * 0.1, 0.0012).cyl(
        0.0058,
        0.0058,
        0.007,
        'brass',
        s * 0.0198,
        base + 0.006,
        z,
        'x',
        14,
      );
    this.tor(0.0102, 0.0023, 'brassD', 0, y, z, 'z', TAU, 30).firme(0);
    for (const s of [-1, 1]) this.sph(0.0022, 'teal', s * 0.0158, y + 0.003, z + 0.0095, 1, 1, 0.6, 8);
    this.gear(0.0085, 12, 0.005, 'brass', 0.0252, base + 0.006, z, 'x', 0.3);
    for (let k = 0; k < 6; k++) this.box(0.03, 0.0016, 0.0018, 'steel', 0, base + 0.0102, z - 0.0145 + k * 0.0058);
    return this;
  }
  // Massa: torre com braçadeira em volta do cano, ou sapata sobre uma face plana (face: 1); coluna e dois estais soldados ao capuz. eixo, cano: centro e raio do cano nesse ponto.
  massa({y, z, eixo, cano, face}: {y: number; z: number; eixo: number; cano: number; face?: 1}) {
    const t = eixo + cano,
      b = y - 0.0138;
    this.firme();
    if (face) this.rb(0.028, 0.013, 0.036, 'gun', 0, t + 0.0025, z, 0, 0, 0, 0.002);
    else {
      this.cyl(cano + 0.0042, cano + 0.0042, 0.026, 'gun', 0, eixo, z, 'z', 26).rb(
        0.011,
        0.012,
        0.022,
        'gun',
        0,
        eixo - cano - 0.006,
        z,
        0,
        0,
        0,
        0.0016,
      );
      for (const k of [-1, 1])
        this.cyl(cano + 0.0056, cano + 0.0056, 0.005, 'brassD', 0, eixo, z + k * 0.0088, 'z', 26);
    }
    const a = t + (face ? 0.004 : 0.0015),
      q = Math.max(0.0062, Math.min(0.0105, cano * 0.6));
    if (b - a > 0.001)
      this.push(0, 0, z, 0, PI / 2)
        .perfil(
          [
            [-q, a - 0.004],
            [q, a - 0.004],
            [0.005, b + 0.002],
            [-0.005, b + 0.002],
          ],
          0.0135,
          'gun',
          0,
          0.0012,
        )
        .pop();
    for (const s of [-1, 1])
      this.limb(
        [s * Math.min(0.0135, cano * 0.78), a - 0.004, z],
        [s * 0.0112, y - 0.0082, z],
        0.0038,
        0.0029,
        'gun',
        8,
      ); // coluna e estais
    this.cyl(0.0146, 0.0146, 0.0145, 'gun', 0, y, z, 'z', 30, true)
      .tor(0.0139, 0.0019, 'gun', 0, y, z + 0.0068, 'z', TAU, 30)
      .tor(0.0139, 0.0019, 'gun', 0, y, z - 0.0068, 'z', TAU, 30)
      .cyl(0.0015, 0.0027, 0.0142, 'steel', 0, y - 0.0071, z, 'y', 10)
      .sph(0.0024, 'ember', 0, y, z + 0.0008, 1, 1, 1, 10)
      .firme(0);
    return this.parafusos({r: 0.0034, x: cano * 0.2 + 0.006, em: [[face ? t + 0.002 : eixo - cano - 0.006, z]]});
  }
  // Conjunto de ferro completo. pivo: pivot_iron_sight; base: topo do trilho sob a alça; frente: z da massa.
  miraFerro(
    [, y, z]: P3,
    {base, frente, eixo, cano, face}: {base: number; frente: number; eixo: number; cano: number; face?: 1},
  ) {
    return this.alca({base, y, z}).massa({y, z: frente, eixo, cano, face});
  }
  // Entalhe de pistola: base e dois postes com pontos luminosos. base, poste: [largura, altura, comprimento, y do centro]; ponto: [raio, y, quanto recua].
  entalhe({
    z,
    x,
    base,
    poste,
    ponto,
    quina = 0.001,
    quinaP = quina,
  }: {
    z: number;
    x: number;
    base: [w: number, h: number, d: number, y: number];
    poste: [w: number, h: number, d: number, y: number];
    ponto: [r: number, y: number, recuo: number];
    quina?: number;
    quinaP?: number;
  }) {
    const [w, h, d, y] = base,
      [pw, ph, pd, py] = poste,
      [r, yo, dz] = ponto;
    this.firme().rb(w, h, d, 'gun', 0, y, z, 0, 0, 0, quina);
    for (const s of [-1, 1]) this.rb(pw, ph, pd, 'gun', s * x, py, z, 0, 0, 0, quinaP);
    this.firme(0);
    for (const s of [-1, 1]) this.sph(r, 'teal', s * x, yo, z + dz, 1, 1, 0.6, 8);
    return this;
  }

  /* ── Madeira e empunhaduras ── */
  // Cabo: eixo inclinado para trás, palma cheia, tampa de metal. O topo entra na caixa da arma.
  cabo({
    y = -0.0675,
    z = 0.0295,
    rx = PUNHO_RX,
    e = 0.0355,
    s = 'wood',
    tampa = 'brass',
  }: {y?: number; z?: number; rx?: number; e?: number; s?: Estilo; tampa?: Estilo} = {}) {
    this.push(0, y, z, rx).perfil(
      [
        [-0.0215, 0.061],
        [-0.0205, 0.034, 1],
        [-0.0235, 0.006, 1],
        [-0.021, -0.018, 1],
        [-0.0235, -0.043, 1],
        [-0.0215, -0.054],
        [0.0245, -0.054],
        [0.0265, -0.04, 1],
        [0.0245, -0.008, 1],
        [0.0205, 0.018, 1],
        [0.0245, 0.043, 1],
        [0.029, 0.061],
      ],
      e,
      s,
      0,
      0.0145,
    );
    return this.zigrina(
      [
        [-0.0145, 0.027],
        [0.0125, 0.027],
        [0.0165, -0.005],
        [0.0175, -0.037],
        [-0.014, -0.037],
        [-0.0135, -0.018],
        [-0.0155, 0.004],
      ],
      e,
    )
      .firme()
      .rb(e - 0.001, 0.0085, 0.046, tampa, 0, -0.0555, 0.0018, 0, 0, 0, 0.0026)
      .firme(0)
      .cyl(0.0062, 0.0062, e + 0.0014, 'brassD', 0, 0.0405, 0.004, 'x', 16)
      .cyl(0.0024, 0.0024, e + 0.0026, 'steel', 0, 0.0405, 0.004, 'x', 8)
      .cyl(0.0035, 0.0035, 0.0035, 'steel', 0, -0.0605, 0.002, 'y', 10)
      .pop();
  }
  // Coronha de uma peça: pescoço nascendo da caixa, dorso reto, barriga e soleira de metal. caixa, ombro: [z, topo, base] em cada ponta.
  coronha({
    caixa: [z0, t0, b0],
    ombro: [z1, t1, b1],
    e = 0.043,
    s = 'wood',
    soleira = 'brass',
    gola = 'gun',
  }: {
    caixa: P3;
    ombro: P3;
    e?: number;
    s?: Estilo;
    soleira?: Estilo;
    gola?: Estilo | 0;
  }) {
    const L = z1 - z0,
      h = (k: number, a: number, b: number) => a + (b - a) * k;
    this.perfil(
      [
        [z0 - 0.012, t0],
        [z0 + L * 0.2, h(0.45, t0, t1) - 0.004, 1],
        [z0 + L * 0.5, h(0.72, t0, t1) + 0.001, 1],
        [z1, t1],
        [z1, b1],
        [z0 + L * 0.78, h(0.74, b0, b1), 1],
        [z0 + L * 0.5, h(0.36, b0, b1), 1],
        [z0 + L * 0.24, h(0.06, b0, b1) - 0.001, 1],
        [z0 - 0.012, b0],
      ],
      e,
      s,
      0,
      0.0165,
    );
    this.perfil(
      [
        [z1 - 0.0045, t1 + 0.0015],
        [z1 + 0.0065, t1 + 0.002, 1],
        [z1 + 0.0115, t1 - 0.008, 1],
        [z1 + 0.0085, h(0.5, t1, b1), 1],
        [z1 + 0.012, b1 + 0.009, 1],
        [z1 + 0.0055, b1 - 0.002, 1],
        [z1 - 0.0045, b1 - 0.0015],
      ],
      e - 0.001,
      soleira,
      0,
      0.003,
    );
    if (gola)
      this.perfil(
        [
          [z0 - 0.004, t0 + 0.0015],
          [z0 + 0.008, t0 + 0.0005],
          [z0 + 0.008, b0 - 0.0005],
          [z0 - 0.004, b0 - 0.0015],
        ],
        e + 0.003,
        gola,
        0,
        0.003,
      );
    this.parafusos({r: 0.0042, x: e / 2 - 0.001, em: [[h(0.5, t0, b0) - 0.004, z0 + 0.03]], s: 'latao'});
    for (const q of [-1, 1]) this.paraf(0.0034, 0, h(0.5, t1, b1) + q * (t1 - b1) * 0.36, z1 + 0.0098, 'z', 'steel');
    return this.firme()
      .argola({y: h(0.74, b0, b1) - 0.0138, z: z0 + L * 0.8, pe: 0.0128})
      .firme(0);
  }
  // Argola da bandoleira; pe: altura da sapata acima do centro do anel.
  argola({
    x = 0,
    y,
    z,
    R = 0.0085,
    r = 0.0018,
    pe,
    seg = 18,
  }: {
    x?: number;
    y: number;
    z: number;
    R?: number;
    r?: number;
    pe?: number;
    seg?: number;
  }) {
    if (pe) this.rb(0.007, 0.012, 0.014, 'steel', x, y + pe, z, 0, 0, 0, 0.0016);
    return this.tor(R, r, 'steel', x, y, z, 'x', TAU, seg);
  }
  // Guarda-mato: arco de metal que sai da caixa em de e volta a ela em ate, junto do cabo.
  guardaMato({
    de,
    ate,
    y,
    h = 0.046,
    s = 'brass',
    r = 0.0037,
  }: {
    de: number;
    ate: number;
    y: number;
    h?: number;
    s?: Estilo;
    r?: number;
  }) {
    return this.tube(
      [
        [0, y + 0.005, de - 0.002],
        [0, y - h * 0.42, de + 0.001],
        [0, y - h * 0.86, de + 0.012],
        [0, y - h, de + 0.027],
        [0, y - h, ate - 0.024],
        [0, y - h * 0.84, ate - 0.006],
        [0, y - h * 0.45, ate + 0.001],
        [0, y + 0.004, ate - 0.002],
      ],
      r,
      s,
      34,
      9,
    );
  }
  // Punho dianteiro vertical: madeira torneada entre duas virolas.
  punhoVertical({x = 0, y, z, h, r = 0.016}: {x?: number; y: number; z: number; h: number; r?: number}) {
    return this.lathe(
      [
        [0.0001, h * 0.5],
        [r * 0.92, h * 0.5],
        [r, h * 0.3],
        [r * 0.9, h * 0.05],
        [r * 1.02, -h * 0.25],
        [r * 1.12, -h * 0.5],
        [0.0001, -h * 0.5],
      ],
      'wood',
      x,
      y,
      z,
      'y',
      20,
    )
      .cyl(r * 1.2, r * 1.2, 0.01, 'brass', x, y + h * 0.5, z, 'y', 20)
      .cyl(r * 1.24, r * 1.18, 0.011, 'brass', x, y - h * 0.5, z, 'y', 20);
  }

  /* ── Vapor e mecanismos ── */
  // Garrafa de vapor deitada: corpo e duas tampas abauladas; cintas: z de cada cinta, com raio Rc e seção rc; bercos: blocos que a prendem à caixa, [z, x, w, h, d, quina].
  tanque({
    x,
    y,
    de,
    ate,
    r,
    s = 'copper',
    tampa = 'brass',
    abaula = 1,
    seg = 18,
    cintas = [],
    Rc,
    rc,
    segC = 20,
    bercos = [],
  }: {
    x: number;
    y: number;
    de: number;
    ate: number;
    r: number;
    s?: Estilo;
    tampa?: Estilo;
    abaula?: number;
    seg?: number;
    cintas?: number[];
    Rc?: number;
    rc?: number;
    segC?: number;
    bercos?: [z: number, x: number, w: number, h: number, d: number, quina?: number][];
  }) {
    this.linha(y, x)
      .cano({de, ate, r, s, seg})
      .dome(r, tampa, x, y, ate, abaula, -PI / 2)
      .dome(r, tampa, x, y, de, abaula, PI / 2);
    if (cintas.length) this.cintas({em: cintas, R: Rc!, r: rc!, seg: segC});
    for (const [z, bx, w, h, d, q] of bercos) this.rb(w, h, d, 'brass', bx, y, z, 0, 0, 0, q);
    return this;
  }
  // Puxador do ferrolho: base [w, h, d, x], haste [raio, comprimento, x], bola [raio, x, material].
  puxador({
    base: [w, h, d, x],
    haste: [r, l, xh],
    bola: [rb, xb, s = 'brass'],
  }: {
    base: [w: number, h: number, d: number, x: number];
    haste: [r: number, l: number, x: number];
    bola: [r: number, x: number, s?: Estilo];
  }) {
    return this.rb(w, h, d, 'steel', x, 0, 0).cyl(r, r, l, 'steel', xh, 0, 0, 'x').sph(rb, s, xb, 0, 0);
  }
  // Engrenagem de costado com o eixo: [raio, comprimento, x, material].
  engrenagem({
    r,
    dentes,
    e,
    s = 'steel',
    raios = 4,
    eixo: [re, l, x, se = 'brass'],
    seg = 12,
  }: {
    r: number;
    dentes: number;
    e: number;
    s?: Estilo;
    raios?: number;
    eixo: [r: number, l: number, x: number, s?: Estilo];
    seg?: number;
  }) {
    return this.gear(r, dentes, e, s, 0, 0, 0, 'x', 0.3, raios).cyl(re, re, l, se, x, 0, 0, 'x', seg);
  }
  manometro({r, em, rx = 0, ry = 0}: {r: number; em: P3; rx?: number; ry?: number}) {
    return this.dial(r, ...em, rx, ry);
  }
  // Ímã em U no plano yz, curva para a frente e polos de aço para trás.
  ferradura({
    x,
    y,
    z,
    R,
    r,
    l,
    e,
    s,
  }: {
    x: number;
    y: number;
    z: number;
    R: number;
    r: number;
    l: number;
    e: number;
    s: Estilo;
  }) {
    const f = new THREE.Shape();
    f.moveTo(-l, R);
    f.lineTo(0, R);
    f.absarc(0, 0, R, PI / 2, -PI / 2, true);
    f.lineTo(-l, -R);
    f.lineTo(-l, -r);
    f.lineTo(0, -r);
    f.absarc(0, 0, r, -PI / 2, PI / 2, false);
    f.lineTo(-l, r);
    f.closePath();
    const g = new THREE.ExtrudeGeometry(f, {
      depth: e - 0.003,
      bevelEnabled: true,
      bevelThickness: 0.0015,
      bevelSize: 0.0015,
      bevelSegments: 1,
      curveSegments: sg(16, 8),
    });
    g.translate(0, 0, -(e - 0.003) / 2);
    g.rotateY(PI / 2);
    this.add(g, s, x, y, z);
    for (const k of [-1, 1]) this.rb(e * 1.06, R - r + 0.003, 0.016, 'steel', x, y + (k * (R + r)) / 2, z + l + 0.007);
    return this;
  }
  // Cão: perfil com nariz para a frente e espora para trás. Origem no pino.
  cao({x = 0, e, k = 1, s = 'steel'}: {x?: number; e: number; k?: number; s?: Estilo}) {
    const P: Canto[] = [
      [-0.0085, -0.014],
      [0.0075, -0.014],
      [0.0105, -0.002, 1],
      [0.0085, 0.012, 1],
      [0.0165, 0.0225, 1],
      [0.0275, 0.0275],
      [0.0285, 0.0325],
      [0.016, 0.034, 1],
      [0.002, 0.0295, 1],
      [-0.0125, 0.0235],
      [-0.0145, 0.0165],
      [-0.0085, 0.011, 1],
      [-0.0095, 0.0, 1],
    ];
    return this.perfil(
      P.map(([z, y, c]): Canto => [z * k, y * k, c]),
      e,
      s,
      x,
      0.0012,
    );
  }
  // Gatilho: origem no pino. Curvo, um pouco à frente na ponta.
  gatilho({h, s = 'steel'}: {h: number; s?: Estilo}) {
    return this.tube(
      [
        [0, 0.002, 0],
        [0, -h * 0.34, h * 0.07],
        [0, -h * 0.7, h * 0.01],
        [0, -h, -h * 0.3],
      ],
      h * 0.1,
      s,
      12,
      7,
    ).cyl(h * 0.13, h * 0.13, h * 0.34, s, 0, 0, 0, 'x', 10);
  }
  // Cartucho à mostra na boca do pente: latão com ponta de cobre, deitado para a frente.
  cartucho({x = 0, y, z, r = 0.0043, l = 0.034}: {x?: number; y: number; z: number; r?: number; l?: number}) {
    return this.cyl(r, r, l, 'latao', x, y, z, 'z', 12)
      .cyl(r * 1.12, r * 1.12, 0.002, 'latao', x, y, z + l / 2, 'z', 12)
      .lathe(
        [
          [r * 0.92, 0],
          [r * 0.8, l * 0.18],
          [r * 0.35, l * 0.4],
          [0, l * 0.44],
        ],
        'cobre',
        x,
        y,
        z - l / 2,
        '-z',
        12,
      );
  }

  /* ── Malha pronta: versão leve de uma base importada, escrita por blender/importa.py. v: [x, y, z, x, ...]; i: triângulos ── */
  malha(v: number[], i: number[], s: Estilo) {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        i.flatMap(k => v.slice(k * 3, k * 3 + 3)),
        3,
      ),
    );
    g.computeVertexNormals();
    return this.add(g, s);
  }

  /* ── Gravação: só aparece com ENFEITE ligado, no relevo assado ── */
  // Haste ondulada com uma voluta em cada crista. x: face; n: cristas.
  ramagem({x, y, de, ate, h, n, s = 'ouro', r = 0.0007}: Ramagem) {
    if (!ENFEITE) return this;
    const P: P3[] = [];
    for (let i = 0; i <= n * 6; i++) {
      const t = i / (n * 6);
      P.push([x, y + Math.sin(t * n * PI) * h * 0.3, lerp(de, ate, t)]);
    }
    this.tube(P, r, s, n * 10, 4);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        k = i % 2 ? 1 : -1,
        d = Math.abs(ate - de) / n;
      this.voluta(
        Math.min(h * 0.44, d * 0.44),
        r,
        s,
        x,
        y - k * h * 0.12,
        lerp(de, ate, t),
        'x',
        i % 2 ? 0.6 : 3.6,
        x > 0 ? 1 : -1,
      ).voluta(
        Math.min(h * 0.2, d * 0.2),
        r * 0.8,
        s,
        x,
        y + k * h * 0.34,
        lerp(de, ate, t + 0.3 / n),
        'x',
        i % 2 ? 3 : 0,
        x > 0 ? -1 : 1,
      );
    }
    return this;
  }
  plaqueta({x, y, z, w, h, s = 'enamel'}: {x: number; y: number; z: number; w: number; h: number; s?: Estilo}) {
    if (!ENFEITE) return this;
    this.rb(0.0022, h, w, 'brass', x, y, z, 0, 0, 0, 0.0008).rb(0.0026, h * 0.7, w * 0.82, s, x, y, z, 0, 0, 0, 0.0006);
    for (let k = 0; k < 5; k++)
      this.box(0.0029, h * 0.12, w * (k % 2 ? 0.3 : 0.5), 'soot', x, y + h * (0.2 - k * 0.1), z);
    for (const a of [-1, 1]) this.sph(0.0012, 'steel', x + Math.sign(x) * 0.0008, y, z + a * w * 0.455, 1, 1, 1, 6);
    return this;
  }
}

export const PUNHO_RX = -0.27; // inclinação padrão do cabo
