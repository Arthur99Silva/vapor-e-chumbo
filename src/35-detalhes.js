/* ═════════ Detalhes do pátio ═════════
   det: miudezas que não projetam sombra e somem de longe. prop: o que tem volume e faz sombra. */
const det = new Painter(),
  ENG = {},
  VALV = [],
  pedacos = [];
const EC = {latao: 0xb28440, aco: 0x7a8286, cobre: 0x7a543f, ferro: 0x43494c};
// Engrenagem em unidade de módulo (raio primitivo = dentes ÷ 2), para trens que encaixam de verdade.
function engGeo(t) {
  const ro = t / 2 + 0.92,
    ri = t / 2 - 1.12,
    st = TAU / t,
    s = new THREE.Shape();
  for (let i = 0; i < t; i++)
    for (const [f, q] of [
      [-0.29, ri],
      [-0.235, t / 2],
      [-0.13, ro],
      [0.13, ro],
      [0.235, t / 2],
      [0.29, ri],
    ]) {
      const a = (i + f) * st,
        x = Math.cos(a) * q,
        y = Math.sin(a) * q;
      i || f > -0.29 ? s.lineTo(x, y) : s.moveTo(x, y);
    }
  s.closePath();
  const n = t > 34 ? 6 : t > 16 ? 5 : t > 13 ? 4 : 0,
    hub = t > 16 ? t * 0.13 : t * 0.2,
    c = new THREE.Path();
  c.absarc(0, 0, hub * 0.42, 0, TAU, true);
  s.holes.push(c);
  for (let i = 0; i < n; i++) {
    const a0 = ((i + 0.13) / n) * TAU,
      a1 = ((i + 0.87) / n) * TAU,
      p = new THREE.Path(),
      R = ri * 0.84,
      r = hub * 1.35,
      k = (0.1 * R) / r;
    p.absarc(0, 0, R, a0, a1, false);
    p.absarc(0, 0, r, a1 - k, a0 + k, true);
    p.closePath();
    s.holes.push(p);
  }
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.5,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.12,
    bevelSegments: 1,
    curveSegments: 10,
  });
  g.translate(0, 0, -0.75);
  const p = new Painter(),
    M = [0xf4f4f4, 1, 0.42],
    E = [0x9a9a9a, 1, 0.5];
  p.add(g, M)
    .cyl(hub, hub, 3, M, 0, 0, 0, 'z', 24)
    .cyl(hub * 0.5, hub * 0.5, 3.7, E, 0, 0, 0, 'z', 14)
    .tor(ri * 0.92, 0.28, E, 0, 0, 0.95, 'z', TAU, 40)
    .tor(hub * 0.8, 0.22, E, 0, 0, 1.55, 'z', TAU, 26);
  for (let i = 0; i < 6; i++)
    p.cyl(
      0.3,
      0.3,
      0.5,
      E,
      Math.cos(i * 1.047 + 0.5) * hub * 0.74,
      Math.sin(i * 1.047 + 0.5) * hub * 0.74,
      1.6,
      'z',
      6,
    );
  if (n)
    for (let i = 0; i < n * 2; i++)
      p.sph(0.26, E, Math.cos((i / n) * PI) * ri * 0.92, Math.sin((i / n) * PI) * ri * 0.92, 1.1, 1, 1, 0.7, 7);
  return p.build();
}
/* Trem de engrenagens numa parede. lista: [dentes, índice da motriz, ângulo até ela, cor]. A fase é calculada para dente cair em vão. */
function trem(x, y, z, face, m, w, lista) {
  const E = [];
  lista.forEach(([t, pai, an, cor], i) => {
    let px = 0,
      py = 0,
      vel = w,
      fase = 0;
    if (i) {
      const A = E[pai],
        a = (an * PI) / 180,
        d = ((A.t + t) * m) / 2;
      px = A.px + Math.cos(a) * d;
      py = A.py + Math.sin(a) * d;
      vel = (-A.vel * A.t) / t;
      fase = a + PI + ((a - A.fase) * A.t - PI) / t;
    }
    const e = {t, px, py, vel, fase, m, face, o: V3(x, y, z), dz: (i % 2) * 0.15 * m, cor: EC[cor]};
    E.push(e);
    (ENG[t] || (ENG[t] = [])).push(e);
  });
  const at = (e, f = 0) =>
      face === 'z'
        ? [x + e.px, y + e.py, z + f]
        : face === '-z'
          ? [x - e.px, y + e.py, z - f]
          : face === 'x'
            ? [x + f, y + e.py, z - e.px]
            : [x - f, y + e.py, z + e.px],
    ax = face.replace('-', ''); // eixos, mancais e placa de fundo
  for (const e of E) {
    const c = at(e, -m * 2.6),
      r = Math.max(0.05, e.t * m * 0.09);
    prop.cyl(r, r, m * 5, 'gun', ...c, ax, 12);
    det.cyl(r * 2.1, r * 2.4, m * 1.4, 'iron', ...at(e, -m * 3.4), ax, 16);
  }
  return E;
}
const _eq = {z: 0, '-z': PI, x: PI / 2, '-x': -PI / 2};
function montaEng() {
  for (const t in ENG) {
    const L = ENG[t],
      g = new THREE.InstancedMesh(engGeo(+t), matProp, L.length);
    g.castShadow = g.receiveShadow = true;
    L.forEach((e, i) => {
      e.q = new THREE.Quaternion().setFromAxisAngle(_up, _eq[e.face]);
      const c = V3(e.px, e.py, e.dz).applyQuaternion(e.q).add(e.o);
      e.p = c;
      g.setColorAt(i, linCol(e.cor));
    });
    g.frustumCulled = false;
    L.mesh = g;
    scene.add(g);
  }
  giraEng(0);
}
const _ez = new THREE.Quaternion(),
  ZE = V3(0, 0, 1);
function giraEng(t) {
  for (const k in ENG) {
    const L = ENG[k];
    L.forEach((e, i) => {
      _ez.setFromAxisAngle(ZE, e.fase + e.vel * t);
      _q.copy(e.q).multiply(_ez);
      _m4.compose(e.p, _q, _v1.set(e.m, e.m, e.m));
      L.mesh.setMatrixAt(i, _m4);
    });
    L.mesh.instanceMatrix.needsUpdate = true;
  }
}

// Volante de registro (roda vermelha com raios), virado para a direção n.
function volante(P, r, x, y, z, nx, nz, s = 'iron') {
  P.push(x, y, z, 0, Math.atan2(nx, nz));
  P.tor(r, r * 0.13, s, 0, 0, 0, 'z', TAU, 22)
    .cyl(r * 0.2, r * 0.24, r * 0.3, 'brass', 0, 0, 0, 'z', 12)
    .cyl(r * 0.07, r * 0.07, r * 0.9, 'steel', 0, 0, -r * 0.4, 'z', 8);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    P.limb([0, 0, 0], [Math.cos(a) * r, Math.sin(a) * r, 0], r * 0.075, r * 0.06, s, 6);
  }
  P.pop();
}
let volM = null;
const JATO = {};
/* Válvula de alívio: um tiro nela solta um jato por 7 s. Queima e cega o time adversário de quem abriu. */
function valvula(x, z, nx, nz, y = 0, baixa = 0) {
  // latão e vermelho de verdade: precisa ser vista de longe
  const i = VALV.length,
    cx = x + nx * 0.24,
    cz = z + nz * 0.24,
    tx = -nz,
    tz = nx;
  prop
    .cyl(0.085, 0.085, 1.5, 'cobre', cx, y + 0.75, cz, 'y', 14)
    .cyl(0.13, 0.13, 0.07, 'brassD', cx, y + 0.1, cz, 'y', 14)
    .cyl(0.13, 0.13, 0.07, 'brassD', cx, y + 1.32, cz, 'y', 14)
    .sph(0.135, 'latao', cx, y + 0.86, cz, 1, 1.05, 1, 16)
    .dome(0.09, 'latao', cx, y + 1.5, cz, 1);
  if (baixa)
    prop
      .tube(
        [
          [cx, y + 1.42, cz],
          [x + nx * 0.02, y + 1.42, z + nz * 0.02],
          [x - nx * 0.2, y + 1.36, z - nz * 0.2],
          [x - nx * 0.24, y + baixa - 0.02, z - nz * 0.24],
        ],
        0.07,
        'cobre',
        14,
        10,
      )
      .cyl(0.13, 0.14, 0.05, 'brassD', x - nx * 0.24, y + baixa + 0.03, z - nz * 0.24, 'y', 14);
  else
    prop
      .limb([cx, y + 1.42, cz], [x - nx * 0.05, y + 1.42, z - nz * 0.05], 0.07, 0.07, 'cobre', 12)
      .cyl(0.12, 0.12, 0.03, 'brassD', x + nx * 0.015, y + 1.42, z + nz * 0.015, nx ? 'x' : 'z', 14);
  prop.limb([cx, y + 0.42, cz], [cx + nx * 0.22, y + 0.42, cz + nz * 0.22], 0.06, 0.1, 'latao', 14);
  for (const k of [-1, 1])
    det
      .sph(0.02, 'steel', cx + tx * 0.1 * k, y + 1.36, cz + tz * 0.1 * k, 1, 1, 1, 6)
      .sph(0.02, 'steel', cx + tx * 0.1 * k, y + 0.14, cz + tz * 0.1 * k, 1, 1, 1, 6);
  for (let k = 0; k < 4; k++)
    det.cyl(0.0885, 0.0885, 0.05, k % 2 ? 'red' : 'enamel', cx, y + 0.5 + k * 0.05, cz, 'y', 14);
  det
    .push(cx + nx * 0.02 + tx * 0.24, y + 1.34, cz + nz * 0.02 + tz * 0.24, 0, Math.atan2(nx, nz))
    .medidor(0.085)
    .pop()
    .limb([cx, y + 1.34, cz], [cx + tx * 0.24, y + 1.34, cz + tz * 0.24], 0.022, 0.022, 'brass', 8);
  const c = addBox(cx - 0.17, y + 0.1, cz - 0.17, cx + 0.17, y + 1.55, cz + 0.17, 'metal');
  c.valv = i;
  VALV.push({
    x: cx + nx * 0.2,
    y: y + 0.86,
    z: cz + nz * 0.2,
    jx: cx + nx * 0.3,
    jy: y + 0.42,
    jz: cz + nz * 0.3,
    nx,
    nz,
    py: y,
    t: 0,
    pr: -99,
    a: 0,
  });
  chapaParede(6, x - tx * 0.58, baixa ? y + 0.5 : y + 1.5, z - tz * 0.58, nx, nz, 0.5, 0.5);
}
function montaVolantes() {
  const p = new Painter();
  volante(p, 0.2, 0, 0, 0, 0, 1, 'red');
  volM = new THREE.InstancedMesh(p.build(), matProp, VALV.length);
  volM.castShadow = true;
  volM.frustumCulled = false;
  scene.add(volM);
  giraVolantes(true);
}
function giraVolantes(f) {
  let m = f;
  for (const v of VALV) if (v.t > 0) m = true;
  if (!m) return;
  VALV.forEach((v, i) => {
    _q.setFromAxisAngle(_up, Math.atan2(v.nx, v.nz)).multiply(_ez.setFromAxisAngle(ZE, v.a));
    _m4.compose(_v1.set(v.x, v.y, v.z), _q, _v2.set(1, 1, 1));
    volM.setMatrixAt(i, _m4);
  });
  volM.instanceMatrix.needsUpdate = true;
}
function abreValvula(i, a) {
  const v = VALV[i];
  if (!v || v.t > 0 || G.t < v.pr || !a || G.estado !== 'jogo') return;
  v.t = 7;
  v.pr = G.t + 20;
  G.nuvem.push({
    p: V3(v.jx + v.nx * 1.7, v.py, v.jz + v.nz * 1.7),
    a,
    r: 2.9,
    t: 7,
    k: 0.25,
    dano: 11,
    wid: 'valvula',
    v,
  });
  snd('valvula', V3(v.x, v.y, v.z), 1.3);
  snd('encaixe', V3(v.x, v.y, v.z), 1);
  spark(v.x, v.y, v.z, 10, 4);
  if (a.isP) hud.nota('Valve open: the jet burns and blinds enemies');
}
function stepValvulas(dt) {
  for (const v of VALV) {
    if (v.t <= 0) continue;
    v.t -= dt;
    v.a += dt * 9 * clamp(v.t - 5, 0, 1);
    if (Math.random() < dt * 70) {
      const s = rnd(4, 8);
      PN.emit(
        v.jx,
        v.jy,
        v.jz,
        v.nx * s + rnd(-0.8, 0.8),
        rnd(-0.1, 1.3),
        v.nz * s + rnd(-0.8, 0.8),
        rnd(0.6, 1.2),
        0.16,
        rnd(1.3, 2.4),
        0xf6f0e4,
        0.62,
        -0.5,
        1.9,
      );
    }
    v.s = (v.s || 0) - dt;
    if (v.s <= 0) {
      v.s = 1.6;
      if (v.t > 1.5) snd('chiado', V3(v.jx, v.jy, v.jz), 1.2);
    }
  }
  giraVolantes(false);
}

// Cartazes e placas: um atlas só, uma malha só.
const cartL = [];
// Placa de metal presa na parede: chapa encostada, moldura e quatro parafusos sextavados.
function chapaParede(k, x, y, z, nx, nz, w, h) {
  noPlano(det, x, y, z, nx, nz, p => {
    p.box(w + 0.05, h + 0.05, 0.05, 'iron', 0, 0, 0)
      .box(w + 0.05, 0.018, 0.012, 'gun', 0, h / 2 + 0.016, 0.029)
      .box(w + 0.05, 0.018, 0.012, 'gun', 0, -h / 2 - 0.016, 0.029)
      .box(0.018, h + 0.05, 0.012, 'gun', w / 2 + 0.016, 0, 0.029)
      .box(0.018, h + 0.05, 0.012, 'gun', -w / 2 - 0.016, 0, 0.029);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        p.cyl(0.021, 0.021, 0.01, 'gun', a * (w / 2 - 0.038), b * (h / 2 - 0.038), 0.031, 'z', 12).cyl(
          0.014,
          0.014,
          0.018,
          'steel',
          a * (w / 2 - 0.038),
          b * (h / 2 - 0.038),
          0.038,
          'z',
          6,
        );
  });
  cartaz(k, x + nx * 0.0265, y, z + nz * 0.0265, nx, nz, w, h);
}
function cartaz(k, x, y, z, nx, nz, w, h, rz = 0) {
  cartL.push([k, x, y, z, nx, nz, w, h, rz]);
}
const CEL = [
  [0, 0, 256, 360],
  [256, 0, 256, 360],
  [512, 0, 256, 360],
  [768, 0, 256, 360],
  [0, 380, 640, 120],
  [0, 510, 640, 120],
  [660, 380, 200, 200],
  [0, 640, 640, 120],
  [0, 770, 640, 120],
  [660, 600, 340, 340],
  [0, 900, 640, 120],
  [0, 1030, 640, 240],
  [660, 950, 340, 100],
  [660, 1060, 340, 100],
  [660, 1170, 160, 100],
  [840, 1170, 160, 100],
  [872, 380, 142, 200],
];
function montaCartazes() {
  const c = cv(1024, 1280),
    T = '"League Gothic","Arial Narrow",Impact,sans-serif',
    Z = '"Libre Franklin","Franklin Gothic Medium",Arial,sans-serif';
  c.fillStyle = '#4a4742';
  c.fillRect(0, 0, 1024, 1280);
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  // cada linha é esticada até a largura da folha, como tipo de madeira apertado na rama
  const lin = (t, x, y, w, h, col, fam = T, p = 400) => {
      c.fillStyle = col;
      c.font = `${p} ${h}px ${fam}`;
      const m = c.measureText(t).width;
      c.save();
      c.translate(x, y);
      c.scale(clamp(w / m, 0.6, 1.9), 1);
      c.fillText(t, 0, 0);
      c.restore();
    },
    fio = (x, y, w, col, e = 3) => {
      c.fillStyle = col;
      c.fillRect(x - w / 2, y, w, e);
    };
  const folha = (i, a) => {
    const [x, y, w, h] = CEL[i];
    c.fillStyle = a;
    c.fillRect(x, y, w, h);
    return x + w / 2;
  };
  const K = '#1d1b19',
    V = '#982a1a';
  let x = folha(0, '#b8ae98');
  lin('Help Wanted', x, 52, 214, 38, K);
  fio(x, 64, 214, K);
  lin('Boilermen', x, 142, 214, 88, V);
  lin('Stokers', x, 222, 214, 88, K);
  fio(x, 238, 214, K, 6);
  lin('half shifts, weekly pay', x, 270, 208, 20, K, Z, 600);
  lin('Ask for the Guild', x, 314, 214, 40, K);
  lin('at Gate 3', x, 344, 150, 24, K);
  x = folha(1, '#a79c86');
  lin('Sunday', x, 86, 214, 78, K);
  fio(x, 98, 214, K, 6);
  lin('Airship', x, 168, 214, 76, K);
  lin('Regatta', x, 248, 214, 90, V);
  fio(x, 262, 214, K);
  lin('noon, above the river', x, 292, 208, 20, K, Z, 600);
  lin('Free entry', x, 336, 214, 40, K);
  x = folha(2, '#8f8a7e');
  lin('Swallow', x, 106, 214, 104, K);
  lin('Oil', x, 204, 200, 104, K);
  fio(x, 220, 214, K, 8);
  lin('for bearings, shafts', x, 256, 208, 22, K, Z, 600);
  lin('and all machinery', x, 282, 208, 22, K, Z, 600);
  lin('Half-gallon tin', x, 332, 214, 38, V);
  x = folha(3, '#b3ab9a');
  lin('Lost', x, 92, 214, 86, K);
  lin('one automaton', x, 148, 214, 50, K);
  fio(x, 162, 214, K);
  lin('answers to', x, 192, 130, 22, K, Z, 600);
  lin('Sprocket', x, 262, 214, 78, V);
  fio(x, 278, 214, K);
  lin('Reward paid in coal', x, 322, 214, 40, K);
  lin('14 Dyke Street', x, 346, 150, 18, K, Z, 500);
  const placa = (i, t, a, b) => {
    const [q, w, l, h] = CEL[i];
    c.fillStyle = a;
    c.fillRect(q, w, l, h);
    c.strokeStyle = b;
    c.lineWidth = 4;
    c.strokeRect(q + 9, w + 9, l - 18, h - 18);
    lin(t, q + l / 2, w + h * 0.77, l - 74, 84, b);
  };
  placa(4, 'Boiler Yard', '#17322d', '#dcae58');
  placa(5, 'North Foundry', '#1b1c1d', '#dcae58');
  placa(7, 'Pump House', '#17322d', '#dcae58');
  placa(8, 'Departures', '#1b1c1d', '#dcae58');
  placa(10, 'Harrow Tunnel', '#17322d', '#dcae58');
  {
    const [q, w, l, h] = CEL[11],
      X = q + l / 2;
    c.fillStyle = '#cfcabb';
    c.fillRect(q, w, l, h);
    c.strokeStyle = V;
    c.lineWidth = 12;
    c.strokeRect(q + 14, w + 14, l - 28, h - 28);
    lin('Line closed', X, w + 138, 540, 128, V);
    lin('Roof fall ahead. Keep out.', X, w + 200, 500, 40, K, Z, 700);
  }
  {
    const [q, w, l, h] = CEL[6];
    c.fillStyle = '#b48f2c';
    c.fillRect(q, w, l, h);
    c.strokeStyle = '#1a1815';
    c.lineWidth = 9;
    c.strokeRect(q + 10, w + 10, l - 20, h - 20);
    c.fillStyle = '#1a1815';
    for (const k of [-1, 0, 1]) {
      c.beginPath();
      c.moveTo(q + 100 + k * 40 - 8, w + 112);
      c.bezierCurveTo(q + 100 + k * 40 - 30, w + 86, q + 100 + k * 40 + 22, w + 70, q + 100 + k * 40 - 2, w + 34);
      c.lineTo(q + 100 + k * 40 + 10, w + 34);
      c.bezierCurveTo(q + 100 + k * 40 + 36, w + 72, q + 100 + k * 40 - 14, w + 88, q + 100 + k * 40 + 6, w + 112);
      c.fill();
    }
    lin('Steam', q + 100, w + 176, 130, 58, '#1a1815');
  }
  {
    const [q, w, l] = CEL[9],
      X = q + l / 2,
      Y = w + l / 2;
    c.fillStyle = '#c9c5b8';
    c.beginPath();
    c.arc(X, Y, l / 2, 0, TAU);
    c.fill();
    c.fillStyle = '#1d1b19';
    for (let i = 0; i < 60; i++) {
      c.save();
      c.translate(X, Y);
      c.rotate((i / 60) * TAU);
      c.fillRect(-2, -156, i % 5 ? 3 : 7, i % 5 ? 10 : 24);
      c.restore();
    }
    c.save();
    c.translate(X, Y);
    c.rotate(-0.95);
    c.fillRect(-6, -92, 12, 104);
    c.rotate(2.2);
    c.fillRect(-4, -136, 8, 150);
    c.restore();
  }
  // placas industriais gastas: pressão, mãos, números e óleo
  {
    const chapa = (i, a, b) => {
      const [q, w, l, h] = CEL[i];
      c.fillStyle = a;
      c.fillRect(q, w, l, h);
      c.strokeStyle = b;
      c.lineWidth = 5;
      c.strokeRect(q + 7, w + 7, l - 14, h - 14);
      c.fillStyle = '#16130f';
      for (const x of [q + 17, q + l - 17])
        for (const y of [w + 17, w + h - 17]) {
          c.beginPath();
          c.arc(x, y, 4.5, 0, TAU);
          c.fill();
        }
      return [q + l / 2, w, l, h];
    };
    let [X, Y, l] = chapa(12, '#7d2a1c', '#d8c9a4');
    lin('High pressure', X, Y + 72, l - 70, 62, '#dccdaa');
    [X, Y, l] = chapa(13, '#b48f2c', '#1a1815');
    lin('Mind your hands', X, Y + 72, l - 70, 60, '#1a1815');
    [X, Y, l] = chapa(14, '#23302e', '#b9a77c');
    lin('No. 7', X, Y + 78, l - 60, 72, '#cdbd94');
    [X, Y, l] = chapa(15, '#23302e', '#b9a77c');
    lin('No. 12', X, Y + 78, l - 50, 72, '#cdbd94');
    [X, Y, l] = chapa(16, '#2b2622', '#a86a34');
    lin('Lamp', X, Y + 84, l - 44, 58, '#c9853f');
    lin('oil', X, Y + 158, l - 60, 72, '#c9853f');
  }
  c.globalAlpha = 1;
  _s = 31;
  blot(c, 1024, 70, ['#14110e', '#4c4134', '#8f887a'], 20, 130, '34');
  escorre(c, 1024, 16, '16,14,12', 0.3);
  grain(c, 22);
  const G0 = cartL.map(([k, x, y, z, nx, nz, w, h, rz]) => {
    const g = k === 9 ? new THREE.CircleGeometry(w / 2, 40) : new THREE.PlaneGeometry(w, h),
      u = g.attributes.uv,
      [a, b, l, t] = CEL[k];
    for (let i = 0; i < u.count; i++) u.setXY(i, (a + u.getX(i) * l) / 1024, 1 - (b + (1 - u.getY(i)) * t) / 1280);
    g.rotateZ(rz);
    g.rotateY(Math.atan2(nx, nz));
    g.translate(x, y, z);
    return g;
  });
  const m = new THREE.Mesh(
    mergeGeometries(G0),
    new THREE.MeshStandardMaterial({
      map: toTex(c.c, true),
      roughness: 0.82,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  m.material.onBeforeCompile = s => ligaLuz(s, 0);
  m.receiveShadow = true;
  scene.add(m);
}

/* ── Peças de arquitetura ── n = (nx, nz) aponta para fora da parede */
const noPlano = (P, x, y, z, nx, nz, f) => {
  P.push(x, y, z, 0, Math.atan2(nx, nz));
  f(P);
  P.pop();
};
let nPorta = 0;
function porta(x, y, z, nx, nz, toldo) {
  noPlano(prop, x, y, z, nx, nz, p => {
    p.box(1.9, 0.16, 0.5, 'stone', 0, 0.06, 0.16)
      .box(0.2, 2.7, 0.22, 'stone', -0.86, 1.35, 0.06)
      .box(0.2, 2.7, 0.22, 'stone', 0.86, 1.35, 0.06)
      .box(2.1, 0.28, 0.28, 'stone', 0, 2.8, 0.08)
      .box(
        1.56,
        2.6,
        0.08,
        [[0x234a42, 0.1, 0.55], [0x6a261c, 0.1, 0.55], [0x2c4a5e, 0.1, 0.55], 'wood'][nPorta++ % 4],
        0,
        1.36,
        0.03,
      );
    if (toldo)
      p.box(2.3, 0.06, 1, 'iron', 0, 2.98, 0.5, 0.16)
        .limb([-1, 2.45, -0.02], [-1, 2.94, 0.8], 0.02, 0.02, 'gun', 6)
        .limb([1, 2.45, -0.02], [1, 2.94, 0.8], 0.02, 0.02, 'gun', 6);
  });
  noPlano(det, x, y, z, nx, nz, p => {
    for (let i = 0; i < 7; i++) p.box(0.03, 2.5, 0.02, 'soot', -0.66 + i * 0.22, 1.36, 0.075);
    for (const k of [0.5, 1.35, 2.2])
      for (const s of [-1, 1])
        p.rb(0.66, 0.09, 0.03, 'gun', s * 0.4, k, 0.09)
          .sph(0.026, 'steel', s * 0.68, k, 0.105)
          .sph(0.026, 'steel', s * 0.4, k, 0.105)
          .sph(0.026, 'steel', s * 0.14, k, 0.105);
    p.tor(0.06, 0.014, 'latao', 0.12, 1.12, 0.12, 'z', TAU, 16).sph(0.03, 'latao', 0.12, 1.2, 0.1);
  });
}
function calha2(x, y0, y1, z, nx, nz) {
  noPlano(det, x, 0, z, nx, nz, p => {
    p.cyl(0.075, 0.075, y1 - y0, 'verdi', 0, (y0 + y1) / 2, 0.11, 'y', 10)
      .lathe(
        [
          [0.08, 0],
          [0.2, 0.22],
          [0.21, 0.34],
          [0.17, 0.34],
        ],
        'verdi',
        0,
        y1 - 0.1,
        0.13,
        'y',
        10,
      )
      .limb([0, y0 + 0.12, 0.11], [0, y0, 0.32], 0.075, 0.08, 'verdi', 10);
    for (let y = y0 + 0.5; y < y1; y += 1.5)
      p.cyl(0.095, 0.095, 0.07, 'brassD', 0, y, 0.11, 'y', 10).box(0.26, 0.06, 0.05, 'gun', 0, y, 0.03);
  });
}
function sacada(x, y, z, nx, nz) {
  noPlano(prop, x, y, z, nx, nz, p => {
    p.box(2.5, 0.14, 0.95, 'stone', 0, 0, 0.47).box(2.6, 0.08, 1, 'brassD', 0, -0.1, 0.47);
    for (const s of [-1, 1]) p.box(0.16, 0.5, 0.55, 'stone', s * 0.95, -0.35, 0.28);
  });
  noPlano(det, x, y, z, nx, nz, p => {
    p.box(2.5, 0.05, 0.05, 'brass', 0, 0.98, 0.9).box(2.5, 0.03, 0.03, 'gun', 0, 0.16, 0.9);
    for (const s of [-1, 1])
      p.box(0.05, 0.05, 0.9, 'brass', s * 1.22, 0.98, 0.45)
        .box(0.03, 0.03, 0.9, 'gun', s * 1.22, 0.16, 0.45)
        .cyl(0.04, 0.04, 1, 'gun', s * 1.22, 0.5, 0.9, 'y', 8)
        .sph(0.065, 'brass', s * 1.22, 1.07, 0.9);
    for (let i = 0; i < 11; i++) p.cyl(0.013, 0.013, 0.82, 'gun', -1.05 + i * 0.21, 0.57, 0.9, 'y', 5);
  });
}
function placaPend(x, y, z, nx, nz, k) {
  noPlano(prop, x, y, z, nx, nz, p => {
    p.limb([0, 0, 0], [0, 0, 1.15], 0.028, 0.028, 'gun', 7)
      .limb([0, -0.5, 0], [0, 0, 0.75], 0.02, 0.02, 'gun', 7)
      .tor(0.12, 0.018, 'gun', 0, -0.13, 0.2, 'x', TAU, 14)
      .rb(0.07, 0.72, 0.8, k ? 'coatB' : 'coatA', 0, -0.52, 0.68, 0, 0, 0, 0.03)
      .rb(0.08, 0.06, 0.84, 'brass', 0, -0.15, 0.68)
      .rb(0.08, 0.06, 0.84, 'brass', 0, -0.89, 0.68);
    if (k) p.gear(0.24, 12, 0.11, 'brass', 0, -0.52, 0.68, 'x', 0.4, 5);
    else
      p.lathe(
        [
          [0.0, -0.2],
          [0.12, -0.18],
          [0.15, -0.05],
          [0.06, 0.08],
          [0.055, 0.2],
          [0.0, 0.2],
        ],
        'brass',
        0,
        -0.52,
        0.68,
        'y',
        14,
      );
  });
}
// Isolador de porcelana num pino de ferro: p é a ponta do cabo, q onde o pino está fincado.
function isola(p, q) {
  const P = V3(...p),
    d = P.clone()
      .sub(V3(...q))
      .normalize(),
    c = k => P.clone().addScaledVector(d, k).toArray();
  det
    .limb(q, c(0.03), 0.016, 0.013, 'gun', 6)
    .limb(c(-0.07), c(-0.035), 0.038, 0.03, 'enamel', 9)
    .limb(c(-0.035), c(0.03), 0.03, 0.022, 'enamel', 9);
}
function fio(a, b, n, q = 1) {
  const P = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    P.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * PI) * q, lerp(a[2], b[2], t)]);
  }
  det.tube(P, 0.014, 'rubber', 22, 4);
  if (n)
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1),
        x = lerp(a[0], b[0], t),
        y = lerp(a[1], b[1], t) - Math.sin(t * PI) * q - 0.16,
        z = lerp(a[2], b[2], t);
      det.cyl(0.035, 0.05, 0.1, 'brass', x, y + 0.1, z, 'y', 8).sph(0.07, 'lamp', x, y, z, 1, 1.15, 1, 9);
      glows.push([x, y, z, 0.85, 0xffa040]);
      luz(x, y, z, 8);
    }
}
// Tubo com flanges, abraçadeiras, registros e manômetros ao longo de uma parede.
function coluna(x, y0, y1, z, nx, nz, r = 0.09, s = 'copper') {
  noPlano(prop, x, 0, z, nx, nz, p => {
    p.cyl(r, r, y1 - y0, s, 0, (y0 + y1) / 2, r + 0.07, 'y', 12);
  });
  noPlano(det, x, 0, z, nx, nz, p => {
    for (let y = y0 + 0.25; y < y1; y += 1.3) {
      p.cyl(r * 1.5, r * 1.5, 0.06, 'brassD', 0, y, r + 0.07, 'y', 12).cyl(
        r * 1.5,
        r * 1.5,
        0.06,
        'brassD',
        0,
        y + 0.075,
        r + 0.07,
        'y',
        12,
      );
      for (const k of [-1, 1]) p.sph(0.017, 'steel', k * r * 1.25, y + 0.115, r + 0.16, 1, 1, 1, 5);
    }
  });
}
function painel(x, y, z, nx, nz, w = 1.7) {
  noPlano(prop, x, y, z, nx, nz, p => {
    p.rb(w, 1.15, 0.14, 'gun', 0, 0, 0.07, 0, 0, 0, 0.04)
      .rb(w + 0.1, 0.09, 0.18, 'brass', 0, 0.58, 0.08)
      .rb(w + 0.1, 0.09, 0.18, 'brass', 0, -0.58, 0.08);
  });
  noPlano(det, x, y, z, nx, nz, p => {
    const n = Math.floor(w / 0.42);
    for (let i = 0; i < n; i++) {
      const X = (i - (n - 1) / 2) * 0.42;
      p.dial(0.15, X, 0.26, 0.17);
      p.push(X, 0.26, 0.2, 0, 0, sr(-2, 2)).box(0.012, 0.1, 0.008, 'red', 0, 0.045, 0.03).pop();
      p.cyl(0.03, 0.035, 0.05, 'soot', X, 0.0, 0.16, 'z', 10);
      const a = sr(-0.6, 0.6);
      p.box(0.05, 0.2, 0.02, 'soot', X, -0.3, 0.15)
        .limb([X, -0.3, 0.15], [X, -0.3 + Math.sin(a) * 0.16, 0.32], 0.012, 0.012, 'steel', 6)
        .sph(0.032, i % 3 ? 'black' : 'red', X, -0.3 + Math.sin(a) * 0.16, 0.33);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) p.sph(0.022, 'steel', a * (w / 2 - 0.06), b * 0.5, 0.145);
  });
}
const grade = (x, z, w, d) => {
  det
    .box(w, 0.03, 0.07, 'gun', x, 0.02, z - d / 2)
    .box(w, 0.03, 0.07, 'gun', x, 0.02, z + d / 2)
    .box(0.07, 0.03, d, 'gun', x - w / 2, 0.02, z)
    .box(0.07, 0.03, d, 'gun', x + w / 2, 0.02, z)
    .box(w, 0.012, d, 'soot', x, 0.006, z);
  for (let i = 1; i < w / 0.13; i++) det.box(0.045, 0.026, d, 'iron', x - w / 2 + i * 0.13, 0.018, z);
};
const bueiro = (x, z) => {
  det
    .cyl(0.52, 0.52, 0.03, 'iron', x, 0.015, z, 'y', 26)
    .tor(0.5, 0.02, 'gun', x, 0.028, z, 'y', TAU, 30)
    .gear(0.34, 14, 0.03, 'gun', x, 0.022, z, 'y', 0.4, 5);
};
const saco = (x, y, z, r = 0, s = 'la') =>
  prop.push(x, y, z, 0, r).rb(0.62, 0.3, 0.4, s, 0, 0.15, 0, 0, 0, 0, 0.13).pop();
const corda = (x, y, z) => {
  for (let i = 0; i < 4; i++) det.tor(0.2 - (i % 2) * 0.02, 0.032, 'linho', x, y + 0.03 + i * 0.055, z, 'y', TAU, 18);
};
const balde = (x, y, z) =>
  det
    .lathe(
      [
        [0.0, 0],
        [0.12, 0],
        [0.16, 0.28],
        [0.17, 0.29],
        [0.15, 0.29],
        [0.115, 0.03],
      ],
      'steel',
      x,
      y,
      z,
      'y',
      14,
    )
    .tor(0.16, 0.008, 'gun', x, y + 0.3, z, 'x', PI, 12);
function bobina(x, y, z, r, w) {
  prop
    .cyl(r, r, 0.07, 'woodL', x, y + r, z - w / 2, 'z', 20)
    .cyl(r, r, 0.07, 'woodL', x, y + r, z + w / 2, 'z', 20)
    .cyl(r * 0.72, r * 0.72, w, 'copper', x, y + r, z, 'z', 18);
  for (let i = 0; i < 6; i++)
    det.tor(r * 0.73, 0.025, 'copper', x, y + r, z - w / 2 + ((i + 0.5) * w) / 6, 'z', TAU, 20);
  det.cyl(r * 0.2, r * 0.2, w + 0.16, 'gun', x, y + r, z, 'z', 12);
  addBox(x - r, y, z - w / 2, x + r, y + r * 1.9, z + w / 2, 'wood');
}

function detalhes() {
  _s = 9091;
  const N = -HZ,
    S = HZ;
  /* Trens de engrenagens */
  mx(s => {
    if (s < 0)
      trem(s * 13.1, 3.45, -11.76, 'z', 0.06, 0.5 * s, [
        [28, 0, 0, 'latao'],
        [12, 0, -20, 'aco'],
        [18, 1, 40, 'cobre'],
        [12, 0, 200, 'ferro'],
      ]);
    if (s > 0)
      trem(s * 19.79, 2.75, -3.75, s > 0 ? '-x' : 'x', 0.052, 0.7, [
        [28, 0, 0, 'cobre'],
        [18, 0, 155, 'latao'],
        [12, 0, 30, 'aco'],
        [12, 1, 215, 'ferro'],
      ]);
    if (s > 0)
      trem(s * 28, 11.6, N + 0.55, 'z', 0.21, 0.16 * s, [
        [40, 0, 0, 'ferro'],
        [18, 0, 25, 'latao'],
        [12, 1, 80, 'cobre'],
        [28, 0, 197, 'cobre'],
        [12, 3, 250, 'aco'],
      ]);
  });
  trem(0, 13.6, -37.02, 'z', 0.24, 0.12, [
    [40, 0, 0, 'latao'],
    [18, 0, 40, 'cobre'],
    [18, 0, 140, 'cobre'],
    [12, 0, 270, 'aco'],
    [12, 1, 100, 'ferro'],
    [12, 2, 80, 'ferro'],
  ]);
  /* Eixo de transmissão que cruza o pátio, da Grande Caldeira às casas das bombas */
  mx(s => {
    const q = new Painter();
    q.cyl(0.075, 0.075, 17.96, 'steel', 0, 0, 0, 'x', 14);
    for (let i = 0; i < 6; i++)
      q.cyl(0.15, 0.15, 0.26, 'latao', -7.2 + i * 2.9, 0, 0, 'x', 16).cyl(
        0.19,
        0.19,
        0.06,
        'brassD',
        -7.2 + i * 2.9,
        0,
        0,
        'x',
        16,
      );
    for (const x of [-4.4, 2.4, 6.2]) {
      q.cyl(0.52, 0.52, 0.07, 'iron', x - 0.14, 0, 0, 'x', 26)
        .cyl(0.52, 0.52, 0.07, 'iron', x + 0.14, 0, 0, 'x', 26)
        .cyl(0.44, 0.44, 0.26, 'copper', x, 0, 0, 'x', 24);
      for (let i = 0; i < 6; i++)
        q.cyl(0.07, 0.07, 0.4, 'steel', x, Math.cos(i * 1.047) * 0.28, Math.sin(i * 1.047) * 0.28, 'x', 8);
    }
    q.cyl(0.24, 0.24, 0.08, 'brass', -8.35, 0, 0, 'x', 20).gear(0.42, 14, 0.2, 'brass', 8.6, 0, 0, 'x', 0.3, 4);
    const m = q.mesh();
    m.position.set(s * 11.1, 5.85, 1.4);
    scene.add(m);
    movers.push(t => {
      m.rotation.x = t * 1.6 * s;
    });
    for (const x of [5.75, 16.6]) {
      const y0 = x < 7 ? 1 : 0;
      prop
        .cyl(0.085, 0.11, 5.6 - y0, 'gun', s * x, y0 + (5.6 - y0) / 2, 1.4, 'y', 12)
        .cyl(0.2, 0.24, 0.16, 'brassD', s * x, y0 + 0.08, 1.4, 'y', 14)
        .rb(0.3, 0.4, 0.34, 'brass', s * x, 5.82, 1.4);
      for (const k of [-0.42, 0.42])
        prop
          .limb([s * x, 4.9, 1.4], [s * (x + k), 5.76, 1.4], 0.035, 0.035, 'gun', 8)
          .cyl(0.13, 0.13, 0.12, 'brassD', s * (x + k), 5.85, 1.4, 'x', 16);
      addCyl(s * x, 1.4, 0.12, y0, 5.6);
    }
    prop
      .rb(0.5, 1.7, 0.5, 'gun', s * 20.2, 5, 1.4)
      .rb(0.6, 0.14, 0.6, 'brass', s * 20.2, 5.9, 1.4)
      .rb(1.5, 0.62, 0.6, 'iron', s * 1.98, 5.85, 1.4, 0, 0, 0, 0.05)
      .rb(0.1, 0.74, 0.72, 'brassD', s * 2.68, 5.85, 1.4, 0, 0, 0, 0.03);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) det.cyl(0.03, 0.03, 0.05, 'steel', s * 2.75, 5.85 + a * 0.29, 1.4 + b * 0.28, 'x', 6);
  });
  /* Válvulas de alívio que funcionam */
  mx(s => {
    valvula(s * 5.2, -12, 0, 1);
    valvula(s * 20, 2.35, -s, 0);
    valvula(s * 28, -2.6, s, 0);
    valvula(s * 17, 22.4, 0, -1, 0, 0.94);
    valvula(s * 15.5, -23, -s, 0);
  });
  valvula(3.3, 5, 0, 1, 0, 1);
  valvula(-3.3, -5, 0, -1, 0, 1);
  /* Fundição por fora: coletor de vapor sobre as portas */
  prop.cyl(0.2, 0.2, 31, 'copper', 0, 4.75, -11.62, 'x', 18);
  for (let x = -15; x <= 15; x += 2.5)
    det
      .cyl(0.29, 0.29, 0.09, 'brassD', x, 4.75, -11.62, 'x', 18)
      .cyl(0.29, 0.29, 0.09, 'brassD', x + 0.11, 4.75, -11.62, 'x', 18);
  for (let x = -15; x < 15; x += 2.5) det.box(0.08, 0.5, 0.4, 'gun', x + 0.8, 4.75, -11.83);
  mx(s => {
    coluna(s * 3.6, 0, 4.7, -12, 0, 1, 0.1);
    volante(det, 0.22, s * 3.6, 1.35, -11.62, 0, 1);
    coluna(s * 15.4, 0, 5.62, -12, 0, 1, 0.07, 'verdi');
    prop.sph(0.2, 'copper', s * 15.5, 4.75, -11.62, 0.55, 1, 1, 16);
  });
  chapaParede(5, 0, 4.14, -12, 0, 1, 3.4, 0.64);
  cartaz(0, 12.4, 1.75, -11.988, 0, 1, 0.78, 1.1, -0.02);
  /* Fundição por dentro */
  painel(0, 1.7, -25.98, 0, 1, 3.3);
  mx(s => {
    prop
      .box(3, 0.1, 0.9, 'wood', s * 5, 0.92, -25.4)
      .box(0.12, 0.9, 0.8, 'gun', s * 3.7, 0.45, -25.4)
      .box(0.12, 0.9, 0.8, 'gun', s * 6.3, 0.45, -25.4)
      .box(2.6, 0.06, 0.7, 'iron', s * 5, 0.3, -25.4);
    addBox(s * 3.5, 0, -25.85, s * 6.5, 0.97, -24.95, 'wood');
    prop.rb(0.24, 0.2, 0.34, 'iron', s * 4.2, 1.07, -25.2).rb(0.3, 0.1, 0.14, 'iron', s * 4.2, 1.2, -25.05);
    det
      .cyl(0.018, 0.018, 0.3, 'steel', s * 4.2, 1.1, -24.95, 'x', 8)
      .cyl(0.026, 0.026, 0.2, 'steel', s * 4.2, 1.1, -25.02, 'z', 10); // bancada com torno
    noPlano(det, s * 5, 1.75, -25.96, 0, 1, p => {
      p.box(2.4, 0.95, 0.04, 'woodL', 0, 0, 0.02);
      for (let i = 0; i < 9; i++) {
        const X = -1.05 + i * 0.26;
        p.sph(0.014, 'steel', X, 0.36, 0.06, 1, 1, 1, 6);
        if (i % 3 === 0)
          p.box(0.035, 0.42, 0.02, 'steel', X, 0.1, 0.06).tor(0.05, 0.016, 'steel', X, -0.14, 0.06, 'z', PI * 1.5, 12);
        else if (i % 3 === 1)
          p.cyl(0.02, 0.02, 0.34, 'wood', X, 0.1, 0.07, 'y', 8).rb(0.17, 0.08, 0.07, 'iron', X, 0.28, 0.07);
        else
          p.cyl(0.018, 0.024, 0.18, 'red', X, 0.22, 0.07, 'y', 8).cyl(
            0.007,
            0.007,
            0.26,
            'steel',
            X,
            0.02,
            0.07,
            'y',
            6,
          );
      }
    });
    prop
      .lathe(
        [
          [0.2, 0],
          [0.16, 0.1],
          [0.13, 0.4],
          [0.2, 0.5],
          [0, 0.5],
        ],
        'iron',
        s * 11,
        0,
        -19.2,
        'y',
        12,
      )
      .rb(0.66, 0.2, 0.26, 'iron', s * 11, 0.6, -19.2)
      .lathe(
        [
          [0, 0],
          [0.12, 0],
          [0.02, 0.34],
          [0, 0.34],
        ],
        'iron',
        s * 11.3,
        0.6,
        -19.2,
        s > 0 ? 'x' : '-x',
        10,
      );
    addBox(s * 10.6, 0, -19.4, s * 11.6, 0.72, -19, 'metal');
    det
      .cyl(0.016, 0.016, 0.42, 'wood', s * 10.95, 0.74, -19.15, 'x', 6)
      .rb(0.08, 0.08, 0.16, 'steel', s * 11.16, 0.75, -19.15);
    for (let y = 0; y < 3; y++)
      for (let i = 0; i < 4 - y; i++)
        prop
          .push(s * (2.9 + (y % 2) * 0.06), 0.09 + y * 0.16, -20.9 - (i + y * 0.5) * 0.32, 0, 0)
          .rb(0.72, 0.15, 0.25, 'latao', 0, 0, 0, 0, 0, 0, 0.03)
          .pop();
    addBox(s * 2.5, 0, -22.1, s * 3.3, 0.5, -20.7, 'metal'); // pilha de lingotes
    for (const z of [-17.2, -20.4]) {
      coluna(s * 15.5, 0, 5.63, z, -s, 0, 0.1, 'copper');
    }
    volante(det, 0.2, s * 15.18, 1.5, -20.4, -s, 0);
    painel(s * 15.48, 1.75, -14.1, -s, 0, 1.3);
    balde(s * 1.7, 0, -14.6);
    balde(s * 2.1, 0, -15);
    corda(s * 14.6, 0, -13);
    saco(s * 14.4, 0, -17.6, 0.3);
    saco(s * 14.5, 0.28, -17.5, 0.5);
    saco(s * 14.3, 0, -18.1, -0.2);
    grade(s * 5.5, -17.4, 1.6, 0.9);
  });
  {
    const q = new Painter();
    q.cyl(0.07, 0.07, 29, 'steel', 0, 0, 0, 'x', 12);
    for (let x = -12; x <= 12; x += 4)
      q.cyl(0.36, 0.36, 0.18, x % 8 ? 'copper' : 'brass', x + 1, 0, 0, 'x', 22)
        .cyl(0.4, 0.4, 0.03, 'gun', x + 0.9, 0, 0, 'x', 22)
        .cyl(0.4, 0.4, 0.03, 'gun', x + 1.1, 0, 0, 'x', 22);
    const Y = 4.72,
      Z = -21.85,
      m = q.mesh();
    m.position.set(0, Y, Z);
    scene.add(m);
    movers.push(t => {
      m.rotation.x = t * 2.2;
    });
    for (let x = -13; x <= 13; x += 6.5)
      prop
        .rb(0.2, 0.26, 0.26, 'brass', x, Y, Z)
        .limb([x, 5.02, -22.56], [x, Y + 0.04, Z - 0.08], 0.05, 0.05, 'gun', 8)
        .limb([x, 5.24, -22.56], [x, Y + 0.12, Z], 0.035, 0.035, 'gun', 8)
        .box(0.22, 0.36, 0.05, 'gun', x, 5.14, -22.53); // mãos-francesas
    mx(s => {
      const y = 1.5,
        z = -20.25,
        r0 = 0.37,
        r1 = 0.24,
        a = Math.atan2(z - Z, Y - y),
        l = Math.hypot(z - Z, Y - y);
      for (const k of [-1, 1]) {
        const u = Math.atan2(r0 - r1, l) * k;
        det
          .push(
            s * 9.47,
            (Y + y) / 2 + (Math.sin(a) * k * (r0 + r1)) / 2,
            (Z + z) / 2 + (Math.cos(a) * k * (r0 + r1)) / 2,
            -a + u,
          )
          .box(0.13, l, 0.012, 'leatherD', 0, 0, 0)
          .pop();
      }
      prop.cyl(r1, r1, 0.15, 'gun', s * 9.47, y, z, 'x', 20).cyl(0.04, 0.04, 0.34, 'steel', s * 9.47, y, z, 'x', 10);
      for (const e of [-0.11, 0.11]) prop.rb(0.05, 0.42, 0.18, 'iron', s * 9.47 + e, 1.34, z, 0, 0, 0, 0.015);
      prop.rb(0.36, 0.05, 0.34, 'iron', s * 9.44, 1.17, z, 0, 0, 0, 0.01);
    });
  }
  /* Grande Caldeira: passarela técnica, escada, rebites, placa e piso com engrenagem embutida */
  {
    const Y = 6.56,
      A = -0.38,
      ab = 0.1,
      R = 2.68,
      pos = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r],
      n = 26;
    prop.cyl(2.805, 2.805, 0.07, 'iron', 0, Y, 0, 'y', 44).lathe(
      [
        [2.81, -0.065],
        [2.81, 0.065],
        [2.76, 0.065],
        [2.76, -0.065],
        [2.81, -0.065],
      ],
      'gun',
      0,
      Y - 0.05,
      0,
      'y',
      44,
    );
    for (let i = 0; i <= n; i++) {
      const a = A + ab + (i / n) * (TAU - ab * 2);
      det.cyl(0.02, 0.02, 0.9, 'gun', ...pos(a, R, Y + 0.48), 'y', 6);
      if (i % 2 === 0) prop.limb(pos(a, 1.98, Y - 0.5), pos(a, 2.66, Y - 0.06), 0.03, 0.03, 'brassD', 6);
    }
    for (const [y, r, s] of [
      [0.93, 0.035, 'latao'],
      [0.48, 0.018, 'gun'],
      [0.1, 0.03, 'gun'],
    ]) {
      const P = [];
      for (let i = 0; i <= 60; i++) P.push(pos(A + ab + (i / 60) * (TAU - ab * 2), R, Y + y));
      det.tube(P, r, s, 90, 7);
    }
    // escada de marinheiro: sai da plataforma, passa pela borda da passarela e entra no vão do corrimão
    const c = Math.cos(A),
      e = Math.sin(A),
      L = 2.93,
      q = 0.2,
      lado = (k, r, y) => [c * r - e * k * q, y, e * r + c * k * q];
    for (const k of [-1, 1]) {
      prop
        .limb(lado(k, L, 1), lado(k, L, Y + 1.0), 0.028, 0.028, 'gun', 8)
        .tube(
          [
            lado(k, L, Y + 0.98),
            lado(k, L - 0.03, Y + 1.1),
            lado(k, L - 0.16, Y + 1.1),
            pos(A + k * (ab + 0.005), R, Y + 0.93),
          ],
          0.026,
          'gun',
          10,
          7,
        )
        .cyl(0.06, 0.07, 0.05, 'iron', ...lado(k, L, 1.02), 'y', 10);
      for (const y of [2.2, 3.9, 5.6]) prop.limb(lado(k, 1.98, y), lado(k, L, y), 0.022, 0.022, 'gun', 6);
    }
    for (let y = 1.3; y < Y + 0.1; y += 0.3) det.limb(lado(-1, L, y), lado(1, L, y), 0.017, 0.017, 'steel', 6);
  }
  /* Trens de engrenagem da caldeira, na frente e atrás: todo o conjunto trabalha abaixo da passarela, com eixo e mancal presos no costado. */
  for (const s of [-1, 1]) {
    const X0 = 0.63,
      Y0 = 3.6,
      E = trem(s * X0, Y0, s * 2.44, s > 0 ? 'z' : '-z', 0.13, 0.5 * s, [
        [22, 0, 0, 'latao'],
        [12, 0, 150, 'aco'],
      ]);
    for (const g of E) {
      const x = s * X0 + s * g.px,
        y = Y0 + g.py,
        zb = Math.sqrt(Math.max(0.2, 4 - x * x));
      prop
        .cyl(0.3, 0.36, 0.16, 'iron', x, y, s * 2.14, 'z', 18)
        .cyl(0.2, 0.2, 2.2 - zb + 0.1, 'iron', x, y, (s * (2.2 + zb - 0.1)) / 2, 'z', 14);
      if (Math.abs(x) > 1)
        prop
          .limb([s * -1.0, y - 0.55, s * 1.7], [x, y - 0.12, s * 2.1], 0.07, 0.07, 'iron', 8)
          .limb([s * -1.0, y + 0.45, s * 1.7], [x, y + 0.1, s * 2.1], 0.05, 0.05, 'iron', 8);
      for (let i = 0; i < 6; i++)
        det.cyl(
          0.025,
          0.025,
          0.04,
          'steel',
          x + Math.cos(i * 1.047) * 0.26,
          y + Math.sin(i * 1.047) * 0.26,
          s * 2.23,
          'z',
          6,
        );
    }
  }
  mx(s => {
    prop.cyl(0.24, 0.24, 0.16, 'brassD', s * 3.3, 3.5, 0, 'y', 16); // canos de vapor
    for (const q of [-1, 1]) {
      prop
        .tube(
          [
            [s * 1.38, 5.14, q * 1.38],
            [s * 1.95, 5.33, q * 1.95],
            [s * 2.62, 5.2, q * 2.6],
            [s * 2.74, 4.6, q * 2.72],
            [s * 2.7, 2.5, q * 2.7],
          ],
          0.1,
          'copper',
          26,
          9,
        )
        .cyl(0.15, 0.15, 0.08, 'brassD', s * 2.71, 3.5, q * 2.71, 'y', 14);
      prop
        .push(s * 1.44, 5.165, q * 1.44, 0, Math.atan2(s, q))
        .cyl(0.17, 0.17, 0.07, 'brassD', 0, 0, 0, 'z', 14)
        .pop();
    }
  });
  for (const s of [-1, 1]) {
    for (let x = -5.6; x <= 5.7; x += 0.7)
      det.sph(0.035, 'steel', x, 0.9, s * 5.02, 1, 1, 0.6, 6).sph(0.035, 'steel', x, 0.12, s * 5.02, 1, 1, 0.6, 6);
    for (let z = -4.6; z <= 4.7; z += 0.7) det.sph(0.035, 'steel', s * 6.02, 0.9, z, 0.6, 1, 1, 6);
    prop.box(12.1, 0.08, 0.14, 'brass', 0, 0.98, s * 5).box(0.14, 0.08, 10.1, 'brass', s * 6, 0.98, 0);
  }
  /* Casas das bombas */
  mx(s => {
    chapaParede(7, s * 20, 3.42, 0, -s, 0, 2.3, 0.44);
    coluna(s * 19.98, 0, 4, 5.4, -s, 0, 0.09);
    coluna(s * 28, 0, 4, -5.4, s, 0, 0.1);
    volante(det, 0.2, s * 19.6, 1.3, 5.4, -s, 0);
    painel(s * 27.55, 1.75, -3.4, -s, 0, 1.7);
    for (const q of [-1, 1]) {
      prop.cyl(0.13, 0.13, 7.6, 'copper', s * 24, 3.35, q * 5.35, 'x', 14);
      for (let x = 20.8; x < 28; x += 1.4) det.cyl(0.19, 0.19, 0.07, 'brassD', s * x, 3.35, q * 5.35, 'x', 14);
    }
    prop.cyl(0.18, 0.18, 0.06, 'brassD', s * 24, 1, 0.91, 'z', 16).tube(
      [
        [s * 24, 1, 0.7],
        [s * 24, 0.97, 1.02],
        [s * 24, 0.5, 1.5],
        [s * 23.9, 0.2, 2.7],
        [s * 23.9, 0.16, 5.6],
      ],
      0.12,
      'copper',
      24,
      9,
    );
    det
      .limb([s * 24.6, 1.22, 0.74], [s * 24.6, 1.5, 0.88], 0.026, 0.026, 'latao', 8)
      .push(s * 24.6, 1.5, 0.95)
      .medidor(0.16)
      .pop();
    volante(det, 0.26, s * 23.4, 1.6, 1, 0, 1);
    prop
      .cyl(0.05, 0.07, 0.42, 'iron', s * 23.4, 1.42, 0.78, 'y', 10)
      .cyl(0.075, 0.075, 0.12, 'brassD', s * 23.4, 1.6, 0.8, 'z', 12);
    balde(s * 21.2, 0, -5);
    corda(s * 27, 0, 5.2);
    saco(s * 21.3, 0, 4.9, 0.4); // telhado
    for (const [x, z] of [
      [21.6, 3.8],
      [22, -3],
      [25.6, 3],
    ]) {
      for (let i = 0; i < 4; i++) {
        const c = Math.cos((i * PI) / 2 + 0.6),
          e = Math.sin((i * PI) / 2 + 0.6);
        prop.limb(
          [s * x + c * 0.225, 4.7, z + e * 0.225],
          [s * x + c * 0.34, 4.86, z + e * 0.34],
          0.018,
          0.018,
          'gun',
          6,
        );
      }
      prop.cyl(0.22, 0.26, 0.6, 'verdi', s * x, 4.5, z, 'y', 14).casca(
        [
          [0.4, 0],
          [0.3, 0.16],
          [0.06, 0.3],
          [0, 0.31],
        ],
        0.014,
        'verdi',
        s * x,
        4.8,
        z,
        14,
      );
    }
    prop.rb(1.7, 0.7, 1.1, 'iron', s * 24.2, 4.6, 0).rb(1.8, 0.1, 1.2, 'brass', s * 24.2, 4.95, 0);
    det.box(8.4, 0.16, 0.1, 'brassD', s * 24, 4.22, 6.32).box(8.4, 0.16, 0.1, 'brassD', s * 24, 4.22, -6.32);
  });
  /* Fachadas: portas, sacadas, calhas, placas, cartazes */
  mx(s => {
    let k = 0;
    for (const x of [20, 36]) porta(s * x, 0, N, 0, 1, k++ % 2 ? 'coatB' : 'coatA');
    if (s > 0) sacada(26, 4.5, N, 0, 1);
    for (const x of [16.6, 32]) calha2(s * x, 0, 7.8, N, 0, 1);
    for (const [x, c] of s > 0 ? [[24.2, 1]] : [[28, 3]])
      cartaz(c, s * x, 1.85, N + 0.012, 0, 1, 0.8, 1.12, sr(-0.05, 0.05));
    for (const x of [28, 36]) porta(s * x, 0, S, 0, -1, k++ % 2 ? 'coatA' : 'coatB');
    porta(s * 12, 0.94, S - 0.3, 0, -1);
    if (s < 0) sacada(s * 34, 4.5, S, 0, -1);
    for (const x of [24, 32]) calha2(s * x, 0, 7.8, S, 0, -1);
    if (s < 0) placaPend(s * 30.9, 4, S, 0, -1, 0);
    for (const [x, c] of s > 0 ? [[31.2, 2]] : []) cartaz(c, s * x, 1.85, S - 0.012, 0, -1, 0.8, 1.12, sr(-0.05, 0.05));
    for (const z of [-12, 12]) porta(s * HX, 0, z, -s, 0, z > 0 ? 'coatA' : 'coatB');
    sacada(s * HX, 4.5, s > 0 ? -2 : -18, -s, 0);
    for (const z of [-16, 14.9]) calha2(s * HX, 0, 7.8, z, -s, 0);
    if (s > 0) placaPend(s * HX, 4.1, -15, -s, 0, 1);
    for (const [z, c] of s > 0
      ? [[4, 1]]
      : [
          [-8.7, 0],
          [22.9, 3],
        ])
      cartaz(c, s * (HX - 0.012), 1.85, z, -s, 0, 0.8, 1.12, sr(-0.05, 0.05));
  });
  // canos corridos no rodapé das fachadas
  mx(s => {
    for (const [z, n] of [
      [N, 1],
      [S, -1],
    ]) {
      const T = n > 0 ? [[21.35, 34.65]] : [[29.35, 34.65]];
      for (const [a, b] of T)
        for (const [y, r, q] of [
          [0.42, 0.1, 'copper'],
          [0.74, 0.07, 'verdi'],
        ]) {
          prop.cyl(r, r, b - a, q, (s * (a + b)) / 2, y, z + n * 0.22, 'x', 12);
          for (const x of [a, b])
            prop
              .sph(r * 1.02, q, s * x, y, z + n * 0.22, 1, 1, 1, 10)
              .limb([s * x, y, z + n * 0.22], [s * x, y, z - n * 0.05], r, r, q, 12)
              .cyl(r * 1.6, r * 1.6, 0.04, 'brassD', s * x, y, z + n * 0.02, 'z', 12);
          for (let x = a + 1.1; x < b - 0.4; x += 2.1)
            det
              .cyl(r * 1.45, r * 1.45, 0.08, 'brassD', s * x, y, z + n * 0.22, 'x', 12)
              .box(0.07, 0.16, 0.2, 'gun', s * (x + 0.6), y, z + n * 0.1);
        }
    }
  });
  /* Ferrovia */
  mx(s => {
    for (const [x] of [[21], [27]])
      for (const z of [17.2, 19.8])
        det.rb(0.7, 0.16, 0.08, 'gun', s * x, 0.82, z).rb(0.4, 0.1, 0.09, 'steel', s * x, 0.7, z);
    for (const x of [20, 28])
      for (const z of [17.9, 19.1])
        prop
          .cyl(0.06, 0.06, 0.3, 'gun', s * (x + (x < 24 ? -0.15 : 0.15)), 0.82, z, 'x', 10)
          .cyl(0.17, 0.17, 0.05, 'iron', s * (x + (x < 24 ? -0.32 : 0.32)), 0.82, z, 'x', 16);
    for (let x = 20.6; x < 28; x += 1.2)
      det.box(0.09, 0.22, 0.06, 'gun', s * x, 0.9, 17.07).box(0.09, 0.22, 0.06, 'gun', s * x, 0.9, 19.93);
    volante(prop, 0.26, s * 28.05, 1.75, 18.5, s, 0, 'iron');
    prop.cyl(0.03, 0.03, 0.96, 'gun', s * 27.93, 1.38, 18.5, 'y', 7);
    // sinal ferroviário e coluna d'água
    prop
      .cyl(0.08, 0.12, 5.4, 'gun', s * 31.4, 2.7, 21.3, 'y', 12)
      .cyl(0.24, 0.28, 0.2, 'brassD', s * 31.4, 0.1, 21.3)
      .sph(0.13, 'brass', s * 31.4, 5.45, 21.3);
    addCyl(s * 31.4, 21.3, 0.13, 0, 5.4);
    for (let y = 0.6; y < 4.8; y += 0.4) det.box(0.34, 0.03, 0.03, 'steel', s * 31.4, y, 21.42);
    for (const k of [-0.165, 0.165]) {
      det.cyl(0.016, 0.016, 4.84, 'steel', s * 31.4 + k, 2.42, 21.42, 'y', 6);
      for (const y of [0.8, 2.6, 4.4])
        det.limb([s * 31.4 + k * 0.3, y, 21.34], [s * 31.4 + k, y, 21.42], 0.014, 0.014, 'gun', 5);
    }
    const q = new Painter();
    q.rb(0.34, 0.56, 0.03, 'gun', -0.19, -0.11, -0.012, 0, 0, 0, 0.012)
      .rb(1.3, 0.24, 0.05, 'red', 0.62, 0, 0)
      .rb(0.16, 0.245, 0.055, 'enamel', 1.02, 0, 0)
      .cyl(0.09, 0.09, 0.1, 'brass', 0, 0, 0, 'z', 14)
      .cyl(0.1, 0.1, 0.05, 'ember', -0.2, 0.02, 0, 'z', 14)
      .cyl(0.1, 0.1, 0.05, 'teal', -0.2, -0.24, 0, 'z', 14);
    const m = q.mesh();
    m.position.set(s * 31.4, 4.9, 21.2);
    scene.add(m);
    movers.push(t => {
      const u = (t * 0.08 + (s > 0 ? 0.5 : 0)) % 1;
      m.rotation.z = -0.75 * suave(clamp(Math.sin(u * TAU) * 3 + 0.5, 0, 1));
    });
  });
  prop
    .cyl(0.17, 0.24, 3.6, 'verdi', -17.6, 1.8, 16.2, 'y', 16)
    .tube(
      [
        [-17.6, 3.5, 16.2],
        [-17.6, 3.95, 16.4],
        [-17.6, 3.9, 17.4],
        [-17.6, 3.75, 18.1],
        [-17.6, 3.1, 18.2],
      ],
      0.14,
      'verdi',
      16,
      10,
    )
    .lathe(
      [
        [0.13, 0.03],
        [0.13, 0],
        [0.18, 0],
        [0.18, 0.09],
        [0.13, 0.11],
      ],
      'brassD',
      -17.6,
      3.07,
      18.2,
      'y',
      16,
    )
    .cyl(0.14, 0.14, 0.02, 'black', -17.6, 3.1, 18.2, 'y', 14)
    .cyl(0.3, 0.34, 0.22, 'brassD', -17.6, 0.11, 16.2)
    .sph(0.24, 'brass', -17.6, 3.75, 16.2);
  volante(prop, 0.3, -17.28, 1.5, 16.2, 1, 0);
  addCyl(-17.6, 16.2, 0.24, 0, 3.6);
  // locomotiva: bielas, corrimãos, rebites, apito, para-choques e placa
  for (const z of [17.12, 19.88]) {
    const n = z < 18 ? -1 : 1;
    prop
      .box(3.6, 0.13, 0.06, 'steel', 3.7, 0.55, z + n * 0.02)
      .box(2.2, 0.1, 0.06, 'steel', 1.6, 0.78, z + n * 0.06, 0, 0, 0.06);
    for (const x of [2.1, 3.7, 5.3]) det.cyl(0.1, 0.1, 0.12, 'brass', x, 0.55, z + n * 0.04, 'z', 14);
    det
      .cyl(0.16, 0.16, 0.1, 'brass', 0.6, 0.95, z + n * 0.16, 'z', 18)
      .cyl(0.07, 0.07, 1.06, 'steel', 1.12, 0.95, z + n * 0.02, 'x', 10)
      .rb(0.18, 0.3, 0.13, 'gun', 1.64, 0.86, z + n * 0.03, 0, 0, 0, 0.02);
    for (let i = 0; i < 26; i++) det.sph(0.026, 'steel', -0.4 + i * 0.4, 1.3, z - n * 0.13, 1, 1, 0.6, 5);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    det.sph(0.035, 'steel', -0.47, 2.35 + Math.cos(a) * 0.84, 18.5 + Math.sin(a) * 0.84, 1, 1, 1, 6);
  }
  det.box(0.05, 0.1, 1.5, 'steel', -0.5, 2.35, 18.5).tor(0.2, 0.025, 'brass', -0.56, 2.35, 18.5, 'x', TAU, 18);
  prop
    .cyl(0.05, 0.05, 0.4, 'brass', 6.2, 3.5, 18.3, 'y', 10)
    .dome(0.08, 'brass', 6.2, 3.645, 18.3, 1)
    .cyl(0.05, 0.05, 0.3, 'brass', 6.2, 3.45, 18.7, 'y', 10)
    .dome(0.08, 'brass', 6.2, 3.545, 18.7, 1);
  for (const z of [17.8, 19.2])
    prop.cyl(0.09, 0.09, 0.36, 'gun', -1.05, 0.95, z, 'x', 12).cyl(0.24, 0.24, 0.06, 'iron', -1.26, 0.95, z, 'x', 20);
  for (const z of [17.222, 19.778])
    det
      .push(8.3, 2.05, z, 0, z < 18 ? PI : 0)
      .rb(0.62, 0.24, 0.04, 'latao', 0, 0, 0.04)
      .rb(0.56, 0.18, 0.02, 'black', 0, 0, 0.062)
      .box(0.34, 0.08, 0.012, 'latao', 0, 0, 0.074)
      .pop();
  engates();
  for (let x = -14; x < -5; x += 1.1)
    for (const z of [17.07, 19.93])
      if (x < -11.1 || x > -8.3) {
        det.box(0.08, 2.6, 0.05, 'gun', x, 2.3, z);
        for (const y of [1.2, 2.3, 3.4]) det.sph(0.026, 'steel', x, y, z + (z < 18 ? -0.03 : 0.03), 1, 1, 1, 5);
      }
  /* Estação */
  cartaz(4, 0, 4.02, 21.95, 0, -1, 4.6, 0.86);
  prop.box(4.8, 1, 0.105, 'woodD', 0, 4.02, 22.0075);
  mx(s => {
    prop
      .box(2.14, 3.01, 0.34, 'stone', s * 12, 2.445, S - 0.15)
      .box(2, 0.46, 0.05, 'woodD', s * 12, 3.78, S - 0.471)
      .box(1.7, 0.1, 0.46, 'iron', s * 12, 3.99, S - 0.22);
    cartaz(8, s * 12, 3.78, S - 0.5, 0, -1, 1.9, 0.36);
    prop
      .cyl(0.05, 0.05, 0.5, 'gun', s * 9, 4.2, 23.6, 'y', 8)
      .cyl(0.42, 0.42, 0.22, 'latao', s * 9, 3.6, 23.6, 'x', 28)
      .tor(0.42, 0.04, 'ouro', s * 9 + 0.11, 3.6, 23.6, 'x', TAU, 30)
      .tor(0.42, 0.04, 'ouro', s * 9 - 0.11, 3.6, 23.6, 'x', TAU, 30);
    for (const k of [-1, 1]) cartaz(9, s * 9 + k * 0.125, 3.6, 23.6, k, 0, 0.76, 0.76);
    for (const [x, c, y] of s > 0
      ? [
          [8, 2, 2.72],
          [16, 0, 2.35],
        ]
      : [[4, 1, 2.66]])
      cartaz(c, s * x, y, S - 0.012, 0, -1, 0.78, 1.1, sr(-0.03, 0.03));
    // carrinho com malas
    prop.box(1.6, 0.08, 0.8, 'woodL', s * 14.6, 1.34, 24.9);
    for (const x of [-0.55, 0.55]) {
      const X = s * 14.6 + x;
      prop.cyl(0.02, 0.02, 0.94, 'gun', X, 1.14, 24.9, 'z', 8);
      for (const z of [-0.42, 0.42]) {
        prop
          .tor(0.165, 0.032, 'black', X, 1.14, 24.9 + z, 'z', TAU, 18)
          .cyl(0.045, 0.045, 0.09, 'brassD', X, 1.14, 24.9 + z, 'z', 12)
          .box(0.05, 0.2, 0.05, 'gun', X, 1.23, 24.9 + z * 0.82);
        for (let i = 0; i < 3; i++) prop.box(0.3, 0.022, 0.02, 'gun', X, 1.14, 24.9 + z, 0, 0, (i * PI) / 3);
      }
    }
    prop
      .rb(0.7, 0.34, 0.5, 'leather', s * 14.4, 1.56, 24.9)
      .rb(0.52, 0.28, 0.42, 'coatB', s * 14.95, 1.53, 24.95)
      .rb(0.6, 0.26, 0.42, 'leatherD', s * 14.45, 1.87, 24.88)
      .rb(0.02, 0.8, 0.02, 'gun', s * 13.85, 1.7, 24.9, 0, 0, s * 0.3);
    for (const x of [-0.18, 0.18]) det.rb(0.04, 0.36, 0.52, 'brassD', s * 14.4 + x, 1.56, 24.9);
    addBox(s * 13.8, 0.94, 24.45, s * 15.4, 2, 25.35, 'wood');
  });
  prop.box(43.8, 0.02, 0.13, 'cal', 0, 0.945, 22.56);
  for (let x = -21.5; x < 22; x += 0.9) if (Math.abs(x - 16.42) > 0.3) det.box(0.03, 0.5, 0.04, 'gun', x, 0.5, 22.38);
  /* Cabos de força; só dois levam lâmpadas */
  fio([19.8, 4.4, 5.8], [2.25, 7.49, 1.46], 8, 1.5);
  fio([-19.8, 4.4, -5.8], [-2.25, 7.49, -1.46], 0, 1.3);
  fio([-28.2, 4.3, 5.8], [-39.7, 6.8, 3], 0, 1.1);
  fio([-20, 4.4, 6.2], [-12, 4.7, 21.9], 7, 1.1);
  fio([-19.9, 4.5, 6.3], [-12.3, 4.8, 21.9], 0, 1.35);
  for (const [x, y, z] of [
    [19.8, 4.4, 5.8],
    [-19.8, 4.4, -5.8],
    [-28.2, 4.3, 5.8],
    [-20, 4.4, 6.2],
    [-19.9, 4.5, 6.3],
  ])
    isola([x, y, z], [x - Math.sign(x) * (Math.abs(x) > 28 ? 0.06 : -0.06), 4.2, z]);
  isola([-39.7, 6.8, 3], [-40.02, 6.74, 3]);
  isola([-12, 4.7, 21.9], [-12, 4.56, 22.05]);
  isola([-12.3, 4.8, 21.9], [-12.3, 4.56, 22.05]);
  /* Pátio: grades, bueiros, bobinas, sacos, tubos empilhados, fardos */
  mx(s => {
    bueiro(s * 9.6, 3.4);
    bueiro(s * 17.6, -2.6);
    bueiro(s * 30, 2);
    bueiro(s * 24, 14.4);
    grade(s * 10.6, -6.4, 1.5, 1.1);
    grade(s * 20, 14.6, 1.5, 1.1);
    grade(s * 7.8, -10.6, 2.6, 1);
    grade(s * 17, 6.2, 1.4, 0.8);
    bobina(s * 29.7, 0, 9.8, 0.62, 0.8);
    bobina(s * 34.6, 0, -15.2, 0.7, 0.9);
    for (const [y, L] of [
      [0, 4],
      [1, 3],
      [2, 2],
    ])
      for (let i = 0; i < L; i++)
        prop
          .cyl(0.17, 0.17, 3.4, y % 2 ? 'copper' : 'verdi', s * 38, 0.18 + y * 0.3, -21 + (i - L / 2) * 0.36, 'x', 14)
          .cyl(0.2, 0.2, 0.06, 'brassD', s * 36.35, 0.18 + y * 0.3, -21 + (i - L / 2) * 0.36, 'x', 14);
    addBox(s * 36.3, 0, -21.95, s * 39.7, 0.95, -20.4, 'metal');
    for (const [x, y, z, r] of [
      [32.6, 0, 5.2, 0],
      [32.6, 0, 4.7, 0.15],
      [32.65, 0.27, 4.95, 0.05],
      [32.55, 0, -5.1, 0.1],
      [32.6, 0, -4.6, -0.1],
      [32.6, 0.27, -4.85, 0],
      [30.2, 0, -12.6, 1.4],
      [30.25, 0.27, -12.7, 1.5],
      [19, 0, 9.4, 0.3],
      [18.9, 0, -11, 0.8],
    ])
      saco(s * x, y, z, r, z > 0 ? 'la' : 'linho');
    addBox(s * 32.2, 0, 4.4, s * 33, 0.5, 5.5, 'wood');
    addBox(s * 32.2, 0, -5.4, s * 33, 0.5, -4.3, 'wood');
    corda(s * 30.4, 0, 7.4);
    corda(s * 9.2, 0.0, 8.9);
    balde(s * 18.4, 0, 12.8);
    balde(s * 30.3, 0, -8);
    for (const [z0, z1] of [
      [-15, -7],
      [7, 14.6],
    ]) {
      for (let z = z0 + 1; z < z1; z += 2.3)
        prop.box(0.9, 0.24, 0.3, 'stone', s * 31.3, 0.12, z).box(0.78, 2.9, 0.22, 'stone', s * 31.3, 1.45, z);
      if (s > 0 && z0 < 0) cartaz(3, s * 30.988, 1.9, (z0 + z1) / 2 - 0.1, -s, 0, 0.8, 1.12, 0.04);
      coluna(s * 31.62, 0.2, 3, z0 + 1.7, s, 0, 0.07, 'verdi');
    }
    // detalhes dos tanques, da barricada de tubo e da carruagem
    det
      .push(s * 34.75, 2.4, -21.7, 0, s > 0 ? -0.8 : 0.8)
      .medidor(0.2)
      .pop();
    volante(det, 0.24, s * 21, 0.62, -10.75, 0, 1);
    for (let i = 0; i < 12; i++)
      for (const x of [21.2, 23.6, 26])
        det.sph(
          0.035,
          'steel',
          s * (x + 0.1),
          0.62 + Math.cos(i * 0.5236) * 0.67,
          -11.4 + Math.sin(i * 0.5236) * 0.67,
          1,
          1,
          1,
          5,
        );
    det
      .limb([s * 24.3, 1.1, -11.1], [s * 24.3, 1.35, -10.98], 0.024, 0.024, 'latao', 8)
      .cyl(0.05, 0.05, 0.04, 'brassD', s * 24.3, 1.15, -11.07, 'y', 8)
      .push(s * 24.3, 1.36, -10.95, -0.3)
      .medidor(0.13)
      .pop();
  });
  /* Caixotes: cantoneiras com parafusos e etiqueta */
  for (const c of COL)
    if (c.mat === 'wood' && c.y1 - c.y0 > 0.75 && Math.abs(c.x1 - c.x0 - (c.z1 - c.z0)) < 0.01 && c.x1 - c.x0 < 1.5) {
      const w = c.x1 - c.x0,
        x = (c.x0 + c.x1) / 2,
        y = (c.y0 + c.y1) / 2,
        z = (c.z0 + c.z1) / 2;
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          for (const n of [-1, 1])
            det.sph(0.022, 'steel', x + a * w * 0.5, y + b * w * 0.42, z + n * (w / 2 + 0.05), 1, 1, 0.7, 5);
      for (const n of [-1, 1])
        det
          .box(w * 0.9, 0.05, 0.05, 'iron', x, y, z + n * (w / 2 + 0.012), 0, 0, PI / 4)
          .rb(w * 0.34, w * 0.2, 0.012, 'linho', x + w * 0.16, y + w * 0.24, z + n * (w / 2 + 0.012));
    }
  miudezas();
}
/* ── Miudezas ── Enfeites leves que contam história. Nenhum tem colisão: nada aqui chama addBox, addCyl, tb ou luz(), então rotas, coberturas e a luz calculada não mudam. */
const naParede = (x, y, z, nx, nz, f) => noPlano(det, x, y, z, nx, nz, f);
// Manômetro num cano: derivação, porca e mostrador. f: distância da parede até a frente do cano.
function manometro(x, y, z, nx, nz, f, r = 0.085) {
  naParede(x, y, z, nx, nz, p =>
    p
      .limb([0, 0, f - 0.05], [0, 0, f + 0.08], 0.02, 0.02, 'latao', 7)
      .cyl(0.032, 0.032, 0.03, 'steel', 0, 0, f + 0.03, 'z', 6),
  );
  det
    .push(x + nx * (f + 0.09), y, z + nz * (f + 0.09), 0, Math.atan2(nx, nz))
    .medidor(r)
    .pop();
}
function chapinha(k, x, y, z, nx, nz, w, h, rz = 0) {
  naParede(x, y, z, nx, nz, p => {
    p.push(0, 0, 0.012, 0, 0, rz)
      .rb(w + 0.05, h + 0.05, 0.022, 'iron', 0, 0, 0, 0, 0, 0, 0.006)
      .pop();
  });
  cartaz(k, x + nx * 0.032, y, z + nz * 0.032, nx, nz, w, h, rz);
}
// Corrente de carga pendurada, com gancho na ponta.
function pendente(x, y, z, L, k = 1.5) {
  corrente(det, [x, y, z], [x, y - L, z], 0, k);
  det.box(0.12, 0.06, 0.12, 'gun', x, y, z).cyl(0.03, 0.036, 0.09, 'gun', x, y - L - 0.03, z, 'y', 8);
  const q = sr() < 0.5,
    c = Math.cos(TAU * 0.76) * 0.06,
    e = Math.sin(TAU * 0.76) * 0.06,
    Y = y - L - 0.13;
  det
    .tor(0.06, 0.018, 'steel', x, Y, z, q ? 'x' : 'z', TAU * 0.76, 12)
    .sph(0.018, 'steel', q ? x : x + 0.06, Y, q ? z - 0.06 : z, 1, 1, 1, 6)
    .sph(0.018, 'steel', q ? x : x + c, Y + e, q ? z - c : z, 1, 1, 1, 6);
}
// Exaustor de parede: caixa de chapa, aletas e coifa; solta vapor em sopros.
function exaustor(x, y, z, nx, nz, fase) {
  naParede(x, y, z, nx, nz, p => {
    p.rb(0.78, 0.56, 0.16, 'iron', 0, 0, 0.08, 0, 0, 0, 0.015).box(0.64, 0.42, 0.02, 'soot', 0, 0, 0.162);
    for (let i = 0; i < 5; i++) p.box(0.64, 0.07, 0.012, 'gun', 0, -0.17 + i * 0.085, 0.185, 0.55);
    p.box(0.86, 0.03, 0.3, 'iron', 0, 0.31, 0.15, 0.22);
    for (const a of [-1, 1]) for (const b of [-1, 1]) p.sph(0.018, 'steel', a * 0.355, b * 0.245, 0.165, 1, 1, 0.6, 5);
  });
  juntas.push([x + nx * 0.24, y - 0.02, z + nz * 0.24, nx, 0.15, nz, 7.5, fase, 2.2]);
}
// Caixa de ligação com eletroduto e luz piloto.
function ligacao(x, y, z, nx, nz, H) {
  naParede(x, y, z, nx, nz, p => {
    p.rb(0.3, 0.42, 0.11, 'gun', 0, 0, 0.055, 0, 0, 0, 0.015)
      .rb(0.24, 0.36, 0.012, 'iron', 0, 0, 0.116, 0, 0, 0, 0.004)
      .sph(0.016, 'ember', 0.07, 0.11, 0.125, 1, 1, 0.6, 6)
      .box(0.07, 0.02, 0.02, 'latao', -0.05, -0.04, 0.128)
      .cyl(0.019, 0.019, H, 'iron', 0, 0.21 + H / 2, 0.035, 'y', 7);
    for (let k = 0.5; k < H; k += 0.8) p.box(0.09, 0.03, 0.03, 'gun', 0, 0.21 + k, 0.03);
  });
  glows.push([x + nx * 0.14, y + 0.11, z + nz * 0.14, 0.22, 0xff4a22]);
}
// Reservatório de óleo de lampião: vidro com óleo aceso em cinta de latão.
function oleo(x, y, z, nx, nz) {
  naParede(x, y, z, nx, nz, p => {
    const V = [0xe8b45a, 0, 0.3, 1.15];
    p.rb(0.2, 0.56, 0.04, 'gun', 0, 0, 0.02, 0, 0, 0, 0.01)
      .cyl(0.072, 0.072, 0.34, V, 0, 0, 0.13, 'y', 12)
      .cyl(0.082, 0.09, 0.07, 'latao', 0, -0.2, 0.13, 'y', 12)
      .lathe(
        [
          [0, 0],
          [0.084, 0],
          [0.084, 0.05],
          [0.03, 0.1],
          [0.02, 0.15],
          [0, 0.15],
        ],
        'latao',
        0,
        0.17,
        0.13,
        'y',
        12,
      );
    for (const k of [-0.07, 0.07]) p.tor(0.076, 0.008, 'brassD', 0, k, 0.13, 'y', TAU, 16);
    p.limb([0, 0.31, 0.13], [0, 0.42, 0.02], 0.012, 0.012, 'cobre', 6);
  });
  glows.push([x + nx * 0.13, y, z + nz * 0.13, 0.62, 0xd08a34]);
}
// Corvo pousado.
function corvo(x, y, z, r) {
  det
    .push(x, y, z, 0, r)
    .sph(0.07, 'soot', 0, 0.1, 0, 0.82, 0.86, 1.5, 8)
    .sph(0.043, 'soot', 0, 0.18, 0.085, 1, 1, 1.05, 7)
    .limb([0, 0.176, 0.12], [0, 0.163, 0.188], 0.013, 0.003, 'gun', 5)
    .limb([0, 0.09, -0.07], [0, 0.035, -0.25], 0.036, 0.014, 'soot', 5);
  for (const k of [-0.022, 0.022]) det.limb([k, 0.05, 0], [k, 0, 0.012], 0.005, 0.005, 'gun', 4);
  det.pop();
}
const garrafa = (x, y, z, h = 1, c = 'vidro') =>
  det.lathe(
    [
      [0, 0],
      [0.036, 0],
      [0.037, 0.12 * h],
      [0.014, 0.16 * h],
      [0.013, 0.21 * h],
      [0, 0.21 * h],
    ],
    c,
    x,
    y,
    z,
    'y',
    8,
  );
function miudezas() {
  const _g = _s,
    N = -HZ,
    S = HZ;
  _s = 6262;
  mx(s => {
    // manômetros nos canos que já existem
    for (const y of [2.25]) manometro(s * 3.6, y, -12, 0, 1, 0.27);
    manometro(s * 15.4, 2.1, -12, 0, 1, 0.21);
    manometro(s * 19.98, 2.15, 5.4, -s, 0, 0.25);
    manometro(s * 28, 2.05, -5.4, s, 0, 0.27);
    for (const z of [-17.2, -20.4]) manometro(s * 15.5, 2.45, z, -s, 0, 0.27, 0.1);
    for (const z of [-13.3, 8.7]) manometro(s * 31.62, 1.95, z, s, 0, 0.21, 0.075);
    // placas
    chapinha(12, s * 14.2, 2.35, -12, 0, 1, 0.92, 0.27, sr(-0.03, 0.03));
    chapinha(13, s * 28, 2.3, 0.15, s, 0, 0.88, 0.26, sr(-0.03, 0.03));
    if (s < 0) chapinha(12, s * 20, 2.3, -3.7, -s, 0, 0.88, 0.26);
    else chapinha(13, s * 20, 2.45, 4.1, -s, 0, 0.88, 0.26, 0.04);
    chapinha(s > 0 ? 14 : 15, s * 31, 2.3, 9.15, -s, 0, 0.5, 0.31);
    chapinha(s > 0 ? 15 : 14, s * 31, 2.3, -12.85, -s, 0, 0.5, 0.31);
    chapinha(s > 0 ? 14 : 15, s * 33.8, 2.35, N, 0, 1, 0.56, 0.35, sr(-0.05, 0.05));
    chapinha(16, s * 20.45, 1.75, -5.05, s, 0, 0.34, 0.48);
    // exaustores, caixas de ligação e óleo
    exaustor(s * HX, 2.35, -4, -s, 0, sr());
    exaustor(s * 16, 2.55, -23.9, s, 0, sr());
    if (s > 0) exaustor(28, 2.5, N, 0, 1, sr());
    ligacao(s * HX, 1.62, -3.2, -s, 0, 1.5);
    ligacao(s * 16, 1.55, -22.9, s, 0, 3.86);
    ligacao(s * 12.55, 1.6, -12, 0, 1, 3.8);
    ligacao(s * 31.6, 1.6, -12.85, s, 0, 1.21);
    oleo(s * 20.45, 2.5, -5.05, s, 0);
    oleo(s * 9.7, 2.1, -12.5, 0, -1);
    oleo(s * 15.5, 2.2, -22.7, -s, 0);
    // correntes: pontes da fundição, passarelas e cobertura da estação. Terminam acima da cabeça
    pendente(s * 10, 5.35, -16.9, 1.7);
    pendente(s * 6, 5.35, -21.3, 1.25);
    pendente(s * 2, 5.35, -13.3, 1.5, 1.3);
    pendente(s * 12.5, 3.05, 3.1, 0.5, 1.1);
    pendente(s * 13.7, 3.05, -2.9, 0.42, 1.1);
    pendente(s * 5, 4.38, 23.3, 1.05, 1.2);
    corrente(det, [s * 12.2, 3.06, -4.2], [s * 12.2, 3.06, -0.4], 0.42, 1.3, 'iron');
    // rebites: vigas da fundição, bordas da passarela e testeira da estação
    for (const x of [2, 6, 10, 14])
      for (let z = -25.4; z < -12.4; z += 0.86)
        for (const k of [-1, 1]) det.sph(0.027, 'steel', s * x + k * 0.085, 5.5, z, 0.6, 1, 1, 5);
    for (const [x, k] of [
      [12, -1],
      [14.2, 1],
    ])
      for (let z = -4.7; z < 4.9; z += 0.62) det.sph(0.024, 'steel', s * (x + k * 0.012), 3.15, z, 0.6, 1, 1, 5);
    for (let x = 0.5; x < 20.4; x += 0.9) det.sph(0.024, 'steel', s * x, 4.3, 21.93, 1, 1, 0.6, 5);
    // cabos entre os prédios, em pares desencontrados, com corvos
    for (const [a, b, q] of [
      [[16.2, 5.95, -20.6], [27.4, 7.5, N + 0.1], 0.9],
      [[24.6, 4.5, -6.2], [26.4, 7.4, N + 0.1], 1.3],
      [[26.6, 4.5, 6.2], [33.6, 7.3, S - 0.1], 1.3],
      [[28.1, 4.5, 3], [HX - 0.1, 7.3, 9.4], 0.8],
    ])
      for (const k of [0, 1]) {
        const A = [s * (a[0] + k * 0.22), a[1] - k * 0.12, a[2]],
          B = [s * (b[0] + k * 0.3), b[1] - k * 0.2, b[2]];
        fio(A, B, 0, q * (1 + k * 0.22));
        isola(
          A,
          a[0] < 20 ? [s * 15.9, A[1] - 0.1, A[2] + k * 0.1] : [s * Math.min(a[0] + k * 0.22, 28.26), 4.2, A[2]],
        );
        isola(
          B,
          B[2] < -25
            ? [B[0], B[1] - 0.05, N - 0.02]
            : B[2] > 25
              ? [B[0], B[1] - 0.05, S + 0.02]
              : [s * (HX + 0.02), B[1] - 0.05, B[2]],
        );
      }
    {
      const t = 0.42,
        a = [24.6, 4.5, -6.2],
        b = [26.4, 7.4, N + 0.1];
      for (const e of [t, t + 0.035, t + 0.16])
        corvo(
          s * lerp(a[0], b[0], e),
          lerp(a[1], b[1], e) - Math.sin(e * PI) * 1.3 + 0.014,
          lerp(a[2], b[2], e),
          (s * PI) / 2 + sr(-0.5, 0.5),
        );
    }
    corvo(s * 31.3, 3.15, 12.9, sr(TAU));
    corvo(s * 31.25, 3.15, -8.2, sr(TAU));
    corvo(s * 4.6, 2.15, 4.8, sr(TAU));
    corvo(s * 21.4, 4.25, -5.6, sr(TAU));
    corvo(s * 13.9, 6.31, -11.8, sr(TAU));
    // restos pelo chão e nos bancos
    for (const [x, y, z] of [
      [3.3, 1.44, 25.2],
      [3.5, 1.44, 25.35],
      [4.6, 1.44, 25.15],
      [5.9, 0.97, -25.3],
      [6.15, 0.97, -25.5],
      [32.3, 0, 3.9],
      [32.45, 0, 3.72],
      [18.9, 0, -8.6],
      [43.2, 0, 24.4],
    ])
      garrafa(s * x, y, z, sr(0.85, 1.2), spick(['vidro', [0x2b3a22, 0.1, 0.12], [0x4a2a14, 0.1, 0.14]]));
    det.push(s * 29.9, 0.037, -4.9, 0, sr(TAU), PI / 2);
    det
      .lathe(
        [
          [0, 0],
          [0.036, 0],
          [0.037, 0.12],
          [0.014, 0.16],
          [0.013, 0.21],
          [0, 0.21],
        ],
        [0x2b3a22, 0.1, 0.12],
        0,
        0,
        0,
        'y',
        8,
      )
      .pop();
    for (const [x, z, n] of [
      [11.4, 16.7, 9],
      [13.2, 20.7, 8],
      [6.6, -24.6, 7],
      [33.9, -24.6, 7],
    ])
      for (let i = 0; i < n; i++)
        det.add(
          new THREE.IcosahedronGeometry(sr(0.035, 0.1), 0),
          'soot',
          s * (x + sr(-0.5, 0.5)),
          0.04,
          z + sr(-0.3, 0.3),
          sr(3),
          sr(3),
          0,
        );
    // juntas que vazam e grelhas que fumegam
    juntas.push(
      [s * 31.2, 3.42, N + 0.32, 0, -0.25, 1, 9, sr(), 1.6],
      [s * 15.4, 3.2, -11.72, s * 0.5, 0.1, 0.8, 6.5, sr(), 1.5],
      [s * 9.1, 4.62, -11.4, 0, -0.7, 0.6, 8, sr(), 1.9],
      [s * 3.6, 3.55, -11.7, -s * 0.6, 0, 0.7, 5.5, sr(), 1.5],
      [s * 21.9, 3.35, 5.15, 0, -0.4, -0.9, 7, sr(), 1.4],
      [s * 3.3, 4.4, 0.22, s * 0.3, 0, 1, 6, sr(), 1.8],
      [s * 31.85, 2.3, 8.7, s, 0.1, 0, 8.5, sr(), 1.3],
    );
    grelhas.push([s * 7.8, -10.6], [s * 17, 6.2], [s * 5.5, -17.4], [s * 9.6, 3.4], [s * 24, 14.4]);
    fogos.push([s * 8.4, 1.3, -18.1, 0.5], [s * 2.3, 2.3, 0, 0.35]);
  });
  fogos.push([0, 1.6, -18, 1.5], [0, 1.6, -18, 1.5]);
  _s = _g;
}
/* Corrente de elos de verdade: cada elo oval passa por dentro do seguinte, girado 90°. Segue a curva de peso próprio e deita no chão se chegar a ele. */
function eloGeo(L, R, r) {
  const P = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      c = Math.cos(a),
      s = Math.sin(a);
    P.push(V3(s * R, 0, c * R + (Math.abs(c) < 0.01 ? 0 : Math.sign(c) * L)));
  }
  P.splice(9, 1, V3(-R, 0, 0));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true, 'catmullrom', 0.5), 18, r, 6, true);
}
function corrente(D, a, b, sag, k = 1, s = 'steel', chao = -9) {
  const A = V3(...a),
    B = V3(...b),
    L = 0.062 * k,
    R = 0.04 * k,
    r = 0.0155 * k,
    passo = 2 * (L + R - r),
    pt = t => {
      const p = A.clone().lerp(B, t);
      p.y = Math.max(chao + R * 0.8, p.y - 4 * sag * t * (1 - t));
      return p;
    },
    S = [0];
  let p = pt(0);
  for (let i = 1; i <= 160; i++) {
    const q = pt(i / 160);
    S.push(S[i - 1] + q.distanceTo(p));
    p = q;
  }
  const n = Math.max(1, Math.round(S[160] / passo)),
    em = d => {
      let i = 1;
      while (i < 160 && S[i] < d) i++;
      return pt((i - 1 + (d - S[i - 1]) / (S[i] - S[i - 1] || 1)) / 160);
    },
    g0 = eloGeo(Math.max(L * 0.5, S[160] / n / 2 - R + r), R, r);
  for (let i = 0; i < n; i++) {
    const p0 = em((S[160] * i) / n),
      p1 = em((S[160] * (i + 1)) / n),
      l = D.eixo(p0.toArray(), p1.toArray());
    D.push(0, 0, l / 2, 0, 0, ((i % 2 ? 1 : -1) * PI) / 4)
      .add(g0.clone(), s)
      .pop()
      .pop();
  }
}
// Gancho, para-choques de mola e correntes entre os vagões.
function gancho(x, y, z, d) {
  det
    .box(0.05, 0.34, 0.26, 'gun', x, y, z)
    .limb([x, y, z], [x + d * 0.16, y, z], 0.035, 0.03, 'steel', 8)
    .tor(0.055, 0.02, 'steel', x + d * 0.2, y + 0.02, z, 'z', TAU * 0.78, 14);
}
function paraChoque(x, y, z, d) {
  for (const k of [-0.7, 0.7])
    prop
      .lathe(
        [
          [0, 0],
          [0.13, 0],
          [0.13, 0.06],
          [0.085, 0.09],
          [0.07, 0.3],
          [0, 0.3],
        ],
        'gun',
        x,
        y,
        z + k,
        d > 0 ? 'x' : '-x',
        14,
      )
      .cyl(0.2, 0.2, 0.045, 'iron', x + d * 0.32, y, z + k, 'x', 20);
}
function engates() {
  const Y = 0.92,
    Z = 18.5;
  gancho(-5.2, Y, Z, 1);
  prop.limb([-1.3, 1.12, Z], [-1.92, 0.86, Z], 0.05, 0.04, 'gun', 8);
  det.tor(0.06, 0.022, 'steel', -1.97, 0.84, Z, 'z', TAU, 14);
  corrente(det, [-4.98, Y, Z], [-1.99, 0.82, Z], 0.72, 1.25, 'steel', 0.15);
  paraChoque(-5.2, Y, Z, 1);
  paraChoque(-14.2, Y, Z, -1);
  gancho(-14.2, Y, Z, -1);
  corrente(det, [-14.4, Y - 0.03, Z], [-14.43, 0.3, Z], 0, 1.1);
  gancho(9.52, 1, Z, 1);
  gancho(10.3, 1, Z, -1);
  corrente(det, [9.72, 0.98, Z], [10.1, 0.98, Z], 0.1, 1.05);
  for (const z of [-0.62, 0.62]) {
    det.tor(0.03, 0.01, 'steel', 9.55, 1.12, Z + z * 1.3, 'z', TAU, 10);
    corrente(det, [9.56, 1.1, Z + z * 1.3], [10.29, 1.1, Z + z * 1.3], 0.26, 0.6);
  }
  paraChoque(14, Y, Z, 1);
  gancho(14, Y, Z, 1);
  corrente(det, [14.2, Y - 0.03, Z], [14.23, 0.3, Z], 0, 1.1);
}

/* Boca de túnel em pedra, com a linha soterrada logo na entrada. s: lado do mapa. */
function tunel(s) {
  const X = s * HX,
    Z = 18.5,
    Ri = 1.95,
    Yc = 2.5,
    ped = [0x7b756a, 0, 0.9],
    ped2 = [0x655f56, 0, 0.92],
    esc = [0x1d1a18, 0, 0.97],
    P = prop,
    _g = _s;
  _s = 5150 + s;
  {
    const f = new THREE.Shape();
    f.moveTo(-Ri - 0.5, 0);
    f.lineTo(-Ri, 0);
    f.lineTo(-Ri, Yc);
    f.absarc(0, Yc, Ri, PI, 0, true);
    f.lineTo(Ri, 0);
    f.lineTo(Ri + 0.5, 0);
    f.lineTo(Ri + 0.5, Yc);
    f.absarc(0, Yc, Ri + 0.5, 0, PI, false);
    f.closePath();
    const g = new THREE.ExtrudeGeometry(f, {depth: 8, bevelEnabled: false, curveSegments: 14});
    g.rotateY((s * PI) / 2);
    P.add(g, esc, X + s * 0.02, 0, Z);
    P.box(0.3, 6, 5, [0x050505, 0, 1], X + s * 7.9, 2.5, Z);
    for (let i = 0; i < 3; i++) P.tor(Ri - 0.02, 0.06, [0x26211e, 0, 0.95], X + s * (1.4 + i * 2), Yc, Z, 'x', TAU, 30);
  }
  // aduelas, pilastras de blocos, cornija e placa
  const N = 13,
    bloco = (a0, a1, r0, r1, d, cor) => {
      const f = new THREE.Shape();
      f.absarc(0, 0, r1, a0, a1, false);
      f.absarc(0, 0, r0, a1, a0, true);
      f.closePath();
      const g = new THREE.ExtrudeGeometry(f, {
        depth: d,
        bevelEnabled: true,
        bevelSize: 0.018,
        bevelThickness: 0.018,
        bevelSegments: 1,
        curveSegments: 3,
      });
      g.rotateY((-s * PI) / 2);
      P.add(g, cor, X + s * 0.12, Yc, Z);
    };
  for (let i = 0; i < N; i++) {
    const a = (i / N) * PI,
      k = i === (N - 1) / 2;
    bloco(
      a + 0.012,
      a + PI / N - 0.012,
      Ri,
      k ? 2.68 : 2.42 + (i % 2) * 0.1,
      k ? 0.56 : 0.46 + (i % 2) * 0.05,
      i % 2 ? ped : ped2,
    );
  }
  for (const q of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const w = i % 2 ? 0.62 : 0.74;
      P.rb(0.62, 0.42, w, i % 2 ? ped : ped2, X - s * 0.16, 0.22 + i * 0.437, Z + q * (Ri + w / 2), 0, 0, 0, 0.025);
    }
  P.rb(0.66, 0.22, 6.3, ped2, X - s * 0.14, 6.02, Z, 0, 0, 0, 0.03)
    .rb(0.8, 0.14, 6.6, ped, X - s * 0.2, 6.2, Z, 0, 0, 0, 0.02)
    .rb(0.5, 0.72, 6, ped2, X - s * 0.06, 5.56, Z, 0, 0, 0, 0.03);
  wallLamp(X - s * 0.36, 3.7, Z - 2.78, -s, 0);
  for (const q of [-1, 1]) {
    P.rb(0.58, 3.3, 0.56, ped, X - s * 0.1, 4.25, Z + q * 2.78, 0, 0, 0, 0.03);
  }
  P.rb(0.1, 0.56, 2.9, [0x17322d, 0.1, 0.5], X - s * 0.33, 5.57, Z, 0, 0, 0, 0.02);
  cartaz(10, X - s * 0.388, 5.57, Z, -s, 0, 2.7, 0.5);
  // desabamento: a pilha sobe da boca para o fundo
  const topo = d => 0.25 + 3.7 * suave(clamp((d + 0.1) / 3.1, 0, 1));
  const terra = (d, z) =>
    topo(d) * 0.8 * (1 - 0.12 * Math.abs(z)) - 0.1 + 0.07 * Math.sin(d * 7.3 + z * 4.1) * Math.sin(z * 6.7);
  for (let i = 0; i < 150; i++) {
    const d = sr(0.05, 3.3),
      z = sr(-1.85, 1.85),
      r = sr(0.12, 0.44) * (d < 0.7 ? 0.62 : 1),
      y = Math.min(topo(d) * sr(0.55, 1) * (1 - 0.12 * Math.abs(z)), 4.2 - r) - r * 0.3;
    P.add(
      new THREE.IcosahedronGeometry(r, 0).scale(sr(0.8, 1.35), sr(0.6, 0.95), sr(0.8, 1.2)),
      spick([ped2, [0x4b453e, 0, 0.95], [0x57504a, 0, 0.95], [0x3b2620, 0, 0.95], [0x4d2b21, 0, 0.95]]),
      X + s * d,
      Math.max(r * 0.4, Math.min(y, terra(d, z) + r * 0.5)),
      Z + z,
      sr(3),
      sr(3),
      sr(3),
    );
  }
  {
    const g = new THREE.PlaneGeometry(3.7, 3.84, 12, 10).rotateX(-PI / 2),
      q = g.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const d = q.getX(i) + 1.85,
        z = q.getZ(i);
      q.setXYZ(i, d, terra(d, z), z);
    }
    if (s < 0) {
      g.scale(-1, 1, 1);
      g.index.array.reverse();
    }
    const f = g.toNonIndexed();
    f.computeVertexNormals();
    P.add(f, [0x332d27, 0, 0.97], X, 0, Z);
  } // terra que segura as pedras: nenhuma fica no ar
  for (let i = 0; i < 26; i++) {
    const k = spick([
        [0x6a3426, 0, 0.92],
        [0x54281e, 0, 0.92],
        [0x7a4633, 0, 0.92],
      ]),
      d = sr(-0.5, 1.1),
      y = sr(0.0, 0.12),
      z = sr(-1.7, 1.7);
    P.rb(
      0.24,
      0.075,
      0.115,
      k,
      X + s * d,
      d > 0.1 ? Math.max(0.045, terra(d, z) + 0.02 + y * 0.2) : 0.045,
      Z + z,
      sr(-0.3, 0.3),
      sr(3),
      sr(-0.3, 0.3),
      0.008,
    );
  }
  for (const [d, y, z, a, b, l] of [
    [1.1, 1.9, -0.7, 0.5, 0.35, 3.4],
    [1.9, 2.7, 0.6, -0.7, -0.3, 3],
    [0.7, 1.1, 1.1, 0.25, 1.0, 2.2],
  ])
    P.push(X + s * d, y, Z + z, a, b, 0.25)
      .rb(0.2, 0.22, l, 'woodD', 0, 0, 0, 0, 0, 0, 0.02)
      .pop();
  // tábuas pregadas, lanterna vermelha e aviso
  const T = (y, z, rz, l, w = 0.24) => {
    P.push(X - s * 0.3, y, Z + z, rz, 0, 0)
      .rb(0.055, w, l, 'woodL', 0, 0, 0, 0, 0, 0, 0.008)
      .pop();
    for (const q of [-1, 1])
      for (const e of [-0.05, 0.05])
        det.sph(
          0.018,
          'steel',
          X - s * 0.335,
          y - Math.sin(rz) * q * (l / 2 - 0.12) + e,
          Z + z + Math.cos(rz) * q * (l / 2 - 0.12),
          0.6,
          1,
          1,
          5,
        );
  };
  P.box(0.12, 2.5, 0.16, 'woodD', X - s * 0.2, 1.25, Z - 1.72).box(
    0.12,
    2.5,
    0.16,
    'woodD',
    X - s * 0.2,
    1.25,
    Z + 1.72,
  );
  T(0.62, 0, 0.02, 4.15);
  T(1.22, 0, -0.03, 4.2);
  T(1.42, 0, 0.5, 4.3, 0.22);
  T(1.42, 0.05, -0.52, 4.3, 0.22);
  T(2.32, 0, 0.015, 4.1);
  P.rb(0.05, 0.64, 1.5, 'enamel', X - s * 0.353, 1.55, Z, 0.03, 0, 0, 0.015);
  cartaz(11, X - s * 0.381, 1.55, Z, -s, 0, 1.44, 0.58, -s * 0.03);
  P.limb([X - s * 0.3, 2.33, Z + 1.15], [X - s * 0.46, 2.355, Z + 1.15], 0.009, 0.009, 'steel', 6)
    .tor(0.05, 0.01, 'gun', X - s * 0.43, 2.3, Z + 1.15, 'x', TAU, 12)
    .lathe(
      [
        [0, 0.0],
        [0.09, 0.0],
        [0.1, 0.03],
        [0.075, 0.05],
        [0.075, 0.22],
        [0.1, 0.25],
        [0.05, 0.33],
        [0, 0.34],
      ],
      'gun',
      X - s * 0.44,
      1.93,
      Z + 1.15,
      'y',
      12,
    )
    .cyl(0.066, 0.066, 0.17, 'ember', X - s * 0.44, 2.07, Z + 1.15, 'y', 12);
  glows.push([X - s * 0.46, 2.07, Z + 1.15, 0.9, 0xff4a22]);
  luz(X - s * 0.75, 2.05, Z + 1.15, 9, 0xff4a22);
  addBox(X - s * 0.55, 0, Z - 2.75, X, 3, Z + 2.75, 'wood');
  _s = _g;
}
/* Becos dos quatro cantos: portão de ferro na boca e, no fundo, um muro com porta e lampião. s: leste/oeste, q: sul/norte. */
function beco(s, q) {
  const X = s * HX,
    z0 = q * 24,
    z1 = q * HZ,
    zc = q * 25,
    F = s * 45.2;
  tb('brick', F, 0, z0, F + s * 0.5, 7.6, z1, 0);
  tb('stone', F - s * 0.12, 7.6, z0, F + s * 0.62, 7.85, z1, 0);
  porta(F, 0, zc, -s, 0, 1);
  wallLamp(F, 3.75, zc, -s, 0);
  crate(s * 44.3, zc + q * 0.45, 0.85);
  prop
    .rb(0.62, 0.3, 0.4, 'la', s * 43.4, 0.15, zc + q * 0.72, 0, 0.4, 0, 0.13)
    .rb(0.62, 0.3, 0.4, 'linho', s * 43.45, 0.43, zc + q * 0.7, 0, 0.1, 0, 0.13);
  fio([X + s * 0.6, 5.4, z0], [X + s * 2.4, 5.1, z1], 0, 0.5);
  fio([X + s * 2.6, 6, z1], [X + s * 3.6, 5.6, z0], 0, 0.4);
  prop
    .box(0.36, 3.3, 0.3, 'stone', X, 1.65, z0 + q * 0.15)
    .box(0.36, 3.3, 0.3, 'stone', X, 1.65, z1 - q * 0.15)
    .rb(0.46, 0.16, 0.4, 'stone', X, 3.36, z0 + q * 0.17, 0, 0, 0, 0.03)
    .rb(0.46, 0.16, 0.4, 'stone', X, 3.36, z1 - q * 0.17, 0, 0, 0, 0.03);
  for (const y of [0.16, 1.35, 2.62]) prop.box(0.055, 0.07, 1.42, 'gun', X, y, zc);
  for (let i = 0; i < 11; i++) {
    const z = zc + (i - 5) * 0.128,
      h = 2.95 + 0.22 * Math.cos((((i - 5) / 5) * PI) / 2);
    prop.cyl(0.014, 0.014, h - 0.1, 'gun', X, 0.1 + (h - 0.1) / 2, z, 'y', 7);
    prop.lathe(
      [
        [0, 0],
        [0.03, 0.03],
        [0.012, 0.07],
        [0.026, 0.1],
        [0, 0.2],
      ],
      'latao',
      X,
      h,
      z,
      'y',
      8,
    );
  }
  prop.box(0.07, 2.75, 0.05, 'gun', X, 1.4, zc);
  prop.rb(0.1, 0.2, 0.16, 'latao', X - s * 0.05, 1.22, zc, 0, 0, 0, 0.02);
  corrente(det, [X - s * 0.05, 1.36, zc - 0.16], [X - s * 0.05, 1.36, zc + 0.16], 0.22, 0.55, 'steel');
}
// Tubulação das fachadas: sobe pelos pilares e corre na faixa de tijolo entre as duas fileiras de janelas.
function tubosFachada() {
  const Y = 3.42,
    corre = (f, P, r) => {
      pipe(
        P.map(([u, y]) => f(u, y, 0.2)),
        r,
      );
      P.slice(1).forEach(([u, y], i) => {
        const [a, b] = P[i],
          l = Math.hypot(u - a, y - b),
          n = Math.max(1, Math.round(l / 1.7));
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n,
            c = f(lerp(a, u, t), lerp(b, y, t), 0.1),
            m = f(0, 0, 1),
            o = f(0, 0, 0);
          det.box(
            Math.abs(m[0] - o[0]) > 0.5 ? 0.2 : 0.09,
            0.09,
            Math.abs(m[2] - o[2]) > 0.5 ? 0.2 : 0.09,
            'gun',
            ...c,
          );
        }
      });
    };
  mx(s => {
    const N = (u, y, d) => [s * u, y, -HZ + d],
      S = (u, y, d) => [s * u, y, HZ - d],
      L = (u, y, d) => [s * (HX - d), y, u];
    corre(
      N,
      [
        [24.75, 1],
        [24.75, Y],
        [31.2, Y],
        [31.2, 7.6],
      ],
      0.11,
    );
    corre(
      N,
      [
        [39.2, 1],
        [39.2, 7.6],
      ],
      0.08,
    );
    corre(
      S,
      [
        [32.7, 1],
        [32.7, Y],
        [38.9, Y],
        [38.9, 7.6],
      ],
      0.11,
    );
    corre(
      L,
      [
        [-7.3, 1],
        [-7.3, Y],
        [0.6, Y],
        [0.6, 7.6],
      ],
      0.11,
    );
    corre(
      L,
      [
        [-20.7, 1],
        [-20.7, Y],
        [-23.2, Y],
        [-23.2, 7.6],
      ],
      0.09,
    );
    corre(
      L,
      [
        [4.9, 1],
        [4.9, 7.6],
      ],
      0.08,
    );
  });
}

/* Carruagem a vapor: caldeira deitada na frente, banco do condutor e cabine de coche atrás. +x é a frente. */
function carruagem(x, z, s) {
  const cor = s > 0 ? [0x1f4034, 0.35, 0.34] : [0x6b1e16, 0.3, 0.36],
    fri = s > 0 ? [0xb98f42, 0.9, 0.34] : [0xc09a52, 0.9, 0.34],
    raio = s > 0 ? [0x8d3322, 0.05, 0.5] : [0x2c2620, 0.1, 0.5],
    p = prop,
    d = det,
    rot = s > 0 ? 0 : PI;
  p.push(x, 0, z, 0, rot);
  d.push(x, 0, z, 0, rot);
  const roda = (X, q, r, n) => {
      const Z = q * 0.78;
      p.tor(r - 0.028, 0.034, raio, X, r, Z, 'z', TAU, 34)
        .tor(r, 0.018, 'steel', X, r, Z - 0.02, 'z', TAU, 34)
        .tor(r, 0.018, 'steel', X, r, Z + 0.02, 'z', TAU, 34);
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * TAU,
          c = Math.cos(a),
          e = Math.sin(a);
        p.limb(
          [X + c * 0.07, r + e * 0.07, Z + q * 0.035],
          [X + c * (r - 0.04), r + e * (r - 0.04), Z],
          0.024,
          0.016,
          raio,
          7,
        );
      }
      p.cyl(0.095, 0.11, 0.17, 'gun', X, r, Z, 'z', 18)
        .cyl(0.062, 0.075, 0.1, 'latao', X, r, Z + q * 0.12, 'z', 16)
        .sph(0.05, 'latao', X, r, Z + q * 0.17, 1, 1, 0.6, 12);
      for (let i = 0; i < 6; i++)
        d.sph(
          0.012,
          'steel',
          X + Math.cos(i * 1.047) * 0.085,
          r + Math.sin(i * 1.047) * 0.085,
          Z + q * 0.092,
          1,
          1,
          0.7,
          5,
        );
    },
    para = (X, Y, r, a0, a1, q) => {
      const f = new THREE.Shape();
      f.absarc(0, 0, r + 0.025, a0, a1, false);
      f.absarc(0, 0, r, a1, a0, true);
      f.closePath();
      p.add(
        new THREE.ExtrudeGeometry(f, {depth: 0.32, bevelEnabled: false, curveSegments: 16}),
        cor,
        X,
        Y,
        q * 0.75 - 0.16,
      );
      d.push(X, Y, q * 0.91, 0, 0, a0)
        .tor(r + 0.013, 0.014, fri, 0, 0, 0, 'z', a1 - a0, 26)
        .pop();
      for (const k of X > 0 ? [-0.3, 0.3] : [0.45])
        p.limb(
          [X + k, 0.76, q * 0.46],
          [X + k, Y + Math.sqrt(r * r - k * k) + 0.012, q * 0.66],
          0.016,
          0.016,
          'gun',
          6,
        );
    },
    mola = (X, Y, q, l) => {
      for (let i = 0; i < 4; i++) {
        const w = l * (1 - i * 0.2);
        p.tube(
          [
            [X - w, Y + 0.1 - i * 0.016, q],
            [X, Y - 0.02 - i * 0.018, q],
            [X + w, Y + 0.1 - i * 0.016, q],
          ],
          0.013,
          'gun',
          10,
          4,
        );
      }
      p.rb(0.07, 0.12, 0.07, 'gun', X, Y - 0.03, q, 0, 0, 0, 0.01);
    };
  // chassi, eixos, molas e rodas
  for (const q of [-1, 1]) {
    p.rb(3.62, 0.1, 0.07, 'gun', 0.02, 0.74, q * 0.44, 0, 0, 0, 0.012);
    roda(-1.12, q, 0.66, 14);
    roda(1.22, q, 0.5, 12);
    para(-1.12, 0.66, 0.74, 0.5, 2.75, q);
    para(1.22, 0.5, 0.575, 0.35, 2.5, q);
    mola(-1.12, 0.62, q * 0.56, 0.46);
    mola(1.22, 0.56, q * 0.56, 0.36);
    // cilindro, haste e biela até a roda traseira
    p.cyl(0.115, 0.115, 0.46, 'gun', 0.62, 0.64, q * 0.62, 'x', 20)
      .cyl(0.128, 0.128, 0.05, 'latao', 0.4, 0.64, q * 0.62, 'x', 20)
      .cyl(0.128, 0.128, 0.05, 'latao', 0.84, 0.64, q * 0.62, 'x', 20)
      .cyl(0.024, 0.024, 0.5, 'steel', 0.15, 0.64, q * 0.62, 'x', 10)
      .rb(0.1, 0.11, 0.08, 'gun', -0.06, 0.64, q * 0.62, 0, 0, 0, 0.012)
      .limb([-0.06, 0.64, q * 0.68], [-0.86, 0.8, q * 0.72], 0.026, 0.032, 'steel', 8)
      .limb([-1.12, 0.66, q * 0.72], [-0.84, 0.81, q * 0.72], 0.045, 0.034, 'gun', 8)
      .cyl(0.04, 0.04, 0.07, 'latao', -0.86, 0.8, q * 0.72, 'z', 12)
      .tube(
        [
          [0.62, 0.76, q * 0.62],
          [0.66, 0.98, q * 0.52],
          [0.98, 1.08, q * 0.4],
        ],
        0.026,
        'cobre',
        12,
        7,
      );
    for (let i = 0; i < 6; i++)
      for (const X of [0.373, 0.867])
        d.sph(
          0.011,
          'steel',
          X,
          0.64 + Math.cos(i * 1.047) * 0.098,
          q * 0.62 + Math.sin(i * 1.047) * 0.098,
          0.7,
          1,
          1,
          5,
        );
    p.rb(0.66, 0.035, 0.26, 'gun', 0.42, 0.5, q * 0.8, 0, 0, 0, 0.01)
      .limb([0.18, 0.5, q * 0.74], [0.18, 0.74, q * 0.46], 0.014, 0.014, 'gun', 6)
      .limb([0.66, 0.5, q * 0.74], [0.66, 0.74, q * 0.46], 0.014, 0.014, 'gun', 6);
    for (let i = 0; i < 5; i++) d.box(0.6, 0.008, 0.02, 'steel', 0.42, 0.521, q * 0.8 - 0.09 + i * 0.045);
  }
  for (const X of [-1.12, 1.22]) p.cyl(0.036, 0.036, 1.5, 'steel', X, X < 0 ? 0.66 : 0.5, 0, 'z', 10);
  for (const X of [-1.7, -0.5, 0.3, 1.0, 1.78]) p.rb(0.08, 0.08, 0.9, 'gun', X, 0.74, 0, 0, 0, 0, 0.01);
  p.cyl(0.17, 0.17, 1.0, 'cobre', -0.42, 0.56, 0, 'x', 20)
    .cyl(0.18, 0.18, 0.035, 'latao', -0.75, 0.56, 0, 'x', 20)
    .cyl(0.18, 0.18, 0.035, 'latao', -0.1, 0.56, 0, 'x', 20);
  // cabine: perfil de coche com barriga curva, moldura e janelas
  {
    const f = new THREE.Shape();
    f.moveTo(-1.74, 1.28);
    f.bezierCurveTo(-1.72, 1.0, -1.5, 0.84, -1.2, 0.82);
    f.lineTo(-0.34, 0.82);
    f.bezierCurveTo(-0.12, 0.83, -0.02, 0.96, 0, 1.18);
    f.lineTo(0.02, 2.12);
    f.lineTo(-1.8, 2.12);
    f.closePath();
    p.add(
      new THREE.ExtrudeGeometry(f, {
        depth: 1.12,
        bevelEnabled: true,
        bevelSize: 0.03,
        bevelThickness: 0.035,
        bevelSegments: 2,
        curveSegments: 10,
      }),
      cor,
      0,
      0,
      -0.56,
    );
    for (const q of [-1, 1]) {
      const Z = q * 0.6;
      d.tube(
        [
          [-1.7, 1.3, Z],
          [-1.62, 1.04, Z],
          [-1.2, 0.9, Z],
          [-0.34, 0.9, Z],
          [-0.1, 1.02, Z],
          [-0.06, 1.3, Z],
        ],
        0.011,
        fri,
        26,
        5,
      ).limb([-1.7, 1.3, Z], [-0.06, 1.3, Z], 0.011, 0.011, fri, 5);
      for (const X of [-1.18, -0.62]) d.limb([X, 0.9, Z], [X, 2.08, Z], 0.008, 0.008, 'black', 5);
      for (const [X, w] of [
        [-1.45, 0.4],
        [-0.9, 0.42],
        [-0.33, 0.4],
      ]) {
        p.rb(w, 0.52, 0.02, 'vidro', X, 1.7, q * 0.594, 0, 0, 0, 0.006);
        for (const [a, b, l, h] of [
          [0, 0.27, w + 0.06, 0.035],
          [0, -0.27, w + 0.06, 0.035],
          [w / 2 + 0.012, 0, 0.03, 0.56],
          [-w / 2 - 0.012, 0, 0.03, 0.56],
        ])
          p.rb(l, h, 0.03, fri, X + a, 1.7 + b, q * 0.606, 0, 0, 0, 0.006);
        d.rb(w * 0.42, 0.5, 0.012, [0x5a1c18, 0, 0.9, -2], X - w * 0.27, 1.7, q * 0.603, 0, 0, 0, 0.004);
      }
      d.limb([-0.7, 1.22, q * 0.615], [-0.7, 1.22, q * 0.65], 0.01, 0.01, 'latao', 6).limb(
        [-0.74, 1.22, q * 0.65],
        [-0.62, 1.22, q * 0.65],
        0.011,
        0.011,
        'latao',
        6,
      );
      for (const y of [1.0, 1.35, 1.95]) d.cyl(0.014, 0.014, 0.07, 'latao', -1.18, y, q * 0.61, 'y', 8);
      // lampiões de coche
      p.limb([0.05, 1.72, q * 0.58], [0.12, 1.72, q * 0.74], 0.013, 0.013, 'latao', 6)
        .rb(0.13, 0.22, 0.13, 'gun', 0.13, 1.76, q * 0.77, 0, 0, 0, 0.012)
        .rb(0.1, 0.15, 0.137, 'lamp', 0.13, 1.76, q * 0.77, 0, 0, 0, 0.01)
        .rb(0.137, 0.15, 0.1, 'lamp', 0.13, 1.76, q * 0.77, 0, 0, 0, 0.01)
        .lathe(
          [
            [0, 0],
            [0.1, 0],
            [0.07, 0.05],
            [0.03, 0.07],
            [0.035, 0.12],
            [0, 0.14],
          ],
          'latao',
          0.13,
          1.855,
          q * 0.77,
          'y',
          12,
        )
        .lathe(
          [
            [0, -0.09],
            [0.03, -0.07],
            [0.045, 0],
          ],
          'latao',
          0.13,
          1.64,
          q * 0.77,
          'y',
          12,
        );
    }
  }
  // teto, grade e bagagem
  {
    const f = new THREE.Shape();
    f.moveTo(-0.74, 0);
    f.quadraticCurveTo(0, 0.16, 0.74, 0);
    f.lineTo(0.74, -0.05);
    f.lineTo(-0.74, -0.05);
    f.closePath();
    const g = new THREE.ExtrudeGeometry(f, {depth: 2.06, bevelEnabled: false, curveSegments: 12});
    g.rotateY(PI / 2);
    p.add(g, 'black', -1.92, 2.2, 0);
    for (const q of [-1, 1]) {
      d.limb([-1.92, 2.19, q * 0.745], [0.14, 2.19, q * 0.745], 0.016, 0.016, fri, 6);
      p.limb([-1.75, 2.42, q * 0.56], [-0.1, 2.42, q * 0.56], 0.014, 0.014, 'latao', 6);
      for (let i = 0; i < 5; i++)
        p.limb([-1.75 + i * 0.4125, 2.21, q * 0.56], [-1.75 + i * 0.4125, 2.42, q * 0.56], 0.011, 0.011, 'latao', 6);
    }
    for (const X of [-1.75, -0.1]) p.limb([X, 2.42, -0.56], [X, 2.42, 0.56], 0.014, 0.014, 'latao', 6);
  }
  p.rb(0.78, 0.3, 0.5, 'leather', -1.3, 2.42, -0.18, 0, 0.06, 0, 0.03)
    .rb(0.56, 0.24, 0.4, [0x3d2a22, 0, 0.7, -3], -0.55, 2.38, 0.14, 0, -0.12, 0, 0.03)
    .cyl(0.13, 0.13, 0.7, 'la', -1.32, 2.39, 0.33, 'x', 14);
  for (const X of [-1.52, -1.08]) d.rb(0.045, 0.31, 0.515, 'leatherD', X, 2.42, -0.18, 0, 0.06, 0, 0.01);
  for (const X of [-1.5, -1.12]) d.tor(0.133, 0.012, 'leatherD', X, 2.39, 0.33, 'x', TAU, 14);
  for (const X of [-0.7, -0.42]) d.rb(0.04, 0.25, 0.415, 'black', X, 2.38, 0.14, 0, -0.12, 0, 0.01);
  // posto do condutor: banco capitonê, assoalho, painel, volante e alavancas
  p.rb(1.02, 0.06, 1.12, 'woodD', 0.5, 0.83, 0, 0, 0, 0, 0.01)
    .rb(0.44, 0.3, 1.06, cor, 0.24, 1.0, 0, 0, 0, 0, 0.03)
    .rb(0.47, 0.13, 1.06, 'leather', 0.25, 1.2, 0, 0, 0, 0, 0.05);
  for (let i = 0; i < 5; i++)
    for (let k = 0; k < 2; k++)
      p.rb(0.1, 0.22, 0.205, 'leather', 0.055, 1.38 + k * 0.215, -0.42 + i * 0.21, 0, 0, 0.06, 0.045);
  {
    const f = new THREE.Shape();
    f.moveTo(0.98, 0.84);
    f.bezierCurveTo(1.0, 1.12, 0.92, 1.22, 0.86, 1.36);
    f.lineTo(0.9, 1.375);
    f.bezierCurveTo(0.97, 1.23, 1.05, 1.12, 1.03, 0.84);
    f.closePath();
    p.add(new THREE.ExtrudeGeometry(f, {depth: 1.08, bevelEnabled: false, curveSegments: 8}), cor, 0, 0, -0.54);
  }
  d.limb([0.88, 1.37, -0.54], [0.88, 1.37, 0.54], 0.015, 0.015, fri, 6);
  p.limb([0.86, 0.86, -0.24], [0.6, 1.45, -0.24], 0.018, 0.018, 'latao', 8);
  p.push(0.6, 1.45, -0.24, 0, 0, 0.42)
    .tor(0.17, 0.016, 'wood', 0, 0, 0, 'y', TAU, 26)
    .cyl(0.035, 0.035, 0.04, 'latao', 0, 0, 0, 'y', 12);
  for (let i = 0; i < 4; i++)
    p.limb([0, 0, 0], [Math.cos(i * 1.571) * 0.165, 0, Math.sin(i * 1.571) * 0.165], 0.009, 0.009, 'latao', 6);
  p.pop();
  for (const [Z, a] of [
    [0.12, 0.1],
    [0.22, -0.12],
    [0.4, 0.2],
  ]) {
    p.limb([0.72, 0.85, Z], [0.72 - Math.sin(a) * 0.5, 1.35, Z], 0.011, 0.011, 'steel', 6).sph(
      0.026,
      Z > 0.3 ? 'red' : 'black',
      0.72 - Math.sin(a) * 0.5,
      1.36,
      Z,
      1,
      1,
      1,
      8,
    );
  }
  for (const Z of [0.05, 0.27])
    d.push(0.9, 1.2, Z, 0.1, -PI / 2)
      .medidor(0.075)
      .pop();
  // caldeira, chaminé, domo e faróis
  p.cyl(0.37, 0.37, 0.86, 'cobre', 1.42, 1.16, 0, 'x', 30)
    .cyl(0.385, 0.385, 0.1, 'gun', 1.86, 1.16, 0, 'x', 30)
    .lathe(
      [
        [0.36, 0],
        [0.34, 0.035],
        [0.2, 0.075],
        [0, 0.09],
      ],
      'gun',
      1.91,
      1.16,
      0,
      'x',
      30,
    )
    .cyl(0.05, 0.05, 0.05, 'latao', 2.0, 1.16, 0, 'x', 12)
    .box(0.02, 0.03, 0.3, 'steel', 2.02, 1.16, 0, 0.5)
    .rb(0.7, 0.26, 0.5, 'gun', 1.4, 0.88, 0, 0, 0, 0, 0.04);
  for (const X of [1.02, 1.28, 1.56, 1.78]) p.cyl(0.38, 0.38, 0.04, 'latao', X, 1.16, 0, 'x', 30);
  for (let i = 0; i < 14; i++)
    d.sph(
      0.013,
      'steel',
      1.915,
      1.16 + Math.cos((i / 14) * TAU) * 0.352,
      Math.sin((i / 14) * TAU) * 0.352,
      0.7,
      1,
      1,
      5,
    );
  p.lathe(
    [
      [0.15, 0],
      [0.11, 0.04],
      [0.085, 0.1],
      [0.078, 0.62],
      [0.1, 0.68],
      [0.16, 0.9],
      [0.17, 0.93],
      [0.14, 0.95],
      [0.1, 0.92],
      [0.085, 0.72],
    ],
    'gun',
    1.66,
    1.48,
    0,
    'y',
    20,
  )
    .cyl(0.088, 0.088, 0.01, 'black', 1.66, 2.21, 0, 'y', 14)
    .cyl(0.092, 0.092, 0.035, 'latao', 1.66, 1.76, 0, 'y', 18)
    .cyl(0.092, 0.092, 0.035, 'latao', 1.66, 2.06, 0, 'y', 18)
    .cyl(0.13, 0.14, 0.12, 'latao', 1.26, 1.55, 0, 'y', 20)
    .dome(0.13, 'latao', 1.26, 1.61, 0, 0.85)
    .cyl(0.018, 0.018, 0.12, 'latao', 1.26, 1.76, 0, 'y', 8)
    .sph(0.03, 'latao', 1.26, 1.83, 0, 1, 1, 1, 8)
    .tube(
      [
        [1.26, 1.6, 0.1],
        [1.2, 1.62, 0.3],
        [1.05, 1.4, 0.38],
        [1.02, 1.05, 0.4],
      ],
      0.02,
      'cobre',
      14,
      7,
    )
    .tube(
      [
        [1.5, 1.53, -0.04],
        [1.4, 1.64, -0.14],
        [1.16, 1.52, -0.28],
        [0.98, 1.3, -0.3],
      ],
      0.015,
      'cobre',
      14,
      6,
    );
  for (const q of [-1, 1]) {
    p.limb([1.7, 1.0, q * 0.28], [1.82, 1.2, q * 0.56], 0.018, 0.018, 'gun', 7)
      .lathe(
        [
          [0, -0.13],
          [0.06, -0.12],
          [0.1, -0.05],
          [0.12, 0.05],
          [0.135, 0.08],
          [0.125, 0.1],
          [0.11, 0.08],
          [0.1, 0.055],
        ],
        'latao',
        1.84,
        1.24,
        q * 0.57,
        'x',
        18,
      )
      .cyl(0.108, 0.108, 0.02, 'lamp', 1.9, 1.24, q * 0.57, 'x', 18)
      .lathe(
        [
          [0, 0],
          [0.05, 0],
          [0.035, 0.04],
          [0.045, 0.07],
          [0, 0.09],
        ],
        'latao',
        1.83,
        1.35,
        q * 0.57,
        'y',
        10,
      );
    d.tor(0.115, 0.012, 'latao', 1.925, 1.24, q * 0.57, 'x', TAU, 18).box(
      0.012,
      0.21,
      0.012,
      'latao',
      1.925,
      1.24,
      q * 0.57,
    );
  }
  // para-choque dianteiro, estribo e lanterna traseira
  p.limb([1.98, 0.74, -0.6], [1.98, 0.74, 0.6], 0.032, 0.032, 'steel', 8);
  for (const q of [-1, 1])
    p.limb([1.78, 0.74, q * 0.44], [1.98, 0.74, q * 0.44], 0.024, 0.024, 'gun', 7).rb(
      0.09,
      0.1,
      0.09,
      'red',
      -1.755,
      1.12,
      q * 0.46,
      0,
      0,
      0,
      0.015,
    );
  p.rb(0.38, 0.05, 1.0, 'gun', -1.94, 0.74, 0, 0, 0, 0, 0.012).rb(
    0.26,
    0.3,
    0.8,
    'leatherD',
    -1.99,
    0.92,
    0,
    0,
    0,
    0,
    0.03,
  );
  for (const Z of [-0.22, 0.22]) d.rb(0.275, 0.31, 0.045, 'leather', -1.99, 0.92, Z, 0, 0, 0, 0.01);
  p.pop();
  d.pop();
  addBox(x - 2.05, 0, z - 0.92, x + 2.05, 2.25, z + 0.92, 'metal');
  for (const q of [-1, 1]) glows.push([x + s * 1.95, 1.24, z + q * 0.57, 0.85, 0xffb868]);
  luz(x + s * 2.35, 1.24, z, 15);
  for (const q of [-1, 1]) glows.push([x + s * 0.13, 1.76, z + q * 0.8, 0.5, 0xffa850]);
  vents.push([x + s * 1.66, 2.5, z, 0.35, 0.3]);
}
/* Junta adereços em blocos por região, para a câmera descartar o que não vê. */
function montaProps() {
  for (const [P, sombra] of [
    [prop, 1],
    [det, 0],
  ]) {
    const C = {};
    for (const g of P.g) {
      g.computeBoundingBox();
      const c = g.boundingBox.getCenter(_v1),
        longe = Math.abs(c.x) > 50 || Math.abs(c.z) > 37,
        k = longe ? 'f' + (c.x > 0) + (c.z > 0) : Math.floor((c.x + 50) / 16.7) + '|' + Math.floor((c.z + 37) / 15);
      (C[k] || (C[k] = [])).push(g);
    }
    for (const k in C) {
      const g = mergeGeometries(C[k], false);
      g.computeBoundingSphere();
      const m = malha(g, matProp, !!sombra);
      m.receiveShadow = true;
      m.userData.cena = 1;
      if (k[0] === 'f') m.castShadow = false;
      scene.add(m);
      if (!sombra) pedacos.push(m);
    }
    P.g = [];
  }
}
function vePedacos() {
  const c = camera.position,
    z = P && P.ads > 0.3 && vm.cur && vm.cur.pip,
    L = z ? 200 : G.estado === 'menu' ? 60 : [26, 36, 46][q.n] || 36;
  for (const m of pedacos) {
    const s = m.geometry.boundingSphere;
    m.visible = s.center.distanceTo(c) - s.radius < L;
  }
}
