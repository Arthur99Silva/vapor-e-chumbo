// Skillet Machine Gun: metralhadora portátil de prato, com camisa aletada, caixa de mola-relógio à esquerda e bipé recolhido.
ficha('lewis', {
  pivos: {
    muzzle: {em: [0, .03, -.75], alma: .0075}, iron_sight: {em: [0, .152, .02], recuo: .2}, trigger: [0, -.019, -.022], eject: [.03, .03, -.14],
    mag: {pega: [-.082, .088, -.13], cai: [-.34, -.26, .14], sai: [0, .06, 0], prato: [0, 0, -.15]}, bolt: {em: [.032, .04, -.06], pega: [.029, 0, 0], curso: .085, mao: 'D'}, hand_R: [0, -.046, .0205], hand_L: {em: [0, -.066, -.3], pose: 'H'},
    coil: {em: [.033, .012, -.03], livre: 1}, rail: [0, .125, 0]
  },
  gatilho: {h: .026}, quadril: [0, -.02, -.02], gravado: 'SKILLET 47', esquenta: .045, timbre: .87, reticulo: 'tres', capsula: {r: .0052, l: .046}, recuo: {z: 1, x: .8, r: 1, h: .12, k: .95, cam: .14, fov: .2}, mira: {salto: .014}, balanco: {giro: 1.3, passo: 1.1, queda: 1.25}, boneco: {segura: [.11, -.18, -.27], recarga: 'rec_prato'},
  recarga: ['pente', {peso: 1.3, sobe: -.01, pega: 'U', alto: 1}], inspecao: {gira: .7},
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    const Y = .03; corpo.linha(Y).cano({de: -.23, ate: -.65, r: .036, seg: 28}).aneis({em: [-.24, -.645], r: .04, e: .02, seg: 28}).cano({de: -.65, ate: -.7, r: .026, boca: .036, seg: 26}).cano({de: -.66, ate: -.74, r: .012, s: 'steel', seg: 16}).aneis({em: [-.4, -.52], r: .0385, e: .012, s: 'copper', seg: 28}).palhetas({n: 14, R: .038, z: -.29, tam: [.0022, .009, .035], s: 'gun', gira: a => a + PI / 2, lado: 1, exato: 1});
    corpo.perfil([[-.23, .059], [.05, .059], [.066, .05], [.07, -.006], [.06, -.0165], [-.23, -.0165]], .056, 'gun', 0, .003).rb(.06, .02, .285, 'brass', 0, -.012, -.083, 0, 0, 0, .003).rb(.05, .016, .12, 'brass', 0, .063, -.16, 0, 0, 0, .003).cyl(.012, .012, .022, 'steel', 0, .074, -.15, 'y', 16);
    corpo.cabo({y: -.0705}).coronha({caixa: [.064, .05, -.01], ombro: [.306, .042, -.084], e: .044}).guardaMato({de: -.046, ate: .003, y: -.02, h: .044}).perfil([[.018, .055], [.024, .116], [.046, .116], [.056, .055]], .0165, 'gun', 0, .002).rb(.034, .012, .062, 'gun', 0, .119, .02, 0, 0, 0, .002); // torre da alça, acima do prato
    for (const s of [-1, 1]) corpo.limb([s * .012, .006, -.6], [s * .036, -.02, -.365], .0052, .0052, 'steel', 10).rb(.014, .014, .024, 'gun', s * .037, -.0205, -.355, 0, 0, 0, .002).limb([s * .034, -.017, -.352], [s * .024, .004, -.352], .005, .005, 'gun', 8); corpo.aneis({em: [-.352], r: .039, e: .014, s: 'gun', seg: 28}).aneis({em: [-.598], r: .0395, e: .012, s: 'gun', seg: 28}); // bipé recolhido, preso por duas braçadeiras
    corpo.punhoVertical({y: -.066, z: -.3, h: .088}).rb(.03, .026, .04, 'gun', 0, -.0125, -.3, 0, 0, 0, .004).aneis({em: [-.3], r: .039, e: .018, s: 'gun', seg: 28}).cyl(.03, .03, .036, 'brass', -.034, .01, -.05, 'x', 24).voluta(.022, .0018, 'copper', -.0525, .01, -.05, 'x'); // caixa da mola-relógio, como nas metralhadoras de prato
    ferrolho.puxador({base: [.0085, .013, .03, -.001], haste: [.0046, .026, .013], bola: [.0088, .029]});
    mira.miraFerro(V.iron_sight.em, {base: .1235, frente: -.64, eixo: Y, cano: .04});
    const [, , Z] = V.mag.prato; for (const [a, b, h, s, y, seg] of [[.086, .09, .016, 'gun', .084, 36], [.084, .086, .014, 'brass', .098, 36], [.03, .034, .012, 'gun', .109, 22], [.01, .01, .01, 'brass', .119, 14], [.0125, .0155, .014, 'steel', .0735, 18]]) pente.cyl(a, b, h, s, 0, y, Z, 'y', seg);
    emVolta({n: 24, R: .06, exato: 1}, (x, z, a, k) => pente.box(.004, .02, .05, k % 2 ? 'brassD' : 'gun', x, .094, Z + z, 0, a)); emVolta({n: 12, R: .08, exato: 1}, (x, z) => pente.sph(.0034, 'steel', x, .1055, Z + z, 1, 1, 1, 6));
    emVolta({n: 16, R: 0, exato: 1}, (x, z, a) => bala.push(0, .0745, Z, 0, a).cyl(.0042, .0042, .03, 'latao', 0, 0, .066, 'z', 10).cyl(.0012, .004, .014, 'cobre', 0, 0, .044, 'z', 10).pop()); // coroa de cartuchos, vista por baixo no prato cheio
    roda.engrenagem({r: .022, dentes: 14, e: .008, raios: 5, eixo: [.006, .016, -.002]});
  },
  detalhe({corpo}) {
    corpo.filete({n: 9, x: .03, y: -.012, de: .05, ate: -.22}).parafusos({r: .0055, x: .0278, em: [[.042, .045], [.042, -.21]]}).cyl(.008, .008, .022, 'copper', .035, .004, .04, 'x', 12); emVolta({n: 9, R: .0355, lado: 1, exato: 1}, (x, y) => corpo.cyl(.0032, .0032, .38, 'steel', x, .03 + y, -.44, 'z', 6));
  }
});
