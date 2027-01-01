// Arc Carbine: tubo de descarga azul entre quatro barras de cobre, bobina cônica na ponta, pilha de vidro como carregador.
ficha('arco', {
  pivos: {
    muzzle: [0, .05, -.61], iron_sight: {em: [0, .1, 0], recuo: .2}, trigger: [0, -.0185, -.022], eject: [-.034, .0775, -.105],
    mag: {pega: [0, -.1, -.12]}, bolt: {em: [0, .045, 0], pega: [.057, 0, 0], curso: .05, mao: 'D'}, hand_L: [0, -.018, -.3],
    coil: {em: [.0345, .02, -.06], livre: 1}, gauge: {em: [.034, .07, .04], r: .016, rx: -.5, ry: .28}, rail: [0, .068, -.06]
  },
  gatilho: {h: .026, s: 'copper'}, gravado: 'ARC CARBINE', brilho: .36, timbre: 1.04, escapa: 'trava', reticulo: 'raio', recuo: {z: 1.6, x: 1.7, r: 1, h: .25, k: .9, cam: .3, fov: .7}, mira: {salto: .03}, balanco: {giro: .95, passo: 1, queda: .95},
  forma({corpo, mira, pente, ferrolho, roda}, V) {
    corpo.perfil([[-.19, .057], [.035, .057], [.05, .046], [.052, -.01], [.042, -.0215], [-.19, -.0215]], .056, 'gun', 0, .003).rb(.06, .03, .14, 'brass', 0, .036, -.07, 0, 0, 0, .003).rb(.026, .013, .2, 'gun', 0, .0615, -.07, 0, 0, 0, .002).cyl(.0262, .0262, .026, 'brass', 0, -.021, -.12, 'y', 28);
    corpo.cabo().coronha({caixa: [.048, .05, -.014], ombro: [.286, .042, -.08]}).guardaMato({de: -.05, ate: .004, y: -.02});
    // tubo de descarga entre dois flanges e quatro barras
    corpo.linha(.05).cano({de: -.2, ate: -.4, r: .02, s: 'arco'}).aneis({em: [-.2], r: .032, e: .03, seg: 24}).aneis({em: [-.405], r: .03, e: .024, seg: 24}); emVolta({n: 4, R: .028, fase: PI / 4, exato: 1}, (x, y) => corpo.cyl(.0045, .0045, .2, 'copper', x, .05 + y, -.3, 'z', 10));
    corpo.cintas({n: 6, de: -.43, passo: .018, R: .0262, r: .0045, s: 'copper', seg: 22, afina: .0024}).lathe([[.0235, 0], [.0125, .11], [.0085, .13]], 'black', 0, .05, -.415, '-z', 20).cano({de: -.405, ate: -.555, r: .008, boca: .01, s: 'steel', seg: 14}).sph(.017, 'brass', 0, .05, -.57).sph(.009, 'arco', 0, .05, -.59);
    corpo.perfil([[-.222, .03], [-.222, -.008], [-.25, -.0155, 1], [-.32, -.0165, 1], [-.368, -.006, 1], [-.376, .01], [-.376, .03]], .042, 'wood', 0, .014).ranhuras({em: [-.237, -.362], tam: [.046, .022, .012], y: .026, s: 'brass', quina: .003});
    for (const z of [-.105, -.15]) corpo.cyl(.0085, .0085, .034, 'enamel', -.034, .05, z, 'y', 14).cyl(.0104, .0104, .006, 'brass', -.034, .036, z, 'y', 14).sph(.0075, 'arco', -.034, .07, z, 1, 1, 1, 12); // isoladores
    corpo.tube([[-.034, .07, -.15], [-.034, .08, -.17], [-.026, .082, -.19], [-.01, .078, -.205]], .003, 'copper').limb([.024, .052, .03], [.034, .066, .036], .0042, .0042, 'brass', 8).manometro(V.gauge);
    ferrolho.puxador({base: [.008, .012, .03, .03], haste: [.0042, .022, .043], bola: [.0085, .057, 'enamel']});
    mira.miraFerro(V.iron_sight.em, {base: .0665, frente: -.405, eixo: .05, cano: .03});
    const Z = -.12, pilha = (r, h, s, y, seg = 20) => pente.cyl(r, r, h, s, 0, y, Z, 'y', seg); pilha(.021, .09, 'copper', -.06); pilha(.024, .014, 'brass', -.108); pilha(.0195, .032, 'arco', -.075); pilha(.0225, .006, 'brass', -.0565); pilha(.0225, .006, 'brass', -.0935); pilha(.008, .01, 'steel', -.012, 14);
    pente.firme(); emVolta({n: 6, R: .0222, fase: .5, lado: 1}, (x, z) => pente.cyl(.0026, .0026, .036, 'brass', x, -.075, Z + z, 'y', 7)); pente.firme(0); // grade em volta do vidro
    roda.engrenagem({r: .026, dentes: 14, e: .01, s: 'brass', raios: 5, eixo: [.006, .016, -.002, 'copper']});
  },
  detalhe({corpo}) {
    corpo.parafusos({r: .005, x: .0278, em: [[.004, .03], [.004, -.17]]}).linha(.05).cintas({n: 14, de: -.22, passo: .0125, R: .0213, r: .0013, s: 'copper', seg: 18}).tube([[.02, .0, .06], [.036, -.01, .03], [.034, -.022, -.03], [.02, -.018, -.09]], .0036, 'rubber', 16).cyl(.006, .006, .01, 'brass', .021, .001, .062, 'z', 10);
  }
});
