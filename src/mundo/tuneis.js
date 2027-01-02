// Bocas de túnel, becos e canos de fachada.
import * as THREE from 'three';
import {clamp, lerp, PI, suave, TAU} from '../nucleo/util.ts';
import {_s, semeia, spick, sr} from '../nucleo/sorteio.js';
import {HX, HZ} from '../regras/medidas.ts';
import {addBox} from '../regras/colisao.ts';
import {luz} from '../render/lampadas.js';
import {glows} from './pontos.js';
import {crate, mx, pipe, prop, tb, wallLamp} from './pecas.js';
import {det} from './engrenagens.js';
import {cartaz} from './cartazes.js';
import {fio, porta} from './arquitetura.js';
import {corrente} from './correntes.js';

/* Boca de túnel em pedra, com a linha soterrada logo na entrada. s: lado do mapa. */
export function tunel(s) {
  const X = s * HX,
    Z = 18.5,
    Ri = 1.95,
    Yc = 2.5,
    ped = [0x7b756a, 0, 0.9],
    ped2 = [0x655f56, 0, 0.92],
    esc = [0x1d1a18, 0, 0.97],
    P = prop,
    _g = _s;
  semeia(5150 + s);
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
  semeia(_g);
}

/* Becos dos quatro cantos: portão de ferro na boca e, no fundo, um muro com porta e lampião. s: leste/oeste, q: sul/norte. */
export function beco(s, q) {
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
export function tubosFachada() {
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
