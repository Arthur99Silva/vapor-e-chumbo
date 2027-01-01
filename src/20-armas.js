
/* ═════════ Arsenal: dados de combate ═════════
   Forma, pivôs e animação de cada arma ficam na ficha dela, em 21-<id>.js. */
// dano [perto, longe], alcance [início, fim da queda], abertura em rad (quadril / mira), recuo em graus.
const W = {
  rifle: {nome: 'Mk. IV Steam Rifle', tipo: 'Fuzil automático', dano: [31, 22], alc: [24, 48], rpm: 620, pente: 30, res: 150, rec: 2.1, hip: .045, ads: .0011, tAds: .22, zoom: .76, kick: [.56, .2], vel: .96, auto: 1, som: 'rifle', eq: [68, 62, 70, 66]},
  smg: {nome: 'Hummingbird SMG', tipo: 'Automática leve', dano: [25, 14], alc: [11, 26], rpm: 900, pente: 36, res: 180, rec: 1.7, hip: .036, ads: .004, tAds: .16, zoom: .82, kick: [.4, .26], vel: 1.06, auto: 1, som: 'smg', ia: {perto: 9}, eq: [48, 92, 34, 94]},
  bacamarte: {nome: 'Boiler Blunderbuss', tipo: 'Espingarda de dois canos', dano: [17, 4], alc: [6, 19], rpm: 105, pente: 2, res: 42, rec: 2.5, hip: .062, ads: .046, tAds: .22, zoom: .85, kick: [3.4, .8], vel: 1, bagos: 9, som: 'shot', derruba: 1, ia: {perto: 5}, eq: [96, 22, 16, 80]},
  agulha: {nome: 'Needle Rifle', tipo: 'Ferrolho, um tiro por abate', dano: [150, 130], alc: [60, 90], rpm: 46, pente: 5, res: 35, rec: 2.9, hip: .1, ads: 0, tAds: .27, zoom: .8, kick: [2.6, .5], vel: .92, som: 'sniper', cab: 2, teto: 85, derruba: 1, ia: {agacha: .55, rara: .5}, eq: [99, 12, 100, 48]},
  gatling: {nome: 'Crank Gatling', tipo: 'Metralhadora pesada', dano: [29, 23], alc: [30, 60], rpm: 760, pente: 100, res: 200, rec: 4.3, hip: .055, ads: .005, tAds: .38, zoom: .8, kick: [.34, .24], vel: .82, auto: 1, giro: .38, som: 'gat', ia: {agacha: .55, abre: .03}, eq: [64, 82, 78, 26]},
  arco: {nome: 'Arc Carbine', tipo: 'Raio que salta entre inimigos', dano: [52, 38], alc: [20, 40], rpm: 190, pente: 12, res: 60, rec: 2.3, hip: .03, ads: .0005, tAds: .24, zoom: .76, kick: [1.2, .35], vel: .98, som: 'arc', arco: 1, cor: 0x80e8ff, eq: [82, 34, 58, 70]},
  revolver: {nome: 'Duchess Revolver', tipo: 'Revólver pesado', dano: [56, 32], alc: [14, 34], rpm: 190, pente: 6, res: 36, rec: 2, hip: .03, ads: .0008, tAds: .16, zoom: .84, kick: [2.2, .45], vel: 1.08, som: 'revolver', sec: 1, eq: [84, 30, 46, 96]},
  mola: {nome: 'Vapor Pistol', tipo: 'Pistola rápida, a gás comprimido', dano: [27, 17], alc: [12, 28], rpm: 430, pente: 16, res: 80, rec: 1.3, hip: .026, ads: .0015, tAds: .13, zoom: .86, kick: [.85, .25], vel: 1.1, som: 'pistol', sec: 1, eq: [44, 66, 34, 100]},
  // manivela: segundos da volta que rearma a arma depois de cada tiro; fura: atravessa os alvos; cor: luz do disparo.
  magneto: {nome: 'Magneto Rifle', tipo: 'Precisão, uma volta de manivela por tiro', dano: [130, 115], alc: [60, 95], rpm: 52, pente: 8, res: 40, rec: 2.6, hip: .055, ads: 0, tAds: .25, zoom: .78, kick: [2.4, .45], vel: .94, som: 'magneto', manivela: .74, fura: 1, cor: 0xff3a24, cab: 2, teto: 85, derruba: 1, ia: {agacha: .55}, eq: [97, 14, 97, 54]},
  // Variantes. um: recarrega cartucho a cartucho (rec é o tempo de cada um); proj: dispara um projétil no lugar de bala.
  pregos: {nome: 'Auto Nailer', tipo: 'Fuzil de assalto a pregos', dano: [37, 30], alc: [30, 56], rpm: 470, pente: 24, res: 120, rec: 2.3, hip: .04, ads: .0008, tAds: .24, zoom: .76, kick: [.5, .15], vel: .95, auto: 1, som: 'prego', eq: [76, 48, 80, 60]},
  vespa: {nome: 'Wasp SMG', tipo: 'Tambor lateral, coice suave', dano: [33, 20], alc: [15, 34], rpm: 540, pente: 32, res: 160, rec: 2, hip: .032, ads: .003, tAds: .19, zoom: .8, kick: [.34, .14], vel: 1.02, auto: 1, som: 'vespa', ia: {perto: 9}, eq: [60, 56, 48, 82]},
  bomba: {nome: 'Stoker Shotgun', tipo: 'Ação por bomba, sete cartuchos', dano: [22, 6], alc: [9, 25], rpm: 70, pente: 7, res: 42, rec: .52, um: 1, hip: .047, ads: .03, tAds: .23, zoom: .84, kick: [2.9, .6], vel: .98, bagos: 8, som: 'bombeio', derruba: 1, ia: {perto: 5}, eq: [90, 16, 28, 74]},
  alavanca: {nome: 'Swallow Repeater', tipo: 'Ação por alavanca, tiro rápido', dano: [84, 68], alc: [45, 85], rpm: 108, pente: 10, res: 50, rec: .46, um: 1, hip: .06, ads: 0, tAds: .23, zoom: .78, kick: [1.7, .4], vel: .98, som: 'alav', cab: 2, ia: {agacha: .55}, eq: [84, 32, 90, 68]},
  lewis: {nome: 'Skillet Machine Gun', tipo: 'Pesada portátil, prato de 47', dano: [33, 26], alc: [32, 62], rpm: 540, pente: 47, res: 188, rec: 3.3, hip: .05, ads: .0035, tAds: .33, zoom: .8, kick: [.46, .2], vel: .88, auto: 1, som: 'lewis', ia: {agacha: .55, abre: .022}, eq: [70, 56, 84, 42]},
  sinal: {nome: 'Flare Pistol', tipo: 'Um tiro, põe fogo no alvo', dano: [45, 45], alc: [90, 100], rpm: 60, pente: 1, res: 10, rec: 1.5, hip: .012, ads: 0, tAds: .16, zoom: .86, kick: [3, .6], vel: 1.06, proj: 1, som: 'sinal', sec: 1, eq: [92, 8, 40, 94]},
  colosso: {nome: 'Colossus Cannons', tipo: 'Gatling dupla', dano: [38, 30], alc: [40, 70], rpm: 900, pente: 999, res: 0, rec: 0, hip: .022, ads: .012, tAds: .2, zoom: .85, kick: [.16, .16], vel: .74, auto: 1, giro: .25, som: 'gat', eq: [0, 0, 0, 0]}
};
/* cab: multiplicador do tiro na cabeça; teto: dano máximo que um autômato causa ao jogador por tiro fora da cabeça; derruba: morte com queda forte.
   ia: como os autômatos usam a arma. agacha: chance de atirar abaixado; perto: distância em metros até onde avançam; abre: dispersão em rad; rara: chance de trocarem pela primeira classe ao nascer. */
for (const k in W) { const w = W[k]; w.cab ??= w.bagos ? 1.3 : 1.65; w.ia = {agacha: .2, perto: 0, abre: .014, rara: 0, ...w.ia}; }
const PRIM = ['rifle', 'pregos', 'smg', 'vespa', 'bacamarte', 'bomba', 'agulha', 'alavanca', 'gatling', 'lewis', 'arco', 'magneto'], SEC = ['revolver', 'mola', 'sinal'];
const VARIA = {rifle: 'pregos', smg: 'vespa', bacamarte: 'bomba', agulha: 'alavanca', gatling: 'lewis', arco: 'magneto'};
// Miras acopláveis. t: fator no tempo de mira; z: zoom da visão geral; pip: ampliações da lente, com imagem própria.
const MIRA = {
  ferro: {nome: 'Iron Sights', d: 'Alça com anel e massa luminosa. A mais rápida de erguer', t: .9},
  colimador: {nome: 'Brass Reflex', d: 'Ponto e anel luminosos, visão limpa em volta', t: 1, er: .165},
  galvanica: {nome: 'Galvanic Sight', d: 'Janela larga, retícula em V com marcas laterais', t: 1.03, er: .16},
  prisma: {nome: "Watchmaker's Prism", d: 'Amplia 2,5 vezes, com escala gravada no vidro', t: 1.16, er: .088, pip: [2.5]},
  luneta: {nome: 'Observatory Scope', d: 'Amplia 4 ou 8 vezes na roda do mouse, com telêmetro', t: 1.25, er: .076, pip: [4, 8]}
};
const MIRAS_DE = {rifle: ['colimador', 'galvanica', 'prisma', 'ferro'], smg: ['galvanica', 'colimador', 'ferro'], bacamarte: ['ferro', 'colimador'], agulha: ['luneta', 'prisma', 'ferro'], gatling: ['galvanica', 'prisma', 'ferro'], arco: ['prisma', 'galvanica', 'colimador', 'ferro'], pregos: ['galvanica', 'colimador', 'prisma', 'ferro'], vespa: ['ferro', 'colimador', 'galvanica'], bomba: ['ferro', 'colimador', 'galvanica'], alavanca: ['ferro', 'prisma', 'luneta', 'colimador'], magneto: ['prisma', 'luneta', 'colimador', 'ferro'], lewis: ['ferro', 'galvanica', 'prisma'], revolver: ['ferro'], mola: ['ferro'], sinal: ['ferro']};
const miraDe = (id, m) => MIRAS_DE[id] ? MIRAS_DE[id].includes(m) ? m : MIRAS_DE[id][0] : 'ferro';
const GRAN = {
  frag: {nome: 'Gear Grenade', d: 'Quica e explode em 2,5 s, com estilhaços em volta'},
  vapor: {nome: 'Steam Flask', d: 'Escalda a área por 5 s e tapa a visão dos inimigos'},
  mina: {nome: 'Clockwork Mine', d: 'Fica armada no chão e detona quando um inimigo passa'}
};
const VANT = {
  botas: {nome: 'Spring Boots', d: 'Corre 9% mais rápido e pula mais alto'},
  colete: {nome: 'Brass Breastplate', d: '25 pontos extras de vida'},
  maos: {nome: "Watchmaker's Hands", d: 'Recarrega e mira 35% mais rápido'},
  fuligem: {nome: 'Soot Cloak', d: 'Some do radar, da coruja e das sentinelas inimigas'},
  caldeira: {nome: 'Extra Boiler', d: 'Cada série de abates custa um abate a menos'},
  catador: {nome: 'Scavenger', d: 'Inimigos abatidos por você soltam munição e uma granada'}
};
const CLS_PADRAO = [
  {nome: 'Rifleman', hat: 'pith', p: 'rifle', s: 'revolver', g: 'frag', v: 'colete'},
  {nome: 'Scout', hat: 'aviator', p: 'smg', s: 'mola', g: 'vapor', v: 'botas'},
  {nome: 'Boilermaker', hat: 'welder', p: 'bacamarte', s: 'revolver', g: 'mina', v: 'fuligem'},
  {nome: 'Watchmaker', hat: 'top', p: 'agulha', s: 'mola', g: 'mina', v: 'maos'},
  {nome: 'Gunner', hat: 'bowler', p: 'gatling', s: 'revolver', g: 'frag', v: 'caldeira'},
  {nome: 'Galvanist', hat: 'galva', p: 'arco', s: 'mola', g: 'vapor', v: 'catador'}
];
const SER = {
  coruja: {n: 3, nome: 'Clockwork Owl', d: 'Mostra inimigos no radar por 25 s'},
  sentinela: {n: 4, nome: 'Clockwork Sentry', d: 'Torre automática por 45 s'},
  morteiro: {n: 5, nome: 'Mortar Barrage', d: 'Você marca três pontos no mapa'},
  zepelim: {n: 7, nome: 'War Zeppelin', d: 'Canhoneia do céu por 35 s'},
  colosso: {n: 9, nome: 'Steam Colossus', d: 'Você pilota a armadura por 40 s'},
  badalada: {n: 12, nome: 'Final Toll', d: 'O sino derruba todo o time inimigo'}
};
// Ícones das séries, no mesmo traço de estêncil.
const IC = {
  coruja: '<path d="M10 9c5 1 7 3 10 3s5-2 10-3c1 4 1 7 0 10 3 5 2 12-3 16l-7 3-7-3c-5-4-6-11-3-16-1-3-1-6 0-10z"/><circle cx="15" cy="18" r="4.3" fill="var(--f,#14171a)"/><circle cx="25" cy="18" r="4.3" fill="var(--f,#14171a)"/><circle cx="15" cy="18" r="1.8"/><circle cx="25" cy="18" r="1.8"/><path d="m18 22 2 4 2-4z" fill="var(--f,#14171a)"/>',
  sentinela: '<path d="M4 13h17v-3h9v12h-9v-2H4zM17 23h7l2 5 8 9h-5l-7-7v7h-4v-7l-7 7H6l9-9z"/><path d="M4 15.5h14v2H4z" fill="var(--f,#14171a)"/>',
  morteiro: '<path d="M27 4l7 7-3 1-13 13-5-5L26 7zM11 22l5 5-3 3-5-5zM6 27l5 5-6 3z"/><path d="M4 38h32v-2H4zM8 12l2 2-6 6-1-3zM16 5l2 2-6 5-1-2z"/>',
  zepelim: '<path d="M3 16c4-8 12-10 19-10 8 0 13 5 15 10-2 5-7 10-15 10-7 0-15-2-19-10zM14 28h12l-2 6h-8z"/><path d="M2 8l6 4v8l-6 4zM15 25h1v4h-1zm9 0h1v4h-1z"/><path d="M12 8c-3 5-3 11 0 16M24 7c3 6 3 12 0 18" stroke="var(--f,#14171a)" stroke-width="1.6" fill="none"/>',
  colosso: '<path d="M13 4h14l2 8h6v14h-5V17h-2v10h2l1 10h-8l-1-9h-4l-1 9H9l1-10h2V17h-2v9H5V12h6z"/><path d="M15 8h10v3H15z" fill="var(--f,#14171a)"/><circle cx="20" cy="20" r="4" fill="var(--f,#14171a)"/>',
  badalada: '<path d="M18 3h4v4c7 1 9 7 9 14 0 5 2 7 4 10H5c2-3 4-5 4-10C9 14 11 8 18 7z"/><circle cx="20" cy="35" r="3.6"/><path d="M10 26h20" stroke="var(--f,#14171a)" stroke-width="2"/>'
};
const icon = k => `<svg viewBox="0 0 40 40" fill="var(--i,#e8e6e1)" aria-hidden="true">${IC[k]}</svg>`;
