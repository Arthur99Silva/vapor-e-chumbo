/* Corpos das miras acopláveis: origem no trilho. eixo: altura da linha de visada; vidro: z da lente traseira. */
const OPTICA = {
  colimador() {
    const p = new Painter(),
      h = 0.036;
    p.rb(0.032, 0.012, 0.056, 'gun', 0, 0.004, 0).rb(0.026, 0.01, 0.05, 'brassD', 0, 0.012, 0);
    for (const z of [-0.016, 0.016])
      p.cyl(0.006, 0.006, 0.042, 'steel', 0, 0.004, z, 'x', 12).gear(
        0.0085,
        10,
        0.005,
        'brass',
        0.023,
        0.004,
        z,
        'x',
        0.3,
      );
    p.tor(0.0232, 0.0034, 'brass', 0, h, -0.014, 'z', TAU, 40)
      .tor(0.0232, 0.0024, 'gun', 0, h, -0.02, 'z', TAU, 40)
      .tor(0.0232, 0.003, 'brassD', 0, h, -0.027, 'z', TAU, 40);
    for (let k = 0; k < 8; k++) {
      const a = k * 0.785 + 0.39;
      p.sph(0.0022, 'steel', Math.cos(a) * 0.0232, h + Math.sin(a) * 0.0232, -0.0102, 1, 1, 0.7, 7);
    }
    for (const s of [-1, 1])
      p.limb([s * 0.012, 0.012, 0.012], [s * 0.021, h - 0.008, -0.016], 0.0028, 0.0028, 'brass', 8);
    p.cyl(0.0048, 0.006, 0.016, 'copper', 0, 0.0155, 0.02, 'z', 16)
      .cyl(0.0045, 0.0045, 0.0165, 'brassD', 0, 0.0155, 0.02, 'z', 14)
      .cyl(0.0026, 0.0026, 0.0165, 'ember', 0, 0.0155, 0.0195, 'z', 10)
      .cyl(0.009, 0.009, 0.008, 'brass', 0.02, 0.016, 0.008, 'x', 18)
      .gear(0.0105, 16, 0.004, 'copper', 0.026, 0.016, 0.008, 'x', 0.3)
      .tube(
        [
          [-0.012, 0.016, 0.022],
          [-0.022, 0.012, 0.012],
          [-0.02, 0.004, -0.012],
        ],
        0.0022,
        'copper',
        10,
      );
    return {p, eixo: h, vidro: -0.02, r: 0.0215};
  },
  galvanica() {
    const p = new Painter(),
      h = 0.036;
    p.rb(0.036, 0.014, 0.07, 'gun', 0, 0.005, 0);
    for (const s of [-1, 1])
      p.rb(0.0055, 0.048, 0.05, 'brass', s * 0.0295, h, -0.012, 0, 0, 0, 0.002).rb(
        0.0035,
        0.03,
        0.034,
        'brassD',
        s * 0.0335,
        h,
        -0.012,
        0,
        0,
        0,
        0.0015,
      );
    p.rb(0.064, 0.0055, 0.05, 'brass', 0, h + 0.0245, -0.012, 0, 0, 0, 0.002).rb(
      0.064,
      0.006,
      0.05,
      'brass',
      0,
      h - 0.0245,
      -0.012,
      0,
      0,
      0,
      0.002,
    );
    for (const a of [-1, 1])
      for (const b of [-1, 1]) p.sph(0.0028, 'steel', a * 0.0285, h + b * 0.022, 0.0135, 1, 1, 0.7, 8);
    p.cyl(0.0062, 0.0062, 0.036, 'arc', -0.044, 0.024, -0.01, 'z', 14)
      .cyl(0.0078, 0.0078, 0.008, 'brass', -0.044, 0.024, 0.01, 'z', 14)
      .cyl(0.0078, 0.0078, 0.008, 'brass', -0.044, 0.024, -0.03, 'z', 14)
      .tube(
        [
          [-0.044, 0.024, 0.015],
          [-0.04, 0.012, 0.024],
          [-0.018, 0.008, 0.03],
        ],
        0.002,
        'copper',
        10,
      );
    for (let k = 0; k < 5; k++) p.tor(0.0072, 0.0009, 'copper', -0.044, 0.024, -0.022 + k * 0.006, 'z', TAU, 14);
    p.gear(0.009, 12, 0.006, 'copper', 0.038, 0.016, 0.004, 'x', 0.3)
      .cyl(0.005, 0.005, 0.012, 'brass', 0.036, 0.03, -0.02, 'x', 12)
      .cyl(0.006, 0.006, 0.04, 'steel', 0, 0.004, 0.022, 'x', 12)
      .dial(0.0072, 0.02, 0.012, 0.0355);
    return {p, eixo: h, vidro: -0.012, w: 0.0265, hh: 0.0215};
  },
  prisma() {
    const p = new Painter(),
      h = 0.037;
    p.rb(0.03, 0.012, 0.075, 'gun', 0, 0.004, -0.02)
      .rb(0.02, 0.02, 0.05, 'gun', 0, 0.014, -0.02)
      .lathe(
        [
          [0.0215, 0],
          [0.0255, 0.002],
          [0.0262, 0.016],
          [0.0225, 0.02],
          [0.0215, 0.034],
          [0.0245, 0.036],
          [0.0245, 0.044],
          [0.0205, 0.048],
          [0.0205, 0.082],
          [0.0245, 0.09],
          [0.0255, 0.11],
          [0.0225, 0.112],
        ],
        'brass',
        0,
        h,
        0.035,
        '-z',
        36,
      )
      .tor(0.0236, 0.0016, 'gun', 0, h, 0.036, 'z', TAU, 40);
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * TAU;
      p.box(
        k % 6 ? 0.0008 : 0.0016,
        k % 6 ? 0.0022 : 0.003,
        0.001,
        'black',
        Math.sin(a) * 0.0241,
        h + Math.cos(a) * 0.0241,
        0.0352,
        0,
        0,
        -a,
      );
    }
    p.cyl(0.0235, 0.0235, 0.008, 'copper', 0, h, 0.009, 'z', 30);
    for (let k = 0; k < 20; k++)
      p.box(
        0.0016,
        0.0024,
        0.009,
        'brassD',
        Math.sin(k * 0.314) * 0.024,
        h + Math.cos(k * 0.314) * 0.024,
        0.009,
        0,
        0,
        -k * 0.314,
      );
    p.cyl(0.009, 0.0095, 0.012, 'brass', 0, h + 0.026, -0.025, 'y', 18)
      .gear(0.0105, 14, 0.005, 'copper', 0, h + 0.034, -0.025, 'y', 0.3)
      .cyl(0.009, 0.0095, 0.012, 'brass', 0.026, h, -0.025, 'x', 18)
      .gear(0.0105, 14, 0.005, 'copper', 0.034, h, -0.025, 'x', 0.3);
    for (const z of [-0.045, 0.005]) p.cyl(0.005, 0.005, 0.036, 'steel', 0, 0.004, z, 'x', 12);
    p.cyl(0.0205, 0.0205, 0.002, [0x2c6a70, 0.2, 0.06], 0, h, -0.073, 'z', 24);
    return {p, eixo: h, vidro: 0.0345, r: 0.0216};
  },
  luneta() {
    const p = new Painter(),
      h = 0.05;
    p.lathe(
      [
        [0.0236, 0],
        [0.028, 0.002],
        [0.029, 0.022],
        [0.0245, 0.028],
        [0.0235, 0.05],
        [0.0175, 0.062],
        [0.0172, 0.2],
        [0.0215, 0.22],
        [0.0305, 0.25],
        [0.0315, 0.3],
        [0.0275, 0.302],
      ],
      'brass',
      0,
      h,
      0.09,
      '-z',
      40,
    )
      .tor(0.0258, 0.002, 'gun', 0, h, 0.091, 'z', TAU, 44)
      .tor(0.031, 0.0022, 'copper', 0, h, -0.206, 'z', TAU, 36)
      .tor(0.0305, 0.0016, 'brassD', 0, h, -0.17, 'z', TAU, 36);
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * TAU;
      p.box(
        k % 9 ? 0.0008 : 0.0018,
        k % 9 ? 0.0024 : 0.0034,
        0.001,
        'black',
        Math.sin(a) * 0.0262,
        h + Math.cos(a) * 0.0262,
        0.0902,
        0,
        0,
        -a,
      );
    }
    p.cyl(0.0248, 0.0248, 0.012, 'copper', 0, h, 0.052, 'z', 30).rb(
      0.005,
      0.012,
      0.008,
      'brass',
      -0.022,
      h + 0.018,
      0.052,
      0,
      0,
      0.8,
    );
    for (let k = 0; k < 24; k++)
      p.box(
        0.0014,
        0.0022,
        0.013,
        'brassD',
        Math.sin(k * 0.262) * 0.0252,
        h + Math.cos(k * 0.262) * 0.0252,
        0.052,
        0,
        0,
        -k * 0.262,
      );
    for (const z of [0.0, -0.1])
      p.rb(0.03, 0.026, 0.02, 'gun', 0, 0.014, z)
        .tor(0.0195, 0.0042, 'gun', 0, h, z, 'z', TAU, 28)
        .rb(0.012, 0.02, 0.016, 'gun', 0, h - 0.026, z)
        .cyl(0.0045, 0.0045, 0.044, 'steel', 0, 0.012, z, 'x', 10)
        .gear(0.0075, 9, 0.005, 'brass', 0.024, 0.012, z, 'x', 0.3);
    p.cyl(0.0125, 0.0135, 0.016, 'brass', 0, h + 0.024, -0.05, 'y', 22)
      .cyl(0.0112, 0.0112, 0.012, 'copper', 0, h + 0.037, -0.05, 'y', 22)
      .gear(0.0125, 18, 0.004, 'brass', 0, h + 0.045, -0.05, 'y', 0.3)
      .cyl(0.0125, 0.0135, 0.016, 'brass', 0.024, h, -0.05, 'x', 22)
      .gear(0.0125, 18, 0.006, 'copper', 0.035, h, -0.05, 'x', 0.3);
    for (let k = 0; k < 16; k++)
      p.box(
        0.0008,
        0.008,
        0.001,
        'black',
        Math.sin(k * 0.393) * 0.0128,
        h + 0.026,
        -0.05 + Math.cos(k * 0.393) * 0.0128,
        0,
        k * 0.393,
      );
    p.dial(0.0125, -0.024, h + 0.004, -0.045, 0, -1.1)
      .tube(
        [
          [-0.02, h - 0.012, -0.05],
          [-0.03, 0.02, -0.03],
          [-0.022, 0.006, 0.0],
        ],
        0.0024,
        'copper',
        12,
      )
      .cyl(0.026, 0.026, 0.002, [0x2c6a70, 0.2, 0.06], 0, h, -0.209, 'z', 28)
      .tube(
        [
          [0.0, h + 0.0175, -0.09],
          [0.006, h + 0.024, -0.12],
          [0, h + 0.019, -0.15],
        ],
        0.002,
        'copper',
        10,
      );
    return {p, eixo: h, vidro: 0.0895, r: 0.0236};
  },
};
const optDef = {};
const optica = m =>
  optDef[m] || (optDef[m] = (o => ({...o, geo: o.p.build()}))(comAlias(AL_MIRA, true, () => OPTICA[m]())));

/* ═════════ Arma em primeira pessoa ═════════ */
const mao = s => MAOS[s > 0 ? 'mD' : 'mE'],
  antebraco = s => MAOS[s > 0 ? 'aD' : 'aE'];
/* Monta a cena da arma: um nó pivot_<nome> por pivô da ficha, com as malhas penduradas nele. Boca e ejeção acompanham os canos quando há dobradiça.
   o.piv: os nós; o.partes: as malhas pelo nome que têm no arquivo do Blender (vesteArma troca as simples pelas assadas). */
function makeView(id, mira) {
  const d = gun(id),
    {f, piv: V, geo} = d,
    r = new THREE.Group(),
    mk = (g, mat = matGun) => {
      const m = new THREE.Mesh(g, mat);
      m.frustumCulled = false;
      return m;
    },
    o = {r, d, f, id, mira, piv: {root: r}};
  r.name = 'pivot_root';
  for (const k in V)
    if (k !== 'root') {
      const n = (o.piv[k] = new THREE.Group()),
        pai = V.hinge && (k === 'muzzle' || k === 'eject') ? 'hinge' : 'root';
      n.name = 'pivot_' + k;
      n.position.set(...V[k].em);
      if (pai === 'hinge') n.position.sub(V3(...V.hinge.em));
      n.userData.pai = pai;
    }
  for (const k in o.piv) if (k !== 'root') o.piv[o.piv[k].userData.pai].add(o.piv[k]);
  o.eixo = V.iron_sight.em[1];
  o.olho = V.iron_sight.em[2] + V.iron_sight.recuo;
  if (f.maquina) {
    o.lado = [];
    o.rodas = [];
    for (const s of [-1, 1]) {
      const h = new THREE.Group(),
        g = mk(geo.spin);
      h.position.set(s * 0.5, -0.36, -0.35);
      h.rotation.y = s * 0.07;
      h.add(mk(geo.body), g);
      o.rodas.push(g);
      o.lado.push(h);
      r.add(h);
    }
    return o;
  }
  const pt = (o.partes = {});
  for (const n in PECAS) {
    const [g, k] = PECAS[n];
    if (geo[g] && (n !== 'mira' || mira === 'ferro')) o.piv[k].add((pt[g] = mk(geo[g])));
  }
  if (V.gauge) {
    const q = V.gauge.r,
      n = new Painter();
    n.box(q * 0.1, q * 0.75, q * 0.06, 'red', 0, q * 0.3, q * 0.34).cyl(
      q * 0.13,
      q * 0.13,
      q * 0.1,
      'brass',
      0,
      0,
      q * 0.34,
      'z',
      10,
    );
    o.piv.gauge.rotation.set(V.gauge.rx || 0, V.gauge.ry || 0, 0, 'YXZ');
    o.piv.gauge.add((o.ndl = mk(n.build())));
  }
  if (V.coil && V.coil.bobinas)
    o.bob = V.coil.bobinas.map(([z, R]) => {
      const c = new THREE.MeshBasicMaterial({color: CARGA1.clone()}),
        m = mk(new THREE.CylinderGeometry(R * 0.93, R * 0.93, 0.0125, 32, 1, true).rotateX(PI / 2), c);
      m.position.set(0, V.muzzle.em[1], z);
      r.add(m);
      for (const s of [-1, 1]) {
        const l = mk(new THREE.CapsuleGeometry(0.0056, 0.007, 5, 14), c);
        l.position.set(s * 0.0275, 0.0985, z);
        r.add(l);
      }
      return c;
    }); // fenda da bobina e par de lâmpadas, acesos conforme a carga
  if (mira !== 'ferro') {
    const q = optica(mira),
      M = MIRA[mira],
      h = o.piv.rail;
    h.add((pt.mira = mk(q.geo)));
    const g = q.r ? new THREE.CircleGeometry(q.r, 48) : new THREE.PlaneGeometry(q.w * 2, q.hh * 2);
    o.lente = mk(g, M.pip ? lenteMat(mira) : vidroMat(mira));
    o.lente.position.set(0, q.eixo, q.vidro);
    o.lente.renderOrder = 4;
    h.add(o.lente);
    o.pip = M.pip;
    o.raio = q.r;
    o.er = M.er;
    o.eixo = V.rail.em[1] + q.eixo;
    o.olho = V.rail.em[2] + q.vidro + M.er;
    o.piv.iron_sight.position.set(0, o.eixo, V.rail.em[2] + q.vidro); // com luneta, a linha de visada passa a ser a dela
  }
  o.md = mk(mao(1));
  o.me = mk(mao(-1));
  o.ad = mk(antebraco(1));
  o.ae = mk(antebraco(-1));
  for (const m of [o.md, o.me, o.ad, o.ae]) m.material = matMao;
  o.ae.scale.set(0.84, 0.84, 1);
  o.ad.scale.set(0.92, 0.92, 1);
  r.add(o.md, o.me, o.ad, o.ae);
  o.qG = qPunho(V);
  o.tri = RECARGA[f.recarga[0]](V, f.recarga[1] || {});
  o.insp = inspecao(f);
  o.saq = saque(f);
  vesteArma(o);
  return o;
}
// Peças móveis na posição de descanso, para mostrar a arma no menu.
function repouso(v) {
  const V = v.f.pivos,
    N = v.piv;
  for (const k of ['mag', 'bolt', 'coil', 'trigger', 'hinge', 'breech', 'hammer'])
    if (N[k]) {
      N[k].position.set(...V[k].em);
      N[k].rotation.set(0, 0, 0);
    }
  if (N.mag) N.mag.visible = !V.mag.avulso;
}
const qPunho = V => qE(V.hand_R.rake + 0.15, 0, 0); // a mão fecha um pouco menos inclinada que o cabo: o indicador fica na altura do gatilho
const maosVis = (v, on) => {
  if (v.md) v.md.visible = v.me.visible = v.ad.visible = v.ae.visible = on;
};
// Silhuetas usadas no menu e na lista de abates.
const ICO = {};
function renderIcons(renderer) {
  const w = 360,
    h = 120,
    rt = new THREE.WebGLRenderTarget(w, h, {samples: 4}),
    sc = new THREE.Scene(),
    cam = new THREE.OrthographicCamera(-0.6, 0.6, 0.2, -0.2, 0.01, 5),
    mt = new THREE.MeshBasicMaterial({color: 0xffffff}),
    buf = new Uint8Array(w * h * 4);
  const shot = (id, geos) => {
    sc.clear();
    const bb = new THREE.Box3();
    for (const [g, p] of geos) {
      const m = new THREE.Mesh(g, mt);
      if (p) m.position.set(...p);
      sc.add(m);
      bb.expandByObject(m, true);
    }
    const c = bb.getCenter(V3()),
      s = bb.getSize(V3()),
      k = Math.max((s.z / 2) * 1.04, (s.y / 2) * 1.04 * 3);
    cam.left = -k;
    cam.right = k;
    cam.top = k / 3;
    cam.bottom = -k / 3;
    cam.position.set(2, c.y, c.z);
    cam.lookAt(0, c.y, c.z);
    cam.updateProjectionMatrix();
    renderer.setRenderTarget(rt);
    renderer.setClearColor(0, 0);
    renderer.clear();
    renderer.render(sc, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
    renderer.setRenderTarget(null);
    const x = cv(w, h),
      im = x.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const a = buf[((h - 1 - j) * w + i) * 4 + 3],
          o = (j * w + i) * 4;
        im.data[o] = 232;
        im.data[o + 1] = 230;
        im.data[o + 2] = 225;
        im.data[o + 3] = a;
      }
    x.putImageData(im, 0, 0);
    let x0 = w,
      x1 = 0;
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++)
        if (im.data[(j * w + i) * 4 + 3] > 40) {
          x0 = Math.min(x0, i);
          x1 = Math.max(x1, i);
        }
    const q = cv(Math.max(8, x1 - x0 + 4), h);
    q.drawImage(x.c, -x0 + 2, 0);
    ICO[id] = q.c.toDataURL();
  };
  for (const id of [...PRIM, ...SEC]) {
    const m = miraDe(id);
    shot(id, pecas(gun(id), m, m === 'ferro' ? null : optica(m).geo));
  }
  const p = new Painter();
  wrench(p);
  shot('chave', [[p.build()]]);
  for (const k of ['frag', 'vapor', 'mina']) shot(k, [[grenadeGeo(k)]]);
  const svg = b =>
    'data:image/svg+xml,' +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="#f6edd8">${b}</svg>`);
  for (const k in IC) ICO[k] = svg(IC[k].replaceAll('var(--f,#14171a)', '#14171a'));
  ICO.valvula = svg(
    '<path d="M20 3a13 13 0 1 0 .1 0zM20 7a9 9 0 1 1-.1 0z" fill-rule="evenodd"/><path d="M18.6 6h2.8v20h-2.8zM10 14.6h20v2.8H10zM17 28h6v9h-6z"/>',
  );
  ICO.barril = svg(
    '<path d="M12 6h16v4h2v20h-2v5H12v-5h-2V10h2z"/><path d="M12 15h16M12 25h16" stroke="#14171a" stroke-width="2"/>',
  );
  rt.dispose();
  mt.dispose();
}
function wrench(p) {
  p.cyl(0.013, 0.013, 0.3, 'steel', 0, 0, -0.15, 'z', 10)
    .cyl(0.018, 0.018, 0.12, 'leather', 0, 0, -0.03, 'z', 12)
    .rb(0.026, 0.06, 0.07, 'steel', 0, 0.012, -0.33)
    .rb(0.024, 0.026, 0.06, 'steel', 0, 0.05, -0.39)
    .rb(0.024, 0.024, 0.055, 'brass', 0, -0.018, -0.39)
    .gear(0.02, 10, 0.032, 'brass', 0, 0.0, -0.35, 'x', 0.3);
}
const gGeo = {};
function grenadeGeo(k) {
  if (gGeo[k]) return gGeo[k];
  const p = new Painter();
  if (k === 'frag') {
    p.sph(0.048, 'brass', 0, 0, 0)
      .gear(0.056, 12, 0.016, 'gun', 0, 0, 0, 'y', 0.5)
      .gear(0.056, 12, 0.012, 'copper', 0, 0, 0, 'x', 0.5)
      .cyl(0.014, 0.018, 0.03, 'steel', 0, 0.055, 0)
      .tor(0.014, 0.003, 'steel', 0.02, 0.066, 0, 'z');
  } else if (k === 'vapor') {
    p.cyl(0.03, 0.034, 0.09, 'copper', 0, 0, 0)
      .dome(0.03, 'copper', 0, 0.045, 0, 0.8)
      .cyl(0.01, 0.01, 0.03, 'brass', 0, 0.075, 0)
      .cyl(0.0355, 0.0355, 0.012, 'brass', 0, -0.03, 0)
      .cyl(0.0345, 0.0345, 0.02, 'teal', 0, 0.01, 0)
      .gear(0.018, 8, 0.008, 'brass', 0, 0.092, 0, 'y');
  } else {
    p.cyl(0.13, 0.15, 0.05, 'gun', 0, 0.025, 0, 'y', 20)
      .cyl(0.1, 0.1, 0.03, 'brass', 0, 0.06, 0, 'y', 20)
      .gear(0.09, 14, 0.02, 'copper', 0, 0.08, 0, 'y', 0.3, 5)
      .sph(0.02, 'ember', 0, 0.1, 0);
  }
  return (gGeo[k] = p.build());
}
