// Camadas de movimento somadas: a pose da arma a cada quadro.
import * as THREE from 'three';
import {clamp, damp, lerp, PI, suave, TAU, V3} from '../nucleo/util.ts';
import {rnd} from '../nucleo/acaso.ts';
import {_m4, _qm, _up, _v1, _v2, _v3, EIXO_X} from '../nucleo/rascunho.ts';
import {G, mouse, P} from '../regras/estado.ts';
import {SUN} from '../regras/medidas.ts';
import {ray} from '../regras/colisao.ts';
import {arma, W0} from '../regras/arma-na-mao.ts';
import {camera, vmCam} from '../render/cena.js';
import {cubica, kf, tangente} from '../armas/quadros-chave.js';
import {CARGA0, CARGA1, DEDO0, DEDOS, MANIVELA, POSE} from '../armas/trilhas.js';
import {giroInv, tempoL} from '../armas/reticulas.js';
import {luzS} from '../armas/luneta.js';
import {vm} from './vm.js';
import {arrG, vmFlash, vmL, vmSun, wrG} from './vista.js';
import {luzMao} from './luz.js';
import {stepCapsulas} from './capsulas.js';
import {hud} from '../ui/hud.js';

/* A pose da arma é a soma de camadas independentes. Cada uma recebe o contexto do quadro (c) e escreve só no próprio vetor q = [x, y, z, rx, ry, rz]; nenhuma lê o resultado das outras.
   Para olhar uma de cada vez, vm.mudas = new Set(['coice', 'passo'...]) cala as que estiverem na lista. */
export const trilha = v => (v.tri && v.tri.um && P.rl > 0 ? v.tri[['ini', 'laco', 'fim'][P.rf]] : v.tri);

const _g = [],
  _m = [],
  _b = [],
  _c = [],
  _k = [],
  OMBRO = [V3(-0.36, -0.5, 0.02), V3(0.32, -0.5, 0.16)],
  BAIXO = V3(-0.2, -0.6, -0.52),
  ZP = V3(0, 0, 1);

// Onde a mão se prende, em coordenadas da arma. k: 0 repouso (pivot_hand_*), 1 pente, 2 ferrolho, 3 canos.
function ancora(v, s, k, o) {
  const V = v.f.pivos,
    N = v.piv;
  if (k === 1) return o.set(...V.mag.pega).applyMatrix4(N.mag.matrix);
  if (k === 2) return o.set(...V.bolt.pega).applyMatrix4(N.bolt.matrix);
  o.set(...(s > 0 ? V.hand_R : V.hand_L).em);
  return k === 3 ? o.sub(N.hinge.position).applyMatrix4(N.hinge.matrix) : o;
}

// Mão na trilha: posição, giro e dedos passam pelos quadros sem parar; quando a trilha muda no meio (recarga cancelada, arma trocada), ela parte de onde estava.
const _p = [V3(), V3(), V3(), V3()],
  _o = [0, 0, 0, 0].map(() => new THREE.Quaternion());

function poeMao(T, t, v, s, mao, br, fonte, dt) {
  let i = 0;
  const n = T.length;
  while (i < n - 2 && t > T[i + 1][0]) i++;
  const K = [T[Math.max(0, i - 1)], T[i], T[i + 1], T[Math.min(n - 1, i + 2)]],
    h = K[2][0] - K[1][0],
    k = h > 0 ? clamp((t - K[1][0]) / h, 0, 1) : 0,
    pri = i === 0,
    ult = i + 2 > n - 1;
  for (let j = 0; j < 4; j++) {
    ancora(v, s, K[j][1], _p[j]).add(_v3.set(K[j][2], K[j][3], K[j][4]));
    _o[j].copy(K[j][5] === 'G' ? v.qG : POSE[K[j][5]]);
    if (j && _o[j].dot(_o[j - 1]) < 0) _o[j].set(-_o[j].x, -_o[j].y, -_o[j].z, -_o[j].w);
  }
  const c = (a, b, d, e) =>
    cubica(
      b,
      d,
      pri ? 0 : tangente(K[0][0], K[1][0], K[2][0], a, b, d),
      ult ? 0 : tangente(K[1][0], K[2][0], K[3][0], b, d, e),
      h,
      k,
    );
  for (const e of ['x', 'y', 'z']) mao.position[e] = c(_p[0][e], _p[1][e], _p[2][e], _p[3][e]);
  const q = _qm
    .set(
      c(_o[0].x, _o[1].x, _o[2].x, _o[3].x),
      c(_o[0].y, _o[1].y, _o[2].y, _o[3].y),
      c(_o[0].z, _o[1].z, _o[2].z, _o[3].z),
      c(_o[0].w, _o[1].w, _o[2].w, _o[3].w),
    )
    .normalize();
  mao.quaternion.copy(q);
  const m =
    mao.mem ||
    (mao.mem = {
      n: -9,
      f: '',
      b: 0,
      p: V3(),
      q: new THREE.Quaternion(),
      up: V3(),
      uq: new THREE.Quaternion(),
      d: [0, 0, 0, 0],
    });
  if (m.f !== fonte) {
    m.f = fonte;
    if (m.n === vm.n - 1) {
      m.b = 1;
      m.p.copy(m.up);
      m.q.copy(m.uq);
    } else m.b = 0;
  }
  if (m.b > 0) {
    m.b = Math.max(0, m.b - dt / 0.14);
    const e = suave(m.b);
    mao.position.lerp(m.p, e);
    mao.quaternion.slerp(m.q, e);
  }
  m.n = vm.n;
  m.up.copy(mao.position);
  m.uq.copy(mao.quaternion);
  const fe = c(K[0][6], K[1][6], K[2][6], K[3][6]),
    e = suave(k),
    A = DEDOS[K[1][5]] || DEDO0,
    B = DEDOS[K[2][5]] || DEDO0,
    I = mao.morphTargetInfluences,
    D = [
      1 - fe,
      s > 0 && K[1][5] === 'G' && K[2][5] === 'G' ? vm.ind * fe : 0,
      lerp(A[0], B[0], e) * fe,
      lerp(A[1], B[1], e) * fe,
    ];
  for (let j = 0; j < I.length; j++) {
    m.d[j] = damp(m.d[j], D[j], j === 1 ? 60 : 32, dt);
    I[j] = m.d[j];
  }
  br.position
    .set(s * 0.03, -0.012, 0.055)
    .applyQuaternion(mao.quaternion)
    .add(mao.position);
  const ba = q => (q === 'F' || q === 'N' ? 1 : 0),
    f = s < 0 ? lerp(ba(K[1][5]), ba(K[2][5]), e) : 0;
  _v1
    .copy(OMBRO[s > 0 ? 1 : 0])
    .lerp(v.tri.cot || BAIXO, f)
    .applyMatrix4(_m4)
    .sub(br.position)
    .normalize();
  br.quaternion.setFromUnitVectors(ZP, _v1);
}

// Curso do ferrolho num tiro. b cai de 1 a −1: abre de 1 a .74, a mola o fecha acelerando até 0, ele bate e quica uma vez.
const curso = b =>
  b > 0.74
    ? suave((1 - b) / 0.26)
    : b > 0
      ? 1 - (1 - b / 0.74) ** 2
      : b > -0.55
        ? 0.075 * Math.sin((-b / 0.55) * PI)
        : 0;

// Subida ao mirar: sai de leve, chega rápido, passa do ponto em s e assenta. Vale exatamente 0 e 1 nas pontas; na descida a mesma curva vira uma pequena antecipação.
const curvaMira = (t, s) => suave(1 - (1 - t) ** 1.5) + s * Math.sin(clamp((t - 0.5) * 2, 0, 1) * PI) ** 2;

const GOLPES = [
  [
    [0, 0.4, -0.3, -0.22, 0.5, -1, -0.5],
    [0.2, 0.38, 0.02, -0.34, 0.3, -1.1, -0.7],
    [0.42, -0.04, -0.05, -0.52, -0.1, 0.5, 0.7],
    [0.6, -0.3, -0.12, -0.4, -0.2, 1.1, 1],
    [1, -0.36, -0.6, -0.2, -0.2, 1.3, 1],
  ],
  [
    [0, 0.24, -0.4, -0.2, 0.2, -0.1, 0],
    [0.2, 0.2, 0.16, -0.26, 0.75, -0.1, -0.1],
    [0.42, 0.06, -0.1, -0.5, -1.1, 0.1, 0.1],
    [0.6, 0.04, -0.24, -0.44, -1.5, 0.1, 0.1],
    [1, 0.1, -0.7, -0.2, -1.6, 0.1, 0],
  ],
];

const ARREMESSO = [
  [0, -0.3, -0.5, -0.3, 0.2, 0.2, 0.2, 1],
  [0.22, -0.17, -0.17, -0.4, 0.15, 0.25, 0.15, 1],
  [0.32, -0.16, -0.15, -0.39, 0.2, 0.2, 0.1, 1],
  [0.5, -0.26, -0.04, -0.18, 1.15, 0.1, 0.25, 1],
  [0.63, -0.1, 0.01, -0.56, -0.6, 0, 0.05, 0.1],
  [0.76, -0.05, -0.17, -0.54, -1.15, -0.1, -0.1, 0],
  [1, -0.16, -0.6, -0.34, -1.2, 0, 0, 0.3],
];

const C = {},
  _q6 = [0, 0, 0, 0, 0, 0],
  _s6 = [0, 0, 0, 0, 0, 0],
  _a6 = [0, 0, 0, 0, 0, 0],
  LARGADA = 0.58,
  SUBIDA = 0.42; // LARGADA, SUBIDA: P.sw em que a arma antiga começa a descer e a nova a subir

function contexto(dt, w, a, mv) {
  const v = vm.cur,
    f = v.f,
    me = f.maquina,
    ad = suave(P.ads),
    T = trilha(v),
    rec = P.rl > 0;
  const SQ = !me && P.tro < 0 && P.sw > 0 && P.sw <= SUBIDA && !rec ? v.saq : null,
    IN = P.ins > 0 && !me ? v.insp : null;
  let des = 0;
  if (P.tro >= 0) des = suave(clamp((LARGADA - P.sw) / 0.16, 0, 1));
  else if (P.sw > 0) {
    const k = clamp(1 - P.sw / SUBIDA, 0, 1) - 1;
    des = -(2.1 * k * k * k + 1.1 * k * k);
  } // 0 na mão, 1 guardada
  const run = vm.run * (1 - ad),
    cg = a.cg === undefined ? 1 : a.cg;
  return Object.assign(C, {
    dt,
    w,
    a,
    v,
    f,
    V: f.pivos,
    N: v.piv,
    me,
    ad,
    hip: 1 - ad,
    va: curvaMira(P.ads, f.mira.salto),
    arco: Math.sin(P.ads * PI) ** 2,
    sec: w.sec,
    T,
    CI: f.ciclo,
    rec,
    tr: rec ? P.rl * P.rv : 0,
    IN,
    SQ,
    EX: IN || SQ,
    tx: IN ? P.ins : SQ ? 1 - P.sw / SUBIDA : 0,
    des,
    run,
    mv,
    B: clamp(mv / 6, 0, 1) * (1 - ad * 0.93) * (P.ground ? 1 : 0.15),
    vl: P.vel.x * Math.cos(P.yaw) - P.vel.z * Math.sin(P.yaw),
    vp: -P.vel.x * Math.sin(P.yaw) - P.vel.z * Math.cos(P.yaw),
    cg,
    giro: (cg - Math.sin(cg * TAU) * 0.08) * TAU,
  }); // B: força do passo; vl, vp: velocidade de lado e para a frente; cg, giro: carga e volta da manivela
}

const por6 = (q, x, y, z, rx, ry, rz) => {
    q[0] = x;
    q[1] = y;
    q[2] = z;
    q[3] = rx;
    q[4] = ry;
    q[5] = rz;
  },
  soma6 = (q, g, k = 1) => {
    for (let i = 0; i < 6; i++) q[i] += (g[i] || 0) * k;
  };

export const CAMADAS = {
  // Do quadril à linha de visada: mirando, pivot_iron_sight fica exatamente no eixo da câmera. O arco tira a arma da reta entre as duas poses.
  base(q, {v, f, va, hip, arco, me}) {
    const [x, y, z] = f.quadril,
      h = me ? 0 : 1,
      ag = P.cr ? 0.03 * hip : 0;
    por6(
      q,
      lerp(h * (0.16 + x), 0, va) + arco * 0.012 - ag,
      lerp(h * (-0.172 + y), -v.eixo, va) - arco * 0.02 - ag * 0.5,
      lerp(h * (-0.4 + z), -v.olho, va) + arco * 0.02,
      0,
      hip * h * 0.03 + arco * 0.05,
      -arco * 0.13 + (P.slide > 0 ? 0.28 * hip : 0) + ag * 2,
    );
  },
  // Corrida com a arma atravessada no peito, guardar e sacar, braço ocupado com golpe ou arremesso.
  postura(q, {run, des, sec, dt}) {
    const oc = P.gt > 0 || P.mt > 0 ? 1 : 0,
      o = (vm.oc = damp(vm.oc || 0, oc, oc ? 18 : 11, dt));
    por6(
      q,
      -run * 0.06 + o * 0.09,
      run * 0.028 - des * 0.3 - o * 0.2,
      run * 0.05 + des * 0.06,
      -run * (sec ? -0.55 : 0.34) + des * (sec ? -0.9 : 0.75) + o * 0.35,
      run * (sec ? 0.15 : 0.72),
      run * (sec ? 0.1 : 0.24) + des * 0.4,
    );
  },
  // Passada em oito e respiração.
  passo(q, {f, ad, hip, run, B: b}) {
    const t = P.bob,
      B = b * f.balanco.passo,
      rs = Math.cos(G.t * 1.1) * 0.004 * hip;
    por6(
      q,
      Math.sin(t) * 0.012 * B * (1 + run * 1.9),
      -(Math.cos(t) ** 2) * 0.016 * B * (1 + run * 1.1) + Math.sin(G.t * 1.5) * 0.0024 * (hip + ad * 0.15),
      Math.cos(t * 2) * 0.011 * run,
      rs * 0.5 + Math.cos(t * 2 - 0.5) * 0.013 * B,
      rs + Math.sin(t - 0.35) * (0.011 * B + 0.05 * run),
      Math.sin(t - 0.25) * (0.022 * B + 0.035 * run),
    );
  },
  // Atraso ao virar a câmera: a arma fica para trás e a boca do cano mais ainda. Mirando, quase some.
  giro(q, {f, ad, hip, dt}) {
    const g = f.balanco.giro,
      S = vm.s;
    S.x.k = S.y.k = 170 / g;
    S.x.c = S.y.c = 17 / Math.sqrt(g);
    const x = S.x.vai(vm.tx, dt) * g,
      y = S.y.vai(vm.ty, dt) * g,
      k = hip + 0.12 * ad;
    por6(q, x * k, y * k, 0, y * 0.9 * hip, -x * 0.95 * hip, x * 1.1 * hip);
  },
  // Peso do corpo: andar de lado tomba a arma, arrancar e frear a empurram, pular e cair a afundam.
  inercia(q, {f, ad, hip, vl, vp, dt}) {
    const S = vm.s,
      c = f.balanco.queda,
      pl = S.px.vai(vl, dt),
      pf = S.pz.vai(vp, dt),
      y = S.q.vai(P.ground ? 0 : clamp(-P.vel.y * 0.006, -0.04, 0.05), dt) * c,
      r = S.qr.vai(0, dt) * c;
    por6(
      q,
      -pl * 0.0021 * (hip + 0.05 * ad),
      y * lerp(1, 0.3, ad),
      pf * 0.0026 * hip,
      y * 0.8 * hip + r * lerp(1, 0.12, ad),
      0,
      pl * 0.0085 * (hip + 0.12 * ad),
    );
  },
  // Coice: o disparo joga a arma para trás e para cima de uma vez (ver coice) e ela volta devagar, com peso.
  coice(q, {ad, dt}) {
    const S = vm.s;
    por6(
      q,
      0,
      S.h.vai(0, dt) * 0.35,
      S.z.vai(dt) * lerp(0.75, 0.34, ad),
      S.rx.vai(dt) * lerp(1, 0.55, ad),
      S.ry.vai(0, dt),
      S.rz.vai(-vm.inc * 1.5, dt),
    );
  },
  // Recarga, inspeção, saque, ciclo do ferrolho e manivela: trilhas da ficha, passadas por molas que dão peso (a arma vai um pouco além do ponto e assenta).
  acao(q, {v, V, w, ad, me, T, CI, tr, IN, SQ, tx, giro, dt}) {
    if (!me) soma6(q, kf(IN ? IN.g : T.g, IN ? P.ins : tr, _g));
    if (P.cic > 0 && CI) soma6(q, kf(CI.g, P.cic, _g), lerp(1, 0.42, ad));
    if (v.bob && P.mn > 0) {
      const k = P.mn * lerp(1, 0.16, ad),
        c = Math.cos(giro),
        s = Math.sin(giro);
      _a6[0] = -0.02;
      _a6[1] = 0.03 + c * 0.004;
      _a6[2] = s * 0.004;
      _a6[3] = 0.07 + c * 0.02;
      _a6[4] = -0.1;
      _a6[5] = -0.2 + s * 0.03;
      soma6(q, _a6, k);
    } // embala a arma no ritmo da manivela
    if (!me && (SQ || P.tro >= 0))
      soma6(q, kf(v.saq.g, SQ ? tx : 0, _g), SQ ? 1 : suave(clamp((LARGADA - P.sw) / 0.16, 0, 1)));
    const k = w.vel < 0.9 ? 480 : w.sec ? 1100 : 800,
      a = 1.24 * Math.sqrt(k);
    for (let i = 0; i < 6; i++) {
      const m = vm.s['g' + i];
      m.k = k;
      m.c = a;
      q[i] = m.vai(q[i], dt);
    }
  },
};

// Empurrão do disparo nas molas da camada coice. Só imagem: o desvio real da mira está em atiraP.
export function coice(f, pip) {
  const R = f.recuo,
    S = vm.s,
    ads = suave(P.ads),
    lado = Math.random() < 0.5 ? -1 : 1;
  const peso = 1 / Math.sqrt(R.k);
  S.z.w = S.rx.w = 14 * R.k;
  S.rz.k = 200 * R.k;
  S.rz.c = 15 * Math.sqrt(R.k);
  S.z.bate(R.z * peso * 0.032);
  S.rx.bate(R.x * peso * lerp(0.05, 0.0135, ads));
  S.ry.v += rnd(-1, 1) * R.r * lerp(0.75, 0.1, ads);
  S.rz.v += lado * rnd(0.35, 1) * R.r * lerp(1.3, 0.25, ads);
  S.h.v += R.h * lerp(1, 0.2, ads);
  S.cam.v += lado * R.cam * lerp(0.32, 0.14, ads);
  S.fov.v += R.fov * 50 * lerp(1, pip ? 0.15 : 0.4, ads);
  S.nd.v += R.z * rnd(4, 9);
  vm.bk = 1;
}

/* Como o ferrolho e as peças ligadas a ele se movem; a ficha escolhe em mec. bv: curso pedido pelas trilhas (0..1); bc: curso do tiro. */
const MECANISMO = {
  corre({V, N}, bv, bc) {
    N.bolt.position.z = V.bolt.em[2] + Math.max(bv, bc) * V.bolt.curso;
  },
  telha({V, N}, bv) {
    N.bolt.position.z = V.bolt.em[2] + bv * V.bolt.curso;
  },
  ferrolho({V, N, CI}, bv) {
    let ro = Math.min(1, bv * 3),
      pu = Math.max(0, bv * 1.4 - 0.4);
    if (P.cic > 0) [ro, pu] = kf(CI.b, P.cic, _b);
    N.bolt.rotation.z = ro * 1.05;
    N.bolt.position.z = V.bolt.em[2] + pu * V.bolt.curso;
  },
  manivela({N}, bv) {
    N.bolt.rotation.x = -vm.spin * 0.55 - bv * TAU;
    N.coil.rotation.z = vm.spin;
  },
  // Cão que bate no tiro e tambor que gira uma câmara; na recarga ele abre no braço.
  tambor({V, N, T, IN, tr, dt}, bv, bc) {
    const c = tr > 0 ? kf(T.c, tr, _c)[0] : IN && IN.c ? kf(IN.c, P.ins, _c)[0] : 0,
      gi = c * 1.42,
      [bx, by] = V.breech.em,
      [cx, cy, cz] = V.coil.em,
      rx = cx - bx,
      ry = cy - by;
    N.breech.rotation.z = gi;
    N.coil.position.set(bx + rx * Math.cos(gi) - ry * Math.sin(gi), by + rx * Math.sin(gi) + ry * Math.cos(gi), cz);
    N.coil.rotation.z = damp(N.coil.rotation.z, Math.round(vm.spin / 0.52) * 1.047, IN && P.ins > 0.2 ? 1.6 : 18, dt);
    N.bolt.rotation.x = 0.75 * bc;
  },
  // Cães expostos: caem no tiro e ficam caídos até a recarga armar de novo.
  caes({v, f, N, a, rec, dt}, bv) {
    const c = rec ? bv : a.mag > 0 ? 1 : 0;
    v.hm = damp(v.hm ?? c, c, 26, dt);
    N.bolt.rotation.x = (f.armado || 0.5) * v.hm * (vm.bk > 0.55 ? 0 : 1);
  },
  gerador({v, N, cg, giro}) {
    N.bolt.rotation.x = -giro;
    N.coil.rotation.x = giro * 3;
    v.bob.forEach((m, i) => m.color.lerpColors(CARGA0, CARGA1, clamp(cg * 3 - i, 0, 1) ** 2));
  },
  // A alavanca puxa a culatra, e a culatra arma o cão.
  alavanca({v, V, N, dt}, bv) {
    const t = P.cic;
    N.bolt.rotation.x = bv * 1.02;
    N.breech.position.z = V.breech.em[2] + V.breech.curso * suave(clamp((bv - 0.1) / 0.86, 0, 1));
    if ((t > 0 && t < 0.12) || vm.bk > 0.6) v.ar = 0;
    else if (t <= 0 || t > 0.34) v.ar = 1;
    v.hm = damp(v.hm ?? 1, t > 0 && t < 0.36 ? Math.max(v.ar, clamp(bv * 1.25 - 0.1, 0, 1)) : v.ar, v.ar ? 30 : 60, dt);
    N.hammer.rotation.x = 0.78 * v.hm;
  },
};

// O que o ponteiro mostra: carga da manivela ou munição; sem o pente ele cai a zero, com o novo sobe cheio.
function leitura({w, a, T, tr, rec, cg}) {
  if (w.manivela && !rec) return cg;
  const n = a.mag / w.pente;
  if (!rec || w.um) return n;
  const tira = T.fases[1][1],
    poe = T.fases[2][1];
  return tr < tira ? n : tr < poe ? 0 : Math.min(1, (a.mag + a.res) / w.pente);
}

// Ponto da cena da arma (nó de pivô) levado para o mundo, para soltar partículas ali.
export function noMundo(no, o) {
  const k = Math.tan((camera.fov * PI) / 360) / Math.tan((vmCam.fov * PI) / 360);
  o.setFromMatrixPosition(no.matrixWorld);
  o.x *= k;
  o.y *= k;
  return camera.localToWorld(o);
}

function pecasMoveis(c) {
  const {v, f, V, N, w, a, T, CI, tr, rec, IN, EX, tx, dt} = c,
    mo = V.mag.em;
  kf(T.m, tr, _m);
  N.mag.position.set(mo[0] + _m[0], mo[1] + _m[1], mo[2] + _m[2]);
  N.mag.rotation.set(_m[3], _m[4], _m[5]);
  N.mag.visible = _m[6] > 0.5;
  // curso do ferrolho: a recarga manda, menos nas de cartucho avulso, em que ele só se move no fim; depois vêm o ciclo entre tiros, a inspeção e o saque
  let bv = rec && (!w.um || (P.rf === 2 && P.vz)) ? kf(T.b, tr, _b)[0] : 0;
  if (P.cic > 0 && CI && CI.b[0].length === 2) bv = kf(CI.b, P.cic, _b)[0];
  if (EX && EX.b) bv = kf(EX.b, tx, _b)[0];
  if (V.mag.prato) {
    const p = _v2.set(...V.mag.prato);
    N.mag.rotation.y += -vm.spin * 0.25;
    N.mag.position.add(_v3.copy(p).applyAxisAngle(_up, N.mag.rotation.y).multiplyScalar(-1).add(p));
  } // o prato gira em torno do próprio pino
  if (N.hinge) {
    const k = tr > 0 ? kf(T.k, tr, _k)[0] : IN && IN.k ? kf(IN.k, P.ins, _k)[0] : 0,
      H = V.hinge.em;
    N.hinge.rotation.x = -V.hinge.abre * k;
    N.hinge.updateMatrix();
    const gasto = tr > 0 && tr < T.ejeta,
      novo = tr >= T.assenta && tr < T.fecha;
    if (gasto || novo || (IN && k > 0.02)) {
      _v1
        .set(mo[0], mo[1] - H[1], mo[2] - H[2] + (gasto ? 0.014 * suave(k) : 0))
        .applyAxisAngle(EIXO_X, N.hinge.rotation.x);
      N.mag.position.set(_v1.x, _v1.y + H[1], _v1.z + H[2]);
      N.mag.rotation.set(N.hinge.rotation.x, 0, 0);
      N.mag.visible = true;
    } else if (tr >= T.fecha || tr <= 0) N.mag.visible = false;
  }
  const novo = T.novo || 0,
    bala = v.partes.bala;
  if (bala) bala.visible = tr <= 0 || tr >= novo || a.mag > 0;
  if (T.trava) bv = rec ? (P.rv < 1 ? 0 : bv) : a.mag <= 0 && P.sw <= 0 ? 1 : EX && EX.b ? bv : 0; // pistola: o ferrolho fica aberto com o pente vazio
  MECANISMO[f.mec](c, bv, curso(vm.bk));
  if (N.trigger) N.trigger.rotation.x = -0.36 * clamp(vm.ga, -0.12, 1);
  if (V.coil && V.coil.livre) N.coil.rotation.x = -vm.spin * 0.8 - G.t * 0.15;
  if (v.ndl)
    v.ndl.rotation.z = vm.s.nd.vai(
      lerp(2.2, -2.2, leitura(c)) + Math.sin(G.t * 31) * 0.018 + Math.sin(G.t * 47.3) * 0.014 * (1 + P.giro * 4),
      dt,
    );
  if (N.coil) N.coil.updateMatrix();
  N.bolt.updateMatrix();
  N.mag.updateMatrix();
}

// As mãos seguem as âncoras das trilhas; os cotovelos ficam fixos no corpo.
function maosNaArma(c) {
  const {v, w, T, CI, tr, IN, SQ, EX, rec, tx, dt} = c,
    livre = P.sw <= 0 && !rec && P.tro < 0 && !P.sprint && P.mt <= 0 && P.gt <= 0 && !P.mapa,
    dedo = mouse.l && livre;
  vm.ga = vm.s.gat.vai(dedo || vm.bk > 0.5 ? 1 : 0, dt);
  vm.ind = damp(vm.ind, dedo || P.ads > 0.25 || G.t - vm.tiro < 0.9 ? 0 : 1, dedo ? 40 : 11, dt); // dedo no gatilho só para atirar ou mirar; no resto do tempo fica esticado ao longo da armação
  vm.root.updateMatrix();
  _m4.copy(vm.root.matrix).invert();
  const ci = P.cic > 0 && CI,
    X = rec ? null : EX,
    fo = rec ? 'rec' + (P.rf || 0) * !!w.um : IN ? 'ins' : SQ ? 'saq' : '',
    R = X || T,
    t = X ? tx : tr,
    mn = v.bob && P.mn > 0 && !rec;
  poeMao(ci ? ci.r : R.r, ci ? P.cic : t, v, 1, v.md, v.ad, ci ? 'cic' : fo, dt);
  const l = ci && ci.l;
  poeMao(mn ? MANIVELA : l || R.l, mn ? P.mn : l ? P.cic : t, v, -1, v.me, v.ae, mn ? 'man' : l ? 'cic' : fo, dt);
  v.me.visible = v.ae.visible = P.gt <= 0;
}

let tSol = 0,
  noSol = 1;

export function poseArma(dt) {
  const w = W0(),
    a = arma(),
    {mv} = P;
  vm.n++;
  vm.bk = Math.max(-1, vm.bk - dt * (w.rpm > 500 ? 15 : 7.5));
  vm.run = damp(vm.run, P.sprint && P.ground ? 1 : 0, 9, dt);
  const c = contexto(dt, w, a, mv),
    {v, f, ad, me} = c,
    r = vm.root;
  _s6.fill(0);
  for (const k in CAMADAS) {
    CAMADAS[k](_q6.fill(0), c);
    if (!vm.mudas || !vm.mudas.has(k)) soma6(_s6, _q6);
  }
  r.position.set(_s6[0], _s6[1], _s6[2]);
  r.rotation.set(_s6[3], _s6[4], _s6[5], 'YXZ');
  if (me)
    v.lado.forEach((h, i) => {
      h.position.z = -0.35 + (P.lado === (i ? 1 : -1) ? Math.max(0, vm.bk) * 0.07 : 0);
      v.rodas[i].rotation.z = vm.spin * (i ? 1 : -1);
    });
  else {
    pecasMoveis(c);
    maosNaArma(c);
  }
  r.updateMatrixWorld(true);
  // lente e retícula
  giroInv.value.setFromMatrix4(r.matrixWorld).transpose();
  tempoL.value = G.t;
  if (v.pip) {
    v.lente.worldToLocal(luzS.olho.value.set(0, 0, 0));
    luzS.on.value = clamp((P.ads - 0.3) / 0.4, 0, 1);
  }
  hud.tele(v.pip && P.ads > 0.85);
  r.visible = true;
  vm.fl -= dt;
  const mk = f.maquina ? V3(0.5 * (P.lado || 1), -0.34, -1.25) : V3().setFromMatrixPosition(v.piv.muzzle.matrixWorld);
  vmFlash.visible = vm.fl > 0;
  if (vm.fl > 0) {
    if (vm.fl > 0.04) {
      vmFlash.rotation.z = rnd(TAU);
      const s = f.clarao * rnd(0.8, 1.2) * lerp(1, 0.4, ad);
      vmFlash.scale.set(s, s, 1);
    }
    vmFlash.position.copy(mk);
    vmFlash.material.color.set(w.arco ? 0x58d8ff : w.cor || 0xffd9a0).multiplyScalar(lerp(2.6, 1.2, ad));
    vmL.position.copy(mk).add(V3(-0.05, 0.1, 0.15));
    vmL.color.set(w.cor || 0xffb050);
    vmL.intensity = lerp(2.6, 0.8, ad);
  } else vmL.intensity = 0;
  stepCapsulas(dt);
  // golpe e arremesso com o braço solto
  const solto = (g, T, t, s) => {
    kf(T, t, _g);
    g.visible = true;
    g.position.set(_g[0], _g[1], _g[2]);
    g.rotation.set(_g[3], _g[4], _g[5]);
    g.mao.morphTargetInfluences[0] = 1 - (_g[6] === undefined || T !== ARREMESSO ? 1 : _g[6]);
    g.updateMatrix();
    _m4.copy(g.matrix).invert();
    g.br.quaternion.setFromUnitVectors(
      ZP,
      _v1
        .copy(OMBRO[s > 0 ? 1 : 0])
        .applyMatrix4(_m4)
        .sub(g.br.position)
        .normalize(),
    );
  };
  if (P.mt > 0) solto(wrG, GOLPES[P.mg ? 1 : 0], 1 - P.mt / 0.62, 1);
  else wrG.visible = false;
  if (P.gt > 0) solto(arrG, ARREMESSO, 1 - P.gt / 0.78, -1);
  else arrG.visible = false;
  tSol -= dt;
  if (tSol <= 0) {
    tSol = 0.2;
    const e = camera.position;
    noSol = ray(e.x, e.y, e.z, SUN.x, SUN.y, SUN.z, 60) >= 59 ? 1 : 0.12;
  }
  vmSun.intensity = damp(vmSun.intensity, 3.1 * noSol, 6, dt);
  vmSun.position.copy(SUN).applyQuaternion(camera.quaternion.clone().invert()).multiplyScalar(5);
  luzMao(dt);
}
