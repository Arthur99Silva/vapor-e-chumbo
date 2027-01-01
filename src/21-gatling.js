// Crank Gatling: seis canos que giram à frente de um corpo de latão, manivela à direita e tambor embaixo.
ficha('gatling', {
  pivos: {
    muzzle: [0, .06, -.66], iron_sight: {em: [0, .134, -.03], recuo: .2}, trigger: [0, -.042, -.02], eject: [.055, .0, -.13],
    mag: {pega: [-.082, -.152, -.1], cai: [-.14, -.34, .1], sai: [0, -.06, 0]}, bolt: {em: [.062, .03, -.05], pega: [.045, .052, 0], mao: 'D'}, hand_R: [0, -.0545, .0205], hand_L: {em: [0, -.082, -.31], pose: 'H'},
    coil: {em: [0, .03, 0], eixo: 'z'}, rail: [0, .1, -.07]
  },
  gatilho: {h: .026}, quadril: [0, -.02, -.02], acabamento: 'latao', gravura: 1, gravado: 'GATLING 76', mec: 'manivela', esquenta: .035, timbre: .84, reticulo: 'canos',
  capsula: {r: .0052, l: .046}, recuo: {z: .7, x: .5, r: 1, h: .1, k: 1.1, cam: .12, fov: .14}, mira: {salto: .01}, balanco: {giro: 1.45, passo: 1.15, queda: 1.35}, boneco: {segura: [.13, -.26, -.24]},
  recarga: ['pente', {peso: 1.5, sobe: .05, quica: 0}], inspecao: {gira: .62, tipo: 'mostra', som: 'gira'},
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    corpo.linha(.03).cano({de: 0, ate: -.2, r: .062, s: 'brass', seg: 30}).aneis({em: [-.01, -.19], r: .067, e: .022, s: 'brassD', seg: 30}).dome(.06, 'copper', 0, .03, 0, .5, PI / 2).rebites({n: 10, R: .058, r: .006, z: .004, seg: 7});
    // armação do punho, sob o corpo; alimentação embaixo, com boca, guias e trava
    corpo.perfil([[-.07, -.02], [.03, -.006, 1], [.052, -.012], [.056, -.03], [.046, -.044], [-.046, -.047], [-.066, -.046]], .036, 'gun', 0, .004).cabo({y: -.0785}).guardaMato({de: -.046, ate: .002, y: -.044, h: .044});
    corpo.rb(.06, .034, .104, 'gun', 0, -.046, -.123, 0, 0, 0, .004).rb(.068, .012, .112, 'brass', 0, -.0635, -.123, 0, 0, 0, .0035).ranhuras({em: [-.123], tam: [.009, .05, .03], x: [-.0345, .0345], y: -.034, s: 'gun', quina: .002}).parafusos({r: .0042, x: .0388, em: [[-.022, -.123]], s: 'latao'}).parafusos({r: .0036, x: .0388, em: [[-.048, -.123]]}).rb(.016, .026, .01, 'steel', 0, -.058, -.064, .2, 0, 0, .002);
    corpo.punhoVertical({y: -.082, z: -.31, h: .09, r: .0155}).rb(.03, .018, .044, 'gun', 0, -.0335, -.31, 0, 0, 0, .003).rb(.02, .018, .41, 'gun', 0, -.0285, -.398, 0, 0, 0, .003);
    corpo.rb(.03, .05, .1, 'gun', -.066, .04, -.1, 0, 0, 0, .003).tube([[.048, .07, 0], [.07, .066, -.04], [.07, .02, -.16], [.05, .0, -.2]], .008, 'copper').tube([[.03, .08, .0], [.045, .086, -.05], [.045, .083, -.15], [.03, .08, -.2]], .006, 'copper').rb(.03, .014, .17, 'gun', 0, .0935, -.09, 0, 0, 0, .002);
    corpo.aneis({em: [-.6], r: .05, e: .02, s: 'gun', seg: 28}).cintas({em: [-.6], R: .05, r: .006, seg: 30});
    ferrolho.cyl(.026, .026, .012, 'brass', 0, 0, 0, 'x', 22).gear(.03, 16, .006, 'copper', .008, 0, 0, 'x', .3, 5).rb(.008, .062, .012, 'steel', .016, .026, 0).cyl(.0085, .0085, .036, 'wood', .036, .052, 0, 'x', 14).sph(.0095, 'brass', .056, .052, 0); // manivela
    mira.miraFerro(V.iron_sight.em, {base: .0985, frente: -.6, eixo: .03, cano: .054, face: 1});
    const Y = -.148, Z = -.123; pente.linha(Y).aneis({em: [Z], r: .066, e: .078, s: 'copper', seg: 32}).aneis({em: [Z + .034, Z - .034], r: .07, e: .012, seg: 32}).gear(.045, 10, .012, 'brassD', 0, Y, Z + .043, 'z', .3, 5).aneis({em: [Z], r: .012, e: .1, s: 'steel', seg: 16}).rb(.044, .05, .07, 'gun', 0, -.083, Z, 0, 0, 0, .003).rb(.048, .008, .074, 'brass', 0, -.094, Z).rebites({n: 10, R: .0655, r: .0032, z: Z + .0405, lado: 1});
    for (const s of [-1, 1]) pente.tube([[s * .066, Y + .02, Z + .022], [s * .084, Y + .006, Z + .022], [s * .084, Y - .024, Z + .022], [s * .064, Y - .036, Z + .022]], .0042, 'steel', 16, 8); for (const x of [-.011, 0, .011]) bala.cartucho({x, y: -.0555, z: Z, r: .0048, l: .044});
    emVolta({n: 6, R: .03}, (x, y) => roda.cyl(.0105, .0105, .46, 'gun', x, y, -.4, 'z', 12)); roda.linha(0).aneis({em: [-.24, -.42, -.56], r: .045, e: .014, seg: 22}).aneis({em: [-.4], r: .012, e: .46, s: 'steel', seg: 14}); // feixe de canos
  },
  detalhe({corpo}) {
    corpo.linha(.03); for (const z of [-.01, -.19]) corpo.rebites({n: 16, R: .067, r: .0028, z, s: 'ouro', exato: 1});
    corpo.plaqueta({x: .0622, y: .035, z: -.145, w: .05, h: .022}).voluta(.03, .0014, 'brassD', 0, .03, .0315, 'z').mola(.0075, .0012, .1, 12, 'steel', -.03, .083, -.1).cintas({em: [-.05], R: .0505, r: .0016, s: 'copper', seg: 30}).gear(.017, 14, .008, 'copper', -.026, .088, -.05, 'y', .3);
  }
});
