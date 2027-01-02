/* ═════════ Soldados ═════════ */
const mGeo = {},
  cache = (k, f) => mGeo[k] || (mGeo[k] = comAlias(AL_ROUPA, false, f)),
  leve = (d, f) => {
    const o = DET;
    DET = d;
    const r = f();
    DET = o;
    return r;
  };
const TC = [
  {
    coat: [0x24453f, 0, 0.9, -2],
    glow: 'teal',
    trim: [0x74786a, 0, 0.9, -2],
    hud: '#8fdcc8',
    pano: 0x2b534b,
    bri: 0x6fe8d0,
  },
  {
    coat: [0x4a241b, 0, 0.9, -2],
    glow: 'ember',
    trim: [0x8c2d18, 0, 0.9, -2],
    hud: '#ff5236',
    pano: 0x7c2618,
    bri: 0xff5a22,
  },
];
const baixa = id => cache('gl' + id, () => leve(0.5, () => montaGun(id))),
  baixaO = m => cache('ol' + m, () => leve(0.5, () => comAlias(AL_MIRA, true, () => OPTICA[m]().p.build())));
// Arma na mão do soldado, com a mira padrão; origem no punho.
const armaPerto = (id, parte) =>
  TP.mat && TP.g[id] ? cache('t3' + id + (parte || ''), () => arma3p(id, parte)) : null;
const armaTP = id =>
  cache('tp' + id, () =>
    leve(0.55, () => {
      const p = new Painter(),
        m = miraDe(id);
      for (const [g, o] of pecas(baixa(id), m, m === 'ferro' ? null : baixaO(m))) p.junta(g, [o[0], o[1], o[2]]);
      return p.build();
    }),
  );
function labelSprite(txt, col) {
  const c = cv(256, 64);
  c.font = '700 30px "Libre Franklin",Arial,sans-serif';
  c.textAlign = 'center';
  c.lineWidth = 6;
  c.strokeStyle = 'rgba(0,0,0,.75)';
  c.strokeText(txt, 128, 26);
  c.fillStyle = col;
  c.fillText(txt, 128, 26);
  c.beginPath();
  c.moveTo(118, 42);
  c.lineTo(138, 42);
  c.lineTo(128, 56);
  c.fill();
  const t = new THREE.CanvasTexture(c.c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: t,
      depthTest: false,
      transparent: true,
      fog: false,
      toneMapped: false,
      sizeAttenuation: false,
    }),
  );
  s.scale.set(0.15, 0.0375, 1);
  s.renderOrder = 9;
  return s;
}
// O corpo que se move (classe Man) está em 49-anima.js.

/* ═════════ Partida, atores e dano ═════════ */
const DIF = [
  {re: 0.62, er: 0.085, tu: 4.2, dm: 0.5, bu: 0.5},
  {re: 0.4, er: 0.055, tu: 6.5, dm: 0.72, bu: 0.34},
  {re: 0.24, er: 0.032, tu: 9.5, dm: 0.95, bu: 0.22},
];
const ALI = [DIF[1], DIF[1], {re: 0.29, er: 0.04, tu: 8, dm: 1, bu: 0.26}];
const G = {
  estado: 'menu',
  t: 0,
  resta: 600,
  pts: [0, 0],
  lim: 50,
  dif: 1,
  uav: [0, 0],
  ent: [],
  proj: [],
  nuvem: [],
  minas: [],
  shells: [],
  sinais: [],
  ts: 1,
  first: false,
};
const A = [];
let P = null; // atores; P é quem joga
const dirOf = (y, p, o = V3()) => o.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
class Actor {
  constructor(nome, team, isP) {
    Object.assign(this, {
      nome,
      team,
      isP,
      id: A.length,
      pos: V3(),
      vel: V3(),
      r: 0.36,
      h: 1.75,
      yaw: 0,
      pitch: 0,
      hp: 100,
      max: 100,
      alive: false,
      k: 0,
      d: 0,
      as: 0,
      sc: 0,
      streak: 0,
      by: new Map(),
      cr: false,
      ground: true,
      tHurt: -9,
      tResp: 0,
      shown: -9,
      prot: 0,
      cls: CLS_PADRAO[0],
      wid: 'rifle',
      rl: 0,
      arr: 0,
      land: 0,
      lastK: null,
    });
  }
  get mechOn() {
    return this.isP && P.mech;
  }
  sz() {
    return this.mechOn ? 1.35 : this.cr ? 0.7 : 1;
  }
  eye(o = V3()) {
    return o.set(this.pos.x, this.pos.y + 1.62 * this.sz(), this.pos.z);
  }
  chest(o = V3()) {
    return o.set(this.pos.x, this.pos.y + 1.15 * this.sz(), this.pos.z);
  }
}
const enemies = t => A.filter(a => a.team !== t && a.alive);
function rCyl(o, d, cx, cz, r, y0, y1) {
  const ex = o.x - cx,
    ez = o.z - cz,
    a = d.x * d.x + d.z * d.z || 1e-9,
    b = ex * d.x + ez * d.z,
    c = ex * ex + ez * ez - r * r,
    D = b * b - a * c;
  if (D < 0) return 1e9;
  const s = Math.sqrt(D);
  let t0 = (-b - s) / a,
    t1 = (-b + s) / a;
  const iy = 1 / (d.y || 1e-9);
  let u = (y0 - o.y) * iy,
    v = (y1 - o.y) * iy;
  if (u > v) [u, v] = [v, u];
  t0 = Math.max(t0, u);
  t1 = Math.min(t1, v);
  return t0 > t1 || t0 < 0 ? 1e9 : t0;
}
function rSph(o, d, x, y, z, r) {
  const ex = o.x - x,
    ey = o.y - y,
    ez = o.z - z,
    b = ex * d.x + ey * d.y + ez * d.z,
    c = ex * ex + ey * ey + ez * ez - r * r,
    D = b * b - c;
  if (D < 0) return 1e9;
  const t = -b - Math.sqrt(D);
  return t < 0 ? 1e9 : t;
}
function rayActors(o, d, max, team, fora) {
  let R = {t: max, a: null, z: ''};
  for (const a of A) {
    if (!a.alive || a.team === team || (fora && fora.has(a))) continue;
    const s = a.sz(),
      p = a.pos;
    if (rSph(o, d, p.x, p.y + 0.9 * s, p.z, 1.25 * s) > max && Math.hypot(o.x - p.x, o.z - p.z) > 2) continue;
    for (const [z, t] of [
      ['c', rSph(o, d, p.x, p.y + 1.63 * s, p.z, 0.17 * (s > 1 ? 1.2 : 1))],
      ['t', rCyl(o, d, p.x, p.z, 0.29 * (s > 1 ? 1.5 : 1), p.y + 0.72 * s, p.y + 1.46 * s)],
      ['p', rCyl(o, d, p.x, p.z, 0.21, p.y, p.y + 0.72 * s)],
    ])
      if (t < R.t) R = {t, a, z};
  }
  for (const e of G.ent) {
    if (!e.alive || e.team === team || !e.hitT || (fora && fora.has(e))) continue;
    const t = e.hitT(o, d);
    if (t < R.t) R = {t, e, z: 't'};
  }
  return R;
}

function shoot(a, wid, o, d, mz) {
  const w = W[wid],
    wt = ray(o.x, o.y, o.z, d.x, d.y, d.z, 160),
    wc = HIT.c,
    n = V3(HIT.nx, HIT.ny, HIT.nz),
    R = rayActors(o, d, wt, a.team),
    end = o.clone().addScaledVector(d, R.t),
    alem = [];
  let hit = null;
  if (w.fura && (R.a || R.e)) {
    const fora = new Set([R.a || R.e]);
    for (let q = R; (q.a || q.e) && alem.length < 5;) {
      q = rayActors(o, d, wt, a.team, fora);
      fora.add(q.a || q.e);
      alem.push(q);
    }
  } // tiro perfurante: segue até a parede
  const fim = alem.length ? o.clone().addScaledVector(d, alem[alem.length - 1].t) : end;
  const dm = t => lerp(w.dano[0], w.dano[1], clamp((t - w.alc[0]) / (w.alc[1] - w.alc[0]), 0, 1));
  if (w.arco) bolt(mz, end, 0.12 + R.t * 0.008);
  else if (w.fura) {
    feixe(mz, fim, 0.05, 0.3, COR_MAG);
    rastro(mz, fim);
    spark(fim.x, fim.y, fim.z, 12, 5, 0xff3a24, -d.x, 0.4, -d.z);
  } else tracer(mz, end, ...(ARSENAL[wid] || PADRAO).traco);
  if (R.a) {
    const hd = R.z === 'c',
      q = dm(R.t) * (hd ? w.cab : R.z === 'p' ? 0.85 : 1);
    spark(end.x, end.y, end.z, 4, 3, hd ? 0xfff0c0 : 0xffa040, -d.x, 0.3, -d.z);
    if (Math.random() < 0.35) gears(end, 1, 2.5);
    hurt(R.a, q, a, wid, {hd, dir: d, dist: R.t});
    hit = {a: R.a, hd};
    if (w.arco) {
      let c = R.a;
      const vis = new Set([c]);
      for (let k = 0; k < 2; k++) {
        const m = enemies(a.team).filter(
          e => !vis.has(e) && e.pos.distanceTo(c.pos) < 6 && clear(c.chest(), e.chest()),
        )[0];
        if (!m) break;
        bolt(c.chest(), m.chest(), 0.3);
        hurt(m, 26, a, wid, {dir: d, dist: 0});
        vis.add(m);
        c = m;
      }
    }
  } else if (R.e) {
    spark(end.x, end.y, end.z, 5, 4);
    R.e.hurt(dm(Math.min(R.t, w.alc[0])), a, wid);
    hit = {e: R.e};
  } else if (wc) {
    if (wc.barrel !== undefined) hitBarrel(wc.barrel, dm(wt), a);
    if (wc.valv !== undefined) abreValvula(wc.valv, a);
    impact(end, n, wc.mat);
    if (ARSENAL[wid] && ARSENAL[wid].crava) crava(end, d);
  }
  for (const q of alem) {
    if (q.a)
      hurt(q.a, dm(q.t) * (q.z === 'c' ? 2 : q.z === 'p' ? 0.85 : 1), a, wid, {hd: q.z === 'c', dir: d, dist: q.t});
    else if (q.e) q.e.hurt(dm(Math.min(q.t, w.alc[0])), a, wid);
    else if (wc) {
      if (wc.barrel !== undefined) hitBarrel(wc.barrel, dm(wt), a);
      if (wc.valv !== undefined) abreValvula(wc.valv, a);
      impact(fim, n, wc.mat);
    }
  }
  if (P && P.alive && a.team !== P.team && !(R.a === P)) {
    const e = camera.position,
      t = clamp(e.clone().sub(mz).dot(d), 0, R.t),
      q = mz.clone().addScaledVector(d, t).distanceTo(e);
    if (q < 1.4 && t > 3 && Math.random() < 0.5) snd('zunido', mz.clone().addScaledVector(d, t), 0.8);
  }
  a.shown = G.t;
  return hit;
}
function hitBarrel(i, dmg, src) {
  const b = barrels[i];
  if (!b.alive) return;
  b.hp -= dmg;
  if (b.hp > 0) return;
  killBarrel(i);
  setTimeout(() => explode(V3(b.x, b.y + 0.5, b.z), 5.2, 130, src, 'barril'), 60);
}
function explode(p, r, dmg, src, wid) {
  if (G.estado === 'menu') return;
  boomFx(p, r);
  const o = p.clone();
  o.y += 0.35;
  for (const a of A) {
    if (!a.alive || (src && a.team === src.team && a !== src)) continue;
    const c = a.chest(),
      d = c.distanceTo(p);
    if (d > r || !(clear(o, c) || clear(o, a.eye()))) continue;
    hurt(a, dmg * (1 - (d / r) * 0.72) * (a === src ? 0.5 : 1), src, wid, {dir: c.sub(p).normalize(), big: 1, dist: 0});
  }
  for (const e of [...G.ent])
    if (e.alive && e.hurt && (!src || e.team !== src.team) && e.pos.distanceTo(p) < r + 1.5) e.hurt(dmg, src, wid);
  barrels.forEach((b, i) => {
    if (b.alive && Math.hypot(b.x - p.x, b.z - p.z, b.y - p.y) < r * 0.8)
      setTimeout(() => hitBarrel(i, 99, src), 120 + rnd(120));
  });
}
function hurt(v, dmg, src, wid, o = {}) {
  if (
    !v.alive ||
    G.estado !== 'jogo' ||
    (v.isP && DEV.protege()) ||
    (src && src.team === v.team && src !== v) ||
    v.prot > G.t
  )
    return;
  if (v.isP && src && !src.isP) {
    dmg *= DIF[G.dif].dm;
    if (W[wid] && W[wid].teto && !o.hd && G.dif < 2) dmg = Math.min(dmg, W[wid].teto);
  }
  if (v.man && dmg > 4) v.man.flinch(o.dir || V3(), Math.min(1.4, dmg / 40));
  if (src && src.isP && v !== src) {
    hud.marca(o.hd, false);
    snd(o.hd ? 'head' : 'hit', null, 0.7);
  }
  v.tHurt = G.t;
  if (v.isP) {
    hud.dir(src);
    snd('hurt', null, 0.6);
    shake = Math.max(shake, 0.25);
    if (P.mech) {
      P.mech.hp -= dmg;
      if (P.mech.hp <= 0) sairColosso(true);
      return;
    }
  }
  if (src && src !== v) v.by.set(src, (v.by.get(src) || 0) + dmg);
  v.hp -= dmg;
  if (!v.isP && src && src !== v && !v.vis) {
    v.last = src.pos.clone();
    v.tLast = G.t;
    v.alert = G.t;
  }
  if (v.hp <= 0) kill(v, src, wid, o);
}
function kill(v, src, wid, o) {
  v.alive = false;
  v.hp = 0;
  v.d++;
  const suic = !src || src === v,
    sk = v.streak;
  v.streak = 0;
  v.tResp = v.isP ? 4.5 : rnd(3, 4.6);
  v.killer = suic ? null : src;
  const c = v.chest();
  steam(c.x, c.y, c.z, 7, 0.8);
  spark(c.x, c.y, c.z, 14, 5);
  gears(c, 7, 4);
  snd('morre', c, 0.9);
  if (v.man) v.man.die(o.dir || V3(0, 0, 0), o.big || (W[wid] && W[wid].derruba));
  G.pts[suic ? 1 - v.team : src.team]++;
  for (const [a, d] of v.by)
    if (a !== src && a.team !== v.team && d > 25) {
      a.as++;
      a.sc += 25;
      if (a.isP) ganha(25, 'Assist');
    }
  v.by.clear();
  hud.feed(src, v, wid, o.hd);
  if (!suic) {
    src.k++;
    src.streak++;
    src.sc += 100;
    if (src.isP) premia(v, wid, o, sk);
    else botSerie(src);
  }
  if (v.isP) morri(src, wid);
  if (Math.max(...G.pts) >= G.lim && !DEV.semFim) fimJogo();
}
// Pontos de nascimento: longe do inimigo, sem linha de visão, perto de aliados.
const SP = [];
for (const s of [-1, 1])
  for (const [x, z] of [
    [36, -17],
    [36, -11],
    [37, -4],
    [37, 5],
    [35.5, 13],
    [36, 20],
    [27, -21],
    [28, 13.6],
    [33.8, 17],
  ])
    SP.push([s * x, z]);
SP.push([0, 24.4], [-11, -24.8], [11, -24.8], [-17, 24.4], [17, 24.4]);
function spawnAt(a, first) {
  let b = null,
    bs = -1e9;
  const en = enemies(a.team),
    al = A.filter(q => q.team === a.team && q.alive && q !== a);
  for (const [x, z] of SP) {
    if (first && (Math.sign(x) !== (a.team ? 1 : -1) || Math.abs(x) < 33)) continue;
    const n = NAV[nearNode(V3(x, 0, z))],
      p = V3(n.x, n.y, n.z),
      e = p.clone().setY(p.y + 1.5);
    let s = rnd(5);
    for (const q of en) {
      const d = q.pos.distanceTo(p);
      s += Math.min(d, 34) * 0.5 - (d < 13 ? 60 : 0);
      if (d < 48 && clear(e, q.eye())) s -= 30;
    }
    for (const q of al) {
      const d = q.pos.distanceTo(p);
      if (d < 1.4) s -= 200;
      else if (d < 14) s += 3;
    }
    if (G.lastSp && G.lastSp[a.team] === x + z) s -= 4;
    if (s > bs) {
      bs = s;
      b = p;
    }
  }
  (G.lastSp || (G.lastSp = [0, 0]))[a.team] = b.x + b.z;
  a.pos.copy(b);
  a.vel.set(0, 0, 0);
  a.yaw = Math.atan2(b.x, b.z * 0.4);
  a.pitch = 0;
  a.max = a.cls.v === 'colete' ? 125 : 100;
  a.hp = a.max;
  a.alive = true;
  a.cr = false;
  a.h = 1.75;
  a.prot = G.t + 1.2;
  a.by.clear();
  a.tHurt = -9;
  a.rl = 0;
  a.fogo = null;
}

/* ═════════ Inteligência dos autômatos ═════════ */
function novoBot(nome, team) {
  const b = new Actor(nome, team);
  b.cls = pick(CLS_PADRAO);
  b.wid = b.cls.p;
  b.man = new Man(b);
  A.push(b);
  return b;
}
function nasceBot(b, first) {
  b.cls = {...pick(CLS_PADRAO)};
  if (Math.random() < W[b.cls.p].ia.rara) b.cls = {...CLS_PADRAO[0]};
  if (VARIA[b.cls.p] && Math.random() < 0.48) b.cls.p = VARIA[b.cls.p];
  b.wid = b.cls.p;
  spawnAt(b, first);
  Object.assign(b, {
    path: null,
    pi: 0,
    tgt: null,
    vis: false,
    tOn: 0,
    tS: rnd(0.2),
    mag: W[b.wid].pente,
    cd: 0,
    burst: 0,
    pause: 0,
    ex: 0,
    ey: 0,
    tErr: 0,
    str: 1,
    tStr: 0,
    last: null,
    tLast: -99,
    alert: -9,
    stuck: 0,
    lp: b.pos.clone(),
    wait: 0,
    tG: rnd(6, 16),
    sprint: false,
  });
  b.man.dress();
}
const aimP = (t, o) => t.chest(o);
// Vapor tapa a linha de visão dos autômatos: serve de cortina.
function nevoa(a, b) {
  for (const n of G.nuvem) {
    if (n.fogo) continue;
    const dx = b.x - a.x,
      dz = b.z - a.z,
      l = dx * dx + dz * dz || 1,
      t = clamp(((n.p.x - a.x) * dx + (n.p.z - a.z) * dz) / l, 0, 1);
    if (
      Math.hypot(a.x + dx * t - n.p.x, a.z + dz * t - n.p.z) < n.r * 0.72 &&
      Math.abs(a.y + (b.y - a.y) * t - n.p.y - 0.9) < 2
    )
      return true;
  }
  return false;
}
function sense(b) {
  const e = b.eye();
  let best = null,
    bs = 1e9;
  const f = dirOf(b.yaw, 0);
  for (const t of A) {
    if (!t.alive || t.team === b.team || (t.isP && (DEV.fantasma || DEV.cam !== 'jogador'))) continue;
    const d = t.pos.distanceTo(b.pos);
    if (d > (t.cls.v === 'fuligem' && !t.mechOn ? 32 : 58)) continue;
    const c = t.chest(),
      dx = (c.x - e.x) / d,
      dz = (c.z - e.z) / d;
    if (dx * f.x + dz * f.z < (d < 5 || b.alert > G.t - 1.5 || t === b.tgt ? -0.6 : 0.28)) continue;
    const s = d * (t === b.tgt ? 0.65 : 1);
    if (s < bs && (clear(e, c) || clear(e, t.eye())) && !nevoa(e, c, b.team)) {
      best = t;
      bs = s;
    }
  }
  if (!best)
    for (const t of G.ent)
      if (
        t.alive &&
        t.hitT &&
        t.team !== b.team &&
        t.pos.distanceTo(b.pos) < 45 &&
        (b.id % 2 || !t.zep) &&
        clear(e, t.chest())
      ) {
        best = t;
        break;
      }
  if (best !== b.tgt) {
    b.tOn = 0;
    b.tgt = best;
  }
  b.vis = !!best;
  if (best) {
    b.last = best.pos.clone();
    b.tLast = G.t;
  } else if (G.uav[b.team] > G.t && Math.random() < 0.3) {
    const q = pick(enemies(b.team));
    if (q && q.cls.v !== 'fuligem' && q.pos.distanceTo(b.pos) < 24 && b.wait <= 0 && (!b.path || Math.random() < 0.15))
      goTo(b, q.pos);
  }
}
function goTo(b, p) {
  let k = findPath(nearNode(b.pos), nearNode(p));
  if (!k) {
    // em cima da plataforma ou de um vagão, sem caminho: desce pelo ponto livre mais próximo
    let n = null,
      bd = 1e9;
    for (const i of OKN) {
      const q = NAV[i],
        d = Math.hypot(q.x - b.pos.x, q.z - b.pos.z) + Math.max(0, q.y - b.pos.y) * 9;
      if (d > 0.5 && d < bd) {
        bd = d;
        n = q;
      }
    }
    k = n && [n, n];
  }
  b.path = k;
  b.pi = 1;
  return !!k;
}
function novaMeta(b) {
  const en = enemies(b.team);
  if (b.last && G.t - b.tLast < 7 && Math.random() < 0.75) return goTo(b, b.last);
  if (en.length && Math.random() < 0.62) {
    const q = pick(en),
      n = NAV[pick(OKN)];
    let best = n,
      bd = 1e9;
    for (let i = 0; i < 9; i++) {
      const m = NAV[pick(OKN)],
        d = Math.hypot(m.x - q.pos.x, m.z - q.pos.z);
      if (d < bd) {
        bd = d;
        best = m;
      }
    }
    return goTo(b, best);
  }
  let n = NAV[pick(OKN)];
  for (let i = 0; i < 5 && Math.abs(n.x) > 26; i++) n = NAV[pick(OKN)];
  goTo(b, n);
}
function follow(b, out) {
  const p = b.path;
  if (!p || b.pi >= p.length) {
    b.path = null;
    return false;
  }
  for (let k = Math.min(p.length - 1, b.pi + 5); k > b.pi; k--)
    if (walkLine(b.pos, p[k])) {
      b.pi = k;
      break;
    }
  const n = p[b.pi],
    dx = n.x - b.pos.x,
    dz = n.z - b.pos.z,
    d = Math.hypot(dx, dz);
  if (d < 0.45) {
    b.pi++;
    if (b.pi >= p.length) {
      b.path = null;
      return false;
    }
  }
  out.set(dx / (d || 1), 0, dz / (d || 1));
  return true;
}
const _d = V3(),
  _mz = V3();
function stepBot(b, dt) {
  if (DEV.fora) return;
  if (DEV.bots === 'parados' && b.alive) {
    b.vel.x = b.vel.z = 0;
    b.cr = b.sprint = b.vis = false;
    b.rl = 0;
    moveBody(b, dt);
    return b.man.step(dt);
  }
  if (!b.alive) {
    if (b.man) b.man.step(dt);
    b.tResp -= dt;
    if (b.tResp <= 0 && G.estado === 'jogo') nasceBot(b);
    return;
  }
  const D = b.team === P.team ? ALI[G.dif] : DIF[G.dif],
    w = W[b.wid];
  b.tS -= dt;
  if (b.tS <= 0) {
    b.tS = rnd(0.09, 0.17);
    sense(b);
  }
  b.cd -= dt;
  b.pause -= dt;
  b.tG -= dt;
  if (G.t - b.tHurt > 5 && b.hp < b.max) b.hp = Math.min(b.max, b.hp + 25 * dt);
  if (b.rl > 0) {
    b.rl += dt / (w.um ? 2.6 : w.rec * 1.15);
    if (b.rl >= 1) {
      b.rl = 0;
      b.mag = w.pente;
    }
  } else if (b.mag <= 0 || (!b.vis && b.mag < w.pente * 0.4 && G.t - b.tLast > 2)) b.rl = 0.001;
  let mv = _d.set(0, 0, 0),
    sp = 0,
    yw = b.yaw,
    pw = 0;
  const T = b.tgt;
  b.cr = false;
  b.sprint = false;
  if (T && b.vis && T.alive) {
    b.tOn += dt;
    const e = b.eye(),
      c = aimP(T, V3()),
      ds = c.distanceTo(e);
    if (ds < 24 && b.id % 3 === 0 && T.eye) c.y += 0.3;
    b.tErr -= dt;
    if (b.tErr <= 0) {
      b.tErr = rnd(0.18, 0.4);
      const tv = T.vel ? Math.hypot(T.vel.x, T.vel.z) : 0,
        k = D.er * (1 + tv * 0.1) * (0.5 + 1.1 * Math.exp(-b.tOn * 0.9));
      b.ex = rnd(-k, k);
      b.ey = rnd(-k, k) * 0.6;
    }
    const dx = c.x - e.x,
      dy = c.y - e.y,
      dz = c.z - e.z;
    yw = Math.atan2(-dx, -dz) + b.ex;
    pw = Math.atan2(dy, Math.hypot(dx, dz)) + b.ey;
    const er = Math.abs(wrapA(yw - b.yaw)) + Math.abs(pw - b.pitch),
      ok = b.tOn > D.re && er < 0.09 + 0.5 / ds && ds < w.alc[1] * 1.7;
    if (ok && b.rl <= 0 && b.cd <= 0 && b.pause <= 0 && b.mag > 0 && DEV.bots !== 'mansos') {
      b.cd = (60 / w.rpm) * (w.auto ? 1 : 1.5);
      b.mag--;
      if (b.burst <= 0) b.burst = w.auto ? rnd(3, 8) | 0 : 1;
      if (--b.burst <= 0) b.pause = rnd(0.6, 1.6) * D.bu * (w.auto ? 1 : 0.7);
      const mz = b.man.muzzle(_mz).clone(),
        hip = w.ia.abre;
      if (w.manivela) for (let i = 0; i < 6; i++) snd('dente', mz, 0.7, 0.36 + i * 0.11);
      for (let i = 0; i < (w.bagos || 1); i++) {
        const s = w.bagos ? 0.05 : hip,
          d = dirOf(b.yaw + rnd(-s, s), b.pitch + rnd(-s, s));
        shoot(b, b.wid, e, d, mz);
      }
      b.man.rec = 1;
      PA.emit(mz.x, mz.y, mz.z, 0, 0, 0, 0.06, 0.5, 0.7, w.cor || 0xffb050, 3);
      if (Math.random() < 0.4)
        PN.emit(mz.x, mz.y, mz.z, rnd(-0.3, 0.3), 0.6, rnd(-0.3, 0.3), 0.7, 0.1, 0.6, 0xddd5c8, 0.3, -0.3, 1);
      snd(w.som, mz, 0.75);
      if (mz.distanceTo(camera.position) < 16) flash(mz, 7, w.cor || 0xffb35c);
      if (w.auto && Math.random() < 0.5)
        debris(
          'shell',
          b.eye().addScaledVector(dirOf(b.yaw, 0), 0.3),
          V3(Math.cos(b.yaw) * 2, 2, -Math.sin(b.yaw) * 2),
          0.011,
          2.5,
        );
    }
    b.tStr -= dt;
    if (b.tStr <= 0) {
      b.tStr = rnd(0.5, 1.4);
      b.str = Math.random() < 0.22 ? 0 : -b.str || 1;
      b.crq = Math.random() < w.ia.agacha;
    }
    const sx = Math.cos(b.yaw),
      sz = -Math.sin(b.yaw),
      near = w.ia.perto;
    if (near && ds > near && !T.zep) {
      if (!b.path || b.pi >= b.path.length) goTo(b, T.pos);
      if (follow(b, mv)) sp = 4.6;
      mv.x += sx * b.str * 0.5;
      mv.z += sz * b.str * 0.5;
    } else {
      const q = {x: b.pos.x + sx * b.str * 0.9, y: b.pos.y, z: b.pos.z + sz * b.str * 0.9};
      if (b.str && walkLine(b.pos, q)) {
        mv.set(sx * b.str, 0, sz * b.str);
        sp = 2.9;
      } else b.str = -b.str;
      b.cr = b.crq && b.ground;
      if (b.cr) sp *= 0.5;
    }
    if (b.hp < 38 && b.tG < 9 && !b.fug) {
      b.fug = G.t;
      let bn = null;
      for (let i = 0; i < 12; i++) {
        const n = NAV[pick(OKN)],
          dd = Math.hypot(n.x - b.pos.x, n.z - b.pos.z);
        if (dd > 2 && dd < 12 && !clear(V3(n.x, n.y + 1.4, n.z), T.eye ? T.eye() : T.pos)) {
          bn = n;
          break;
        }
      }
      if (bn) goTo(b, bn);
    }
    if (b.fug && G.t - b.fug < 2.4 && follow(b, mv)) {
      sp = 5;
      b.cr = false;
    } else if (b.fug && G.t - b.fug > 6) b.fug = 0;
  } else {
    if (b.fug && G.t - b.fug > 6) b.fug = 0;
    b.wait -= dt;
    if (b.last && G.t - b.tLast < 2.2 && b.tG <= 0 && DEV.bots !== 'mansos' && Math.random() < 0.5) {
      const ds = b.last.distanceTo(b.pos);
      if (ds > 8 && ds < 26) {
        b.tG = rnd(14, 26);
        lancaBot(b, b.last);
      } else b.tG = 2;
    }
    if (!b.path && b.wait <= 0) {
      if (Math.random() < 0.3 && G.t - b.tLast > 3) b.wait = rnd(0.6, 2.2);
      else novaMeta(b);
    }
    if (b.wait <= 0 && follow(b, mv)) {
      const hot = b.last && G.t - b.tLast < 4;
      b.sprint = !hot && b.path && b.path.length - b.pi > 5 && b.rl <= 0;
      sp = b.sprint ? 6 : 4.3;
      yw = Math.atan2(-mv.x, -mv.z);
      if (hot || b.alert > G.t - 1.2) yw = Math.atan2(b.pos.x - b.last.x, b.pos.z - b.last.z);
    } else {
      b.lk = (b.lk || 0) + dt;
      yw = b.yaw + Math.sin(b.lk * 1.3 + b.id) * 0.03;
      if (b.last && G.t - b.tLast < 5) yw = Math.atan2(b.pos.x - b.last.x, b.pos.z - b.last.z);
    }
  }
  const dy = wrapA(yw - b.yaw),
    mt = D.tu * dt;
  b.yaw += clamp(dy * Math.min(1, dt * 14), -mt, mt);
  b.pitch = clamp(damp(b.pitch, pw, 11, dt), -1.2, 1.2);
  for (const q of A)
    if (q !== b && q.alive && Math.abs(q.pos.y - b.pos.y) < 1) {
      const dx = b.pos.x - q.pos.x,
        dz = b.pos.z - q.pos.z,
        d = dx * dx + dz * dz;
      if (d < 0.8 && d > 1e-6) {
        mv.x += (dx / d) * 0.5;
        mv.z += (dz / d) * 0.5;
        if (!sp) sp = 1.5;
      }
    }
  sp *= w.vel * (b.cls.v === 'botas' ? 1.09 : 1);
  const l = Math.hypot(mv.x, mv.z) || 1;
  b.vel.x = damp(b.vel.x, (mv.x / l) * sp, 10, dt);
  b.vel.z = damp(b.vel.z, (mv.z / l) * sp, 10, dt);
  moveBody(b, dt);
  b.stuck += dt;
  if (b.stuck > 0.9) {
    b.stuck = 0;
    if (sp > 2 && b.path && b.lp.distanceTo(b.pos) < 0.35) {
      if (b.ground) b.vel.y = 6.4;
      b.path = null;
    }
    b.lp.copy(b.pos);
  }
  b.man.step(dt);
  if (b.man.som) {
    const f = b.man.som;
    b.man.som = 0;
    if (b.ground && b.pos.distanceTo(camera.position) < 22 && b.team !== P.team)
      snd(passo(b.on.mat), b.pos, (b.sprint ? 0.75 : b.cr ? 0.2 : 0.36) * f);
  } // o som sai quando o pé toca o chão
}
