// Auto Nailer: fuzil pneumático. Pistão em cima, tambor de fita de pregos embaixo, tanque de ar como coronha.
ficha('pregos', {
  pivos: {
    muzzle: [0, .034, -.56], iron_sight: {em: [0, .135, -.13], recuo: .33}, trigger: [0, -.0165, -.022], eject: [.022, .076, -.1],
    mag: {pega: [-.056, -.105, -.132]}, bolt: {em: [0, .076, -.07], pega: [-.041, 0, .05], curso: .05}, hand_L: [0, -.022, -.36], coil: {em: [.034, .02, -.03], livre: 1}, rail: [0, .1, -.1]
  },
  gatilho: {h: .026}, acabamento: 'oliva', gravado: 'AUTO NAILER', timbre: 1.04, clarao: .1, vapor: 1, escapa: 'trava', crava: 1, traco: [.022, 130], reticulo: 'pregos', recuo: {z: .95, x: .85, r: .7, h: .1, k: 1.1, cam: .1, fov: .14}, mira: {salto: .028}, balanco: {giro: 1.05, passo: 1, queda: 1.05},
  capsula: {tiro: 0},
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    corpo.rb(.056, .07, .26, 'verdi', 0, .024, -.07).rb(.06, .014, .27, 'brass', 0, -.012, -.07).rb(.06, .012, .27, 'brass', 0, .058, -.07).cabo().guardaMato({de: -.05, ate: .004, y: -.018});
    // tanque de ar como coronha, com apoio de couro e soleira
    corpo.linha(.01).aneis({em: [.19], r: .03, e: .2, s: 'copper', seg: 24}).dome(.03, 'brass', 0, .01, .285, .7, PI / 2).aneis({em: [.1, .27], r: .0325, e: .012, seg: 24}).cyl(.022, .022, .07, 'gun', 0, .016, .072, 'z', 16);
    corpo.perfil([[.085, .062], [.15, .059, 1], [.24, .058, 1], [.306, .056], [.306, .034], [.2, .034], [.085, .034]], .034, 'leather', 0, .009).perfil([[.298, .06], [.311, .061, 1], [.317, .05, 1], [.313, -.02, 1], [.316, -.07, 1], [.309, -.082, 1], [.298, -.08]], .042, 'gun', 0, .004).rb(.03, .02, .03, 'gun', 0, -.03, .286, .5, 0, 0, .004);
    corpo.rb(.036, .036, .3, 'gun', 0, .034, -.34).rb(.042, .02, .1, 'brass', 0, .034, -.26).rb(.05, .05, .03, 'brass', 0, .034, -.47, 0, 0, 0, .003).rb(.022, .022, .07, 'steel', 0, .034, -.52).cyl(.0045, .0045, .06, 'soot', 0, .034, -.545, 'z', 8).ranhuras({n: 5, de: -.31, passo: .034, tam: [.003, .012, .026], x: [-.0185, .0185], y: .034});
    for (const s of [-1, 1]) corpo.linha(.057, s * .022).aneis({em: [-.33], r: .0062, e: .24, s: 'copper', seg: 12}).aneis({em: [-.22, -.44], r: .0085, e: .012, seg: 12}); corpo.ranhuras({em: [-.28, -.4], tam: [.05, .012, .01], y: .052, s: 'gun', quina: .002}); // tubos de ar sobre o cano
    corpo.tube([[-.008, .0, .135], [-.03, -.012, .115], [-.05, -.02, .08], [-.05, .0, .0], [-.046, .03, -.08], [-.028, .043, -.125]], .0075, 'rubber', 22).cyl(.0105, .0105, .016, 'brass', -.031, .043, -.125, 'x', 14).rb(.042, .03, .12, 'wood', 0, .006, -.36)
      .tube([[-.012, -.026, -.13], [-.012, -.01, -.16], [-.012, .012, -.19], [-.012, .026, -.215]], .003, 'brass', 12).rb(.044, .02, .064, 'brass', 0, -.024, -.132);
    corpo.linha(.076).aneis({em: [-.13], r: .022, e: .13, seg: 22}).aneis({em: [-.07, -.19], r: .0245, e: .01, s: 'copper', seg: 22}).aneis({em: [-.13], r: .0242, e: .022, s: 'gun', seg: 24}).rb(.03, .016, .11, 'gun', 0, .062, -.13, 0, 0, 0, .002); // cilindro do pistão: a alça fica nele, que é fixo; só a haste recua
    ferrolho.cyl(.017, .017, .1, 'steel', 0, 0, .02, 'z', 18).cyl(.021, .021, .016, 'brass', 0, 0, .065, 'z', 18).cyl(.0045, .0045, .026, 'steel', -.026, 0, .05, 'x').sph(.0085, 'brass', -.041, 0, .05);
    mira.miraFerro(V.iron_sight.em, {base: .0965, frente: -.47, eixo: .034, cano: .025, face: 1});
    // tambor alinhado ao cano: cada prego fica com a cabeça para o atirador e a ponta para a frente, preso por dois arames de cobre
    const Y = -.1, Z = -.132, prego = (q, x, y) => q.firme().cyl(.0024, .0024, .052, 'steel', x, y, Z, 'z', 7).cyl(.0024, .0002, .009, 'steel', x, y, Z - .0305, 'z', 7).cyl(.0046, .0046, .0024, 'steel', x, y, Z + .027, 'z', 9).firme(0);
    pente.linha(Y).aneis({em: [Z], r: .0475, e: .044, s: 'verdi', seg: 30}).aneis({em: [Z + .0205, Z - .0205], r: .05, e: .007, seg: 32}).cyl(.036, .04, .009, 'verdi', 0, Y, Z + .0275, 'z', 28).cyl(.04, .03, .012, 'verdi', 0, Y, Z - .029, 'z', 28).rebites({n: 8, R: .0445, r: .0024, z: Z + .0245, fase: .39, lado: 1})
      .gear(.025, 12, .006, 'copper', 0, Y, Z + .034, 'z', .3, 4).aneis({em: [Z + .034], r: .0075, e: .014, seg: 14}).sph(.006, 'steel', 0, Y, Z + .041, 1, 1, .6, 10).cyl(.009, .006, .008, 'brass', 0, Y, Z - .038, 'z', 14);
    for (let k = 0; k < 21; k++) { const a = .42 + k * (TAU - .84) / 20; prego(pente, Math.sin(a) * .0518, Y + Math.cos(a) * .0518); } for (const z of [-.011, .011]) pente.push(0, Y, Z + z, 0, 0, PI / 2 + .42).tor(.0545, .0015, 'copper', 0, 0, 0, 'z', TAU - .84, 40).pop();
    pente.ranhuras({em: [Z + .0205, Z - .0205], tam: [.034, .042, .007], y: -.041, s: 'gun', quina: 0}).ranhuras({em: [Z], tam: [.004, .036, .036], x: [-.0155, .0155], y: -.036, s: 'gun', quina: 0}); for (const y of [-.0385, -.028, -.0175]) prego(bala, 0, y);
    roda.engrenagem({r: .022, dentes: 14, e: .009, raios: 5, eixo: [.006, .018, -.002], seg: 14});
  },
  detalhe({corpo}) {
    corpo.filete({n: 8, x: .0285, y: .05, de: .03, ate: -.17, r: .0021, s: 'steel'}).parafusos({r: .005, x: .028, em: [[.024, -.18]]}).parafusos({r: .0045, x: .018, em: [[.034, -.44]]}).linha(.01).cintas({em: [.185], R: .034, r: .0016, s: 'copper', seg: 26}).mola(.0085, .0013, .06, 7, 'steel', 0, .034, -.515).cyl(.0085, .0085, .018, 'red', .034, -.0, .1, 'x', 14);
  }
});
