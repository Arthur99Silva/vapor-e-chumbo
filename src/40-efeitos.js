/* ═════════ Partículas, traçantes, marcas e destroços ═════════ */
class Parts {
  constructor(n, add) {
    this.n = n;
    this.i = 0;
    const g = (this.g = new THREE.BufferGeometry());
    this.p = new Float32Array(n * 3);
    this.c = new Float32Array(n * 4);
    this.s = new Float32Array(n * 2);
    this.v = new Float32Array(n * 3);
    this.d = Array.from({length: n}, () => ({l: 0}));
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(35048));
    g.setAttribute('c', new THREE.BufferAttribute(this.c, 4).setUsage(35048));
    g.setAttribute('s', new THREE.BufferAttribute(this.s, 2).setUsage(35048));
    this.m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {k: {value: 600}, t: {value: puffTex}, sOn: arteU.sOn},
      vertexShader:
        'attribute vec4 c;attribute vec2 s;varying vec4 vc;varying float r;uniform float k;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vc=c;r=s.y;gl_PointSize=c.a<=0.?0.:min(s.x*k/-m.z,900.);vc.a*=smoothstep(.15,.9,-m.z);gl_Position=projectionMatrix*m;}',
      fragmentShader: add
        ? 'varying vec4 vc;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),1.6);gl_FragColor=vec4(vc.rgb*vc.a*a,1.);\n#include <colorspace_fragment>\n}'
        : 'varying vec4 vc;varying float r;uniform sampler2D t;uniform float sOn;void main(){vec2 q=gl_PointCoord-.5;float s=sin(r),c=cos(r);q=mat2(c,-s,s,c)*q;float a=texture2D(t,q+.5).a*1.35;vec2 g=gl_PointCoord-.5;vec3 l=vc.rgb*(1.05-.7*(g.y+g.x*.4))*mix(vec3(1.),vec3(.27,.325,.305),sOn);gl_FragColor=vec4(l,min(a,1.)*vc.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    });
    this.o = new THREE.Points(g, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = add ? 6 : 5;
    scene.add(this.o);
  }
  emit(x, y, z, vx, vy, vz, life, s0, s1, col, a = 1, gr = 0, dr = 0) {
    const i = (this.i = (this.i + 1) % this.n),
      d = this.d[i],
      c = linCol(col);
    this.p[i * 3] = x;
    this.p[i * 3 + 1] = y;
    this.p[i * 3 + 2] = z;
    this.v[i * 3] = vx;
    this.v[i * 3 + 1] = vy;
    this.v[i * 3 + 2] = vz;
    this.s[i * 2 + 1] = rnd(TAU);
    this.c[i * 4] = c.r;
    this.c[i * 4 + 1] = c.g;
    this.c[i * 4 + 2] = c.b;
    d.l = d.L = life;
    d.s0 = s0;
    d.s1 = s1;
    d.a = a;
    d.g = gr;
    d.dr = dr;
  }
  step(dt) {
    for (let i = 0; i < this.n; i++) {
      const d = this.d[i];
      if (d.l <= 0) {
        this.c[i * 4 + 3] = 0;
        continue;
      }
      d.l -= dt;
      const k = 1 - Math.max(0, d.l) / d.L,
        j = i * 3,
        f = Math.exp(-d.dr * dt);
      this.v[j] *= f;
      this.v[j + 1] = this.v[j + 1] * f - d.g * dt;
      this.v[j + 2] *= f;
      this.p[j] += this.v[j] * dt;
      this.p[j + 1] += this.v[j + 1] * dt;
      this.p[j + 2] += this.v[j + 2] * dt;
      if (d.g > 0 && this.p[j + 1] < 0.02) {
        this.p[j + 1] = 0.02;
        this.v[j + 1] *= -0.35;
        this.v[j] *= 0.6;
        this.v[j + 2] *= 0.6;
      }
      this.s[i * 2] = lerp(d.s0, d.s1, Math.sqrt(k));
      this.c[i * 4 + 3] = d.l <= 0 ? 0 : d.a * Math.min(1, k * 12) * (1 - k);
    }
    for (const a of ['position', 'c', 's']) this.g.attributes[a].needsUpdate = true;
  }
  clear() {
    for (const d of this.d) d.l = 0;
  }
}
let PA, PN; // aditivas (faíscas, fogo) e normais (vapor, fumaça)
const spark = (x, y, z, n, sp, col = 0xffb050, nx = 0, ny = 1, nz = 0) => {
  for (let i = 0; i < n; i++)
    PA.emit(
      x,
      y,
      z,
      nx * sp * rnd(0.2, 0.9) + rnd(-sp, sp) * 0.6,
      ny * sp * rnd(0.2, 0.9) + rnd(-sp, sp) * 0.6,
      nz * sp * rnd(0.2, 0.9) + rnd(-sp, sp) * 0.6,
      rnd(0.18, 0.55),
      rnd(0.05, 0.1),
      0.01,
      col,
      4,
      12,
      0.5,
    );
};
const steam = (x, y, z, n, s = 1, col = 0xe9e2d4, a = 0.5, up = 1) => {
  for (let i = 0; i < n; i++)
    PN.emit(
      x + rnd(-0.2, 0.2) * s,
      y + rnd(-0.1, 0.2) * s,
      z + rnd(-0.2, 0.2) * s,
      rnd(-0.7, 0.7) * s,
      rnd(0.5, 1.8) * up,
      rnd(-0.7, 0.7) * s,
      rnd(0.8, 2.2),
      0.4 * s,
      rnd(1.4, 2.4) * s,
      col,
      a,
      -0.4,
      1.2,
    );
};

/* Vida no ar, só imagem: cinza que cai, faíscas que sobem das fornalhas e vapor fino que escapa das juntas em sopros.
   juntas: [x, y, z, dx, dy, dz, intervalo, fase, força]; grelhas: [x, z] soltam vapor mole o tempo todo; fogos: [x, y, z, raio]. Preenchidas em 35-detalhes. */
const juntas = [],
  grelhas = [],
  fogos = [];
let cinT = 0,
  faiT = 0,
  rajT = 3,
  greT = 0;
function vidaNoAr(dt, t) {
  const c = camera.position,
    perto = (x, z, d) => (x - c.x) ** 2 + (z - c.z) ** 2 < d * d;
  cinT -= dt;
  if (cinT <= 0) {
    cinT = q.n ? 0.04 : 0.12;
    const k = rnd(0.022, 0.055);
    PB.emit(
      c.x + rnd(-10, 10),
      c.y + rnd(-0.6, 5),
      c.z + rnd(-10, 10),
      rnd(0.05, 0.45),
      -rnd(0.1, 0.34),
      rnd(-0.22, 0.22),
      rnd(4, 7),
      k,
      k,
      pick([0xb9beb7, 0x4a4f4c, 0xf2f4ec]),
      1,
      0,
      0,
    );
  }
  faiT -= dt;
  if (faiT <= 0) {
    faiT = 0.06;
    const [x, y, z, r] = pick(fogos) || [];
    if (r && perto(x, z, 30)) {
      const a = rnd(TAU),
        e = rnd(r);
      PA.emit(
        x + Math.cos(a) * e,
        y,
        z + Math.sin(a) * e,
        rnd(-0.3, 0.3),
        rnd(0.7, 2.1),
        rnd(-0.3, 0.3),
        rnd(0.9, 2.3),
        rnd(0.018, 0.034),
        0.006,
        pick([0xff8a30, 0xff5a18, 0xffb050]),
        1.6,
        -0.12,
        0.35,
      );
    }
  }
  rajT -= dt;
  if (rajT <= 0) {
    rajT = rnd(3.5, 8);
    const [x, y, z, r] = pick(fogos) || [];
    if (r && perto(x, z, 30)) spark(x + rnd(-r, r) * 0.7, y, z + rnd(-r, r) * 0.7, 9, 2.1, 0xff9a3c);
  }
  greT -= dt;
  if (greT <= 0) {
    greT = 0.16;
    for (const [x, z] of grelhas)
      if (Math.random() < 0.3 && perto(x, z, 28))
        PB.emit(
          x + rnd(-0.45, 0.45),
          0.08,
          z + rnd(-0.3, 0.3),
          rnd(-0.05, 0.25),
          rnd(0.35, 0.8),
          rnd(-0.1, 0.1),
          rnd(1.8, 3.2),
          0.18,
          rnd(1, 1.7),
          0xdfe2da,
          0.2,
          -0.05,
          0.5,
        );
  }
  for (const J of juntas) {
    const f = (t / J[6] + J[7]) % 1;
    if (f < J.f && perto(J[0], J[2], 15)) snd('jato', V3(J[0], J[1], J[2]));
    J.f = f;
    if (f > 0.2 || !perto(J[0], J[2], 26) || Math.random() > dt * 46) continue;
    const v = J[8] * (1 - f * 3) * rnd(0.8, 1.2);
    PB.emit(
      J[0],
      J[1],
      J[2],
      J[3] * v + rnd(-0.16, 0.16),
      J[4] * v + rnd(-0.1, 0.22),
      J[5] * v + rnd(-0.16, 0.16),
      rnd(0.45, 0.95),
      0.035,
      rnd(0.3, 0.62),
      0xf1f2ec,
      0.36,
      -0.5,
      2.2,
    );
  }
}
/* Clima: bruma baixa nos trilhos e em volta da caldeira, e o cano que esquenta. Só imagem, em partículas próprias:
   a fumaça que atrapalha a visão na partida (frasco, válvula, granada) continua no conjunto dela. */
let PB,
  brumaT = 0,
  flAnt = 0,
  fumT = 0,
  friT = 9;
const _cl = V3(),
  CALOR = {};
function clima(dt) {
  arteU.tt.value = G.t;
  ouvido();
  if (!PB || arteU.aOn.value < 0.5) {
    if (PB) {
      PB.clear();
      PB.step(dt);
    }
    arteU.calor.value.w = 0;
    return;
  }
  if (arteU.dOn.value) vidaNoAr(dt, G.t);
  const c = camera.position;
  brumaT -= dt;
  if (brumaT <= 0) {
    brumaT = q.n ? 0.17 : 0.4;
    const x = c.x + rnd(-20, 20),
      noTrilho = Math.random() < 0.68;
    if (noTrilho) {
      if (Math.abs(x) < 38)
        PB.emit(
          x,
          rnd(0.2, 0.45),
          18.5 + rnd(-2.4, 2.4),
          rnd(0.12, 0.4),
          0.03,
          rnd(-0.1, 0.1),
          rnd(5, 8),
          rnd(1.2, 1.8),
          rnd(3, 4.4),
          0x8e7c63,
          0.12,
        );
    } else {
      const a = rnd(TAU),
        r = rnd(3.4, 6);
      PB.emit(
        Math.cos(a) * r,
        rnd(0.15, 0.4),
        Math.sin(a) * r,
        Math.cos(a) * 0.22,
        0.05,
        Math.sin(a) * 0.22,
        rnd(4, 6),
        1,
        rnd(2.4, 3.4),
        0xa08d72,
        0.1,
      );
    }
  }
  // cano quente: cada disparo esquenta, o tempo esfria; passa de um terço e solta um fio de fumaça
  const v = vm.cur,
    id = v && v.id,
    k = (v && v.f.esquenta) || 0;
  for (const i in CALOR) CALOR[i] = Math.max(0, CALOR[i] - dt * (i === id ? 0.11 : 0.2));
  friT += dt;
  if (vm.fl > flAnt && k) {
    CALOR[id] = Math.min(1, (CALOR[id] || 0) + k);
    friT = 0;
  }
  flAnt = vm.fl;
  const h = CALOR[id] || 0,
    w = arteU.calor.value;
  w.w = 0;
  if (!k || !vm.root.visible || h < 0.02) return;
  _cl.setFromMatrixPosition(v.piv.muzzle.matrixWorld);
  w.set(_cl.x, _cl.y, _cl.z, clamp((h - 0.35) / 0.65, 0, 1));
  fumT -= dt;
  if (h > 0.3 && friT > 0.1 && friT < 2.6 && fumT <= 0) {
    fumT = 0.045;
    const t = Math.tan((camera.fov * PI) / 360) / Math.tan((vmCam.fov * PI) / 360),
      p = camera.localToWorld(_cl.set(_cl.x * t, _cl.y * t, _cl.z));
    PB.emit(
      p.x,
      p.y,
      p.z,
      rnd(-0.03, 0.03),
      rnd(0.16, 0.3),
      rnd(-0.03, 0.03),
      rnd(0.7, 1.2),
      0.018,
      rnd(0.09, 0.15),
      0xd9cfc0,
      0.34 * h * (1 - 0.8 * P.ads),
      -0.15,
      0.5,
    );
  }
}

const POOL = {};
function initFx() {
  carregaSons();
  PA = new Parts(1100, true);
  PN = new Parts(700, false);
  PB = new Parts(360, false);
  PB.m.uniforms.k = PN.m.uniforms.k;
  PB.o.renderOrder = 4; // mesma escala, também na luneta
  const tr = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.5, 0.12, 1, 5).rotateX(PI / 2),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
    90,
  );
  for (let i = 0; i < 90; i++) tr.setColorAt(i, COR_TR);
  POOL.tr = {m: tr, a: Array.from({length: 90}, () => ({l: 0})), i: 0};
  const h = cv(64),
    g = h.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(8,6,5,1)');
  g.addColorStop(0.3, 'rgba(14,11,9,.95)');
  g.addColorStop(0.42, 'rgba(150,135,110,.4)');
  g.addColorStop(1, 'rgba(20,15,10,0)');
  h.fillStyle = g;
  h.fillRect(0, 0, 64, 64);
  const dc = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: toTex(h.c, true),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    }),
    160,
  );
  POOL.dc = {m: dc, i: 0};
  const mk = (geo, n, mat = matProp) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    m.castShadow = true;
    return {
      m,
      i: 0,
      a: Array.from({length: n}, () => ({l: 0, p: V3(), v: V3(), q: new THREE.Quaternion(), w: V3(), s: 1})),
    };
  };
  const gp = new Painter();
  gp.gear(1, 11, 0.22, 'brass', 0, 0, 0, 'z', 0.3, 4);
  POOL.gear = mk(gp.build(), 110);
  const sp = new Painter();
  sp.cyl(0.5, 0.5, 2.6, 'latao', 0, 0, 0, 'y', 8).cyl(0.56, 0.56, 0.2, 'latao', 0, -1.3, 0, 'y', 8);
  POOL.shell = mk(sp.build(), 46);
  for (const k in POOL) {
    const m = POOL[k].m;
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(35048);
    clearInst(m);
    scene.add(m);
  }
  const pr = new Painter();
  pr.cyl(0.0035, 0.0022, 0.13, 'steel', 0, 0, 0.02, 'z', 6).cyl(0.0085, 0.0085, 0.004, 'steel', 0, 0, -0.045, 'z', 8);
  POOL.prego = {m: new THREE.InstancedMesh(pr.build(), matProp, 120), i: 0};
  clearInst(POOL.prego.m);
  POOL.prego.m.frustumCulled = false;
  scene.add(POOL.prego.m);
  const bolt = new THREE.BufferGeometry();
  bolt.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24 * 40 * 3), 3).setUsage(35048));
  POOL.bolt = {
    m: new THREE.LineSegments(
      bolt,
      new THREE.LineBasicMaterial({
        color: new THREE.Color(2.5, 6, 8),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    ),
    a: [],
    i: 0,
  };
  POOL.bolt.m.frustumCulled = false;
  scene.add(POOL.bolt.m);
}
function clearInst(m) {
  _m4.makeScale(0, 0, 0);
  for (let i = 0; i < m.count; i++) m.setMatrixAt(i, _m4);
  m.instanceMatrix.needsUpdate = true;
}
const COR_TR = new THREE.Color(4, 2.5, 1),
  COR_MAG = new THREE.Color(8, 0.55, 0.3);
function tracer(a, b, w = 0.022, sp = 190, cor = COR_TR) {
  const P = POOL.tr,
    t = P.a[(P.i = (P.i + 1) % P.a.length)];
  P.m.setColorAt(P.i, cor);
  P.m.instanceColor.needsUpdate = true;
  t.fx = 0;
  t.a = a.clone();
  t.d = b.clone().sub(a);
  t.L = t.d.length();
  if (t.L < 2) return;
  t.d.normalize();
  t.x = 0;
  t.w = w;
  t.sp = sp;
  t.l = 1;
}
function bolt(a, b, amp = 0.22) {
  const P = POOL.bolt;
  for (let k = 0; k < 2; k++) P.a.push({a: a.clone(), b: b.clone(), amp: amp * (k + 1), l: 0.16});
  if (P.a.length > 22) P.a.splice(0, P.a.length - 22);
}
// Feixe parado que afina até sumir.
function feixe(a, b, w, dur, cor) {
  tracer(a, b, w, 1, cor);
  const t = POOL.tr.a[POOL.tr.i];
  if (t.L >= 2) t.fx = t.l = dur;
}
// Rastro do Fuzil Magneto: espiral de faíscas vermelhas em volta do feixe.
function rastro(a, b) {
  const d = b.clone().sub(a),
    L = d.length();
  if (L < 1) return;
  d.normalize();
  const u = V3(-d.z, 0, d.x).normalize(),
    v = u.clone().cross(d),
    k = Math.min(150, (L * 7) | 0);
  for (let i = 0; i < k; i++) {
    const t = ((i + Math.random()) / k) * L,
      g = t * 2.4,
      r = 0.06,
      c = Math.cos(g),
      s = Math.sin(g),
      x = u.x * c + v.x * s,
      y = u.y * c + v.y * s,
      z = u.z * c + v.z * s;
    PA.emit(
      a.x + d.x * t + x * r,
      a.y + d.y * t + y * r,
      a.z + d.z * t + z * r,
      x * 0.3,
      y * 0.3,
      z * 0.3,
      rnd(0.4, 0.72),
      0.065,
      0.008,
      i % 4 ? 0xff2614 : 0xff9a78,
      1.5,
      0,
      1,
    );
  }
}
function decal(p, n, s = 0.09) {
  const P = POOL.dc;
  P.i = (P.i + 1) % P.m.count;
  _q.setFromUnitVectors(V3(0, 0, 1), n);
  _m4.compose(p.clone().addScaledVector(n, 0.012), _q, V3(s, s, s));
  P.m.setMatrixAt(P.i, _m4);
  P.m.instanceMatrix.needsUpdate = true;
}
function crava(p, d) {
  const P = POOL.prego;
  P.i = (P.i + 1) % P.m.count;
  _q.setFromUnitVectors(V3(0, 0, 1), d);
  _m4.compose(p, _q, V3(1, 1, 1));
  P.m.setMatrixAt(P.i, _m4);
  P.m.instanceMatrix.needsUpdate = true;
} // pregos ficam cravados na parede
function debris(k, p, v, s, life = 5) {
  const P = POOL[k],
    d = P.a[(P.i = (P.i + 1) % P.a.length)];
  d.p.copy(p);
  d.v.copy(v);
  d.w.set(rnd(-14, 14), rnd(-14, 14), rnd(-14, 14));
  d.q.random();
  d.s = s;
  d.l = life;
  d.c = 0;
}
function gears(p, n, sp) {
  for (let i = 0; i < n; i++)
    debris('gear', p, V3(rnd(-sp, sp), rnd(sp * 0.3, sp * 1.1), rnd(-sp, sp)), rnd(0.035, 0.11), rnd(3, 6));
}
function stepFx(dt) {
  PA.step(dt);
  PN.step(dt);
  clima(dt);
  PB.step(dt);
  const T = POOL.tr;
  for (let i = 0; i < T.a.length; i++) {
    const t = T.a[i];
    if (t.l <= 0) continue;
    if (t.fx) {
      t.l -= dt;
      const k = Math.max(0, t.l / t.fx) ** 1.5 * t.w;
      _m4.compose(
        t.a.clone().addScaledVector(t.d, t.L / 2),
        _q.setFromUnitVectors(V3(0, 0, 1), t.d),
        V3(k, k, k ? t.L : 0),
      );
      T.m.setMatrixAt(i, _m4);
      continue;
    }
    t.x += t.sp * dt;
    const e = Math.min(t.x, t.L),
      s = Math.max(0, t.x - 6.5);
    if (s >= t.L) {
      t.l = 0;
      _m4.makeScale(0, 0, 0);
    } else {
      const m = (e + s) / 2;
      _m4.compose(
        t.a.clone().addScaledVector(t.d, m),
        _q.setFromUnitVectors(V3(0, 0, 1), t.d),
        V3(t.w, t.w, Math.max(0.01, e - s)),
      );
    }
    T.m.setMatrixAt(i, _m4);
  }
  T.m.instanceMatrix.needsUpdate = true;
  for (const k of ['gear', 'shell']) {
    const P = POOL[k];
    for (let i = 0; i < P.a.length; i++) {
      const d = P.a[i];
      if (d.l <= 0) continue;
      d.l -= dt;
      if (d.v.lengthSq() > 0.002) {
        d.v.y -= 16 * dt;
        const sp = d.v.length() * dt;
        if (sp > 1e-4) {
          const n = d.v.clone().normalize(),
            h = ray(d.p.x, d.p.y, d.p.z, n.x, n.y, n.z, sp + 0.03);
          if (HIT.c && h < sp + 0.03) {
            d.p.addScaledVector(n, Math.max(0, h - 0.03));
            const vn = d.v.x * HIT.nx + d.v.y * HIT.ny + d.v.z * HIT.nz;
            if (k === 'shell') somCapsula(d, -vn);
            d.v.x -= 1.45 * vn * HIT.nx;
            d.v.y -= 1.45 * vn * HIT.ny;
            d.v.z -= 1.45 * vn * HIT.nz;
            d.v.multiplyScalar(0.62);
            d.w.multiplyScalar(0.6);
            if (d.v.length() < 0.5 && HIT.ny > 0.5) d.v.set(0, 0, 0);
          } else d.p.addScaledVector(d.v, dt);
        }
        _q.setFromEuler(_e.set(d.w.x * dt, d.w.y * dt, d.w.z * dt));
        d.q.premultiply(_q);
      }
      const s = d.l <= 0 ? 0 : d.s * Math.min(1, d.l * 2);
      _m4.compose(d.p, d.q, V3(s, s, s));
      P.m.setMatrixAt(i, _m4);
    }
    P.m.instanceMatrix.needsUpdate = true;
  }
  const B = POOL.bolt,
    a = B.m.geometry.attributes.position;
  let n = 0;
  B.a = B.a.filter(b => (b.l -= dt) > 0);
  for (const b of B.a) {
    const L = b.b.clone().sub(b.a),
      k = 18;
    let p = b.a.clone();
    for (let i = 1; i <= k; i++) {
      const q = b.a.clone().addScaledVector(L, i / k);
      if (i < k) q.add(V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(b.amp));
      a.setXYZ(n++, p.x, p.y, p.z);
      a.setXYZ(n++, q.x, q.y, q.z);
      p = q;
    }
  }
  B.m.geometry.setDrawRange(0, n);
  a.needsUpdate = true;
  flashL.intensity = Math.max(0, flashL.intensity - dt * flashL.intensity * 18 - dt * 4);
}
function flash(p, i, col = 0xffb35c) {
  if (i < flashL.intensity) return;
  flashL.position.copy(p);
  flashL.color.set(col);
  flashL.intensity = i;
}
function impact(p, n, mat, big = 1) {
  if (mat === 'metal') spark(p.x, p.y, p.z, 5 * big, 4, 0xffc070, n.x, n.y, n.z);
  else {
    spark(p.x, p.y, p.z, 1, 2.5, 0xffa050, n.x, n.y, n.z);
    PN.emit(
      p.x,
      p.y,
      p.z,
      n.x * 0.8,
      n.y * 0.8 + 0.3,
      n.z * 0.8,
      0.6,
      0.08,
      0.5 * big,
      mat === 'wood' ? 0x7a5636 : 0xa08c72,
      0.55,
      0,
      2,
    );
  }
  decal(p, n, rnd(0.07, 0.11));
  somBala(p, mat);
}
let shake = 0;
function boomFx(p, r) {
  flash(p.clone().setY(p.y + 1), 90 * r);
  for (let i = 0; i < 26; i++) {
    const a = rnd(TAU),
      e = rnd(-0.2, 1),
      s = rnd(1, 3.6) * r * 0.5;
    PA.emit(
      p.x,
      p.y + 0.3,
      p.z,
      Math.cos(a) * s,
      e * s + 1,
      Math.sin(a) * s,
      rnd(0.22, 0.55),
      0.5 * r * 0.4,
      rnd(1.2, 2.4) * r * 0.34,
      pick([0xff7a22, 0xffb040, 0xff5210]),
      2.4,
      0,
      3,
    );
  }
  for (let i = 0; i < 18; i++) {
    const a = rnd(TAU),
      s = rnd(0.6, 2.6) * r * 0.45;
    PN.emit(
      p.x,
      p.y + 0.4,
      p.z,
      Math.cos(a) * s,
      rnd(0.6, 3),
      Math.sin(a) * s,
      rnd(1.1, 2.8),
      0.7,
      rnd(2.4, 4.6) * r * 0.28,
      pick([0x3a302a, 0x574a40, 0x857765]),
      0.8,
      -0.5,
      1.5,
    );
  }
  spark(p.x, p.y + 0.3, p.z, 34, 11);
  gears(p.clone().setY(p.y + 0.4), 9, 7);
  const d = p.distanceTo(camera.position);
  shake = Math.max(shake, clamp(1.5 - d / (r * 5), 0, 1.2));
  snd('boom', p, clamp(r / 5, 0.6, 1.5));
}

/* ═════════ Som ═════════ */
/* Gravações em sons/<nome>-<n>.ogg, montadas por sons/gera.py (fontes CC0 e síntese física; créditos em sons/CREDITOS.md).
   SONS: nome: [variações, ganho]. O ganho leva cada som ao volume certo na mixagem quando snd() pede volume 1.
   Se um arquivo faltar, não abrir ou o navegador não ler .ogg, aquele som cai na síntese antiga (SFX, mais abaixo). */
const SONS = {
  rifle: [3, 0.694],
  smg: [4, 0.579],
  vespa: [3, 0.635],
  shot: [3, 0.974],
  bombeio: [3, 0.879],
  sniper: [3, 0.917],
  alav: [3, 0.834],
  gat: [3, 0.695],
  lewis: [3, 0.721],
  revolver: [3, 0.8],
  pistol: [3, 0.392],
  prego: [3, 0.528],
  arc: [3, 0.497],
  magneto: [2, 0.641],
  sinal: [2, 0.528],
  'longe-leve': [3, 0.274],
  'longe-fuzil': [3, 0.278],
  'longe-pesado': [3, 0.234],
  'longe-precisao': [2, 0.586],
  'longe-espingarda': [2, 0.385],
  puxa: [3, 0.397],
  empurra: [3, 0.35],
  encaixe: [3, 0.411],
  trava: [3, 0.403],
  solta: [2, 0.282],
  cartucho: [3, 0.331],
  ferro: [2, 0.236],
  clic: [2, 0.246],
  dente: [4, 0.192],
  capsula: [4, 0.125],
  carga: [1, 0.285],
  step: [5, 0.395],
  stepM: [5, 0.411],
  stepW: [5, 0.264],
  land: [2, 0.239],
  golpe: [3, 0.263],
  zunido: [4, 0.222],
  pancada: [2, 0.453],
  hurt: [3, 0.34],
  quica: [3, 0.166],
  bateM: [4, 0.464],
  bateP: [4, 0.377],
  bateW: [3, 0.47],
  ricochete: [4, 0.197],
  boom: [3, 1.308],
  'longe-boom': [2, 1.275],
  chiado: [2, 0.336],
  valvula: [1, 1.244],
  jato: [3, 0.181],
  chama: [1, 0.718],
  morre: [3, 0.514],
  hit: [2, 0.39],
  head: [2, 0.59],
  kill: [1, 0.282],
  medalha: [1, 0.154],
  serie: [1, 0.23],
  bip: [1, 0.243],
  inspira: [1, 0.053],
  alerta: [1, 0.173],
  apito: [1, 0.312],
  assobio: [1, 0.266],
  helice: [3, 0.378],
  sino: [1, 1.034],
  vitoria: [1, 0.345],
  derrota: [1, 0.311],
  'lp-patio': [1, 0.119],
  'lp-caldeira': [1, 0.46],
  'lp-fornalha': [1, 0.382],
  'lp-engrenagens': [1, 0.332],
  'lp-bomba': [1, 0.265],
  'lp-grelha': [1, 0.143],
  'lp-relogio': [1, 0.385],
  'lp-giro': [1, 0.32],
  'ao-longe-trem': [1, 0.105],
  'ao-longe-martelo': [2, 0.09],
  'ao-longe-trovao': [2, 0.173],
  'eco-patio': [1, 1],
  'eco-galpao': [1, 1],
}; // gerado por sons/gera.py
const BUF = {},
  somCarga = {total: 0, prontos: 0, falhas: [], eco: {}};
let somP = null;
// Busca em segundo plano, oito por vez, sem segurar a tela de início. Os ecos esperam o AudioContext: o convolver exige a taxa dele.
function carregaSons() {
  if (somP) return somP;
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    fila = [];
  for (const k in SONS) for (let i = 1; i <= SONS[k][0]; i++) fila.push([k, i]);
  somCarga.total = fila.length;
  if (!OC) return (somP = Promise.resolve());
  const oc = new OC(1, 1, 44100),
    um = async () => {
      while (fila.length) {
        const [k, i] = fila.shift(),
          f = `sons/${k}-${i}.ogg`;
        try {
          const r = await fetch(f);
          if (!r.ok) throw new Error(r.status);
          const a = await r.arrayBuffer();
          if (k.startsWith('eco-')) somCarga.eco[k] = a;
          else {
            const b = await oc.decodeAudioData(a);
            (BUF[k] || (BUF[k] = [])).push(b);
          }
          somCarga.prontos++;
        } catch (e) {
          somCarga.falhas.push(f);
        }
      }
    };
  return (somP = Promise.all(Array.from({length: 8}, um)).then(() => {
    if (somCarga.falhas.length)
      console.info(`Sons: ${somCarga.falhas.length} de ${somCarga.total} não carregaram; esses usam a síntese`);
    montaLugar();
  }));
}

let AC = null,
  master,
  noiseB,
  voices = 0,
  mundo,
  ambB,
  ecoE,
  ecoS = {},
  lacos = [],
  giroL = null,
  lugarOk = false,
  zumbeL = null;
function initAudio() {
  if (AC) {
    AC.resume();
    return;
  }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'});
  } catch {
    return;
  }
  // mundo e interface entram no mesmo compressor; um limitador no fim segura a soma de tiros e explosões
  const comp = (lim, r, a, s, k) => {
      const c = AC.createDynamicsCompressor();
      c.threshold.value = lim;
      c.ratio.value = r;
      c.attack.value = a;
      c.release.value = s;
      c.knee.value = k;
      return c;
    },
    no = (v, d) => {
      const g = AC.createGain();
      g.gain.value = v;
      g.connect(d);
      return g;
    };
  const cp = comp(-15, 3.2, 0.004, 0.16, 14),
    li = comp(-2.5, 20, 0.001, 0.08, 0);
  cp.connect(li).connect(AC.destination);
  master = no(opt.vol, cp);
  mundo = no(1, master);
  ambB = no(0, mundo);
  ecoE = AC.createGain();
  ecoE.channelCount = 1;
  ecoE.channelCountMode = 'explicit';
  noiseB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
  const d = noiseB.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = AC.createBufferSource(),
    f = AC.createBiquadFilter();
  n.buffer = noiseB;
  n.loop = true;
  f.type = 'lowpass';
  f.frequency.value = 150;
  zumbeL = no(0, master);
  n.connect(f).connect(zumbeL);
  n.start(); // ronco da reserva, mudo quando há gravação
  const h = AC.createPanner();
  h.panningModel = 'HRTF';
  h.connect(no(0, master));
  nz(AC.currentTime, 0.05, 400, 1, 0.001, 'bandpass', h); // acorda a tabela de áudio 3D antes do primeiro tiro
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) AC.suspend();
    else AC.resume();
  });
  setInterval(climaSom, 200);
  montaLugar();
}

/* Cenário: fundo do pátio e máquinas em loop, cada uma no seu lugar do mapa. [som, x, y, z, alcance, volume] */
const LACOS = [
  ['lp-caldeira', 0, 2.2, 0, 3.4, 1],
  ['lp-fornalha', 0, 1.7, -18, 3, 1],
  ['lp-fornalha', 8.4, 1.3, -18.1, 1.5, 0.5],
  ['lp-fornalha', -8.4, 1.3, -18.1, 1.5, 0.5],
  ['lp-engrenagens', -13.1, 3.5, -11.7, 2.2, 1],
  ['lp-engrenagens', 19.7, 2.7, -3.7, 1.8, 0.8],
  ['lp-engrenagens', 28, 11.6, -25.4, 5, 1],
  ['lp-engrenagens', 11, 5.8, 1.4, 1.8, 0.55],
  ['lp-engrenagens', -11, 5.8, 1.4, 1.8, 0.55],
  ['lp-bomba', 24, 1, 0, 2.6, 1],
  ['lp-bomba', -24, 1, 0, 2.6, 1],
  ['lp-relogio', 0, 15, -36, 15, 1],
];
function montaLugar() {
  if (!AC || lugarOk || !BUF['lp-patio']) return;
  lugarOk = true;
  const laco = (k, d, v) => {
    const s = AC.createBufferSource(),
      g = AC.createGain(),
      b = BUF[k][0];
    s.buffer = b;
    s.loop = true;
    g.gain.value = v * SONS[k][1];
    s.connect(g).connect(d);
    s.start(0, rnd(b.duration));
    return [s, g];
  };
  for (const l of [-0.85, 0.85]) {
    const p = AC.createStereoPanner();
    p.pan.value = l;
    p.connect(ambB);
    laco('lp-patio', p, 0.8);
  } // o mesmo fundo em dois pontos diferentes: abre o estéreo
  for (const [k, x, y, z, r, v] of [...LACOS, ...grelhas.map(([x, z]) => ['lp-grelha', x, 0.1, z, 1.1, 1])]) {
    if (!BUF[k]) continue;
    const p = AC.createPanner();
    p.panningModel = 'equalpower';
    p.distanceModel = 'inverse';
    p.refDistance = r;
    p.rolloffFactor = 1.7;
    poe(p, x, y, z);
    p.connect(ambB);
    lacos.push(laco(k, p, v));
  }
  if (BUF['lp-giro']) {
    giroL = laco('lp-giro', mundo, 0);
  }
  for (const k in somCarga.eco)
    AC.decodeAudioData(somCarga.eco[k])
      .then(b => {
        const c = AC.createConvolver(),
          g = AC.createGain();
        c.buffer = b;
        g.gain.value = 0;
        ecoE.connect(c).connect(g).connect(mundo);
        ecoS[k] = g;
      })
      .catch(() => somCarga.falhas.push(k));
}
const poe = (o, x, y, z) => {
  if (o.positionX) {
    o.positionX.value = x;
    o.positionY.value = y;
    o.positionZ.value = z;
  } else o.setPosition(x, y, z);
};
// Cinco vezes por segundo: volume do ambiente por tela, eco de dentro ou de fora e o que acontece além dos muros.
let longeT = 9;
function climaSom() {
  if (!AC || AC.state !== 'running') return;
  const t = AC.currentTime,
    E = G.estado,
    v = (g, x, k = 0.25) => g.gain.setTargetAtTime(x, t, k),
    rec = DEV.som !== 'sintese';
  v(ambB, rec ? ({jogo: 0.68, acaba: 0.4, menu: 0.4, pausa: 0.12}[E] ?? 0.22) : 0);
  const c = camera.position,
    den = Math.abs(c.x) < 16 && c.z < -12 && c.z > -26;
  if (ecoS['eco-patio']) v(ecoS['eco-patio'], den ? 0.08 : 0.4);
  if (ecoS['eco-galpao']) v(ecoS['eco-galpao'], den ? 0.5 : 0);
  if (giroL && E !== 'jogo') v(giroL[1], 0, 0.05);
  if (rec && E !== 'pausa' && (longeT -= 0.2) <= 0) {
    longeT = rnd(11, 26);
    const a = rnd(TAU),
      k = pick(
        arteU.sOn.value
          ? ['ao-longe-trem', 'ao-longe-martelo', 'ao-longe-trovao', 'ao-longe-trovao']
          : ['ao-longe-trem', 'ao-longe-martelo', 'ao-longe-martelo'],
      );
    if (BUF[k]) snd(k, V3(c.x + Math.sin(a) * 6, c.y + 2, c.z + Math.cos(a) * 6), 1);
  }
  const res = !BUF['lp-patio'] || !rec;
  v(zumbeL, res ? 0.16 : 0);
  if (res) {
    if (E === 'pausa' || (climaSom.n = (climaSom.n || 0) + 1) % 8) return;
    for (const k of [0, 0.42]) {
      nz(t + k, 0.09, 420, 3, 0.035, 'bandpass', master);
      osc(t + k, 74, 52, 0.16, 0.05, 'sine', master);
    }
  } // sem as gravações, a batida sintetizada das máquinas
}
// A cada quadro: o ouvido acompanha a câmera; motor das armas de manivela e cano giratório sobe de tom com o giro.
const _ov = V3(),
  _oc = V3();
function ouvido() {
  if (!AC || AC.state !== 'running') return;
  const L = AC.listener,
    p = camera.position;
  _ov.set(0, 0, -1).applyQuaternion(camera.quaternion);
  _oc.set(0, 1, 0).applyQuaternion(camera.quaternion);
  if (L.positionX) {
    L.positionX.value = p.x;
    L.positionY.value = p.y;
    L.positionZ.value = p.z;
    L.forwardX.value = _ov.x;
    L.forwardY.value = _ov.y;
    L.forwardZ.value = _ov.z;
    L.upX.value = _oc.x;
    L.upY.value = _oc.y;
    L.upZ.value = _oc.z;
  } else {
    L.setPosition(p.x, p.y, p.z);
    L.setOrientation(_ov.x, _ov.y, _ov.z, _oc.x, _oc.y, _oc.z);
  }
  if (giroL) {
    const g = G.estado === 'jogo' && P && P.alive && W[P.wid] && W[P.wid].giro && DEV.som !== 'sintese' ? P.giro : 0,
      t = AC.currentTime;
    giroL[1].gain.setTargetAtTime(g * 0.9 * SONS['lp-giro'][1], t, 0.03);
    giroL[0].playbackRate.setTargetAtTime(0.45 + g * 0.75, t, 0.04);
  }
}

/* Variação e camadas */
const FIXO = new Set(
  'hit head kill medalha serie bip alerta apito sino vitoria derrota carga helice assobio inspira ao-longe-trem ao-longe-martelo ao-longe-trovao'.split(
    ' ',
  ),
); // afinação e volume exatos
const SECO = new Set('hit head kill medalha serie bip alerta vitoria derrota inspira sino apito'.split(' ')); // interface e música: sem eco do lugar
const MECA = new Set('puxa empurra encaixe trava solta cartucho ferro clic dente'.split(' ')); // peça pesada soa mais grave
const AO_LONGE = {
  rifle: 'longe-fuzil',
  alav: 'longe-precisao',
  sniper: 'longe-precisao',
  magneto: 'longe-precisao',
  gat: 'longe-pesado',
  lewis: 'longe-pesado',
  shot: 'longe-espingarda',
  bombeio: 'longe-espingarda',
  revolver: 'longe-fuzil',
  smg: 'longe-leve',
  vespa: 'longe-leve',
  prego: 'longe-leve',
  pistol: 'longe-leve',
  boom: 'longe-boom',
};
const passo = m => (m === 'metal' ? 'stepM' : m === 'wood' ? 'stepW' : 'step');
// Bala no cenário: o material decide o som; às vezes ela ricocheteia. No máximo um a cada 22 ms, para a chumbada não virar chiado.
let balaT = 0,
  capT = 0;
function somBala(p, mat) {
  if (!AC) return;
  const t = AC.currentTime;
  if (t - balaT < 0.022) return;
  balaT = t;
  snd(mat === 'metal' ? 'bateM' : mat === 'wood' ? 'bateW' : 'bateP', p);
  if (Math.random() < (mat === 'metal' ? 0.2 : mat === 'wood' ? 0 : 0.08)) snd('ricochete', p, 0.9, 0.012);
}
function somCapsula(d, v) {
  if (!AC || d.c || v < 1.1) return;
  d.c = 1;
  const t = AC.currentTime;
  if (t - capT < 0.05) return;
  capT = t;
  snd('capsula', d.p, clamp(v / 4, 0.35, 1));
}

function nz(t, dur, fr0, q, g, type, out, fr1) {
  const s = AC.createBufferSource();
  s.buffer = noiseB;
  const f = AC.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(fr0, t);
  if (fr1) f.frequency.exponentialRampToValueAtTime(fr1, t + dur);
  f.Q.value = q;
  const a = AC.createGain();
  a.gain.setValueAtTime(g, t);
  a.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  s.connect(f).connect(a).connect(out);
  s.start(t, Math.random());
  s.stop(t + dur + 0.02);
}
function osc(t, f0, f1, dur, g, type, out) {
  const o = AC.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  const a = AC.createGain();
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(g, t + 0.004);
  a.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  o.connect(a).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}
const SFX = {
  rifle(t, o) {
    nz(t, 0.13, 1500, 0.7, 0.75, 'bandpass', o, 380);
    osc(t, 170, 44, 0.13, 0.75, 'triangle', o);
    nz(t + 0.03, 0.24, 5200, 0.6, 0.1, 'highpass', o);
    osc(t + 0.02, 2300, 1900, 0.05, 0.05, 'square', o);
  },
  smg(t, o) {
    nz(t, 0.08, 2100, 0.8, 0.6, 'bandpass', o, 700);
    osc(t, 230, 70, 0.08, 0.5, 'triangle', o);
    osc(t + 0.015, 3100, 2700, 0.03, 0.04, 'square', o);
  },
  shot(t, o) {
    nz(t, 0.3, 900, 0.5, 1.1, 'lowpass', o, 160);
    osc(t, 130, 32, 0.28, 1.1, 'triangle', o);
    nz(t + 0.04, 0.5, 3600, 0.5, 0.14, 'highpass', o);
  },
  sniper(t, o) {
    nz(t, 0.42, 1300, 0.5, 1.1, 'lowpass', o, 130);
    osc(t, 240, 30, 0.34, 1, 'sawtooth', o);
    nz(t + 0.05, 0.8, 4200, 0.5, 0.13, 'highpass', o);
    osc(t, 1700, 900, 0.1, 0.1, 'square', o);
  },
  gat(t, o) {
    nz(t, 0.1, 1150, 0.8, 0.7, 'bandpass', o, 400);
    osc(t, 140, 46, 0.1, 0.75, 'triangle', o);
    osc(t, 900, 700, 0.03, 0.06, 'square', o);
  },
  arc(t, o) {
    for (let i = 0; i < 5; i++) nz(t + i * 0.032, 0.05, rnd(2600, 6000), 4, 0.5, 'bandpass', o);
    osc(t, 1500, 90, 0.24, 0.3, 'sawtooth', o);
    osc(t, 100, 100, 0.3, 0.24, 'square', o);
  },
  revolver(t, o) {
    nz(t, 0.2, 1150, 0.6, 0.95, 'lowpass', o, 220);
    osc(t, 210, 40, 0.18, 0.9, 'triangle', o);
    osc(t + 0.02, 1800, 1500, 0.08, 0.05, 'square', o);
  },
  pistol(t, o) {
    nz(t, 0.08, 2300, 1, 0.55, 'bandpass', o, 900);
    osc(t, 300, 80, 0.09, 0.5, 'triangle', o);
    osc(t, 1300, 2100, 0.06, 0.07, 'triangle', o);
  },
  magneto(t, o) {
    osc(t, 3400, 60, 0.17, 0.5, 'sawtooth', o);
    osc(t, 170, 28, 0.34, 1.1, 'triangle', o);
    nz(t, 0.06, 5200, 0.8, 0.8, 'highpass', o);
    nz(t + 0.015, 0.5, 2600, 0.7, 0.45, 'bandpass', o, 380);
    nz(t, 0.8, 520, 0.5, 0.6, 'lowpass', o, 70);
    osc(t, 1240, 1170, 0.6, 0.1, 'sine', o);
    osc(t, 1873, 1790, 0.42, 0.06, 'sine', o);
  },
  dente(t, o) {
    nz(t, 0.022, 2700, 5, 0.34, 'bandpass', o);
    osc(t, rnd(820, 960), 600, 0.02, 0.08, 'square', o);
  },
  carga(t, o) {
    osc(t, 294, 587, 0.22, 0.22, 'triangle', o);
    osc(t + 0.06, 1174, 1174, 0.26, 0.08, 'sine', o);
    nz(t, 0.06, 4800, 4, 0.36, 'bandpass', o);
    osc(t + 0.02, 520, 360, 0.05, 0.18, 'square', o);
  },
  boom(t, o) {
    nz(t, 1.3, 700, 0.4, 1.6, 'lowpass', o, 50);
    osc(t, 95, 22, 0.9, 1.5, 'sine', o);
    nz(t, 0.1, 3000, 0.5, 0.7, 'highpass', o);
    for (let i = 0; i < 6; i++) osc(t + 0.2 + rnd(0.8), rnd(900, 3400), rnd(700, 2600), 0.1, 0.035, 'triangle', o);
  },
  hit(t, o) {
    osc(t, 1900, 1500, 0.04, 0.22, 'square', o);
  },
  head(t, o) {
    osc(t, 2900, 2600, 0.1, 0.26, 'triangle', o);
    osc(t, 1450, 1300, 0.06, 0.16, 'square', o);
  },
  kill(t, o) {
    osc(t, 1050, 1050, 0.07, 0.2, 'triangle', o);
    osc(t + 0.07, 1570, 1570, 0.2, 0.24, 'triangle', o);
    osc(t + 0.07, 3140, 3140, 0.12, 0.07, 'sine', o);
  },
  hurt(t, o) {
    nz(t, 0.12, 500, 1, 0.6, 'bandpass', o);
    osc(t, 330, 160, 0.1, 0.25, 'square', o);
  },
  step(t, o) {
    nz(t, 0.06, rnd(260, 420), 1.4, 0.32, 'bandpass', o);
    osc(t, 1700, 1500, 0.015, 0.012, 'square', o);
  },
  stepM(t, o) {
    nz(t, 0.07, 900, 5, 0.3, 'bandpass', o);
    osc(t, 520, 480, 0.06, 0.04, 'triangle', o);
  },
  land(t, o) {
    nz(t, 0.14, 240, 1, 0.7, 'lowpass', o);
  },
  clic(t, o) {
    osc(t, 1300, 700, 0.03, 0.14, 'square', o);
  },
  trava(t, o) {
    nz(t, 0.04, 2600, 3, 0.3, 'bandpass', o);
    osc(t, 760, 540, 0.05, 0.14, 'square', o);
  },
  encaixe(t, o) {
    nz(t, 0.05, 1500, 3, 0.45, 'bandpass', o);
    osc(t, 420, 270, 0.07, 0.22, 'square', o);
    nz(t + 0.06, 0.3, 6000, 0.6, 0.1, 'highpass', o);
  },
  chiado(t, o) {
    nz(t, 0.6, 5000, 0.6, 0.22, 'highpass', o);
  },
  prego(t, o) {
    nz(t, 0.05, 3400, 1.2, 0.6, 'bandpass', o, 900);
    osc(t, 190, 60, 0.07, 0.6, 'triangle', o);
    osc(t + 0.008, 2600, 2100, 0.05, 0.1, 'square', o);
    nz(t + 0.03, 0.16, 6500, 0.8, 0.2, 'highpass', o);
  },
  vespa(t, o) {
    nz(t, 0.1, 1500, 0.8, 0.65, 'bandpass', o, 420);
    osc(t, 185, 55, 0.1, 0.62, 'triangle', o);
    osc(t + 0.02, 1500, 1200, 0.03, 0.06, 'square', o);
  },
  bombeio(t, o) {
    nz(t, 0.26, 1200, 0.5, 1.1, 'lowpass', o, 170);
    osc(t, 150, 34, 0.24, 1.05, 'triangle', o);
    nz(t + 0.03, 0.4, 3900, 0.5, 0.12, 'highpass', o);
  },
  alav(t, o) {
    nz(t, 0.24, 1700, 0.5, 1, 'lowpass', o, 200);
    osc(t, 260, 38, 0.22, 0.85, 'sawtooth', o);
    nz(t + 0.04, 0.5, 4600, 0.5, 0.1, 'highpass', o);
    osc(t, 2100, 1300, 0.06, 0.07, 'square', o);
  },
  lewis(t, o) {
    nz(t, 0.13, 1050, 0.8, 0.8, 'bandpass', o, 320);
    osc(t, 150, 42, 0.13, 0.8, 'triangle', o);
    osc(t + 0.01, 1100, 900, 0.04, 0.06, 'square', o);
  },
  sinal(t, o) {
    nz(t, 0.5, 1400, 0.7, 0.7, 'bandpass', o, 5200);
    osc(t, 120, 40, 0.2, 0.8, 'triangle', o);
  },
  chama(t, o) {
    nz(t, 0.9, 700, 0.8, 0.5, 'bandpass', o, 1500);
    nz(t, 0.3, 2800, 0.6, 0.25, 'highpass', o);
  },
  puxa(t, o) {
    nz(t, 0.09, 1300, 2.5, 0.5, 'bandpass', o, 700);
    osc(t + 0.05, 520, 360, 0.05, 0.2, 'square', o);
  },
  empurra(t, o) {
    nz(t, 0.08, 900, 2.5, 0.5, 'bandpass', o, 1900);
    osc(t + 0.05, 380, 260, 0.07, 0.28, 'square', o);
    osc(t + 0.055, 1500, 1100, 0.03, 0.08, 'square', o);
  },
  cartucho(t, o) {
    nz(t, 0.04, 2200, 3, 0.4, 'bandpass', o);
    osc(t, 620, 430, 0.05, 0.18, 'square', o);
  },
  valvula(t, o) {
    nz(t, 2.2, 4200, 0.5, 0.7, 'highpass', o);
    nz(t, 0.6, 900, 1, 0.6, 'bandpass', o, 2600);
    osc(t, 1350, 1700, 0.5, 0.07, 'triangle', o);
  },
  solta(t, o) {
    nz(t, 0.07, 900, 2, 0.35, 'bandpass', o);
    osc(t, 340, 220, 0.06, 0.14, 'square', o);
  },
  ferro(t, o) {
    nz(t, 0.06, 3200, 4, 0.4, 'bandpass', o);
    osc(t, 980, 620, 0.07, 0.16, 'square', o);
    nz(t + 0.05, 0.05, 1800, 3, 0.25, 'bandpass', o);
  },
  inspira(t, o) {
    nz(t, 0.5, 900, 1.2, 0.12, 'bandpass', o, 1900);
  },
  golpe(t, o) {
    nz(t, 0.18, 700, 1, 0.4, 'bandpass', o, 2200);
  },
  pancada(t, o) {
    osc(t, 600, 300, 0.18, 0.4, 'triangle', o);
    nz(t, 0.1, 1200, 1, 0.7, 'bandpass', o);
  },
  quica(t, o) {
    osc(t, 1900, 1600, 0.07, 0.16, 'triangle', o);
    nz(t, 0.03, 2000, 2, 0.2, 'bandpass', o);
  },
  bip(t, o) {
    osc(t, 1250, 1250, 0.06, 0.2, 'square', o);
  },
  morre(t, o) {
    nz(t, 0.5, 2600, 0.5, 0.4, 'highpass', o);
    for (let i = 0; i < 7; i++) osc(t + i * 0.045, rnd(600, 2600), rnd(400, 1800), 0.09, 0.09, 'triangle', o);
    osc(t, 200, 50, 0.3, 0.3, 'sawtooth', o);
  },
  assobio(t, o) {
    osc(t, 1700, 380, 1.1, 0.14, 'sine', o);
  },
  helice(t, o) {
    for (let i = 0; i < 5; i++) nz(t + i * 0.1, 0.09, 190, 2, 0.6, 'bandpass', o);
    osc(t, 52, 50, 0.5, 0.3, 'sawtooth', o);
  },
  sino(t, o) {
    for (const [f, g] of [
      [82, 0.9],
      [164, 0.5],
      [197, 0.45],
      [246, 0.35],
      [329, 0.3],
      [492, 0.2],
      [690, 0.1],
    ])
      osc(t, f, f * 0.996, 3.6, g * 0.5, 'sine', o);
    nz(t, 0.1, 900, 1, 0.4, 'bandpass', o);
  },
  serie(t, o) {
    [523, 659, 784, 1046].forEach((f, i) => {
      osc(t + i * 0.09, f, f, 0.3, 0.16, 'triangle', o);
      osc(t + i * 0.09, f * 2, f * 2, 0.16, 0.05, 'square', o);
    });
  },
  alerta(t, o) {
    for (const k of [0, 0.32, 0.64]) {
      osc(t + k, 460, 620, 0.26, 0.2, 'sawtooth', o);
    }
  },
  medalha(t, o) {
    osc(t, 880, 880, 0.12, 0.13, 'triangle', o);
    osc(t + 0.08, 1318, 1318, 0.25, 0.13, 'triangle', o);
  },
  vitoria(t, o) {
    [392, 523, 659, 784, 659, 784, 1046].forEach((f, i) => {
      for (const m of [1, 0.5, 1.5]) osc(t + i * 0.17, f * m, f * m, i > 5 ? 1.5 : 0.3, 0.1, 'sawtooth', o);
    });
  },
  derrota(t, o) {
    [392, 370, 311, 262].forEach((f, i) => {
      for (const m of [1, 0.5]) osc(t + i * 0.36, f * m, f * m * 0.98, i > 2 ? 1.6 : 0.5, 0.13, 'sawtooth', o);
    });
  },
  apito(t, o) {
    for (const f of [587, 740, 880]) osc(t, f, f * 1.01, 1, 0.09, 'triangle', o);
    nz(t, 1, 3000, 1, 0.12, 'bandpass', o);
  },
};
const FAR = new Set(['boom', 'sniper', 'magneto', 'sino', 'apito', 'helice', 'assobio']),
  ultimo = {};
/* Uma voz: gravação → ganho → ar (o agudo some com a distância) → posição 3D → mundo, com uma parte para o eco do lugar. */
function voz(k, p, v, d, dl, rt) {
  const L = BUF[k],
    n = L.length;
  L.u = n > 1 ? ((L.u ?? 0) + 1 + ((Math.random() * (n - 1)) | 0)) % n : 0;
  const t = AC.currentTime + dl,
    s = AC.createBufferSource(),
    g = AC.createGain();
  s.buffer = L[L.u];
  s.playbackRate.value = rt;
  g.gain.value = v * SONS[k][1];
  s.connect(g);
  let o = g;
  if (d > 7) {
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = clamp(17000 * Math.exp(-d / 30), 900, 17000);
    o.connect(lp);
    o = lp;
  }
  if (!SECO.has(k)) {
    const e = AC.createGain();
    e.gain.value = k.startsWith('longe-') || k.startsWith('ao-') ? 0.06 : 0.17 + Math.min(0.25, d / 60);
    o.connect(e).connect(ecoE);
    s.fx = e;
  }
  if (p && d > 0.35) {
    const pn = AC.createPanner();
    pn.panningModel = voices < 20 ? 'HRTF' : 'equalpower';
    pn.distanceModel = 'linear';
    pn.rolloffFactor = 0;
    poe(pn, p.x, p.y, p.z);
    o.connect(pn);
    o = pn;
  } // a queda com a distância já está no ganho: aqui só a direção
  o.connect(mundo);
  voices++;
  s.onended = () => {
    voices--;
    o.disconnect();
    if (s.fx) s.fx.disconnect();
  };
  s.start(t);
  return g;
}
function snd(k, p, vol = 1, dl = 0) {
  if (!AC || AC.state !== 'running') return;
  if (DEV.som === 'sintese' || !BUF[k]) {
    if (SFX[k]) sintetiza(k, p, vol, dl);
    return;
  }
  let v = vol,
    d = 0,
    lg = 0;
  if (p) {
    d = Math.hypot(p.x - camera.position.x, p.y - camera.position.y, p.z - camera.position.z);
    const L = AO_LONGE[k],
      r = FAR.has(k) ? 24 : 9;
    lg = L && BUF[L] ? suave(clamp((d - 9) / 24, 0, 1)) : 0;
    if (d > r * 8 && !lg) return;
    v *= 1 / (1 + (d / r) ** 1.7);
  }
  if (voices > 52 || (voices > 30 && v < 0.07 && !lg)) return;
  const rt =
      (FIXO.has(k) ? 1 : rnd(0.93, 1.07)) * (!p && MECA.has(k) && P && ARSENAL[P.wid] ? ARSENAL[P.wid].timbre : 1),
    q = FIXO.has(k) ? 1 : rnd(0.86, 1);
  if (lg > 0.04)
    voz(AO_LONGE[k], p, (vol * q * lg) / (1 + (d / 30) ** 1.7), d * 0.35, dl + Math.min(0.16, d / 343), rt); // de longe chega a outra gravação, atrasada pela velocidade do som
  if (v * (1 - lg) < 0.012) return;
  const g = voz(k, p, v * q * (1 - lg * 0.85), d, dl, rt);
  if (!p && AO_LONGE[k]) {
    const u = ultimo[k],
      t = AC.currentTime;
    if (u && t - u[1] < 0.4) u[0].gain.setTargetAtTime(0, t + 0.03, 0.045);
    ultimo[k] = [g, t];
  } // rajada própria: o tiro novo encurta a cauda do anterior
}
function sintetiza(k, p, vol, dl) {
  if (voices > 26) return;
  const g = AC.createGain();
  let v = vol;
  if (p) {
    const dx = p.x - camera.position.x,
      dy = p.y - camera.position.y,
      dz = p.z - camera.position.z,
      d = Math.hypot(dx, dy, dz),
      rng = FAR.has(k) ? 24 : 9;
    if (d > rng * 8) return;
    v *= 1 / (1 + (d / rng) ** 1.7);
    if (v < 0.012) return;
    const r = (dx * Math.cos(camera.rotation.y) - dz * Math.sin(camera.rotation.y)) / (d || 1),
      pn = AC.createStereoPanner();
    pn.pan.value = clamp(r * 0.8, -1, 1) * Math.min(1, d / 3);
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = clamp(17000 * Math.exp(-d / 26), 700, 17000);
    g.connect(lp).connect(pn).connect(master);
  } else g.connect(master);
  g.gain.value = v;
  voices++;
  setTimeout(() => voices--, 320);
  SFX[k](AC.currentTime + dl, g);
}
