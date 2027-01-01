// Hummingbird SMG: submetralhadora de latão com camisa furada de cobre, tambor e coronha de arame.
ficha('smg', {
  pivos: {
    muzzle: {em: [0, .042, -.47], alma: .0068}, iron_sight: {em: [0, .11, .02], recuo: .2}, trigger: [0, -.016, -.024], eject: [.03, .052, -.09],
    mag: {pega: [-.035, -.06, -.11], cai: [-.1, -.36, .08]}, bolt: {em: [-.028, .05, -.13], pega: [-.026, 0, 0], curso: .07}, hand_L: {em: [0, -.05, -.2], pose: 'H'},
    coil: {em: [.034, .042, -.05], livre: 1}, rail: [0, .079, -.02]
  },
  gatilho: {h: .024, s: 'gun'}, acabamento: 'latao', gravura: 1, gravado: 'HUMMINGBIRD', esquenta: .045, timbre: 1.13, clarao: .22, reticulo: 'cruz',
  capsula: {r: .0044, l: .02}, recuo: {z: .8, x: .8, r: 1.2, h: .08, k: 1.3, cam: .08, fov: .1}, mira: {salto: .045}, balanco: {giro: .8, passo: .95, queda: .85},
  forma({corpo, mira, pente, bala, ferrolho, roda}, V) {
    corpo.linha(.042).cano({de: .055, ate: -.215, r: .03, s: 'brass', seg: 26}).aneis({em: [.05, -.2], r: .033, e: .02, s: 'brassD', seg: 26}).perfil([[-.17, .026], [-.17, -.004], [-.156, -.019], [.034, -.019], [.049, -.006], [.049, .026]], .038, 'gun', 0, .003)
      .box(.012, .008, .13, 'soot', 0, .07, -.09).rb(.022, .012, .05, 'gun', 0, .0745, .02).rb(.022, .012, .05, 'gun', 0, .0745, -.185);
    corpo.cano({de: -.2, ate: -.44, r: .011}).cano({de: -.21, ate: -.37, r: .024, s: 'copper', seg: 22, aberto: true}).aneis({em: [-.3685], r: .025, e: .01, seg: 22}).furos({filas: 4, n: 6, R: .0235, r: .0055, de: -.235, passo: .036}).cano({de: -.435, ate: -.465, r: .022, boca: .016, s: 'brass', seg: 20});
    corpo.rb(.03, .03, .046, 'gun', 0, .009, -.2, 0, 0, 0, .004).punhoVertical({y: -.05, z: -.2, h: .088, r: .0165}).cabo().guardaMato({de: -.053, ate: .004, y: -.018});
    // coronha de arame com ombreira de madeira
    corpo.tube([[0, .056, .046], [0, .062, .1], [0, .06, .17], [0, .05, .262], [0, -.01, .29], [0, -.066, .274], [0, -.056, .18], [0, -.03, .1], [0, -.008, .044]], .0062, 'steel', 40, 9).rb(.022, .022, .022, 'gun', 0, .056, .062, 0, 0, 0, .004).rb(.022, .02, .024, 'gun', 0, -.012, .05, 0, 0, 0, .004)
      .perfil([[.272, .05], [.286, .047, 1], [.302, -.01, 1], [.291, -.066, 1], [.278, -.072], [.284, -.02, 1]], .026, 'wood', 0, .008).tube([[-.018, .06, .046], [-.04, .068, -.02], [-.04, .066, -.12], [-.016, .058, -.2]], .0055, 'copper');
    mira.miraFerro(V.iron_sight.em, {base: .079, frente: -.415, eixo: .042, cano: .011});
    ferrolho.puxador({base: [.008, .012, .026, -.003], haste: [.005, .022, -.014], bola: [.0085, -.026]});
    roda.engrenagem({r: .022, dentes: 10, e: .008, eixo: [.005, .014, -.003]});
    pente.linha(-.045).aneis({em: [-.115], r: .055, e: .036, s: 'gun', seg: 26}).aneis({em: [-.115], r: .045, e: .042, seg: 22}).gear(.032, 10, .046, 'copper', 0, -.045, -.115, 'z', .3, 5).rb(.024, .05, .03, 'gun', 0, .004, -.115).rebites({n: 8, R: .05, r: .0035, z: -.096});
    bala.cartucho({y: .031, z: -.113, r: .0044, l: .024});
  },
  detalhe({corpo}) {
    corpo.linha(.042).cintas({n: 3, de: -.15, passo: -.012, R: .0303, r: .0012, s: 'ouro', seg: 28}).volutas({R: .015, x: .0302, em: [.042, -.02], gira: .5}).parafusos({r: .0045, x: .0186, em: [[.006, -.12], [.006, .025]]}).plaqueta({x: .0193, y: .004, z: -.05, w: .05, h: .016})
      .mola(.0062, .0011, .06, 8, 'steel', .012, .074, -.01).gear(.013, 12, .005, 'copper', 0, .042, .062, 'z', .3, 4);
  }
});
