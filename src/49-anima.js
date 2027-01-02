/* ═════════ Animação dos soldados ═════════
   Os clipes vêm do Blender (blender/anima.py -> animacoes.png). Aqui eles se misturam pela velocidade real do corpo e recebem por cima o que só o
   jogo sabe: para onde mira, o coice, o tiro que levou, a inclinação da curva, o degrau debaixo de cada pé. Nada disto muda acerto, dano ou movimento. */
const PAI_OSSO = [-1, 15, 16, 1, 3, 4, 1, 6, 7, 0, 9, 0, 11, 10, 12, 0, 1],
  ORDEM_OSSO = [0, 15, 1, 16, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 11, 12, 14];
const REP = [
  [0, 0.95, 0],
  [0, 1.17, 0.015],
  [0, 1.535, -0.03],
  JUN.oR,
  JUN.cR,
  JUN.pR,
  JUN.oL,
  JUN.cL,
  JUN.pL,
  JUN.q,
  JUN.k,
  [-JUN.q[0], JUN.q[1], JUN.q[2]],
  [-JUN.k[0], JUN.k[1], JUN.k[2]],
  [0.1541, 0.073, -0.0185],
  [-0.1541, 0.073, -0.0185],
  [0, 1.03, 0.01],
  [0, 1.475, -0.015],
].map(v => V3(...v));
const REL = REP.map((p, i) => (PAI_OSSO[i] < 0 ? p.clone() : p.clone().sub(REP[PAI_OSSO[i]]))),
  INV_OSSO = REP.map(p => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)),
  BOLA = V3(0, -0.066, -0.135),
  SOLA = [V3(-0.03, -0.08, 0.085), V3(0.03, -0.08, 0.085), V3(-0.035, -0.07, -0.21), V3(0.035, -0.07, -0.21)],
  MEIO_OMBRO = V3(0, 1.38, 0).sub(REP[1]);
const NC = 94,
  CPE = 71,
  CAP = 77,
  CARMA = 79,
  CQA = 82,
  CME = 86,
  CL = {}; // canais: 17 quatérnios, quadril, tornozelos, apoio, arma (posição e giro), mão esquerda
function leClipes(B) {
  for (const k in ANIMA_H) {
    const [p, n, laco, v, L, pouso, dur] = ANIMA_H[k],
      a = new Float32Array(n * NC),
      N = n * NC;
    for (let c = 0; c < NC; c++) {
      const e = c < 68 || (c >= CQA && c < CME) ? 32000 : 16000;
      let s = 0;
      for (let f = 0; f < n; f++) {
        const i = p + c * n + f;
        s = (s + (B[i] | (B[i + N] << 8))) & 65535;
        a[f * NC + c] = (s > 32767 ? s - 65536 : s) / e;
      }
    }
    CL[k] = {a, n, laco, v, L, pouso, dur};
  }
  for (const k in QUEDAS) {
    const c = CL[k],
      r = new Mistura();
    r.soma(c, 1, 1);
    r.fim();
    const b = new Corpo();
    b.deLocais(r.v);
    c.fim = {q: b.P[0].clone(), c: b.P[2].clone()};
  }
}
// Soma ponderada de poses; os quatérnios entram sempre pelo caminho curto.
class Mistura {
  constructor() {
    this.v = new Float32Array(NC);
    this.w = 0;
  }
  zera() {
    this.v.fill(0);
    this.w = 0;
  }
  soma(c, t, w) {
    if (w < 0.002) return;
    const n = c.n,
      f = c.laco ? (t - Math.floor(t)) * n : clamp(t, 0, 1) * (n - 1),
      i = Math.min(n - 1, f | 0),
      k = f - i,
      v = this.v,
      a = c.a,
      A = i * NC,
      B = (c.laco ? (i + 1) % n : Math.min(i + 1, n - 1)) * NC;
    for (let o = 0; o < 72; o += 4) {
      const q = o < 68 ? o : CQA,
        a0 = a[A + q],
        a1 = a[A + q + 1],
        a2 = a[A + q + 2],
        a3 = a[A + q + 3],
        s = a0 * a[B + q] + a1 * a[B + q + 1] + a2 * a[B + q + 2] + a3 * a[B + q + 3] < 0 ? -k : k,
        x = a0 * (1 - k) + a[B + q] * s,
        y = a1 * (1 - k) + a[B + q + 1] * s,
        z = a2 * (1 - k) + a[B + q + 2] * s,
        u = a3 * (1 - k) + a[B + q + 3] * s,
        g = x * v[q] + y * v[q + 1] + z * v[q + 2] + u * v[q + 3] < 0 ? -w : w;
      v[q] += x * g;
      v[q + 1] += y * g;
      v[q + 2] += z * g;
      v[q + 3] += u * g;
    }
    for (let q = 68; q < NC; q++) {
      if (q === CQA) q = CME;
      v[q] += (a[A + q] * (1 - k) + a[B + q] * k) * w;
    }
    this.w += w;
  }
  fim() {
    const v = this.v,
      s = 1 / (this.w || 1);
    for (let o = 0; o < 72; o += 4) {
      const q = o < 68 ? o : CQA,
        l = 1 / (Math.hypot(v[q], v[q + 1], v[q + 2], v[q + 3]) || 1);
      v[q] *= l;
      v[q + 1] *= l;
      v[q + 2] *= l;
      v[q + 3] *= l;
    }
    for (let q = 68; q < NC; q++) {
      if (q === CQA) q = CME;
      v[q] *= s;
    }
    return this;
  }
}
const VA = Array.from({length: 14}, () => V3()),
  QA = Array.from({length: 10}, () => new THREE.Quaternion()),
  _mA = new THREE.Matrix4(),
  _mB = new THREE.Matrix4(),
  EX = V3(1, 0, 0),
  EY = V3(0, 1, 0),
  EZ = V3(0, 0, 1);
const baseQ = (q, y, n) => {
  const Y = VA[11].copy(y).normalize(),
    X = VA[12].copy(n).addScaledVector(Y, -n.dot(Y)).normalize();
  return q.setFromRotationMatrix(_mB.makeBasis(X, Y, VA[13].crossVectors(X, Y)));
};
// Esqueleto no espaço do soldado: orientação D e junta P de cada osso. No repouso todos têm orientação nula.
class Corpo {
  constructor() {
    this.D = REP.map(() => new THREE.Quaternion());
    this.P = REP.map(p => p.clone());
  }
  deLocais(v) {
    const {D, P} = this;
    for (const b of ORDEM_OSSO) {
      const p = PAI_OSSO[b];
      D[b].fromArray(v, b * 4);
      if (p < 0) P[b].set(v[68], v[69], v[70]).add(REP[b]);
      else {
        D[b].premultiply(D[p]);
        P[b].copy(REL[b]).applyQuaternion(D[p]).add(P[p]);
      }
    }
  }
  paraLocais(v) {
    const {D, P} = this;
    for (let b = 0; b < 17; b++) {
      const p = PAI_OSSO[b];
      QA[0].copy(D[b]);
      if (p >= 0) QA[0].premultiply(QA[1].copy(D[p]).invert());
      QA[0].toArray(v, b * 4);
    }
    v[68] = P[0].x - REP[0].x;
    v[69] = P[0].y - REP[0].y;
    v[70] = P[0].z - REP[0].z;
  }
  junta(b) {
    const p = PAI_OSSO[b];
    this.P[b].copy(REL[b]).applyQuaternion(this.D[p]).add(this.P[p]);
  }
}
// Dois segmentos da junta a até W, dobrando para o lado do polo. Grava a orientação dos dois ossos e as juntas; devolve quanto faltou alcançar.
const MEMBRO = [3, 6, 9, 11].map(a => {
  const r1 = REL[a + 1].clone(),
    r2 = a < 9 ? REL[a + 2].clone() : REL[a === 9 ? 13 : 14].clone(),
    d = r1.clone().add(r2).normalize(),
    p = a < 9 ? r1.clone().addScaledVector(d, -r1.dot(d)).normalize() : V3(0, 0, -1),
    n = V3().crossVectors(d, p);
  return {
    a,
    f: a < 9 ? a + 2 : a === 9 ? 13 : 14,
    l1: r1.length(),
    l2: r2.length(),
    q1: baseQ(new THREE.Quaternion(), r1, n).invert(),
    q2: baseQ(new THREE.Quaternion(), r2, n).invert(),
  };
});
function alcanca(c, m, W, polo) {
  const S = c.P[m.a],
    d = VA[0].subVectors(W, S),
    L = m.l1 + m.l2,
    r0 = d.length(),
    r = clamp(r0, Math.abs(m.l1 - m.l2) + 0.02, L * 0.9985);
  d.multiplyScalar(1 / (r0 || 1));
  const p = VA[1].copy(polo).addScaledVector(d, -polo.dot(d)).normalize(),
    x = (m.l1 * m.l1 - m.l2 * m.l2 + r * r) / (2 * r),
    h = Math.sqrt(Math.max(0, m.l1 * m.l1 - x * x)),
    n = VA[2].crossVectors(d, p),
    M = c.P[m.a + 1].copy(S).addScaledVector(d, x).addScaledVector(p, h),
    F = c.P[m.f].copy(S).addScaledVector(d, r);
  baseQ(c.D[m.a], VA[3].subVectors(M, S), n).multiply(m.q1);
  baseQ(c.D[m.a + 1], VA[3].subVectors(F, M), n).multiply(m.q2);
  return Math.max(0, r0 - L);
}
const MAO_BIND = ['mR', 'mL'].map(k =>
    new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().fromArray(JUN[k])).invert(),
  ),
  PUNHO = [V3(0.03, -0.012, 0.055), V3(-0.03, -0.012, 0.055)];
const QCINTO = qE(-1.15, 0.5, 0.35),
  DIR8 = ['f', 't', 'd', 'e'],
  DIRV = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]; // direita, frente
// Mortes: para onde o corpo cai no espaço dele e o espaço livre que pede.
const QUEDAS = {
  morre_tras: {x: 0, z: 1, l: 1.7},
  morre_frente: {x: 0, z: -1, l: 1.75},
  morre_esq: {x: -1, z: 0, l: 1.5},
  morre_dir: {x: 1, z: 0, l: 1.5},
  morre_joelhos: {x: 0, z: -1, l: 1.2},
  morre_voo: {x: 0, z: 1, l: 1.1},
};
const rumoDe = (x, z) => Math.atan2(-x, -z),
  rumoQ = q => Math.atan2(2 * (q.w * q.y - q.x * q.z), 1 - 2 * (q.y * q.y + q.z * q.z));

class Man {
  constructor(a) {
    this.a = a;
    this.n = -1;
    const G = () => {
      const g = new THREE.Group();
      g.matrixAutoUpdate = false;
      return g;
    };
    this.root = new THREE.Group();
    this.root.rotation.order = 'YXZ';
    this.c = new Corpo();
    this.mx = new Mistura();
    this.rm = new Mistura();
    this.sn = new Float32Array(NC);
    this.os = REP.map(G);
    this.root.add(...this.os);
    this.pele = new THREE.SkinnedMesh(corpoGeo('pith', 1), SOLD.mat[a.team]);
    this.pele.castShadow = this.pele.receiveShadow = true;
    this.pele.bind(new THREE.Skeleton(this.os, INV_OSSO), new THREE.Matrix4());
    this.root.add(this.pele);
    this.gun = new THREE.Mesh(armaTP('rifle'), matMan);
    this.pente = new THREE.Mesh(this.gun.geometry, matMan);
    for (const g of [this.gun, this.pente]) {
      g.castShadow = g.receiveShadow = true;
      g.matrixAutoUpdate = false;
      this.root.add(g);
    }
    this.pente.visible = false;
    scene.add(this.root);
    this.ph = Math.random();
    this.t0 = rnd(30);
    this.H = V3(...[0.075, -0.1, -0.35]);
    this.gp = V3();
    this.gq = new THREE.Quaternion();
    this.pes = [0, 1].map(() => ({on: false, x: 0, z: 0, r: 0, h: 0, ex: 0, ez: 0, er: 0, s: 0, ap: 0}));
    this.w4 = [1, 0, 0, 0];
    for (const [k, r, c] of [
      ['fx', 190, 15],
      ['fz', 190, 15],
      ['fy', 170, 15],
      ['hx', 130, 10],
      ['hz', 130, 10],
      ['px', 120, 15],
      ['pz', 120, 15],
      ['ag', 150, 15],
      ['kz', 300, 24],
      ['kx', 230, 18],
      ['kr', 200, 14],
    ])
      this[k] = new Mola(r, c);
    this.zera();
    if (a.team === 0) {
      this.tag = labelSprite(a.nome, TC[0].hud);
      this.tag.layers.set(1);
      scene.add(this.tag);
    }
  }
  zera() {
    Object.assign(this, {
      som: 0,
      vy: 0,
      am: 0,
      co: 0,
      tr: 0,
      cr: 0,
      pr: 0,
      ar: 0,
      hy: 0,
      sprint: 0,
      lf: 0,
      ll: 0,
      vx: 0,
      vz: 0,
      ol: 0,
      yw: this.a.yaw,
      rec: 0,
      rw: 0,
      rq: 0,
      rt: 0,
      tw: 0,
      tq: 0,
      by: 0,
      py: null,
      mov: false,
      esteira: null,
    });
    for (const k of ['fx', 'fz', 'fy', 'hx', 'hz', 'px', 'pz', 'ag', 'kz', 'kx', 'kr']) this[k].zera();
    for (const p of this.pes) {
      p.on = false;
      p.ex = p.ez = p.er = p.h = p.s = p.ap = 0;
    }
  }
  dress() {
    const a = this.a,
      id = a.wid,
      d = baixa(id);
    this.H.set(...d.f.boneco.segura);
    this.H.z += 0.07;
    this.n = -1;
    this.hat = a.cls.hat;
    this.id = id;
    this.d = d;
    a.arr = 0;
    this.reset();
    this.nivel();
    this.larg = CICLASSE[this.hat].k;
    const {hand_R, hand_L, mag, bolt} = d.piv;
    this.Gp = V3(...hand_R.em);
    this.Gq = qPunho(d.piv);
    this.E = V3(...hand_L.em);
    this.Eq = POSE[hand_L.pose];
    this.Mq = mag.avulso ? POSE.F : POSE.V;
    this.wd = bolt.mao === 'D';
    this.Bq = this.wd ? POSE.B : POSE.S;
    this.Mp = V3(...mag.pega);
    this.Bp = V3(...(bolt.pega || [0, 0, 0])).add(VA[0].set(...bolt.em));
    this.inMag = new THREE.Matrix4().compose(this.Mp, this.Mq, V3(1, 1, 1)).invert();
    this.Mg = this.Mp.clone().add(VA[0].set(...mag.em));
    this.recT = d.f.boneco.recarga; // Mp: onde a mão segura o pente; Mg: o mesmo ponto com ele encaixado
    // a mão recua no guarda-mão até o braço alcançar com folga
    const S = V3().copy(REP[6]).sub(REP[1]).sub(MEIO_OMBRO).applyAxisAngle(EY, -0.35),
      pu = PUNHO[1].clone().applyQuaternion(this.Eq),
      L = (MEMBRO[1].l1 + MEMBRO[1].l2) * 0.95;
    for (let i = 0; i < 30 && this.E.clone().add(this.H).add(pu).distanceTo(S) > L; i++) this.E.z += 0.015;
  }
  // Malha completa só de perto ou quando a luneta aproxima.
  nivel() {
    const a = this.a,
      d = a.pos.distanceTo(camera.position),
      z = P && P.ads > 0.3 && vm.cur && vm.cur.pip,
      n = DEV.lod !== 'auto' ? DEV.lod : !z && d > (this.n === 0 ? 24 : 21) ? 1 : 0;
    if (n === this.n) return;
    this.n = n;
    this.pele.geometry = corpoGeo(this.hat, n);
    this.sem = -1;
    this.vesteArma(0);
  }
  // Durante a recarga, de perto, o pente vira uma peça à parte para ir na mão.
  vesteArma(s) {
    const pt = this.n || DEV.modelos === 'antigos' ? null : armaPerto(this.id, s ? 'sem' : '');
    if (!pt) s = 0;
    if (s === this.sem) return;
    this.sem = s;
    const g = pt;
    this.gun.geometry = g || armaTP(this.id);
    this.gun.material = g ? TP.mat : matMan;
    if (s) {
      this.pente.geometry = armaPerto(this.id, 'pente');
      this.pente.material = TP.mat;
    } else this.pente.visible = false;
  }
  reset() {
    if (this.gun.parent !== this.root) {
      this.root.add(this.gun);
      this.gun.scale.setScalar(1);
    }
    this.gun.matrixAutoUpdate = false;
    this.gun.visible = true;
    this.pente.visible = false;
    this.root.quaternion.identity();
    this.root.rotation.order = 'YXZ';
    this.dead = this.cai = this.voo = null;
    this.root.visible = true;
    this.zera();
  }
  // Reação ao impacto: o tronco vai com o tiro e gira para o lado atingido, a cabeça chicoteia um instante depois, os joelhos cedem.
  flinch(d, f) {
    const c = Math.cos(this.a.yaw),
      s = Math.sin(this.a.yaw),
      r = d.x * c - d.z * s,
      b = -(d.x * s + d.z * c),
      g = Math.random() < 0.5 ? 1 : -1;
    this.fx.v -= b * f * 4.2;
    this.fz.v -= r * f * 4.2;
    this.fy.v += (-r * 2.6 + g * 0.9) * f;
    this.hx.v += b * f * 4.4;
    this.hz.v += r * f * 4;
    this.px.v += r * f * 0.55;
    this.pz.v -= b * f * 0.55;
    this.ag.v += f * 0.55;
  }

  /* ── Vivo ── */
  step(dt) {
    if (this.cai) return this.stepCai(dt);
    this.nivel();
    if (dt <= 0) return;
    const a = this.a,
      c = this.c,
      {D, P: J} = c,
      m = this.mx,
      v = m.v,
      sn = Math.sin(a.yaw),
      cs = Math.cos(a.yaw),
      vx = a.vel.x,
      vz = a.vel.z,
      sp = Math.hypot(vx, vz),
      vf = -(vx * sn + vz * cs),
      vr = vx * cs - vz * sn,
      T = G.t + this.t0,
      chao = a.ground !== false;
    // 1. estado: pesos que atravessam suavemente de um clipe a outro
    this.am = damp(this.am, clamp(sp / 1.1, 0, 1), sp > 0.3 ? 16 : 11, dt);
    if (this.am < 0.02) this.am = 0;
    this.tr = sp > 2.55 ? 1 : sp < 2.15 ? 0 : this.tr;
    this.co = damp(this.co, this.tr, 9, dt);
    this.sprint = damp(this.sprint, a.sprint && vf > 3.5 ? 1 : 0, 7, dt);
    this.cr = damp(this.cr, a.cr ? 1 : 0, 10, dt);
    this.ar = damp(this.ar, chao ? 0 : 1, chao ? 18 : 11, dt);
    if (!chao) this.vy = this.ar < 0.15 ? a.vel.y : damp(this.vy, a.vel.y, 16, dt); // ao tocar o chão a pose fica onde estava, sem voltar ao alto do pulo
    const alvo = a.vis || this.rec > 0.02 || G.t - a.tHurt < 1.5;
    this.pr = damp(this.pr, alvo ? 1 : 0, alvo ? 13 : 3.5, dt);
    const am = this.am,
      cr = this.cr,
      pr = this.pr;
    // 2. direção: o quadril vira até 28° para onde o corpo vai, o resto é passo lateral ou de costas
    const th = sp > 0.15 ? Math.atan2(vr, vf) : 0;
    this.hy = damp(this.hy, sp > 0.15 ? -0.49 * Math.sin(2 * th) * Math.min(1, am * 1.5) : 0, 10, dt);
    const fi = th + this.hy,
      set = [(1 - this.co) * (1 - cr), this.co * (1 - cr) * (1 - this.sprint), cr],
      S4 = ['and_', 'cor_', 'aga_'];
    const q4 = [
      Math.max(0, Math.cos(fi)),
      Math.max(0, -Math.cos(fi)),
      Math.max(0, Math.sin(fi)),
      Math.max(0, -Math.sin(fi)),
    ];
    if (sp > 0.15) {
      const s = 1 / (q4[0] + q4[1] + q4[2] + q4[3]);
      for (let i = 0; i < 4; i++) this.w4[i] = this.mov || am > 0.12 ? damp(this.w4[i], q4[i] * s, 16, dt) : q4[i] * s;
    }
    if (sp > 0.3 && !this.mov) {
      this.mov = true;
      if (am < 0.12) this.ph = [0.58, 0.08, 0.56, 0.06][q4.indexOf(Math.max(...q4))];
    } else if (sp < 0.12) this.mov = false; // arranca com o pé que já está livre
    m.zera();
    let px = 0,
      pz = 0;
    const w4 = this.w4;
    if (am > 0) {
      for (let s = 0; s < 3; s++)
        if (set[s] > 0.002)
          for (let i = 0; i < 4; i++)
            if (w4[i] > 0.002) {
              const k = CL[S4[s] + DIR8[i]],
                w = set[s] * w4[i];
              m.soma(k, this.ph, w * am);
              px += w * k.L * DIRV[i][0];
              pz += w * k.L * DIRV[i][1];
            }
      const w = this.co * (1 - cr) * this.sprint;
      if (w > 0.002) {
        m.soma(CL.disp, this.ph, w * am);
        pz += w * CL.disp.L;
      }
    }
    if (am < 1) {
      const r = 1 - am;
      m.soma(CL.parado, T / CL.parado.dur, r * (1 - cr) * (1 - pr));
      m.soma(CL.mira, T / CL.mira.dur, r * (1 - cr) * pr);
      m.soma(CL.agachado, T / CL.agachado.dur, r * cr);
    }
    m.fim();
    if (this.ar > 0.01) {
      const w = this.ar / (1 - this.ar + 1e-4),
        t = m.v,
        e = 1 / (1 + w);
      for (let i = 0; i < NC; i++) t[i] *= e;
      m.w = e;
      m.soma(CL.ar, clamp(0.5 - this.vy / 13, 0, 1), 1 - e);
      m.fim();
    }
    const passada = Math.hypot(px, pz) || 1;
    if (chao) this.ph = (this.ph + (sp * dt) / (passada * Math.max(am, clamp(sp / 1.1, 0.2, 1)))) % 1;
    // 3. camadas de cima: recarga e arremesso somam tronco, cabeça, arma e mão esquerda
    const re = this.rm,
      R = re.v;
    if (a.rl > 0) this.rq = a.rl;
    this.rw = damp(this.rw, a.rl > 0 ? 1 : 0, 16, dt);
    const rw = this.rw > 0.01 ? this.rw : 0;
    if (rw) {
      re.zera();
      re.soma(CL[this.recT], this.rq, 1);
      re.fim();
    } else this.rq = 0;
    if (a.arr > 0) {
      a.arr += dt / 0.62;
      this.tq = lerp(0.36, 1, Math.min(1, a.arr));
      if (a.arr >= 1) a.arr = 0;
    }
    this.tw = damp(this.tw, a.arr > 0 && a.arr < 0.93 ? 1 : 0, a.arr > 0 ? 17 : 12, dt);
    const tw = this.tw > 0.01 ? this.tw : 0;
    // 4. inclinação pela aceleração (curva, arranque, freada), olhar que antecipa a curva, mola da queda
    const ix = (vx - this.vx) / dt,
      iz = (vz - this.vz) / dt;
    this.vx = vx;
    this.vz = vz;
    this.lf = damp(this.lf, clamp(-(ix * sn + iz * cs) * 0.011, -0.13, 0.15), 6, dt);
    this.ll = damp(this.ll, clamp((ix * cs - iz * sn) * 0.013, -0.17, 0.17), 6, dt);
    const gy = wrapA(a.yaw - this.yw) / dt;
    this.yw = a.yaw;
    this.ol = damp(this.ol, clamp(gy * 0.13, -0.6, 0.6) * (1 - pr * 0.8), 7, dt);
    if (a.land > 2.5) {
      this.ag.v += a.land * 0.3;
      this.hx.v -= a.land * 0.16;
    }
    const ag = clamp(this.ag.vai(0, dt), -0.04, 0.42),
      fx = this.fx.vai(0, dt),
      fz = this.fz.vai(0, dt),
      fy = this.fy.vai(0, dt),
      hx = this.hx.vai(0, dt),
      hz = this.hz.vai(0, dt),
      bx = this.px.vai(0, dt),
      bz = this.pz.vai(0, dt);
    if (this.rec >= 1) {
      const k = 0.5 + Math.min(3.2, W[a.wid] ? W[a.wid].kick[0] : 1) * 0.5;
      this.kz.v += 0.95 * k;
      this.kx.v += 2.1 * k;
      this.kr.v += rnd(-1, 1) * 1.1 * k;
      this.rec = 0.999;
    }
    this.rec = damp(this.rec, 0, 5, dt);
    const kz = this.kz.vai(0, dt),
      kx = this.kx.vai(0, dt),
      kr = this.kr.vai(0, dt),
      pt = a.pitch;
    // 5. tronco: cada vértebra leva uma parte da mira, da inclinação e do golpe
    const hq = QA[2].setFromAxisAngle(EY, this.hy),
      lean = QA[3].setFromEuler(_e.set(-this.lf, 0, -this.ll, 'YXZ')),
      jun = (b, x, y, z, l) => {
        const p = PAI_OSSO[b];
        D[b].copy(this.mo[b]).premultiply(QA[5].setFromEuler(_e.set(x, y, z, 'YXZ')));
        if (l) D[b].premultiply(lean);
        c.junta(b);
      },
      mo = this.mo || (this.mo = REP.map(() => new THREE.Quaternion()));
    mo[0].fromArray(v, 0);
    for (const b of [15, 1, 16, 2]) {
      mo[b].fromArray(v, b * 4);
      if (rw) mo[b].multiply(QA[6].identity().slerp(QA[7].fromArray(R, b * 4), rw));
      if (tw) {
        if (b === 15) {
          re2.zera();
          re2.soma(CL.arremesso, this.tq, 1);
          re2.fim();
        }
        mo[b].multiply(QA[6].identity().slerp(QA[7].fromArray(re2.v, b * 4), tw));
      }
      mo[b].premultiply(mo[PAI_OSSO[b]]);
    }
    const baixo = (1 - pr) * (1 - this.sprint) * (1 - rw) * (1 - this.ar);
    J[0].set(v[68], v[69], v[70]).applyQuaternion(hq).add(REP[0]);
    J[0].x += bx;
    J[0].z += bz;
    J[0].y -= ag * (1 - cr * 0.5) * 0.9;
    J[0].x += Math.sin(this.ll) * J[0].y * 0.75;
    J[0].z -= Math.sin(this.lf) * J[0].y * 0.55;
    D[0].copy(mo[0]).premultiply(hq).premultiply(lean);
    jun(15, pt * 0.16 + fx * 0.35 - ag * 0.25, this.hy * 0.5 + fy * 0.4, fz * 0.35, 1);
    jun(1, pt * 0.5 + fx + kx * 0.1 - ag * 0.4, fy, fz, 1);
    QA[8].copy(lean);
    lean.slerp(QA[9].identity(), 0.6);
    jun(16, pt * 0.75 + fx * 0.6 + hx * 0.5 - ag * 0.2, this.ol * 0.45 + fy * 0.5, fz * 0.5 + hz * 0.5, 1);
    jun(2, pt * 0.95 + hx + kx * 0.05 - ag * 0.1, this.ol, hz, 1);
    lean.copy(QA[8]);
    // 6. pés: presos ao chão enquanto apoiam
    const alt = this.altura(dt, chao);
    this.passos(dt, v, hq, sp, chao, am, cr);
    // 7. arma no quadro da mira, apoiada nos ombros; braços por cinemática inversa
    const mq = QA[0].setFromEuler(
        _e.set(pt + fx * 0.5 - ag * 0.3 - this.lf * 0.3, fy * 0.6, fz * 0.5 - this.ll * 0.5, 'YXZ'),
      ),
      gp = this.gp.set(v[CARMA], v[CARMA + 1], v[CARMA + 2]),
      gq = this.gq.fromArray(v, CQA);
    if (baixo > 0.01) {
      gp.x += -0.012 * baixo;
      gp.y -= 0.045 * baixo;
      gp.z += 0.045 * baixo;
      gq.premultiply(QA[6].setFromEuler(_e.set(-0.3 * baixo, 0.25 * baixo, 0.07 * baixo, 'YXZ')));
    }
    gp.y += 0.1 * pr * (1 - this.sprint) * (1 - rw) * (W[this.id].sec ? 0.9 : 1);
    gp.x -= 0.02 * pr * (1 - rw);
    if (rw) {
      gp.x += R[CARMA] * rw;
      gp.y += R[CARMA + 1] * rw;
      gp.z += R[CARMA + 2] * rw;
      gq.multiply(QA[6].identity().slerp(QA[7].fromArray(R, CQA), rw));
    }
    if (tw) {
      const q = re2.v;
      gp.x += q[CARMA] * tw;
      gp.y += q[CARMA + 1] * tw;
      gp.z += q[CARMA + 2] * tw;
      gq.multiply(QA[6].identity().slerp(QA[7].fromArray(q, CQA), tw));
    }
    gq.premultiply(QA[6].setFromEuler(_e.set(kx * 0.55, kr * 0.25, kr * 0.5, 'YXZ')));
    gp.z += kz;
    gp.y += kx * 0.03;
    gp.add(this.H).applyQuaternion(mq).add(VA[4].copy(MEIO_OMBRO).applyQuaternion(D[1])).add(J[1]);
    gq.premultiply(mq);
    this.maos(rw, tw, R, mq);
    this.poe(a.pos.x, alt, a.pos.z, a.yaw);
    this.penteNaMao(rw, R);
    if (this.tag) {
      this.tag.visible = G.estado === 'jogo';
      this.tag.position.set(a.pos.x, a.pos.y + 2.15 - cr * 0.35, a.pos.z);
      this.tag.material.opacity = clamp(1.15 - a.pos.distanceTo(camera.position) / 60, 0.25, 0.95);
    }
  }
  // O corpo sobe degrau em rampa, sem pular: o desenho acompanha a posição real com até 30 cm de atraso.
  altura(dt, chao) {
    const y = this.a.pos.y;
    if (this.py === null || !chao) return (this.py = y);
    this.py = clamp(damp(this.py, y, 16, dt), y - 0.3, y + 0.3);
    return this.py;
  }
  passos(dt, v, hq, sp, chao, am, cr) {
    const a = this.a,
      c = this.c,
      {D, P: J} = c,
      cy = Math.cos(a.yaw),
      sy = Math.sin(a.yaw),
      perto = !this.n && chao,
      rx = a.pos.x,
      rz = a.pos.z,
      ry = this.py === null ? a.pos.y : this.py,
      parado = sp < 0.35;
    let cai = 0,
      falta = 0,
      outro = this.pes[0].s > 0 || this.pes[1].s > 0;
    for (let i = 0; i < 2; i++) {
      const p = this.pes[i],
        k = CPE + i * 3,
        cx = i ? 11 : 9,
        F = p.q || (p.q = new THREE.Quaternion()),
        po = p.p || (p.p = V3()),
        T = p.t || (p.t = V3());
      QA[6].fromArray(v, 0).multiply(QA[7].fromArray(v, cx * 4));
      po.set(0, 0, -1).applyQuaternion(QA[6]).applyQuaternion(hq);
      F.copy(QA[6])
        .multiply(QA[7].fromArray(v, (cx + 1) * 4))
        .multiply(QA[7].fromArray(v, (13 + i) * 4))
        .premultiply(hq);
      const W0 = T.set(v[k], v[k + 1], v[k + 2]).applyQuaternion(hq),
        B = VA[5].copy(BOLA).applyQuaternion(F),
        bx = W0.x + B.x,
        bz = W0.z + B.z,
        wx = rx + bx * cy + bz * sy,
        wz = rz - bx * sy + bz * cy,
        r = rumoQ(F) + a.yaw,
        toca = chao && v[CAP + i] > 0.5 && this.ar < 0.35;
      if (this.esteira && p.on) {
        p.x -= this.esteira.x * dt;
        p.z -= this.esteira.z * dt;
      }
      if (p.s > 0) {
        // passinho: parado, o pé que ficou torto ou longe se reposiciona
        p.s += dt / 0.27;
        const u = suave(Math.min(1, p.s)),
          e = 1 - u;
        p.ex = (p.x - wx) * e;
        p.ez = (p.z - wz) * e;
        p.er = wrapA(p.r - r) * e;
        if (p.s >= 1 || !parado) {
          p.s = 0;
          outro = false;
          if (parado) {
            p.x = wx;
            p.z = wz;
            p.r = r;
            p.on = true;
            this.pisou(p, 0.5);
          } else p.on = false;
        }
      } else if (toca) {
        if (!p.on) {
          p.on = true;
          p.x = wx + p.ex;
          p.z = wz + p.ez;
          p.r = r + p.er;
          p.gy = perto ? ry + this.degrau(p.x, p.z, ry) : null;
          if (!parado) this.pisou(p, 1);
        }
        p.hc = p.gy === null ? 0 : clamp(p.gy - ry, -0.34, 0.42);
        p.ex = p.x - wx;
        p.ez = p.z - wz;
        p.er = wrapA(p.r - r);
        const e = Math.hypot(p.ex, p.ez);
        if (parado) {
          if (!outro && ((e > 0.1 && this.pes[1 - i].on) || Math.abs(p.er) > 0.62)) {
            const o = this.pes[1 - i],
              eo = Math.hypot(o.ex, o.ez) + Math.abs(o.er) * 0.2;
            if (!o.on || eo <= e + Math.abs(p.er) * 0.2 + 1e-4 || i) {
              p.s = 1e-4;
              outro = true;
            }
          }
          if (e > 0.5) p.on = false;
        } else if (e > 0.3 || Math.abs(p.er) > 0.9) p.on = false;
      } else p.on = false;
      if (!p.on && !(p.s > 0)) {
        const e = Math.exp(-12 * dt);
        p.ex *= e;
        p.ez *= e;
        p.er *= e;
      }
      const ba = p.s > 0 ? Math.sin(Math.PI * Math.min(1, p.s)) : 0;
      if (p.er) {
        QA[6].setFromAxisAngle(EY, p.er);
        W0.sub(B2.set(bx, 0, bz))
          .applyQuaternion(QA[6])
          .add(B2);
        F.premultiply(QA[6]);
        po.applyQuaternion(QA[7].setFromAxisAngle(EY, p.er * 0.5));
      }
      W0.x += p.ex * cy - p.ez * sy;
      W0.z += p.ex * sy + p.ez * cy;
      W0.y += ba * 0.075;
      if (ba) {
        F.multiply(QA[6].setFromAxisAngle(EX, -ba * 0.35));
      }
      const livre = p.on ? 0 : this.n ? 0 : this.piso(rx + bx * cy + bz * sy + p.ex, rz - bx * sy + bz * cy + p.ez, ry),
        sobe = p.on ? p.hc || 0 : chao && perto && sp > 0.3 && livre > -1 ? clamp(livre, -0.34, 0.42) : 0;
      p.h = damp(p.h, sobe, p.on ? 26 : 14, dt);
      W0.y += p.h;
      if (p.on || parado) cai = Math.min(cai, p.h);
      // a sola nunca passa do piso: no salto, na queda e no pouso o pé para nele e é o joelho que dobra
      let baixo = 9;
      for (const q of SOLA) baixo = Math.min(baixo, B2.copy(q).applyQuaternion(F).y);
      baixo += W0.y;
      const chaoPe = p.on ? p.hc || 0 : this.n && !chao ? -a.pos.y + this.chao0(a) : livre;
      if (chaoPe > -1 && baixo < chaoPe) W0.y += chaoPe - baixo;
    }
    this.by = damp(this.by, cai * 0.92, 12, dt);
    J[0].y += this.by;
    for (let i = 0; i < 2; i++) {
      const m = MEMBRO[2 + i];
      c.junta(m.a);
      const S = J[m.a],
        T = this.pes[i].t,
        L = (m.l1 + m.l2) * 0.9975,
        dx = T.x - S.x,
        dz = T.z - S.z,
        h2 = L * L - dx * dx - dz * dz;
      if (h2 > 0) falta = Math.max(falta, S.y - T.y - Math.sqrt(h2));
    }
    if (falta > 0) J[0].y -= Math.min(falta, 0.14); // perna não estica: o quadril desce
    for (const b of [15, 1, 16, 2]) c.junta(b);
    for (let i = 0; i < 2; i++) {
      const m = MEMBRO[2 + i],
        p = this.pes[i];
      c.junta(m.a);
      alcanca(c, m, p.t, p.p);
      D[m.f].copy(p.q);
    }
    c.junta(3);
    c.junta(6);
  }
  degrau(x, z, y) {
    const d = ray(x, y + 0.55, z, 0, -1, 0, 1.15);
    return d >= 1.15 ? 0 : clamp(0.55 - d, -0.34, 0.42);
  }
  piso(x, z, y) {
    const d = ray(x, y + 0.55, z, 0, -1, 0, 1.6);
    return d >= 1.6 || d < 0.13 ? -9 : 0.55 - d;
  } // altura do piso em relação ao corpo; −9 se não há nada perto ou se ali é parede
  chao0(a) {
    const d = ray(a.pos.x, a.pos.y + 0.55, a.pos.z, 0, -1, 0, 1.6);
    return d >= 1.6 ? -99 : a.pos.y + 0.55 - d;
  }
  pisou(p, f) {
    this.som = f;
  }
  maos(rw, tw, R, mq) {
    const c = this.c,
      {D, P: J} = c,
      gp = this.gp,
      gq = this.gq,
      H = VA[6],
      q = QA[1],
      wd = this.wd,
      wf = rw * R[CME + 3],
      polo = VA[8];
    // direita: no punho, ou no ferrolho quando ele fica deste lado
    H.copy(this.Gp);
    q.copy(this.Gq);
    if (wd && wf > 0.01) {
      const k = suave(clamp(wf, 0, 1));
      H.lerp(VA[7].copy(this.Bp).add(VA[9].set(0, 0, R[CME + 6] * rw)), k);
      q.slerp(this.Bq, k);
    }
    H.applyQuaternion(gq).add(gp);
    q.premultiply(gq);
    H.add(VA[7].copy(PUNHO[0]).applyQuaternion(q));
    alcanca(c, MEMBRO[0], H, polo.set(0.62, -1, 0.22).applyQuaternion(mq));
    D[5].copy(q).multiply(MAO_BIND[0]);
    // esquerda: média das âncoras pelo peso que o clipe dá a cada uma
    let g = 1,
      pe = 0,
      ci = 0,
      fe = 0;
    if (rw) {
      pe = R[CME + 1] * rw;
      ci = R[CME + 2] * rw;
      fe = wd ? 0 : wf;
      g = Math.max(0, 1 - pe - ci - fe);
    }
    H.set(0, 0, 0);
    let qx = 0,
      qy = 0,
      qz = 0,
      qw = 0;
    const mais = (p, k, w) => {
      if (w < 0.002) return;
      H.addScaledVector(p, w);
      const s = k.x * qx + k.y * qy + k.z * qz + k.w * qw < 0 ? -w : w;
      qx += k.x * s;
      qy += k.y * s;
      qz += k.z * s;
      qw += k.w * s;
    };
    mais(VA[7].copy(this.E).applyQuaternion(gq).add(gp), QA[6].copy(this.Eq).premultiply(gq), g);
    mais(VA[7].copy(this.Mg).applyQuaternion(gq).add(gp), QA[6].copy(this.Mq).premultiply(gq), pe);
    mais(VA[7].copy(this.Bp).applyQuaternion(gq).add(gp), QA[6].copy(this.Bq).premultiply(gq), fe);
    mais(VA[7].set(-0.2, -0.02, -0.16).applyQuaternion(D[15]).add(J[15]), QA[6].copy(QCINTO).premultiply(D[15]), ci);
    if (rw)
      H.add(
        VA[7]
          .set(R[CME + 4], R[CME + 5], wd ? R[CME + 6] * (1 - R[CME + 3]) : R[CME + 6])
          .applyQuaternion(gq)
          .multiplyScalar(rw),
      );
    q.set(qx, qy, qz, qw).normalize();
    (this.Hq || (this.Hq = new THREE.Quaternion())).copy(q);
    H.add(VA[7].copy(PUNHO[1]).applyQuaternion(q));
    alcanca(c, MEMBRO[1], H, polo.set(-0.55, -1, 0.15).applyQuaternion(mq));
    D[8].copy(q).multiply(MAO_BIND[1]);
    (this.Hp || (this.Hp = V3())).copy(J[8]).sub(VA[7].copy(PUNHO[1]).applyQuaternion(q));
    if (tw) {
      const t = re2.v,
        k = suave(tw) * (1 - t[CME]);
      QA[6].fromArray(t, 24).premultiply(D[1]);
      QA[7].fromArray(t, 28).premultiply(QA[6]);
      QA[8].fromArray(t, 32).premultiply(QA[7]);
      D[6].slerp(QA[6], k);
      D[7].slerp(QA[7], k);
      D[8].slerp(QA[8], k);
      c.junta(7);
      c.junta(8);
    }
  }
  penteNaMao(rw, R) {
    const s = rw > 0.25 && !this.n ? 1 : 0;
    this.vesteArma(s);
    if (!this.sem) return;
    const e = Math.round(R[CME + 7]);
    this.pente.visible = e < 2;
    if (e === 1) this.pente.matrix.compose(this.Hp, this.Hq, VA[9].set(1, 1, 1)).multiply(this.inMag);
    else this.pente.matrix.copy(this.gun.matrix);
  }
  poe(x, y, z, yaw) {
    const r = this.root;
    r.position.set(x, y, z);
    r.rotation.set(0, yaw, 0);
    this.ossos();
    this.gun.matrix.compose(this.gp, this.gq, VA[9].set(1, 1, 1));
  }
  ossos() {
    const {D, P: J} = this.c,
      k = this.larg || 1;
    for (let b = 0; b < 17; b++) {
      const o = this.os[b];
      o.matrix.compose(J[b], D[b], b === 1 || b === 15 ? VA[9].set(k, 1, k) : VA[9].set(1, 1, 1));
    }
  }

  /* ── Morto ── escolhe a queda pelo lado do tiro e pelo espaço que há em volta */
  die(dir, big) {
    if (this.tag) this.tag.visible = false;
    const a = this.a,
      h = Math.hypot(dir.x, dir.z),
      d = h > 0.1 ? V3(dir.x / h, 0, dir.z / h) : dirOf(a.yaw + PI, 0),
      sn = Math.sin(a.yaw),
      cs = Math.cos(a.yaw),
      f = -(d.x * sn + d.z * cs),
      r = d.x * cs - d.z * sn,
      lado = r > 0 ? 'morre_dir' : 'morre_esq',
      ar = big || a.ground === false,
      u = Math.random(),
      corre = -(a.vel.x * sn + a.vel.z * cs) > 3;
    const L = ar
      ? [f > 0.45 ? 'morre_frente' : 'morre_voo']
      : f < -0.5
        ? u < 0.58 && !corre
          ? ['morre_tras', 'morre_joelhos', lado]
          : ['morre_joelhos', 'morre_tras', lado]
        : f > 0.5
          ? u < 0.75
            ? ['morre_frente', 'morre_joelhos']
            : ['morre_joelhos', 'morre_frente']
          : [lado, 'morre_joelhos', 'morre_tras'];
    this.tomba(
      DEV.queda ||
        L.find(k => this.cabe(k, d) > QUEDAS[k].l) ||
        L.sort((x, y) => this.cabe(y, d) - QUEDAS[y].l - this.cabe(x, d) + QUEDAS[x].l)[0],
      d,
      big,
      ar,
    );
  }
  giroDe(k, d) {
    const a = this.a,
      q = QUEDAS[k],
      w = (k === 'morre_joelhos' ? rumoDe(-d.x, -d.z) : rumoDe(d.x, d.z) - rumoDe(q.x, q.z)) - a.yaw;
    return k === 'morre_joelhos'
      ? clamp(wrapA(w), -0.5, 0.5) * 0.6
      : clamp(wrapA(w), -0.8, 0.8) * (k === 'morre_voo' ? 1 : 0.85);
  }
  cabe(k, d) {
    const a = this.a,
      q = QUEDAS[k],
      y = a.yaw + this.giroDe(k, d),
      c = Math.cos(y),
      s = Math.sin(y),
      x = q.x * c + q.z * s,
      z = -q.x * s + q.z * c;
    return Math.min(
      ray(a.pos.x, a.pos.y + 0.4, a.pos.z, x, 0, z, 2.2),
      ray(a.pos.x, a.pos.y + 1.05, a.pos.z, x, 0, z, 2.2),
    );
  }
  tomba(k, d, big, ar) {
    const a = this.a,
      cl = CL[k],
      q = QUEDAS[k],
      gi = this.giroDe(k, d),
      y = a.yaw + gi,
      c = Math.cos(y),
      s = Math.sin(y),
      no = (x, z) => [x * c + z * s, -x * s + z * c];
    this.c.paraLocais(this.sn);
    this.pente.visible = false;
    this.vesteArma(0);
    const sob = Math.max(0, q.l - this.cabe(k, d)),
      [fx, fz] = no(q.x, q.z);
    this.cai = {
      t: 0,
      k,
      cl,
      d,
      y0: a.yaw,
      gi,
      p: V3(a.pos.x, this.py === null ? a.pos.y : this.py, a.pos.z),
      v: V3(a.vel.x, 0, a.vel.z).multiplyScalar(ar ? 0 : 0.6),
      rx: -fx * Math.min(0.55, sob),
      rz: -fz * Math.min(0.55, sob),
      ch: 0,
      jo: 0,
      ri: 1,
      no,
      inc: 0,
      hA: 0,
    };
    if (ar) {
      this.voo = big
        ? V3(d.x * 4.4, 3.6, d.z * 4.4)
        : V3(d.x * 1.6 + a.vel.x * 0.7, Math.min(1, a.vel.y), d.z * 1.6 + a.vel.z * 0.7);
      const C = this.cai,
        h = Math.max(0, 0.1 + a.pos.y - (a.pos.y + 0.6 - ray(a.pos.x, a.pos.y + 0.6, a.pos.z, 0, -1, 0, 9))),
        vy = this.voo.y;
      C.ri = clamp(cl.pouso / Math.max(0.12, (vy + Math.sqrt(vy * vy + 30 * h)) / 15), 0.6, 2.6);
    } else this.assenta();
    this.solta = ar ? 0.05 : 0.13;
    this.gMao = new THREE.Matrix4()
      .compose(this.c.P[5], this.c.D[5], V3(1, 1, 1))
      .invert()
      .multiply(this.gun.matrix);
    this.dt = 0;
    this.dead = null;
  }
  // Inclina a queda para o chão que existe entre o quadril e a cabeça (rampa, degrau, meio-fio).
  assenta() {
    const C = this.cai,
      f = C.cl.fim,
      [ax, az] = C.no(f.q.x, f.q.z),
      [bx, bz] = C.no(f.c.x, f.c.z),
      p = C.p,
      al = (x, z) => {
        const d = ray(p.x + C.rx + x, p.y + 0.7, p.z + C.rz + z, 0, -1, 0, 1.6);
        return d >= 1.6 ? -0.3 : 0.7 - d;
      },
      hA = al(ax, az),
      hB = al(bx, bz),
      l = Math.hypot(bx - ax, bz - az);
    C.hA = hA;
    C.inc = l > 0.2 ? clamp(Math.atan2(hB - hA, l), -0.42, 0.42) : 0;
    C.ex = V3(-(bz - az) / l, 0, (bx - ax) / l);
    C.pv = V3(ax, 0, az);
  }
  stepCai(dt) {
    const C = this.cai,
      r = this.root,
      cl = C.cl,
      m = this.mx,
      v = this.voo,
      c = this.c;
    this.nivel();
    this.dt += dt;
    const ant = C.t;
    C.t += dt * (v && !C.ch ? C.ri : 1);
    if (v && !C.ch) C.t = Math.min(C.t, cl.pouso - 0.03);
    const t = C.t,
      p = C.p;
    if (v) {
      v.y -= 15 * dt;
      const n = VA[4].copy(v).normalize(),
        l = v.length() * dt,
        h = ray(p.x, p.y + 0.35, p.z, n.x, n.y, n.z, l + 0.3);
      if (HIT.c && h < l + 0.3) {
        const vn = v.x * HIT.nx + v.y * HIT.ny + v.z * HIT.nz;
        if (vn < 0) {
          v.x -= 1.2 * vn * HIT.nx;
          v.y -= 1.2 * vn * HIT.ny;
          v.z -= 1.2 * vn * HIT.nz;
        }
        if (HIT.ny > 0.5) {
          v.x *= 0.55;
          v.z *= 0.55;
          if (!C.ch) this.pousa();
        }
      } else p.addScaledVector(v, dt);
      const ch = p.y + 0.6 - ray(p.x, p.y + 0.6, p.z, 0, -1, 0, 9);
      if (p.y <= ch) {
        p.y = ch;
        if (v.y < 0) {
          const e = Math.exp(-7 * dt);
          v.set(v.x * e, 0, v.z * e);
          if (!C.ch) this.pousa();
        }
      }
    } else {
      const e = Math.exp(-7 * dt);
      C.v.multiplyScalar(e);
      if (C.v.lengthSq() > 1e-4) {
        const l = C.v.length() * dt,
          n = VA[4].copy(C.v).normalize();
        if (ray(p.x, p.y + 0.5, p.z, n.x, 0, n.z, l + 0.4) > l + 0.39) p.addScaledVector(C.v, dt);
      }
    }
    m.zera();
    m.soma(cl, t / cl.dur, 1);
    m.fim();
    const k = 1 - suave(clamp(this.dt / 0.17, 0, 1)),
      q = m.v;
    if (k > 0) {
      for (let b = 0; b < 68; b += 4) {
        QA[6].fromArray(q, b).slerp(QA[7].fromArray(this.sn, b), k).toArray(q, b);
      }
      for (let i = 68; i < 71; i++) q[i] = lerp(q[i], this.sn[i], k);
    }
    c.deLocais(q);
    this.ossos();
    const u = suave(clamp(t / (cl.pouso * 0.85), 0, 1)),
      y = C.y0 + C.gi * (v ? Math.min(1, t / cl.pouso) : u);
    r.rotation.order = 'YXZ';
    r.quaternion.setFromAxisAngle(EY, y);
    r.position.set(p.x + C.rx * u, p.y, p.z + C.rz * u);
    if (C.ex && (C.inc || C.hA)) {
      const w = u * u;
      QA[6].setFromAxisAngle(C.ex, -C.inc * w);
      r.quaternion.premultiply(QA[6]);
      const pv = VA[5].copy(C.pv);
      r.position.add(VA[6].copy(pv).sub(pv.applyQuaternion(QA[6])));
      r.position.y += C.hA * w;
    }
    if (this.dt > 4) r.position.y -= (this.dt - 4) * 0.5; // fica no chão e depois some
    if (!this.dead) {
      this.gun.matrix.compose(c.P[5], c.D[5], VA[9].set(1, 1, 1)).multiply(this.gMao);
      if (this.dt > this.solta) this.larga();
    } else this.stepDead(dt);
    const bt = VA[7].copy(c.P[1]).applyQuaternion(r.quaternion).add(r.position);
    if (this.dt < 1.9 && Math.random() < dt * 22)
      PN.emit(
        bt.x,
        bt.y + 0.1,
        bt.z,
        rnd(-0.5, 0.5),
        rnd(0.6, 1.5),
        rnd(-0.5, 0.5),
        0.9,
        0.1,
        0.8,
        0xe9e2d4,
        0.45,
        -0.3,
        1,
      );
    if (C.k === 'morre_joelhos' && !C.jo && t > 0.5) {
      C.jo = 1;
      snd('land', r.position, 0.35);
    }
    if (!C.ch && !v && t >= cl.pouso) {
      C.ch = 1;
      this.baque(bt);
    }
  }
  pousa() {
    const C = this.cai;
    C.ch = 1;
    C.t = Math.max(C.t, C.cl.pouso - 0.03);
    this.assenta();
    C.hA = clamp(C.hA, -0.1, 0.1);
    this.baque(VA[7].copy(this.c.P[1]).applyQuaternion(this.root.quaternion).add(C.p));
  }
  baque(b) {
    const p = this.root.position,
      y = p.y + 0.15;
    snd('quica', p, 0.8);
    steam(b.x, y, b.z, 5, 0.6);
    gears(V3(b.x, y + 0.1, b.z), 4, 2.4);
  }
  larga() {
    const g = this.gun,
      d = this.cai.d;
    this.root.updateMatrixWorld(true);
    scene.attach(g);
    g.matrixAutoUpdate = true;
    this.dead = {
      m: g,
      v: V3(d.x * 1.6 + rnd(-0.8, 0.8), rnd(1.1, 2.2), d.z * 1.6 + rnd(-0.8, 0.8)),
      w: V3(rnd(-5, 5), rnd(-4, 4), rnd(-5, 5)),
      r: 0.05,
    };
  }
  // Arma solta no chão.
  stepDead(dt) {
    const d = this.dead,
      p = d.m.position;
    if (this.dt > 4) d.m.scale.setScalar(Math.max(0.001, 1 - (this.dt - 4) * 2));
    if (d.fim) {
      if (d.q1) {
        d.k = Math.min(1, d.k + dt * 6);
        d.m.quaternion.slerpQuaternions(d.q0, d.q1, suave(d.k));
        if (d.k >= 1) d.q1 = null;
      }
      return;
    }
    d.v.y -= 15 * dt;
    const l = d.v.length() * dt;
    if (l > 1e-4) {
      const n = d.v.clone().normalize(),
        h = ray(p.x, p.y, p.z, n.x, n.y, n.z, l + d.r);
      if (HIT.c && h < l + d.r) {
        const vn = d.v.x * HIT.nx + d.v.y * HIT.ny + d.v.z * HIT.nz;
        if (vn < 0) {
          d.v.x -= 1.3 * vn * HIT.nx;
          d.v.y -= 1.3 * vn * HIT.ny;
          d.v.z -= 1.3 * vn * HIT.nz;
        }
        d.v.multiplyScalar(0.6);
        d.w.multiplyScalar(0.5);
        if (HIT.ny > 0.5 && d.v.length() < 0.9) d.fim = 1;
      } else p.addScaledVector(d.v, dt);
    }
    d.m.quaternion.premultiply(_q.setFromEuler(_e.set(d.w.x * dt, d.w.y * dt, d.w.z * dt)));
    if (d.fim) {
      d.q0 = d.m.quaternion.clone();
      d.q1 = qE(0, rumoQ(d.m.quaternion), 0).multiply(qE(0, 0, (PI / 2) * 0.96));
      d.k = 0;
    }
  }
  muzzle(out) {
    const d = this.d;
    this.root.updateMatrix();
    return out
      .set(...d.piv.muzzle.em)
      .applyMatrix4(this.gun.matrix)
      .applyMatrix4(this.root.matrix);
  }
}
const B2 = V3(),
  re2 = new Mistura();
