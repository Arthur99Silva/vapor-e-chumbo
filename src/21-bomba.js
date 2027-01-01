// Stoker Shotgun: escopeta de repetição por bomba, com porta-cartuchos na lateral. O ferrolho é a telha que a mão esquerda bombeia.
ficha('bomba', {
  pivos: {
    muzzle: {em: [0, .05, -.73], alma: .0125}, iron_sight: {em: [0, .098, 0], recuo: .2}, trigger: [0, -.0105, -.022], eject: [.028, .044, -.07],
    mag: {em: [0, -.03, -.09], pega: [-.006, -.008, .024], avulso: 1}, bolt: {em: [0, .008, -.34], pega: [0, -.018, 0], curso: .1}, hand_L: {em: [0, -.01, -.34], ancora: 2},
    coil: {em: [.029, .012, -.13], livre: 1}, rail: [0, .071, -.06]
  },
  gatilho: {h: .026}, gravado: 'STOKER', mec: 'telha', esquenta: .16, timbre: .93, clarao: .46, tranco: 1, reticulo: 'parenteses', traco: [.014, 190],
  capsula: {r: .0105, l: .05, s: 'red'}, recuo: {z: 3, x: 2.9, r: 1.4, h: .5, k: .68, cam: .8, fov: 2}, mira: {salto: .028}, balanco: {giro: 1.1, passo: 1.05, queda: 1.1}, boneco: {recarga: 'rec_cartucho'},
  recarga: ['um', {mao: 'l', pose: 'F', traz: [-.1, -.32, .1], perto: [-.004, -.026, .02], dentro: [0, .012, -.05], G1: [-.06, .1, -.03, .36, .3, -.72], solta: [2, 0, 0, 0, 'U', 1], volta: [2, 0, 0, 0, 'U', 1], outra: PARADA_D}],
  ciclo: {r: PARADA_D, l: [[0, 2, 0, 0, 0, 'U', 1], [1, 2, 0, 0, 0, 'U', 1]], b: [[0, 0], [.24, 0], [.45, 1.02], [.5, 1], [.56, 1], [.8, 0], [.845, .035], [.9, 0], [1, 0]], g: [[0, 0, 0, 0, 0, 0, 0], [.24, 0, .004, 0, .03, 0, -.03], [.47, -.004, -.008, .04, .1, .03, -.12], [.56, -.004, -.006, .038, .09, .03, -.12], [.82, 0, .008, -.018, -.04, 0, -.03], [1, 0, 0, 0, 0, 0, 0]], ev: [[.3, 'puxa'], [.44, 'solta', 1], [.78, 'empurra']]},
  inspecao: {l: [[0, 2, 0, 0, 0, 'U', 1], [1, 2, 0, 0, 0, 'U', 1]], b: [[0, 0], [.22, 0], [.3, .55], [.38, .5], [.45, 0], [1, 0]], ev: [[.24, 'puxa'], [.43, 'empurra']]},
  saque: {b: [[0, 0], [.4, 0], [.58, 1], [.66, 1], [.86, 0], [1, 0]], g: [[0, .04, -.05, .06, .25, -.38, .5], [.4, .01, .012, .0, .08, -.06, .1], [.6, -.002, -.006, .035, .1, .02, -.1], [.84, 0, .01, -.016, -.05, 0, -.03], [1, 0, 0, 0, 0, 0, 0]]},
  forma({corpo, mira, pente, ferrolho, roda}, V) {
    corpo.perfil([[-.17, .067], [.034, .067], [.05, .058], [.053, -.002], [.044, -.0135], [-.17, -.0135]], .05, 'brass', 0, .003).rb(.054, .02, .2, 'gun', 0, .0595, -.066, 0, 0, 0, .003).rb(.004, .024, .09, 'soot', .0255, .042, -.07).rb(.03, .006, .07, 'soot', 0, -.0135, -.095);
    corpo.linha(.05).cano({de: -.16, ate: -.72, r: .0165, boca: .0175, seg: 24}).aneis({em: [-.71], r: .0205, e: .024, seg: 24}).aneis({em: [-.2], r: .0185, e: .016, seg: 24}).ranhuras({n: 12, de: -.19, passo: .0405, tam: [.013, .005, .012], y: .0685, s: 'gun'});
    corpo.linha(.014).cano({de: -.16, ate: -.62, r: .0145, s: 'steel', seg: 20}).aneis({em: [-.62], r: .0175, e: .03}).rb(.04, .06, .014, 'brass', 0, .034, -.6, 0, 0, 0, .003).rb(.036, .058, .012, 'gun', 0, .034, -.64, 0, 0, 0, .003); // tubo de munição e braçadeiras
    corpo.cabo({e: .036}).coronha({caixa: [.05, .048, -.011], ombro: [.312, .034, -.092], e: .0455, soleira: 'leatherD'}).guardaMato({de: -.05, ate: .004, y: -.012, h: .045, r: .004});
    for (let k = 0; k < 4; k++) corpo.cyl(.0095, .0095, .044, 'red', -.0345, .024, -k * .023, 'y', 14).cyl(.0102, .0102, .012, 'brass', -.0345, .006, -k * .023, 'y', 14); corpo.rb(.014, .02, .1, 'leather', -.0305, .026, -.035, 0, 0, 0, .002); // porta-cartuchos
    ferrolho.perfil([[-.078, .018], [-.078, -.016], [-.066, -.023, 1], [-.02, -.0245, 1], [.03, -.0245, 1], [.068, -.021, 1], [.078, -.012], [.078, .018]], .052, 'wood', 0, .014).ranhuras({em: [.082, -.082], tam: [.05, .034, .012], y: .001, s: 'brass', quina: .004}).ranhuras({n: 9, de: -.056, passo: -.014, tam: [.0535, .024, .005], y: 0, quina: 0}).ranhuras({em: [.13], tam: [.0042, .0085, .13], x: [-.017, .017], y: .012, s: 'steel', quina: 0});
    mira.miraFerro(V.iron_sight.em, {base: .068, frente: -.69, eixo: .05, cano: .0172});
    pente.linha(0).aneis({em: [-.004], r: .0105, e: .046, s: 'red', seg: 16}).aneis({em: [.026], r: .0114, e: .014, s: 'latao', seg: 16}).aneis({em: [.033], r: .0122, e: .0025, s: 'latao', seg: 16}).aneis({em: [.0345], r: .004, e: .002, s: 'steel', seg: 10});
    roda.engrenagem({r: .02, dentes: 12, e: .008, s: 'copper', eixo: [.005, .014, -.002]});
  },
  detalhe({corpo}) {
    corpo.parafusos({r: .0055, x: .0248, em: [[.012, .03]]}).parafusos({r: .0045, x: .0248, em: [[.045, .035]]}).fila(9, [.0253, -.006, .03], [.0253, -.006, -.16], .0018, 'ouro').argola({y: -.009, z: -.62, R: .008, r: .0016, seg: 16}).rb(.034, .003, .19, 'ouro', 0, .0698, -.065).mola(.006, .0011, .05, 8, 'steel', .0262, .058, -.03).cyl(.006, .006, .055, 'gun', 0, -.008, .036, 'x', 12)
      .linha(.05).cintas({n: 4, de: -.24, passo: .008, R: .0175, r: .001, s: 'ouro', seg: 22});
  }
});
