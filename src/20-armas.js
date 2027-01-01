
/* ═════════ Arsenal: dados ═════════ */
// dano [perto, longe], alcance [início, fim da queda], abertura em rad (quadril / mira), recuo em graus.
const W = {
  rifle: {nome: 'Mk. IV Steam Rifle', tipo: 'Fuzil automático', dano: [31, 22], alc: [24, 48], rpm: 620, pente: 30, res: 150, rec: 2.1, hip: .045, ads: .0011, tAds: .22, zoom: .76, kick: [.56, .2], vel: .96, auto: 1, som: 'rifle', eq: [68, 62, 70, 66]},
  smg: {nome: 'Hummingbird SMG', tipo: 'Automática leve', dano: [25, 14], alc: [11, 26], rpm: 900, pente: 36, res: 180, rec: 1.7, hip: .036, ads: .004, tAds: .16, zoom: .82, kick: [.4, .26], vel: 1.06, auto: 1, som: 'smg', eq: [48, 92, 34, 94]},
  bacamarte: {nome: 'Boiler Blunderbuss', tipo: 'Espingarda de dois canos', dano: [17, 4], alc: [6, 19], rpm: 105, pente: 6, res: 42, rec: 2.5, hip: .062, ads: .046, tAds: .22, zoom: .85, kick: [3.4, .8], vel: 1, bagos: 9, som: 'shot', eq: [96, 22, 16, 80]},
  agulha: {nome: 'Needle Rifle', tipo: 'Ferrolho, um tiro por abate', dano: [150, 130], alc: [60, 90], rpm: 46, pente: 5, res: 35, rec: 2.9, hip: .1, ads: 0, tAds: .27, zoom: .8, kick: [2.6, .5], vel: .92, som: 'sniper', eq: [99, 12, 100, 48]},
  gatling: {nome: 'Crank Gatling', tipo: 'Metralhadora pesada', dano: [29, 23], alc: [30, 60], rpm: 760, pente: 100, res: 200, rec: 4.3, hip: .055, ads: .005, tAds: .38, zoom: .8, kick: [.34, .24], vel: .82, auto: 1, giro: .38, som: 'gat', eq: [64, 82, 78, 26]},
  arco: {nome: 'Arc Carbine', tipo: 'Raio que salta entre inimigos', dano: [52, 38], alc: [20, 40], rpm: 190, pente: 12, res: 60, rec: 2.3, hip: .03, ads: .0005, tAds: .24, zoom: .76, kick: [1.2, .35], vel: .98, som: 'arc', arco: 1, cor: 0x80e8ff, eq: [82, 34, 58, 70]},
  revolver: {nome: 'Duchess Revolver', tipo: 'Revólver pesado', dano: [56, 32], alc: [14, 34], rpm: 190, pente: 6, res: 36, rec: 2, hip: .03, ads: .0008, tAds: .16, zoom: .84, kick: [2.2, .45], vel: 1.08, som: 'revolver', sec: 1, eq: [84, 30, 46, 96]},
  mola: {nome: 'Vapor Pistol', tipo: 'Pistola rápida, a gás comprimido', dano: [27, 17], alc: [12, 28], rpm: 430, pente: 16, res: 80, rec: 1.3, hip: .026, ads: .0015, tAds: .13, zoom: .86, kick: [.85, .25], vel: 1.1, som: 'pistol', sec: 1, eq: [44, 66, 34, 100]},
  // manivela: segundos da volta que rearma a arma depois de cada tiro; fura: atravessa os alvos; cor: luz do disparo.
  magneto: {nome: 'Magneto Rifle', tipo: 'Precisão, uma volta de manivela por tiro', dano: [130, 115], alc: [60, 95], rpm: 52, pente: 8, res: 40, rec: 2.6, hip: .055, ads: 0, tAds: .25, zoom: .78, kick: [2.4, .45], vel: .94, som: 'magneto', manivela: .74, fura: 1, cor: 0xff3a24, eq: [97, 14, 97, 54]},
  // Variantes. um: recarrega cartucho a cartucho (rec é o tempo de cada um); proj: dispara um projétil no lugar de bala.
  pregos: {nome: 'Auto Nailer', tipo: 'Fuzil de assalto a pregos', dano: [37, 30], alc: [30, 56], rpm: 470, pente: 24, res: 120, rec: 2.3, hip: .04, ads: .0008, tAds: .24, zoom: .76, kick: [.5, .15], vel: .95, auto: 1, som: 'prego', eq: [76, 48, 80, 60]},
  vespa: {nome: 'Wasp SMG', tipo: 'Tambor lateral, coice suave', dano: [33, 20], alc: [15, 34], rpm: 540, pente: 32, res: 160, rec: 2, hip: .032, ads: .003, tAds: .19, zoom: .8, kick: [.34, .14], vel: 1.02, auto: 1, som: 'vespa', eq: [60, 56, 48, 82]},
  bomba: {nome: 'Stoker Shotgun', tipo: 'Ação por bomba, sete cartuchos', dano: [22, 6], alc: [9, 25], rpm: 70, pente: 7, res: 42, rec: .52, um: 1, hip: .047, ads: .03, tAds: .23, zoom: .84, kick: [2.9, .6], vel: .98, bagos: 8, som: 'bombeio', eq: [90, 16, 28, 74]},
  alavanca: {nome: 'Swallow Repeater', tipo: 'Ação por alavanca, tiro rápido', dano: [84, 68], alc: [45, 85], rpm: 108, pente: 10, res: 50, rec: .46, um: 1, hip: .06, ads: 0, tAds: .23, zoom: .78, kick: [1.7, .4], vel: .98, som: 'alav', eq: [84, 32, 90, 68]},
  lewis: {nome: 'Skillet Machine Gun', tipo: 'Pesada portátil, prato de 47', dano: [33, 26], alc: [32, 62], rpm: 540, pente: 47, res: 188, rec: 3.3, hip: .05, ads: .0035, tAds: .33, zoom: .8, kick: [.46, .2], vel: .88, auto: 1, som: 'lewis', eq: [70, 56, 84, 42]},
  sinal: {nome: 'Flare Pistol', tipo: 'Um tiro, põe fogo no alvo', dano: [45, 45], alc: [90, 100], rpm: 60, pente: 1, res: 10, rec: 1.5, hip: .012, ads: 0, tAds: .16, zoom: .86, kick: [3, .6], vel: 1.06, proj: 1, som: 'sinal', sec: 1, eq: [92, 8, 40, 94]},
  colosso: {nome: 'Colossus Cannons', tipo: 'Gatling dupla', dano: [38, 30], alc: [40, 70], rpm: 900, pente: 999, res: 0, rec: 0, hip: .022, ads: .012, tAds: .2, zoom: .85, kick: [.16, .16], vel: .74, auto: 1, giro: .25, som: 'gat', eq: [0, 0, 0, 0]}
};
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

/* ═════════ Arsenal: modelos ═════════
   Punho na origem, cano para −z. Peças: p corpo, i mira de ferro, m pente, g peça giratória, b ferrolho, k canos basculantes.
   gp/bp: onde ficam g e b; mp: ponto do pente que a mão segura; rail: [altura, z] do trilho de mira. */
function alca(p, y0, y, z) { // alça de mira: base serrilhada, orelhas, anel e botão de regulagem
  const h = y - y0; p.rb(.032, .01, .036, 'gun', 0, y0 + .004, z).rb(.02, h * .5, .012, 'gun', 0, y0 + h * .3, z); for (const s of [-1, 1]) p.rb(.0042, h + .012, .018, 'gun', s * .0165, y0 + h * .5 + .004, z, 0, 0, -s * .1).sph(.0022, 'teal', s * .0158, y + .003, z + .0095, 1, 1, .6, 8).cyl(.0055, .0055, .007, 'brass', s * .0195, y0 + .006, z, 'x', 14);
  p.tor(.0098, .0021, 'brass', 0, y, z, 'z', TAU, 28).gear(.0085, 12, .005, 'brass', .025, y0 + .006, z, 'x', .3); for (let k = 0; k < 6; k++) p.box(.03, .0016, .0018, 'steel', 0, y0 + .0095, z - .014 + k * .0056);
}
function massa(p, y0, y, z) { // massa de mira: capuz com fendas e poste afilado de ponta luminosa
  const h = y - y0; p.rb(.018, .012, .03, 'gun', 0, y0 + .003, z).cyl(.0011, .0022, h, 'steel', 0, y - h / 2, z, 'y', 8).sph(.0018, 'ember', 0, y - .0004, z + .0006, 1, 1, 1, 8).tor(.0125, .0017, 'gun', 0, y, z, 'z', TAU, 26).tor(.0125, .0011, 'brass', 0, y, z + .008, 'z', TAU, 26); for (const s of [-1, 1]) p.box(.002, h - .01, .012, 'gun', s * .0095, y0 + (h - .01) / 2, z, 0, 0, -s * .12);
}
function ferradura(p, x, y, z, R, r, l, e, s) { // ímã em U no plano yz, curva para a frente e polos de aço para trás
  const f = new THREE.Shape(); f.moveTo(-l, R); f.lineTo(0, R); f.absarc(0, 0, R, PI / 2, -PI / 2, true); f.lineTo(-l, -R); f.lineTo(-l, -r); f.lineTo(0, -r); f.absarc(0, 0, r, -PI / 2, PI / 2, false); f.lineTo(-l, r); f.closePath();
  const g = new THREE.ExtrudeGeometry(f, {depth: e - .003, bevelEnabled: true, bevelThickness: .0015, bevelSize: .0015, bevelSegments: 1, curveSegments: sg(16, 8)}); g.translate(0, 0, -(e - .003) / 2); g.rotateY(PI / 2); p.add(g, s, x, y, z); for (const k of [-1, 1]) p.rb(e * 1.06, R - r + .003, .016, 'steel', x, y + k * (R + r) / 2, z + l + .007);
}
const GUN = {
  rifle() {
    const p = new Painter(), i = new Painter(), b = new Painter();
    p.rb(.058, .088, .3, 'brass', 0, .024, -.09).rb(.046, .026, .34, 'gun', 0, .078, -.1).rb(.062, .03, .12, 'brassD', 0, -.012, -.1).rb(.05, .05, .008, 'brassD', 0, .02, .062); for (let k = 0; k < 12; k++) p.box(.036, .005, .009, 'gun', 0, .093, .04 - k * .024);
    p.cyl(.0135, .0135, .44, 'gun', 0, .05, -.45, 'z').cyl(.021, .021, .05, 'brass', 0, .05, -.66, 'z').cyl(.017, .023, .035, 'gun', 0, .05, -.695, 'z'); for (let k = 0; k < 6; k++) p.box(.004, .004, .03, 'soot', Math.sin(k * 1.047) * .0205, .05 + Math.cos(k * 1.047) * .0205, -.66);
    for (let k = 0; k < 7; k++) p.cyl(.027, .027, .007, k % 3 ? 'copper' : 'brass', 0, .05, -.45 - k * .024, 'z', 18);
    p.rb(.048, .05, .19, 'wood', 0, .026, -.325).rb(.052, .012, .2, 'brassD', 0, .004, -.325); for (let k = 0; k < 4; k++) for (const x of [-.0245, .0245]) p.rb(.003, .012, .028, 'soot', x, .032, -.262 - k * .042);
    p.rb(.036, .11, .048, 'wood', 0, -.07, .03, .32).rb(.044, .1, .2, 'wood', 0, -.008, .2, -.1).rb(.046, .124, .022, 'brass', 0, -.02, .305, -.1).cyl(.017, .02, .1, 'gun', 0, .03, .1, 'z');
    p.tor(.03, .0045, 'brass', 0, -.045, -.04, 'x', TAU, 18).box(.006, .028, .008, 'gun', 0, -.036, -.03, .3);
    p.cyl(.019, .019, .19, 'copper', -.046, .024, -.15, 'z', 18).dome(.019, 'brass', -.046, .024, -.245, .8, -PI / 2).dome(.019, 'brass', -.046, .024, -.055, .8, PI / 2); for (const z of [-.09, -.15, -.21]) p.tor(.0205, .0028, 'brass', -.046, .024, z, 'z', TAU, 16);
    p.tube([[-.046, .024, -.255], [-.046, .03, -.28], [-.03, .05, -.31], [-.012, .052, -.35]], .0055, 'copper').tube([[.03, .05, .02], [.046, .058, -.05], [.046, .056, -.2], [.02, .05, -.29]], .005, 'copper');
    for (const z of [.02, -.06, -.14, -.21]) for (const x of [-.03, .03]) p.sph(.0045, 'brassD', x, .056, z, 1, 1, 1, 7); p.box(.004, .02, .09, 'soot', -.0288, .055, -.005).dial(.018, -.036, .092, .035, -.5, -.28);
    b.rb(.007, .014, .03, 'steel', -.031, 0, 0).cyl(.0045, .0045, .024, 'steel', -.046, 0, 0, 'x').sph(.0088, 'brass', -.061, 0, 0);
    alca(i, .096, .13, -.02); massa(i, .07, .13, -.655);
    const m = new Painter(); for (let k = 0; k < 6; k++) m.rb(.03, .034, .052, k == 5 ? 'brass' : 'gun', 0, -.04 - k * .026, -.135 - k * k * .0016, k * .055).box(.032, .004, .044, 'brassD', 0, -.052 - k * .026, -.135 - k * k * .0016, k * .055);
    const g = new Painter(); g.gear(.026, 12, .009, 'steel', 0, 0, 0, 'x', .3, 4).cyl(.006, .006, .016, 'brass', 0, 0, 0, 'x');
    return {p, i, m, g, b, gp: [.037, .028, -.1], bp: [0, .055, -.035], bz: .065, bk: [-.061, 0, 0], mp: [0, -.12, -.14], ax: 'x', dial: [.018, -.036, .092, .035, -.5, -.28], muz: [0, .05, -.72], sight: .13, sz: -.02, rail: [.096, -.09], left: [0, -.006, -.33], z: 0};
  },
  smg() {
    const p = new Painter(), i = new Painter(), b = new Painter();
    p.cyl(.03, .03, .27, 'brass', 0, .042, -.08, 'z', 22).cyl(.033, .033, .02, 'brassD', 0, .042, .05, 'z', 22).cyl(.033, .033, .02, 'brassD', 0, .042, -.2, 'z', 22).rb(.036, .046, .2, 'gun', 0, .006, -.06).box(.012, .008, .13, 'soot', 0, .07, -.09).rb(.022, .009, .05, 'gun', 0, .075, .02).rb(.022, .009, .05, 'gun', 0, .075, -.185);
    p.cyl(.011, .011, .24, 'gun', 0, .042, -.32, 'z').cyl(.024, .024, .16, 'copper', 0, .042, -.29, 'z', 18, true); for (let k = 0; k < 4; k++) for (let j = 0; j < 6; j++) p.sph(.0055, 'soot', Math.sin(j * 1.047) * .0235, .042 + Math.cos(j * 1.047) * .0235, -.235 - k * .036, 1, 1, 1, 6);
    p.cyl(.022, .016, .03, 'brass', 0, .042, -.45, 'z'); p.rb(.034, .1, .044, 'wood', 0, -.065, .03, .3).rb(.032, .08, .036, 'wood', 0, -.04, -.2, -.1).tor(.027, .004, 'brass', 0, -.03, -.035, 'x', TAU, 16).box(.005, .024, .007, 'gun', 0, -.022, -.03, .3);
    p.tube([[0, .06, .06], [0, .062, .16], [0, .05, .27], [0, -.02, .29], [0, -.06, .27], [0, -.045, .15], [0, -.03, .07]], .006, 'steel', 26).tube([[-.02, .06, .04], [-.045, .07, -.02], [-.045, .066, -.12], [-.016, .058, -.2]], .0055, 'copper'); p.dial(.016, -.03, .08, .045, -.5, -.28);
    b.rb(.007, .012, .026, 'steel', -.003, 0, 0).cyl(.005, .005, .02, 'steel', -.014, 0, 0, 'x').sph(.0085, 'brass', -.026, 0, 0);
    alca(i, .08, .11, .02); massa(i, .064, .11, -.41);
    const m = new Painter(); m.cyl(.055, .055, .036, 'gun', 0, -.045, -.115, 'z', 26).cyl(.045, .045, .042, 'brass', 0, -.045, -.115, 'z', 22).gear(.032, 10, .046, 'copper', 0, -.045, -.115, 'z', .3, 5).box(.024, .05, .03, 'gun', 0, .004, -.115); for (let k = 0; k < 8; k++) m.sph(.0035, 'steel', Math.sin(k * .785) * .05, -.045 + Math.cos(k * .785) * .05, -.096, 1, 1, 1, 6);
    const g = new Painter(); g.gear(.022, 10, .008, 'steel', 0, 0, 0, 'x', .3, 4);
    return {p, i, m, g, b, gp: [.033, .042, -.05], bp: [-.028, .05, -.13], bz: .07, bk: [-.026, 0, 0], mp: [-.035, -.06, -.11], out: [-.1, -.34, .08], ax: 'x', dial: [.016, -.03, .08, .045, -.5, -.28], muz: [0, .042, -.47], sight: .11, sz: .02, rail: [.08, -.02], left: [0, -.045, -.2], pose: 'V', z: 0};
  },
  bacamarte() {
    const p = new Painter(), i = new Painter(), k = new Painter(), b = new Painter(), bell = [[.0165, 0], [.0165, .3], [.02, .38], [.031, .45], [.047, .5], [.049, .505], [.044, .505], [.028, .46], [.014, .4]], H = [0, .004, -.175]; // k: relativo à dobradiça
    k.push(-H[0], -H[1], -H[2]); for (const x of [-.027, .027]) { k.lathe(bell, 'brass', x, .05, -.18, '-z', 22).cyl(.02, .02, .012, 'gun', x, .05, -.3, 'z').cyl(.02, .02, .012, 'gun', x, .05, -.42, 'z').cyl(.0135, .0135, .006, 'soot', x, .05, -.178, 'z', 14); for (let j = 0; j < 10; j++) k.sph(.0028, 'brassD', x + Math.cos(j * .628) * .045, .05 + Math.sin(j * .628) * .045, -.682, 1, 1, 1, 5); }
    k.rb(.058, .045, .22, 'wood', 0, .008, -.32).rb(.062, .012, .23, 'brassD', 0, -.016, -.32).box(.006, .008, .3, 'gun', 0, .07, -.33); for (let j = 0; j < 5; j++) k.rb(.0605, .006, .008, 'soot', 0, .012, -.24 - j * .036); k.box(.003, .024, .006, 'brass', 0, .083, -.655).sph(.0052, 'ember', 0, .097, -.655, 1, 1, 1, 10).tor(.012, .0016, 'brass', 0, .097, -.655, 'z', TAU, 22).pop();
    p.rb(.075, .08, .17, 'gun', 0, .022, -.085).rb(.079, .03, .09, 'brass', 0, .035, -.09).cyl(.011, .011, .08, 'steel', 0, .004, -.172, 'x', 14).rb(.04, .1, .05, 'wood', 0, -.055, .04, .5).rb(.046, .1, .25, 'wood', 0, -.028, .19, -.18).rb(.048, .13, .022, 'copper', 0, -.062, .315, -.18);
    b.push(0, 0, 0); for (const x of [-.027, .027]) b.rb(.008, .024, .012, 'steel', x, .008, 0, .4).rb(.009, .006, .013, 'brass', x, .02, .007, .4); b.pop(); p.gear(.03, 14, .006, 'brassD', -.04, .03, -.05, 'x', .3, 5);
    p.tor(.03, .005, 'brass', 0, -.034, -.03, 'x', TAU, 16).sph(.034, 'copper', -.055, .03, -.12, 1, 1, 1.15).tor(.035, .004, 'brass', -.055, .03, -.12, 'x', TAU, 20).dial(.018, -.052, .078, .0, -.5, -.28);
    i.rb(.03, .012, .022, 'gun', 0, .066, -.03); for (const s of [-1, 1]) i.rb(.007, .034, .01, 'gun', s * .0125, .083, -.03).sph(.0024, 'teal', s * .0125, .094, -.0245, 1, 1, .6, 8); i.gear(.009, 12, .005, 'brass', .02, .07, -.03, 'x', .3);
    const g = new Painter(); g.gear(.026, 9, .012, 'brass', 0, 0, 0, 'x', .3, 4);
    const m = new Painter(); for (const x of [-.027, .027]) m.cyl(.0128, .0128, .05, 'red', x, 0, 0, 'z', 12).cyl(.0145, .0145, .016, 'brass', x, 0, .03, 'z', 12);
    return {p, i, m, g, k, b, H, gp: [.043, .02, -.08], bp: [0, .062, .03], bz: 0, mp: [0, .02, .03], mo: [0, .05, -.15], ax: 'x', dial: [.018, -.052, .078, .0, -.5, -.28], muz: [0, .05, -.7], sight: .097, sz: -.03, rail: [.064, -.06], left: [0, -.024, -.32], z: 0};
  },
  agulha() {
    const p = new Painter(), i = new Painter(), b = new Painter();
    p.rb(.05, .075, .3, 'gun', 0, .018, -.09).rb(.054, .04, .16, 'brass', 0, .024, -.12).cyl(.0125, .0155, .74, 'steel', 0, .04, -.6, 'z', 18).cyl(.019, .019, .06, 'brass', 0, .04, -.98, 'z').cyl(.023, .019, .03, 'gun', 0, .04, -1.02, 'z').rb(.024, .012, .24, 'gun', 0, .062, -.09).box(.03, .022, .11, 'soot', .012, .046, -.02);
    p.rb(.046, .05, .36, 'wood', 0, .006, -.4).rb(.05, .02, .03, 'brass', 0, .02, -.56).rb(.038, .105, .05, 'wood', 0, -.07, .035, .4).rb(.044, .1, .24, 'wood', 0, -.02, .2, -.08).rb(.03, .03, .13, 'leather', 0, .045, .2, -.04).rb(.048, .135, .02, 'brass', 0, -.03, .322, -.08); for (let k = 0; k < 6; k++) p.box(.004, .012, .024, 'soot', -.0232, .012, -.28 - k * .04);
    p.tor(.028, .0045, 'brass', 0, -.04, -.035, 'x', TAU, 18).cyl(.016, .016, .16, 'copper', -.038, .012, -.2, 'z', 16).dome(.016, 'brass', -.038, .012, -.28, 1, -PI / 2).dome(.016, 'brass', -.038, .012, -.12, 1, PI / 2).tube([[-.038, .012, -.29], [-.036, .02, -.32], [-.016, .04, -.36]], .005, 'copper').dial(.016, -.035, .058, .035, -.5, -.28);
    for (let k = 0; k < 5; k++) p.tor(.018, .003, 'copper', 0, .04, -.62 - k * .03, 'z', TAU, 16); for (const s of [-1, 1]) p.cyl(.005, .005, .2, 'gun', s * .018, .008, -.68, 'z', 8);
    alca(i, .068, .1, -.1); massa(i, .052, .1, -.95);
    const m = new Painter(); m.rb(.03, .06, .08, 'gun', 0, -.045, -.12).rb(.034, .012, .084, 'brass', 0, -.075, -.12).rb(.032, .006, .06, 'brassD', 0, -.03, -.12);
    const g = new Painter(); g.cyl(.0095, .0095, .11, 'steel', 0, 0, -.03, 'z', 12).cyl(.006, .006, .05, 'steel', .026, -.004, .012, 'x').sph(.0125, 'brass', .054, -.008, .012).cyl(.011, .009, .016, 'brass', 0, 0, .03, 'z', 12); b.sph(.0005, 'gun', 0, 0, 0, 1, 1, 1, 4);
    return {p, i, m, g, b, gp: [.012, .046, .02], bp: [0, 0, 0], bz: 0, bk: [.054, -.008, .012], mp: [0, -.085, -.12], ax: 'bolt', dial: [.016, -.035, .058, .035, -.5, -.28], muz: [0, .04, -1.04], sight: .1, sz: -.1, rail: [.068, -.09], left: [0, -.022, -.4], z: .04};
  },
  gatling() {
    const p = new Painter(), i = new Painter(), b = new Painter();
    p.cyl(.062, .062, .2, 'brass', 0, .03, -.1, 'z', 26).cyl(.067, .067, .022, 'brassD', 0, .03, -.01, 'z', 26).cyl(.067, .067, .022, 'brassD', 0, .03, -.19, 'z', 26).dome(.06, 'copper', 0, .03, 0, .5, PI / 2); for (let k = 0; k < 10; k++) p.sph(.006, 'steel', Math.sin(k * .628) * .058, .03 + Math.cos(k * .628) * .058, .004, 1, 1, 1, 7);
    p.rb(.036, .1, .046, 'wood', 0, -.085, .05, .3).tor(.03, .005, 'brass', 0, -.05, .0, 'x', TAU, 16).cyl(.014, .017, .095, 'wood', -.012, -.082, -.31, 'y', 16).cyl(.019, .019, .01, 'brass', -.012, -.036, -.31, 'y', 16).cyl(.0195, .0195, .012, 'brass', -.012, -.132, -.31, 'y', 16);
    p.rb(.03, .05, .1, 'gun', -.07, .04, -.1).tube([[.05, .07, 0], [.075, .066, -.04], [.075, .02, -.16], [.05, .0, -.2]], .008, 'copper').tube([[.03, .08, .0], [.05, .09, -.05], [.05, .085, -.15], [.03, .08, -.2]], .006, 'copper').rb(.03, .012, .17, 'gun', 0, .094, -.09);
    p.cyl(.05, .05, .02, 'gun', 0, .03, -.6, 'z', 24).tor(.05, .006, 'brass', 0, .03, -.6, 'z', TAU, 26).rb(.02, .02, .4, 'gun', 0, -.028, -.4).dial(.02, -.05, .096, .015, -.5, -.28);
    b.cyl(.026, .026, .012, 'brass', 0, 0, 0, 'x', 20).gear(.03, 16, .006, 'copper', .008, 0, 0, 'x', .3, 5).rb(.008, .062, .012, 'steel', .016, .026, 0).cyl(.0085, .0085, .036, 'wood', .036, .052, 0, 'x', 12).sph(.0095, 'brass', .056, .052, 0);
    alca(i, .1, .134, -.03); massa(i, .082, .134, -.6);
    const m = new Painter(); m.cyl(.07, .07, .075, 'copper', -.1, -.045, -.1, 'z', 24).cyl(.074, .074, .012, 'brass', -.1, -.045, -.065, 'z', 24).cyl(.074, .074, .012, 'brass', -.1, -.045, -.135, 'z', 24).gear(.045, 10, .014, 'brassD', -.1, -.045, -.056, 'z', .3, 5).box(.05, .03, .05, 'brass', -.06, .01, -.1, 0, 0, .7);
    const g = new Painter(); for (let k = 0; k < 6; k++) g.cyl(.0105, .0105, .46, 'gun', Math.sin(k * 1.047) * .03, Math.cos(k * 1.047) * .03, -.4, 'z', 12); for (const z of [-.24, -.42, -.56]) g.cyl(.045, .045, .014, 'brass', 0, 0, z, 'z', 20); g.cyl(.012, .012, .46, 'steel', 0, 0, -.4, 'z');
    return {p, i, m, g, b, gp: [0, .03, 0], bp: [.062, .03, -.05], bz: 0, bk: [.045, .052, 0], mp: [-.15, -.07, -.09], out: [-.2, -.3, .1], ax: 'z', dial: [.02, -.05, .096, .015, -.5, -.28], muz: [0, .06, -.66], sight: .134, sz: -.03, rail: [.1, -.07], left: [-.012, -.08, -.31], pose: 'V', z: -.02, y: -.02};
  },
  arco() {
    const p = new Painter(), i = new Painter(), b = new Painter();
    p.rb(.056, .08, .24, 'gun', 0, .018, -.07).rb(.06, .03, .14, 'brass', 0, .036, -.07).rb(.036, .105, .046, 'wood', 0, -.068, .03, .3).rb(.042, .09, .2, 'wood', 0, -.006, .18, -.1).rb(.044, .115, .02, 'brass', 0, -.018, .285, -.1).tor(.029, .0045, 'brass', 0, -.042, -.035, 'x', TAU, 16).rb(.026, .01, .2, 'gun', 0, .063, -.07);
    p.cyl(.02, .02, .2, 'arc', 0, .05, -.3, 'z', 16).cyl(.032, .032, .03, 'brass', 0, .05, -.2, 'z', 20).cyl(.03, .03, .024, 'brass', 0, .05, -.405, 'z', 20); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; p.cyl(.0045, .0045, .2, 'copper', Math.sin(a) * .028, .05 + Math.cos(a) * .028, -.3, 'z', 8); }
    for (let k = 0; k < 6; k++) p.tor(.027 - k * .002, .0045, 'copper', 0, .05, -.43 - k * .018, 'z', TAU, 20); p.cyl(.008, .01, .15, 'steel', 0, .05, -.48, 'z').sph(.017, 'brass', 0, .05, -.57).sph(.009, 'arc', 0, .05, -.59);
    p.rb(.04, .04, .12, 'wood', 0, .006, -.29); for (const z of [-.105, -.15]) p.cyl(.0085, .0085, .03, 'enamel', -.036, .05, z).sph(.008, 'arc', -.036, .069, z, 1, 1, 1, 10); p.tube([[-.036, .07, -.15], [-.036, .08, -.17], [-.026, .082, -.19], [-.01, .078, -.205]], .003, 'copper').dial(.016, .034, .07, .04, -.5, .28);
    b.rb(.006, .012, .03, 'steel', .031, 0, 0).cyl(.0042, .0042, .02, 'steel', .044, 0, 0, 'x').sph(.0085, 'enamel', .057, 0, 0);
    alca(i, .068, .1, 0); massa(i, .08, .1, -.41);
    const m = new Painter(); m.cyl(.021, .021, .09, 'copper', 0, -.06, -.12, 'y', 16).cyl(.024, .024, .014, 'brass', 0, -.108, -.12, 'y', 16).cyl(.0215, .0215, .03, 'arc', 0, -.075, -.12, 'y', 16); for (let k = 0; k < 4; k++) m.cyl(.0024, .0024, .034, 'brass', Math.cos(k * 1.57 + .78) * .023, -.075, -.12 + Math.sin(k * 1.57 + .78) * .023, 'y', 6);
    const g = new Painter(); g.gear(.026, 14, .01, 'brass', 0, 0, 0, 'x', .3, 5);
    return {p, i, m, g, b, gp: [.036, .02, -.06], bp: [0, .045, 0], bz: .05, bk: [.057, 0, 0], mp: [0, -.1, -.12], ax: 'x', dial: [.016, .034, .07, .04, -.5, .28], muz: [0, .05, -.61], sight: .1, sz: 0, rail: [.068, -.06], left: [0, -.018, -.3], z: 0};
  },
  revolver() {
    const p = new Painter(), i = new Painter(), b = new Painter();
    p.rb(.024, .02, .13, 'brass', 0, .078, -.045).rb(.028, .05, .03, 'brass', 0, .044, .012).rb(.028, .05, .02, 'brass', 0, .044, -.096).rb(.024, .012, .12, 'brass', 0, .016, -.045).cyl(.012, .013, .2, 'steel', 0, .06, -.21, 'z').rb(.01, .014, .2, 'steel', 0, .08, -.21).cyl(.008, .008, .15, 'copper', 0, .034, -.185, 'z').cyl(.016, .016, .02, 'brass', 0, .06, -.31, 'z'); for (let k = 0; k < 5; k++) p.rb(.0106, .006, .014, 'soot', 0, .081, -.14 - k * .032);
    p.rb(.032, .11, .046, 'wood', 0, -.045, .035, .36).rb(.034, .014, .05, 'brass', 0, -.098, .056, .36).tor(.024, .0038, 'brass', 0, -.016, -.035, 'x', TAU, 16).box(.005, .022, .006, 'gun', 0, -.01, -.03, .3).gear(.012, 10, .032, 'copper', 0, -.04, .035, 'x', .3); b.rb(.009, .034, .014, 'steel', 0, .014, .004, .5).rb(.012, .006, .014, 'brassD', 0, .031, .014, .5);
    for (const s of [-1, 1]) i.rb(.0045, .014, .01, 'gun', s * .0065, .096, .005).sph(.0018, 'teal', s * .0065, .099, .0105, 1, 1, .6, 8); i.rb(.02, .006, .016, 'gun', 0, .09, .004).cyl(.0035, .0035, .006, 'brass', .012, .091, .004, 'x', 10).box(.0032, .018, .02, 'steel', 0, .093, -.3).sph(.0024, 'ember', 0, .101, -.291, 1, 1, 1, 8);
    const g = new Painter(); g.cyl(.026, .026, .052, 'steel', 0, 0, 0, 'z', 20); for (let k = 0; k < 6; k++) g.cyl(.0065, .0065, .054, 'brassD', Math.sin(k * 1.047) * .017, Math.cos(k * 1.047) * .017, 0, 'z', 8).cyl(.006, .006, .06, 'brass', Math.sin(k * 1.047 + .52) * .025, Math.cos(k * 1.047 + .52) * .025, 0, 'z', 6);
    const m = new Painter(); m.cyl(.017, .017, .012, 'gun', 0, 0, .02, 'z', 16).cyl(.008, .008, .02, 'brass', 0, 0, .034, 'z', 12); for (let k = 0; k < 6; k++) m.cyl(.006, .006, .034, 'brass', Math.sin(k * 1.047) * .017, Math.cos(k * 1.047) * .017, 0, 'z', 8).cyl(.002, .0055, .01, 'copper', Math.sin(k * 1.047) * .017, Math.cos(k * 1.047) * .017, -.022, 'z', 8);
    return {p, i, m, g, b, gp: [0, .045, -.05], bp: [0, .066, .026], bz: 0, mp: [0, 0, .045], mo: [-.036, .034, .02], ax: 'zs', dial: null, muz: [0, .06, -.33], sight: .101, sz: .005, rail: [.09, 0], left: [-.012, -.055, .03], pose: 'P', z: -.1};
  },
  mola() { // pistola a gás: três garrafas de pressão penduradas sob o cano, ligadas por mangueiras à câmara de latão
    const p = new Painter(), i = new Painter(), b = new Painter();
    const silh = (pts, e, s) => { const f = new THREE.Shape(); pts.forEach(([q, y], k) => k ? f.lineTo(q, y) : f.moveTo(q, y)); f.closePath(); const g = new THREE.ExtrudeGeometry(f, {depth: e, bevelEnabled: true, bevelThickness: .0016, bevelSize: .0016, bevelSegments: 1}); g.translate(0, 0, -e / 2); g.rotateY(PI / 2); p.add(g, s, 0, 0, 0); };
    // armação em chapa de bronze escuro, com a traseira inclinada
    silh([[-.052, .036], [-.034, .069], [.066, .069], [.082, .056], [.082, .018], [.066, .0], [.012, .0], [-.004, .012], [-.034, .012]], .029, 'bronze');
    for (const s of [-1, 1]) { p.rb(.0028, .017, .064, 'brassD', s * .0162, .054, -.012, 0, 0, 0, .0012); for (let k = 0; k < 6; k++) p.box(.0036, .011, .0026, 'soot', s * .0166, .054, .008 - k * .0068, .35); p.paraf(.0036, s * .0162, .022, .016, s > 0 ? 'x' : '-x', 'latao').paraf(.0036, s * .0162, .016, -.056, s > 0 ? 'x' : '-x', 'latao').paraf(.0028, s * .0162, .06, -.056, s > 0 ? 'x' : '-x', 'latao'); }
    p.push(0, .0528, .0452, -.5).rb(.0175, .0235, .0028, 'latao', 0, 0, .0006, 0, 0, 0, .0011).gear(.0064, 10, .0022, 'cobre', 0, 0, .0028, 'z', .36); for (const q of [-1, 1]) p.paraf(.0019, 0, q * .0088, .002, 'z', 'steel'); p.pop();
    // câmara redonda de latão, com flanges aparafusados
    p.cyl(.0285, .0285, .037, 'latao', 0, .04, -.098, 'x', 30); for (const s of [-1, 1]) { p.cyl(.031, .031, .0045, 'bronze', s * .0165, .04, -.098, 'x', 30).cyl(.019, .021, .006, 'latao', s * .021, .04, -.098, 'x', 26); for (let k = 0; k < 8; k++) { const q = k / 8 * TAU + .39; p.sph(.0021, 'steel', s * .0192, .04 + Math.sin(q) * .0258, -.098 + Math.cos(q) * .0258, 1, 1, 1, 7); } }
    p.gear(.0145, 12, .0045, 'cobre', .0262, .04, -.098, 'x', .34, 5).cyl(.0045, .0045, .009, 'steel', .0285, .04, -.098, 'x', 10); // lado direito: engrenagem do regulador
    // cano com aletas e boca em sino
    p.cyl(.0092, .0092, .2, 'latao', 0, .058, -.216, 'z', 18).cyl(.0125, .0125, .02, 'bronze', 0, .058, -.134, 'z', 18); for (let k = 0; k < 5; k++) p.cyl(.0135, .0135, .0026, 'cobre', 0, .058, -.15 - k * .0062, 'z', 20);
    p.lathe([[.0092, 0], [.0125, .002], [.0125, .012], [.0108, .014], [.0108, .02], [.0142, .031], [.0142, .035], [.0072, .035], [.0062, .028]], 'latao', 0, .058, -.3, '-z', 22);
    // ponte superior com trilho e montante da frente
    p.rb(.019, .0085, .212, 'bronze', 0, .0775, -.176, 0, 0, 0, .0018); for (let k = 0; k < 11; k++) p.box(.0205, .003, .005, 'soot', 0, .0815, -.09 - k * .0165);
    p.rb(.0225, .062, .0125, 'bronze', 0, .049, -.279, -.10, 0, 0, .002).rb(.0245, .013, .017, 'latao', 0, .058, -.2805, 0, 0, 0, .002); for (const s of [-1, 1]) p.paraf(.0026, s * .0113, .073, -.277, s > 0 ? 'x' : '-x', 'latao').paraf(.0026, s * .0113, .027, -.281, s > 0 ? 'x' : '-x', 'latao');
    p.rb(.017, .0075, .158, 'latao', 0, .0345, -.202, 0, 0, 0, .0018); for (const z of [-.15, -.196, -.242]) p.cyl(.0102, .0102, .007, 'bronze', 0, .0305, z, 'y', 14); // tubo-mestre onde as garrafas encaixam
    // mangueiras de latão, uma para cada garrafa, em arcos de tamanhos diferentes
    const hz = [-.15, -.196, -.242]; hz.forEach((z, k) => { const x = -.0205 - k * .0036, y0 = .053 - k * .0125, baixo = -.012 - k * .017; p.tube([[-.02, y0, -.108], [x, y0 + .001, -.124 - k * .004], [x - .003, (y0 + baixo) / 2 + .012, z + .012 - k * .001], [x - .001, baixo * .55 + .008, z - .012], [-.0145, .021, z - .0105], [-.008, .0315, z - .006]], .0029, 'latao', 26, 7).cyl(.0046, .0046, .0065, 'bronze', -.0215, y0, -.1085, 'z', 10); });
    // guarda-mato, gatilho e cabo com tiras de couro
    p.tube([[0, .003, -.064], [0, -.016, -.069], [0, -.0315, -.052], [0, -.033, -.028], [0, -.022, -.006], [0, -.012, .0]], .0034, 'bronze', 20, 7).box(.0065, .021, .006, 'latao', 0, -.009, -.034, .28);
    p.push(0, -.044, .0215, .3); p.rb(.0255, .098, .04, 'bronze', 0, .003, 0, 0, 0, 0, .008); for (let k = 0; k < 8; k++) p.rb(.0315 - Math.abs(k - 3) * .0004, .0112, .0465 + Math.sin(k * 1.7) * .0012, 'leatherR', 0, .035 - k * .0103, 0, (k % 2 ? .13 : -.10), 0, (k % 3 - 1) * .05, .0042); for (const s of [-1, 1]) for (const q of [-1, 1]) p.rb(.0026, .07, .0072, 'leatherR', s * .0158, 0, 0, q * .5, 0, 0, .0012);
    p.rb(.031, .0125, .049, 'gun', 0, -.0515, .001, 0, 0, 0, .004).cyl(.0062, .0062, .034, 'latao', 0, -.0515, .012, 'x', 14).pop();
    // ferrolho de topo com serrilhado e apito de escape atrás
    b.rb(.0245, .0145, .083, 'gun', 0, 0, 0, 0, 0, 0, .003).rb(.0265, .004, .075, 'bronze', 0, -.0062, 0, 0, 0, 0, .0012); for (let k = 0; k < 7; k++) b.box(.0256, .0105, .0024, 'soot', 0, .001, .036 - k * .0056); b.box(.0256, .006, .022, 'soot', .0006, .0022, -.022);
    b.push(0, -.0035, .0375, 1.42); b.cyl(.0052, .0062, .012, 'latao', 0, .004, 0, 'y', 14).cyl(.0068, .0068, .0035, 'bronze', 0, .0105, 0, 'y', 14).cyl(.0046, .0046, .0105, 'latao', 0, .0165, 0, 'y', 14).cyl(.0034, .0034, .001, 'soot', 0, .0221, 0, 'y', 10).pop(); b.cyl(.003, .003, .014, 'steel', -.0165, -.003, .01, 'x', 8).sph(.0052, 'latao', -.0245, -.003, .01, 1, 1, 1, 12);
    for (const s of [-1, 1]) i.rb(.0042, .0135, .01, 'gun', s * .0066, .0895, -.058, 0, 0, 0, .001).sph(.0016, 'teal', s * .0066, .0925, -.0526, 1, 1, .6, 8); i.rb(.019, .0052, .013, 'gun', 0, .0836, -.058, 0, 0, 0, .001).box(.003, .0135, .012, 'gun', 0, .0885, -.274).sph(.002, 'ember', 0, .0945, -.2682, 1, 1, 1, 8);
    // pente: três garrafas presas por uma cinta de couro
    const m = new Painter(); hz.forEach((z, k) => { const c = k === 0 ? 'cobre' : 'latao'; m.lathe([[0, .0285], [.0056, .0285], [.0056, .0205], [.0074, .0185], [.0118, .0135], [.0138, .0075], [.0138, -.0465], [.0126, -.0485], [0, -.0485]], c, 0, 0, z, 'y', 20).lathe([[.0126, -.048], [.0146, -.049], [.0146, -.0585], [.0132, -.0605], [.0132, -.0665], [.0085, -.0725], [0, -.0735]], 'bronze', 0, 0, z, 'y', 20).cyl(.0144, .0144, .0032, 'bronze', 0, .0065, z, 'y', 20);
      for (const s of [-1, 1]) m.rb(.0022, .0235, .0066, 'bronze', s * .0135, -.0335, z, 0, 0, 0, .0008).box(.0028, .0175, .0032, 'ember', s * .0136, -.0335, z); });
    m.rb(.0318, .0205, .1235, 'leather', 0, -.0085, -.196, 0, 0, 0, .0125).rb(.0328, .0028, .1, 'leatherD', 0, .0002, -.196, 0, 0, 0, .001).rb(.0328, .0028, .1, 'leatherD', 0, -.0172, -.196, 0, 0, 0, .001); for (const s of [-1, 1]) { m.rb(.0036, .0245, .013, 'latao', s * .0162, -.0085, -.173, 0, 0, 0, .0012).box(.004, .015, .0058, 'leatherD', s * .0164, -.0085, -.173).paraf(.0034, s * .0162, -.0085, -.219, s > 0 ? 'x' : '-x', 'steel').tor(.0056, .001, 'cobre', s * .0166, -.0085, -.219, 'x', TAU, 18); }
    // volante da válvula, no lado esquerdo da câmara
    const g = new Painter(); g.tor(.0165, .0021, 'steel', 0, 0, 0, 'x', TAU, 24).cyl(.0042, .0042, .012, 'latao', .003, 0, 0, 'x', 12).sph(.0046, 'latao', -.0035, 0, 0, .7, 1, 1, 10); for (let k = 0; k < 4; k++) { const q = k * PI / 2 + .4; g.limb([0, 0, 0], [0, Math.sin(q) * .0165, Math.cos(q) * .0165], .0017, .0014, 'steel', 7); }
    return {p, i, m, g, b, gp: [-.0315, .04, -.098], bp: [0, .078, -.008], bz: .03, bk: [0, .012, .026], mp: [0, -.045, -.196], out: [-.06, -.3, .06], ax: 'x', dial: null, muz: [0, .058, -.337], sight: .0945, sz: -.055, rail: [.082, -.12], left: [-.012, -.06, .025], pose: 'P', z: -.075};
  },
  pregos() {
    const p = new Painter(), i = new Painter(), b = new Painter(); // pistão pneumático em cima, tambor de fita de pregos embaixo
    p.rb(.056, .07, .26, 'verdi', 0, .024, -.07).rb(.06, .014, .27, 'brass', 0, -.012, -.07).rb(.06, .012, .27, 'brass', 0, .058, -.07).rb(.036, .11, .048, 'wood', 0, -.07, .03, .32).tor(.03, .0045, 'brass', 0, -.045, -.04, 'x', TAU, 18).box(.006, .026, .008, 'steel', 0, -.036, -.03, .3);
    p.cyl(.03, .03, .2, 'copper', 0, .01, .19, 'z', 22).dome(.03, 'brass', 0, .01, .29, .5, PI / 2).cyl(.0325, .0325, .012, 'brass', 0, .01, .1, 'z', 22).cyl(.0325, .0325, .012, 'brass', 0, .01, .27, 'z', 22).rb(.034, .036, .2, 'leather', 0, .042, .19).rb(.042, .13, .02, 'gun', 0, -.012, .31).cyl(.02, .02, .06, 'gun', 0, .02, .07, 'z', 14); // tanque de ar como coronha
    p.rb(.036, .036, .3, 'gun', 0, .034, -.34).rb(.042, .02, .1, 'brass', 0, .034, -.26).rb(.05, .05, .03, 'brass', 0, .034, -.47).rb(.022, .022, .07, 'steel', 0, .034, -.52).cyl(.0045, .0045, .06, 'soot', 0, .034, -.545, 'z', 8); for (let k = 0; k < 5; k++) for (const s of [-1, 1]) p.box(.003, .012, .026, 'soot', s * .0185, .034, -.31 - k * .034);
    for (const s of [-1, 1]) p.cyl(.0062, .0062, .24, 'copper', s * .024, .058, -.33, 'z', 10).cyl(.0085, .0085, .012, 'brass', s * .024, .058, -.22, 'z', 10).cyl(.0085, .0085, .012, 'brass', s * .024, .058, -.44, 'z', 10);
    p.tube([[-.008, .0, .135], [-.03, -.012, .115], [-.05, -.02, .08], [-.052, .0, .0], [-.05, .03, -.08], [-.03, .045, -.12]], .0075, 'rubber', 22).cyl(.0105, .0105, .016, 'brass', -.028, .043, -.125, 'x', 12).rb(.042, .03, .12, 'wood', 0, .006, -.36).dial(.017, -.036, .082, .035, -.5, -.28);
    p.tube([[-.012, -.026, -.13], [-.012, -.01, -.16], [-.012, .012, -.19], [-.012, .026, -.215]], .003, 'brass', 12).rb(.044, .02, .064, 'brass', 0, -.024, -.132);
    b.cyl(.017, .017, .1, 'steel', 0, 0, .02, 'z', 16).cyl(.021, .021, .016, 'brass', 0, 0, .065, 'z', 16).cyl(.0045, .0045, .024, 'steel', -.026, 0, .05, 'x').sph(.0085, 'brass', -.041, 0, .05); p.cyl(.022, .022, .13, 'brass', 0, .076, -.13, 'z', 18).cyl(.0245, .0245, .01, 'copper', 0, .076, -.07, 'z', 18).cyl(.0245, .0245, .01, 'copper', 0, .076, -.19, 'z', 18);
    alca(i, .1, .135, .0); massa(i, .058, .135, -.46);
    // Tambor alinhado ao cano: cada prego fica com a cabeça para o atirador e a ponta para a frente, preso por dois arames de cobre.
    const m = new Painter(), Y = -.1, Z = -.132, prego = (x, y) => m.cyl(.0024, .0024, .052, 'steel', x, y, Z, 'z', 7).cyl(.0024, .0002, .009, 'steel', x, y, Z - .0305, 'z', 7).cyl(.0046, .0046, .0024, 'steel', x, y, Z + .027, 'z', 9);
    m.cyl(.0475, .0475, .044, 'verdi', 0, Y, Z, 'z', 30).cyl(.05, .05, .007, 'brass', 0, Y, Z + .0205, 'z', 32).cyl(.05, .05, .007, 'brass', 0, Y, Z - .0205, 'z', 32).cyl(.036, .04, .009, 'verdi', 0, Y, Z + .0275, 'z', 28).cyl(.04, .03, .012, 'verdi', 0, Y, Z - .029, 'z', 28);
    m.gear(.025, 12, .006, 'copper', 0, Y, Z + .034, 'z', .3, 4).cyl(.0075, .0075, .014, 'brass', 0, Y, Z + .034, 'z', 14).sph(.006, 'steel', 0, Y, Z + .041, 1, 1, .6, 10).cyl(.009, .006, .008, 'brass', 0, Y, Z - .038, 'z', 14);
    for (let k = 0; k < 21; k++) { const a = .42 + k * (TAU - .84) / 20; prego(Math.sin(a) * .0535, Y + Math.cos(a) * .0535); } for (const z of [-.011, .011]) m.push(0, Y, Z + z, 0, 0, PI / 2 + .42).tor(.0556, .0011, 'copper', 0, 0, 0, 'z', TAU - .84, 40).pop();
    for (const z of [.0205, -.0205]) m.rb(.034, .04, .007, 'gun', 0, -.041, Z + z); for (const x of [-.0155, .0155]) m.rb(.004, .036, .036, 'gun', x, -.036, Z); for (const y of [-.049, -.0385, -.028]) prego(0, y);
    for (let k = 0; k < 8; k++) m.sph(.0024, 'steel', Math.cos(k * .785 + .39) * .0445, Y + Math.sin(k * .785 + .39) * .0445, Z + .0245, 1, 1, 1, 6);
    const g = new Painter(); g.gear(.022, 14, .009, 'steel', 0, 0, 0, 'x', .3, 5).cyl(.006, .006, .014, 'brass', 0, 0, 0, 'x');
    return {p, i, m, g, b, gp: [.034, .02, -.03], bp: [0, .076, -.07], bz: .05, bk: [-.041, 0, .05], mp: [-.056, -.105, -.132], ax: 'x', dial: [.017, -.036, .082, .035, -.5, -.28], muz: [0, .034, -.56], sight: .135, sz: 0, rail: [.1, -.1], left: [0, -.022, -.36], z: 0};
  },
  vespa() {
    const p = new Painter(), i = new Painter(), b = new Painter();
    p.cyl(.026, .026, .24, 'gun', 0, .04, -.05, 'z', 22).cyl(.029, .029, .022, 'brass', 0, .04, .07, 'z', 22).cyl(.029, .029, .014, 'brass', 0, .04, -.165, 'z', 22).dome(.026, 'gun', 0, .04, .08, .5, PI / 2).rb(.0045, .012, .1, 'soot', .0245, .052, -.02);
    p.cyl(.0105, .0105, .26, 'steel', 0, .04, -.3, 'z').cyl(.023, .023, .24, 'gun', 0, .04, -.295, 'z', 20, true).cyl(.024, .024, .012, 'brass', 0, .04, -.415, 'z', 20).cyl(.013, .019, .024, 'brass', 0, .04, -.43, 'z', 18); for (let k = 0; k < 6; k++) for (let j = 0; j < 8; j++) { const a = j * .785 + (k % 2) * .39; p.sph(.0052, 'soot', Math.sin(a) * .0226, .04 + Math.cos(a) * .0226, -.2 - k * .035, 1, 1, 1, 6); }
    p.rb(.04, .044, .3, 'wood', 0, .008, -.06).rb(.034, .1, .046, 'wood', 0, -.06, .05, .38).rb(.042, .092, .24, 'wood', 0, -.022, .21, -.1).rb(.044, .118, .02, 'brass', 0, -.034, .33, -.1).tor(.028, .0042, 'brass', 0, -.032, -.02, 'x', TAU, 18).box(.005, .024, .007, 'steel', 0, -.024, -.012, .3);
    p.rb(.036, .034, .044, 'brass', -.022, .04, -.14).tube([[.012, .062, .05], [.02, .07, -.02], [.018, .068, -.1], [.008, .062, -.16]], .0042, 'copper').dial(.015, -.03, .072, .045, -.5, -.28);
    b.rb(.006, .01, .024, 'steel', 0, 0, 0).cyl(.0046, .0046, .024, 'steel', .013, 0, 0, 'x').sph(.0082, 'brass', .027, 0, 0);
    alca(i, .062, .092, .02); massa(i, .06, .092, -.4);
    const m = new Painter(); m.rb(.07, .026, .034, 'gun', -.07, .04, -.14).cyl(.05, .05, .036, 'gun', -.142, .028, -.14, 'z', 28).cyl(.043, .043, .042, 'brass', -.142, .028, -.14, 'z', 24).cyl(.012, .012, .05, 'steel', -.142, .028, -.14, 'z', 12).voluta(.036, .0022, 'copper', -.142, .028, -.1175, 'z').gear(.017, 10, .05, 'copper', -.142, .028, -.14, 'z', .3); for (let k = 0; k < 10; k++) m.sph(.0028, 'steel', -.142 + Math.cos(k * .628) * .0465, .028 + Math.sin(k * .628) * .0465, -.1215, 1, 1, 1, 6);
    const g = new Painter(); g.gear(.018, 10, .007, 'steel', 0, 0, 0, 'x', .3, 4);
    return {p, i, m, g, b, gp: [.027, .012, -.13], bp: [.026, .052, -.06], bz: .075, bk: [.027, 0, 0], mp: [-.15, .03, -.12], out: [-.24, -.26, .1], sai: [-.075, 0, 0], ax: 'x', dial: [.015, -.03, .072, .045, -.5, -.28], muz: [0, .04, -.445], sight: .092, sz: .02, rail: [.064, -.05], left: [0, -.012, -.17], z: 0};
  },
  bomba() {
    const p = new Painter(), i = new Painter(), b = new Painter(); // b é a telha que a mão esquerda bombeia
    p.rb(.05, .078, .22, 'brass', 0, .026, -.06).rb(.054, .02, .2, 'gun', 0, .06, -.06).rb(.004, .024, .09, 'soot', .0255, .042, -.07).cyl(.0165, .0175, .56, 'gun', 0, .05, -.44, 'z', 20).cyl(.0205, .0205, .024, 'brass', 0, .05, -.71, 'z', 20).cyl(.0185, .0185, .016, 'brass', 0, .05, -.2, 'z', 20);
    p.cyl(.0145, .0145, .46, 'steel', 0, .014, -.39, 'z', 18).cyl(.0175, .0175, .03, 'brass', 0, .014, -.62, 'z', 18).rb(.04, .06, .014, 'brass', 0, .034, -.6).rb(.036, .058, .012, 'gun', 0, .034, -.64); for (let k = 0; k < 12; k++) p.box(.013, .005, .012, 'gun', 0, .069, -.19 - k * .042);
    p.rb(.04, .1, .05, 'wood', 0, -.055, .045, .46).rb(.046, .096, .25, 'wood', 0, -.028, .19, -.16).rb(.048, .125, .022, 'leatherD', 0, -.058, .315, -.16).tor(.03, .0048, 'brass', 0, -.034, -.02, 'x', TAU, 18).box(.006, .026, .008, 'steel', 0, -.026, -.012, .3).rb(.03, .006, .07, 'soot', 0, -.0135, -.09);
    for (let k = 0; k < 4; k++) p.cyl(.0095, .0095, .044, 'red', -.036, .024, -.0 - k * .023, 'y', 12).cyl(.0102, .0102, .012, 'brass', -.036, .006, -.0 - k * .023, 'y', 12); p.rb(.012, .02, .1, 'leather', -.031, .026, -.035).dial(.016, -.033, .078, .04, -.5, -.28); // porta-cartuchos
    b.rb(.052, .046, .15, 'wood', 0, 0, 0).rb(.056, .01, .155, 'brassD', 0, -.022, 0).rb(.05, .012, .012, 'brass', 0, .012, .082).rb(.05, .012, .012, 'brass', 0, .012, -.082); for (let k = 0; k < 9; k++) b.rb(.0545, .03, .005, 'soot', 0, .0, -.056 + k * .014); for (const s of [-1, 1]) b.rb(.004, .008, .13, 'steel', s * .017, .012, .13);
    alca(i, .071, .098, .0); i.rb(.012, .01, .022, 'gun', 0, .073, -.69).cyl(.0012, .0024, .022, 'steel', 0, .087, -.69, 'y', 8).sph(.0032, 'ember', 0, .0975, -.689, 1, 1, 1, 10).tor(.0115, .0015, 'brass', 0, .098, -.69, 'z', TAU, 22);
    const m = new Painter(); m.cyl(.0105, .0105, .046, 'red', 0, 0, -.004, 'z', 14).cyl(.0114, .0114, .014, 'brass', 0, 0, .026, 'z', 14).cyl(.004, .004, .002, 'steel', 0, 0, .034, 'z', 10);
    const g = new Painter(); g.gear(.02, 12, .008, 'copper', 0, 0, 0, 'x', .3, 4);
    return {p, i, m, g, b, gp: [.029, .012, -.13], bp: [0, .008, -.34], bz: .1, bk: [0, -.018, 0], mp: [-.006, -.008, .024], mo: [0, -.03, -.09], ax: 'x', dial: [.016, -.033, .078, .04, -.5, -.28], muz: [0, .05, -.73], sight: .098, sz: 0, rail: [.071, -.06], left: [0, -.01, -.34], z: 0};
  },
  magneto() { // gerador de ímãs em ferradura com manivela à esquerda, três bobinas no cano, garrafa de Leyden na coronha, pilha como carregador
    const p = new Painter(), i = new Painter(), b = new Painter(), B = [[-.245, .033, .076], [-.345, .029, .068], [-.437, .025, .06]];
    p.rb(.036, .08, .2, 'gun', 0, .022, -.07).rb(.042, .02, .21, 'brass', 0, .066, -.07).rb(.026, .008, .16, 'gun', 0, .079, -.07).rb(.046, .084, .012, 'brass', 0, .022, .034).rb(.048, .076, .014, 'brass', 0, .034, -.172).rb(.044, .012, .072, 'brassD', 0, -.017, -.125).cyl(.0268, .0268, .02, 'brass', 0, -.029, -.125, 'y', 32).tor(.0268, .0018, 'ouro', 0, -.0385, -.125, 'y', TAU, 32);
    for (const s of [-1, 1]) p.rb(.0032, .024, .011, 'steel', s * .0252, -.045, -.125).sph(.0036, 'brass', s * .0258, -.0545, -.125, .7, 1, 1, 10); p.tube([[.012, -.03, -.152], [.016, -.034, -.17], [.02, -.02, -.186], [.022, .004, -.182]], .0026, 'copper', 12);
    for (const s of [-1, 1]) ferradura(p, s * .0235, .02, -.1, .041, .023, .058, .011, 'red'); p.cyl(.021, .021, .014, 'brass', -.029, .02, -.07, 'x', 26).cyl(.021, .021, .014, 'brass', .029, .02, -.07, 'x', 26);
    p.rb(.036, .108, .048, 'wood', 0, -.07, .03, .32).tor(.029, .0045, 'brass', 0, -.045, -.038, 'x', TAU, 18).box(.006, .026, .008, 'steel', 0, -.036, -.03, .3);
    p.rb(.038, .05, .25, 'wood', 0, .012, .165, -.07).rb(.042, .132, .02, 'brass', 0, -.024, .296, -.07).tube([[0, -.066, .052], [0, -.076, .1], [0, -.079, .2], [0, -.078, .29]], .0062, 'brass', 18);
    p.cyl(.021, .021, .092, 'steel', 0, -.042, .218, 'z', 24).cyl(.0205, .0205, .046, 'vidro', 0, -.042, .152, 'z', 24).cyl(.021, .013, .014, 'black', 0, -.042, .122, 'z', 20).sph(.0085, 'brass', 0, -.042, .107).tor(.0215, .0016, 'brass', 0, -.042, .174, 'z', TAU, 24).tor(.0215, .0016, 'brass', 0, -.042, .262, 'z', TAU, 24).tube([[0, -.042, .104], [.004, -.03, .078], [.014, -.006, .054], [.016, .008, .036]], .0028, 'copper', 14);
    p.cyl(.0105, .0105, .56, 'steel', 0, .05, -.45, 'z', 20).rb(.044, .03, .25, 'wood', 0, -.003, -.325).rb(.047, .033, .012, 'brass', 0, -.003, -.455).cyl(.005, .005, .2, 'gun', 0, .006, -.56, 'z', 12).rb(.013, .056, .01, 'brass', 0, .026, -.655).cyl(.0165, .0165, .022, 'brass', 0, .05, -.655, 'z', 22);
    for (const [z, R, l] of B) { // bobina: flanges de ebonite, espiras de cobre e fenda central que acende com a carga
      p.cyl(R * .84, R * .84, l - .01, 'brassD', 0, .05, z, 'z', 26); for (const s of [-1, 1]) { p.cyl(R + .004, R + .004, .006, 'black', 0, .05, z + s * l / 2, 'z', 30).tor(R + .0042, .0013, 'ouro', 0, .05, z + s * l / 2, 'z', TAU, 30); const n = Math.floor((l / 2 - .013) / .0058); for (let k = 0; k < n; k++) p.tor(R * .88, .0033, 'copper', 0, .05, z + s * (.0105 + k * .0058), 'z', TAU, 28); }
      for (const s of [-1, 1]) p.cyl(.0072, .0072, .02, 'enamel', s * .0275, .082, z, 'z', 14).cyl(.0058, .007, .006, 'brass', s * .0275, .091, z, 'y', 14).tube([[s * .0275, .082, z + .01], [s * .025, .078, z + .014], [s * R * .6, .05 + R * .78, z + .018]], .0018, 'copper', 8);
    }
    for (const s of [-1, 1]) p.cyl(.0036, .0036, .31, 'copper', s * .0275, .082, -.332, 'z', 10).cyl(.0062, .0062, .012, 'brass', s * .0275, .082, -.184, 'z', 12).sph(.0058, 'brass', s * .0275, .082, -.488, 1, 1, 1, 10);
    p.cyl(.016, .016, .018, 'brass', 0, .05, -.486, 'z', 22); for (let k = 0; k < 4; k++) p.lathe([[.0105, 0], [.0225 - k * .0018, .003], [.0225 - k * .0018, .006], [.0125, .014]], 'enamel', 0, .05, -.525 - k * .0165, '-z', 26); p.lathe([[.0115, 0], [.0145, .022], [.0205, .046], [.0225, .05], [.0195, .052], [.0105, .03]], 'brass', 0, .05, -.69, '-z', 28);
    p.cap(.0085, .034, 'merc', -.031, .073, -.13, PI / 2).cyl(.0102, .0102, .01, 'brass', -.031, .073, -.155, 'z', 14).cyl(.0102, .0102, .01, 'brass', -.031, .073, -.105, 'z', 14).dial(.018, -.036, .088, .034, -.5, -.28);
    b.gear(.0225, 18, .006, 'copper', 0, 0, 0, 'x', .3, 5).cyl(.0085, .0085, .02, 'brass', -.006, 0, 0, 'x', 16).rb(.0055, .058, .0125, 'steel', -.0125, -.024, 0).cyl(.0095, .0095, .007, 'steel', -.0125, -.05, 0, 'x', 14).cyl(.0036, .0036, .06, 'steel', -.044, -.05, 0, 'x', 8).lathe([[.006, 0], [.0104, .006], [.0086, .026], [.0098, .044], [.0078, .055]], 'wood', -.0755, -.05, 0, 'x', 18).cyl(.0098, .0098, .003, 'brass', -.0185, -.05, 0, 'x', 14).sph(.0072, 'brass', -.0765, -.05, 0, .7, 1, 1, 12).sph(.0085, 'brass', -.0125, .01, 0, .6, 1, 1, 10);
    alca(i, .083, .12, 0); massa(i, .066, .12, -.655);
    const m = new Painter(), Y = -.084, Z = -.125; // carregador: pilha cilíndrica com polo em cima, rótulo esmaltado e visor de carga
    m.cyl(.0215, .0215, .1, 'copper', 0, Y, Z, 'y', 32).cyl(.0195, .0215, .005, 'black', 0, -.0315, Z, 'y', 28).cyl(.0095, .0095, .009, 'brass', 0, -.0255, Z, 'y', 18).cyl(.0058, .0058, .006, 'steel', 0, -.0185, Z, 'y', 14).cyl(.0222, .0222, .05, 'enamel', 0, Y, Z, 'y', 32).cyl(.0226, .0205, .008, 'brass', 0, -.137, Z, 'y', 30).cyl(.0125, .0115, .004, 'steel', 0, -.1425, Z, 'y', 20);
    for (const y of [-.0625, -.1055]) m.cyl(.0225, .0225, .0055, 'red', 0, y, Z, 'y', 32); for (const y of [-.0375, -.0565, -.1115, -.129]) m.tor(.0216, .0013, 'brass', 0, y, Z, 'y', TAU, 32);
    const faixa = (g, w, h, y, s) => m.add(new THREE.CylinderGeometry(.0225, .0225, h, 8, 1, true, g - w / .045, w / .0225), s, 0, Y + y, Z); for (const g of [-PI / 2, PI / 2]) { faixa(g, .0052, .0185, .0065, 'red'); faixa(g, .0185, .0052, .0065, 'red'); faixa(g, .0165, .0046, -.0125, 'black'); } for (const g of [-.62, 2.5]) m.push(0, Y, Z, 0, g).rb(.0098, .037, .003, 'brass', 0, 0, .0215, 0, 0, 0, .001).box(.0056, .031, .003, 'merc', 0, 0, .0222).box(.0062, .0012, .0032, 'brass', 0, .008, .0223).box(.0062, .0012, .0032, 'brass', 0, -.008, .0223).pop();
    const g = new Painter(); g.tor(.033, .0044, 'brass', 0, 0, 0, 'x', TAU, 30).cyl(.0075, .0075, .016, 'brass', .002, 0, 0, 'x', 14); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; g.rb(.004, .03, .006, 'steel', 0, Math.cos(a) * .018, Math.sin(a) * .018, a); }
    return {p, i, m, g, b, gp: [.0425, .02, -.07], bp: [-.0405, .02, -.07], bz: 0, bk: [-.056, -.05, 0], mp: [0, -.122, -.125], dial: [.018, -.036, .088, .034, -.5, -.28], muz: [0, .05, -.745], sight: .12, sz: 0, rail: [.083, -.07], left: [0, -.021, -.33], z: 0, bob: B};
  },
  alavanca() {
    const p = new Painter(), i = new Painter(), b = new Painter(); // b é a alavanca, gira na frente do gatilho
    p.rb(.042, .092, .19, 'ouro', 0, .018, -.07).rb(.044, .012, .12, 'gun', 0, .066, -.07).cyl(.0135, .0145, .62, 'gun', 0, .05, -.47, 'z', 8).cyl(.0165, .0165, .016, 'brass', 0, .05, -.77, 'z', 16).cyl(.0125, .0125, .52, 'gun', 0, .018, -.42, 'z', 16).cyl(.0145, .0145, .02, 'brass', 0, .018, -.68, 'z', 16).rb(.034, .052, .014, 'brass', 0, .036, -.64).rb(.036, .056, .014, 'brass', 0, .034, -.36);
    p.rb(.042, .046, .2, 'wood', 0, .016, -.26).rb(.034, .076, .06, 'wood', 0, -.022, .045, .55).rb(.042, .088, .25, 'wood', 0, -.03, .19, -.17).rb(.044, .118, .022, 'ouro', 0, -.062, .315, -.17).box(.005, .022, .006, 'steel', 0, -.034, -.022, .3).rb(.012, .026, .022, 'steel', 0, .068, .034, .7).tor(.011, .002, 'steel', -.026, .0, .0, 'x', TAU, 16); // argola de sela
    p.rb(.003, .02, .044, 'gun', .0215, .006, -.095).cyl(.0032, .0032, .003, 'brass', .0225, .006, -.112, 'x', 8).dial(.013, -.027, .058, .04, -.4, -.5);
    b.tube([[0, 0, -.012], [0, -.022, -.018], [0, -.036, .004], [0, -.036, .03], [0, -.028, .044], [0, -.052, .056], [0, -.082, .078], [0, -.086, .108], [0, -.064, .116], [0, -.036, .098], [0, -.012, .07]], .0052, 'ouro', 40, 8).rb(.008, .02, .06, 'gun', 0, -.002, .03);
    alca(i, .073, .1, -.0); massa(i, .06, .1, -.74);
    const m = new Painter(); m.cyl(.0065, .0065, .03, 'brass', 0, 0, .004, 'z', 12).cyl(.0028, .0062, .016, 'copper', 0, 0, -.019, 'z', 12).cyl(.007, .007, .003, 'brassD', 0, 0, .02, 'z', 12);
    const g = new Painter(); g.gear(.014, 10, .004, 'steel', 0, 0, 0, 'x', .3, 4);
    return {p, i, m, g, b, gp: [-.0225, .036, -.12], bp: [0, -.026, -.03], bz: 0, bk: [0, -.05, .082], mp: [.006, 0, .02], mo: [.03, .006, -.085], ax: 'x', dial: [.013, -.027, .058, .04, -.4, -.5], muz: [0, .05, -.79], sight: .1, sz: 0, rail: [.073, -.07], left: [0, -.008, -.28], z: .02};
  },
  lewis() {
    const p = new Painter(), i = new Painter(), b = new Painter();
    p.cyl(.036, .036, .42, 'gun', 0, .03, -.44, 'z', 26).cyl(.04, .04, .02, 'brass', 0, .03, -.24, 'z', 26).cyl(.04, .04, .02, 'brass', 0, .03, -.645, 'z', 26).cyl(.026, .036, .05, 'gun', 0, .03, -.675, 'z', 24).cyl(.012, .012, .08, 'steel', 0, .03, -.7, 'z').cyl(.0385, .0385, .012, 'copper', 0, .03, -.4, 'z', 26).cyl(.0385, .0385, .012, 'copper', 0, .03, -.52, 'z', 26); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; p.box(.0022, .009, .035, 'gun', Math.cos(a) * .038, .03 + Math.sin(a) * .038, -.29, 0, 0, a + PI / 2); }
    p.rb(.056, .076, .3, 'gun', 0, .022, -.08).rb(.06, .02, .3, 'brass', 0, -.012, -.08).rb(.05, .014, .12, 'brass', 0, .064, -.16).cyl(.012, .012, .02, 'steel', 0, .074, -.15, 'y', 14).rb(.036, .11, .048, 'wood', 0, -.07, .04, .32).rb(.044, .094, .22, 'wood', 0, -.006, .19, -.08).rb(.046, .12, .02, 'brass', 0, -.018, .305, -.08).tor(.03, .0045, 'brass', 0, -.045, -.025, 'x', TAU, 18).box(.006, .026, .008, 'steel', 0, -.036, -.016, .3);
    p.rb(.03, .058, .02, 'gun', 0, .088, .03).rb(.034, .012, .07, 'gun', 0, .118, .02); for (const s of [-1, 1]) p.limb([s * .014, .004, -.6], [s * .04, -.02, -.36], .0045, .0045, 'steel', 8).rb(.012, .012, .02, 'gun', s * .042, -.022, -.35); // bipé recolhido
    p.cyl(.0145, .0175, .09, 'wood', 0, -.06, -.3, 'y', 16).cyl(.019, .019, .01, 'brass', 0, -.016, -.3, 'y', 16).cyl(.02, .02, .012, 'brass', 0, -.108, -.3, 'y', 16).cyl(.03, .03, .032, 'brass', -.036, .01, -.05, 'x', 22).voluta(.022, .0018, 'copper', -.0525, .01, -.05, 'x').dial(.017, -.04, .088, .05, -.5, -.28); // caixa da mola-relógio, como nas metralhadoras de prato
    b.rb(.007, .013, .03, 'steel', 0, 0, 0).cyl(.0046, .0046, .024, 'steel', .014, 0, 0, 'x').sph(.0088, 'brass', .029, 0, 0);
    alca(i, .124, .152, .02); massa(i, .066, .152, -.64);
    const m = new Painter(); m.cyl(.086, .09, .016, 'gun', 0, .084, -.15, 'y', 34).cyl(.084, .086, .014, 'brass', 0, .098, -.15, 'y', 34).cyl(.03, .034, .012, 'gun', 0, .109, -.15, 'y', 20).cyl(.01, .01, .01, 'brass', 0, .119, -.15, 'y', 12); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; m.box(.004, .02, .05, k % 2 ? 'brassD' : 'gun', Math.sin(a) * .06, .094, -.15 + Math.cos(a) * .06, 0, a); } for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; m.sph(.0034, 'steel', Math.sin(a) * .08, .1055, -.15 + Math.cos(a) * .08, 1, 1, 1, 6); }
    const g = new Painter(); g.gear(.022, 14, .008, 'steel', 0, 0, 0, 'x', .3, 5);
    return {p, i, m, g, b, gp: [.033, .012, -.03], bp: [.032, .04, -.06], bz: .085, bk: [.029, 0, 0], mp: [-.082, .088, -.13], out: [-.3, -.22, .12], sai: [0, .05, 0], prato: [0, 0, -.15], ax: 'x', dial: [.017, -.04, .088, .05, -.5, -.28], muz: [0, .03, -.75], sight: .152, sz: .02, rail: [.125, -.0], left: [0, -.06, -.3], pose: 'V', z: -.02, y: -.02};
  },
  sinal() {
    const p = new Painter(), i = new Painter(), k = new Painter(), b = new Painter(), H = [0, .018, -.07];
    k.push(-H[0], -H[1], -H[2]); k.lathe([[.0195, 0], [.022, .004], [.022, .02], [.0195, .024], [.0185, .12], [.021, .125], [.021, .135], [.0195, .15], [.024, .175], [.0245, .18], [.0205, .18], [.0165, .15]], 'brass', 0, .046, -.04, '-z', 24).cyl(.0165, .0165, .004, 'soot', 0, .046, -.0395, 'z', 16).rb(.022, .02, .1, 'woodD', 0, .024, -.11).voluta(.013, .0011, 'copper', .0195, .046, -.11, 'x').voluta(.013, .0011, 'copper', -.0195, .046, -.11, 'x', 0, -1); k.pop();
    p.rb(.03, .05, .07, 'gun', 0, .03, -.02).rb(.033, .014, .06, 'brass', 0, .014, -.02).cyl(.007, .007, .04, 'steel', 0, .018, -.07, 'x', 12).rb(.032, .11, .046, 'woodD', 0, -.045, .03, .4).rb(.034, .014, .05, 'brass', 0, -.097, .052, .4).tor(.009, .0022, 'brass', 0, -.112, .058, 'x', TAU, 14).tor(.023, .0036, 'brass', 0, -.012, -.026, 'x', TAU, 16).box(.005, .02, .006, 'steel', 0, -.004, -.02, .3).gear(.013, 12, .036, 'copper', 0, .032, -.005, 'x', .3); b.rb(.008, .03, .013, 'steel', 0, .01, .002, .5).rb(.012, .006, .014, 'brass', 0, .025, .012, .5);
    for (const s of [-1, 1]) i.rb(.0045, .012, .009, 'gun', s * .0065, .072, -.045).sph(.0018, 'teal', s * .0065, .0745, -.0395, 1, 1, .6, 8); i.rb(.02, .008, .014, 'gun', 0, .065, -.045); k.box(.0032, .014, .012, 'steel', 0, .073 - H[1], -.205 - H[2]).sph(.0024, 'ember', 0, .079 - H[1], -.198 - H[2], 1, 1, 1, 8);
    const m = new Painter(); m.cyl(.0155, .0155, .05, 'red', 0, 0, -.006, 'z', 16).cyl(.0172, .0172, .012, 'brass', 0, 0, .024, 'z', 16).cyl(.0157, .0157, .008, 'enamel', 0, 0, -.012, 'z', 16); const g = new Painter(); g.sph(.0008, 'brass', 0, 0, 0, 1, 1, 1, 4);
    return {p, i, m, g, k, b, H, gp: [0, .03, -.02], bp: [0, .034, .016], bz: 0, mp: [0, 0, .03], mo: [0, .055, -.02], ax: 'x', dial: null, muz: [0, .046, -.225], sight: .078, sz: -.04, rail: [.066, 0], left: [-.012, -.055, .025], pose: 'P', z: -.12};
  },
  colosso() {
    const p = new Painter(), g = new Painter();
    p.cyl(.1, .1, .3, 'brass', 0, 0, -.1, 'z', 22).cyl(.11, .11, .04, 'brassD', 0, 0, .04, 'z', 22).cyl(.11, .11, .04, 'copper', 0, 0, -.24, 'z', 22).cyl(.07, .09, .5, 'iron', 0, -.02, .28, 'z', 16).tube([[.08, .06, .1], [.15, .1, .0], [.14, .06, -.2], [.06, .06, -.27]], .014, 'copper').cyl(.075, .075, .03, 'gun', 0, 0, -.72, 'z', 20).dial(.04, -.03, .12, .04, -.5, -.2);
    for (let k = 0; k < 6; k++) g.cyl(.018, .018, .54, 'gun', Math.sin(k * 1.047) * .048, Math.cos(k * 1.047) * .048, -.5, 'z', 10); for (const z of [-.36, -.55, -.7]) g.cyl(.07, .07, .02, 'brass', 0, 0, z, 'z', 18);
    return {p, g, gp: [0, 0, 0], ax: 'z', dial: null, muz: [0, 0, -.8], sight: .16, sz: 0, left: null, z: 0};
  }
};
/* Corpos das miras acopláveis: origem no trilho. eixo: altura da linha de visada; vidro: z da lente traseira. */
const OPTICA = {
  colimador() {
    const p = new Painter(), h = .036; p.rb(.032, .012, .056, 'gun', 0, .004, 0).rb(.026, .01, .05, 'brassD', 0, .012, 0); for (const z of [-.016, .016]) p.cyl(.006, .006, .042, 'steel', 0, .004, z, 'x', 12).gear(.0085, 10, .005, 'brass', .023, .004, z, 'x', .3);
    p.tor(.0232, .0034, 'brass', 0, h, -.014, 'z', TAU, 40).tor(.0232, .0024, 'gun', 0, h, -.02, 'z', TAU, 40).tor(.0232, .003, 'brassD', 0, h, -.027, 'z', TAU, 40); for (let k = 0; k < 8; k++) { const a = k * .785 + .39; p.sph(.0022, 'steel', Math.cos(a) * .0232, h + Math.sin(a) * .0232, -.0102, 1, 1, .7, 7); }
    for (const s of [-1, 1]) p.limb([s * .012, .012, .012], [s * .021, h - .008, -.016], .0028, .0028, 'brass', 8); p.cyl(.0048, .006, .016, 'copper', 0, .0155, .02, 'z', 16).cyl(.0045, .0045, .0165, 'brassD', 0, .0155, .02, 'z', 14).cyl(.0026, .0026, .0165, 'ember', 0, .0155, .0195, 'z', 10).cyl(.009, .009, .008, 'brass', .02, .016, .008, 'x', 18).gear(.0105, 16, .004, 'copper', .026, .016, .008, 'x', .3).tube([[-.012, .016, .022], [-.022, .012, .012], [-.02, .004, -.012]], .0022, 'copper', 10);
    return {p, eixo: h, vidro: -.02, r: .0215};
  },
  galvanica() {
    const p = new Painter(), h = .036; p.rb(.036, .014, .07, 'gun', 0, .005, 0); for (const s of [-1, 1]) p.rb(.0055, .048, .05, 'brass', s * .0295, h, -.012, 0, 0, 0, .002).rb(.0035, .03, .034, 'brassD', s * .0335, h, -.012, 0, 0, 0, .0015); p.rb(.064, .0055, .05, 'brass', 0, h + .0245, -.012, 0, 0, 0, .002).rb(.064, .006, .05, 'brass', 0, h - .0245, -.012, 0, 0, 0, .002); for (const a of [-1, 1]) for (const b of [-1, 1]) p.sph(.0028, 'steel', a * .0285, h + b * .022, .0135, 1, 1, .7, 8);
    p.cyl(.0062, .0062, .036, 'arc', -.044, .024, -.01, 'z', 14).cyl(.0078, .0078, .008, 'brass', -.044, .024, .01, 'z', 14).cyl(.0078, .0078, .008, 'brass', -.044, .024, -.03, 'z', 14).tube([[-.044, .024, .015], [-.04, .012, .024], [-.018, .008, .03]], .002, 'copper', 10); for (let k = 0; k < 5; k++) p.tor(.0072, .0009, 'copper', -.044, .024, -.022 + k * .006, 'z', TAU, 14);
    p.gear(.009, 12, .006, 'copper', .038, .016, .004, 'x', .3).cyl(.005, .005, .012, 'brass', .036, .03, -.02, 'x', 12).cyl(.006, .006, .04, 'steel', 0, .004, .022, 'x', 12).dial(.0072, .02, .012, .0355);
    return {p, eixo: h, vidro: -.012, w: .0265, hh: .0215};
  },
  prisma() {
    const p = new Painter(), h = .037; p.rb(.03, .012, .075, 'gun', 0, .004, -.02).rb(.02, .02, .05, 'gun', 0, .014, -.02).lathe([[.0215, 0], [.0255, .002], [.0262, .016], [.0225, .02], [.0215, .034], [.0245, .036], [.0245, .044], [.0205, .048], [.0205, .082], [.0245, .09], [.0255, .11], [.0225, .112]], 'brass', 0, h, .035, '-z', 36).tor(.0236, .0016, 'gun', 0, h, .036, 'z', TAU, 40);
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; p.box(k % 6 ? .0008 : .0016, k % 6 ? .0022 : .003, .001, 'black', Math.sin(a) * .0241, h + Math.cos(a) * .0241, .0352, 0, 0, -a); } p.cyl(.0235, .0235, .008, 'copper', 0, h, .009, 'z', 30); for (let k = 0; k < 20; k++) p.box(.0016, .0024, .009, 'brassD', Math.sin(k * .314) * .024, h + Math.cos(k * .314) * .024, .009, 0, 0, -k * .314);
    p.cyl(.009, .0095, .012, 'brass', 0, h + .026, -.025, 'y', 18).gear(.0105, 14, .005, 'copper', 0, h + .034, -.025, 'y', .3).cyl(.009, .0095, .012, 'brass', .026, h, -.025, 'x', 18).gear(.0105, 14, .005, 'copper', .034, h, -.025, 'x', .3); for (const z of [-.045, .005]) p.cyl(.005, .005, .036, 'steel', 0, .004, z, 'x', 12); p.cyl(.0205, .0205, .002, [0x2c6a70, .2, .06], 0, h, -.073, 'z', 24);
    return {p, eixo: h, vidro: .0345, r: .0216};
  },
  luneta() {
    const p = new Painter(), h = .05; p.lathe([[.0236, 0], [.028, .002], [.029, .022], [.0245, .028], [.0235, .05], [.0175, .062], [.0172, .2], [.0215, .22], [.0305, .25], [.0315, .3], [.0275, .302]], 'brass', 0, h, .09, '-z', 40).tor(.0258, .002, 'gun', 0, h, .091, 'z', TAU, 44).tor(.031, .0022, 'copper', 0, h, -.206, 'z', TAU, 36).tor(.0305, .0016, 'brassD', 0, h, -.17, 'z', TAU, 36);
    for (let k = 0; k < 36; k++) { const a = k / 36 * TAU; p.box(k % 9 ? .0008 : .0018, k % 9 ? .0024 : .0034, .001, 'black', Math.sin(a) * .0262, h + Math.cos(a) * .0262, .0902, 0, 0, -a); } p.cyl(.0248, .0248, .012, 'copper', 0, h, .052, 'z', 30).rb(.005, .012, .008, 'brass', -.022, h + .018, .052, 0, 0, .8); for (let k = 0; k < 24; k++) p.box(.0014, .0022, .013, 'brassD', Math.sin(k * .262) * .0252, h + Math.cos(k * .262) * .0252, .052, 0, 0, -k * .262);
    for (const z of [.0, -.1]) p.rb(.03, .026, .02, 'gun', 0, .014, z).tor(.0195, .0042, 'gun', 0, h, z, 'z', TAU, 28).rb(.012, .02, .016, 'gun', 0, h - .026, z).cyl(.0045, .0045, .044, 'steel', 0, .012, z, 'x', 10).gear(.0075, 9, .005, 'brass', .024, .012, z, 'x', .3);
    p.cyl(.0125, .0135, .016, 'brass', 0, h + .024, -.05, 'y', 22).cyl(.0112, .0112, .012, 'copper', 0, h + .037, -.05, 'y', 22).gear(.0125, 18, .004, 'brass', 0, h + .045, -.05, 'y', .3).cyl(.0125, .0135, .016, 'brass', .024, h, -.05, 'x', 22).gear(.0125, 18, .006, 'copper', .035, h, -.05, 'x', .3); for (let k = 0; k < 16; k++) p.box(.0008, .008, .001, 'black', Math.sin(k * .393) * .0128, h + .026, -.05 + Math.cos(k * .393) * .0128, 0, k * .393);
    p.dial(.0125, -.024, h + .004, -.045, 0, -1.1).tube([[-.02, h - .012, -.05], [-.03, .02, -.03], [-.022, .006, .0]], .0024, 'copper', 12).cyl(.026, .026, .002, [0x2c6a70, .2, .06], 0, h, -.209, 'z', 28).tube([[.0, h + .0175, -.09], [.006, h + .024, -.12], [0, h + .019, -.15]], .002, 'copper', 10);
    return {p, eixo: h, vidro: .0895, r: .0236};
  }
};
const optDef = {}; const optica = m => optDef[m] || (optDef[m] = (o => ({...o, geo: o.p.build()}))(comAlias(AL_MIRA, true, () => OPTICA[m]())));
const gunDef = {}; // geometria pronta, uma vez por arma
const PECAS = {p: 'body', i: 'iron', m: 'mag', g: 'spin', b: 'bolt', k: 'cano'};
// Acabamento só da versão em primeira pessoa: parafusos, gravações, molas, serrilhados, plaquetas. Os bonecos usam o modelo sem isto.
const cruz = (p, w, h, x, y, z, ry = 0) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) p.box(.0016, .0052, .0052, 'woodD', x, y + (j / 3 - .5) * h, z + (i / 5 - .5) * w, PI / 4, ry, 0); }; // zigrinado da madeira
const placa = (p, x, y, z, w, h, s = 'enamel') => { if (!ENFEITE) return; p.rb(.0022, h, w, 'brass', x, y, z, 0, 0, 0, .0008).rb(.0026, h * .7, w * .82, s, x, y, z, 0, 0, 0, .0006); for (let k = 0; k < 5; k++) p.box(.0029, h * .12, w * (k % 2 ? .3 : .5), 'soot', x, y + h * (.2 - k * .1), z); for (const a of [-1, 1]) p.sph(.0012, 'steel', x + Math.sign(x) * .0008, y, z + a * w * .455, 1, 1, 1, 6); };
const DETALHE = {
  rifle({p}) { for (const s of [-1, 1]) { p.voluta(.021, .0011, 'ouro', s * .0294, .022, -.17, 'x', 0, s).voluta(.013, .0009, 'ouro', s * .0294, .012, -.13, 'x', 2, -s).fila(9, [s * .0288, -.012, .045], [s * .0288, -.012, -.225], .0019, 'ouro').paraf(.0052, s * .0288, .04, .045, s > 0 ? 'x' : '-x').paraf(.0052, s * .0288, .0, .02, s > 0 ? 'x' : '-x').paraf(.0045, s * .0222, .0, .15, s > 0 ? 'x' : '-x'); cruz(p, .03, .05, s * .0185, -.07, .03); cruz(p, .06, .03, s * .0225, .0, .2); } placa(p, .0293, .05, -.02, .042, .018); p.mola(.0052, .0011, .07, 9, 'steel', .032, .062, -.02).tor(.009, .0018, 'steel', 0, -.052, .27, 'x', TAU, 16).tor(.009, .0018, 'steel', 0, -.004, -.42, 'x', TAU, 16).cyl(.0065, .0065, .02, 'copper', .032, .03, -.23, 'x', 12).gear(.0105, 11, .004, 'ouro', .0435, .03, -.23, 'x', .3).box(.014, .004, .02, 'gun', .034, .0, .03); for (let k = 0; k < 5; k++) p.tor(.0142, .0011, 'brass', 0, .05, -.6 + k * .008, 'z', TAU, 18); },
  pregos({p}) { for (const s of [-1, 1]) { p.fila(8, [s * .0285, .05, .03], [s * .0285, .05, -.17], .0021, 'steel').voluta(.018, .001, 'ouro', s * .0288, .016, -.03, 'x', 1, s).paraf(.005, s * .0285, .024, -.18, s > 0 ? 'x' : '-x').paraf(.0045, s * .0185, .034, -.44, s > 0 ? 'x' : '-x'); cruz(p, .03, .05, s * .0185, -.07, .03); } placa(p, .029, .03, -.12, .046, .02); p.dial(.011, .034, .04, .03, -.3, .5).tor(.034, .0016, 'copper', 0, .01, .185, 'z', TAU, 26).fila(8, [.02, .035, .12], [.02, .035, .26], .0016, 'brassD').mola(.0085, .0013, .06, 7, 'steel', 0, .034, -.515).cyl(.0085, .0085, .012, 'red', .03, -.004, .1, 'x', 14).gear(.0125, 12, .004, 'red', .04, -.004, .1, 'x', .45); },
  smg({p}) { for (let k = 0; k < 3; k++) p.tor(.0305, .0012, 'ouro', 0, .042, -.15 + k * .012, 'z', TAU, 28); for (const s of [-1, 1]) { p.voluta(.015, .001, 'ouro', s * .0296, .042, -.02, 'x', .5, s).paraf(.0045, s * .0178, .006, -.12, s > 0 ? 'x' : '-x').paraf(.0045, s * .0178, .006, .02, s > 0 ? 'x' : '-x'); cruz(p, .028, .05, s * .0175, -.065, .03); } placa(p, .0186, .004, -.05, .05, .016); p.mola(.0062, .0011, .06, 8, 'steel', .012, .074, -.01).tor(.008, .0016, 'steel', 0, .02, .075, 'x', TAU, 14).gear(.013, 12, .005, 'copper', 0, .042, .0665, 'z', .3, 4).rb(.012, .022, .03, 'leather', 0, .058, .2); },
  vespa({p}) { for (const s of [-1, 1]) { cruz(p, .07, .028, s * .0205, .006, -.12); cruz(p, .03, .05, s * .0175, -.06, .05); p.paraf(.0045, s * .0205, .012, .06, s > 0 ? 'x' : '-x').paraf(.004, s * .0215, -.02, .15, s > 0 ? 'x' : '-x'); } for (let k = 0; k < 4; k++) p.tor(.0265, .001, k % 2 ? 'ouro' : 'brass', 0, .04, .02 + k * .008, 'z', TAU, 26); placa(p, .0218, -.018, .21, .05, .022); p.voluta(.013, .001, 'ouro', .0212, -.05, .2, 'x').voluta(.013, .001, 'ouro', -.0212, -.03, .2, 'x', 0, -1).tor(.009, .0018, 'steel', 0, -.074, .28, 'x', TAU, 16).tor(.008, .0016, 'steel', 0, .014, -.42, 'x', TAU, 16).mola(.0055, .001, .05, 8, 'steel', -.02, .062, -.04).rb(.05, .006, .006, 'brass', 0, .02, -.195); },
  bacamarte({p}) { for (const s of [-1, 1]) { p.voluta(.02, .0011, 'ouro', s * .0378, .012, -.11, 'x', .3, s).voluta(.012, .0009, 'ouro', s * .0378, .03, -.07, 'x', 2, -s).paraf(.006, s * .0378, .004, -.155, s > 0 ? 'x' : '-x').paraf(.005, s * .0378, .045, -.015, s > 0 ? 'x' : '-x'); cruz(p, .07, .04, s * .0235, -.03, .17); } placa(p, .0384, -.004, -.05, .04, .015); p.tor(.009, .0018, 'steel', 0, -.092, .28, 'x', TAU, 16).fila(10, [-.055, .066, -.12], [-.0555, -.004, -.12], .0018, 'ouro').rb(.05, .0025, .08, 'ouro', 0, .0635, -.1).voluta(.012, .0011, 'gun', 0, .0655, -.11, 'y').box(.005, .02, .006, 'steel', -.008, -.02, -.026, .3).box(.005, .02, .006, 'steel', .008, -.02, -.014, .3); },
  bomba({p}) { for (const s of [-1, 1]) { p.voluta(.02, .0011, 'ouro', s * .0258, .022, -.125, 'x', 0, s).paraf(.0055, s * .0255, .012, .03, s > 0 ? 'x' : '-x').paraf(.0045, s * .0255, .05, .035, s > 0 ? 'x' : '-x'); cruz(p, .03, .045, s * .0205, -.055, .045); cruz(p, .06, .035, s * .0235, -.03, .2); } placa(p, .0262, .008, -.04, .046, .016); p.fila(9, [.0258, -.008, .04], [.0258, -.008, -.16], .0018, 'ouro').tor(.009, .0018, 'steel', 0, -.088, .28, 'x', TAU, 16).tor(.008, .0016, 'steel', 0, -.006, -.62, 'x', TAU, 16).rb(.034, .003, .19, 'ouro', 0, .0708, -.06).mola(.006, .0011, .05, 8, 'steel', .0262, .058, -.03).cyl(.006, .006, .055, 'gun', 0, -.012, .012, 'x', 12); for (let k = 0; k < 4; k++) p.tor(.018, .001, 'ouro', 0, .05, -.24 - k * .008, 'z', TAU, 22); },
  agulha({p}) { for (const s of [-1, 1]) { p.voluta(.016, .001, 'ouro', s * .0276, .024, -.14, 'x', .4, s).voluta(.01, .0009, 'ouro', s * .0276, .022, -.09, 'x', 2.4, -s).paraf(.005, s * .0256, .0, -.02, s > 0 ? 'x' : '-x').paraf(.0045, s * .0236, .006, -.52, s > 0 ? 'x' : '-x'); cruz(p, .09, .026, s * .0235, .002, -.4); cruz(p, .032, .05, s * .0195, -.07, .035); } placa(p, .0278, .028, -.18, .036, .016); for (let k = 0; k < 9; k++) p.tor(.0146 - k * .00012, .0009, k % 3 ? 'gun' : 'ouro', 0, .04, -.8 - k * .006, 'z', TAU, 18); p.tor(.0095, .0018, 'steel', 0, -.02, -.56, 'x', TAU, 16).tor(.0095, .0018, 'steel', 0, -.078, .28, 'x', TAU, 16).mola(.0065, .0011, .08, 11, 'steel', -.03, .05, -.05).gear(.012, 12, .005, 'copper', -.0555, .012, -.2, 'x', .3).fila(6, [0, .061, .11], [0, .061, .28], .002, 'ouro'); },
  magneto({p}) { for (const s of [-1, 1]) { const q = s > 0 ? 'x' : '-x'; for (const k of [-1, 1]) p.paraf(.0042, s * .0292, .02 + k * .032, -.035, q); p.paraf(.0045, s * .0292, .02, -.1325, q).voluta(.0165, .0011, 'ouro', s * .0188, .02, .004, 'x', 2.4, s).voluta(.013, .001, 'ouro', s * .0192, .016, .12, 'x', 0, s).fila(7, [s * .0212, .066, .02], [s * .0212, .066, -.165], .0017, 'ouro').paraf(.004, s * .0238, -.003, -.448, q); cruz(p, .03, .05, s * .0185, -.07, .03); cruz(p, .1, .018, s * .0225, -.003, -.33); cruz(p, .05, .026, s * .0195, .006, .2); }
    placa(p, .0196, .022, .24, .05, .018); placa(p, -.0216, .066, -.02, .05, .012); for (let k = 0; k < 5; k++) p.tor(.0108, .0011, k % 2 ? 'ouro' : 'brass', 0, .05, -.615 - k * .005, 'z', TAU, 20); p.tor(.0165, .0014, 'ouro', 0, .05, -.7225, 'z', TAU, 26).tor(.009, .0018, 'steel', 0, -.094, .27, 'x', TAU, 16).tor(.008, .0016, 'steel', 0, -.03, -.44, 'x', TAU, 16).mola(.0058, .001, .05, 8, 'steel', .031, .073, -.13).cyl(.0045, .0045, .06, 'steel', .031, .073, -.13, 'z', 10); for (const z of [.19, .245]) p.cyl(.0218, .0218, .008, 'leather', 0, -.042, z, 'z', 24); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; p.sph(.0015, 'steel', -.0365, .02 + Math.cos(a) * .0175, -.07 + Math.sin(a) * .0175, 1, 1, 1, 6); } },
  alavanca({p}) { for (const s of [-1, 1]) { p.voluta(.024, .0012, 'brassD', s * .0212, .02, -.03, 'x', 0, s).voluta(.014, .001, 'brassD', s * .0212, .034, -.13, 'x', 2, -s).voluta(.012, .001, 'brassD', s * .0212, .0, -.13, 'x', 4, s).paraf(.005, s * .0212, .046, .0, s > 0 ? 'x' : '-x').paraf(.005, s * .0212, -.012, .012, s > 0 ? 'x' : '-x'); cruz(p, .1, .024, s * .0215, .014, -.26); cruz(p, .06, .036, s * .0215, -.022, .16); } p.fila(8, [.0214, .058, .01], [.0214, .058, -.15], .0016, 'brassD').fila(8, [-.0214, .058, .01], [-.0214, .058, -.15], .0016, 'brassD').tor(.009, .0018, 'steel', 0, -.092, .28, 'x', TAU, 16).tor(.008, .0016, 'steel', 0, .0, -.64, 'x', TAU, 16); for (let k = 0; k < 6; k++) p.box(.0012, .006, .0012, 'ouro', 0, .0636, -.24 - k * .07); placa(p, .0217, -.05, .2, .05, .02, 'ouro'); },
  gatling({p}) { for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; p.sph(.0028, 'ouro', Math.sin(a) * .0672, .03 + Math.cos(a) * .0672, -.01, 1, 1, 1, 6).sph(.0028, 'ouro', Math.sin(a) * .0672, .03 + Math.cos(a) * .0672, -.19, 1, 1, 1, 6); } for (const s of [-1, 1]) p.voluta(.024, .0012, 'ouro', s * .0628, .02, -.13, 'x', 0, s); placa(p, .0634, .035, -.145, .05, .022); p.voluta(.03, .0014, 'brassD', 0, .03, .0315, 'z').mola(.0075, .0012, .1, 12, 'steel', -.036, .086, -.1).tor(.05, .0016, 'copper', 0, .03, -.05, 'z', TAU, 30).gear(.017, 14, .008, 'copper', -.03, .098, -.05, 'y', .3); for (const s of [-1, 1]) cruz(p, .03, .05, s * .0185, -.085, .05); },
  lewis({p}) { for (const s of [-1, 1]) { p.voluta(.02, .0011, 'ouro', s * .0286, .022, -.17, 'x', 0, s).fila(9, [s * .0285, -.012, .06], [s * .0285, -.012, -.22], .0019, 'ouro').paraf(.0055, s * .0285, .04, .045, s > 0 ? 'x' : '-x').paraf(.0055, s * .0285, .04, -.21, s > 0 ? 'x' : '-x'); cruz(p, .03, .05, s * .0185, -.07, .04); cruz(p, .06, .036, s * .0225, -.004, .19); } placa(p, .029, .026, -.1, .056, .024); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; p.cyl(.0032, .0032, .38, 'steel', Math.cos(a) * .0355, .03 + Math.sin(a) * .0355, -.44, 'z', 6); } p.mola(.0065, .0012, .09, 11, 'steel', .034, .062, -.12).tor(.0095, .0018, 'steel', 0, -.058, .27, 'x', TAU, 16).cyl(.008, .008, .02, 'copper', .034, .0, .05, 'x', 12).gear(.0115, 11, .004, 'ouro', .046, .0, .05, 'x', .3); },
  arco({p}) { for (const s of [-1, 1]) { p.voluta(.018, .001, 'copper', s * .0286, .008, -.12, 'x', 0, s).paraf(.005, s * .0286, .004, .03, s > 0 ? 'x' : '-x').paraf(.005, s * .0286, .004, -.17, s > 0 ? 'x' : '-x'); cruz(p, .03, .05, s * .0185, -.068, .03); cruz(p, .06, .034, s * .0215, -.006, .18); } placa(p, .0312, .036, -.09, .05, .02); for (let k = 0; k < 14; k++) p.tor(.0215, .0011, 'copper', 0, .05, -.22 - k * .0125, 'z', TAU, 18); p.tube([[.02, .0, .1], [.036, -.01, .05], [.034, -.03, -.02], [.02, -.03, -.09]], .0036, 'rubber', 16).cyl(.006, .006, .01, 'brass', .02, .002, .102, 'z', 10).mola(.006, .0011, .06, 9, 'steel', -.022, .062, .03).gear(.012, 12, .005, 'ouro', -.031, .03, .02, 'x', .3); },
  revolver({p}) { for (const s of [-1, 1]) { cruz(p, .03, .06, s * .0165, -.045, .035); p.voluta(.011, .0009, 'ouro', s * .0146, .044, .012, 'x', 0, s).paraf(.0035, s * .0146, .02, -.09, s > 0 ? 'x' : '-x').paraf(.0035, s * .0146, .062, .02, s > 0 ? 'x' : '-x').box(.0012, .004, .12, 'ouro', s * .0056, .08, -.22); } for (let k = 0; k < 4; k++) p.tor(.0132, .0009, 'ouro', 0, .06, -.14 - k * .006, 'z', TAU, 18); p.mola(.0088, .001, .06, 9, 'steel', 0, .034, -.2).tor(.008, .0016, 'brass', 0, -.112, .06, 'x', TAU, 14); placa(p, .0146, .078, -.05, .034, .009); },
  mola({p}) { for (const s of [-1, 1]) p.fila(5, [s * .0158, .0065, -.012], [s * .0158, .0065, -.058], .0013, 'latao').voluta(.0085, .0008, 'latao', s * .0158, .034, .004, 'x', s > 0 ? 0 : 2.2, s); p.tor(.0132, .0011, 'cobre', 0, .058, -.262, 'z', TAU, 22).tor(.0098, .0009, 'steel', 0, .058, -.246, 'z', TAU, 18).tor(.0098, .0009, 'steel', 0, .058, -.226, 'z', TAU, 18).tor(.0062, .0014, 'steel', 0, -.1015, .0315, 'x', TAU, 14); },
  sinal({p}) { for (const s of [-1, 1]) { cruz(p, .028, .06, s * .0165, -.045, .03); p.voluta(.011, .0009, 'ouro', s * .0156, .034, -.022, 'x', 0, s).paraf(.0035, s * .0156, .018, .006, s > 0 ? 'x' : '-x'); } placa(p, .0168, .014, -.02, .03, .009); p.mola(.005, .0009, .03, 6, 'steel', 0, .058, -.02); }
};
/* Acabamento por arma: aço azulado e nogueira na maioria; latão nas guarnições de todas e no corpo das que pedem (Colibri, bacamarte, Gatling, repetidora, Duquesa, garrucha).
   Gravação só nas de corpo de latão. Mostrador só nas armas elétricas, onde ele mede carga. */
const LATAO = {...AL_ARMA, brass: 'latao', brassD: 'gun'}, AL_DE = {pregos: {...AL_ARMA, verdi: 'oliva'}, smg: LATAO, bacamarte: LATAO, gatling: LATAO, sinal: LATAO, revolver: LATAO};
function montaGun(id) {
  const al = AL_DE[id] || AL_ARMA, m = MOSTRADOR; MOSTRADOR = id === 'magneto' || id === 'arco'; const d = comAlias(al, true, () => GUN[id]()); if (!MOSTRADOR) d.dial = null; if (DET === 1 && DETALHE[id]) comAlias(al, id === 'alavanca' || al === LATAO, () => DETALHE[id](d)); MOSTRADOR = m; { const [x, y, z] = d.muz, f = {bacamarte: 0, arco: 0, colosso: 0, gatling: 0, bomba: .0125, lewis: .0075, pregos: 0, sinal: .016, mola: .0062}[id] ?? .0068; if (f) (d.k || d.p).cyl(f, f, .003, 'soot', x - (d.k ? d.H[0] : 0), y - (d.k ? d.H[1] : 0), z - (d.k ? d.H[2] : 0) + .0085, 'z', 14); } for (const k in PECAS) if (d[k]) d[PECAS[k]] = d[k].build(); return d; }
function gun(id) { return gunDef[id] || (gunDef[id] = montaGun(id)); }
// Lista [geometria, posição] da arma montada, para bonecos e ícones.
function pecas(d, id, mira, og) { const L = [[d.body, [0, 0, 0]], [d.spin, d.gp], [d.bolt, d.bp]]; if (!d.mo) L.push([d.mag, [0, 0, 0]]); if (d.cano) L.push([d.cano, d.H]); if (mira === 'ferro') L.push([d.iron, [0, 0, 0]]); else L.push([og, [0, d.rail[0], d.rail[1]]]); return L; }

/* ═════════ Mãos ═════════ */
const mao = s => MAOS[s > 0 ? 'mD' : 'mE'], antebraco = s => MAOS[s > 0 ? 'aD' : 'aE'];
const qE = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), qB = (a, b, c) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(...a), V3(...b), V3(...c)));
// Orientações da mão: G punho, U sob o cano, T alça por cima, V vertical, S puxa o ferrolho pela esquerda, B ferrolho à direita, P apoio de pistola, M cabo da manivela por cima, C pinça, D ferrolho por cima.
const POSE = {G: qE(.3, 0, 0), U: qB([0, 1, 0], [0, 0, -1], [-1, 0, 0]).multiply(qE(0, 0, .12)), T: qB([0, -1, 0], [0, 0, -1], [1, 0, 0]), V: qE(-.1, 0, 0), S: qE(.1, -.75, .5), B: qE(-.2, .5, -.95), P: qE(.35, .25, .1), C: qE(-.35, -.5, -.7), R: qE(-.45, .55, .5), L: qE(-.55, 0, 0), D: qE(-.15, -.35, 1.25), F: qE(-.5, -.35, -.35), M: qE(.42, -.3, 0).multiply(qB([0, -1, 0], [1, 0, 0], [0, 0, 1]))};

/* ═════════ Quadros-chave ═════════ */
const suave = t => t * t * (3 - 2 * t);
function kf(T, t, o) { let i = 0; while (i < T.length - 2 && t > T[i + 1][0]) i++; const a = T[i], b = T[i + 1] || a, k = b[0] > a[0] ? suave(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)) : 0; for (let j = 1; j < a.length; j++) o[j - 1] = a[j] + (b[j] - a[j]) * k; return o; }
const _qa = new THREE.Quaternion();
/* Trilhas de recarga em tempo 0..1. Até .66 troca o pente; de .66 a 1 arma o ferrolho (só com a arma vazia).
   g arma, m pente, l/r mãos [t, âncora, x, y, z, pose, fecho], b ferrolho, k canos, c tambor, ev sons. Âncoras: 0 repouso, 1 pente, 2 ferrolho, 3 canos. */
function trilhaPente(d, o = {}) {
  const [ox, oy, oz] = d.out || [-.09, -.32, .06], P0 = d.pose || 'U', bz = o.dir; const l = [[0, 0, 0, 0, 0, P0, 1], [.06, 0, -.01, -.035, .02, P0, .1], [.15, 1, -.012, -.01, .006, 'V', .35], [.19, 1, 0, 0, 0, 'V', 1], [.31, 1, 0, 0, 0, 'V', 1], [.35, 1, 0, 0, 0, 'V', 1], [.5, 1, 0, 0, 0, 'V', 1], [.535, 1, -.012, -.035, .01, 'V', .25], [.56, 1, 0, -.008, 0, 'V', .7], [.66, 0, 0, 0, 0, P0, 1]];
  const r = [[0, 0, 0, 0, 0, 'G', 1], [1, 0, 0, 0, 0, 'G', 1]]; if (bz) { r.splice(1, 0, [.69, 0, 0, 0, 0, 'G', 1], [.77, 2, 0, 0, 0, 'B', .9], [.83, 2, 0, 0, 0, 'B', 1], [.88, 2, 0, 0, 0, 'B', .8], [.96, 0, 0, 0, 0, 'G', 1]); l.push([1, 0, 0, 0, 0, P0, 1]); } else l.push([.69, 0, 0, 0, 0, P0, 1], [.77, 2, 0, 0, 0, o.bp || 'S', .8], [.83, 2, 0, 0, 0, o.bp || 'S', 1], [.87, 2, -.03, .012, .02, o.bp || 'S', .3], [.97, 0, 0, 0, 0, P0, 1], [1, 0, 0, 0, 0, P0, 1]);
  const q = o.peso || 1, u = o.sobe || .07; return {l, r, g: [[0, 0, 0, 0, 0, 0, 0], [.12, -.05, .02 + u, -.02, .24, .3, -.42], [.19, -.05, .014 + u, -.02, .22, .3, -.46], [.235, -.05, .036 * q + u, -.02, .3, .28, -.42], [.33, -.05, .014 + u, -.02, .18, .34, -.5], [.42, -.05, .02 + u, -.02, .2, .32, -.48], [.5, -.05, .04 * q + u, -.02, .32, .28, -.38], [.535, -.05, .014 + u, -.02, .22, .28, -.4], [.56, -.05, .05 * q + u, -.02, .34, .26, -.36], [.66, 0, .01, 0, .04, .04, -.05], [.76, bz ? -.03 : .01, .02, .02, .12, bz ? .1 : -.1, bz ? .14 : .3], [.83, bz ? -.03 : .01, .014, .05, .06, bz ? .12 : -.08, bz ? .18 : .36], [.87, bz ? -.03 : .01, .024, .0, .16, bz ? .1 : -.1, bz ? .12 : .28], [1, 0, 0, 0, 0, 0, 0]],
    m: [[0, 0, 0, 0, 0, 0, 0, 1], [.19, 0, 0, 0, 0, 0, 0, 1], [.235, ...(d.sai || [ox * .1, oy * .14, oz * .1]), d.sai ? 0 : .12, 0, 0, 1], [.32, ox, oy, oz, .5, 0, .3, 1], [.35, ox, oy, oz, .5, 0, .3, 1], [.46, ...(d.sai || [ox * .1, oy * .16, oz * .14]), d.sai ? 0 : .12, 0, d.sai ? 0 : .04, 1], [.5, 0, -.004, 0, 0, 0, 0, 1], [.56, 0, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 0, 1]],
    b: [[0, 0], [.77, 0], [.83, 1], [.87, 1], [.892, 0], [1, 0]], ev: [[.2, 'clic'], [.235, 'solta'], [.5, 'encaixe'], [.56, 'trava'], [.83, 'ferro'], [.88, 'trava']]};
}
// Armas de cartucho avulso: três trilhas (entrada, laço por cartucho, saída). A saída arma a ação se a arma esvaziou.
function trilhaUm(o) {
  const [x, y, z] = o.traz, {G1, mao, solta, volta} = o, R0 = [[0, 0, 0, 0, 0, 'G', 1], [1, 0, 0, 0, 0, 'G', 1]], b0 = [[0, 0], [1, 0]], fora = [x, y, z, .3, 0, 0], S = (k, dy = 0, rx = 0) => [k, G1[0], G1[1] + dy, G1[2], G1[3] + rx, G1[4], G1[5]], M = (a, b, c) => ({[mao]: a, [mao === 'l' ? 'r' : 'l']: o.outra}), P = o.pose;
  const ini = {...M([[0, ...solta], [.35, solta[0], solta[1] + (mao === 'l' ? -.02 : .03), solta[2] - .035, solta[3] + .02, solta[4], .15], [1, 1, 0, 0, 0, P, .85]]), g: [[0, 0, 0, 0, 0, 0, 0], S(1)], m: [[0, ...fora, 0], [1, ...fora, 0]], b: b0, ev: [[.1, 'clic']]};
  const laco = {...M([[0, 1, 0, 0, 0, P, .85], [.7, 1, 0, 0, 0, P, .85], [.8, 1, 0, 0, .01, P, .4], [1, 1, 0, 0, 0, P, .85]]), g: [S(0), S(.45, -.004), S(.62, .012, .05), S(.72, .016, .06), S(1)], m: [[0, ...fora, 1], [.48, ...o.perto, .12, 0, 0, 1], [.7, ...o.dentro, 0, 0, 0, 1], [.74, ...o.dentro, 0, 0, 0, 0], [1, ...fora, 0]], b: b0, ev: [[.5, 'solta'], [.69, 'cartucho']]};
  return {...ini, um: 1, ini, laco, fim: {...M([[0, 1, 0, 0, 0, P, .85], [.4, ...volta], [1, ...volta]]), ...(o.fimR || {}), g: [S(0), [.4, 0, .01, 0, .04, 0, -.05], [.68, -.004, .004, .03, .08, .02, -.08], [.86, 0, .008, -.01, -.02, 0, -.02], [1, 0, 0, 0, 0, 0, 0]], m: [[0, ...fora, 0], [1, ...fora, 0]], b: [[0, 0], [.46, 0], [.66, 1], [.74, 1], [.92, 0], [1, 0]], ev: [[.6, 'puxa'], [.9, 'empurra']]}};
}
const TRI = {
  pregos: d => trilhaPente(d), vespa: d => trilhaPente(d, {dir: 1, sobe: .04}), lewis: d => trilhaPente(d, {dir: 1, peso: 1.3, sobe: -.01}),
  bomba: () => trilhaUm({mao: 'l', pose: 'F', traz: [-.1, -.32, .1], perto: [-.004, -.026, .02], dentro: [0, .012, -.05], G1: [-.06, .1, -.03, .36, .3, -.72], solta: [2, 0, 0, 0, 'U', 1], volta: [2, 0, 0, 0, 'U', 1], outra: [[0, 0, 0, 0, 0, 'G', 1], [1, 0, 0, 0, 0, 'G', 1]]}),
  alavanca: () => trilhaUm({mao: 'r', pose: 'R', traz: [.12, -.28, .16], perto: [.012, -.004, .022], dentro: [-.012, 0, -.03], G1: [-.11, .1, -.05, .2, -.3, .62], solta: [0, 0, 0, 0, 'G', 1], volta: [0, 0, 0, 0, 'G', 1], outra: [[0, 0, 0, 0, 0, 'U', 1], [1, 0, 0, 0, 0, 'U', 1]], fimR: {r: [[0, 1, 0, 0, 0, 'R', .85], [.4, 2, 0, 0, 0, 'G', .9], [.66, 2, 0, 0, 0, 'L', .95], [.74, 2, 0, 0, 0, 'L', .95], [.92, 2, 0, 0, 0, 'G', .95], [1, 0, 0, 0, 0, 'G', 1]]}}),
  sinal: () => ({ // abre o cano, ejeta e põe um sinalizador novo
    k: [[0, 0], [.08, 0], [.18, 1], [.64, 1], [.71, 0], [1, 0]], b: [[0, 0], [1, 0]],
    g: [[0, 0, 0, 0, 0, 0, 0], [.08, 0, .02, .02, .1, .1, .1], [.18, -.05, .08, .02, .42, .3, -.25], [.26, -.05, .1, .03, .6, .3, -.25], [.45, -.07, .09, -.02, .4, .42, -.32], [.52, -.07, .105, -.03, .46, .4, -.3], [.62, -.04, .07, .0, .3, .2, -.2], [.71, 0, .0, .02, -.08, 0, .05], [.8, 0, .02, 0, .06, 0, 0], [1, 0, 0, 0, 0, 0, 0]],
    m: [[0, -.1, -.3, .1, 0, 0, 0, 0], [.27, -.12, -.3, .16, .3, 0, 0, 0], [.28, -.12, -.3, .16, .3, 0, 0, 1], [.43, -.004, .055, .05, -.62, 0, 0, 1], [.52, 0, .028, .012, -.62, 0, 0, 1], [.54, 0, .028, .012, -.62, 0, 0, 0], [1, -.1, -.3, .1, 0, 0, 0, 0]],
    l: [[0, 0, 0, 0, 0, 'P', 1], [.08, 0, -.02, .01, 0, 'P', .4], [.17, 0, -.02, .1, -.13, 'V', .5], [.24, 0, -.1, -.1, .05, 'V', .4], [.3, 1, 0, 0, 0, 'F', .9], [.53, 1, 0, 0, 0, 'F', .9], [.58, 1, -.01, .0, .03, 'F', .4], [.74, 0, 0, 0, 0, 'P', 1], [1, 0, 0, 0, 0, 'P', 1]], r: [[0, 0, 0, 0, 0, 'G', 1], [1, 0, 0, 0, 0, 'G', 1]],
    ev: [[.1, 'clic'], [.19, 'ejeta'], [.5, 'solta'], [.52, 'encaixe'], [.7, 'trava']]}),
  magneto: d => trilhaPente(d), rifle: d => trilhaPente(d), smg: d => trilhaPente(d), agulha: d => trilhaPente(d, {dir: 1}), arco: d => trilhaPente(d, {dir: 1}), mola: d => trilhaPente(d, {bp: 'D', sobe: .13}),
  gatling: d => { const t = trilhaPente(d, {peso: 1.5, dir: 1, sobe: .05}); return t; },
  bacamarte: () => ({ // bascula os canos, ejeta, põe dois cartuchos e fecha
    k: [[0, 0], [.08, 0], [.17, 1], [.6, 1], [.66, 0], [1, 0]], b: [[0, 0], [.72, 0], [.8, 1], [1, 1]], b0: 1,
    g: [[0, 0, 0, 0, 0, 0, 0], [.08, 0, .01, .02, .12, .1, -.12], [.17, -.04, .04, .03, .42, .26, -.24], [.23, -.05, .05, .04, .5, .28, -.28], [.42, -.06, .045, .0, .4, .34, -.32], [.5, -.06, .06, -.01, .48, .32, -.28], [.58, -.04, .04, .02, .36, .2, -.16], [.66, 0, -.012, .02, -.1, .02, .02], [.76, 0, .01, .01, .08, 0, 0], [1, 0, 0, 0, 0, 0, 0]],
    m: [[0, 0, -.4, .2, 0, 0, 0, 0], [.26, -.12, -.36, .2, .4, .5, 0, 0], [.27, -.12, -.36, .2, .4, .5, 0, 1], [.42, -.01, .055, .055, -.62, 0, 0, 1], [.5, 0, 0, 0, -.62, 0, 0, 1], [.52, 0, 0, 0, -.62, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0]],
    l: [[0, 3, 0, 0, 0, 'U', 1], [.17, 3, 0, 0, 0, 'U', 1], [.21, 3, -.02, -.04, .02, 'U', .2], [.3, 1, 0, 0, 0, 'F', .85], [.5, 1, 0, 0, 0, 'F', .85], [.53, 1, 0, .01, .03, 'F', .2], [.6, 3, 0, 0, 0, 'U', .9], [.66, 3, 0, 0, 0, 'U', 1], [1, 3, 0, 0, 0, 'U', 1]], r: [[0, 0, 0, 0, 0, 'G', 1], [1, 0, 0, 0, 0, 'G', 1]],
    ev: [[.1, 'clic'], [.17, 'ejeta'], [.48, 'solta'], [.51, 'encaixe'], [.65, 'pancada'], [.79, 'trava']]}),
  revolver: () => ({ // abre o tambor, ejeta, encaixa o carregador rápido e fecha com o pulso
    c: [[0, 0], [.08, 0], [.15, 1], [.64, 1], [.7, 0], [1, 0]], b: [[0, 0], [1, 0]],
    g: [[0, 0, 0, 0, 0, 0, 0], [.08, 0, .02, .02, .1, .1, .1], [.15, -.05, .07, .02, .25, .25, -.4], [.22, -.05, .1, .04, 1.05, .2, -.3], [.27, -.05, .085, .04, .95, .2, -.3], [.38, -.07, .12, -.02, .12, .55, -.5], [.5, -.07, .13, -.03, .2, .55, -.46], [.6, -.06, .11, .0, .12, .46, -.4], [.64, 0, .06, .03, .15, .12, -.5], [.7, 0, .02, .02, .06, 0, .3], [.8, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0]],
    m: [[0, -.1, -.3, .1, 0, 0, 0, 0], [.27, -.12, -.3, .16, 0, 0, 0, 0], [.28, -.12, -.3, .16, 0, 0, 0, 1], [.42, -.004, .0, .06, 0, 0, 0, 1], [.5, 0, 0, .012, 0, 0, 0, 1], [.54, 0, 0, .012, 0, 0, 1, 1], [.6, -.06, -.2, .14, 0, 0, 1, 1], [.62, -.1, -.3, .14, 0, 0, 1, 0], [1, 0, 0, 0, 0, 0, 0, 0]],
    l: [[0, 0, 0, 0, 0, 'P', 1], [.08, 0, -.02, .01, 0, 'P', .4], [.16, 0, -.05, .05, -.03, 'V', .3], [.24, 0, -.1, -.1, .05, 'V', .4], [.3, 1, 0, 0, 0, 'F', .95], [.54, 1, 0, 0, 0, 'F', .95], [.6, 1, 0, 0, 0, 'F', .8], [.72, 0, 0, 0, 0, 'P', 1], [1, 0, 0, 0, 0, 'P', 1]], r: [[0, 0, 0, 0, 0, 'G', 1], [1, 0, 0, 0, 0, 'G', 1]],
    ev: [[.13, 'clic'], [.23, 'ejeta'], [.49, 'encaixe'], [.54, 'clic'], [.7, 'trava']]})
};
// Ciclo do ferrolho da Agulha depois de cada tiro: a mão direita larga o punho e trabalha a alavanca.
const FERROLHO = {r: [[0, 0, 0, 0, 0, 'G', 1], [.2, 2, 0, 0, 0, 'B', .85], [.3, 2, 0, 0, 0, 'B', 1], [.8, 2, 0, 0, 0, 'B', 1], [1, 0, 0, 0, 0, 'G', 1]], b: [[0, 0, 0], [.22, 0, 0], [.34, 1, 0], [.52, 1, 1], [.58, 1, 1], [.72, 1, 0], [.82, 0, 0], [1, 0, 0]], g: [[0, 0, 0, 0, 0, 0, 0], [.22, 0, .004, .01, .03, .02, -.08], [.34, -.005, .006, .01, .05, .03, -.16], [.52, -.005, 0, .035, .02, .04, -.15], [.72, -.005, .006, 0, .06, .03, -.14], [.82, 0, .002, .004, .02, .01, -.05], [1, 0, 0, 0, 0, 0, 0]]};
FERROLHO.ev = [[.3, 'clic'], [.5, 'ferro', 1], [.8, 'trava']];
const RG = [[0, 0, 0, 0, 0, 'G', 1], [1, 0, 0, 0, 0, 'G', 1]], CICLO = {
  agulha: FERROLHO,
  bomba: {r: RG, l: [[0, 2, 0, 0, 0, 'U', 1], [1, 2, 0, 0, 0, 'U', 1]], b: [[0, 0], [.24, 0], [.47, 1], [.56, 1], [.82, 0], [1, 0]], g: [[0, 0, 0, 0, 0, 0, 0], [.24, 0, .004, 0, .03, 0, -.03], [.47, -.004, -.008, .04, .1, .03, -.12], [.56, -.004, -.006, .038, .09, .03, -.12], [.82, 0, .008, -.018, -.04, 0, -.03], [1, 0, 0, 0, 0, 0, 0]], ev: [[.3, 'puxa'], [.44, 'solta', 1], [.78, 'empurra']]},
  alavanca: {r: [[0, 0, 0, 0, 0, 'G', 1], [.14, 2, 0, 0, 0, 'G', .95], [.44, 2, 0, 0, 0, 'L', .95], [.54, 2, 0, 0, 0, 'L', .95], [.82, 2, 0, 0, 0, 'G', .95], [1, 0, 0, 0, 0, 'G', 1]], b: [[0, 0], [.16, 0], [.44, 1], [.54, 1], [.82, 0], [1, 0]], g: [[0, 0, 0, 0, 0, 0, 0], [.16, 0, 0, .005, .02, 0, 0], [.44, 0, .012, .02, .15, .03, -.07], [.54, 0, .012, .02, .14, .03, -.07], [.82, 0, -.002, -.004, -.03, 0, 0], [1, 0, 0, 0, 0, 0, 0]], ev: [[.2, 'puxa'], [.42, 'solta', 1], [.76, 'empurra']]}
};
// Fuzil Magneto: 0 mão no fuste, 1 mão na manivela. A mão acompanha o giro porque a âncora é a própria manivela.
const MANIVELA = [[0, 0, 0, 0, 0, 'U', 1], [.45, 0, -.06, .02, .1, 'M', .15], [1, 2, 0, 0, 0, 'M', 1]];
const CARGA0 = new THREE.Color(0x240806), CARGA1 = new THREE.Color(0xff2410).multiplyScalar(3.4);
const INSPECAO = [[0, 0, 0, 0, 0, 0, 0], [.14, -.07, .05, .04, .1, .85, .3], [.2, -.07, .055, .04, .12, .95, .38], [.4, -.08, .05, .03, .16, 1.05, .28], [.52, -.05, .03, .0, .55, .1, -.2], [.64, -.12, .06, -.14, .3, -.62, -.5], [.84, -.13, .065, -.15, .34, -.74, -.58], [1, 0, 0, 0, 0, 0, 0]];

/* ═════════ Arma em primeira pessoa ═════════ */
function makeView(id, mira) {
  const d = gun(id), r = new THREE.Group(), mk = (g, mat = matGun) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m; }, o = {r, d, id, mira};
  if (id === 'colosso') { o.spin = []; o.lado = []; for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.set(s * .5, -.36, -.35); h.rotation.y = s * .07; const sp = mk(d.spin); h.add(mk(d.body), sp); o.spin.push(sp); o.lado.push(h); r.add(h); } return o; }
  const pt = o.partes = {body: mk(d.body), mag: mk(d.mag)}; r.add(pt.body); o.mag = new THREE.Group(); o.mag.add(pt.mag); r.add(o.mag); o.spin = pt.spin = mk(d.spin); o.spin.position.set(...d.gp); r.add(o.spin); o.bolt = pt.bolt = mk(d.bolt); o.bolt.position.set(...d.bp); r.add(o.bolt); if (d.cano) { o.cano = pt.cano = mk(d.cano); o.cano.position.set(...d.H); r.add(o.cano); }
  if (d.dial) { const [q, x, y, z, rx, ry] = d.dial, n = new Painter(); n.box(q * .1, q * .75, q * .06, 'red', 0, q * .3, q * .34).cyl(q * .13, q * .13, q * .1, 'brass', 0, 0, q * .34, 'z', 10); o.ndl = mk(n.build()); const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.set(rx, ry, 0, 'YXZ'); h.add(o.ndl); r.add(h); }
  if (d.bob) o.bob = d.bob.map(([z, R]) => { const c = new THREE.MeshBasicMaterial({color: CARGA1.clone()}), m = mk(new THREE.CylinderGeometry(R * .93, R * .93, .0125, 32, 1, true).rotateX(PI / 2), c); m.position.set(0, .05, z); r.add(m); for (const s of [-1, 1]) { const l = mk(new THREE.CapsuleGeometry(.0056, .007, 5, 14), c); l.position.set(s * .0275, .0985, z); r.add(l); } return c; }); // fenda da bobina e par de lâmpadas, acesos conforme a carga
  if (mira === 'ferro') { r.add(pt.iron = mk(d.iron)); o.eixo = d.sight; o.olho = d.sz + (W[id].sec ? .36 : .2); } else {
    const q = optica(mira), M = MIRA[mira], h = new THREE.Group(); h.position.set(0, d.rail[0], d.rail[1]); h.add(pt.mira = mk(q.geo)); const g = q.r ? new THREE.CircleGeometry(q.r, 48) : new THREE.PlaneGeometry(q.w * 2, q.hh * 2); o.lente = mk(g, M.pip ? lenteMat(mira) : vidroMat(mira)); o.lente.position.set(0, q.eixo, q.vidro); o.lente.renderOrder = 4; h.add(o.lente); r.add(h); o.pip = M.pip; o.raio = q.r; o.er = M.er; o.eixo = d.rail[0] + q.eixo; o.olho = d.rail[1] + q.vidro + M.er; }
  o.md = mk(mao(1)); o.me = mk(mao(-1)); o.ad = mk(antebraco(1)); o.ae = mk(antebraco(-1)); for (const m of [o.md, o.me, o.ad, o.ae]) m.material = matMao; o.ae.scale.set(.84, .84, 1); o.ad.scale.set(.92, .92, 1); r.add(o.md, o.me, o.ad, o.ae); o.tri = TRI[id](d); vesteArma(o); return o;
}
const maosVis = (v, on) => { if (v.md) v.md.visible = v.me.visible = v.ad.visible = v.ae.visible = on; };
// Silhuetas usadas no menu e na lista de abates.
const ICO = {};
function renderIcons(renderer) {
  const w = 360, h = 120, rt = new THREE.WebGLRenderTarget(w, h, {samples: 4}), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-.6, .6, .2, -.2, .01, 5), mt = new THREE.MeshBasicMaterial({color: 0xffffff}), buf = new Uint8Array(w * h * 4);
  const shot = (id, geos) => {
    sc.clear(); const bb = new THREE.Box3(); for (const [g, p] of geos) { const m = new THREE.Mesh(g, mt); if (p) m.position.set(...p); sc.add(m); bb.expandByObject(m, true); }
    const c = bb.getCenter(V3()), s = bb.getSize(V3()), k = Math.max(s.z / 2 * 1.04, s.y / 2 * 1.04 * 3); cam.left = -k; cam.right = k; cam.top = k / 3; cam.bottom = -k / 3; cam.position.set(2, c.y, c.z); cam.lookAt(0, c.y, c.z); cam.updateProjectionMatrix();
    renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf); renderer.setRenderTarget(null);
    const x = cv(w, h), im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = buf[((h - 1 - j) * w + i) * 4 + 3], o = (j * w + i) * 4; im.data[o] = 232; im.data[o + 1] = 230; im.data[o + 2] = 225; im.data[o + 3] = a; }
    x.putImageData(im, 0, 0); let x0 = w, x1 = 0; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (im.data[(j * w + i) * 4 + 3] > 40) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); }
    const q = cv(Math.max(8, x1 - x0 + 4), h); q.drawImage(x.c, -x0 + 2, 0); ICO[id] = q.c.toDataURL();
  };
  for (const id of [...PRIM, ...SEC]) { const m = miraDe(id); shot(id, pecas(gun(id), id, m, m === 'ferro' ? null : optica(m).geo)); }
  const p = new Painter(); wrench(p); shot('chave', [[p.build()]]);
  for (const k of ['frag', 'vapor', 'mina']) shot(k, [[grenadeGeo(k)]]);
  const svg = b => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="#f6edd8">${b}</svg>`); for (const k in IC) ICO[k] = svg(IC[k].replaceAll('var(--f,#14171a)', '#14171a'));
  ICO.valvula = svg('<path d="M20 3a13 13 0 1 0 .1 0zM20 7a9 9 0 1 1-.1 0z" fill-rule="evenodd"/><path d="M18.6 6h2.8v20h-2.8zM10 14.6h20v2.8H10zM17 28h6v9h-6z"/>');
  ICO.barril = svg('<path d="M12 6h16v4h2v20h-2v5H12v-5h-2V10h2z"/><path d="M12 15h16M12 25h16" stroke="#14171a" stroke-width="2"/>'); rt.dispose(); mt.dispose();
}
function wrench(p) { p.cyl(.013, .013, .3, 'steel', 0, 0, -.15, 'z', 10).cyl(.018, .018, .12, 'leather', 0, 0, -.03, 'z', 12).rb(.026, .06, .07, 'steel', 0, .012, -.33).rb(.024, .026, .06, 'steel', 0, .05, -.39).rb(.024, .024, .055, 'brass', 0, -.018, -.39).gear(.02, 10, .032, 'brass', 0, .0, -.35, 'x', .3); }
const gGeo = {};
function grenadeGeo(k) {
  if (gGeo[k]) return gGeo[k]; const p = new Painter();
  if (k === 'frag') { p.sph(.048, 'brass', 0, 0, 0).gear(.056, 12, .016, 'gun', 0, 0, 0, 'y', .5).gear(.056, 12, .012, 'copper', 0, 0, 0, 'x', .5).cyl(.014, .018, .03, 'steel', 0, .055, 0).tor(.014, .003, 'steel', .02, .066, 0, 'z'); }
  else if (k === 'vapor') { p.cyl(.03, .034, .09, 'copper', 0, 0, 0).dome(.03, 'copper', 0, .045, 0, .8).cyl(.01, .01, .03, 'brass', 0, .075, 0).cyl(.0355, .0355, .012, 'brass', 0, -.03, 0).cyl(.0345, .0345, .02, 'teal', 0, .01, 0).gear(.018, 8, .008, 'brass', 0, .092, 0, 'y'); }
  else { p.cyl(.13, .15, .05, 'gun', 0, .025, 0, 'y', 20).cyl(.1, .1, .03, 'brass', 0, .06, 0, 'y', 20).gear(.09, 14, .02, 'copper', 0, .08, 0, 'y', .3, 5).sph(.02, 'ember', 0, .1, 0); }
  return gGeo[k] = p.build();
}
