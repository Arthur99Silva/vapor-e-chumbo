// Canhões do Steam Colossus, a série de abates que se pilota. Não é arma de mão: fica fora do contrato de pivôs, e mirar não move os braços.
ficha('colosso', {
  pivos: {muzzle: [0, 0, -.8], iron_sight: {em: [0, 0, 0], recuo: 0}, coil: [0, 0, 0]}, maquina: 1, timbre: .74, recuo: {z: .4, x: .5, r: 1, h: 0, k: 1, cam: .15, fov: .2},
  forma({corpo, roda}) {
    corpo.cyl(.1, .1, .3, 'brass', 0, 0, -.1, 'z', 22).cyl(.11, .11, .04, 'brassD', 0, 0, .04, 'z', 22).cyl(.11, .11, .04, 'copper', 0, 0, -.24, 'z', 22).cyl(.07, .09, .5, 'iron', 0, -.02, .28, 'z', 16).tube([[.08, .06, .1], [.15, .1, .0], [.14, .06, -.2], [.06, .06, -.27]], .014, 'copper').cyl(.075, .075, .03, 'gun', 0, 0, -.72, 'z', 20);
    emVolta({n: 6, R: .048}, (x, y) => roda.cyl(.018, .018, .54, 'gun', x, y, -.5, 'z', 10)); roda.linha(0).aneis({em: [-.36, -.55, -.7], r: .07, e: .02, seg: 18});
  }
});
