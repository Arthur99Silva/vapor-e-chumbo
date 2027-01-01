// Mk. IV Steam Rifle: fuzil automático a vapor, pente curvo, garrafa de cobre à esquerda.
ficha('rifle', {
  pivos: {
    muzzle: {em: [0, .05, -.72], alma: .0068}, iron_sight: {em: [0, .13, -.02], recuo: .2}, trigger: [0, -.018, -.022], eject: [.031, .05, -.06],
    mag: {pega: [0, -.13, -.142]}, bolt: {em: [0, .055, -.035], pega: [-.06, 0, 0], curso: .065}, hand_L: [0, -.006, -.33],
    coil: {em: [.0365, .028, -.1], livre: 1}, rail: [0, .09, -.09]
  },
  gatilho: {h: .028, s: 'gun'}, gravado: 'MK. IV', esquenta: .05, reticulo: 'quadro',
  recuo: {z: 1, x: 1, r: 1, h: .12, k: 1, cam: .12, fov: .16}, mira: {salto: .03}, balanco: {giro: 1, passo: 1, queda: 1},
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    corpo.perfil([[-.243, .067], [.04, .067], [.056, .057], [.058, -.01], [.048, -.021], [-.05, -.021], [-.058, -.028], [-.176, -.03], [-.19, -.019], [-.243, -.019]], .058, 'brass', 0, .003)
      .rb(.038, .026, .335, 'gun', 0, .077, -.1, 0, 0, 0, .003).rb(.046, .024, .07, 'gun', 0, -.033, -.139, 0, 0, 0, .003).rb(.05, .007, .076, 'brassD', 0, -.043, -.139, 0, 0, 0, .002) // trilho e boca do pente
      .ranhuras({n: 12, de: .04, passo: .024, tam: [.034, .005, .009], y: .0915, s: 'gun'}).cravos({r: .0045, x: .029, y: .056, em: [.02, -.06, -.14, -.21]}).box(.004, .02, .09, 'soot', -.0288, .055, -.005);
    corpo.linha(.05).cano({de: -.22, ate: -.68, r: .0135}).aneis({em: [-.66], r: .021, e: .05}).cano({de: -.6775, ate: -.7125, r: .017, boca: .023, seg: 20}).palhetas({n: 6, R: .0205, z: -.66, tam: [.004, .004, .03], s: 'soot'})
      .aneis({n: 7, de: -.45, passo: .024, r: .027, e: .007, s: ['brass', 'copper', 'copper'], seg: 18});
    corpo.rb(.048, .05, .19, 'wood', 0, .026, -.325).rb(.052, .012, .2, 'brassD', 0, .004, -.325).linha(.047).aneis({em: [-.424], r: .0235, e: .012, s: 'brassD'}).ranhuras({n: 4, de: -.262, passo: .042, tam: [.003, .012, .028], x: [-.0245, .0245], y: .032, quina: 0}); // telha
    corpo.cabo().coronha({caixa: [.054, .058, -.013], ombro: [.3, .046, -.08]}).guardaMato({de: -.05, ate: .004, y: -.02});
    corpo.tanque({x: -.045, y: .024, de: -.055, ate: -.245, r: .019, abaula: .8, cintas: [-.09, -.15, -.21], Rc: .0205, rc: .0028, segC: 16, bercos: [[-.09, -.032, .02, .01, .012], [-.21, -.032, .02, .01, .012]]})
      .tube([[-.045, .024, -.255], [-.045, .03, -.28], [-.03, .05, -.31], [-.012, .052, -.35]], .0055, 'copper').tube([[.024, .05, .02], [.042, .058, -.05], [.042, .056, -.2], [.02, .05, -.29]], .005, 'copper').cyl(.0085, .0085, .012, 'brass', .03, .052, .012, 'z', 12);
    mira.miraFerro(V.iron_sight.em, {base: .088, frente: -.66, eixo: .05, cano: .021});
    ferrolho.puxador({base: [.008, .014, .03, -.031], haste: [.0045, .026, -.045], bola: [.0088, -.06]});
    roda.engrenagem({r: .026, dentes: 12, e: .009, eixo: [.006, .018, -.002], seg: 14});
    const curva = k => -.135 - k * k * .0016; for (let k = 0; k < 6; k++) pente.rb(.03, .034, .052, 'gun', 0, -.038 - k * .026, curva(k), k * .055).box(.032, .004, .044, 'brassD', 0, -.05 - k * .026, curva(k), k * .055); // gomos do pente curvo
    pente.rb(.035, .012, .058, 'brass', 0, -.186, curva(5.35), .29, 0, 0, .003).rb(.0315, .006, .03, 'brassD', 0, -.021, -.135); bala.cartucho({x: -.0062, y: -.0155, z: -.136}).cartucho({x: .0062, y: -.0118, z: -.136});
  },
  detalhe({corpo}) {
    corpo.filete({n: 9, x: .0288, y: -.013, de: .045, ate: -.225}).parafusos({r: .0052, x: .0285, em: [[.05, .035], [.0, .042]]}).mola(.0052, .0011, .07, 9, 'steel', .032, .062, -.02).cyl(.0028, .0028, .078, 'steel', .032, .062, -.02, 'z', 10)
      .argola({y: -.0095, z: -.4, R: .009, seg: 16}).cyl(.0065, .0065, .02, 'copper', .034, .03, -.23, 'x', 12).rb(.014, .005, .02, 'gun', .033, .0, .03).linha(.05).cintas({n: 5, de: -.6, passo: -.008, R: .0142, r: .0011, seg: 18});
  }
});
