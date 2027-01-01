// Vapor Pistol: pistola semiautomática a gás. Carregador reto dentro do cabo, ferrolho de topo que trava aberto; três garrafas fixas sob o cano.
ficha('mola', {
  pivos: {
    muzzle: {em: [0, .058, -.337], alma: .0062}, iron_sight: {em: [0, .0935, -.058], recuo: .36}, trigger: [0, .0015, -.032], eject: [.012, .084, -.03],
    mag: {pega: [0, -.1065, .0425], cai: [-.02, -.42, .12], eixo: [0, -.9638, .2667]}, bolt: {em: [0, .078, -.008], pega: [0, .012, .026], curso: .034}, hand_R: [0, -.031, .0225], hand_L: {em: [-.012, -.06, .03], pose: 'P'},
    coil: {em: [-.0315, .04, -.098], livre: 1}
  },
  gatilho: {h: .021, s: 'latao'}, quadril: [0, 0, -.075], gravado: 'VAPOR', timbre: 1.2, vapor: 1, reticulo: 'tracos',
  capsula: {r: .0045, l: .018, tiro: 1}, recuo: {z: 1.1, x: 1.6, r: 1, h: .2, k: 1.2, cam: .1, fov: .2}, mira: {salto: .055}, balanco: {giro: .65, passo: .9, queda: .75}, boneco: {segura: [.045, -.05, -.46]}, vitrine: [1.9, .12],
  recarga: ['pistola'], inspecao: {tipo: 'mostra'}, // o antebraço cobriria a pistola se a mão puxasse o ferrolho
  forma({corpo, mira, pente, bala, ferrolho, roda}) {
    const CABO = [0, -.0445, .0265, PUNHO_RX]; // eixo do cabo, por onde o carregador corre
    // armação em chapa de bronze escuro, com a traseira inclinada, e cabo oco que nasce dela
    corpo.perfil([[.052, .036], [.034, .069], [-.066, .069], [-.082, .056], [-.082, .018], [-.066, .0], [-.012, .0], [.004, .008], [.046, .012]], .0305, 'bronze', 0, .0022)
      .perfil([[-.0095, .006], [-.0065, -.012, 1], [-.0005, -.03, 1], [.0035, -.052, 1], [.0115, -.078, 1], [.0165, -.1], [.0615, -.0885], [.0565, -.066, 1], [.0485, -.04, 1], [.0415, -.016, 1], [.0445, .004, 1], [.0475, .018], [.02, .02]], .0285, 'bronze', 0, .006);
    corpo.push(...CABO); for (let k = 0; k < 7; k++) corpo.rb(.0335 - Math.abs(k - 3) * .0003, .0112, .0475 + Math.sin(k * 1.7) * .001, 'leatherR', 0, .0295 - k * .0103, 0, (k % 2 ? .12 : -.1), 0, (k % 3 - 1) * .04, .0042); // tiras de couro enroladas
    for (const q of [-1, 1]) { for (const s of [-1, 1]) corpo.rb(.0026, .066, .0072, 'leatherR', s * .0168, 0, 0, q * .5, 0, 0, .0012); corpo.parafusos({r: .0032, x: .0142, em: [[.041, q * .006 + .004]], s: 'latao'}); }
    corpo.rb(.0345, .0095, .0505, 'latao', 0, -.0485, .0005, 0, 0, 0, .003).rb(.0295, .004, .044, 'gun', 0, -.0545, .0005, 0, 0, 0, .0012).pop(); // boca do cabo, por onde o carregador entra
    for (const s of [-1, 1]) corpo.cyl(.0042, .0042, .004, 'steel', s * .0158, -.0035, -.0035, 'x', 14).cyl(.0056, .0056, .002, 'latao', s * .0152, -.0035, -.0035, 'x', 16).rb(.0028, .017, .064, 'brassD', s * .0162, .054, -.012, 0, 0, 0, .0012); // retém do carregador e costado
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) corpo.box(.0036, .011, .0026, 'soot', s * .0166, .054, .008 - k * .0068, .35);
    corpo.parafusos({r: .0036, x: .0156, em: [[.022, .016], [.016, -.056]], s: 'latao'}).parafusos({r: .0028, x: .0156, em: [[.06, -.056]], s: 'latao'});
    corpo.push(0, .0528, .0452, -.5).rb(.0175, .0235, .0028, 'latao', 0, 0, .0006, 0, 0, 0, .0011).gear(.0064, 10, .0022, 'cobre', 0, 0, .0028, 'z', .36); for (const q of [-1, 1]) corpo.paraf(.0019, 0, q * .0088, .002, 'z', 'steel'); corpo.pop();
    // câmara redonda de latão, com flanges aparafusados
    const CY = .04, CZ = -.098; corpo.cyl(.0285, .0285, .037, 'latao', 0, CY, CZ, 'x', 30); for (const s of [-1, 1]) { corpo.cyl(.031, .031, .0045, 'bronze', s * .0165, CY, CZ, 'x', 30).cyl(.019, .021, .006, 'latao', s * .021, CY, CZ, 'x', 26); emVolta({n: 8, R: .0258, fase: .39, exato: 1}, (y, z) => corpo.sph(.0021, 'steel', s * .0192, CY + y, CZ + z, 1, 1, 1, 7)); }
    corpo.gear(.0145, 12, .0045, 'cobre', .0262, CY, CZ, 'x', .34, 5).cyl(.0045, .0045, .009, 'steel', .0285, CY, CZ, 'x', 10);
    // cano com aletas e boca em sino
    corpo.linha(.058).cano({de: -.116, ate: -.316, r: .0092, s: 'latao'}).aneis({em: [-.134], r: .0125, e: .02, s: 'bronze', seg: 18}).aneis({n: 5, de: -.15, passo: .0062, r: .0135, e: .0026, s: 'cobre'})
      .lathe([[.0092, 0], [.0125, .002], [.0125, .012], [.0108, .014], [.0108, .02], [.0142, .031], [.0142, .035], [.0072, .035], [.0062, .028]], 'latao', 0, .058, -.3, '-z', 22);
    // ponte superior com trilho e montante da frente
    corpo.rb(.019, .0105, .222, 'bronze', 0, .0765, -.171, 0, 0, 0, .0018).ranhuras({n: 11, de: -.09, passo: .0165, tam: [.0205, .003, .005], y: .0815}).rb(.0225, .062, .0125, 'bronze', 0, .049, -.279, -.10, 0, 0, .002).rb(.0245, .013, .017, 'latao', 0, .058, -.2805, 0, 0, 0, .002).parafusos({r: .0026, x: .0113, em: [[.073, -.277], [.027, -.281]], s: 'latao'}).rb(.017, .0075, .172, 'latao', 0, .0345, -.195, 0, 0, 0, .0018);
    // três garrafas de gás rosqueadas no tubo-mestre, presas por uma cinta de couro
    const GARRAFAS = [-.15, -.196, -.242]; GARRAFAS.forEach((z, k) => {
      corpo.cyl(.0102, .0102, .007, 'bronze', 0, .0305, z, 'y', 14).lathe([[0, .0285], [.0056, .0285], [.0056, .0205], [.0074, .0185], [.0118, .0135], [.0138, .0075], [.0138, -.0385], [.0126, -.0405], [0, -.0405]], k ? 'latao' : 'cobre', 0, 0, z, 'y', 20).lathe([[.0126, -.04], [.0146, -.041], [.0146, -.0495], [.0132, -.0515], [.0085, -.0565], [0, -.0575]], 'bronze', 0, 0, z, 'y', 20).cyl(.0144, .0144, .0032, 'bronze', 0, .0065, z, 'y', 20);
      for (const s of [-1, 1]) corpo.rb(.0022, .0205, .0066, 'bronze', s * .0135, -.0285, z, 0, 0, 0, .0008).box(.0028, .0145, .0032, 'ember', s * .0136, -.0285, z); // visor
      const x = -.0205 - k * .0036, y0 = .053 - k * .0125, baixo = -.006 - k * .012; corpo.tube([[-.02, y0, -.108], [x, y0 + .001, -.124 - k * .004], [x - .003, (y0 + baixo) / 2 + .012, z + .012 - k * .001], [x - .001, baixo * .55 + .008, z - .012], [-.0145, .021, z - .0105], [-.008, .0315, z - .006]], .0029, 'latao', 26, 7).cyl(.0046, .0046, .0065, 'bronze', -.0215, y0, -.1085, 'z', 10); // tubo da câmara à garrafa
    });
    corpo.rb(.0318, .0185, .1235, 'leather', 0, -.0085, -.196, 0, 0, 0, .0085).rb(.0328, .0028, .1, 'leatherD', 0, -.001, -.196, 0, 0, 0, .001).rb(.0328, .0028, .1, 'leatherD', 0, -.016, -.196, 0, 0, 0, .001).ranhuras({em: [-.173], tam: [.0036, .0225, .013], x: [-.0162, .0162], y: -.0085, s: 'latao', quina: .0012}).parafusos({r: .0034, x: .0158, em: [[-.0085, -.219]], s: 'steel'});
    corpo.tube([[0, .003, -.064], [0, -.016, -.069], [0, -.0345, -.055], [0, -.037, -.034], [0, -.032, -.014], [0, -.02, -.0025]], .0034, 'bronze', 24, 8); // guarda-mato
    // ferrolho de topo: corre para trás e trava aberto com o pente vazio
    ferrolho.rb(.0245, .0165, .083, 'gun', 0, -.001, 0, 0, 0, 0, .003).rb(.0275, .0045, .077, 'bronze', 0, -.0068, 0, 0, 0, 0, .0012).ranhuras({n: 7, de: .036, passo: .0056, tam: [.0256, .0115, .0024], y: .001}).box(.0256, .006, .022, 'soot', .0006, .0022, -.022);
    ferrolho.firme().push(0, -.0035, .0375, 1.42).cyl(.0052, .0062, .014, 'latao', 0, .003, 0, 'y', 14).cyl(.0068, .0068, .0035, 'bronze', 0, .0105, 0, 'y', 14).cyl(.0046, .0046, .0105, 'latao', 0, .0165, 0, 'y', 14).cyl(.0034, .0034, .001, 'soot', 0, .0221, 0, 'y', 10).pop().cyl(.003, .003, .016, 'steel', -.0155, -.003, .01, 'x', 8).sph(.0052, 'latao', -.0245, -.003, .01, 1, 1, 1, 12).firme(0);
    mira.entalhe({z: -.058, x: .0066, base: [.019, .0062, .014, .0834], poste: [.0044, .0135, .0105, .0895], ponto: [.0016, .0925, .0054]}).firme().perfil([[-.262, .0805], [-.267, .0935, 1], [-.272, .0955], [-.2795, .0955], [-.281, .0805]], .0042, 'gun', 0, .0006).firme(0).sph(.0021, 'ember', 0, .0935, -.2665, 1, 1, 1, 8);
    // carregador reto: corpo de chapa, furos de conferência e sapata; só a sapata aparece com ele encaixado
    pente.push(...CABO).rb(.0178, .104, .031, 'gun', 0, -.0005, 0, 0, 0, 0, .0022).rb(.0196, .006, .0325, 'latao', 0, .049, 0, 0, 0, 0, .0012).rb(.0285, .0085, .0425, 'gun', 0, -.0608, .0005, 0, 0, 0, .0026).rb(.0255, .0035, .039, 'latao', 0, -.0553, .0005, 0, 0, 0, .001); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) pente.cyl(.0024, .0024, .0008, 'latao', s * .0089, .03 - k * .0165, -.004, 'x', 10); pente.pop(); bala.push(...CABO).cartucho({y: .0565, z: .001, r: .0046, l: .018}).pop();
    roda.tor(.0165, .0021, 'steel', 0, 0, 0, 'x', TAU, 24).cyl(.0042, .0042, .016, 'latao', .004, 0, 0, 'x', 12).sph(.0046, 'latao', -.0035, 0, 0, .7, 1, 1, 10); emVolta({n: 4, R: .0165, fase: .4, exato: 1}, (y, z) => roda.limb([0, 0, 0], [0, y, z], .0024, .0022, 'steel', 7)); // volante da válvula, no lado esquerdo da câmara
  },
  detalhe({corpo}) { corpo.filete({n: 5, x: .0154, y: .0065, de: -.02, ate: -.058, r: .0013, s: 'latao'}).linha(.058).cintas({em: [-.262], R: .0132, r: .0011, s: 'cobre', seg: 22}).cintas({em: [-.246, -.226], R: .0098, r: .0009, s: 'steel', seg: 18}); }
});
