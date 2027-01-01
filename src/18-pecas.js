/* ═════════ Arsenal: biblioteca de peças ═════════
   Forja é o Painter com os componentes que se repetem nas armas: canos, anéis, miras, coronhas, parafusos, tanques, engrenagens, gatilhos.
   Cada componente recebe um objeto com parâmetros nomeados e devolve a própria Forja, para encadear com as primitivas (cyl, rb, perfil, tube...).
   O Blender refaz estas mesmas peças a partir do que grava.py anota; receitas de malha importada (blender/importa.py) usam os mesmos nomes.

   Coordenadas: punho na origem, cano para −z, y para cima, x para a direita.
   linha(y, x)    eixo em torno do qual canos, anéis e cintas são feitos até a próxima chamada
   em: [z, z...]  posições soltas; ou n, de, passo: série que começa em de e anda passo para a frente
   s              material da paleta (STY); uma lista alterna ao longo da série */
const serie = o => o.em || Array.from({length: o.n}, (_, k) => o.de - k * o.passo), vez = (s, k) => Array.isArray(s) ? s[k % s.length] : s;
// Ângulos em volta de um eixo: o primeiro ponto fica em cima, ou do lado com lado: 1. O passo é arredondado em milésimos de radiano, como nas armas já assadas; exato: 1 dispensa o arredondamento.
function emVolta({n, R, fase = 0, lado, exato}, f) { const passo = exato ? TAU / n : +(TAU / n).toFixed(3); for (let k = 0; k < n; k++) { const a = k * passo + fase, s = Math.sin(a) * R, c = Math.cos(a) * R; f(lado ? c : s, lado ? s : c, a, k); } }

class Forja extends Painter {
  linha(y, x = 0) { this.ly = y; this.lx = x; return this; }

  /* ── Canos e anéis, em torno da linha ── */
  // de: ponta de trás; ate: ponta da frente; boca: raio na frente, se afina ou abre.
  cano({de, ate, r, boca = r, s = 'gun', seg = 18, aberto = false}) { return this.cyl(r, boca, de - ate, s, this.lx, this.ly, (de + ate) / 2, 'z', seg, aberto); }
  aneis({r, e, s = 'brass', seg = 20, ...o}) { serie(o).forEach((z, k) => this.cyl(r, r, e, vez(s, k), this.lx, this.ly, z, 'z', seg)); return this; }
  // Cintas de seção redonda: abraçadeiras, espiras de bobina e filetes. afina: quanto o raio cai a cada volta.
  cintas({R, r, s = 'brass', seg = 20, afina = 0, ...o}) { serie(o).forEach((z, k) => this.tor(R - k * afina, r, vez(s, k), this.lx, this.ly, z, 'z', TAU, seg)); return this; }
  // Cano oitavado, com uma face para cima.
  oitavado({R, de, ate, s = 'gun'}) { const P = []; for (let k = 0; k < 8; k++) { const a = (k + .5) * PI / 4; P.push([Math.cos(a) * R, Math.sin(a) * R]); } return this.push(0, this.ly, (de + ate) / 2, 0, PI / 2).perfil(P, Math.abs(ate - de), s, 0, .0009).pop(); }
  // Furos de camisa de cano: fileiras de n bolinhas escuras, com a de baixo desencontrada de defasa radianos.
  furos({filas, n, R, r, de, passo, defasa = 0}) { for (let k = 0; k < filas; k++) this.rebites({n, R, r, z: de - k * passo, s: 'soot', fase: (k % 2) * defasa}); return this; }

  /* ── Rebites, parafusos e ranhuras ── */
  rebites({n, R, r, z, s = 'steel', seg = 6, ...o}) { emVolta({n, R, ...o}, (u, v) => this.sph(r, s, this.lx + u, this.ly + v, z, 1, 1, 1, seg)); return this; }
  // Palhetas ou raias de w × h × d em volta da linha. gira: devolve a rolagem de cada uma.
  palhetas({n, R, z, tam, s, gira, ...o}) { emVolta({n, R, ...o}, (u, v, a, k) => this.box(...tam, vez(s, k), this.lx + u, this.ly + v, z, 0, 0, gira ? gira(a) : 0)); return this; }
  // Mesma coisa dos dois lados da arma: x é a distância ao meio.
  parafusos({r, x, em, s}) { for (const [y, z] of em) for (const q of [-1, 1]) this.paraf(r, q * x, y, z, q > 0 ? 'x' : '-x', s); return this; }
  cravos({r, x, y, em, s = 'brassD', seg = 7}) { for (const z of em) for (const q of [-1, 1]) this.sph(r, s, q * x, y, z, 1, 1, 1, seg); return this; }
  filete({n, x, y, de, ate, y1 = y, r = .0019, s = 'ouro'}) { for (const q of [-1, 1]) this.fila(n, [q * x, y, de], [q * x, y1, ate], r, s); return this; }
  volutas({R, x, em, r = .001, s = 'ouro', gira = 0, sentido = 1}) { const [y, z] = em; for (const q of [-1, 1]) this.voluta(R, r, s, q * x, y, z, 'x', gira, q * sentido); return this; }
  ramagens(o) { return this.ramagem(o).ramagem({...o, x: -o.x}); }
  // Serrilhado, respiros e dentes de trilho. x: uma posição ou uma lista; quina: raio da quina (0: a de sempre); sem quina, corte reto.
  ranhuras({tam, x = 0, y, s = 'soot', quina, ...o}) { for (const z of serie(o)) for (const u of [x].flat()) quina === undefined ? this.box(...tam, s, u, y, z) : this.rb(...tam, s, u, y, z, 0, 0, 0, quina || undefined); return this; }

  /* ── Miras de ferro: y é a linha de visada ── */
  // Alça: sai de uma sapata embutida no trilho, com coluna central, travessa e duas orelhas que seguram o anel.
  alca({base, y, z}) {
    const h = y - base; this.firme().rb(.034, .011, .038, 'gun', 0, base + .0045, z, 0, 0, 0, .0016).rb(.011, h - .0135, .011, 'gun', 0, base + (h - .0135) / 2 + .002, z, 0, 0, 0, .0012).rb(.034, .0054, .01, 'gun', 0, y - .0128, z, 0, 0, 0, .0012); for (const s of [-1, 1]) this.rb(.0048, h + .013, .018, 'gun', s * .0165, base + h * .5 + .0045, z, 0, 0, -s * .1, .0012).cyl(.0058, .0058, .007, 'brass', s * .0198, base + .006, z, 'x', 14);
    this.tor(.0102, .0023, 'brassD', 0, y, z, 'z', TAU, 30).firme(0); for (const s of [-1, 1]) this.sph(.0022, 'teal', s * .0158, y + .003, z + .0095, 1, 1, .6, 8); this.gear(.0085, 12, .005, 'brass', .0252, base + .006, z, 'x', .3); for (let k = 0; k < 6; k++) this.box(.03, .0016, .0018, 'steel', 0, base + .0102, z - .0145 + k * .0058); return this;
  }
  // Massa: torre com braçadeira em volta do cano, ou sapata sobre uma face plana (face: 1); coluna e dois estais soldados ao capuz. eixo, cano: centro e raio do cano nesse ponto.
  massa({y, z, eixo, cano, face}) {
    const t = eixo + cano, b = y - .0138; this.firme(); if (face) this.rb(.028, .013, .036, 'gun', 0, t + .0025, z, 0, 0, 0, .002); else { this.cyl(cano + .0042, cano + .0042, .026, 'gun', 0, eixo, z, 'z', 26).rb(.011, .012, .022, 'gun', 0, eixo - cano - .006, z, 0, 0, 0, .0016); for (const k of [-1, 1]) this.cyl(cano + .0056, cano + .0056, .005, 'brassD', 0, eixo, z + k * .0088, 'z', 26); }
    const a = t + (face ? .004 : .0015), q = Math.max(.0062, Math.min(.0105, cano * .6)); if (b - a > .001) this.push(0, 0, z, 0, PI / 2).perfil([[-q, a - .004], [q, a - .004], [.005, b + .002], [-.005, b + .002]], .0135, 'gun', 0, .0012).pop(); for (const s of [-1, 1]) this.limb([s * Math.min(.0135, cano * .78), a - .004, z], [s * .0112, y - .0082, z], .0038, .0029, 'gun', 8); // coluna e estais
    this.cyl(.0146, .0146, .0145, 'gun', 0, y, z, 'z', 30, true).tor(.0139, .0019, 'gun', 0, y, z + .0068, 'z', TAU, 30).tor(.0139, .0019, 'gun', 0, y, z - .0068, 'z', TAU, 30).cyl(.0015, .0027, .0142, 'steel', 0, y - .0071, z, 'y', 10).sph(.0024, 'ember', 0, y, z + .0008, 1, 1, 1, 10).firme(0);
    return this.parafusos({r: .0034, x: cano * .2 + .006, em: [[face ? t + .002 : eixo - cano - .006, z]]});
  }
  // Conjunto de ferro completo. pivo: pivot_iron_sight; base: topo do trilho sob a alça; frente: z da massa.
  miraFerro([, y, z], {base, frente, eixo, cano, face}) { return this.alca({base, y, z}).massa({y, z: frente, eixo, cano, face}); }
  // Entalhe de pistola: base e dois postes com pontos luminosos. base, poste: [largura, altura, comprimento, y do centro]; ponto: [raio, y, quanto recua].
  entalhe({z, x, base, poste, ponto, quina = .001, quinaP = quina}) {
    const [w, h, d, y] = base, [pw, ph, pd, py] = poste, [r, yo, dz] = ponto; this.firme().rb(w, h, d, 'gun', 0, y, z, 0, 0, 0, quina); for (const s of [-1, 1]) this.rb(pw, ph, pd, 'gun', s * x, py, z, 0, 0, 0, quinaP); this.firme(0); for (const s of [-1, 1]) this.sph(r, 'teal', s * x, yo, z + dz, 1, 1, .6, 8); return this;
  }

  /* ── Madeira e empunhaduras ── */
  // Cabo: eixo inclinado para trás, palma cheia, tampa de metal. O topo entra na caixa da arma.
  cabo({y = -.0675, z = .0295, rx = PUNHO_RX, e = .0355, s = 'wood', tampa = 'brass'} = {}) {
    this.push(0, y, z, rx).perfil([[-.0215, .061], [-.0205, .034, 1], [-.0235, .006, 1], [-.021, -.018, 1], [-.0235, -.043, 1], [-.0215, -.054], [.0245, -.054], [.0265, -.040, 1], [.0245, -.008, 1], [.0205, .018, 1], [.0245, .043, 1], [.029, .061]], e, s, 0, .0145);
    return this.zigrina([[-.0145, .027], [.0125, .027], [.0165, -.005], [.0175, -.037], [-.014, -.037], [-.0135, -.018], [-.0155, .004]], e).firme().rb(e - .001, .0085, .046, tampa, 0, -.0555, .0018, 0, 0, 0, .0026).firme(0).cyl(.0062, .0062, e + .0014, 'brassD', 0, .0405, .004, 'x', 16).cyl(.0024, .0024, e + .0026, 'steel', 0, .0405, .004, 'x', 8).cyl(.0035, .0035, .0035, 'steel', 0, -.0605, .002, 'y', 10).pop();
  }
  // Coronha de uma peça: pescoço nascendo da caixa, dorso reto, barriga e soleira de metal. caixa, ombro: [z, topo, base] em cada ponta.
  coronha({caixa: [z0, t0, b0], ombro: [z1, t1, b1], e = .043, s = 'wood', soleira = 'brass', gola = 'gun'}) {
    const L = z1 - z0, h = (k, a, b) => a + (b - a) * k; this.perfil([[z0 - .012, t0], [z0 + L * .2, h(.45, t0, t1) - .004, 1], [z0 + L * .5, h(.72, t0, t1) + .001, 1], [z1, t1], [z1, b1], [z0 + L * .78, h(.74, b0, b1), 1], [z0 + L * .5, h(.36, b0, b1), 1], [z0 + L * .24, h(.06, b0, b1) - .001, 1], [z0 - .012, b0]], e, s, 0, .0165);
    this.perfil([[z1 - .0045, t1 + .0015], [z1 + .0065, t1 + .002, 1], [z1 + .0115, t1 - .008, 1], [z1 + .0085, h(.5, t1, b1), 1], [z1 + .012, b1 + .009, 1], [z1 + .0055, b1 - .002, 1], [z1 - .0045, b1 - .0015]], e - .001, soleira, 0, .003);
    if (gola) this.perfil([[z0 - .004, t0 + .0015], [z0 + .008, t0 + .0005], [z0 + .008, b0 - .0005], [z0 - .004, b0 - .0015]], e + .003, gola, 0, .003); this.parafusos({r: .0042, x: e / 2 - .001, em: [[h(.5, t0, b0) - .004, z0 + .03]], s: 'latao'}); for (const q of [-1, 1]) this.paraf(.0034, 0, h(.5, t1, b1) + q * (t1 - b1) * .36, z1 + .0098, 'z', 'steel');
    return this.firme().argola({y: h(.74, b0, b1) - .0138, z: z0 + L * .8, pe: .0128}).firme(0);
  }
  // Argola da bandoleira; pe: altura da sapata acima do centro do anel.
  argola({x = 0, y, z, R = .0085, r = .0018, pe, seg = 18}) { if (pe) this.rb(.007, .012, .014, 'steel', x, y + pe, z, 0, 0, 0, .0016); return this.tor(R, r, 'steel', x, y, z, 'x', TAU, seg); }
  // Guarda-mato: arco de metal que sai da caixa em de e volta a ela em ate, junto do cabo.
  guardaMato({de, ate, y, h = .046, s = 'brass', r = .0037}) { return this.tube([[0, y + .005, de - .002], [0, y - h * .42, de + .001], [0, y - h * .86, de + .012], [0, y - h, de + .027], [0, y - h, ate - .024], [0, y - h * .84, ate - .006], [0, y - h * .45, ate + .001], [0, y + .004, ate - .002]], r, s, 34, 9); }
  // Punho dianteiro vertical: madeira torneada entre duas virolas.
  punhoVertical({x = 0, y, z, h, r = .016}) { return this.lathe([[.0001, h * .5], [r * .92, h * .5], [r, h * .3], [r * .9, h * .05], [r * 1.02, -h * .25], [r * 1.12, -h * .5], [.0001, -h * .5]], 'wood', x, y, z, 'y', 20).cyl(r * 1.2, r * 1.2, .01, 'brass', x, y + h * .5, z, 'y', 20).cyl(r * 1.24, r * 1.18, .011, 'brass', x, y - h * .5, z, 'y', 20); }

  /* ── Vapor e mecanismos ── */
  // Garrafa de vapor deitada: corpo e duas tampas abauladas; cintas: z de cada cinta, com raio Rc e seção rc; bercos: blocos que a prendem à caixa, [z, x, w, h, d, quina].
  tanque({x, y, de, ate, r, s = 'copper', tampa = 'brass', abaula = 1, seg = 18, cintas = [], Rc, rc, segC = 20, bercos = []}) {
    this.linha(y, x).cano({de, ate, r, s, seg}).dome(r, tampa, x, y, ate, abaula, -PI / 2).dome(r, tampa, x, y, de, abaula, PI / 2); if (cintas.length) this.cintas({em: cintas, R: Rc, r: rc, seg: segC}); for (const [z, bx, w, h, d, q] of bercos) this.rb(w, h, d, 'brass', bx, y, z, 0, 0, 0, q); return this;
  }
  // Puxador do ferrolho: base [w, h, d, x], haste [raio, comprimento, x], bola [raio, x, material].
  puxador({base: [w, h, d, x], haste: [r, l, xh], bola: [rb, xb, s = 'brass']}) { return this.rb(w, h, d, 'steel', x, 0, 0).cyl(r, r, l, 'steel', xh, 0, 0, 'x').sph(rb, s, xb, 0, 0); }
  // Engrenagem de costado com o eixo: [raio, comprimento, x, material].
  engrenagem({r, dentes, e, s = 'steel', raios = 4, eixo: [re, l, x, se = 'brass'], seg = 12}) { return this.gear(r, dentes, e, s, 0, 0, 0, 'x', .3, raios).cyl(re, re, l, se, x, 0, 0, 'x', seg); }
  manometro({r, em, rx = 0, ry = 0}) { return this.dial(r, ...em, rx, ry); }
  // Ímã em U no plano yz, curva para a frente e polos de aço para trás.
  ferradura({x, y, z, R, r, l, e, s}) {
    const f = new THREE.Shape(); f.moveTo(-l, R); f.lineTo(0, R); f.absarc(0, 0, R, PI / 2, -PI / 2, true); f.lineTo(-l, -R); f.lineTo(-l, -r); f.lineTo(0, -r); f.absarc(0, 0, r, -PI / 2, PI / 2, false); f.lineTo(-l, r); f.closePath();
    const g = new THREE.ExtrudeGeometry(f, {depth: e - .003, bevelEnabled: true, bevelThickness: .0015, bevelSize: .0015, bevelSegments: 1, curveSegments: sg(16, 8)}); g.translate(0, 0, -(e - .003) / 2); g.rotateY(PI / 2); this.add(g, s, x, y, z); for (const k of [-1, 1]) this.rb(e * 1.06, R - r + .003, .016, 'steel', x, y + k * (R + r) / 2, z + l + .007); return this;
  }
  // Cão: perfil com nariz para a frente e espora para trás. Origem no pino.
  cao({x = 0, e, k = 1, s = 'steel'}) { return this.perfil([[-.0085, -.014], [.0075, -.014], [.0105, -.002, 1], [.0085, .012, 1], [.0165, .0225, 1], [.0275, .0275], [.0285, .0325], [.016, .034, 1], [.002, .0295, 1], [-.0125, .0235], [-.0145, .0165], [-.0085, .011, 1], [-.0095, .0, 1]].map(([z, y, c]) => [z * k, y * k, c]), e, s, x, .0012); }
  // Gatilho: origem no pino. Curvo, um pouco à frente na ponta.
  gatilho({h, s = 'steel'}) { return this.tube([[0, .002, 0], [0, -h * .34, h * .07], [0, -h * .7, h * .01], [0, -h, -h * .3]], h * .1, s, 12, 7).cyl(h * .13, h * .13, h * .34, s, 0, 0, 0, 'x', 10); }
  // Cartucho à mostra na boca do pente: latão com ponta de cobre, deitado para a frente.
  cartucho({x = 0, y, z, r = .0043, l = .034}) { return this.cyl(r, r, l, 'latao', x, y, z, 'z', 12).cyl(r * 1.12, r * 1.12, .002, 'latao', x, y, z + l / 2, 'z', 12).lathe([[r * .92, 0], [r * .8, l * .18], [r * .35, l * .4], [0, l * .44]], 'cobre', x, y, z - l / 2, '-z', 12); }

  /* ── Malha pronta: versão leve de uma base importada, escrita por blender/importa.py. v: [x, y, z, x, ...]; i: triângulos ── */
  malha(v, i, s) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(i.flatMap(k => v.slice(k * 3, k * 3 + 3)), 3)); g.computeVertexNormals(); return this.add(g, s); }

  /* ── Gravação: só aparece com ENFEITE ligado, no relevo assado ── */
  // Haste ondulada com uma voluta em cada crista. x: face; n: cristas.
  ramagem({x, y, de, ate, h, n, s = 'ouro', r = .0007}) { if (!ENFEITE) return this; const P = []; for (let i = 0; i <= n * 6; i++) { const t = i / (n * 6); P.push([x, y + Math.sin(t * n * PI) * h * .3, lerp(de, ate, t)]); } this.tube(P, r, s, n * 10, 4); for (let i = 0; i < n; i++) { const t = (i + .5) / n, k = i % 2 ? 1 : -1, d = Math.abs(ate - de) / n; this.voluta(Math.min(h * .44, d * .44), r, s, x, y - k * h * .12, lerp(de, ate, t), 'x', i % 2 ? .6 : 3.6, x > 0 ? 1 : -1).voluta(Math.min(h * .2, d * .2), r * .8, s, x, y + k * h * .34, lerp(de, ate, t + .3 / n), 'x', i % 2 ? 3 : 0, x > 0 ? -1 : 1); } return this; }
  plaqueta({x, y, z, w, h, s = 'enamel'}) { if (!ENFEITE) return this; this.rb(.0022, h, w, 'brass', x, y, z, 0, 0, 0, .0008).rb(.0026, h * .7, w * .82, s, x, y, z, 0, 0, 0, .0006); for (let k = 0; k < 5; k++) this.box(.0029, h * .12, w * (k % 2 ? .3 : .5), 'soot', x, y + h * (.2 - k * .1), z); for (const a of [-1, 1]) this.sph(.0012, 'steel', x + Math.sign(x) * .0008, y, z + a * w * .455, 1, 1, 1, 6); return this; }
}
const PUNHO_RX = -.27; // inclinação padrão do cabo
