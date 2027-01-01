// Wasp SMG: submetralhadora de coronha inteiriça e tambor deitado do lado esquerdo.
ficha('vespa', {
  pivos: {
    muzzle: {em: [0, .04, -.445], alma: .0068}, iron_sight: {em: [0, .092, .02], recuo: .2}, trigger: [0, -.0125, -.022], eject: [.027, .05, -.02],
    mag: {pega: [-.15, .03, -.12], cai: [-.3, -.3, .12], sai: [-.085, 0, 0]}, bolt: {em: [.026, .052, -.06], pega: [.027, 0, 0], curso: .075, mao: 'D'}, hand_L: [0, -.0125, -.17],
    coil: {em: [.0255, .012, -.13], livre: 1}, rail: [0, .064, -.05]
  },
  gatilho: {h: .024}, gravado: 'WASP', esquenta: .05, timbre: 1.07, clarao: .22, reticulo: 'cruz', capsula: {r: .0044, l: .02}, recuo: {z: .75, x: .7, r: .8, h: .06, k: 1.2, cam: .06, fov: .08}, mira: {salto: .04}, balanco: {giro: .88, passo: 1, queda: .9},
  recarga: ['pente', {sobe: .04}],
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    corpo.linha(.04).cano({de: .07, ate: -.17, r: .026, seg: 26}).aneis({em: [.07], r: .029, e: .022, seg: 26}).aneis({em: [-.165], r: .029, e: .014, seg: 26}).dome(.026, 'gun', 0, .04, .08, .5, PI / 2).rb(.0045, .012, .1, 'soot', .0245, .052, -.02);
    corpo.cano({de: -.17, ate: -.43, r: .0105, s: 'steel', seg: 16}).cano({de: -.175, ate: -.415, r: .023, seg: 24, aberto: true}).aneis({em: [-.415], r: .024, e: .012, seg: 24}).cano({de: -.418, ate: -.442, r: .013, boca: .019, s: 'brass'}).furos({filas: 6, n: 8, R: .0226, r: .0052, de: -.2, passo: .035, defasa: .39});
    // fuste e coronha de uma peça só, da braçadeira ao ombro
    corpo.perfil([[-.212, .034], [-.212, -.002, 1], [-.17, -.0155, 1], [-.05, -.0165, 1], [.06, -.0155, 1], [.12, -.018, 1], [.2, -.046, 1], [.27, -.073, 1], [.326, -.09], [.326, .03], [.24, .036, 1], [.16, .034, 1], [.105, .038, 1], [.085, .034]], .042, 'wood', 0, .0165)
      .perfil([[.322, .0315], [.333, .032, 1], [.338, .02, 1], [.335, -.03, 1], [.338, -.082, 1], [.331, -.0925, 1], [.322, -.0915]], .041, 'brass', 0, .003).rb(.046, .03, .012, 'brass', 0, .012, -.203, 0, 0, 0, .003).firme().argola({y: -.085, z: .27, pe: .013}).firme(0);
    corpo.cabo({e: .0345}).guardaMato({de: -.05, ate: .004, y: -.0145, h: .044}).parafusos({r: .0042, x: .02, em: [[.008, .05], [.008, -.13]], s: 'latao'});
    corpo.rb(.036, .034, .044, 'brass', -.022, .04, -.14, 0, 0, 0, .003).tube([[.012, .062, .05], [.02, .068, -.02], [.018, .066, -.1], [.008, .062, -.16]], .0042, 'copper');
    ferrolho.puxador({base: [.008, .01, .024, -.001], haste: [.0046, .026, .012], bola: [.0082, .027]});
    mira.miraFerro(V.iron_sight.em, {base: .062, frente: -.4, eixo: .04, cano: .0235});
    pente.rb(.07, .026, .034, 'gun', -.07, .04, -.14, 0, 0, 0, .002).linha(.028, -.142).aneis({em: [-.14], r: .05, e: .036, s: 'gun', seg: 30}).aneis({em: [-.14], r: .043, e: .042, seg: 26}).aneis({em: [-.14], r: .012, e: .05, s: 'steel', seg: 14}).voluta(.036, .0022, 'copper', -.142, .028, -.1175, 'z').gear(.017, 10, .05, 'copper', -.142, .028, -.14, 'z', .3).rebites({n: 10, R: .0465, r: .0028, z: -.1215, lado: 1});
    bala.cartucho({x: -.0315, y: .044, z: -.139, r: .0044, l: .024}).cartucho({x: -.0335, y: .035, z: -.139, r: .0044, l: .024});
    roda.engrenagem({r: .018, dentes: 10, e: .007, eixo: [.005, .016, -.004]});
  },
  detalhe({corpo}) { corpo.linha(.04).cintas({n: 4, de: .02, passo: -.008, R: .0263, r: .001, s: ['brass', 'ouro'], seg: 26}).argola({y: .0115, z: -.42, R: .008, r: .0016, seg: 16}).mola(.0055, .001, .05, 8, 'steel', -.018, .06, -.04); }
});
