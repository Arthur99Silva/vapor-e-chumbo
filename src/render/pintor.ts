// Pintor: monta modelos a partir de formas simples e funde tudo numa malha.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {lerp, PI, TAU, V3} from '../nucleo/util.ts';
import {_e, _m4, _q, _up} from '../nucleo/rascunho.ts';
import {matProp} from './materiais.js';
import {ALIAS, ENFEITE, STY, type Estilo, type Tinta} from './paleta.ts';

export type P2 = [number, number];
export type P3 = [x: number, y: number, z: number];
/** Ponto de perfil [z, y]; com um terceiro valor, a linha passa por ele em curva. */
export type Canto = [z: number, y: number, curva?: number];
/** Rodela de uma pilha: raio de cima, de baixo, altura, material, y e segmentos. */
export type Rodela = [r1: number, r2: number, h: number, s: Estilo, y: number, seg?: number];
type Eixo = 'x' | 'y' | 'z';
type EixoS = Eixo | '-x' | '-y' | '-z';

const colOf: Record<number, THREE.Color> = {};
export const linCol = (h: number) => colOf[h] || (colOf[h] = new THREE.Color(h));

function gearGeo(r: number, teeth: number, depth: number, hole = 0.3, spokes = 0, bevel = 0.06) {
  const s = new THREE.Shape(),
    st = TAU / teeth,
    ri = r * (1 - Math.min(0.26, 2.6 / teeth));
  for (let i = 0; i < teeth; i++) {
    const a = i * st;
    for (const [f, q] of [
      [-0.27, ri],
      [-0.17, r],
      [0.17, r],
      [0.27, ri],
    ]) {
      const x = Math.cos(a + f * st) * q,
        y = Math.sin(a + f * st) * q;
      if (i || f > -0.27) s.lineTo(x, y);
      else s.moveTo(x, y);
    }
  }
  s.closePath();
  const c = new THREE.Path();
  c.absarc(0, 0, r * hole * (spokes ? 0.5 : 1), 0, TAU, true);
  s.holes.push(c);
  for (let i = 0; i < spokes; i++) {
    const a0 = ((i + 0.14) / spokes) * TAU,
      a1 = ((i + 0.86) / spokes) * TAU,
      p = new THREE.Path();
    p.absarc(0, 0, ri * 0.82, a0, a1, false);
    p.absarc(0, 0, r * 0.36, a1 - 0.06, a0 + 0.06, true);
    p.closePath();
    s.holes.push(p);
  }
  const b = bevel * depth;
  const g = new THREE.ExtrudeGeometry(s, {
    depth: depth - b * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: b,
    bevelSize: Math.min(b, r * 0.03),
    bevelSegments: 1,
    curveSegments: 6,
  });
  g.translate(0, 0, -depth / 2 + b);
  return g;
}

// DET reduz os segmentos das curvas: 1 para o que fica perto da câmera, menos para bonecos.
export let DET = 1;

export const sg = (n: number, m = 6) => Math.max(m, Math.round(n * DET));

// Contorno fechado [z, y]: pontos com um terceiro valor são atravessados em curva, os outros são canto vivo.
export function tracado(P: Canto[], n = 5) {
  const R: P2[] = [],
    N = P.length,
    at = (i: number) => P[(i + N) % N],
    un = (a: Canto, b: Canto): P2 => {
      const x = b[0] - a[0],
        y = b[1] - a[1],
        l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    };
  for (let i = 0; i < N; i++) {
    const a = at(i),
      b = at(i + 1);
    R.push([a[0], a[1]]);
    if (!a[2] && !b[2]) continue;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      A = un(a[2] ? at(i - 1) : a, b),
      B = un(a, b[2] ? at(i + 2) : b);
    for (let k = 1; k < n; k++) {
      const t = k / n,
        q = t * t,
        c = q * t,
        h0 = 2 * c - 3 * q + 1,
        h1 = c - 2 * q + t,
        h2 = 3 * q - 2 * c,
        h3 = c - q;
      const no = (e: 0 | 1) => h0 * a[e] + h1 * A[e] * L + h2 * b[e] + h3 * B[e] * L;
      R.push([no(0), no(1)]);
    }
  }
  return R;
}

export class Painter {
  g: THREE.BufferGeometry[] = [];
  m = new THREE.Matrix4();
  st: THREE.Matrix4[] = [];
  /** Peça fina que também existe no modelo do jogo: quem grava para o Blender lê daqui. */
  fm = 0;
  push(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
    this.st.push(this.m.clone());
    this.m.multiply(
      new THREE.Matrix4().compose(
        V3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
        V3(s, s, s),
      ),
    );
    return this;
  }
  pop() {
    this.m = this.st.pop()!;
    return this;
  }
  add(g: THREE.BufferGeometry, sty: Estilo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const s: Tinta = Array.isArray(sty) ? sty : STY[ALIAS?.[sty] ?? sty],
      n = g.attributes.position.count,
      c = linCol(s[0]),
      col = new Float32Array(n * 3),
      mr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      mr[i * 3] = s[1];
      mr[i * 3 + 1] = s[2];
      mr[i * 3 + 2] = s[3] || 0;
    }
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('mr', new THREE.BufferAttribute(mr, 3));
    if (!g.index) {
      const ix = new Uint32Array(n);
      for (let i = 0; i < n; i++) ix[i] = i;
      g.setIndex(new THREE.BufferAttribute(ix, 1));
    }
    _e.set(rx, ry, rz, 'YXZ');
    _m4.compose(V3(x, y, z), _q.setFromEuler(_e), V3(1, 1, 1)).premultiply(this.m);
    g.applyMatrix4(_m4);
    this.g.push(g);
    return this;
  }
  box(
    w: number,
    h: number,
    d: number,
    s: Estilo,
    x?: number,
    y?: number,
    z?: number,
    rx?: number,
    ry?: number,
    rz?: number,
  ) {
    return this.add(new THREE.BoxGeometry(w, h, d), s, x, y, z, rx, ry, rz);
  }
  /** Caixa de quinas boleadas de raio r. */
  rb(
    w: number,
    h: number,
    d: number,
    s: Estilo,
    x?: number,
    y?: number,
    z?: number,
    rx?: number,
    ry?: number,
    rz?: number,
    r?: number,
  ) {
    return this.add(
      new RoundedBoxGeometry(w, h, d, DET < 1 ? 1 : 2, r || Math.min(w, h, d) * 0.22),
      s,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  cyl(
    r1: number,
    r2: number,
    h: number,
    s: Estilo,
    x?: number,
    y?: number,
    z?: number,
    ax: Eixo = 'y',
    seg = 14,
    open = false,
  ) {
    const g = new THREE.CylinderGeometry(r1, r2, h, sg(seg), 1, open);
    if (ax === 'z') g.rotateX(PI / 2);
    if (ax === 'x') g.rotateZ(PI / 2);
    return this.add(g, s, x, y, z);
  }
  sph(r: number, s: Estilo, x?: number, y?: number, z?: number, sx = 1, sy = 1, sz = 1, seg = 14) {
    const g = new THREE.SphereGeometry(r, sg(seg, 5), sg(Math.max(6, (seg * 0.7) | 0), 4));
    g.scale(sx, sy, sz);
    return this.add(g, s, x, y, z);
  }
  dome(r: number, s: Estilo, x?: number, y?: number, z?: number, k = 1, rx = 0, ry = 0, rz = 0) {
    const g = new THREE.SphereGeometry(r, sg(18, 8), sg(8, 4), 0, TAU, 0, PI / 2);
    g.scale(1, k, 1);
    return this.add(g, s, x, y, z, rx, ry, rz);
  }
  tor(R: number, r: number, s: Estilo, x?: number, y?: number, z?: number, ax: Eixo = 'z', arc = TAU, seg = 20) {
    const g = new THREE.TorusGeometry(R, r, sg(6, 4), sg(seg, 8), arc);
    if (ax === 'y') g.rotateX(PI / 2);
    if (ax === 'x') g.rotateY(PI / 2);
    return this.add(g, s, x, y, z);
  }
  cap(r: number, l: number, s: Estilo, x?: number, y?: number, z?: number, rx?: number, ry?: number, rz?: number) {
    return this.add(new THREE.CapsuleGeometry(r, l, sg(4, 2), sg(10)), s, x, y, z, rx, ry, rz);
  }
  lathe(pts: P2[], s: Estilo, x?: number, y?: number, z?: number, ax: EixoS = 'y', seg = 18, sx = 1, sz = 1) {
    const g = new THREE.LatheGeometry(
      pts.map(p => new THREE.Vector2(p[0], p[1])),
      seg < 8 ? seg : sg(seg, 8),
    );
    g.scale(sx, 1, sz);
    if (ax === 'z') g.rotateX(PI / 2);
    if (ax === '-z') g.rotateX(-PI / 2);
    if (ax === 'x') g.rotateZ(-PI / 2);
    if (ax === '-x') g.rotateZ(PI / 2);
    return this.add(g, s, x, y, z);
  }
  tube(pts: P3[], r: number, s: Estilo, seg = 14, rs = 7) {
    return this.add(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          pts.map(p => V3(...p)),
          false,
          'catmullrom',
          0.35,
        ),
        sg(seg),
        r,
        sg(rs, 4),
      ),
      s,
    );
  }
  gear(
    r: number,
    t: number,
    d: number,
    s: Estilo,
    x?: number,
    y?: number,
    z?: number,
    ax: Eixo = 'z',
    hole?: number,
    sp?: number,
  ) {
    if (!ENFEITE) return this;
    const g = gearGeo(r, t, d, hole, sp);
    if (ax === 'x') g.rotateY(PI / 2);
    if (ax === 'y') g.rotateX(PI / 2);
    return this.add(g, s, x, y, z);
  }
  limb(a: P3, b: P3, r1: number, r2: number, s: Estilo, seg = 9) {
    const A = V3(...a),
      B = V3(...b),
      d = B.clone().sub(A),
      l = d.length(),
      g = new THREE.CylinderGeometry(r2, r1, l, sg(seg));
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(_up, d.normalize()));
    A.add(B).multiplyScalar(0.5);
    return this.add(g, s, A.x, A.y, A.z);
  }
  // Torno de chapa com espessura e: desenha também o lado de dentro, para abajures, chapéus e tetos que se veem por baixo
  casca(pts: P2[], e: number, s: Estilo, x?: number, y?: number, z?: number, seg = 18, sx = 1, sz = 1) {
    const k = pts.length - 1,
      D = pts.map(([r, h], i): P2 => {
        const a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(k, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [r < 0.002 ? 0 : Math.max(0.001, r - (e * (b[1] - a[1])) / l), h + (e * (b[0] - a[0])) / l];
      });
    return this.lathe([...pts, ...D.reverse(), pts[0]], s, x, y, z, 'y', seg, sx, sz);
  }
  // Peça recortada de perfil: contorno [z, y] com espessura e no eixo x e quinas boleadas de raio r. Em madeira o raio é grande e a peça sai esculpida.
  perfil(P: Canto[], e: number, s: Estilo, x = 0, r = 0.0016) {
    const T = tracado(P, DET < 1 ? 2 : 4),
      f = new THREE.Shape();
    T.forEach(([z, y], i) => (i ? f.lineTo(-z, y) : f.moveTo(-z, y)));
    f.closePath();
    const b = Math.min(r, e * 0.44),
      g = new THREE.ExtrudeGeometry(f, {
        depth: e - b * 2,
        bevelEnabled: true,
        bevelThickness: b,
        bevelSize: b * 0.9,
        bevelOffset: -b * 0.9,
        bevelSegments: r > 0.004 && DET ? 3 : 1,
        curveSegments: 1,
      });
    g.translate(0, 0, -(e - b * 2) / 2);
    g.rotateY(PI / 2);
    return this.add(g, s, x, 0, 0);
  }
  // Painel quadriculado nas duas faces de um cabo; o relevo só existe no modelo do Blender.
  zigrina(P: Canto[], e: number, x = 0) {
    for (const k of [-1, 1]) this.perfil(P, 0.0012, 'woodD', x + (k * e) / 2, 0.0003);
    return this;
  }
  firme(v = 1) {
    this.fm = v;
    return this;
  } // peças finas que precisam existir também no modelo do jogo, e não só no relevo assado
  // Referencial com +z de a para b (devolve o comprimento) e enxerto de geometria pronta.
  eixo(a: P3, b: P3) {
    const A = V3(...a),
      d = V3(...b).sub(A),
      l = d.length();
    this.st.push(this.m.clone());
    this.m.multiply(
      new THREE.Matrix4().compose(
        A,
        new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), d.normalize()),
        V3(1, 1, 1),
      ),
    );
    return l;
  }
  junta(g: THREE.BufferGeometry, pos: P3 = [0, 0, 0], q = new THREE.Quaternion(), k = 1) {
    const c = g.clone();
    c.morphAttributes = {};
    c.applyMatrix4(new THREE.Matrix4().compose(V3(...pos), q, V3(k, k, k)).premultiply(this.m));
    this.g.push(c);
    return this;
  }
  // Parafuso com fenda, mola helicoidal, voluta gravada e fila de rebites.
  paraf(r: number, x: number, y: number, z: number, ax: EixoS = 'x', s: Estilo = 'steel') {
    const f = ax.replace('-', '') as Eixo,
      d = {x: [r * 0.7, 0, 0], y: [0, r * 0.7, 0], z: [0, 0, r * 0.7]}[f],
      n = ax[0] === '-' ? -1 : 1;
    this.cyl(r, r * 1.12, r * 0.7, s, x + (n * d[0]) / 2, y + (n * d[1]) / 2, z + (n * d[2]) / 2, f, 10);
    const b: P3 =
      f === 'x'
        ? [r * 0.1, r * 0.28, r * 1.7]
        : f === 'y'
          ? [r * 1.7, r * 0.1, r * 0.28]
          : [r * 1.7, r * 0.28, r * 0.1];
    return this.box(...b, 'soot', x + n * d[0] * 1.02, y + n * d[1] * 1.02, z + n * d[2] * 1.02);
  }
  mola(R: number, r: number, l: number, v: number, s: Estilo, x: number, y: number, z: number, ax: Eixo = 'z') {
    const P: P3[] = [];
    for (let i = 0; i <= v * 8; i++) {
      const a = (i / 8) * TAU,
        t = (i / (v * 8) - 0.5) * l,
        c = Math.cos(a) * R,
        e = Math.sin(a) * R;
      P.push(ax === 'z' ? [x + c, y + e, z + t] : ax === 'x' ? [x + t, y + c, z + e] : [x + c, y + t, z + e]);
    }
    return this.tube(P, r, s, v * 9, 5);
  }
  voluta(R: number, r: number, s: Estilo, x: number, y: number, z: number, ax: Eixo = 'x', gir = 0, m = 1) {
    if (!ENFEITE) return this;
    const P: P3[] = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22,
        a = gir + m * t * 9.2,
        q = R * (1 - t * 0.88),
        c = Math.cos(a) * q,
        e = Math.sin(a) * q;
      P.push(ax === 'x' ? [x, y + e, z + c] : ax === 'y' ? [x + c, y, z + e] : [x + c, y + e, z]);
    }
    return this.tube(P, r, s, 26, 4);
  }
  fila(n: number, a: P3, b: P3, r: number, s: Estilo) {
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0.5;
      this.sph(r, s, lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), 1, 1, 1, 7);
    }
    return this;
  }
  // Manômetro esmaltado voltado para +z.
  dial(r: number, x?: number, y?: number, z?: number, rx = 0, ry = 0) {
    this.push(x, y, z, rx, ry);
    this.cyl(r * 1.16, r * 1.16, r * 0.5, 'brass', 0, 0, 0, 'z', 18);
    this.cyl(r, r, r * 0.1, 'enamel', 0, 0, r * 0.25, 'z', 18);
    for (let i = 0; i < 9; i++) {
      const a = -2.2 + i * 0.55;
      this.box(
        r * 0.07,
        r * 0.2,
        r * 0.04,
        'black',
        Math.sin(a) * r * 0.78,
        Math.cos(a) * r * 0.78,
        r * 0.31,
        0,
        0,
        -a,
      );
    }
    this.tor(r * 1.06, r * 0.1, 'brass', 0, 0, r * 0.27, 'z', TAU, 18);
    return this.pop();
  }
  // Manômetro do cenário: o mesmo mostrador, com ponteiro. Nas armas o ponteiro é peça à parte, porque se mexe.
  medidor(r: number, x = 0, y = 0, z = 0, rx = 0, ry = 0) {
    this.dial(r, x, y, z, rx, ry).push(x, y, z, rx, ry);
    const e = this.m.elements,
      a = Math.sin(e[12] * 12.9 + e[13] * 7.7 + e[14] * 3.1) * 1.25;
    return this.push(0, 0, r * 0.37, 0, 0, a)
      .box(r * 0.075, r * 0.86, r * 0.03, 'red', 0, r * 0.25, 0)
      .pop()
      .cyl(r * 0.13, r * 0.13, r * 0.09, 'black', 0, 0, r * 0.36, 'z', 12)
      .pop();
  }
  build() {
    const g = mergeGeometries(this.g, false);
    g.computeBoundingSphere();
    return g;
  }
  mesh(mat: THREE.Material = matProp, shadow = true) {
    return malha(this.build(), mat, shadow);
  }
}

export const malha = (g: THREE.BufferGeometry, mat: THREE.Material = matProp, shadow = true) => {
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = shadow;
  return m;
};

/** Roda f com os segmentos das curvas reduzidos. */
export const leve = <T>(d: number, f: () => T) => {
  const o = DET;
  DET = d;
  const r = f();
  DET = o;
  return r;
};
