/* ═════════ Cena, céu e luz ═════════ */
const HX = 40,
  HZ = 26,
  SUN = V3(-0.56, 0.52, 0.64).normalize(),
  FOGC = new THREE.Color(0x9c9384);
{
  // a névoa espalha a luz do sol: dourada olhando para ele, fria de costas
  const C = THREE.ShaderChunk,
    V = '#ifdef USE_FOG\nvarying vec3 vFogDir;\n#endif\n';
  C.fog_pars_vertex += '\n' + V;
  C.fog_pars_fragment += '\n' + V;
  C.fog_vertex += '\n#ifdef USE_FOG\nvFogDir=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif\n';
  C.fog_fragment = C.fog_fragment.replace(
    'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',
    `float fs=max(dot(normalize(vFogDir),vec3(${SUN.x.toFixed(4)},${SUN.y.toFixed(4)},${SUN.z.toFixed(4)})),0.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(vec3(.84,.96,1.1),vec3(1.75,1.24,.72),smoothstep(-.1,1.,fs)*fs),fogFactor);`,
  );
}
const renderer = new THREE.WebGLRenderer({canvas: $('c'), antialias: true, powerPreference: 'high-performance'});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.info.autoReset = false;
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(75, 1, 0.05, 420);
scene.fog = new THREE.FogExp2(FOGC, 0.0105);
camera.rotation.order = 'YXZ';
camera.layers.enable(1);
const vmScene = new THREE.Scene(),
  vmCam = new THREE.PerspectiveCamera(52, 1, 0.01, 12);

const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {sun: {value: SUN}, t: {value: 0}, k: {value: 1}},
  vertexShader:
    'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 d;uniform vec3 sun;uniform float t,k;${HASH}
  float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+1.7;a*=.5;}return s;}
  void main(){vec3 n=normalize(d);float y=max(n.y,0.);float sd=max(dot(n,sun),0.);
   float ls=smoothstep(-.4,1.,dot(normalize(n.xz+1e-4),normalize(sun.xz)));vec3 hz=mix(vec3(.4,.4,.39),vec3(.92,.58,.27),ls),md=mix(vec3(.3,.35,.38),vec3(.52,.46,.36),ls),zn=vec3(.09,.17,.23);
   vec3 c=mix(hz,md,smoothstep(0.,.2,y));c=mix(c,zn,smoothstep(.12,.72,y));
   c+=vec3(1.,.6,.24)*pow(sd,5.)*.5+vec3(1.,.76,.42)*pow(sd,40.)*.8+vec3(1.,.88,.62)*smoothstep(.9978,.9993,sd)*9.*k;
   vec2 q=n.xz/(y+.16);float f=fb(vec3(q*1.25+t*.006,t*.01)),f2=fb(vec3(q*1.25+sun.xz*.22+t*.006,t*.01));float cl=smoothstep(.4,.7,f)*smoothstep(.0,.2,y);
   vec3 cc=mix(vec3(.17,.18,.21),vec3(1.06,.8,.52),clamp((f-f2)*4.4+.36,0.,1.))+vec3(1.,.66,.32)*pow(sd,7.)*.7;c=mix(c,cc,cl*.88);
   if(n.y<0.)c=mix(hz,vec3(.07,.075,.08),smoothstep(0.,-.2,n.y));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), skyMat);
sky.frustumCulled = false;
sky.renderOrder = -10;
const sun = new THREE.DirectionalLight(0xffbe74, 5.2);
sun.position.copy(SUN).multiplyScalar(90);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.05;
Object.assign(sun.shadow.camera, {left: -50, right: 50, top: 38, bottom: -38, near: 20, far: 170});
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xb2c4d0, 0x86735c, 2.25);
scene.add(hemi);
let molL = null; // reserva, se a luz pré-calculada não carregar
const flashL = new THREE.PointLight(0xffb35c, 0, 16, 1.8);
scene.add(flashL);
function makeEnv() {
  const pm = new THREE.PMREMGenerator(renderer),
    s = new THREE.Scene(),
    m = skyMat.clone();
  m.uniforms.k.value = 0.35;
  m.toneMapped = false;
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), m));
  const b = new THREE.MeshBasicMaterial({color: 0x101213});
  for (let i = 0; i < 14; i++) {
    const q = new THREE.Mesh(new THREE.BoxGeometry(6, sr(6, 17), 6), b),
      a = (i / 14) * TAU;
    q.position.set(Math.cos(a) * 26, 2, Math.sin(a) * 26);
    q.lookAt(0, 2, 0);
    s.add(q);
  }
  const e = pm.fromScene(s, 0.02).texture;
  scene.environment = e;
  scene.environmentIntensity = 1;
  vmScene.environment = e;
  vmScene.environmentIntensity = 1.7;
  pm.dispose();
}

/* ═════════ Colisores e consultas ═════════ */
const COL = []; // {k:'b'|'c', y0,y1, x0,x1,z0,z1 | x,z,r, mat, ns:deixa bala passar, off}
const addBox = (x0, y0, z0, x1, y1, z1, mat = 'stone', o) => {
  const c = {
    k: 'b',
    x0: Math.min(x0, x1),
    x1: Math.max(x0, x1),
    y0,
    y1,
    z0: Math.min(z0, z1),
    z1: Math.max(z0, z1),
    mat,
    ...o,
  };
  COL.push(c);
  return c;
};
const addCyl = (x, z, r, y0, y1, mat = 'metal', o) => {
  const c = {k: 'c', x, z, r, y0, y1, mat, x0: x - r, x1: x + r, z0: z - r, z1: z + r, ...o};
  COL.push(c);
  return c;
};
const HIT = {t: 0, c: null, nx: 0, ny: 0, nz: 0};
function ray(ox, oy, oz, dx, dy, dz, max) {
  // devolve a distância até a parede mais próxima (ou max) e preenche HIT
  let best = max;
  HIT.c = null;
  if (dy < 0) {
    const t = -oy / dy;
    if (t > 0 && t < best) {
      best = t;
      HIT.c = GROUND;
      HIT.nx = 0;
      HIT.ny = 1;
      HIT.nz = 0;
    }
  }
  const ix = 1 / (dx || 1e-9),
    iy = 1 / (dy || 1e-9),
    iz = 1 / (dz || 1e-9);
  for (let i = 0; i < COL.length; i++) {
    const c = COL[i];
    if (c.off || c.ns) continue;
    let a = (c.x0 - ox) * ix,
      b = (c.x1 - ox) * ix,
      t0 = a < b ? a : b,
      t1 = a < b ? b : a,
      ax = 0;
    a = (c.y0 - oy) * iy;
    b = (c.y1 - oy) * iy;
    let lo = a < b ? a : b,
      hi = a < b ? b : a;
    if (lo > t0) {
      t0 = lo;
      ax = 1;
    }
    if (hi < t1) t1 = hi;
    const ty0 = lo,
      ty1 = hi;
    if (t0 > t1) continue;
    a = (c.z0 - oz) * iz;
    b = (c.z1 - oz) * iz;
    lo = a < b ? a : b;
    hi = a < b ? b : a;
    if (lo > t0) {
      t0 = lo;
      ax = 2;
    }
    if (hi < t1) t1 = hi;
    if (t0 > t1 || t1 < 0 || t0 >= best) continue;
    if (c.k === 'c') {
      const ex = ox - c.x,
        ez = oz - c.z,
        A = dx * dx + dz * dz,
        B = ex * dx + ez * dz,
        C = ex * ex + ez * ez - c.r * c.r,
        D = B * B - A * C;
      if (D < 0) continue;
      const s = Math.sqrt(D),
        q0 = (-B - s) / (A || 1e-9),
        q1 = (-B + s) / (A || 1e-9),
        e0 = Math.max(q0, ty0),
        e1 = Math.min(q1, ty1);
      if (e0 > e1 || e0 < 0 || e0 >= best) continue;
      best = e0;
      HIT.c = c;
      if (q0 > ty0) {
        HIT.nx = (ex + dx * e0) / c.r;
        HIT.ny = 0;
        HIT.nz = (ez + dz * e0) / c.r;
      } else {
        HIT.nx = 0;
        HIT.ny = dy < 0 ? 1 : -1;
        HIT.nz = 0;
      }
      continue;
    }
    if (t0 < 0) continue;
    best = t0;
    HIT.c = c;
    HIT.nx = ax ? 0 : -Math.sign(dx);
    HIT.ny = ax === 1 ? -Math.sign(dy) : 0;
    HIT.nz = ax === 2 ? -Math.sign(dz) : 0;
  }
  return (HIT.t = best);
}
const GROUND = {mat: 'stone', ground: 1};
function clear(a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    dz = b.z - a.z,
    l = Math.hypot(dx, dy, dz) || 1e-6;
  return ray(a.x, a.y, a.z, dx / l, dy / l, dz / l, l) >= l - 0.02;
}
function moveBody(b, dt) {
  const st = b.ground ? 0.52 : 0.32;
  b.pos.x += b.vel.x * dt;
  b.pos.z += b.vel.z * dt;
  for (let it = 0; it < 2; it++)
    for (let i = 0; i < COL.length; i++) {
      const c = COL[i];
      if (c.off || c.y1 <= b.pos.y + st || c.y0 >= b.pos.y + b.h) continue;
      const r = b.r;
      if (b.pos.x < c.x0 - r || b.pos.x > c.x1 + r || b.pos.z < c.z0 - r || b.pos.z > c.z1 + r) continue;
      if (c.k === 'c') {
        const dx = b.pos.x - c.x,
          dz = b.pos.z - c.z,
          d = Math.hypot(dx, dz) || 1e-5,
          m = c.r + r;
        if (d < m) {
          b.pos.x = c.x + (dx / d) * m;
          b.pos.z = c.z + (dz / d) * m;
        }
        continue;
      }
      const px = clamp(b.pos.x, c.x0, c.x1),
        pz = clamp(b.pos.z, c.z0, c.z1),
        dx = b.pos.x - px,
        dz = b.pos.z - pz,
        d = Math.hypot(dx, dz);
      if (d > r) continue;
      if (d > 1e-5) {
        b.pos.x = px + (dx / d) * r;
        b.pos.z = pz + (dz / d) * r;
      } else {
        const e = [b.pos.x - c.x0, c.x1 - b.pos.x, b.pos.z - c.z0, c.z1 - b.pos.z],
          k = e.indexOf(Math.min(...e));
        if (k === 0) b.pos.x = c.x0 - r;
        else if (k === 1) b.pos.x = c.x1 + r;
        else if (k === 2) b.pos.z = c.z0 - r;
        else b.pos.z = c.z1 + r;
      }
    }
  b.pos.x = clamp(b.pos.x, -HX + b.r, HX - b.r);
  b.pos.z = clamp(b.pos.z, -HZ + b.r, HZ - b.r);
  let g = 0,
    ce = 99;
  const f = b.r * 0.7;
  b.on = GROUND;
  for (let i = 0; i < COL.length; i++) {
    const c = COL[i];
    if (c.off || b.pos.x < c.x0 - f || b.pos.x > c.x1 + f || b.pos.z < c.z0 - f || b.pos.z > c.z1 + f) continue;
    if (c.k === 'c' && Math.hypot(b.pos.x - c.x, b.pos.z - c.z) > c.r + f) continue;
    if (c.y1 <= b.pos.y + st + 0.001) {
      if (c.y1 > g) {
        g = c.y1;
        b.on = c;
      }
    } else if (c.y0 >= b.pos.y + b.h - 0.4 && c.y0 < ce) ce = c.y0;
  }
  b.vel.y -= 21 * dt;
  const ny = b.pos.y + b.vel.y * dt;
  b.land = 0;
  if (ny <= g || (b.ground && b.vel.y <= 0 && b.pos.y - g < 0.56)) {
    if (!b.ground) b.land = -b.vel.y;
    b.pos.y = g;
    b.vel.y = 0;
    b.ground = true;
  } else {
    b.pos.y = ny;
    b.ground = false;
    if (ny + b.h > ce) {
      b.pos.y = Math.max(g, ce - b.h);
      if (b.vel.y > 0) b.vel.y = 0;
    }
  }
}

/* ═════════ Pátio da Caldeira ═════════ */
const TILE = {cobble: 3.4, brick: 2.6, iron: 2, wood: 1.6, roof: 2.4, fac1: 8, fac2: 8, stone: 3};
const movers = [],
  WB = {},
  prop = new Painter(),
  spinners = [],
  vents = [],
  glows = [],
  barrels = [],
  chimneys = [];
function tb(m, x0, y0, z0, x1, y1, z1, col = 1, o) {
  // bloco texturizado em coordenadas do mundo
  if (x0 > x1) [x0, x1] = [x1, x0];
  if (z0 > z1) [z0, z1] = [z1, z0];
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const p = g.attributes.position,
    n = g.attributes.normal,
    u = g.attributes.uv,
    T = TILE[m];
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(n.getX(i)) > 0.5) u.setXY(i, p.getZ(i) / T, p.getY(i) / T);
    else if (Math.abs(n.getY(i)) > 0.5) u.setXY(i, p.getX(i) / T, p.getZ(i) / T);
    else u.setXY(i, p.getX(i) / T, p.getY(i) / T);
  }
  (WB[m] || (WB[m] = [])).push(g);
  return col
    ? addBox(x0, y0, z0, x1, y1, z1, m === 'iron' || m === 'roof' ? 'metal' : m === 'wood' ? 'wood' : 'stone', o)
    : null;
}
const mx = f => {
  f(1);
  f(-1);
};
function crate(x, z, s = 1.1, y = 0, m = 'wood') {
  const h = s / 2;
  tb(m, x - h, y, z - h, x + h, y + s, z + h);
  const t = 0.07,
    k = m === 'wood' ? 'iron' : 'brassD';
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      prop.box(t * 1.5, s + 0.02, t * 1.5, k, x + a * h, y + h, z + b * h);
      prop.box(s, t, t, k, x, y + h + a * h, z + b * h);
      prop.box(t, t, s, k, x + a * h, y + h + b * h, z);
    }
}
function pipe(pts, r = 0.12, s = 'copper', fl = 1) {
  const P = pts.map(p => V3(...p));
  for (let i = 0; i < P.length - 1; i++) {
    prop.limb(pts[i], pts[i + 1], r, r, s, 10);
    if (fl) {
      const d = P[i + 1].clone().sub(P[i]),
        l = d.length(),
        n = Math.max(1, (l / 2.4) | 0);
      d.normalize();
      for (let k = 0; k <= n; k++) {
        const q = P[i].clone().addScaledVector(d, (l * k) / n);
        prop.limb(
          q.clone().addScaledVector(d, -0.05).toArray(),
          q.clone().addScaledVector(d, 0.05).toArray(),
          r * 1.45,
          r * 1.45,
          'brassD',
          10,
        );
      }
    }
    if (i) prop.sph(r * 1.15, s, ...pts[i]);
  }
}
function lamp(x, z, y = 0, h = 3.6) {
  luz(x, y + h - 0.12, z, 50);
  prop
    .cyl(0.05, 0.08, h, 'iron', x, y + h / 2, z)
    .cyl(0.14, 0.2, 0.35, 'iron', x, y + 0.17, z)
    .tor(0.1, 0.03, 'brassD', x, y + 1.2, z, 'y')
    .cyl(0.12, 0.07, 0.1, 'brass', x, y + h, z)
    .cyl(0.13, 0.1, 0.32, 'lamp', x, y + h + 0.2, z, 'y', 8)
    .casca(
      [
        [0.22, 0],
        [0.14, 0.1],
        [0.04, 0.16],
        [0.02, 0.26],
        [0, 0.265],
      ],
      0.008,
      'brass',
      x,
      y + h + 0.275,
      z,
    );
  for (let i = 0; i < 4; i++)
    prop.box(
      0.02,
      0.36,
      0.02,
      'brassD',
      x + Math.cos(i * 1.57 + 0.78) * 0.13,
      y + h + 0.2,
      z + Math.sin(i * 1.57 + 0.78) * 0.13,
    );
  addCyl(x, z, 0.1, y, y + h + 0.5);
  glows.push([x, y + h + 0.2, z, 1.4, 0xe8a45c]);
}
function wallLamp(x, y, z, nx, nz) {
  luz(x + nx * 0.42, y - 0.22, z + nz * 0.42, 26);
  prop
    .limb([x - nx * 0.05, y, z - nz * 0.05], [x + nx * 0.35, y + 0.12, z + nz * 0.35], 0.025, 0.025, 'brassD')
    .push(x + nx * 0.005, y, z + nz * 0.005, 0, Math.atan2(nx, nz))
    .cyl(0.075, 0.085, 0.05, 'brassD', 0, 0, 0, 'z', 14)
    .pop()
    .cyl(0.1, 0.1, 0.22, 'lamp', x + nx * 0.38, y - 0.02, z + nz * 0.38, 'y', 10)
    .casca(
      [
        [0.17, 0],
        [0.1, 0.09],
        [0.02, 0.14],
        [0, 0.142],
      ],
      0.008,
      'brass',
      x + nx * 0.38,
      y + 0.09,
      z + nz * 0.38,
    )
    .cyl(0.11, 0.06, 0.06, 'brass', x + nx * 0.38, y - 0.15, z + nz * 0.38);
  glows.push([x + nx * 0.4, y, z + nz * 0.4, 1.25, 0xff9a3c]);
}
function spinGear(r, t, x, y, z, ax, sp, sty = 'brass', d = 0.22, spk = 5) {
  const p = new Painter();
  p.gear(r, t, d, sty, 0, 0, 0, 'z', 0.3, spk).cyl(r * 0.2, r * 0.2, d * 1.5, 'gun', 0, 0, 0, 'z', 16);
  for (let i = 0; i < spk; i++)
    p.sph(
      r * 0.035,
      'steel',
      Math.cos((i / spk) * TAU) * r * 0.27,
      Math.sin((i / spk) * TAU) * r * 0.27,
      d * 0.55,
      1,
      1,
      1,
      8,
    );
  const m = p.mesh(),
    g = new THREE.Group();
  g.position.set(x, y, z);
  if (ax === 'x') g.rotation.y = PI / 2;
  if (ax === 'y') g.rotation.x = PI / 2;
  g.add(m);
  scene.add(g);
  spinners.push([m, sp]);
  return g;
}
function stairs(x0, x1, z0, dz, n, y0, rise, run, m = 'iron') {
  for (let i = 0; i < n; i++) {
    const a = z0 + dz * run * i,
      b = z0 + dz * run * (i + 1);
    tb(m, x0, 0, a, x1, y0 + rise * (i + 1), b);
    prop.box(Math.abs(x1 - x0) + 0.04, 0.05, 0.07, 'brassD', (x0 + x1) / 2, y0 + rise * (i + 1) - 0.02, a + dz * 0.02);
  }
}
function stairsX(z0, z1, x0, dx, n, y0, rise, run, m = 'iron') {
  for (let i = 0; i < n; i++) {
    const a = x0 + dx * run * i,
      b = x0 + dx * run * (i + 1);
    tb(m, a, 0, z0, b, y0 + rise * (i + 1), z1);
    prop.box(0.07, 0.05, Math.abs(z1 - z0) + 0.04, 'brassD', a + dx * 0.02, y0 + rise * (i + 1) - 0.02, (z0 + z1) / 2);
  }
}
function rail(x0, z0, x1, z1, y, y2 = y) {
  const l = Math.hypot(x1 - x0, z1 - z0),
    n = Math.max(1, Math.round(l / 1.3));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    prop
      .cyl(0.025, 0.025, 1, 'iron', lerp(x0, x1, t), lerp(y, y2, t) + 0.5, lerp(z0, z1, t), 'y', 7)
      .sph(0.045, 'latao', lerp(x0, x1, t), lerp(y, y2, t) + 1.03, lerp(z0, z1, t), 1, 1, 1, 8);
  }
  for (const h of [0.5, 1])
    prop.limb(
      [x0, y + h, z0],
      [x1, y2 + h, z1],
      h > 0.6 ? 0.035 : 0.018,
      h > 0.6 ? 0.035 : 0.018,
      h > 0.6 ? 'latao' : 'iron',
      7,
    );
  if (y === y2) addBox(x0 - 0.04, y, z0 - 0.04, x1 + 0.04, y + 1.02, z1 + 0.04, 'metal', {ns: 1});
}
function barrel(x, z, y = 0) {
  const c = addCyl(x, z, 0.34, y, y + 1.02);
  c.barrel = barrels.length;
  barrels.push({x, y, z, c, hp: 45, alive: true});
}
function tank(x, z, r, h, y = 0, s = 'copper') {
  prop.cyl(r, r, h, s, x, y + h / 2, z, 'y', 26).dome(r * 0.992, s, x, y + h, z, 0.55);
  for (let k = 0; k <= 3; k++)
    prop.cyl(r + 0.04, r + 0.04, 0.12, 'brassD', x, y + 0.1 + ((h - 0.2) * k) / 3, z, 'y', 26);
  for (let i = 0; i < 16; i++)
    for (const k of [0, 1, 2, 3])
      prop.sph(
        0.04,
        'brass',
        x + Math.cos((i / 16) * TAU) * (r + 0.05),
        y + 0.1 + ((h - 0.2) * k) / 3,
        z + Math.sin((i / 16) * TAU) * (r + 0.05),
        1,
        1,
        1,
        6,
      );
  addCyl(x, z, r, y, y + h + r * 0.4);
}
function chimney(x, z, r, y, h, sm) {
  prop.lathe(
    [
      [r * 1.25, 0],
      [r * 1.2, h * 0.05],
      [r, h * 0.08],
      [r * 0.78, h * 0.93],
      [r * 0.95, h * 0.95],
      [r * 0.95, h],
      [r * 0.7, h],
    ],
    [0x4a3a34, 0, 0.92],
    x,
    y,
    z,
    'y',
    16,
  );
  for (const k of [0.3, 0.55, 0.8])
    prop.cyl(r * (1.03 - k * 0.24), r * (1.03 - k * 0.24), 0.25, 'iron', x, y + h * k, z, 'y', 16);
  if (sm) chimneys.push([x, y + h, z, r]);
}

/* Teto da fundição: as colunas sustentam duas longarinas em I; nelas se apoiam as travessas, e nas travessas as chapas, a claraboia, o trilho da ponte
   rolante, o eixo das polias e as luminárias. Só desenho: as chapas que fazem colisão são os tb('roof') de sempre. */
function perfilI(x0, x1, y, z, h, w) {
  const l = x1 - x0,
    c = (x0 + x1) / 2;
  prop
    .box(l, h - 0.08, 0.05, 'iron', c, y, z)
    .box(l, 0.045, w, 'iron', c, y + h / 2 - 0.022, z)
    .box(l, 0.045, w, 'iron', c, y - h / 2 + 0.022, z);
}
function tetoFundicao(FH) {
  const X = [-14, -10, -6, -2, 2, 6, 10, 14];
  for (const x of X) prop.box(0.16, 0.3, 13.9, 'iron', x, FH - 0.1, -19.1); // travessas, da parede sul à norte
  for (const z of [-15.4, -22.6]) {
    perfilI(-15.6, 15.6, 5.15, z, 0.4, 0.26);
    for (const x of X) {
      for (const k of [-1, 1]) prop.box(0.03, 0.3, 0.22, 'iron', x + k * 0.1, 5.15, z);
      det.box(0.3, 0.03, 0.34, 'gun', x, 5.35, z);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) det.sph(0.02, 'steel', x + a * 0.12, 5.32, z + b * 0.15, 1, 1, 1, 6);
    }
    for (const s of [-1, 1]) prop.box(0.1, 0.7, 0.6, 'iron', s * 15.47, 5.0, z);
  }
  for (let x = -15; x <= 15; x += 0.75)
    for (const z of [-15.4, -22.6])
      for (const k of [-1, 1]) det.sph(0.018, 'steel', x, 4.99, z + k * 0.1, 1, 0.7, 1, 5);
  // claraboia: caixilhos sobre os dois vãos, com restos de vidro nos cantos
  _s0 = _s;
  _s = 8118;
  for (const [a, b] of [
    [-22.6, -19.4],
    [-16.4, -13.6],
  ]) {
    const m = (a + b) / 2,
      l = b - a;
    for (const z of [a, b]) prop.box(32, 0.2, 0.09, 'iron', 0, FH + 0.3, z);
    prop.box(31.6, 0.12, 0.09, 'iron', 0, FH + 0.12, m);
    for (let x = -15; x <= 15; x++) {
      if (Math.abs(Math.abs(x) - 8.4) < 0.5 && a < -20) continue;
      det.box(0.045, 0.07, l, 'iron', x, FH + 0.22, m);
      for (const [z0, z1] of [
        [a, m],
        [m, b],
      ]) {
        if (x > 14 || sr() < 0.45) continue;
        const c = sr() < 0.5 ? 0 : 1,
          d = sr() < 0.5 ? z0 : z1,
          q = d === z0 ? 1 : -1,
          w = sr(0.25, 0.8),
          h = sr(0.3, (z1 - z0) * 0.85),
          f = new THREE.Shape();
        f.moveTo(0, 0);
        f.lineTo(w, 0);
        f.lineTo(w * sr(0.35, 0.8), h * sr(0.25, 0.5));
        f.lineTo(w * sr(0.1, 0.3), h);
        f.lineTo(0, h * 0.9);
        f.closePath();
        const g = new THREE.ShapeGeometry(f);
        if (c) g.scale(-1, 1, 1);
        g.rotateX((PI / 2) * q);
        const n = g.clone();
        n.index && n.setIndex([...n.index.array].reverse());
        n.attributes.normal.array.forEach((v, i, A) => {
          A[i] = -v;
        });
        for (const e of [g, n]) det.add(e, [0x4f6a66, 0.1, 0.12], x + c, FH + 0.21, d);
      }
    }
  }
  _s = _s0;
  // trilho da ponte rolante, preso sob as travessas
  perfilI(-11.4, 11.4, 5.19, -14.1, 0.3, 0.2);
  for (const x of [-10, -6, -2, 2, 6, 10]) prop.box(0.24, 0.06, 0.3, 'gun', x, 5.345, -14.1);
  for (const s of [-1, 1]) prop.box(0.06, 0.36, 0.3, 'red', s * 11.35, 5.16, -14.1);
  // parede norte por dentro, com três janelas altas sobre a passarela
  tb('brick', -15.5, 0, -HZ, 15.5, FH, -HZ + 0.03, 0);
  for (const x of [-7.6, 0, 7.6]) {
    prop
      .box(2.3, 0.14, 0.2, 'stone', x, 3.92, -HZ + 0.1)
      .box(2.3, 0.18, 0.16, 'stone', x, 5.27, -HZ + 0.08)
      .box(0.14, 1.3, 0.14, 'stone', x - 1.08, 4.6, -HZ + 0.07)
      .box(0.14, 1.3, 0.14, 'stone', x + 1.08, 4.6, -HZ + 0.07)
      .box(2.06, 1.24, 0.03, [0xffb45e, 0, 0.5, 1.05], x, 4.59, -HZ + 0.045);
    for (let i = 1; i < 6; i++) prop.box(0.035, 1.24, 0.05, 'iron', x - 1.03 + i * 0.343, 4.59, -HZ + 0.07);
    for (const y of [4.3, 4.7, 5.0]) prop.box(2.06, 0.035, 0.05, 'iron', x, y, -HZ + 0.07);
  }
}
let _s0 = 0;
function buildMap() {
  comAlias(AL_MAPA, true, montaPatio);
}
function montaPatio() {
  _s = 4242;
  // Praça central: a Grande Caldeira
  tb('iron', -6, 0, -5, 6, 1, 5);
  mx(s => {
    stairsX(-2.4, 2.4, s * 7.2, -s, 2, 0, 0.34, 0.6);
    stairs(-1.8, 1.8, s * 6.2, -s, 2, 0, 0.34, 0.6);
    for (const q of [-1, 1]) {
      tb('brick', s * 4.2, 1, q * 4.6, s * 6, 2.05, q * 5);
      tb('brick', s * 5.6, 1, q * 3.2, s * 6, 2.05, q * 4.6);
      tb('stone', s * 4.1, 2.05, q * 4.5, s * 6.1, 2.15, q * 5.1);
      tb('stone', s * 5.5, 2.05, q * 3.1, s * 6.1, 2.15, q * 4.5);
    }
  });
  prop
    .cyl(2.35, 2.6, 0.7, 'iron', 0, 1.35, 0, 'y', 8)
    .cyl(2, 2, 5.4, 'cobre', 0, 4.2, 0, 'y', 32)
    .dome(2, 'cobre', 0, 6.9, 0, 0.7);
  addCyl(0, 0, 2.5, 1, 1.75);
  addCyl(0, 0, 2.05, 1.7, 8);
  for (const y of [1.8, 3, 4.6, 6.1, 6.9]) {
    prop.cyl(2.07, 2.07, 0.2, 'latao', 0, y, 0, 'y', 32);
    for (let i = 0; i < 16; i++)
      prop.sph(0.045, 'brassD', Math.cos((i / 16) * TAU) * 2.09, y, Math.sin((i / 16) * TAU) * 2.09, 1, 1, 1, 6);
  }
  prop.cyl(0.5, 0.6, 2.6, 'iron', 0, 9.2, 0, 'y', 16).lathe(
    [
      [0.5, 0],
      [0.62, 0.3],
      [1, 0.8],
      [0.95, 0.9],
      [0.4, 0.5],
    ],
    'latao',
    0,
    10.3,
    0,
  );
  chimneys.push([0, 11, 0, 0.6]);
  mx(s => {
    pipe(
      [
        [s * 1.9, 6.1, 0],
        [s * 3.3, 6.1, 0],
        [s * 3.3, 1.02, 0],
      ],
      0.17,
      'copper',
    );
    addCyl(s * 3.3, 0, 0.2, 1, 6.5);
    prop
      .tor(0.28, 0.04, 'iron', s * 3.3, 2.5, 0.3, 'z')
      .box(0.54, 0.04, 0.04, 'iron', s * 3.3, 2.5, 0.3)
      .box(0.04, 0.54, 0.04, 'iron', s * 3.3, 2.5, 0.3)
      .cyl(0.06, 0.06, 0.08, 'brassD', s * 3.3, 2.5, 0.31, 'z', 12)
      .cyl(0.032, 0.032, 0.2, 'steel', s * 3.3, 2.5, 0.22, 'z', 8)
      .cyl(0.07, 0.085, 0.07, 'brassD', s * 3.3, 2.5, 0.185, 'z', 12);
    prop
      .cyl(0.62, 0.62, 0.9, 'lit', s * 1.55, 2.35, 0, 'x', 14)
      .cyl(0.75, 0.75, 0.3, 'iron', s * 1.98, 2.35, 0, 'x', 14);
    for (let i = -2; i < 3; i++) prop.box(0.06, 1.1, 0.05, 'gun', s * 2.14, 2.35, i * 0.2);
    glows.push([s * 2.4, 2.35, 0, 2.2, 0xff7a28]);
    luz(s * 2.6, 2.3, 0, 34, 0xff7228);
    vents.push([s * 3.3, 6.4, 0, 1.2, 0.9]);
  });

  // Fundição (norte)
  const FZ = -12,
    FH = 5.6; // parede sul com duas portas e um janelão
  mx(s => {
    tb('brick', s * 2.6, 0, FZ - 0.5, s * 6.4, FH, FZ);
    tb('brick', s * 9.2, 0, FZ - 0.5, s * 16, FH, FZ);
    tb('brick', s * 6.4, 3, FZ - 0.5, s * 9.2, FH, FZ);
    prop.box(3.2, 0.22, 0.76, 'iron', s * 7.8, 3.05, FZ - 0.25);
    tb('stone', s * 6.1, 0, FZ - 0.6, s * 6.45, 3.02, FZ + 0.1, 0);
    tb('stone', s * 9.15, 0, FZ - 0.6, s * 9.5, 3.02, FZ + 0.1, 0);
    tb('brick', s * 15.5, 0, -16.8, s * 16, FH, FZ - 0.5);
    tb('brick', s * 15.5, 0, -HZ, s * 16, FH, -21.4);
    tb('brick', s * 15.5, 3.4, -21.4, s * 16, FH, -16.8);
    prop.box(0.7, 0.22, 4.9, 'iron', s * 15.75, 3.45, -19.1);
  });
  tb('brick', -2.6, 0, FZ - 0.5, 2.6, 1.15, FZ);
  tb('brick', -2.6, 3.5, FZ - 0.5, 2.6, FH, FZ);
  tb('stone', -2.7, 1.15, FZ - 0.6, 2.7, 1.25, FZ + 0.1, 0);
  prop.box(5.4, 0.2, 0.7, 'iron', 0, 3.5, FZ - 0.25);
  for (const [a, b] of [
    [-26, -22.6],
    [-19.4, -16.4],
    [-13.6, -11.7],
  ])
    tb('roof', -16.2, FH, a, 16.2, FH + 0.25, b);
  tetoFundicao(FH);
  for (const x of [-16.1, -8, 0, 8, 16.1]) tb('iron', x - 0.15, FH - 0.02, -25.98, x + 0.15, FH + 0.3, -11.66, 0);
  tb('stone', -16.3, FH + 0.25, -12.1, 16.3, FH + 0.7, -11.6, 0);
  // cadinho com metal derretido
  prop
    .lathe(
      [
        [1.5, 0],
        [1.9, 0.4],
        [2, 1.3],
        [2.12, 1.45],
        [2.05, 1.6],
        [1.8, 1.55],
        [1.75, 1.3],
      ],
      'iron',
      0,
      0,
      -18,
      'y',
      26,
    )
    .cyl(1.78, 1.78, 0.06, [0xff6a1c, 0, 0.5, 7], 0, 1.36, -18, 'y', 24);
  addCyl(0, -18, 2.05, 0, 1.55);
  glows.push([0, 1.7, -18, 5, 0xff6a20]);
  vents.push([0, 1.7, -18, 0.7, 0.5]);
  const mol = new THREE.PointLight(0xff7a2c, 46, 17, 1.7);
  mol.position.set(0, 2.6, -18);
  scene.add(mol);
  molL = mol;
  for (const [x, z] of [
    [0, 1.2],
    [1.1, -0.6],
    [-1.1, -0.6],
  ])
    luz(x, 2.3, -18 + z, 70, 0xff7426);
  luz(0, 3.35, -17.8, 190, 0xff6e22);
  prop
    .lathe(
      [
        [2.2, 0],
        [1.4, 1.1],
        [0.5, 1.5],
        [0.45, 2],
      ],
      'copper',
      0,
      3.7,
      -18,
      'y',
      30,
    )
    .lathe(
      [
        [0.42, 2],
        [0.47, 1.48],
        [1.36, 1.07],
        [2.16, 0],
        [2.2, 0],
      ],
      'brassD',
      0,
      3.7,
      -18,
      'y',
      30,
    )
    .tor(2.2, 0.06, 'brass', 0, 3.7, -18, 'y', TAU, 36)
    .cyl(0.45, 0.45, 1.9, 'copper', 0, 6.55, -18, 'y', 22)
    .cyl(0.56, 0.62, 0.16, 'iron', 0, 5.92, -18, 'y', 22)
    .cyl(0.5, 0.5, 0.1, 'brassD', 0, 7.1, -18, 'y', 22)
    .casca(
      [
        [0.74, 0],
        [0.5, 0.2],
        [0.1, 0.34],
        [0, 0.36],
      ],
      0.02,
      'iron',
      0,
      7.72,
      -18,
      20,
    );
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + PI / 4;
    prop
      .limb(
        [Math.cos(a) * 0.44, 7.45, -18 + Math.sin(a) * 0.44],
        [Math.cos(a) * 0.55, 7.89, -18 + Math.sin(a) * 0.55],
        0.025,
        0.025,
        'iron',
        6,
      )
      .limb(
        [Math.sign(Math.cos(a)) * 1.28, 4.52, -18 + Math.sin(a) * 1.3],
        [Math.sign(Math.cos(a)) * 2, 5.38, -18 + Math.sin(a) * 1.3],
        0.028,
        0.028,
        'iron',
        7,
      );
  }
  mx(s => {
    prop
      .cyl(0.24, 0.24, 0.06, 'brassD', s * 1.95, 0.4, -18, 'x', 16)
      .tube(
        [
          [s * 1.75, 0.4, -18],
          [s * 2.2, 0.42, -18.02],
          [s * 3.4, 0.5, -18.4],
          [s * 3.8, 0.3, -19.6],
          [s * 3.62, 0.24, -22.5],
          [s * 3.6, 0.2, -23],
          [s * 3.6, -0.12, -23.28],
        ],
        0.16,
        'copper',
        30,
      )
      .cyl(0.25, 0.27, 0.05, 'brassD', s * 3.6, 0.025, -23.24, 'y', 16);
  });
  mx(s => {
    for (const z of [-15.4, -22.6])
      for (const x of [5, 11]) {
        prop
          .cyl(0.24, 0.24, 4.7, 'iron', s * x, 2.35, z, 'y', 16)
          .cyl(0.4, 0.4, 0.3, 'brassD', s * x, 0.15, z, 'y', 16)
          .cyl(0.36, 0.25, 0.3, 'brassD', s * x, 4.72, z, 'y', 16)
          .box(0.78, 0.09, 0.56, 'iron', s * x, 4.905, z);
        for (const k of [-1, 1])
          prop.limb([s * x + k * 0.2, 4.3, z], [s * x + k * 0.82, 4.97, z], 0.05, 0.05, 'iron', 7);
        addCyl(s * x, z, 0.3, 0, FH);
      }
    stairsX(-HZ, -23.4, s * 13.7, -s, 7, 0, 0.44, 0.5);
    tb('iron', s * 10.2, 2.95, -HZ, 0, 3.08, -23.4);
    rail(Math.min(0, s * 10.2), -23.4, Math.max(0, s * 10.2), -23.4, 3.08);
    rail(s * 13.55, -23.44, s * 10.2, -23.44, 0.44, 3.08);
    for (const x of [3.4, 6.8, 10]) {
      prop
        .cyl(0.08, 0.08, 2.95, 'iron', s * x, 1.48, -23.5, 'y', 12)
        .cyl(0.16, 0.18, 0.08, 'iron', s * x, 0.04, -23.5, 'y', 12)
        .limb([s * x, 2.3, -23.5], [s * x, 2.94, -24.3], 0.035, 0.035, 'iron', 6)
        .box(0.12, 0.12, 2.5, 'iron', s * x, 2.89, -24.7);
    }
    tb('iron', s * 7.2, 0, -20.6, s * 9.6, 1.15, -18.2);
    prop
      .cyl(0.9, 0.9, 2, 'copper', s * 8.4, 2, -19.4, 'z', 20)
      .tor(0.93, 0.06, 'brass', s * 8.4, 2, -18.8, 'z')
      .tor(0.93, 0.06, 'brass', s * 8.4, 2, -20, 'z')
      .dome(0.9, 'copper', s * 8.4, 2, -18.4, 0.4, PI / 2);
    addBox(s * 7.5, 1.15, -20.4, s * 9.3, 2.9, -18.2, 'metal');
    prop.medidor(0.3, s * 8.4, 2.1, -17.98);
    pipe(
      [
        [s * 8.4, 2.8, -19.9],
        [s * 8.4, 7, -19.9],
      ],
      0.13,
    );
    for (let i = 0; i < 3; i++) {
      const c = Math.cos((i * TAU) / 3 + 0.5),
        e = Math.sin((i * TAU) / 3 + 0.5);
      prop.limb(
        [s * 8.4 + c * 0.13, 6.86, -19.9 + e * 0.13],
        [s * 8.4 + c * 0.27, 7.16, -19.9 + e * 0.27],
        0.016,
        0.016,
        'iron',
        6,
      );
    }
    prop
      .casca(
        [
          [0.34, 0],
          [0.16, 0.14],
          [0, 0.2],
        ],
        0.012,
        'iron',
        s * 8.4,
        7.1,
        -19.9,
        16,
      )
      .box(0.5, 0.07, 0.1, 'iron', s * 8.2, 5.74, -19.9)
      .cyl(0.19, 0.19, 0.1, 'iron', s * 8.4, 5.74, -19.9, 'y', 14);
    crate(s * 13.6, -14, 1.2);
    crate(s * 13.4, -14.1, 0.8, 1.2);
    crate(s * 3.6, -13.6, 1);
    spinGear(0.8, 14, s * 8.4, 1.9, -20.75, 'z', s * 0.9, 'brass', 0.16);
    prop
      .cyl(0.085, 0.085, 0.46, 'steel', s * 8.4, 1.9, -20.56, 'z', 14)
      .cyl(0.2, 0.26, 0.12, 'iron', s * 8.4, 1.9, -20.45, 'z', 18);
    wallLamp(s * 10, 3.1, FZ + 0.02, 0, 1);
    wallLamp(s * 4.4, 3.1, FZ + 0.02, 0, 1);
    wallLamp(s * 16.02, 2.8, -15.9, s, 0);
    wallLamp(s * 12, 2.6, FZ - 0.52, 0, -1);
    for (const [x, z, y] of [
      [2.5, -15.4, 4.95],
      [8, -15.4, 4.95],
      [14, -19, 5.36],
    ]) {
      prop
        .cyl(0.1, 0.1, 0.22, 'lamp', s * x, 4.1, z)
        .cyl(0.045, 0.06, 0.22, 'brassD', s * x, 4.3, z, 'y', 10)
        .casca(
          [
            [0.34, 0],
            [0.13, 0.14],
            [0.06, 0.18],
            [0.05, 0.28],
            [0.02, 0.3],
          ],
          0.01,
          'brassD',
          s * x,
          4.2,
          z,
        )
        .cyl(0.016, 0.016, y - 4.45, 'iron', s * x, (y + 4.45) / 2, z, 'y', 7)
        .cyl(0.07, 0.07, 0.05, 'iron', s * x, y - 0.02, z, 'y', 12);
      glows.push([s * x, 4.1, z, 1.3, 0xff9a3c]);
      luz(s * x, 3.9, z, 46);
    }
  });
  for (const x of [-11, 11]) {
    chimney(x, -24.35, 1, FH + 0.2, 11, 1);
    prop.box(2.9, 0.16, 2.9, 'iron', x, FH + 0.3, -24.35);
  }

  // Passarelas leste e oeste
  mx(s => {
    const a = s * 12,
      b = s * 14.2;
    tb('iron', a, 3.08, -5, b, 3.22, 5);
    for (const q of [-1, 1]) {
      stairs(Math.min(a, b), Math.max(a, b), q * 8.6, -q, 8, 0, 0.4, 0.45);
      for (const x of [a, b]) {
        // corrimão preso na lateral dos degraus, do primeiro degrau até o guarda-corpo de cima
        const C = z => lerp(1.4, 4.22, (8.375 - z) / 3.375);
        prop
          .sph(0.045, 'latao', x, 1.4, q * 8.375, 1, 1, 1, 8)
          .limb([x, 1.4, q * 8.375], [x, 4.22, q * 5], 0.035, 0.035, 'latao', 7)
          .limb([x, 0.9, q * 8.375], [x, 3.72, q * 5], 0.018, 0.018, 'iron', 7);
        for (const i of [0, 3, 6]) {
          const z = 8.375 - 0.45 * i,
            y = 0.4 * (i + 1);
          prop.cyl(0.025, 0.025, C(z) - y + 0.2, 'iron', x, (C(z) + y - 0.2) / 2, q * z, 'y', 7);
          for (const h of [0.06, 0.16]) prop.sph(0.034, 'iron', x, y - h, q * z, 1, 1, 1, 6);
        }
      }
    }
    rail(a, -5, a, 5, 3.22);
    rail(b, -5, b, 5, 3.22);
    for (const z of [-4.4, 0, 4.4])
      for (const x of [a, b]) {
        prop.cyl(0.1, 0.1, 3.1, 'iron', x, 1.55, z, 'y', 10).cyl(0.18, 0.18, 0.2, 'brassD', x, 0.1, z);
        addCyl(x, z, 0.11, 0, 3.08);
      }
    for (const z of [-2.2, 2.2]) prop.box(2.2, 0.16, 0.12, 'brassD', (a + b) / 2, 3, z);
    pipe(
      [
        [s * 13.1, 2.9, -5],
        [s * 13.1, 2.9, 5],
      ],
      0.1,
    );
    tb('iron', a + s * 0.1, 3.22, -1.1, a + s * 0.2, 4.25, 1.1);
  });

  // Casas das bombas
  mx(s => {
    const X = 20,
      Y = 28,
      H = 4,
      t = 0.45,
      d = s * t;
    const w = (x0, z0, x1, z1, y0 = 0, y1 = H) => tb('brick', s * x0, y0, z0, s * x1, y1, z1);
    w(X, -6, X + t, -1.3);
    w(X, 1.3, X + t, 6);
    w(X, -1.3, X + t, 1.3, 2.7);
    w(Y - t, -6, Y, 1.8);
    w(Y - t, 4.4, Y, 6);
    w(Y - t, 1.8, Y, 4.4, 2.7);
    for (const q of [-1, 1]) {
      const z0 = q > 0 ? 6 - t : -6,
        z1 = z0 + t;
      w(X + t, z0, 22.6, z1);
      w(25.4, z0, Y - t, z1);
      w(22.6, z0, 25.4, z1, 0, 1.1);
      w(22.6, z0, 25.4, z1, 2.6);
      tb('stone', s * 22.4, 1.1, z0 - 0.08, s * 25.6, 1.18, z1 + 0.08, 0);
    }
    tb('roof', s * (X - 0.3), H, -6.3, s * (Y + 0.3), H + 0.25, 1.4);
    tb('roof', s * (X - 0.3), H, 5, s * (Y + 0.3), H + 0.25, 6.3);
    tb('roof', s * (X - 0.3), H, 1.4, s * 22.6, H + 0.25, 5);
    tb('roof', s * 25.6, H, 1.4, s * (Y + 0.3), H + 0.25, 5);
    addBox(s * 22.6, H, 1.4, s * 25.6, H + 0.25, 5, 'metal');
    for (const z of [1.45, 2.6, 3.8, 4.95]) prop.box(3.1, 0.16, 0.08, 'iron', s * 24.1, H + 0.2, z);
    for (const x of [22.65, 24.1, 25.55]) prop.box(0.08, 0.16, 3.6, 'iron', s * x, H + 0.2, 3.2);
    prop.box(0.6, 0.18, 2.9, 'iron', s * (X + 0.2), 2.75, 0).box(0.6, 0.18, 2.9, 'iron', s * (Y - 0.2), 2.75, 3.1);
    tank(s * 24, -1.6, 0.95, 2.1, 0, 'cobre');
    prop.cyl(0.3, 0.3, 2.86, 'iron', s * 24.07, 1, 0.6, 'x', 12);
    addBox(s * 22.7, 0, 0.3, s * 25.3, 1.25, 0.95, 'metal');
    prop.rb(2.6, 0.7, 0.7, 'iron', s * 24, 0.35, 0.62);
    spinGear(0.75, 14, s * 22.55, 1.3, 0.62, 'x', s * 1.1, 'brass', 0.14);
    pipe(
      [
        [s * 24, 2.6, -1.6],
        [s * 24, 3.7, -1.6],
        [s * 27.4, 3.7, -1.6],
        [s * 27.4, 0.1, -1.6],
      ],
      0.1,
    );
    chimney(s * 26, -4, 0.5, H, 4.4, 0);
    vents.push([s * 26, 8.6, -4, 0.8, 0.8]);
    glows.push([s * 24, 3.3, 3, 1.3, 0xff9a3c]);
    prop
      .cyl(0.09, 0.09, 0.2, 'lamp', s * 24, 3.3, 3)
      .casca(
        [
          [0.3, 0],
          [0.1, 0.12],
          [0.03, 0.6],
        ],
        0.01,
        'brassD',
        s * 24,
        3.4,
        3,
      )
      .cyl(0.045, 0.05, 0.5, 'brassD', s * 24, 3.63, 3, 'y', 10)
      .limb([s * 24, 3.96, 3], [s * 24.08, 4.16, 3], 0.022, 0.022, 'iron', 7);
    wallLamp(s * (X - 0.02), 3, 1.9, -s, 0);
    wallLamp(s * (Y + 0.02), 3, 0.8, s, 0);
    luz(s * 24, 3.1, 3, 32);
    luz(s * 26.4, 2.7, -4.6, 22);
    glows.push([s * 26.4, 2.9, -4.6, 1, 0xff9a3c]);
    prop
      .cyl(0.06, 0.07, 0.44, 'brassD', s * 26.4, 3.19, -4.6, 'y', 10)
      .cyl(0.08, 0.08, 0.18, 'lamp', s * 26.4, 2.9, -4.6)
      .casca(
        [
          [0.26, 0],
          [0.1, 0.1],
          [0.02, 1.05],
        ],
        0.01,
        'brassD',
        s * 26.4,
        2.98,
        -4.6,
      );
  });

  // Ferrovia (sul)
  for (const z of [17.75, 19.25]) prop.box(90, 0.09, 0.1, 'steel', 0, 0.1, z).box(90, 0.05, 0.2, 'iron', 0, 0.04, z);
  for (let x = -44.75; x < 45; x += 1.05) prop.box(0.32, 0.09, 2.5, [0x3b2517, 0, 0.9], x, 0.03, 18.5);
  const wheels = (xs, y = 0.55, r = 0.5) => {
    for (const x of xs)
      for (const z of [17.7, 19.3])
        prop
          .cyl(r, r, 0.14, 'iron', x, y, z, 'z', 18)
          .tor(r, 0.05, 'steel', x, y, z, 'z', TAU, 18)
          .cyl(0.12, 0.12, 0.2, 'brass', x, y, z, 'z', 10);
  };
  // locomotiva
  wheels([2.1, 3.7, 5.3], 0.75, 0.72);
  wheels([0.6, 7.1, 8.4], 0.5, 0.45);
  prop
    .rb(10.4, 0.42, 2.5, 'iron', 4.7, 1.16, 18.5)
    .cyl(1.02, 1.02, 6.2, 'verdi', 3.5, 2.35, 18.5, 'x', 28)
    .cyl(1.1, 1.1, 0.9, 'gun', 0.1, 2.35, 18.5, 'x', 28)
    .cyl(0.95, 1.05, 0.12, 'brass', -0.4, 2.35, 18.5, 'x', 28)
    .cyl(0.3, 0.3, 0.1, 'brassD', -0.48, 2.35, 18.5, 'x', 16);
  for (const x of [0.6, 2.2, 3.8, 5.4, 6.5]) prop.cyl(1.05, 1.05, 0.07, 'latao', x, 2.35, 18.5, 'x', 28);
  prop
    .lathe(
      [
        [0.3, 0],
        [0.26, 0.9],
        [0.5, 1.3],
        [0.52, 1.5],
        [0.34, 1.42],
        [0.3, 1.16],
      ],
      'latao',
      0.6,
      3.2,
      18.5,
    )
    .cyl(0.31, 0.31, 0.02, 'black', 0.6, 4.37, 18.5, 'y', 18)
    .dome(0.42, 'latao', 2.8, 3.25, 18.5, 1.1)
    .dome(0.36, 'loco', 4.6, 3.25, 18.5, 1.1)
    .cyl(0.24, 0.24, 0.4, 'lamp', -0.6, 3.3, 18.5, 'x', 14)
    .cyl(0.28, 0.28, 0.34, 'latao', -0.38, 3.3, 18.5, 'x', 14);
  glows.push([-0.9, 3.3, 18.5, 2, 0xffc070]);
  vents.push([0.6, 4.7, 18.5, 0.9, 1.1], [1, 0.5, 16.8, 0.8, 0.4]);
  prop
    .lathe(
      [
        [1.2, 0],
        [0.8, 0.3],
        [0.1, 1.1],
        [0, 1.1],
      ],
      'gun',
      -1.4,
      0.1,
      18.5,
      'y',
      4,
      0.6,
      1,
    )
    .tube(
      [
        [1, 3, 17.4],
        [3, 3.05, 17.35],
        [6.6, 3.05, 17.35],
      ],
      0.05,
      'brass',
    )
    .tube(
      [
        [1, 3, 19.6],
        [3, 3.05, 19.65],
        [6.6, 3.05, 19.65],
      ],
      0.05,
      'brass',
    );
  for (const n of [-1, 1])
    prop
      .sph(0.062, 'brassD', 1, 3, 18.5 + n * 1.1, 1, 1, 1, 10)
      .sph(0.062, 'brassD', 6.6, 3.05, 18.5 + n * 1.15, 1, 1, 1, 10);
  for (const z of [17.45, 19.55])
    prop.box(4.6, 0.14, 0.1, 'steel', 3.6, 0.72, z).rb(1.1, 0.55, 0.5, 'brass', 0.6, 0.9, z);
  for (const n of [-1, 1]) {
    const Z = d => 18.5 + n * d;
    for (const x of [1.3, 3, 4.7, 6.4])
      prop
        .limb([x, 2.97, Z(0.76)], [x, x < 2 ? 3.01 : 3.05, Z(x < 2 ? 1.105 : 1.15)], 0.026, 0.026, 'brass', 7)
        .cyl(0.065, 0.065, 0.03, 'brassD', x, 2.99, Z(0.8), 'z', 10); // suportes do corrimão na caldeira
    for (const x of [2.1, 3.7, 5.3])
      prop
        .cyl(0.085, 0.085, 0.26, 'steel', x, 0.75, Z(0.97), 'z', 12)
        .cyl(0.06, 0.06, 0.58, 'steel', x, 0.55, Z(1.15), 'z', 12);
    prop
      .limb([2.1, 0.55, Z(1.42)], [2.1, 0.8, Z(1.43)], 0.05, 0.05, 'steel', 8)
      .cyl(0.12, 0.12, 0.34, 'gun', 0.6, 0.95, Z(1.36), 'z', 14);
  } // eixos e pinos que ligam as bielas às rodas
  prop.rb(0.2, 0.36, 2.35, 'iron', -0.56, 1.08, 18.5);
  for (const z of [17.8, 19.2]) prop.cyl(0.065, 0.065, 0.5, 'gun', -0.72, 0.97, z, 'x', 10);
  prop.box(2.4, 0.12, 2.7, 'verdi', 8.3, 1.4, 18.5);
  for (const z of [17.25, 19.75])
    prop
      .box(2.3, 1.1, 0.1, 'verdi', 8.3, 2, z)
      .box(0.14, 1.3, 0.12, 'brass', 7.2, 3.1, z)
      .box(0.14, 1.3, 0.12, 'brass', 9.4, 3.1, z);
  prop
    .casca(
      [
        [1.8, 0],
        [1.73, 0.1],
        [1.56, 0.2],
        [1.25, 0.29],
        [0.85, 0.355],
        [0.42, 0.39],
        [0, 0.4],
      ],
      0.04,
      'verdi',
      8.3,
      3.7,
      18.5,
      36,
      0.85,
      0.95,
    )
    .box(2.36, 0.07, 2.66, 'verdi', 8.3, 3.7, 18.5)
    .box(0.1, 2.4, 2.6, 'verdi', 7.15, 2.5, 18.5);
  for (const x of [7.75, 8.3, 8.85]) prop.box(0.07, 0.07, 2.5, 'iron', x, 3.64, 18.5);
  prop.medidor(0.2, 7.25, 2.7, 18.2, 0, PI / 2).medidor(0.15, 7.234, 2.75, 18.75, 0, PI / 2);
  addBox(-1.2, 0, 17.2, 9.6, 1.4, 19.8, 'metal');
  addBox(-0.5, 1.4, 17.45, 7.2, 3.35, 19.55, 'metal');
  addBox(7.1, 1.4, 17.2, 9.5, 2.55, 19.8, 'metal');
  addBox(7, 3.7, 17, 9.8, 4, 20, 'metal');
  // tênder de carvão, vagão fechado e vagões-prancha
  wheels([11, 13.4]);
  tb('iron', 10.3, 0.95, 17.2, 14, 2.3, 19.8);
  addBox(10.3, 0, 17.3, 14, 0.95, 19.7, 'metal');
  for (let i = 0; i < 46; i++)
    prop.add(
      new THREE.IcosahedronGeometry(sr(0.14, 0.3), 0),
      'soot',
      sr(10.6, 13.7),
      2.3 + sr(0.16),
      sr(17.5, 19.5),
      sr(3),
      sr(3),
      0,
    );
  wheels([-13.2, -6.2]);
  tb('wood', -14.2, 0.8, 17.1, -5.2, 1, 19.9);
  addBox(-14.2, 0, 17.4, -5.2, 0.8, 19.6, 'metal');
  for (const z of [
    [17.1, 17.25],
    [19.75, 19.9],
  ]) {
    tb('wood', -14.2, 1, z[0], -11, 3.6, z[1]);
    tb('wood', -8.4, 1, z[0], -5.2, 3.6, z[1]);
    tb('wood', -11, 3.2, z[0], -8.4, 3.6, z[1]);
  }
  for (const x of [-14.2, -5.35]) tb('wood', x, 1, 17.1, x + 0.15, 3.6, 19.9);
  {
    const f = new THREE.Shape();
    f.moveTo(-1.53, 3.58);
    f.absarc(0, 1.62, 2.5, PI / 2 + 0.66, PI / 2 - 0.66, true);
    f.lineTo(1.53, 3.58);
    f.closePath();
    const g = new THREE.ExtrudeGeometry(f, {depth: 9.3, bevelEnabled: false, curveSegments: 20});
    g.rotateY(PI / 2);
    prop.add(g, 'verdi', -14.35, 0, 18.5);
    for (let i = 0; i < 9; i++) {
      const x = -14.1 + i * 1.1;
      prop.add(
        new THREE.TorusGeometry(2.51, 0.035, 5, 20, 1.26).rotateZ(PI / 2 - 0.63).rotateY(PI / 2),
        'brassD',
        x,
        1.62,
        18.5,
      );
    }
    for (const x of [-12.4, -9.7, -7])
      prop.cyl(0.17, 0.2, 0.34, 'gun', x, 4.22, 18.5, 'y', 14).casca(
        [
          [0.32, 0],
          [0.22, 0.12],
          [0.05, 0.2],
          [0, 0.205],
        ],
        0.012,
        'gun',
        x,
        4.255,
        18.5,
        14,
      );
    for (const z of [17.05, 19.95]) prop.box(9.4, 0.14, 0.1, 'brass', -9.7, 3.6, z);
  }
  addBox(-14.3, 3.6, 17, -5.1, 4.1, 20, 'metal');
  crate(-12.9, 19, 0.9, 1);
  prop
    .cyl(0.05, 0.06, 0.42, 'brassD', -9.7, 3.45, 18.5, 'y', 10)
    .cyl(0.09, 0.09, 0.2, 'lamp', -9.7, 3.16, 18.5)
    .casca(
      [
        [0.2, 0],
        [0.12, 0.1],
        [0.03, 0.5],
      ],
      0.008,
      'brassD',
      -9.7,
      3.25,
      18.5,
    );
  glows.push([-9.7, 3.16, 18.5, 1.1, 0xff9a3c]);
  luz(-9.7, 3, 18.5, 17);
  crate(-6.4, 17.9, 0.9, 1);
  tb('wood', -11, 0, 16.4, -8.4, 0.5, 17.1);
  tb('wood', -11, 0, 19.9, -8.4, 0.5, 20.6);
  mx(s => {
    const f = s > 0 ? 0 : -1;
    wheels([s * 21, s * 27]);
    tb('wood', s * 20, 0.8, 17.1, s * 28, 1, 19.9);
    addBox(s * 20, 0, 17.4, s * 28, 0.8, 19.6, 'metal');
    crate(s * 21.2, 18.4, 1.3, 1);
    crate(s * 26.6, 18.7, 1.4, 1);
    crate(s * 25, 17.9, 0.8, 1);
    tb('wood', s * 23, 0, 16.5, s * 24.4, 0.5, 17.1);
    tb('wood', s * 23, 0, 19.9, s * 24.4, 0.5, 20.5);
  });
  // plataforma da estação
  tb('stone', -22, 0, 22.4, 22, 0.94, HZ);
  tb('brick', -22, 0.94, HZ - 0.3, 22, 1.4, HZ, 0);
  mx(s => {
    stairsX(22.4, HZ, s * 23.2, -s, 2, 0, 0.33, 0.6, 'stone');
    stairs(s > 0 ? 12.5 : -15.5, s > 0 ? 15.5 : -12.5, 21.2, 1, 2, 0, 0.33, 0.6, 'stone');
  });
  stairs(-1.5, 1.5, 21.2, 1, 2, 0, 0.33, 0.6, 'stone');
  tb('roof', -20.5, 4.4, 22, 20.5, 4.6, HZ);
  for (let x = -18; x <= 18; x += 6) {
    prop
      .cyl(0.09, 0.11, 3.5, 'verdi', x, 2.68, 22.9, 'y', 10)
      .cyl(0.2, 0.2, 0.25, 'brass', x, 1.06, 22.9)
      .limb([x, 3.6, 22.9], [x - 0.8, 4.38, 22.9], 0.035, 0.035, 'verdi', 6)
      .limb([x, 3.6, 22.9], [x + 0.8, 4.38, 22.9], 0.035, 0.035, 'verdi', 6);
    addCyl(x, 22.9, 0.13, 0.94, 4.4);
    if (x % 12)
      (glows.push([x, 3.9, 24, 1.2, 0xff9a3c]),
        luz(x, 3.7, 24, 42),
        prop
          .cyl(0.04, 0.05, 0.32, 'brassD', x, 4.16, 24, 'y', 10)
          .cyl(0.09, 0.09, 0.22, 'lamp', x, 3.9, 24)
          .casca(
            [
              [0.26, 0],
              [0.1, 0.1],
              [0.02, 0.4],
            ],
            0.01,
            'brassD',
            x,
            4,
            24,
          ));
  }
  prop.box(41, 0.3, 0.06, 'loco', 0, 4.3, 21.97).box(41.1, 0.05, 0.1, 'iron', 0, 4.13, 21.97);
  mx(s => {
    crate(s * 8, 24.9, 1.1, 0.94);
    crate(s * 9.2, 25, 0.9, 0.94);
    crate(s * 18.6, 24.4, 1.2, 0.94);
    prop
      .box(2, 0.08, 0.5, 'woodL', s * 4, 1.4, 25.3)
      .box(2, 0.5, 0.06, 'woodL', s * 4, 1.75, 25.6)
      .box(0.08, 0.5, 0.5, 'iron', s * 3.1, 1.16, 25.3)
      .box(0.08, 0.5, 0.5, 'iron', s * 4.9, 1.16, 25.3)
      .box(0.06, 0.78, 0.05, 'iron', s * 3.1, 1.6, 25.56)
      .box(0.06, 0.78, 0.05, 'iron', s * 4.9, 1.6, 25.56);
    addBox(s * 3, 0.94, 25, s * 5, 1.44, 25.6, 'wood');
  });

  // Coberturas do pátio
  mx(s => {
    tb('brick', s * 8.4, 0, 9.4, s * 11.6, 1.15, 9.85);
    tb('stone', s * 8.3, 1.15, 9.3, s * 11.7, 1.27, 9.95, 0);
    tb('brick', s * 2.4, 0, 10.8, s * 4.9, 1.1, 11.2);
    tb('stone', s * 2.3, 1.1, 10.7, s * 5, 1.22, 11.3, 0);
    crate(s * 17.2, 11.6, 1.3);
    crate(s * 17.1, 13, 1.1);
    crate(s * 17.2, 11.6, 0.9, 1.3);
    crate(s * 10, -8.6, 1.2);
    crate(s * 3.6, -8.2, 1.1);
    crate(s * 18.2, -9.6, 1.3);
    crate(s * 18.4, -9.6, 0.8, 1.3);
    crate(s * 19.5, -10, 0.9);
    // tubulação deitada como barricada
    prop.cyl(0.62, 0.62, 5, 'copper', s * 23.6, 0.62, -11.4, 'x', 22);
    for (const x of [21.2, 23.6, 26]) prop.cyl(0.72, 0.72, 0.22, 'brassD', s * x, 0.62, -11.4, 'x', 22);
    prop
      .tor(0.34, 0.045, 'iron', s * 23, 1.5, -11.4, 'y')
      .box(0.66, 0.035, 0.05, 'iron', s * 23, 1.5, -11.4)
      .box(0.05, 0.035, 0.66, 'iron', s * 23, 1.5, -11.4)
      .cyl(0.085, 0.085, 0.08, 'brassD', s * 23, 1.51, -11.4, 'y', 12)
      .cyl(0.12, 0.14, 0.08, 'brassD', s * 23, 1.25, -11.4, 'y', 12)
      .cyl(0.05, 0.05, 0.4, 'iron', s * 23, 1.35, -11.4);
    addBox(s * 21, 0, -12, s * 26.2, 1.24, -10.8, 'metal');
    // carruagem a vapor
    carruagem(s * 24.1, 11.4, s);
    // muros e tanques dos acampamentos
    tb('brick', s * 31, 0, -15, s * 31.6, 3, -7);
    tb('brick', s * 31, 0, 7, s * 31.6, 3, 14.6);
    tb('stone', s * 30.9, 3, -15.1, s * 31.7, 3.15, -6.9, 0);
    tb('stone', s * 30.9, 3, 6.9, s * 31.7, 3.15, 14.7, 0);
    tb('iron', s * 32, 0, -2.6, s * 32.5, 1.4, 2.6);
    tank(s * 36.6, -22.4, 2, 4.4, 0, 'cobre');
    tank(s * 31.6, -23.4, 1.3, 3, 0, 'verdi');
    pipe(
      [
        [s * 36.6, 3.2, -22.4],
        [s * 31.6, 3.2, -23.4],
      ],
      0.15,
    );
    pipe(
      [
        [s * 31.3, 2.2, -14.98],
        [s * 31.3, 2.2, -22.2],
      ],
      0.1,
    );
    crate(s * 36, 10, 1.4);
    crate(s * 37.4, 10.4, 1.1);
    crate(s * 36.6, 23.6, 1.3);
    crate(s * 30, 24, 1.3);
    crate(s * 28.8, 24.4, 1);
    prop
      .cyl(0.1, 0.12, 0.7, 'iron', s * 31.6, 3.9, -23.4, 'y', 14)
      .cyl(0.16, 0.16, 0.06, 'brassD', s * 31.6, 4.24, -23.4, 'y', 14);
    vents.push([s * 31.6, 4.25, -23.4, 0.8, 0.7]);
    lamp(s * 8.5, 7.2);
    lamp(s * 18.4, -7);
    lamp(s * 29.6, 15.6);
    lamp(s * 29.6, -8.6);
    if (s < 0) lamp(s * 18.6, 8);
    for (const [x, z] of [
      [7.9, -9.2],
      [19.6, 10.4],
      [29.6, -4.6],
      [16.8, 15.4],
      [12.6, -11.2],
      [35, -8],
    ])
      barrel(s * x, z);
    barrel(s * 9.2, -24.9, 3.08);
    vents.push([s * 20, 0.1, 14.6, 0.7, 0.5], [s * 10.6, 0.1, -6.4, 0.7, 0.5]);
    prop.cyl(0.5, 0.5, 0.04, 'iron', s * 20, 0.02, 14.6).cyl(0.5, 0.5, 0.04, 'iron', s * 10.6, 0.02, -6.4);
  });

  // Muralha de prédios em volta e horizonte
  const fac = (x0, z0, x1, z1, h, k, vao) => {
    if (vao) {
      tb(k, x0, 0, z0, x1, h, vao[0], 0);
      tb(k, x0, 0, vao[1], x1, h, z1, 0);
      tb(k, x0, vao[2], vao[0], x1, h, vao[1], 0);
    } else tb(k, x0, 0, z0, x1, h, z1, 0);
    tb(
      'stone',
      Math.min(x0, x1) - 0.35,
      h,
      Math.min(z0, z1) - 0.35,
      Math.max(x0, x1) + 0.35,
      h + 0.6,
      Math.max(z0, z1) + 0.35,
      0,
    );
    tb(
      'roof',
      Math.min(x0, x1) + 0.4,
      h + 0.6,
      Math.min(z0, z1) + 0.4,
      Math.max(x0, x1) - 0.4,
      h + 1.5,
      Math.max(z0, z1) - 0.4,
      0,
    );
  };
  let x = -48;
  while (x < 48) {
    const w = 8;
    fac(x, -HZ - 9, x + w, -HZ, spick([8, 8, 16]), spick(['fac1', 'fac2']));
    if (sr() < 0.6) chimney(x + 4, -HZ - 5, sr(0.7, 1.1), 9, sr(9, 14), sr() < 0.5);
    x += w;
  }
  x = -48;
  while (x < 48) {
    fac(x, HZ, x + 8, HZ + 9, spick([8, 8, 8, 16]), spick(['fac1', 'fac2']));
    if (sr() < 0.5) chimney(x + 4, HZ + 5, sr(0.7, 1), 9, sr(7, 12), sr() < 0.4);
    x += 8;
  }
  mx(s => {
    for (let z = -24; z < 24; z += 8) {
      const h = spick([8, 16, 8]),
        k = spick(['fac1', 'fac2']);
      if (z === 16) fac(s * HX, z, s * (HX + 9), z + 8, 8, 'brick', [16.45, 20.55, 4.55]);
      else fac(s * HX, z, s * (HX + 9), z + 8, h, k);
    }
    tunel(s);
    mx(q => beco(s, q));
  });
  tubosFachada();
  addBox(-HX - 3, 0, -HZ - 3, HX + 3, 30, -HZ, 'stone');
  addBox(-HX - 3, 0, HZ, HX + 3, 30, HZ + 3, 'stone');
  addBox(-HX - 3, 0, -HZ, -HX, 30, HZ, 'stone');
  addBox(HX, 0, -HZ, HX + 3, 30, HZ, 'stone');
  _s = 777;
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * TAU + sr(-0.05, 0.05),
      d = sr(66, 125),
      X = Math.cos(a) * d * 1.15,
      Z = Math.sin(a) * d,
      w = sr(8, 18),
      h = sr(9, 27);
    if (Math.abs(X) < 14 && Z < -30 && Z > -80) continue;
    prop.box(
      w,
      h,
      w * sr(0.6, 1.2),
      spick([
        [0x453b37, 0, 0.9],
        [0x3c3a39, 0, 0.9],
        [0x4a4c4c, 0.1, 0.9],
      ]),
      X,
      h / 2,
      Z,
    );
    if (sr() < 0.35) prop.dome(w * 0.42, 'patina', X, h, Z, 1.1);
    else if (sr() < 0.75) chimney(X + sr(-3, 3), Z, sr(1, 1.9), h - 1, sr(9, 20), sr() < 0.45);
  }
  clockTower();
  maquinas();
  detalhes();
}
function maquinas() {
  // pistões ao lado da Grande Caldeira
  for (const [x, z, f] of [
    [2.7, -2.7, 0],
    [-2.7, -2.7, 1.6],
    [2.7, 2.7, 3.1],
    [-2.7, 2.7, 4.7],
  ]) {
    prop
      .cyl(0.3, 0.34, 1.5, 'brass', x, 1.75, z, 'y', 18)
      .cyl(0.37, 0.37, 0.14, 'brassD', x, 1.08, z, 'y', 18)
      .cyl(0.35, 0.35, 0.14, 'copper', x, 2.48, z, 'y', 18)
      .tube(
        [
          [x, 1.5, z],
          [x * 0.8, 1.92, z * 0.8],
          [x * 0.62, 2.1, z * 0.62],
          [x * 0.5, 2.12, z * 0.5],
        ],
        0.06,
        'copper',
        18,
      )
      .push(x * 0.537, 2.118, z * 0.537, 0, Math.atan2(x, z))
      .cyl(0.125, 0.125, 0.05, 'brassD', 0, 0, 0, 'z', 14)
      .cyl(0.085, 0.1, 0.06, 'copper', 0, 0, 0.05, 'z', 14)
      .pop();
    for (let i = 0; i < 8; i++)
      prop.sph(0.03, 'steel', x + Math.cos(i * 0.785) * 0.33, 2.55, z + Math.sin(i * 0.785) * 0.33, 1, 1, 1, 6);
    addCyl(x, z, 0.36, 1, 2.55);
    const p = new Painter();
    p.cyl(0.1, 0.1, 1.5, 'steel', 0, 0, 0, 'y', 14)
      .cyl(0.2, 0.2, 0.16, 'brass', 0, 0.78, 0, 'y', 16)
      .sph(0.09, 'copper', 0, 0.9, 0);
    const m = p.mesh();
    scene.add(m);
    movers.push(t => {
      const s = Math.sin(t * 2.6 + f);
      m.position.set(x, 2.55 + s * 0.55, z);
      if (s > 0.985 && Math.random() < 0.3) steam(x, 2.7, z, 1, 0.35, 0xf0e8da, 0.4);
    });
  }
  // gancho com caçamba correndo sob o telhado da fundição
  const g = new THREE.Group(),
    p = new Painter();
  p.rb(0.62, 0.16, 0.44, 'gun', 0, 0, 0, 0, 0, 0, 0.02);
  for (const k of [-1, 1]) {
    p.rb(0.56, 0.44, 0.035, 'gun', 0, 0.2, k * 0.2, 0, 0, 0, 0.012);
    for (const e of [-0.17, 0.17])
      p.cyl(0.062, 0.062, 0.09, 'steel', e, 0.272, k * 0.1, 'z', 14).cyl(
        0.022,
        0.022,
        0.16,
        'brass',
        e,
        0.272,
        k * 0.17,
        'z',
        8,
      );
  }
  p.cyl(0.05, 0.06, 0.08, 'steel', 0, -0.1, 0, 'y', 12);
  const car = p.mesh(),
    q = new Painter();
  corrente(q, [0, -0.04, 0], [0, -0.93, 0], 0, 0.62, 'iron');
  q.lathe(
    [
      [0, 0],
      [0.1, 0],
      [0.34, 0.08],
      [0.4, 0.5],
      [0.44, 0.52],
      [0.38, 0.54],
      [0.3, 0.5],
    ],
    'iron',
    0,
    -1.65,
    0,
    'y',
    18,
  )
    .cyl(0.36, 0.36, 0.03, [0xff6a1c, 0, 0.5, 5], 0, -1.16, 0, 'y', 16)
    .tube(
      [
        [-0.4, -1.2, 0],
        [-0.3, -0.98, 0],
        [0, -0.92, 0],
        [0.3, -0.98, 0],
        [0.4, -1.2, 0],
      ],
      0.025,
      'steel',
    );
  const cor = q.mesh();
  g.add(car, cor);
  scene.add(g);
  let vx = 0;
  movers.push((t, dt) => {
    const x = Math.sin(t * 0.22) * 10;
    const v = Math.cos(t * 0.22) * 2.2;
    vx = damp(vx, v, 1.5, dt || 0.016);
    g.position.set(x, 4.874, -14.1);
    cor.rotation.z = (vx - v) * 0.22 + Math.sin(t * 1.7) * 0.03;
    cor.rotation.x = Math.sin(t * 1.3) * 0.03;
  });
  // estandartes dos times, com tecido ao vento
  for (const k of [0, 1]) {
    const c = cv(256, 560),
      col = k ? '#2a2322' : '#24423f',
      lat = k ? '#c0482c' : '#d2a24a';
    _s = 60 + k;
    c.fillStyle = col;
    c.fillRect(0, 0, 256, 560);
    blot(c, 560, 26, ['#0c0c0c', '#6b6a66', '#1a1a1a'], 30, 170, '30');
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.fillRect(0, 26, 256, 3);
    c.fillRect(0, 528, 256, 3);
    c.save();
    c.translate(128, 230);
    c.fillStyle = lat;
    for (let i = 0; i < 12; i++) {
      c.rotate(TAU / 12);
      c.fillRect(-11, -86, 22, 26);
    }
    c.beginPath();
    c.arc(0, 0, 68, 0, TAU);
    c.arc(0, 0, 44, 0, TAU, true);
    c.fill();
    c.restore();
    c.fillStyle = lat;
    c.beginPath();
    if (k) {
      c.moveTo(128, 180);
      c.bezierCurveTo(176, 226, 164, 268, 128, 274);
      c.bezierCurveTo(92, 268, 84, 232, 112, 214);
      c.bezierCurveTo(112, 232, 128, 232, 128, 180);
    } else {
      c.moveTo(118, 188);
      c.lineTo(156, 188);
      c.lineTo(136, 222);
      c.lineTo(160, 222);
      c.lineTo(108, 280);
      c.lineTo(122, 238);
      c.lineTo(100, 238);
    }
    c.fill();
    c.font = '400 92px "League Gothic","Arial Narrow",sans-serif';
    c.textAlign = 'center';
    c.fillText(k ? 'Soot' : 'Guild', 128, 420);
    c.globalCompositeOperation = 'source-atop';
    escorre(c, 560, 7, '10,10,10', 0.5);
    c.globalCompositeOperation = 'source-over';
    const m = new THREE.MeshStandardMaterial({map: toTex(c.c, true), roughness: 0.85, side: THREE.DoubleSide});
    m.onBeforeCompile = s => {
      s.uniforms.vt = skyMat.uniforms.t;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float vt;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nfloat q=clamp((2.6-position.y)/5.2,0.,1.);float wv=sin(position.y*1.7+vt*2.3+position.x)*.16+sin(position.y*3.1-vt*3.4)*.06;transformed.z+=wv*q+q*.12;',
        )
        .replace(
          '#include <beginnormal_vertex>',
          '#include <beginnormal_vertex>\nobjectNormal=normalize(vec3(0.,cos(position.y*1.7+vt*2.3+position.x)*.3*clamp((2.6-position.y)/5.2,0.,1.),1.));',
        );
    };
    {
      const f = m.onBeforeCompile;
      m.onBeforeCompile = s => {
        f(s);
        ligaLuz(s, 0);
      };
    }
    const g2 = new THREE.PlaneGeometry(2.4, 5.2, 8, 24),
      s = k ? 1 : -1;
    for (const [x, y, z, ry] of [
      [s * 39.82, 5.66, 8, (-s * PI) / 2],
      [s * 28.1, 5.66, -25.82, 0],
    ]) {
      const b = new THREE.Mesh(g2, m),
        e = 0.72;
      b.position.set(x, y, z);
      b.scale.setScalar(e);
      b.rotation.y = ry;
      b.castShadow = b.receiveShadow = true;
      scene.add(b);
      const nx = Math.sin(ry),
        nz = Math.cos(ry);
      prop
        .push(x + nx * 0.02, y + 2.62 * e, z + nz * 0.02, 0, ry, 0)
        .cyl(0.04, 0.04, 2.02, 'brass', 0, 0, 0, 'x', 10)
        .sph(0.075, 'brass', -1.02, 0, 0)
        .sph(0.075, 'brass', 1.02, 0, 0);
      for (const q of [-0.93, 0.93])
        prop
          .limb([q, 0, 0], [q, 0, -0.22], 0.028, 0.028, 'brassD', 8)
          .cyl(0.07, 0.08, 0.05, 'brassD', q, 0, -0.185, 'z', 12)
          .limb([q, -0.24, -0.2], [q, -0.02, -0.03], 0.018, 0.018, 'brassD', 6);
      prop.pop();
    }
  }
}
let clockHands = null,
  bellMesh = null;
function clockTower() {
  const X = 0,
    Z = -43;
  tb('brick', X - 5, 0, Z - 5, X + 5, 30, Z + 5, 0);
  for (const y of [9, 18, 21.4]) tb('stone', X - 5.4, y, Z - 5.4, X + 5.4, y + 0.7, Z + 5.4, 0);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      tb('stone', X + a * 5.2 - 0.5, 0, Z + b * 5.2 - 0.5, X + a * 5.2 + 0.5, 31, Z + b * 5.2 + 0.5, 0);
      prop.lathe(
        [
          [0.9, 0],
          [0.7, 0.4],
          [0.5, 1.6],
          [0.1, 3.6],
          [0.06, 4.6],
        ],
        'patina',
        X + a * 5.2,
        31,
        Z + b * 5.2,
        'y',
        10,
      );
    }
  tb('stone', X - 6, 30, Z - 6, X + 6, 31, Z + 6, 0);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) tb('stone', X + a * 4 - 0.6, 31, Z + b * 4 - 0.6, X + a * 4 + 0.6, 36, Z + b * 4 + 0.6, 0);
  tb('stone', X - 5, 36, Z - 5, X + 5, 36.8, Z + 5, 0);
  prop.lathe(
    [
      [6.2, 0],
      [5, 1.4],
      [3, 4.6],
      [1.5, 7.4],
      [1.2, 8],
      [1.4, 8.4],
      [0.5, 10],
      [0.12, 13],
      [0.06, 16],
    ],
    'patina',
    X,
    36.8,
    Z,
    'y',
    4,
  );
  const b = new Painter();
  b.lathe(
    [
      [0, 2.6],
      [0.7, 2.5],
      [1, 1.9],
      [1.2, 0.8],
      [1.7, 0.1],
      [1.75, 0],
      [1.6, 0],
      [1, 0.9],
    ],
    'brass',
    0,
    -2.6,
    0,
    'y',
    24,
  )
    .sph(0.34, 'iron', 0, -2.6, 0)
    .cyl(0.07, 0.07, 2.5, 'iron', 0, -1.3, 0, 'y', 8);
  prop.cyl(0.16, 0.16, 0.7, 'iron', X, 35.8, Z, 'y', 10).cyl(0.34, 0.4, 0.2, 'iron', X, 35.95, Z, 'y', 12);
  bellMesh = b.mesh();
  bellMesh.position.set(X, 35.6, Z);
  scene.add(bellMesh);
  const S = 512,
    c = cv(S),
    g = c.createRadialGradient(256, 256, 30, 256, 256, 256);
  g.addColorStop(0, '#fbeecb');
  g.addColorStop(1, '#e2bd78');
  c.fillStyle = g;
  c.arc(256, 256, 256, 0, TAU);
  c.fill();
  c.strokeStyle = '#2a1a0c';
  c.lineWidth = 7;
  for (const r of [246, 176]) {
    c.beginPath();
    c.arc(256, 256, r, 0, TAU);
    c.stroke();
  }
  c.fillStyle = '#2a1a0c';
  c.font = '700 50px Georgia,serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => {
    c.save();
    c.translate(256, 256);
    c.rotate((i / 12) * TAU);
    c.fillText(t, 0, -210);
    c.restore();
  });
  for (let i = 0; i < 60; i++) {
    c.save();
    c.translate(256, 256);
    c.rotate((i / 60) * TAU);
    c.fillRect(-2, -176, 4, 12);
    c.restore();
  }
  const t = toTex(c.c, true),
    face = new THREE.Mesh(
      new THREE.CircleGeometry(3.7, 40),
      new THREE.MeshBasicMaterial({map: t, color: new THREE.Color(1.35, 1.16, 0.84), fog: false}),
    );
  face.position.set(X, 25.8, Z + 5.12);
  scene.add(face);
  prop.tor(3.85, 0.28, 'latao', X, 25.8, Z + 5.15, 'z', TAU, 40);
  clockHands = [2.1, 3].map((l, i) => {
    const p = new Painter();
    p.box(i ? 0.2 : 0.32, l, 0.08, 'black', 0, l / 2 - 0.3, 0).sph(0.3, 'brass', 0, 0, 0.05);
    const m = p.mesh(matProp, false);
    m.position.set(X, 25.8, Z + 5.3 + i * 0.08);
    scene.add(m);
    return m;
  });
  glows.push([X, 25.8, Z + 6, 10, 0x7a5424]);
}

// Camada única sobre o piso: poças, óleo, sombras de contato e brita dos trilhos.
function groundLayer() {
  const K = 24,
    w = HX * 2 * K,
    h = HZ * 2 * K,
    a = cv(w, h),
    r = cv(w, h);
  r.fillStyle = '#fff';
  r.fillRect(0, 0, w, h);
  const T = (x, z) => [(x + HX) * K, (z + HZ) * K];
  _s = 88;
  a.filter = 'blur(10px)';
  a.fillStyle = 'rgba(24,24,25,.85)';
  a.fillRect(0, T(0, 16.6)[1], w, 3.8 * K);
  a.fillStyle = 'rgba(18,18,19,.8)';
  a.fillRect(...T(-15.6, -26), 31.2 * K, 13.7 * K);
  a.filter = 'none';
  for (let i = 0; i < 3600; i++) {
    const [x, y] = T(sr(-HX, HX), sr(16.4, 20.6)),
      v = sr(50, 120) | 0;
    a.fillStyle = `rgba(${(v * 0.8) | 0},${(v * 0.8) | 0},${(v * 0.8) | 0},.8)`;
    a.fillRect(x, y, sr(2, 5), sr(2, 5));
  }
  blot(a, w, 60, ['#0b0b0c', '#23201c'], 20, 90, '66');
  for (let i = 0; i < 52; i++) {
    const [x, y] = T(sr(-38, 38), sr(-11, 15));
    a.save();
    r.save();
    for (const c of [a, r]) {
      c.filter = 'blur(3px)';
      c.beginPath();
    }
    let R = sr(12, 46),
      off = sr(9);
    for (let k = 0; k <= 26; k++) {
      const t = (k / 26) * TAU,
        q = R * (0.74 + 0.26 * Math.sin(t * 3 + off) * Math.cos(t * 2 + off * 2));
      for (const c of [a, r]) c.lineTo(x + Math.cos(t) * q * 1.5, y + Math.sin(t) * q);
    }
    a.fillStyle = 'rgba(17,18,19,.7)';
    a.fill();
    r.fillStyle = '#0a0a0a';
    r.fill();
    a.restore();
    r.restore();
  }
  a.filter = 'blur(9px)';
  for (const c of COL) {
    if (c.y0 > 0.3 || c.ns || c.y1 > 25) continue;
    const k = clamp(c.y1 * 0.3, 0.15, 0.4); // sujeira acumulada no pé das coisas; a sombra vem da luz calculada
    a.fillStyle = `rgba(6,4,3,${k})`;
    const e = 7,
      [x, y] = T(c.x0, c.z0);
    if (c.k === 'c') {
      a.beginPath();
      a.arc(...T(c.x, c.z), c.r * K + e, 0, TAU);
      a.fill();
    } else a.fillRect(x - e, y - e, (c.x1 - c.x0) * K + e * 2, (c.z1 - c.z0) * K + e * 2);
  }
  a.fillStyle = 'rgba(6,4,3,.8)';
  a.fillRect(0, 0, w, 12);
  a.fillRect(0, h - 12, w, 12);
  a.fillRect(0, 0, 12, h);
  a.fillRect(w - 12, 0, 12, h);
  a.filter = 'none';
  const map = new THREE.CanvasTexture(a.c),
    rm = new THREE.CanvasTexture(r.c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(HX * 2, HZ * 2),
    new THREE.MeshStandardMaterial({
      map,
      roughnessMap: rm,
      roughness: 0.95,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      depthWrite: false,
    }),
  );
  m.material.onBeforeCompile = s => ligaLuz(s, 2);
  m.userData.semLuz = 1;
  m.rotation.x = -PI / 2;
  m.position.y = 0.012;
  m.receiveShadow = true;
  m.renderOrder = 1;
  scene.add(m);
}
let barrelMesh,
  glowPts,
  smokeS = [];
async function buildWorld(tick) {
  scene.add(sky);
  makeEnv();
  await tick(0.12);
  const T = {};
  T.cobble = texCobble();
  await tick(0.2);
  T.brick = texBrick();
  T.iron = texIron();
  await tick(0.32);
  T.wood = texWood();
  T.roof = texRoof();
  await tick(0.4);
  T.fac1 = texFacade(31, [0, 3]);
  await tick(0.5);
  T.fac2 = texFacade(57, [1]);
  await tick(0.58);
  const st = tex(
    256,
    (a, h, S) => {
      a.fillStyle = '#6e6b64';
      a.fillRect(0, 0, S, S);
      blot(a, S, 24, ['#3f3d39', '#86827a', '#232220'], 16, 80, '66');
      h.strokeStyle = '#333';
      h.lineWidth = 4;
      a.strokeStyle = '#33312e';
      a.lineWidth = 3;
      for (const c of [a, h]) {
        c.strokeRect(0, 0, S, S / 2);
        c.strokeRect(S / 2, S / 2, S, S / 2);
      }
    },
    2,
  );
  T.stone = st;
  buildMap();
  await tick(0.68);
  empacota();
  const M = {
    brick: worldMat(T.brick),
    iron: worldMat(T.iron, {metalness: 0.3, roughness: 0.56}),
    wood: worldMat(T.wood, {roughness: 0.72}),
    roof: worldMat(T.roof, {metalness: 0.55, roughness: 0.58, noGrime: 1}),
    stone: worldMat(T.stone, {roughness: 0.9}),
  };
  for (const f of ['fac1', 'fac2'])
    M[f] = worldMat(T[f], {
      emissiveMap: toTex(T[f].e, true),
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.9,
    });
  for (const k in WB)
    if (Array.isArray(WB[k])) {
      const m = new THREE.Mesh(mergeGeometries(WB[k]), M[k]);
      m.castShadow = true;
      m.receiveShadow = true;
      m.material.shadowSide = THREE.DoubleSide;
      m.userData.wb = k;
      scene.add(m);
    }
  const gt = T.cobble;
  const gm = worldMat(gt, {noGrime: 1, roughness: 0.56, luz: 2});
  const G = new THREE.PlaneGeometry(HX * 2 + 20, HZ * 2 + 20),
    u = G.attributes.uv,
    p = G.attributes.position;
  for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / TILE.cobble, p.getY(i) / TILE.cobble);
  const ground = new THREE.Mesh(G, gm);
  ground.rotation.x = -PI / 2;
  ground.userData.wb = 'cobble';
  ground.receiveShadow = true;
  scene.add(ground);
  const far = new THREE.Mesh(
    new THREE.CircleGeometry(190, 40),
    new THREE.MeshStandardMaterial({color: 0x34383a, roughness: 1}),
  );
  far.rotation.x = -PI / 2;
  far.position.y = -0.1;
  scene.add(far);
  montaProps();
  await tick(0.76);
  montaEng();
  montaVolantes();
  montaCartazes();
  await tick(0.82);
  groundLayer();
  const bp = new Painter();
  ALIAS = AL_MAPA;
  bp.cyl(0.31, 0.31, 0.9, 'red', 0, 0.5, 0, 'y', 20)
    .rb(0.2, 0.13, 0.012, 'cal', 0, 0.52, 0.306)
    .rb(0.2, 0.13, 0.012, 'cal', 0, 0.52, -0.306)
    .box(0.13, 0.018, 0.016, 'soot', 0, 0.545, 0.307)
    .box(0.09, 0.018, 0.016, 'soot', 0, 0.505, 0.307)
    .dome(0.305, 'red', 0, 0.94, 0, 0.3)
    .cyl(0.335, 0.335, 0.06, 'brass', 0, 0.22, 0, 'y', 20)
    .cyl(0.335, 0.335, 0.06, 'brass', 0, 0.78, 0, 'y', 20)
    .cyl(0.33, 0.33, 0.06, 'iron', 0, 0.03, 0, 'y', 20)
    .cyl(0.05, 0.05, 0.1, 'brass', 0, 1.06, 0)
    .cyl(0.08, 0.08, 0.016, 'brass', 0, 1.1, 0, 'y', 14)
    .tor(0.09, 0.018, 'brass', 0, 1.1, 0, 'y', TAU, 14);
  ALIAS = AL_ARMA;
  barrelMesh = new THREE.InstancedMesh(bp.build(), matProp, barrels.length);
  barrelMesh.castShadow = barrelMesh.receiveShadow = true;
  barrelMesh.frustumCulled = false;
  scene.add(barrelMesh);
  resetBarrels();
  // halos das lâmpadas
  const gg = new THREE.BufferGeometry();
  gg.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      glows.flatMap(g => g.slice(0, 3)),
      3,
    ),
  );
  gg.setAttribute(
    'sz',
    new THREE.Float32BufferAttribute(
      glows.map(g => g[3]),
      1,
    ),
  );
  gg.setAttribute(
    'c',
    new THREE.Float32BufferAttribute(
      glows.flatMap(g => new THREE.Color(g[4]).toArray()),
      3,
    ),
  );
  glowPts = new THREE.Points(
    gg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {s: {value: 600}},
      vertexShader:
        'attribute float sz;attribute vec3 c;varying vec3 vc;uniform float s;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vc=c*exp(m.z*.013);gl_PointSize=sz*s/-m.z;m.z+=.25;gl_Position=projectionMatrix*m;}',
      fragmentShader:
        'varying vec3 vc;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.6);gl_FragColor=vec4(vc*a*.8,1.);\n#include <colorspace_fragment>\n}',
    }),
  );
  glowPts.frustumCulled = false;
  scene.add(glowPts);
  // colunas de fumaça das chaminés
  const pc = cv(128);
  for (let i = 0; i < 34; i++) {
    const a = sr(TAU),
      r = Math.sqrt(sr()) * 34,
      x = 64 + Math.cos(a) * r,
      y = 64 + Math.sin(a) * r,
      k = sr(13, 27),
      g = pc.createRadialGradient(x, y, 0, x, y, k);
    g.addColorStop(0, `rgba(255,255,255,${sr(0.05, 0.2)})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    pc.fillStyle = g;
    pc.fillRect(0, 0, 128, 128);
  }
  puffTex = new THREE.CanvasTexture(pc.c);
  for (const [x, y, z, r] of chimneys)
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({map: puffTex, color: 0x3a3d40, transparent: true, depthWrite: false, opacity: 0.5}),
      );
      s.userData = {x, y, z, r, o: i / 6, a: sr(TAU)};
      smokeS.push(s);
      scene.add(s);
    }
  await carregaLuz();
  T.fac1.e = T.fac2.e = null;
  await tick(0.9);
}
let puffTex;
function resetBarrels() {
  barrels.forEach((b, i) => {
    b.hp = 45;
    b.alive = true;
    b.c.off = false;
    _m4.makeTranslation(b.x, b.y, b.z);
    barrelMesh.setMatrixAt(i, _m4);
  });
  barrelMesh.instanceMatrix.needsUpdate = true;
}
function killBarrel(i) {
  barrels[i].alive = false;
  barrels[i].c.off = true;
  _m4.makeScale(0, 0, 0);
  barrelMesh.setMatrixAt(i, _m4);
  barrelMesh.instanceMatrix.needsUpdate = true;
}
function animWorld(dt, t) {
  skyMat.uniforms.t.value = t;
  for (const [m, s] of spinners) m.rotation.z += s * dt;
  for (const f of movers) f(t, dt);
  giraEng(t);
  for (const s of smokeS) {
    const u = s.userData,
      k = (t * 0.045 + u.o) % 1;
    s.position.set(u.x + k * 9 + Math.sin(u.a + k * 5) * 0.8, u.y + k * 15 * (1 - k * 0.3), u.z - k * 4);
    const z = u.r * (1.6 + k * 9);
    s.scale.set(z, z, 1);
    s.material.opacity = Math.min(1, k * 8) * (1 - k) * 0.55;
    s.material.rotation = u.a + k * 1.6;
  }
}

/* ═════════ Navegação: grade com andares, A* ═════════ */
const CS = 0.8,
  NX = Math.floor((HX * 2) / CS),
  NZ = Math.floor((HZ * 2) / CS),
  NAV = [],
  cells = new Array(NX * NZ);
function buildNav() {
  const R = 0.4;
  const blocked = (x, z, y) => {
    for (const c of COL) {
      if (c.y1 <= y + 0.5 || c.y0 >= y + 1.7) continue;
      if (c.k === 'c') {
        if (Math.hypot(x - c.x, z - c.z) < c.r + R) return true;
      } else if (Math.hypot(x - clamp(x, c.x0, c.x1), z - clamp(z, c.z0, c.z1)) < R) return true;
    }
    return false;
  };
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      const x = -HX + (i + 0.5) * CS,
        z = -HZ + (j + 0.5) * CS,
        L = [0];
      for (const c of COL)
        if (
          !c.ns &&
          c.y1 < 5 &&
          x >= c.x0 &&
          x <= c.x1 &&
          z >= c.z0 &&
          z <= c.z1 &&
          (c.k === 'b' || Math.hypot(x - c.x, z - c.z) < c.r)
        )
          L.push(c.y1);
      const a = (cells[j * NX + i] = []);
      for (const y of new Set(L))
        if (!blocked(x, z, y)) {
          a.push(NAV.length);
          NAV.push({x, y, z, i, j, e: [], ok: 0});
        }
    }
  const D = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ],
    lk = (n, i, j) => {
      if (i < 0 || j < 0 || i >= NX || j >= NZ) return -1;
      for (const k of cells[j * NX + i]) if (Math.abs(NAV[k].y - n.y) <= 0.5) return k;
      return -1;
    };
  for (const n of NAV)
    for (const [a, b] of D) {
      const k = lk(n, n.i + a, n.j + b);
      if (k < 0) continue;
      if (a && b && (lk(n, n.i + a, n.j) < 0 || lk(n, n.i, n.j + b) < 0)) continue;
      n.e.push(k);
    }
  const s = nearNode(V3(-34, 0, 5)),
    q = [s];
  NAV[s].ok = 1;
  while (q.length)
    for (const k of NAV[q.pop()].e)
      if (!NAV[k].ok) {
        NAV[k].ok = 1;
        q.push(k);
      }
  NAV.forEach((n, i) => {
    n.e = n.e.filter(k => NAV[k].ok);
    if (n.ok) OKN.push(i);
  });
  for (const c of cells) for (let i = c.length - 1; i >= 0; i--) if (!NAV[c[i]].ok) c.splice(i, 1);
  gS = new Float32Array(NAV.length);
  fr = new Int32Array(NAV.length);
  stp = new Uint32Array(NAV.length);
  cls = new Uint32Array(NAV.length);
}
const OKN = [];
let gS,
  fr,
  stp,
  cls,
  stamp = 0;
function nearNode(p) {
  const ci = clamp(Math.floor((p.x + HX) / CS), 0, NX - 1),
    cj = clamp(Math.floor((p.z + HZ) / CS), 0, NZ - 1);
  let b = -1,
    bd = 1e9;
  for (let r = 0; r < 5 && b < 0; r++)
    for (let j = Math.max(0, cj - r); j <= Math.min(NZ - 1, cj + r); j++)
      for (let i = Math.max(0, ci - r); i <= Math.min(NX - 1, ci + r); i++)
        for (const k of cells[j * NX + i]) {
          const n = NAV[k],
            d = Math.hypot(n.x - p.x, (n.y - p.y) * 3, n.z - p.z);
          if (d < bd) {
            bd = d;
            b = k;
          }
        }
  return b < 0 ? OKN[0] : b;
}
function findPath(a, b) {
  // custo com ruído por setor: cada rota escolhe corredores diferentes
  stamp++;
  const E = NAV[b],
    sd = (Math.random() * 999) | 0,
    H = [],
    hk = [],
    nz = n => 1 + (((((n.i >> 3) * 37 + (n.j >> 3) * 91 + sd) * 2654435761) >>> 0) / 4294967296) * 1.3;
  const push = (k, f) => {
    let i = H.length;
    H.push(k);
    hk.push(f);
    while (i) {
      const p = (i - 1) >> 1;
      if (hk[p] <= f) break;
      H[i] = H[p];
      hk[i] = hk[p];
      i = p;
    }
    H[i] = k;
    hk[i] = f;
  };
  const pop = () => {
    const r = H[0],
      k = H.pop(),
      f = hk.pop(),
      n = H.length;
    if (n) {
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= n) break;
        if (c + 1 < n && hk[c + 1] < hk[c]) c++;
        if (hk[c] >= f) break;
        H[i] = H[c];
        hk[i] = hk[c];
        i = c;
      }
      H[i] = k;
      hk[i] = f;
    }
    return r;
  };
  gS[a] = 0;
  fr[a] = -1;
  stp[a] = stamp;
  push(a, 0);
  while (H.length) {
    const k = pop();
    if (cls[k] === stamp) continue;
    cls[k] = stamp;
    if (k === b) break;
    const n = NAV[k];
    for (const m of n.e) {
      const q = NAV[m],
        g = gS[k] + Math.hypot(q.x - n.x, q.z - n.z, q.y - n.y) * nz(q);
      if (stp[m] !== stamp || g < gS[m]) {
        stp[m] = stamp;
        gS[m] = g;
        fr[m] = k;
        push(m, g + Math.hypot(E.x - q.x, E.z - q.z));
      }
    }
  }
  if (cls[b] !== stamp) return null;
  const P = [];
  for (let k = b; k >= 0; k = fr[k]) P.push(NAV[k]);
  return P.reverse();
}
function walkLine(a, b) {
  const l = Math.hypot(b.x - a.x, b.z - a.z),
    n = Math.ceil(l / 0.35);
  let y = a.y;
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      x = lerp(a.x, b.x, t),
      z = lerp(a.z, b.z, t),
      c = cells[clamp(Math.floor((z + HZ) / CS), 0, NZ - 1) * NX + clamp(Math.floor((x + HX) / CS), 0, NX - 1)];
    let f = -1;
    for (const k of c) if (Math.abs(NAV[k].y - y) < 0.52) f = k;
    if (f < 0) return false;
    y = NAV[f].y;
  }
  return Math.abs(y - b.y) < 0.5;
}
// Vista de cima usada no radar e no mapa da barragem.
let mapImg;
function buildMapImg() {
  const K = 14,
    c = cv(HX * 2 * K, HZ * 2 * K);
  c.fillStyle = '#202427';
  c.fillRect(0, 0, c.c.width, c.c.height);
  const L = [...COL].filter(k => k.y1 < 25).sort((a, b) => a.y1 - b.y1);
  for (const k of L) {
    c.fillStyle = k.ns
      ? '#7f878b'
      : k.y0 > 2.4
        ? 'rgba(150,160,165,.26)'
        : k.y1 > 1.9
          ? '#b9bec0'
          : k.y1 > 0.9
            ? '#737c80'
            : '#41494d';
    if (k.k === 'c') {
      c.beginPath();
      c.arc((k.x + HX) * K, (k.z + HZ) * K, k.r * K, 0, TAU);
      c.fill();
    } else c.fillRect((k.x0 + HX) * K, (k.z0 + HZ) * K, (k.x1 - k.x0) * K, (k.z1 - k.z0) * K);
  }
  mapImg = document.createElement('canvas');
  mapImg.width = c.c.width;
  mapImg.height = c.c.height;
  mapImg.getContext('2d').drawImage(c.c, 0, 0);
}
