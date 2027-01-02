/* ═════════ Séries de abates ═════════ */
const sentGeo = team =>
  cache('sent' + team, () => {
    const b = new Painter(),
      c = TC[team];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.5;
      b.limb([0, 0.72, 0], [Math.sin(a) * 0.5, 0.02, Math.cos(a) * 0.5], 0.035, 0.028, 'iron').sph(
        0.055,
        'brass',
        Math.sin(a) * 0.5,
        0.03,
        Math.cos(a) * 0.5,
        1,
        0.6,
        1,
        8,
      );
    }
    b.cyl(0.09, 0.13, 0.22, 'brass', 0, 0.74, 0)
      .cyl(0.055, 0.055, 0.16, 'steel', 0, 0.87, 0)
      .gear(0.19, 16, 0.05, 'copper', 0, 0.84, 0, 'y', 0.3, 5);
    const h = new Painter();
    h.rb(0.3, 0.28, 0.36, 'brass', 0, 0.14, 0.04, 0, 0, 0, 0.05)
      .cyl(0.13, 0.13, 0.28, 'copper', -0.22, 0.12, 0.04, 'x', 16)
      .dial(0.07, 0, 0.18, 0.23)
      .cyl(0.045, 0.045, 0.06, 'brass', 0.09, 0.2, -0.17, 'z')
      .cyl(0.034, 0.034, 0.07, c.glow, 0.09, 0.2, -0.17, 'z')
      .tube(
        [
          [0.1, 0.28, 0.1],
          [0.14, 0.36, 0],
          [0.06, 0.34, -0.1],
        ],
        0.015,
        'copper',
      )
      .box(0.36, 0.06, 0.06, c.trim, 0, 0.29, 0.1);
    const s = new Painter();
    for (let i = 0; i < 6; i++)
      s.cyl(0.014, 0.014, 0.5, 'gun', Math.sin(i * 1.047) * 0.042, Math.cos(i * 1.047) * 0.042, -0.4, 'z', 8);
    s.cyl(0.058, 0.058, 0.03, 'brass', 0, 0, -0.35, 'z').cyl(0.058, 0.058, 0.03, 'brass', 0, 0, -0.6, 'z');
    return [b.build(), h.build(), s.build()];
  });
class Sentinela {
  constructor(team, dono, p, yaw) {
    Object.assign(this, {
      team,
      dono,
      pos: p.clone(),
      alive: true,
      hp: 260,
      t: 45,
      vel: V3(),
      cd: 0,
      tS: 0,
      tgt: null,
      ry: yaw,
      rp: 0,
    });
    const g = (this.g = new THREE.Group()),
      [gb, gh, gs] = sentGeo(team);
    this.h = new THREE.Group();
    this.h.position.y = 0.88;
    this.b = malha(gs);
    this.b.position.y = 0.1;
    this.h.add(malha(gh), this.b);
    g.add(malha(gb), this.h);
    g.position.copy(p);
    scene.add(g);
    G.ent.push(this);
    snd('encaixe', p, 1);
    spark(p.x, p.y + 0.4, p.z, 8, 3);
    this.key = gGeo.k = (gGeo.k || 0) + 1;
  }
  chest(o = V3()) {
    return o.set(this.pos.x, this.pos.y + 0.95, this.pos.z);
  }
  hitT(o, d) {
    return rCyl(o, d, this.pos.x, this.pos.z, 0.32, this.pos.y, this.pos.y + 1.3);
  }
  hurt(d, src) {
    this.hp -= d;
    if (src && src.isP) hud.marca(false, this.hp <= 0);
    if (this.hp <= 0 && this.alive) {
      if (src && src.isP) ganha(50, 'Sentry destroyed');
      this.fim();
    }
  }
  fim() {
    if (!this.alive) return;
    this.alive = false;
    const c = this.chest();
    boomFx(c, 2.2);
    gears(c, 14, 6);
    scene.remove(this.g);
  }
  step(dt) {
    this.t -= dt;
    if (this.t <= 0) return this.fim();
    this.cd -= dt;
    this.tS -= dt;
    const e = this.chest();
    if (this.tS <= 0) {
      this.tS = 0.16;
      let bs = 32;
      this.tgt = null;
      for (const t of enemies(this.team)) {
        if (t.cls.v === 'fuligem' && !t.mechOn) continue;
        const d = t.pos.distanceTo(this.pos);
        if (d < bs && clear(e, t.chest())) {
          bs = d;
          this.tgt = t;
        }
      }
    }
    const T = this.tgt;
    if (T && T.alive) {
      const c = T.chest(),
        dx = c.x - e.x,
        dz = c.z - e.z,
        y = Math.atan2(-dx, -dz),
        p = Math.atan2(c.y - e.y, Math.hypot(dx, dz)),
        dy = wrapA(y - this.ry);
      this.ry += clamp(dy, -4 * dt, 4 * dt);
      this.rp = damp(this.rp, p, 8, dt);
      this.b.rotation.z += dt * 22;
      if (Math.abs(dy) < 0.12 && this.cd <= 0) {
        this.cd = 0.11;
        const d = dirOf(this.ry + rnd(-0.028, 0.028), this.rp + rnd(-0.02, 0.02)),
          m = e.clone().addScaledVector(d, 0.75);
        shoot(this.dono, 'sentW', m, d, m);
        PA.emit(m.x, m.y, m.z, 0, 0, 0, 0.06, 0.4, 0.6, 0xffb050, 3);
        snd('gat', m, 0.6);
      }
    } else this.ry += Math.sin(G.t * 0.8 + this.key) * dt * 0.7;
    this.h.rotation.set(this.rp, this.ry, 0, 'YXZ');
  }
}
const zepGeo = team =>
  cache('zep' + team, () => {
    const p = new Painter(),
      c = TC[team],
      L = 9.2,
      R = 2.9,
      prof = k => R * Math.pow(Math.max(0, Math.sin(PI * Math.pow(k, 0.82))), 0.62),
      pts = [];
    for (let i = 0; i <= 22; i++) pts.push([Math.max(0.02, prof(i / 22)), (i / 22 - 0.5) * L * 2]);
    p.lathe(pts, team ? [0x7a2a1e, 0, 0.75] : [0x2f7d72, 0, 0.75], 0, 0, 0, '-z', 26);
    for (const k of [0.1, 0.22, 0.36, 0.5, 0.64, 0.78, 0.9])
      p.tor(prof(k) + 0.03, 0.06, 'brass', 0, 0, -(k - 0.5) * L * 2, 'z', TAU, 30);
    for (let i = 0; i < 8; i++) {
      const q = [];
      for (let j = 1; j < 12; j++) {
        const k = j / 12,
          a = (i / 8) * TAU;
        q.push([Math.cos(a) * (prof(k) + 0.02), Math.sin(a) * (prof(k) + 0.02), -(k - 0.5) * L * 2]);
      }
      p.tube(q, 0.035, 'brassD', 22, 5);
    }
    p.lathe(
      [
        [0, 0.6],
        [0.3, 0.3],
        [0.55, 0],
      ],
      'brass',
      0,
      0,
      -L + 0.585,
      '-z',
      14,
    );
    for (let i = 0; i < 4; i++) {
      p.push(0, 0, L * 0.8, 0, 0, (i * PI) / 2);
      p.rb(0.12, 2.6, 2.2, c.trim, 0, 2.4, 0.4, 0.25).box(0.16, 0.1, 2.3, 'brass', 0, 3.7, 0.7, 0.25);
      p.pop();
    }
    p.rb(1.7, 1.3, 6, 'wood', 0, -3.6, 0, 0, 0, 0, 0.25)
      .rb(1.85, 0.18, 6.2, 'brass', 0, -3, 0)
      .rb(1.8, 0.16, 6.1, 'brassD', 0, -4.2, 0)
      .lathe(
        [
          [0.95, 0],
          [0.8, 0.7],
          [0.3, 1.2],
        ],
        'copper',
        0,
        -3.6,
        -2.9,
        '-z',
        14,
      );
    for (const s of [-1, 1]) {
      for (let i = -2; i < 3; i++)
        p.cyl(0.24, 0.24, 0.08, 'lamp', s * 0.85, -3.45, i * 1.05, 'x', 14).tor(
          0.27,
          0.05,
          'brass',
          s * 0.88,
          -3.45,
          i * 1.05,
          'x',
        );
      for (const z of [-2.2, 2.2]) p.limb([s * 0.7, -3, z], [s * 1.5, -1.9, z], 0.05, 0.05, 'iron');
      p.limb([s * 0.8, -3.7, 1.8], [s * 2.3, -3.4, 1.8], 0.09, 0.09, 'iron')
        .cyl(0.35, 0.42, 1.1, 'copper', s * 2.4, -3.4, 1.8, 'z', 14)
        .cyl(0.07, 0.07, 0.4, 'steel', s * 2.4, -3.4, 2.45, 'z', 10);
    }
    const h = new Painter();
    for (let i = 0; i < 4; i++)
      h.push(0, 0, 0, 0, 0, (i * PI) / 2)
        .rb(0.24, 1.1, 0.06, 'wood', 0, 0.6, 0, 0, 0.5)
        .pop();
    h.sph(0.16, 'brass', 0, 0, 0);
    const q = new Painter();
    q.sph(0.42, 'gun', 0, 0, 0).cyl(0.16, 0.16, 0.5, 'brass', 0, 0, -0.4, 'z');
    for (let i = 0; i < 6; i++)
      q.cyl(0.045, 0.045, 1.5, 'gun', Math.sin(i * 1.047) * 0.11, Math.cos(i * 1.047) * 0.11, -1.2, 'z', 8);
    return [p.build(), h.build(), q.build()];
  });
class Zepelim {
  constructor(team, dono) {
    Object.assign(this, {
      team,
      dono,
      zep: true,
      alive: true,
      hp: 1150,
      t: 35,
      a: team ? 0 : PI,
      pos: V3(0, 21, 0),
      vel: V3(),
      cd: 1.5,
      bu: 0,
      tgt: null,
      cai: 0,
      th: 0,
    });
    this.g = new THREE.Group();
    const [ge, gp, gn] = zepGeo(team);
    this.g.add(malha(ge));
    this.pr = [-1, 1].map(s => {
      const m = malha(gp);
      m.position.set(s * 2.4, -3.4, 2.55);
      this.g.add(m);
      return m;
    });
    this.gn = malha(gn);
    this.gn.position.set(0, -4.5, -1.2);
    this.gn.rotation.order = 'YXZ';
    this.g.add(this.gn);
    scene.add(this.g);
    G.ent.push(this);
    this.place();
    snd('apito', null, 0.7);
  }
  place() {
    const a = this.a,
      x = Math.cos(a) * 23,
      z = Math.sin(a) * 12,
      e = clamp((35 - this.t) / 4, 0, 1),
      s = clamp(this.t / 4, 0, 1),
      q = 1 - Math.min(e, s);
    this.pos.set(x + Math.sign(x || 1) * q * q * 80, 21.5 + q * 14 + Math.sin(G.t * 0.7) * 0.4 - this.cai, z);
    this.g.position.copy(this.pos);
    this.g.rotation.set(this.cai * 0.02, -a + PI, Math.sin(G.t * 0.5) * 0.03 + this.cai * 0.03, 'YXZ');
  }
  chest(o = V3()) {
    return o.copy(this.pos).setY(this.pos.y - 3);
  }
  hitT(o, d) {
    const k = V3(0.33, 1, 1),
      y = this.g.rotation.y,
      c = Math.cos(-y),
      s = Math.sin(-y),
      T = (v, w) => {
        const x = v.x - (w ? this.pos.x : 0),
          yy = v.y - (w ? this.pos.y : 0),
          z = v.z - (w ? this.pos.z : 0);
        return V3((x * c + z * s) / 2.9, yy / 2.9, (-x * s + z * c) / 9.2);
      },
      O = T(o, 1),
      D = T(d, 0),
      a = D.lengthSq(),
      b = O.dot(D),
      q = O.lengthSq() - 1,
      e = b * b - a * q;
    let t = e < 0 ? 1e9 : (-b - Math.sqrt(e)) / a;
    if (t < 0) t = 1e9;
    return Math.min(t, rSph(o, d, this.pos.x, this.pos.y - 3.6, this.pos.z, 1.7));
  }
  hurt(d, src, wid) {
    if (this.cai) return;
    this.hp -= d;
    if (src && src.isP) hud.marca(false, this.hp <= 0);
    if (this.hp <= 0) {
      this.cai = 0.01;
      this.vq = 0;
      if (src && src.isP) ganha(200, 'Zeppelin down');
      hud.avisa('Zeppelin down', `${src ? src.nome : 'Someone'} shot down ${this.team ? 'the enemy' : 'our'} zeppelin`);
    }
  }
  step(dt) {
    this.t -= dt;
    for (const p of this.pr) p.rotation.z += dt * 17;
    this.a += dt * 0.2 * (this.team ? -1 : 1);
    this.th -= dt;
    if (this.th <= 0) {
      this.th = 0.55;
      snd('helice', this.pos, 0.5);
    }
    if (this.cai) {
      this.vq += dt * 7;
      this.cai += this.vq * dt;
      this.t = Math.max(this.t, 5);
      const p = this.pos;
      if (Math.random() < 0.7) {
        PN.emit(p.x + rnd(-4, 4), p.y, p.z + rnd(-3, 3), 0, 3, 0, 2.4, 2, 6, 0x2b2420, 0.8, -0.5, 0.5);
        PA.emit(p.x + rnd(-4, 4), p.y - 1, p.z + rnd(-3, 3), 0, 1, 0, 0.6, 2.4, 0.4, 0xff7a22, 1.6);
      }
      if (this.pos.y < 6) {
        explode(V3(this.pos.x, 1, this.pos.z), 7, 100, null, 'zepelim');
        boomFx(V3(this.pos.x + 4, 3, this.pos.z), 6);
        gears(this.pos, 40, 10);
        return this.fora();
      }
      return this.place();
    }
    if (this.t <= 0) return this.fora();
    this.place();
    if (this.hp < 500 && Math.random() < 0.3)
      PN.emit(this.pos.x, this.pos.y + 1, this.pos.z, 0, 2, 0, 2, 1.4, 4, 0x3a302a, 0.6, -0.3, 0.5);
    this.cd -= dt;
    const m = this.gn.getWorldPosition(V3());
    if (this.cd <= 0) {
      if (this.bu <= 0) {
        const L = enemies(this.team).filter(t => clear(m, t.chest()) || clear(m, t.eye()));
        this.tgt = L.length ? pick(L) : null;
        this.bu = this.tgt ? 9 : 0;
        this.cd = this.tgt ? 0.25 : 0.5;
      } else if (this.tgt && this.tgt.alive) {
        this.bu--;
        this.cd = this.bu ? 0.1 : 1.35;
        const c = this.tgt.chest().sub(m).normalize(),
          s = 0.024,
          d = c.add(V3(rnd(-s, s), rnd(-s, s), rnd(-s, s))).normalize();
        shoot(this.dono, 'zepW', m, d, m.clone().addScaledVector(d, 1.6));
        PA.emit(m.x + d.x * 2, m.y + d.y * 2, m.z + d.z * 2, 0, 0, 0, 0.08, 1.4, 2, 0xffb050, 3);
        snd('gat', m, 1.3);
      } else this.bu = 0;
    }
    if (this.tgt) {
      const c = this.tgt.pos.clone().sub(m);
      this.gn.rotation.set(Math.atan2(c.y, Math.hypot(c.x, c.z)), Math.atan2(-c.x, -c.z) - this.g.rotation.y, 0);
    }
  }
  fora() {
    this.alive = false;
    scene.remove(this.g);
  }
}
W.valvula = {nome: 'Steam Valve'};
W.zepW = {nome: 'Zeppelin', dano: [27, 27], alc: [90, 100], cab: 1.65};
W.sentW = {nome: 'Sentry', dano: [23, 16], alc: [16, 34], cab: 1.65};
class Coruja {
  constructor(team) {
    Object.assign(this, {team, alive: true, t: 25, a: rnd(TAU), pos: V3()});
    const c = TC[team],
      p = new Painter();
    p.sph(0.3, 'brass', 0, 0, 0, 1, 1.25, 0.95)
      .sph(0.24, 'copper', 0, 0.42, -0.05)
      .cyl(0.1, 0.1, 0.08, 'brass', -0.1, 0.45, -0.24, 'z')
      .cyl(0.1, 0.1, 0.08, 'brass', 0.1, 0.45, -0.24, 'z')
      .cyl(0.07, 0.07, 0.1, c.glow, -0.1, 0.45, -0.24, 'z')
      .cyl(0.07, 0.07, 0.1, c.glow, 0.1, 0.45, -0.24, 'z')
      .lathe(
        [
          [0.05, 0],
          [0, 0.14],
        ],
        'gun',
        0,
        0.36,
        -0.26,
        '-z',
      )
      .gear(0.16, 10, 0.06, 'steel', 0, 0, -0.28, 'z', 0.3, 4)
      .rb(0.3, 0.05, 0.5, 'copper', 0, -0.2, 0.38, 0.3);
    this.g = new THREE.Group();
    this.g.add(p.mesh());
    this.w = [-1, 1].map(s => {
      const q = new Painter();
      for (let i = 0; i < 5; i++)
        q.rb(0.24, 0.03, 0.62 - i * 0.07, i % 2 ? 'copper' : 'brass', s * (0.2 + i * 0.23), 0, 0.1 + i * 0.05);
      q.limb([0, 0.02, -0.16], [s * 1.25, 0.02, -0.05], 0.035, 0.02, 'iron');
      const h = q.mesh();
      h.position.set(s * 0.2, 0.15, 0);
      this.g.add(h);
      return [h, s];
    });
    scene.add(this.g);
    G.ent.push(this);
    G.uav[team] = G.t + 25;
    snd('apito', null, 0.3);
  }
  step(dt) {
    this.t -= dt;
    if (this.t <= 0) {
      this.alive = false;
      scene.remove(this.g);
      return;
    }
    this.a += dt * 0.55;
    const r = 13,
      y = 11.5 + Math.sin(G.t * 1.3) * 0.6 + Math.max(0, this.t - 23.5, 1.5 - this.t) * 8;
    this.pos.set(Math.cos(this.a) * r, y, Math.sin(this.a) * r * 0.8);
    this.g.position.copy(this.pos);
    this.g.rotation.set(0, -this.a + PI, 0.3, 'YXZ');
    for (const [w, s] of this.w) w.rotation.z = s * Math.sin(G.t * 9) * 0.55;
  }
}
function barragem(dono, pts) {
  // cada ponto recebe cinco granadas de morteiro
  snd('alerta', null, 0.6);
  hud.avisa(
    dono.team === P.team ? 'Barrage inbound' : 'Enemy mortars',
    dono.team === P.team ? `Called in by ${dono.nome}` : 'Find a roof',
  );
  pts.forEach((p, k) => {
    G.sinais.push({x: p.x, y: 46 - ray(p.x, 46, p.z, 0, -1, 0, 46), z: p.z, t: 2.4 + k * 1.1});
    for (let i = 0; i < 5; i++) {
      const x = clamp(p.x + rnd(-3.6, 3.6), -39, 39),
        z = clamp(p.z + rnd(-3.6, 3.6), -25, 25),
        y = 46 - ray(x, 46, z, 0, -1, 0, 46);
      G.shells.push({x, y, z, t: 1.7 + k * 1.1 + i * 0.32, dono, w: 0});
    }
  });
}
function badalada(dono) {
  G.sino = {dono, t: 0, n: 0};
  hud.avisa(
    'Final Toll',
    dono.team === P.team ? 'The Great Clock is about to strike' : 'The enemy bell is about to toll',
  );
}
let ondaM = null;
function stepSino(dt) {
  const s = G.sino;
  if (!s) return;
  s.t += dt;
  const T = [0.3, 1.7, 3.1];
  if (s.n < 3 && s.t > T[s.n]) {
    s.n++;
    snd('sino', null, 0.9);
    shake = Math.max(shake, 0.35);
    if (s.n === 3) {
      hud.clarao(0.75);
      if (!ondaM) {
        ondaM = new THREE.Mesh(
          new THREE.TorusGeometry(1, 0.06, 8, 60).rotateX(PI / 2),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(5, 3, 1),
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          }),
        );
        scene.add(ondaM);
      }
      ondaM.visible = true;
    }
  }
  bellMesh.rotation.x = Math.sin(s.t * 4.5) * 0.5 * Math.min(1, s.t);
  if (s.n === 3) {
    const r = (s.t - 3.1) * 62;
    ondaM.position.set(0, 1.4, -43);
    ondaM.scale.set(r, r * 0.9, r);
    ondaM.material.opacity = clamp(1.4 - (s.t - 3.1) * 0.8, 0, 1);
    for (const e of enemies(s.dono.team))
      if (Math.hypot(e.pos.x, e.pos.z + 43) < r) {
        e.prot = 0;
        if (e.isP && P.mech) sairColosso(true);
        hurt(e, 9999, s.dono, 'badalada', {dir: V3(0, 0, 1), big: 1, dist: 0});
        if (G.estado !== 'jogo') break;
      }
    if (s.t > 5) {
      G.sino = null;
      ondaM.visible = false;
      bellMesh.rotation.x = 0;
    }
  }
}
function botSerie(b) {
  const n = b.streak,
    z = t => G.ent.some(e => e.zep && e.alive && e.team === t);
  if (n === 3) {
    if (G.uav[b.team] < G.t) {
      new Coruja(b.team);
      hud.avisa(b.team === P.team ? 'Friendly owl airborne' : 'Enemy owl airborne', `Sent by ${b.nome}`);
    }
  } else if (n === 5) {
    const L = enemies(b.team);
    if (L.length) {
      const c = pick(L).pos;
      barragem(b, [c, c.clone().add(V3(rnd(-6, 6), 0, rnd(-6, 6)))]);
    }
  } else if (n === 8 && !z(b.team)) {
    new Zepelim(b.team, b);
    hud.avisa(
      b.team === P.team ? 'Friendly zeppelin' : 'Enemy zeppelin',
      b.team === P.team ? `Called in by ${b.nome}` : 'Shoot it down or get indoors',
    );
  }
}

/* ═════════ Fogo ═════════ */
let sinalG = null;
function tiroSinal(a, o, d) {
  if (!sinalG) {
    const p = new Painter();
    p.cyl(0.014, 0.014, 0.05, 'red', 0, 0, 0, 'z', 10).sph(0.02, [0xffd27a, 0, 0.5, 9], 0, 0, -0.03, 1, 1, 1, 10);
    sinalG = p.build();
  }
  const m = new THREE.Mesh(sinalG, matGun);
  scene.add(m);
  m.position.copy(o);
  m.quaternion.setFromUnitVectors(V3(0, 0, -1), d);
  G.proj.push({
    a,
    tipo: 'sinal',
    m,
    p: o.clone(),
    v: d.multiplyScalar(56).add(V3(0, 0.6, 0)),
    t: 3,
    w: V3(),
    fix: 0,
    gv: 6,
  });
}
function fogoChao(p, a) {
  G.nuvem.push({p, a, r: 1.8, t: 4.5, k: 0.2, fogo: 1});
  flash(p.clone().setY(p.y + 0.4), 30);
  spark(p.x, p.y + 0.1, p.z, 18, 6);
  snd('chama', p, 1.1);
}
function acende(v, a) {
  v.fogo = {t: 3.1, k: 0.3, a};
  snd('chama', v.pos, 0.9);
}
function stepFogo(v, dt) {
  const f = v.fogo;
  if (!f) return;
  if (!v.alive || (v.isP && P.mech)) {
    v.fogo = null;
    return;
  }
  f.t -= dt;
  f.k -= dt;
  const p = v.pos,
    s = v.sz();
  if (!v.isP && Math.random() < dt * 60) {
    const a = rnd(TAU);
    PA.emit(
      p.x + Math.cos(a) * 0.22,
      p.y + rnd(0.3, 1.5) * s,
      p.z + Math.sin(a) * 0.22,
      rnd(-0.2, 0.2),
      rnd(1.2, 2.6),
      rnd(-0.2, 0.2),
      rnd(0.25, 0.5),
      rnd(0.35, 0.6),
      0.1,
      pick([0xff7a1e, 0xffb040, 0xff4a10]),
      2,
      0,
      1,
    );
  }
  if (!v.isP && Math.random() < dt * 14)
    PN.emit(p.x, p.y + 1.6 * s, p.z, rnd(-0.2, 0.2), 1.6, rnd(-0.2, 0.2), 1.2, 0.3, 1.2, 0x2b2420, 0.5, -0.4, 1);
  if (f.k <= 0) {
    f.k = 0.35;
    hurt(v, 12.5, f.a, 'sinal', {dir: V3(), dist: 0, dot: 1});
  }
  if (f.t <= 0) v.fogo = null;
}

/* ═════════ Granadas, minas e nuvens ═════════ */
function lanca(a, tipo, o, v) {
  const m = new THREE.Mesh(grenadeGeo(tipo), matGun);
  m.castShadow = true;
  m.scale.setScalar(tipo === 'mina' ? 1 : 1.25);
  scene.add(m);
  G.proj.push({
    a,
    tipo,
    m,
    p: o.clone(),
    v: v.clone(),
    t: tipo === 'frag' ? 2.5 : 6,
    w: V3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)),
    fix: 0,
  });
}
function lancaBot(b, alvo) {
  const o = b.eye(),
    tipo = b.cls.g === 'mina' ? 'frag' : b.cls.g,
    dx = alvo.x - o.x,
    dz = alvo.z - o.z,
    d = Math.hypot(dx, dz),
    t = clamp(d / 14, 0.6, 1.5),
    vy = (alvo.y - o.y + 0.5 * 15 * t * t) / t;
  b.arr = 0.0001;
  lanca(b, tipo, o, V3(dx / t, vy, dz / t));
  snd('trava', o, 0.7);
}
function stepProj(dt) {
  for (const g of G.proj) {
    g.t -= dt;
    if (g.fix) {
      if (g.tipo === 'mina') {
        g.fix += dt;
        if (g.fix > 1 && !g.bip) {
          g.bip = 1;
          snd('bip', g.p, 0.7);
        }
        if (g.fix > 1)
          for (const e of enemies(g.a.team))
            if (e.pos.distanceTo(g.p) < 2.1) {
              g.t = 0;
            }
        if (g.t <= 0) {
          explode(g.p.clone().setY(g.p.y + 0.2), 4.6, 150, g.a, 'mina');
          g.off = 1;
        } else if (g.fix < 2) g.t = 90;
      } else if (g.t <= 0) {
        explode(g.p, 6, 125, g.a, 'frag');
        g.off = 1;
      }
    } else {
      g.v.y -= (g.gv || 15) * dt;
      const L = g.v.length() * dt,
        n = g.v.clone().normalize(),
        h = ray(g.p.x, g.p.y, g.p.z, n.x, n.y, n.z, L + 0.06),
        hc = HIT.c,
        hx = HIT.nx,
        hy = HIT.ny,
        hz = HIT.nz;
      if (g.tipo === 'sinal') {
        const R = rayActors(g.p, n, Math.min(h, L + 0.06), g.a.team);
        if (R.a) {
          hurt(R.a, 45, g.a, 'sinal', {dir: n, dist: 0, hd: R.z === 'c'});
          if (R.a.alive) acende(R.a, g.a);
          spark(R.a.pos.x, R.a.pos.y + 1.1, R.a.pos.z, 16, 5);
          g.off = 1;
        } else if (R.e) {
          R.e.hurt(150, g.a, 'sinal');
          g.off = 1;
        }
        g.m.quaternion.setFromUnitVectors(V3(0, 0, -1), n);
        for (let i = 0; i < 3; i++)
          PA.emit(
            g.p.x - (n.x * L * i) / 3,
            g.p.y - (n.y * L * i) / 3,
            g.p.z - (n.z * L * i) / 3,
            rnd(-0.4, 0.4),
            rnd(-0.2, 0.6),
            rnd(-0.4, 0.4),
            0.3,
            0.34,
            0.05,
            0xff8a30,
            2.4,
          );
        if (Math.random() < 0.6) PN.emit(g.p.x, g.p.y, g.p.z, 0, 0.5, 0, 0.9, 0.1, 0.7, 0xb08a70, 0.4, -0.3, 1);
      }
      HIT.c = hc;
      HIT.nx = hx;
      HIT.ny = hy;
      HIT.nz = hz;
      if (g.off) {
        scene.remove(g.m);
        continue;
      }
      if (HIT.c && h < L + 0.06) {
        g.p.addScaledVector(n, Math.max(0, h - 0.06));
        if (g.tipo === 'sinal') {
          if (HIT.c.valv !== undefined) abreValvula(HIT.c.valv, g.a);
          if (HIT.c.barrel !== undefined) hitBarrel(HIT.c.barrel, 99, g.a);
          const y = g.p.y - ray(g.p.x + hx * 0.2, g.p.y + 0.05, g.p.z + hz * 0.2, 0, -1, 0, 30) + 0.05;
          fogoChao(V3(g.p.x + hx * 0.2, y, g.p.z + hz * 0.2), g.a);
          g.off = 1;
        } else if (g.tipo === 'vapor') {
          nuvem(g.p.clone(), g.a);
          g.off = 1;
        } else {
          const vn = g.v.x * HIT.nx + g.v.y * HIT.ny + g.v.z * HIT.nz;
          g.v.x -= 1.42 * vn * HIT.nx;
          g.v.y -= 1.42 * vn * HIT.ny;
          g.v.z -= 1.42 * vn * HIT.nz;
          g.v.multiplyScalar(g.tipo === 'mina' ? 0.3 : 0.66);
          if (Math.abs(vn) > 1.5) snd('quica', g.p, 0.7);
          if (HIT.ny > 0.6 && g.v.length() < (g.tipo === 'mina' ? 3 : 1)) {
            g.fix = 0.01;
            if (g.tipo === 'mina') {
              g.m.rotation.set(0, rnd(6), 0);
              g.p.y -= 0.055;
              snd('trava', g.p, 0.8);
            }
          }
        }
      } else g.p.addScaledVector(g.v, dt);
      if (g.tipo === 'vapor' && !g.off)
        for (const e of enemies(g.a.team))
          if (e.chest().distanceTo(g.p) < 0.9) {
            nuvem(g.p.clone(), g.a);
            g.off = 1;
            break;
          }
      if (!g.off && g.tipo !== 'sinal') {
        g.m.rotation.x += g.w.x * dt;
        g.m.rotation.y += g.w.y * dt;
        if (g.tipo !== 'mina' && Math.random() < dt * 40)
          PN.emit(g.p.x, g.p.y, g.p.z, 0, 0.3, 0, 0.7, 0.08, 0.4, 0xd8d0c2, 0.4, 0, 1);
      }
      if (!g.fix && g.t <= 0 && !g.off) {
        explode(g.p, 6, 125, g.a, 'frag');
        g.off = 1;
      }
    }
    g.m.position.copy(g.p);
    if (g.off) scene.remove(g.m);
  }
  G.proj = G.proj.filter(g => !g.off);
  for (const n of G.nuvem) {
    n.t -= dt;
    n.k -= dt;
    if (n.fogo) {
      if (Math.random() < dt * 90) {
        const a = rnd(TAU),
          r = Math.sqrt(Math.random()) * n.r * 0.85;
        PA.emit(
          n.p.x + Math.cos(a) * r,
          n.p.y + 0.1,
          n.p.z + Math.sin(a) * r,
          rnd(-0.3, 0.3),
          rnd(1.4, 3.2),
          rnd(-0.3, 0.3),
          rnd(0.3, 0.6),
          rnd(0.5, 0.9),
          0.1,
          pick([0xff7a1e, 0xffb040, 0xff4a10]),
          1.7,
          0,
          1,
        );
      }
      if (Math.random() < dt * 10)
        PN.emit(n.p.x, n.p.y + 1, n.p.z, rnd(-0.3, 0.3), 1.8, rnd(-0.3, 0.3), 1.8, 0.5, 2, 0x2b2420, 0.5, -0.4, 1);
      if (flashL.intensity < 6) flash(n.p.clone().setY(n.p.y + 0.8), 6 + rnd(3), 0xff8a3a);
    } else if (Math.random() < dt * 26) {
      const a = rnd(TAU),
        r = rnd(n.r);
      PN.emit(
        n.p.x + Math.cos(a) * r,
        n.p.y + 0.2,
        n.p.z + Math.sin(a) * r,
        rnd(-0.3, 0.3),
        rnd(0.5, 1.6),
        rnd(-0.3, 0.3),
        rnd(1, 2),
        1,
        2.8,
        0xf3ece0,
        0.62,
        -0.2,
        0.8,
      );
    }
    if (n.k <= 0) {
      n.k = 0.35;
      const c = n.p.clone().setY(n.p.y + 0.5);
      for (const e of enemies(n.a.team))
        if (
          Math.hypot(e.pos.x - n.p.x, e.pos.z - n.p.z) < n.r &&
          Math.abs(e.pos.y - n.p.y) < 2 &&
          clear(c, e.chest())
        ) {
          if (n.fogo) {
            if (!e.fogo) acende(e, n.a);
          } else hurt(e, n.dano || 15, n.a, n.wid || 'vapor', {dir: V3(), dist: 0});
        }
    }
  }
  G.nuvem = G.nuvem.filter(n => n.t > 0);
  for (const s of G.sinais) {
    s.t -= dt;
    if (Math.random() < dt * 34)
      PN.emit(
        s.x + rnd(-0.1, 0.1),
        s.y + 0.1,
        s.z + rnd(-0.1, 0.1),
        rnd(-0.2, 0.5),
        rnd(1.6, 3),
        rnd(-0.2, 0.2),
        rnd(1.4, 2.4),
        0.25,
        1.9,
        0xc8321a,
        0.6,
        -0.4,
        0.6,
      );
    if (Math.random() < dt * 20) PA.emit(s.x, s.y + 0.12, s.z, 0, 0.5, 0, 0.2, 0.5, 0.2, 0xff4a1e, 3);
  }
  G.sinais = G.sinais.filter(s => s.t > 0);
  for (const s of G.shells) {
    s.t -= dt;
    if (!s.w && s.t < 1.1) {
      s.w = 1;
      snd('assobio', V3(s.x, s.y, s.z), 0.8);
    }
    if (s.t < 0.75) {
      const y = s.y + s.t * 62;
      PA.emit(s.x, y, s.z, 0, 0, 0, 0.3, 0.5, 0.1, 0xff8a30, 2.5);
      PN.emit(s.x, y + 1, s.z, 0, 1, 0, 1, 0.3, 1.2, 0x5a4c40, 0.5, 0, 1);
    }
    if (s.t <= 0) explode(V3(s.x, s.y + 0.1, s.z), 6, 135, s.dono, 'morteiro');
  }
  G.shells = G.shells.filter(s => s.t > 0);
}
function nuvem(p, a) {
  G.nuvem.push({p, a, r: 3.3, t: 5, k: 0});
  steam(p.x, p.y + 0.3, p.z, 22, 1.8, 0xf3ece0, 0.7);
  snd('chiado', p, 1.4);
  snd('quica', p, 1);
}

/* ═════════ Jogador ═════════ */
const keys = {},
  mouse = {l: 0, r: 0, dx: 0, dy: 0};
const vm = {
  views: {},
  cur: null,
  root: new THREE.Group(),
  bob: 0,
  fl: 0,
  spin: 0,
  run: 0,
  bk: -1,
  mn: 0,
  amp: 1,
  tx: 0,
  ty: 0,
  dr: 1,
  ins: 0,
  cic: 0,
  ga: 0,
  ind: 1,
  n: 0,
  tiro: -9,
  vf: 0,
  s: {
    x: new Mola(170, 17),
    y: new Mola(170, 17),
    z: new Tranco(),
    rx: new Tranco(),
    ry: new Mola(200, 17),
    rz: new Mola(200, 15),
    q: new Mola(130, 13),
    qr: new Mola(150, 12),
    gat: new Mola(1400, 48),
    h: new Mola(260, 20),
    px: new Mola(90, 15),
    pz: new Mola(110, 16),
    cam: new Mola(150, 15),
    dip: new Mola(190, 17),
    fov: new Mola(260, 21),
    nd: new Mola(150, 7),
    g0: new Mola(900, 37),
    g1: new Mola(900, 37),
    g2: new Mola(900, 37),
    g3: new Mola(900, 37),
    g4: new Mola(900, 37),
    g5: new Mola(900, 37),
  },
}; // molas: x/y giro do mouse, z/rx/ry/rz/h coice, gat gatilho, q/qr queda (altura e cano), px/pz inércia do passo, cam rolagem, dip aterrissagem, nd ponteiro, g0..g5 peso da arma nas animações
let vmSun, vmHemi, vmLado, vmFlash, vmL, wrG, arrG;
const _luz = Array(12).fill(0),
  luzM = Array(12).fill(1);
function initView() {
  vmScene.add(vm.root);
  vm.root.rotation.order = 'YXZ';
  vmSun = new THREE.DirectionalLight(0xffc27c, 3.6);
  vmScene.add(
    vmSun,
    vmSun.target,
    (vmHemi = new THREE.HemisphereLight(0xc6d2da, 0x7a644a, 1.75)),
    (vmLado = new THREE.DirectionalLight(0xffffff, 0)),
    vmLado.target,
  );
  vmL = new THREE.PointLight(0xffb050, 0, 4, 1.5);
  vmScene.add(vmL);
  const c = cv(128);
  c.translate(64, 64);
  for (let i = 0; i < 9; i++) {
    c.rotate(TAU / 9 + 0.1);
    const g = c.createLinearGradient(0, 0, 60, 0);
    g.addColorStop(0, 'rgba(255,240,190,.95)');
    g.addColorStop(0.5, 'rgba(255,160,60,.5)');
    g.addColorStop(1, 'rgba(255,90,20,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -9);
    c.lineTo(i % 2 ? 62 : 40, 0);
    c.lineTo(0, 9);
    c.fill();
  }
  vmFlash = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: toTex(c.c, true),
      color: new THREE.Color(5, 4, 3),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  vmFlash.visible = false;
  vmScene.add(vmFlash);
  // braço solto: chave inglesa na direita, arremesso na esquerda
  const solto = (s, geo) => {
    const g = new THREE.Group(),
      mk = q => {
        const m = new THREE.Mesh(q, matGun);
        m.frustumCulled = false;
        return m;
      };
    g.rotation.order = 'YXZ';
    g.obj = mk(geo);
    g.mao = mk(mao(s));
    g.br = mk(antebraco(s));
    g.mao.material = g.br.material = matMao;
    g.br.scale.set(0.88, 0.88, 1);
    g.br.position.set(s * 0.03, -0.012, 0.055);
    g.add(g.obj, g.mao, g.br);
    g.visible = false;
    vmScene.add(g);
    return g;
  };
  const p = new Painter();
  p.push(0, 0, 0, PI / 2, 0, 0);
  wrench(p);
  p.pop();
  wrG = solto(1, p.build());
  arrG = solto(-1, grenadeGeo('frag'));
  arrG.obj.position.set(0.004, 0.012, -0.012);
}
function view(id, mira) {
  mira = miraDe(id, mira);
  const k = id + '|' + mira;
  let v = vm.views[k];
  if (!v) {
    v = vm.views[k] = makeView(id, mira);
    vm.root.add(v.r);
  }
  for (const q in vm.views) vm.views[q].r.visible = q === k;
  if (!vm.quieto) {
    modeloArma(id);
    if (mira !== 'ferro') modeloArma('miras');
  }
  return (vm.cur = v);
}
const arma = () => (P.mech ? {id: 'colosso', mag: 999, res: 0} : P.arm[P.cur]),
  W0 = () => W[arma().id],
  verP = () => view(arma().id, P.cur ? 'ferro' : P.cls.m);
function nasceP(first) {
  P.cls = {...classes[opt.cls]};
  const c = P.cls;
  P.arm = [c.p, c.s].map(id => ({id, mag: W[id].pente, res: W[id].res}));
  P.cur = 0;
  P.gr = 2;
  spawnAt(P, first);
  P.wid = c.p;
  Object.assign(P, {
    ads: 0,
    cd: 0,
    bl: 0,
    rl: 0,
    rv: 0,
    sw: 0.5,
    tro: -1,
    giro: 0,
    eyeY: 1.2,
    slide: 0,
    sprint: false,
    rp: 0,
    ry: 0,
    arr: 0,
    raf: 0,
    mt: 0,
    gt: 0,
    mech: null,
    steps: 0,
    multi: 0,
    tMulti: -9,
    fol: 1,
    ofeg: 0,
    zm: 0,
    ox: 0,
    oy: 0,
    og: 1,
    fin: 0,
  });
  for (const k in vm.s) vm.s[k].zera();
  vm.ins = vm.cic = vm.mn = 0;
  vm.bk = -1;
  verP();
  for (const w of P.arm) modeloArma(w.id);
  vm.amp = vm.cur.pip ? vm.cur.pip[0] : 1;
  hud.classe();
  $('morto').hidden = true;
  mouse.l = mouse.r = 0;
  arrG.visible = wrG.visible = false;
}
// Troca em dois tempos: a arma atual desce, a outra sobe.
function trocar(i) {
  if (!P.alive || P.mech || P.gt > 0 || P.mt > 0 || i === (P.tro >= 0 ? P.tro : P.cur)) return;
  P.tro = i;
  P.rl = 0;
  P.giro = 0;
  P.sw = 0.58;
  vm.ins = vm.cic = 0;
  snd('golpe', null, 0.22);
}
function recarrega() {
  const a = arma(),
    w = W0(),
    T = vm.cur.tri;
  if (P.mech || P.rl > 0 || a.mag >= w.pente || a.res <= 0 || P.sw > 0 || P.mt > 0 || P.gt > 0) return;
  P.rl = 0.0001;
  vm.ins = vm.cic = vm.mn = 0;
  if (w.um) {
    P.rf = 0;
    P.vz = a.mag <= 0;
    P.rv = 1;
    P.rt = 0.34;
    return;
  }
  P.rv = (!w.manivela && a.mag <= 0) || T.k || T.c ? 1 : 0.66;
  P.rt = w.rec * (P.rv < 1 ? 0.74 : 1);
  P.re = 0;
}
const mirP = () => dirOf(P.yaw + P.ox, P.pitch + P.oy);
function atiraP(w, a) {
  const e = camera.position,
    v = vm.cur,
    ads = suave(P.ads),
    mv = Math.hypot(P.vel.x, P.vel.z),
    ab = lerp(
      w.hip * (P.cr ? 0.75 : 1) * (1 + mv * 0.09) * (P.ground ? 1 : 1.6) + P.bl,
      w.ads * (1 + mv * 0.25) * (P.ground ? 1 : 4),
      ads,
    );
  const f = mirP(),
    r = V3(Math.cos(P.yaw), 0, -Math.sin(P.yaw)),
    u = r.clone().cross(f).normalize();
  let any = null;
  if (P.mech) P.lado = -(P.lado || 1);
  const mz = e
    .clone()
    .addScaledVector(f, 0.9)
    .addScaledVector(r, P.mech ? 0.55 * P.lado : lerp(0.17, 0, ads))
    .addScaledVector(u, P.mech ? -0.38 : lerp(-0.13, -0.06, ads));
  if (w.proj) tiroSinal(P, mz, f.clone());
  else
    for (let i = 0; i < (w.bagos || 1); i++) {
      const s = Math.sqrt(Math.random()) * ab,
        t = rnd(TAU),
        h = shoot(
          P,
          a.id,
          e.clone(),
          f
            .clone()
            .addScaledVector(r, Math.cos(t) * s)
            .addScaledVector(u, Math.sin(t) * s)
            .normalize(),
          mz,
        );
      any = any || h;
    }
  // recuo com desenho fixo por arma: sobe, depois serpenteia. Dá para aprender e compensar.
  if (!P.mech) a.mag--;
  P.cd = 60 / w.rpm;
  if (w.manivela) {
    a.cg = 0;
    P.cd = 0.22;
  }
  P.bl = Math.min(0.05, P.bl + 0.0045 * (w.auto ? 1 : 2));
  const n = P.raf++,
    F = v.f,
    kk = lerp(1, v.pip ? 0.62 : 0.74, ads) * (P.cr ? 0.8 : 1);
  P.rp += w.kick[0] * kk * 0.0175 * (1 + Math.min(n, 6) * 0.06);
  P.ry += w.kick[1] * kk * 0.0175 * (Math.sin(n * 0.55 + w.rpm) * Math.min(1, n / 4) * 1.25 + rnd(-0.3, 0.3));
  coice(F, v.pip);
  vm.tiro = G.t;
  vm.ins = 0;
  if (F.ciclo) vm.cic = 0.0001;
  vm.fl = 0.05;
  vm.spin += 0.52;
  flash(mz, w.manivela ? 15 : 8, w.cor || 0xffb35c);
  snd(w.som, null, 0.85);
  shake = Math.max(shake, F.tranco ? 0.2 : 0.05);
  if (Math.random() < 0.5)
    PN.emit(
      mz.x,
      mz.y,
      mz.z,
      f.x + rnd(-0.3, 0.3),
      0.5,
      f.z + rnd(-0.3, 0.3),
      0.7,
      0.06,
      0.5,
      0xe3dbce,
      0.28 * (1 - ads * 0.7),
      -0.3,
      1.4,
    );
  if (F.capsula.tiro ?? w.auto) ejeta(1);
  if (F.vapor)
    for (let i = 0; i < 2; i++)
      PN.emit(
        mz.x,
        mz.y - 0.02,
        mz.z,
        f.x * 3 + rnd(-0.6, 0.6),
        rnd(0, 0.5),
        f.z * 3 + rnd(-0.6, 0.6),
        0.45,
        0.05,
        0.45,
        0xf0eadf,
        0.34 * (1 - ads * 0.6),
        0,
        3,
      );
}
// Fuzil Magneto: cada tiro descarrega as bobinas e a mão esquerda dá uma volta na manivela para rearmar, como o ferrolho de um rifle.
// a.cg vai de 0 a 1 e fica na arma: trocar, golpear ou recarregar só interrompe a volta.
function manivela(dt, w, a) {
  const gira = a.cg < 1 && a.mag > 0 && P.cd <= 0 && P.rl <= 0 && P.sw <= 0 && P.tro < 0 && P.mt <= 0 && P.gt <= 0;
  vm.mn = P.rl > 0 ? 0 : clamp(vm.mn + (gira ? dt / 0.15 : -dt / 0.2), 0, 1);
  if (gira) vm.ins = 0;
  if (gira && vm.mn >= 1) {
    const o = a.cg;
    a.cg = Math.min(1, o + dt / w.manivela);
    if (Math.floor(o * 8) !== Math.floor(a.cg * 8)) {
      snd('dente', null, 0.5);
      vm.s.rz.v += 0.22;
    }
    if (a.cg >= 1) {
      snd('carga', null, 0.45);
      vm.s.z.v += 0.16;
    }
  }
}
/* Cápsulas: saem da janela da própria arma, no espaço dela, e passam para o mundo quando já estão longe da mão. */
const CAPS = {L: [], geo: {}};
function capsulaGeo(id) {
  if (CAPS.geo[id]) return CAPS.geo[id];
  const {r, l, s: c} = ARSENAL[id].capsula,
    p = new Painter();
  if (c)
    p.cyl(r, r, l * 0.74, c, 0, 0, -l * 0.13, 'z', 14).cyl(
      r * 1.04,
      r * 1.04,
      l * 0.26,
      'latao',
      0,
      0,
      l * 0.36,
      'z',
      14,
    );
  else
    p.cyl(r * 0.86, r, l * 0.18, 'latao', 0, 0, -l * 0.41, 'z', 12).cyl(
      r,
      r,
      l * 0.82,
      'latao',
      0,
      0,
      l * 0.09,
      'z',
      12,
    );
  p.cyl(r * 1.14, r * 1.14, l * 0.05, 'latao', 0, 0, l * 0.5, 'z', 14).cyl(
    r * 0.8,
    r * 0.8,
    0.0006,
    'soot',
    0,
    0,
    -l * 0.502,
    'z',
    10,
  );
  return (CAPS.geo[id] = p.build());
}
function ejeta(n) {
  const v = vm.cur,
    {f, piv: N} = v,
    r = vm.root,
    E = f.pivos.eject,
    K = f.capsula;
  if (f.maquina) return capsula(n);
  const [ex, ey, ez] = E.sai || [1.7, 1.25, 0.35];
  r.updateMatrix();
  for (let i = 0; i < n; i++) {
    let c = CAPS.L.find(q => q.t <= 0);
    if (!c) {
      if (CAPS.L.length > 11) return;
      const m = new THREE.Mesh(CAPS.geo.x, matGun);
      m.frustumCulled = false;
      vmScene.add(m);
      CAPS.L.push((c = {m, p: V3(), v: V3(), w: V3(), q: new THREE.Quaternion(), t: 0}));
    }
    c.m.geometry = capsulaGeo(f.id);
    const s = (a, b) => a + rnd(-b, b);
    c.t = 0.42;
    if (N.hinge) {
      const lado = E.par ? (n > 1 && i ? E.par : -E.par) : 0;
      c.p
        .copy(N.eject.position)
        .add(_v1.set(lado, 0, 0.02))
        .applyAxisAngle(EIXO_X, N.hinge.rotation.x)
        .add(N.hinge.position);
      c.v.set(s(ex, 0.12), s(ey, 0.15), s(ez, 0.1));
      c.q.setFromAxisAngle(EIXO_X, N.hinge.rotation.x);
      c.w.set(s(-9, 3), s(0, 2), s(0, 3));
    } // da câmara aberta, com o cano
    else if (K.todas) {
      const a = N.coil.rotation.z + i * 1.047;
      c.p.copy(N.coil.position).add(_v1.set(Math.sin(a) * 0.0163, Math.cos(a) * 0.0163, 0.012));
      c.v.set(s(ex, 0.1), s(ey, 0.08), s(ez, 0.15));
      c.q.identity();
      c.w.set(s(0, 5), s(0, 3), 0);
      c.t = 0.5;
    } // de cada câmara do tambor
    else {
      c.p.copy(N.eject.position);
      c.v.set(s(ex, 0.25), s(ey, 0.2), s(ez, 0.15));
      c.q.identity();
      c.w.set(s(6, 5), s(-14, 5), s(4, 5));
    } // pela janela
    c.p.applyMatrix4(r.matrix);
    c.v.applyQuaternion(r.quaternion);
    c.q.premultiply(r.quaternion);
    c.m.visible = true;
  }
}
function stepCapsulas(dt) {
  for (const c of CAPS.L) {
    if (c.t <= 0) continue;
    c.t -= dt;
    c.v.y -= 7.5 * dt;
    c.p.addScaledVector(c.v, dt);
    const w = c.w.length();
    if (w > 0.01) c.q.premultiply(_qm.setFromAxisAngle(_v1.copy(c.w).multiplyScalar(1 / w), w * dt));
    c.m.position.copy(c.p);
    c.m.quaternion.copy(c.q);
    if (c.t <= 0) {
      c.m.visible = false;
      const k = Math.tan((camera.fov * PI) / 360) / Math.tan((vmCam.fov * PI) / 360);
      _v1.set(c.p.x * k, c.p.y * k, Math.min(-0.25, c.p.z)).applyMatrix4(camera.matrixWorld);
      _v2.copy(c.v).applyQuaternion(camera.quaternion);
      debris('shell', _v1, _v2, 0.009, 2.5);
    }
  }
}
function capsula(n) {
  const e = camera.position,
    f = dirOf(P.yaw, P.pitch),
    r = V3(Math.cos(P.yaw), 0, -Math.sin(P.yaw)),
    k = suave(P.ads);
  for (let i = 0; i < n; i++)
    debris(
      'shell',
      e
        .clone()
        .addScaledVector(f, 0.5)
        .addScaledVector(r, lerp(0.16, 0.05, k))
        .add(V3(rnd(-0.02, 0.02), lerp(-0.12, -0.07, k), rnd(-0.02, 0.02))),
      r
        .clone()
        .multiplyScalar(n > 1 ? rnd(-0.5, 0.5) : rnd(1.6, 2.8))
        .add(V3(0, n > 1 ? rnd(0.2, 0.8) : rnd(1.4, 2.4), 0)),
      0.009,
      2.5,
    );
}
// Assistência: perto de um inimigo visível a mira desacelera e acompanha parte do movimento dele.
function assiste(dt) {
  const on = opt.ass === '1';
  P.at = (P.at || 0) - dt;
  if (!on || P.mech) return 1;
  const e = camera.position,
    f = mirP();
  if (P.at <= 0) {
    P.at = 0.09;
    let b = null,
      bd = lerp(0.105, 0.05, P.ads);
    for (const t of enemies(P.team)) {
      const c = t.chest().sub(e),
        d = c.length();
      if (d > 55) continue;
      const an = Math.acos(clamp(c.normalize().dot(f), -1, 1));
      if (an < bd + 0.35 / d && clear(e, t.chest())) {
        bd = an;
        b = t;
      }
    }
    if (b !== P.al) {
      P.al = b;
      P.ay = null;
    }
  }
  const t = P.al;
  if (!t || !t.alive) return 1;
  const c = t.chest(),
    y = Math.atan2(-(c.x - e.x), -(c.z - e.z)),
    p = Math.atan2(c.y - e.y, Math.hypot(c.x - e.x, c.z - e.z));
  if (P.ay !== null && P.ay !== undefined) {
    const k = lerp(0.28, 0.5, P.ads);
    P.yaw += clamp(wrapA(y - P.ay), -0.05, 0.05) * k;
    P.pitch += clamp(p - P.ap, -0.05, 0.05) * k;
  }
  P.ay = y;
  P.ap = p;
  return 0.52;
}
function stepPlayer(dt) {
  const pk = P.cls.v,
    alive = P.alive;
  if (!alive) {
    P.tResp -= dt;
    hud.volta(P.tResp);
    const k = P.killer;
    if (k && k.alive) {
      const c = k.chest(),
        e = camera.position,
        y = Math.atan2(-(c.x - e.x), -(c.z - e.z)),
        p = Math.atan2(c.y - e.y, Math.hypot(c.x - e.x, c.z - e.z));
      P.yaw += wrapA(y - P.yaw) * Math.min(1, dt * 4);
      P.pitch = damp(P.pitch, p, 4, dt);
    }
    P.eyeY = damp(P.eyeY, 0.5, 5, dt);
    camera.position.y = damp(camera.position.y, P.pos.y + 0.5, 5, dt);
    camera.rotation.set(P.pitch, P.yaw, damp(camera.rotation.z, 0.3, 3, dt));
    mouse.dx = mouse.dy = 0;
    if (P.tResp <= 0 && (P.tResp < -9 || mouse.l || keys.Space || keys.KeyF)) nasceP();
    return;
  }
  if (P.tro >= 0 && P.sw < 0.42) {
    P.cur = P.tro;
    P.tro = -1;
    P.wid = P.arm[P.cur].id;
    P.zm = 0;
    verP();
    vm.amp = vm.cur.pip ? vm.cur.pip[0] : 1;
    snd('trava', null, 0.5);
    hud.armaT = '';
  }
  const w = W0(),
    a = arma(),
    v = vm.cur,
    mp = !!hud.mp; // com o mapa aberto, mouse e teclas movem a mira do mapa
  // olhar: a sensibilidade acompanha a distância focal, então o mesmo gesto cobre a mesma fração da tela em qualquer ampliação
  const ad = suave(P.ads),
    foc = Math.tan(((P.fv || camera.fov) * PI) / 360) / Math.tan((opt.fov * PI) / 360),
    len = lerp(1, 1 / vm.amp, v.pip ? ad : 0),
    sens = opt.sens * 0.0021 * foc * len * lerp(1, opt.sensM, ad) * assiste(dt);
  if (!mp) {
    P.yaw -= mouse.dx * sens;
    P.pitch = clamp(P.pitch - mouse.dy * sens, -1.5, 1.5);
    vm.tx = clamp(((-mouse.dx * sens) / dt) * 0.0127, -0.07, 0.07);
    vm.ty = clamp(((mouse.dy * sens) / dt) * 0.0127, -0.06, 0.06);
    mouse.dx = mouse.dy = 0;
  }
  const kp = P.rp * Math.min(1, dt * 26);
  P.rp -= kp;
  P.pitch = Math.min(1.5, P.pitch + kp);
  P.arr += kp;
  const ky = P.ry * Math.min(1, dt * 26);
  P.ry -= ky;
  P.yaw += ky;
  if (P.cd < -0.05 && P.arr > 0) {
    const b = Math.min(P.arr, P.arr * dt * 8);
    P.arr -= b;
    P.pitch -= b * 0.7;
  }
  if (P.cd < -0.2) P.raf = 0;
  // movimento
  let ix = mp ? 0 : (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0),
    iz = mp ? 0 : (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const l = Math.hypot(ix, iz);
  if (l > 1) {
    ix /= l;
    iz /= l;
  }
  const shift = keys.ShiftLeft || keys.ShiftRight,
    quer = shift && iz > 0.4 && !P.mech,
    atir = mouse.l && P.rl <= 0 && !mp;
  P.sprint = quer && !P.cr && !mouse.r && !atir && P.mt <= 0 && l > 0.1;
  if (keys._c) {
    keys._c = 0;
    if (!P.mech) {
      if (P.sprint && P.ground && Math.hypot(P.vel.x, P.vel.z) > 5) {
        P.slide = 0.7;
        P.cr = true;
        snd('golpe', null, 0.3);
      } else if (!P.cr || !clearHead()) P.cr = !P.cr;
      vm.s.q.v -= 0.5;
    }
  }
  if (P.cr && P.slide <= 0 && quer && !mouse.r && !clearHead()) P.cr = false;
  P.h = P.cr ? 1.12 : 1.75;
  if (P.slide > 0) P.slide -= dt;
  let sp = 4.75 * w.vel * (pk === 'botas' ? 1.09 : 1) * (P.sprint ? 1.5 : 1) * (P.cr ? 0.52 : 1) * lerp(1, 0.62, P.ads);
  if (P.slide > 0) sp = 8.6 * (P.slide / 0.7) ** 0.5;
  const sy = Math.sin(P.yaw),
    cy = Math.cos(P.yaw),
    sl = P.slide > 0,
    fx = sl ? 0 : ix,
    fz = sl ? 1 : iz,
    wx = cy * fx - sy * fz,
    wz = -sy * fx - cy * fz,
    ac = P.ground ? (sl ? 4 : 13) : 2.6;
  P.vel.x = damp(P.vel.x, wx * sp, ac, dt);
  P.vel.z = damp(P.vel.z, wz * sp, ac, dt);
  if (keys._j) {
    keys._j = 0;
    if (P.ground && !P.mech && !mp) {
      if (P.cr && !clearHead()) {
        P.cr = false;
      }
      P.vel.y = pk === 'botas' ? 8.2 : 7;
      P.ground = false;
      P.slide = 0;
      vm.s.q.v -= 0.7;
    }
  }
  const y0 = P.pos.y;
  moveBody(P, dt);
  if (P.ground) P.eyeY -= P.pos.y - y0 > 0.02 ? P.pos.y - y0 : 0;
  if (P.land > 4) {
    vm.s.q.v -= P.land * 0.13;
    vm.s.qr.v -= P.land * 0.2;
    vm.s.dip.v += Math.min(0.2, P.land * 0.018) * 27;
    vm.s.cam.v += rnd(-1, 1) * P.land * 0.018;
    snd('land', null, clamp(P.land / 12, 0.2, 1));
  }
  P.dip = clamp(vm.s.dip.vai(0, dt), -0.03, 0.2);
  const mv = Math.hypot(P.vel.x, P.vel.z);
  if (P.ground && !sl) {
    const b0 = vm.bob;
    vm.bob += mv * dt * (P.sprint ? 1.25 : 1.6);
    P.steps += mv * dt;
    if (P.mech ? P.steps > 2.6 : Math.floor(vm.bob / PI - 0.75) > Math.floor(b0 / PI - 0.75) && mv > 0.6) {
      P.steps = 0; // o passo soa quando a câmera chega embaixo
      snd(passo(P.on.mat), null, P.mech ? 1.4 : P.cr ? 0.15 : P.sprint ? 0.55 : 0.32);
      if (P.mech) {
        shake = Math.max(shake, 0.22);
        snd('land', null, 0.7);
        vm.s.q.v -= 0.5;
      }
    }
  }
  // vida
  if (G.t - P.tHurt > 4.2 && P.hp < P.max) P.hp = Math.min(P.max, P.hp + 38 * dt);
  if (P.mech) {
    P.mech.t -= dt;
    if (P.mech.t <= 0) sairColosso();
  }
  // mira: tempo depende da arma e da lente; o balanço da luneta some enquanto se prende a respiração
  P.cd -= dt;
  P.sw -= dt;
  P.mt -= dt;
  P.bl = damp(P.bl, 0, 7, dt);
  const M = MIRA[v.mira] || MIRA.ferro,
    tad = w.tAds * M.t * (pk === 'maos' ? 0.65 : 1),
    mira = mouse.r && P.rl <= 0 && P.sw <= 0.12 && P.tro < 0 && P.mt <= 0 && P.gt <= 0 && !mp;
  if (mira) vm.ins = 0;
  if (mira && P.ads === 0) snd('clic', null, 0.18);
  P.ads = clamp(P.ads + (mira ? dt : -dt * 1.25) / tad, 0, 1);
  vm.amp = damp(vm.amp, v.pip ? v.pip[P.zm % v.pip.length] : 1, 14, dt);
  const seg = v.pip && shift && P.ads > 0.7 && P.fol > 0 && !P.ofeg;
  if (seg) {
    P.fol -= dt / 4.5;
    if (P.fol <= 0) {
      P.fol = 0;
      P.ofeg = 1;
      snd('golpe', null, 0.3);
    }
    if (!P.sg) snd('inspira', null, 0.5);
  } else {
    P.fol = Math.min(1, P.fol + dt / 3.2);
    if (P.fol > 0.45) P.ofeg = 0;
  }
  P.sg = seg;
  P.og = damp(P.og, seg ? 0.05 : P.ofeg ? 1.9 : 1, seg ? 9 : 3, dt);
  const ba = ad * (v.mira === 'luneta' ? 0.0046 : v.pip ? 0.002 : 0.0007) * P.og * (P.cr ? 0.5 : 1) * (1 + mv * 0.55);
  P.ox = Math.sin(G.t * 0.83) * ba + Math.sin(G.t * 2.1 + 1) * ba * 0.35;
  P.oy = Math.sin(G.t * 1.27 + 0.6) * ba * 0.8 + Math.cos(G.t * 2.6) * ba * 0.3;
  // armas
  if (P.rl > 0) {
    const o = P.rl;
    P.rl += dt / (P.rt * (pk === 'maos' ? 0.65 : 1));
    const T = trilha(v);
    for (const [k, s] of T.ev)
      if (k <= P.rv && o * P.rv < k && P.rl * P.rv >= k) {
        if ((s === 'puxa' || s === 'empurra') && !P.vz) continue;
        if (s === 'ejeta') {
          snd('encaixe', null, 0.5);
          ejeta(vm.cur.f.capsula.todas ? w.pente : Math.max(1, w.pente - a.mag));
        } else snd(s, null, 0.6);
        if (s === 'encaixe' || s === 'pancada' || s === 'cartucho') {
          vm.s.q.v += 0.2;
          vm.s.nd.v += rnd(5, 9);
        }
        if (v.f.escapa === s) {
          const p = noMundo(v.piv.eject, _v1);
          for (let i = 0; i < 5; i++)
            PN.emit(
              p.x,
              p.y,
              p.z,
              rnd(-0.12, 0.12),
              rnd(0.25, 0.5),
              rnd(-0.12, 0.12),
              rnd(0.35, 0.6),
              0.012,
              0.09,
              0xe9e2d4,
              0.3,
              -0.2,
              2,
            );
        }
      }
    if (w.um && P.rf === 1 && o < 0.71 && P.rl >= 0.71) {
      a.mag++;
      a.res--;
    }
    if (P.rl >= 1) {
      if (!w.um) {
        P.rl = 0;
        const n = Math.min(w.pente - a.mag, a.res);
        a.mag += n;
        a.res -= n;
      } else if (P.rf === 2) P.rl = 0;
      else if (a.mag < w.pente && a.res > 0) {
        P.rf = 1;
        P.rl = 0.0001;
        P.rt = w.rec;
      } else {
        P.rf = 2;
        P.rl = 0.0001;
        P.rt = P.vz ? 0.66 : 0.4;
      }
    }
  }
  const pr = mouse.l && P.sw <= 0 && P.tro < 0 && P.mt <= 0 && P.gt <= 0 && !P.sprint && !mp;
  if (w.giro) {
    P.giro = clamp(P.giro + (pr && a.mag > 0 && P.rl <= 0 ? dt : -dt * 0.8) / w.giro, 0, 1);
    vm.spin += P.giro * dt * 20;
  }
  if (w.manivela) {
    if (a.cg === undefined) a.cg = 1;
    manivela(dt, w, a);
  } else vm.mn = 0;
  if (pr && P.cd <= 0 && (!w.manivela || a.cg >= 1 || a.mag <= 0)) {
    if (P.rl > 0 && a.mag > 0 && !w.auto && !P.tr) P.rl = 0;
    if (P.rl <= 0 && a.mag > 0 && (w.auto || !P.tr) && (!w.giro || P.giro > 0.98)) atiraP(w, a);
    else if (a.mag <= 0 && !P.tr) {
      snd('clic', null, 0.8);
      if (a.res > 0) recarrega();
      else if (!P.mech) trocar(1 - P.cur);
    }
    P.tr = 1;
  }
  if (!mouse.l) P.tr = 0;
  if (a.mag <= 0 && P.rl <= 0 && P.cd < -0.15 && a.res > 0) recarrega();
  if (vm.cic > 0) {
    const o = vm.cic;
    vm.cic += dt / ((60 / w.rpm) * 0.9);
    for (const [k, s, e] of v.f.ciclo ? v.f.ciclo.ev : [])
      if (o < k && vm.cic >= k) {
        snd(s, null, 0.6);
        if (e) ejeta(1);
      }
    if (vm.cic >= 1) vm.cic = 0;
  }
  if (keys._r) {
    keys._r = 0;
    recarrega();
  }
  if (keys._f) {
    keys._f = 0;
    if (!P.mech && P.rl <= 0 && P.ads < 0.1 && P.sw <= 0 && P.gt <= 0 && P.mt <= 0 && vm.cic <= 0 && vm.mn <= 0)
      vm.ins = 0.0001;
  }
  if (vm.ins > 0) {
    const o = vm.ins;
    vm.ins += dt / 3.1;
    for (const [k, s] of (v.insp || {ev: []}).ev)
      if (o < k && vm.ins >= k) {
        if (s === 'gira') vm.spin += 0.52 * (v.insp.volta || 14);
        else snd(s, null, 0.4);
      }
    if (vm.ins >= 1 || P.sprint) vm.ins = 0;
  }
  if (keys._v) {
    keys._v = 0;
    if (P.mt <= 0 && P.gt <= 0 && !P.mech && !mp) {
      P.mt = 0.62;
      P.mh = 0;
      P.rl = 0;
      vm.ins = 0;
      P.mg = !P.mg;
      snd('golpe', null, 0.6);
    }
  }
  if (P.mt > 0 && !P.mh && P.mt < 0.42) {
    P.mh = 1;
    golpe();
  }
  if (keys._g) {
    keys._g = 0;
    if (P.gt <= 0 && P.mt <= 0 && !P.mech && !mp) {
      if (P.gr > 0) {
        P.gt = 0.78;
        P.gl = 0;
        P.rl = 0;
        vm.ins = 0;
        arrG.obj.geometry = grenadeGeo(P.cls.g);
        arrG.obj.scale.setScalar(P.cls.g === 'mina' ? 0.62 : 1);
        arrG.obj.visible = true;
        snd('clic', null, 0.7);
      } else hud.nota('No grenades');
    }
  }
  if (P.gt > 0) {
    P.gt -= dt;
    if (!P.gl && P.gt < 0.3) {
      P.gl = 1;
      P.gr--;
      arrG.obj.visible = false;
      snd('golpe', null, 0.5);
      const f = dirOf(P.yaw, P.pitch),
        t = P.cls.g;
      lanca(
        P,
        t,
        camera.position.clone().addScaledVector(f, 0.4),
        f.multiplyScalar(t === 'mina' ? 5 : 17).add(V3(P.vel.x * 0.5, t === 'mina' ? 1 : 3.4, P.vel.z * 0.5)),
      );
    }
  }
  // câmera
  const ey = P.mech ? 2.35 : P.slide > 0 ? 0.85 : P.cr ? 1.08 : 1.62;
  P.eyeY = damp(P.eyeY, ey, 12, dt);
  const bk = (1 - P.ads * 0.9) * (P.ground ? 1 : 0.2),
    by = Math.sin(vm.bob * 2) * 0.028 * clamp(mv / 6, 0, 1) * bk,
    bx = Math.cos(vm.bob) * 0.022 * clamp(mv / 6, 0, 1) * bk;
  shake = Math.max(0, shake - dt * 2.1 * (shake + 0.3));
  const q = shake * shake * 0.05 * (1 - ad * 0.5);
  P.inc = damp(P.inc || 0, -ix * 0.014 * clamp(mv / 5, 0, 1) + (P.slide > 0 ? 0.07 : 0), 9, dt);
  camera.position.set(P.pos.x + cy * bx, P.pos.y + P.eyeY + by - P.dip, P.pos.z - sy * bx);
  camera.rotation.set(P.pitch + P.oy + rnd(-q, q), P.yaw + P.ox + rnd(-q, q), rnd(-q, q) + P.inc + vm.s.cam.vai(0, dt));
  camera.rotation.x -= P.dip * 0.1 * (1 - ad);
  P.fk = damp(P.fk || 1, P.sprint ? 1.07 : P.slide > 0 ? 1.1 : 1, 8, dt);
  P.fv = lerp(opt.fov * P.fk, opt.fov * (v.pip ? 0.78 : w.zoom), ad);
  const fv = P.fv + vm.s.fov.vai(0, dt);
  if (Math.abs(camera.fov - fv) > 0.005) {
    camera.fov = fv;
    camera.updateProjectionMatrix();
  }
  poseArma(dt, W0(), arma(), mv);
}
const clearHead = () => ray(P.pos.x, P.pos.y + 1, P.pos.z, 0, 1, 0, 0.8) < 0.78; // verdadeiro se há teto sobre quem está agachado
// A arma e as mãos recebem a luz calculada do ponto onde o jogador está: céu, chão e a lâmpada mais próxima.
function luzMao(dt) {
  if (!leLuz(camera.position, _luz)) return;
  const k = 1 - Math.exp(-9 * dt),
    qi = camera.quaternion.clone().invert();
  const lu = _luz[0] * 0.3 + _luz[1] * 0.5 + _luz[2] * 0.2,
    fr = lu > 1.4 ? (1.4 + (lu - 1.4) * 0.4) / lu : 1;
  for (let i = 0; i < 12; i++) luzM[i] += (_luz[i] * fr - luzM[i]) * k;
  const [r, g, b, xr, xg, xb, yr, yg, yb, zr, zg, zb] = luzM,
    piso = 0.22;
  vmHemi.color.setRGB(
    r + Math.max(yr, -r * 0.7) + piso,
    g + Math.max(yg, -g * 0.7) + piso,
    b + Math.max(yb, -b * 0.7) + piso,
  );
  vmHemi.groundColor.setRGB(
    Math.max(r - yr, r * 0.2) + piso,
    Math.max(g - yg, g * 0.2) + piso * 0.9,
    Math.max(b - yb, b * 0.2) + piso * 0.8,
  );
  vmHemi.intensity = 1;
  vmHemi.position.set(0, 1, 0).applyQuaternion(qi);
  const x = xr * 0.3 + xg * 0.5 + xb * 0.2,
    z = zr * 0.3 + zg * 0.5 + zb * 0.2,
    l = Math.hypot(x, z) || 1e-4;
  vmLado.color.setRGB(
    Math.max(0, (xr * x + zr * z) / l),
    Math.max(0, (xg * x + zg * z) / l),
    Math.max(0, (xb * x + zb * z) / l),
  );
  const d = vmLado.position.set(x / l, 0.15, z / l).applyQuaternion(qi);
  vmLado.intensity = 1.15 * clamp(0.55 + d.z * 0.6, 0.15, 1);
  d.z = Math.max(d.z, 0.4);
  d.normalize().multiplyScalar(5); // luz vinda da frente só raspa a arma: enfraquece vmScene.environmentIntensity = clamp((r * .3 + g * .5 + b * .2) * .9 + .2, .4, 1.4);
}
function golpe() {
  const e = camera.position,
    f = mirP();
  let b = null,
    bd = 2.7;
  for (const t of enemies(P.team)) {
    const c = t.chest().sub(e),
      d = c.length();
    if (d < bd && c.normalize().dot(f) > 0.72 && clear(e, t.chest())) {
      bd = d;
      b = t;
    }
  }
  if (b) {
    snd('pancada', null, 1);
    const c = b.chest();
    spark(c.x, c.y, c.z, 12, 5);
    shake = Math.max(shake, 0.3);
    hurt(b, 140, P, 'chave', {dir: f, dist: 0});
  } else {
    const t = ray(e.x, e.y, e.z, f.x, f.y, f.z, 2);
    if (HIT.c) {
      snd('pancada', null, 0.6);
      impact(e.clone().addScaledVector(f, t), V3(HIT.nx, HIT.ny, HIT.nz), HIT.c.mat);
      if (HIT.c.barrel !== undefined) hitBarrel(HIT.c.barrel, 20, P);
    }
    for (const n of G.ent)
      if (n.alive && n.team !== P.team && n.hurt && n.pos.distanceTo(P.pos) < 2.2) n.hurt(120, P, 'chave');
  }
}
function entrarColosso() {
  P.mech = {hp: 1000, t: 40};
  P.cr = false;
  P.rl = 0;
  P.ads = 0;
  P.giro = 0;
  P.tro = -1;
  vm.ins = vm.cic = 0;
  vm.s.q.v = -2.6;
  view('colosso');
  $('cabine').hidden = false;
  hud.anima('cabine');
  steam(P.pos.x, P.pos.y + 0.4, P.pos.z, 24, 1.6);
  snd('chiado', null, 1);
  snd('pancada', null, 1);
}
function sairColosso(q) {
  if (!P.mech) return;
  P.mech = null;
  P.hp = P.max;
  P.prot = G.t + 1.6;
  P.wid = P.arm[P.cur].id;
  verP();
  P.sw = 0.42;
  $('cabine').hidden = true;
  if (q) {
    boomFx(P.pos.clone().setY(P.pos.y + 1), 3);
    hud.avisa('Colossus destroyed', 'You crawled out in one piece');
  } else hud.avisa('Pressure spent', 'The colossus has stopped');
}

// Abates do jogador: pontos, medalhas e séries.
function ganha(n, t) {
  P.sc += n === 100 ? 0 : n;
  P.xp = (P.xp || 0) + n;
  hud.pts(n, t);
}
function custo(k) {
  return SER[k].n - (P.cls.v === 'caldeira' ? 1 : 0);
}
function premia(v, wid, o, sk) {
  hud.marca(o.hd, true);
  snd('kill', null, 0.8);
  ganha(100, v.nome);
  const M = (k, t, n) => {
    hud.medalha(k, t);
    P.xp += n;
    P.sc += n;
  };
  if (!G.first) {
    G.first = true;
    M('gear', 'First spark', 50);
  }
  P.multi = G.t - P.tMulti < 4 ? P.multi + 1 : 1;
  P.tMulti = G.t;
  if (P.multi > 1)
    M('multi', ['Double kill', 'Triple kill', 'Quad kill', 'Disassembly line'][Math.min(3, P.multi - 2)], P.multi * 25);
  if (o.hd) M('head', 'Headshot', 25);
  if (o.dist > 34 && PRIM.concat(SEC).includes(wid)) M('long', 'Longshot', 25);
  if (wid === 'chave') M('chave', 'Final turn', 50);
  if (sk >= 3) M('fim', 'Streak ended', 50);
  if (P.lastK === v) {
    M('ving', 'Payback', 25);
    P.lastK = null;
  }
  if (P.cls.v === 'catador' && !P.mech) {
    for (const a of P.arm) a.res += Math.ceil(W[a.id].pente * 0.7);
    P.gr = Math.min(3, P.gr + (Math.random() < 0.5 ? 1 : 0));
  }
  for (const k of ['coruja', 'sentinela', 'morteiro', 'zepelim', 'colosso', 'badalada'])
    if (opt.ser.includes(k) && P.streak === custo(k)) {
      P.pr[k] = (P.pr[k] || 0) + 1;
      snd('serie', null, 0.8, 0.15);
      hud.avisa(SER[k].nome, `Ready. Press ${3 + serOrd().indexOf(k)}`);
    }
}
const serOrd = () => [...opt.ser].sort((a, b) => SER[a].n - SER[b].n);
function usaSerie(i) {
  const k = serOrd()[i];
  if (!k || !P.alive || !(P.pr[k] > 0) || P.mech || G.estado !== 'jogo') {
    if (k && P.alive && !P.mech) hud.nota(`${Math.max(1, custo(k) - P.streak)} more kills for ${SER[k].nome}`);
    return;
  }
  if (k === 'sentinela') {
    const f = dirOf(P.yaw, 0),
      e = P.pos.clone().setY(P.pos.y + 0.8),
      t = Math.min(1.5, ray(e.x, e.y, e.z, f.x, 0, f.z, 1.9) - 0.4);
    if (t < 0.4) return hud.nota('No room here');
    const x = P.pos.x + f.x * t,
      z = P.pos.z + f.z * t,
      y = P.pos.y + 1 - ray(x, P.pos.y + 1, z, 0, -1, 0, 9);
    new Sentinela(0, P, V3(x, y, z), P.yaw);
  } else if (k === 'coruja') {
    new Coruja(0);
    hud.avisa('Owl airborne', 'Enemies shown on radar');
  } else if (k === 'zepelim') {
    if (G.ent.some(e => e.zep && e.alive && e.team === 0)) return hud.nota('A friendly zeppelin is already up');
    new Zepelim(0, P);
    hud.avisa('Zeppelin in position', 'Guns trained on the yard');
  } else if (k === 'colosso') entrarColosso();
  else if (k === 'badalada') {
    if (G.sino) return;
    badalada(P);
  } else if (k === 'morteiro') return hud.mira(true);
  P.pr[k]--;
}
function morri(src, wid) {
  P.lastK = src && src !== P ? src : null;
  if (P.mech) sairColosso();
  $('cabine').hidden = true;
  hud.mira(false);
  hud.tele(false);
  hud.morte(src, wid);
  wrG.visible = arrG.visible = false;
  vm.root.visible = false;
  P.ads = 0;
  vmFlash.visible = false;
  vmL.intensity = 0;
  shake = 0;
}
