
/* ═════════ Soldados ═════════ */
const mGeo = {}, cache = (k, f) => mGeo[k] || (mGeo[k] = comAlias(AL_ROUPA, false, f)), leve = (d, f) => { const o = DET; DET = d; const r = f(); DET = o; return r; };
const TC = [{coat: [0x24453f, 0, .9, -2], glow: 'teal', trim: [0x74786a, 0, .9, -2], hud: '#8fdcc8', pano: 0x2b534b, bri: 0x6fe8d0}, {coat: [0x4a241b, 0, .9, -2], glow: 'ember', trim: [0x8c2d18, 0, .9, -2], hud: '#ff5236', pano: 0x7c2618, bri: 0xff5a22}];
const HOLD = id => W[id].sec ? [.045, -.05, -.46] : id === 'gatling' ? [.13, -.26, -.24] : id === 'lewis' ? [.11, -.18, -.27] : id === 'agulha' ? [.075, -.1, -.34] : [.075, -.1, -.35];
const baixa = id => cache('gl' + id, () => leve(.5, () => montaGun(id))), baixaO = m => cache('ol' + m, () => leve(.5, () => comAlias(AL_MIRA, true, () => OPTICA[m]().p.build())));
// Arma na mão do soldado, com a mira padrão; origem no punho.
const armaPerto = id => TP.mat && TP.g[id] ? cache('t3' + id, () => arma3p(id)) : null; const armaTP = id => cache('tp' + id, () => leve(.55, () => { const p = new Painter(), m = miraDe(id); for (const [g, o] of pecas(baixa(id), id, m, m === 'ferro' ? null : baixaO(m))) p.junta(g, [o[0], o[1], o[2]]); return p.build(); }));
function labelSprite(txt, col) { const c = cv(256, 64); c.font = '700 30px "Libre Franklin",Arial,sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.75)'; c.strokeText(txt, 128, 26); c.fillStyle = col; c.fillText(txt, 128, 26); c.beginPath(); c.moveTo(118, 42); c.lineTo(138, 42); c.lineTo(128, 56); c.fill(); const t = new THREE.CanvasTexture(c.c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, depthTest: false, transparent: true, fog: false, toneMapped: false, sizeAttenuation: false})); s.scale.set(.15, .0375, 1); s.renderOrder = 9; return s; }
class Man {
  constructor(a) {
    this.a = a; this.n = -1; const G = () => new THREE.Group(), M = () => { const g = G(); g.matrixAutoUpdate = false; return g; }; this.root = G(); this.root.rotation.order = 'YXZ'; this.low = G(); this.up = G(); this.arms = G(); this.torso = G(); this.head = G(); this.armR = G(); this.armL = G(); this.mb = [[M(), M(), M()], [M(), M(), M()]]; this.L = []; this.S = [];
    for (const s of [1, -1]) { const t = G(), h = G(), q = vJ('q', s), k = vJ('k', s); t.position.set(q.x, q.y - QUADRIL, q.z); h.position.copy(k).sub(q); t.add(h); this.low.add(t); this.L.push(t); this.S.push(h); }
    this.head.position.set(0, .585, -.02); this.arms.position.y = .46; this.om = OSSO.om.map(o => o.clone().applyAxisAngle(_up, -GIRO)); this.armL.position.copy(this.om[1]); this.arms.add(this.armR, this.armL); this.armR.add(...this.mb[0]); this.armL.add(...this.mb[1]); this.up.add(this.torso, this.head, this.arms); this.root.add(this.low, this.up);
    this.pele = new THREE.SkinnedMesh(corpoGeo('pith', 1), SOLD.mat[a.team]); this.pele.castShadow = this.pele.receiveShadow = true; this.pele.bind(new THREE.Skeleton([this.low, this.torso, this.head, ...this.mb[0], ...this.mb[1], this.L[0], this.S[0], this.L[1], this.S[1]], OSSO.inv), new THREE.Matrix4()); this.root.add(this.pele); this.gun = new THREE.Mesh(armaTP('rifle'), matMan); this.gun.castShadow = this.gun.receiveShadow = true; this.armR.add(this.gun); scene.add(this.root);
    this.ph = rnd(9); this.cr = this.rec = this.sprint = this.fy = this.lx = this.lz = this.am = this.ar = 0; this.fx = new Mola(150, 12); this.fz = new Mola(150, 12); this.ag = new Mola(140, 14); if (a.team === 0) { this.tag = labelSprite(a.nome, TC[0].hud); this.tag.layers.set(1); scene.add(this.tag); }
  }
  dress() {
    const a = this.a, id = a.wid, d = baixa(id), H = V3(...HOLD(id)); H.z += .07; this.n = -1; this.hat = a.cls.hat; this.id = id; this.nivel(); this.gun.position.copy(H); this.H = H; const k = CICLASSE[this.hat].k; this.torso.scale.set(k, 1, k);
    alcanca(1, this.om[0], V3(H.x, H.y - .066, H.z + .026), POSE.G, this.mb[0].map(g => g.matrix)); const E = V3(H.x + d.left[0], H.y + d.left[1], H.z + d.left[2]), q = POSE[d.pose || 'U'], pu = V3(-.03, -.012, .055).applyQuaternion(q), L = (OSSO.l1 + OSSO.l2) * .97; for (let i = 0; i < 30 && E.clone().add(pu).distanceTo(this.om[1]) > L; i++) E.z += .015; // a mão recua no guarda-mão até o braço alcançar
    alcanca(-1, this.om[1], E, q, this.mb[1].map(g => g.matrix)); for (const g of this.mb[1]) { const e = g.matrix.elements; e[12] -= this.om[1].x; e[13] -= this.om[1].y; e[14] -= this.om[1].z; } for (const g of [...this.mb[0], ...this.mb[1]]) g.matrixWorldNeedsUpdate = true; this.reset(); this.fy = a.yaw;
  }
  // Malha completa só de perto ou quando a luneta aproxima.
  nivel() { const a = this.a, d = a.pos.distanceTo(camera.position), z = P && P.ads > .3 && vm.cur && vm.cur.pip, n = DEV.lod !== 'auto' ? DEV.lod : !z && d > (this.n === 0 ? 24 : 21) ? 1 : 0; if (n === this.n) return; this.n = n; this.pele.geometry = corpoGeo(this.hat, n); const g = n || DEV.modelos === 'antigos' ? null : armaPerto(this.id); this.gun.geometry = g || armaTP(this.id); this.gun.material = g ? TP.mat : matMan; }
  reset() { if (this.gun.parent !== this.armR) { this.armR.add(this.gun); this.gun.rotation.set(0, 0, 0); this.gun.scale.setScalar(1); } if (this.H) this.gun.position.copy(this.H); this.head.position.set(0, .585, -.02); for (const g of [this.torso, this.head, this.arms, this.armR, this.armL, this.low, this.up, ...this.L, ...this.S]) g.rotation.set(0, 0, 0); this.root.quaternion.identity(); this.root.rotation.order = 'YXZ'; this.dead = this.cai = this.voo = null; this.root.visible = true; for (const k of ['fx', 'fz', 'ag']) this[k].zera(); }
  // Reação ao impacto: empurra o tronco na direção do tiro.
  flinch(d, f) { const c = Math.cos(this.a.yaw), s = Math.sin(this.a.yaw), r = d.x * c - d.z * s, b = -(d.x * s + d.z * c); this.fx.v += -b * f * 5; this.fz.v += -r * f * 5; }
  // Tiros comuns: tomba de costas, de joelhos ou girando. Explosões e tiros pesados arremessam o corpo inteiro.
  die(dir, big) {
    if (this.tag) this.tag.visible = false; const h = Math.hypot(dir.x, dir.z), a = this.a, d = h > .1 ? V3(dir.x / h, 0, dir.z / h) : dirOf(a.yaw + PI, 0); this.cai = {t: 0, d, k: Math.random() * 3 | 0, s: Math.random() < .5 ? 1 : -1, y0: this.up.position.y, q: this.root.quaternion.clone(), p: a.pos.clone(), ch: 0};
    if (big || !a.ground) { this.cai.k = 3; this.voo = V3(d.x * 4.4, big ? 3.6 : 1, d.z * 4.4); } const g = this.gun; scene.attach(g); this.dead = {m: g, v: V3(d.x * 1.6 + rnd(-.8, .8), rnd(1.4, 2.6), d.z * 1.6 + rnd(-.8, .8)), w: V3(rnd(-6, 6), rnd(-4, 4), rnd(-6, 6)), r: .05}; this.dt = 0;
  }
  stepCai(dt) {
    const c = this.cai, r = this.root; c.t += dt; this.dt += dt; const t = c.t, jo = c.k === 1, v = this.voo, T = jo ? .95 : v ? .7 : .62, e = clamp(jo ? (t - .38) / (T - .38) : t / T, 0, 1), k = jo ? suave(clamp(t / .34, 0, 1)) : clamp(t / .5, 0, 1) * .35 + e * .1;
    if (v) { v.y -= 15 * dt; const p = c.p, n = v.clone().normalize(), l = v.length() * dt, h = ray(p.x, p.y + .35, p.z, n.x, n.y, n.z, l + .3); if (HIT.c && h < l + .3) { const vn = v.x * HIT.nx + v.y * HIT.ny + v.z * HIT.nz; if (vn < 0) { v.x -= 1.2 * vn * HIT.nx; v.y -= 1.2 * vn * HIT.ny; v.z -= 1.2 * vn * HIT.nz; } if (HIT.ny > .5) { v.x *= .55; v.z *= .55; if (!c.ch) this.baque(); } } else p.addScaledVector(v, dt); const ch = p.y + .6 - ray(p.x, p.y + .6, p.z, 0, -1, 0, 9); if (p.y <= ch) { p.y = ch; if (v.y < 0) { v.set(v.x * .5, 0, v.z * .5); if (!c.ch) this.baque(); } } }
    const th = 1.52 * (v ? suave(e) : e * e) + (e >= 1 ? Math.exp(-(t - T) * 7) * Math.sin((t - T) * 22) * .05 : 0), ax = V3(c.d.z, 0, -c.d.x); r.quaternion.setFromAxisAngle(ax, th).multiply(c.q); if (c.k === 2 || v) r.quaternion.multiply(_q.setFromAxisAngle(_up, c.s * e * 1.9)); r.position.copy(c.p); if (!jo && !v) r.position.addScaledVector(c.d, e * .35); r.position.y += e * .13; if (this.dt > 4) r.position.y -= (this.dt - 4) * .5; // fica no chão e depois some
    const y = c.y0 - k * .44 * (1 - e * .75), u = 1 - Math.exp(-9 * dt), g = (o, x, z = 0, w = 0) => { o.rotation.x += (x - o.rotation.x) * u; o.rotation.y += (w - o.rotation.y) * u; o.rotation.z += (z - o.rotation.z) * u; }; this.low.position.y = this.up.position.y = y; const f = e * (jo ? 0 : 1);
    for (let i = 0; i < 2; i++) { g(this.L[i], jo ? .25 * (1 - e) + .1 : lerp(.7 * k + (i ? .35 : 0), i ? .42 : .08, f), (i ? -1 : 1) * .16 * e); g(this.S[i], jo ? lerp(-1.75 * k, -.5, e) : lerp(-1.1 * k, i ? -.75 : -.18, f)); } g(this.up, jo ? -.2 : lerp(.3, .02, f)); g(this.head, jo ? -.6 : lerp(.6, -.12, f), c.s * .25 * e); g(this.torso, 0, 0, -GIRO * .4); g(this.arms, -.55, 0); g(this.armR, lerp(0, -.35, e), .7 * (.4 + e)); g(this.armL, lerp(.4, -.5, e), -.95 * (.4 + e));
    if (t < 1.6 && Math.random() < dt * 24) PN.emit(r.position.x + c.d.x * e, r.position.y + (1 - e) * 1.2 + .2, r.position.z + c.d.z * e, rnd(-.5, .5), rnd(.6, 1.5), rnd(-.5, .5), .9, .1, .8, 0xe9e2d4, .45, -.3, 1); if (!c.ch && !v && t >= T) this.baque(); this.stepDead(dt);
  }
  baque() { const c = this.cai, p = this.root.position; c.ch = 1; snd('quica', p, .8); steam(p.x + c.d.x * .8, p.y + .2, p.z + c.d.z * .8, 5, .6); gears(p.clone().addScaledVector(c.d, .8).setY(p.y + .3), 4, 2.4); }
  // Arma solta no chão.
  stepDead(dt) { const d = this.dead, p = d.m.position; if (this.dt > 4) d.m.scale.setScalar(Math.max(.001, 1 - (this.dt - 4) * 2)); if (d.fim) return; d.v.y -= 15 * dt; const l = d.v.length() * dt; if (l > 1e-4) { const n = d.v.clone().normalize(), h = ray(p.x, p.y, p.z, n.x, n.y, n.z, l + d.r); if (HIT.c && h < l + d.r) { const vn = d.v.x * HIT.nx + d.v.y * HIT.ny + d.v.z * HIT.nz; if (vn < 0) { d.v.x -= 1.3 * vn * HIT.nx; d.v.y -= 1.3 * vn * HIT.ny; d.v.z -= 1.3 * vn * HIT.nz; } d.v.multiplyScalar(.6); d.w.multiplyScalar(.5); if (HIT.ny > .5 && d.v.length() < .9) d.fim = 1; } else p.addScaledVector(d.v, dt); } d.m.quaternion.premultiply(_q.setFromEuler(_e.set(d.w.x * dt, d.w.y * dt, d.w.z * dt))); if (d.fim) d.m.rotation.set(0, d.m.rotation.y, PI / 2 * .96); }
  step(dt) {
    this.nivel(); if (this.cai) return this.stepCai(dt); const a = this.a, r = this.root, sp = Math.hypot(a.vel.x, a.vel.z), sn = Math.sin(a.yaw), cs = Math.cos(a.yaw), vf = -(a.vel.x * sn + a.vel.z * cs), vr = a.vel.x * cs - a.vel.z * sn; this.am = damp(this.am, clamp(sp / 5.4, 0, 1), 11, dt); const am = this.am, idle = 1 - am; this.cr = damp(this.cr, a.cr ? 1 : 0, 10, dt); let rel = sp > .4 ? wrapA(Math.atan2(-a.vel.x, -a.vel.z) - a.yaw) : 0, bk = 1; if (Math.abs(rel) > 1.75) { rel = wrapA(rel + PI); bk = -1; }
    // pés: parado, o tronco gira sozinho até passar do limite; aí os pés acompanham com passinhos
    const df = wrapA(a.yaw - this.fy); if (sp > .5) this.fy += df * Math.min(1, dt * 12); else { if (Math.abs(df) > .7) this.vira = 1; if (this.vira) { this.fy += clamp(df, -5 * dt, 5 * dt); this.ph += dt * 9; if (Math.abs(df) < .08) this.vira = 0; } } const pv = this.vira && sp <= .5 ? .28 : 0;
    this.low.rotation.y = damp(this.low.rotation.y, wrapA(this.fy - a.yaw) + rel * .75, 14, dt); this.ph += sp * dt * 2.15 * bk; this.sprint = damp(this.sprint, a.sprint ? 1 : 0, 8, dt); this.lx = damp(this.lx, vr, 5, dt); this.lz = damp(this.lz, vf, 5, dt); r.position.copy(a.pos); r.rotation.set(-this.lz * .012, a.yaw, -this.lx * .016);
    if (a.land > 2.5) this.ag.v += a.land * .32; const ag = clamp(this.ag.vai(0, dt), -.05, .5), c = clamp(this.cr + ag, 0, 1.15), fx = this.fx.vai(0, dt), fz = this.fz.vai(0, dt); this.ar = damp(this.ar, a.ground ? 0 : 1, 12, dt); const air = this.ar;
    const idle0 = Math.max(0, 1 - am * 2 - pv * 3); // parado: base de tiro, joelhos dobrados
    for (let i = 0; i < 2; i++) { const p = this.ph + i * PI, A = Math.max(am, pv), sw = Math.sin(p) * A * .82 + c * .95 + am * .1; this.L[i].rotation.x = lerp(sw, i ? .85 : -.05, air); this.S[i].rotation.x = lerp(-(Math.max(0, Math.cos(p)) * A * 1.4 + Math.max(0, -Math.sin(p)) * A * .25 + .06 + c * 1.6), -1.05, air); const es = idle0 * (1 - c) * (1 - air); this.L[i].rotation.x += (i ? .2 : -.1) * es; this.S[i].rotation.x -= (i ? .2 : .16) * es; this.L[i].rotation.z = (i ? 1 : -1) * (-.01 - .035 * es - c * .1); }
    const t = G.t + a.id * 1.7, y = .92 - c * .31 + Math.abs(Math.sin(this.ph)) * .05 * am - .03 * am + Math.sin(t * 1.8) * .004 * idle; this.low.position.y = y - idle0 * .012 * (1 - c); this.low.rotation.z = Math.cos(this.ph) * .05 * am; this.up.position.set(Math.cos(this.ph) * .018 * am, y, 0); this.up.rotation.set(-this.sprint * .24 - c * .12 + a.pitch * .25 + fx * .6, Math.sin(this.ph) * .07 * am + fz * .3, Math.sin(this.ph) * .035 * am + fz * .5);
    const tv = Math.sin(this.ph) * .13 * am; this.torso.rotation.set(Math.sin(t * 1.8) * .012 * idle, tv - GIRO, 0); this.head.rotation.set(a.pitch * .55 + this.sprint * .18 + fx * .7, idle * (a.vis ? 0 : Math.sin(t * .7) * .4 * Math.max(0, Math.sin(t * .23))) - tv * .5, fz * .5); this.rec = damp(this.rec, 0, 14, dt);
    // braços: corrida, recarga com a mão esquerda no cinto, arremesso
    const q = a.rl > 0 ? a.rl : 0, rl = q ? Math.sin(Math.min(1, q) * PI) ** .5 : 0, mg = q ? Math.sin(clamp((q - .12) / .6, 0, 1) * PI) : 0; let tx = 0, tz = 0; if (a.arr > 0) { a.arr += dt / .62; const u = a.arr; tx = u < .4 ? lerp(0, 2.5, suave(u / .4)) : u < .62 ? lerp(2.5, -.5, suave((u - .4) / .22)) : lerp(-.5, 0, suave(clamp((u - .62) / .38, 0, 1))); tz = Math.sin(clamp(u, 0, 1) * PI) * -.35; if (u >= 1) a.arr = 0; }
    this.arms.rotation.set(a.pitch * .75 - this.sprint * .5 - rl * .32 + this.rec * .12 + Math.sin(this.ph * 2) * .03 * am + Math.sin(t * 1.8 + .4) * .01 * idle, this.sprint * .5 + Math.sin(this.ph) * .1 * this.sprint - tv * .4, rl * .28 + Math.sin(this.ph) * .07 * this.sprint, 'YXZ'); this.arms.position.set(Math.sin(this.ph) * .02 * this.sprint, .46, this.rec * .07); this.armL.rotation.set(-mg * 1.15 + tx, -mg * .35, mg * .3 + tz); this.armR.rotation.x = a.arr > 0 ? -.35 * Math.sin(a.arr * PI) : 0;
    if (this.tag) { this.tag.visible = G.estado === 'jogo'; this.tag.position.set(a.pos.x, a.pos.y + 2.15 - c * .3, a.pos.z); this.tag.material.opacity = clamp(1.15 - a.pos.distanceTo(camera.position) / 60, .25, .95); }
  }
  muzzle(out) { const d = baixa(this.a.wid), H = this.H; return this.arms.localToWorld(out.set(H.x + d.muz[0], H.y + d.muz[1], H.z + d.muz[2])); }
}

/* ═════════ Partida, atores e dano ═════════ */
const DIF = [{re: .62, er: .085, tu: 4.2, dm: .5, bu: .5}, {re: .4, er: .055, tu: 6.5, dm: .72, bu: .34}, {re: .24, er: .032, tu: 9.5, dm: .95, bu: .22}];
const ALI = [DIF[1], DIF[1], {re: .29, er: .04, tu: 8, dm: 1, bu: .26}];
const G = {estado: 'menu', t: 0, resta: 600, pts: [0, 0], lim: 50, dif: 1, uav: [0, 0], ent: [], proj: [], nuvem: [], minas: [], shells: [], sinais: [], ts: 1, first: false};
const A = []; let P = null; // atores; P é quem joga
const dirOf = (y, p, o = V3()) => o.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
class Actor {
  constructor(nome, team, isP) { Object.assign(this, {nome, team, isP, id: A.length, pos: V3(), vel: V3(), r: .36, h: 1.75, yaw: 0, pitch: 0, hp: 100, max: 100, alive: false, k: 0, d: 0, as: 0, sc: 0, streak: 0, by: new Map(), cr: false, ground: true, tHurt: -9, tResp: 0, shown: -9, prot: 0, cls: CLS_PADRAO[0], wid: 'rifle', rl: 0, arr: 0, land: 0, lastK: null}); }
  get mechOn() { return this.isP && P.mech; }
  sz() { return this.mechOn ? 1.35 : this.cr ? .7 : 1; }
  eye(o = V3()) { return o.set(this.pos.x, this.pos.y + 1.62 * this.sz(), this.pos.z); }
  chest(o = V3()) { return o.set(this.pos.x, this.pos.y + 1.15 * this.sz(), this.pos.z); }
}
const enemies = t => A.filter(a => a.team !== t && a.alive);
function rCyl(o, d, cx, cz, r, y0, y1) { const ex = o.x - cx, ez = o.z - cz, a = d.x * d.x + d.z * d.z || 1e-9, b = ex * d.x + ez * d.z, c = ex * ex + ez * ez - r * r, D = b * b - a * c; if (D < 0) return 1e9; const s = Math.sqrt(D); let t0 = (-b - s) / a, t1 = (-b + s) / a; const iy = 1 / (d.y || 1e-9); let u = (y0 - o.y) * iy, v = (y1 - o.y) * iy; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); return t0 > t1 || t0 < 0 ? 1e9 : t0; }
function rSph(o, d, x, y, z, r) { const ex = o.x - x, ey = o.y - y, ez = o.z - z, b = ex * d.x + ey * d.y + ez * d.z, c = ex * ex + ey * ey + ez * ez - r * r, D = b * b - c; if (D < 0) return 1e9; const t = -b - Math.sqrt(D); return t < 0 ? 1e9 : t; }
function rayActors(o, d, max, team, fora) { let R = {t: max, a: null, z: ''}; for (const a of A) { if (!a.alive || a.team === team || fora && fora.has(a)) continue; const s = a.sz(), p = a.pos; if (rSph(o, d, p.x, p.y + .9 * s, p.z, 1.25 * s) > max && Math.hypot(o.x - p.x, o.z - p.z) > 2) continue; for (const [z, t] of [['c', rSph(o, d, p.x, p.y + 1.63 * s, p.z, .17 * (s > 1 ? 1.2 : 1))], ['t', rCyl(o, d, p.x, p.z, .29 * (s > 1 ? 1.5 : 1), p.y + .72 * s, p.y + 1.46 * s)], ['p', rCyl(o, d, p.x, p.z, .21, p.y, p.y + .72 * s)]]) if (t < R.t) R = {t, a, z}; } for (const e of G.ent) { if (!e.alive || e.team === team || !e.hitT || fora && fora.has(e)) continue; const t = e.hitT(o, d); if (t < R.t) R = {t, e, z: 't'}; } return R; }

function shoot(a, wid, o, d, mz) {
  const w = W[wid], wt = ray(o.x, o.y, o.z, d.x, d.y, d.z, 160), wc = HIT.c, n = V3(HIT.nx, HIT.ny, HIT.nz), R = rayActors(o, d, wt, a.team), end = o.clone().addScaledVector(d, R.t), alem = []; let hit = null;
  if (w.fura && (R.a || R.e)) { const fora = new Set([R.a || R.e]); for (let q = R; (q.a || q.e) && alem.length < 5;) { q = rayActors(o, d, wt, a.team, fora); fora.add(q.a || q.e); alem.push(q); } } // tiro perfurante: segue até a parede
  const fim = alem.length ? o.clone().addScaledVector(d, alem[alem.length - 1].t) : end;
  const dm = t => lerp(w.dano[0], w.dano[1], clamp((t - w.alc[0]) / (w.alc[1] - w.alc[0]), 0, 1));
  if (w.arco) bolt(mz, end, .12 + R.t * .008); else if (w.fura) { feixe(mz, fim, .05, .3, COR_MAG); rastro(mz, fim); spark(fim.x, fim.y, fim.z, 12, 5, 0xff3a24, -d.x, .4, -d.z); } else tracer(mz, end, w.bagos ? .014 : wid === 'agulha' ? .04 : .022, wid === 'agulha' || wid === 'alavanca' ? 320 : wid === 'pregos' ? 130 : 190);
  if (R.a) { const hd = R.z === 'c', q = dm(R.t) * (hd ? (wid === 'agulha' || wid === 'alavanca' || w.fura ? 2 : w.bagos ? 1.3 : 1.65) : R.z === 'p' ? .85 : 1); spark(end.x, end.y, end.z, 4, 3, hd ? 0xfff0c0 : 0xffa040, -d.x, .3, -d.z); if (Math.random() < .35) gears(end, 1, 2.5); hurt(R.a, q, a, wid, {hd, dir: d, dist: R.t}); hit = {a: R.a, hd};
    if (w.arco) { let c = R.a; const vis = new Set([c]); for (let k = 0; k < 2; k++) { const m = enemies(a.team).filter(e => !vis.has(e) && e.pos.distanceTo(c.pos) < 6 && clear(c.chest(), e.chest()))[0]; if (!m) break; bolt(c.chest(), m.chest(), .3); hurt(m, 26, a, wid, {dir: d, dist: 0}); vis.add(m); c = m; } } }
  else if (R.e) { spark(end.x, end.y, end.z, 5, 4); R.e.hurt(dm(Math.min(R.t, w.alc[0])), a, wid); hit = {e: R.e}; }
  else if (wc) { if (wc.barrel !== undefined) hitBarrel(wc.barrel, dm(wt), a); if (wc.valv !== undefined) abreValvula(wc.valv, a); impact(end, n, wc.mat); if (wid === 'pregos') crava(end, d); }
  for (const q of alem) { if (q.a) hurt(q.a, dm(q.t) * (q.z === 'c' ? 2 : q.z === 'p' ? .85 : 1), a, wid, {hd: q.z === 'c', dir: d, dist: q.t}); else if (q.e) q.e.hurt(dm(Math.min(q.t, w.alc[0])), a, wid); else if (wc) { if (wc.barrel !== undefined) hitBarrel(wc.barrel, dm(wt), a); if (wc.valv !== undefined) abreValvula(wc.valv, a); impact(fim, n, wc.mat); } }
  if (P && P.alive && a.team !== P.team && !(R.a === P)) { const e = camera.position, t = clamp(e.clone().sub(mz).dot(d), 0, R.t), q = mz.clone().addScaledVector(d, t).distanceTo(e); if (q < 1.4 && t > 3 && Math.random() < .5) snd('zunido', mz.clone().addScaledVector(d, t), .8); }
  a.shown = G.t; return hit;
}
function hitBarrel(i, dmg, src) { const b = barrels[i]; if (!b.alive) return; b.hp -= dmg; if (b.hp > 0) return; killBarrel(i); setTimeout(() => explode(V3(b.x, b.y + .5, b.z), 5.2, 130, src, 'barril'), 60); }
function explode(p, r, dmg, src, wid) {
  if (G.estado === 'menu') return; boomFx(p, r); const o = p.clone(); o.y += .35;
  for (const a of A) { if (!a.alive || (src && a.team === src.team && a !== src)) continue; const c = a.chest(), d = c.distanceTo(p); if (d > r || !(clear(o, c) || clear(o, a.eye()))) continue; hurt(a, dmg * (1 - d / r * .72) * (a === src ? .5 : 1), src, wid, {dir: c.sub(p).normalize(), big: 1, dist: 0}); }
  for (const e of [...G.ent]) if (e.alive && e.hurt && (!src || e.team !== src.team) && e.pos.distanceTo(p) < r + 1.5) e.hurt(dmg, src, wid);
  barrels.forEach((b, i) => { if (b.alive && Math.hypot(b.x - p.x, b.z - p.z, b.y - p.y) < r * .8) setTimeout(() => hitBarrel(i, 99, src), 120 + rnd(120)); });
}
function hurt(v, dmg, src, wid, o = {}) {
  if (!v.alive || G.estado !== 'jogo' || v.isP && DEV.protege() || (src && src.team === v.team && src !== v) || v.prot > G.t) return;
  if (v.isP && src && !src.isP) { dmg *= DIF[G.dif].dm; if ((wid === 'agulha' || wid === 'magneto') && !o.hd && G.dif < 2) dmg = Math.min(dmg, 85); } if (v.man && dmg > 4) v.man.flinch(o.dir || V3(), Math.min(1.4, dmg / 40)); if (src && src.isP && v !== src) { hud.marca(o.hd, false); snd(o.hd ? 'head' : 'hit', null, .7); }
  v.tHurt = G.t; if (v.isP) { hud.dir(src); snd('hurt', null, .6); shake = Math.max(shake, .25); if (P.mech) { P.mech.hp -= dmg; if (P.mech.hp <= 0) sairColosso(true); return; } }
  if (src && src !== v) v.by.set(src, (v.by.get(src) || 0) + dmg); v.hp -= dmg; if (!v.isP && src && src !== v && !v.vis) { v.last = src.pos.clone(); v.tLast = G.t; v.alert = G.t; }
  if (v.hp <= 0) kill(v, src, wid, o);
}
function kill(v, src, wid, o) {
  v.alive = false; v.hp = 0; v.d++; const suic = !src || src === v, sk = v.streak; v.streak = 0; v.tResp = v.isP ? 4.5 : rnd(3, 4.6); v.killer = suic ? null : src;
  const c = v.chest(); steam(c.x, c.y, c.z, 7, .8); spark(c.x, c.y, c.z, 14, 5); gears(c, 7, 4); snd('morre', c, .9); if (v.man) v.man.die(o.dir || V3(0, 0, 0), o.big || wid === 'bacamarte' || wid === 'bomba' || wid === 'agulha' || wid === 'magneto');
  G.pts[suic ? 1 - v.team : src.team]++; for (const [a, d] of v.by) if (a !== src && a.team !== v.team && d > 25) { a.as++; a.sc += 25; if (a.isP) ganha(25, 'Assist'); } v.by.clear();
  hud.feed(src, v, wid, o.hd);
  if (!suic) { src.k++; src.streak++; src.sc += 100; if (src.isP) premia(v, wid, o, sk); else botSerie(src); } if (v.isP) morri(src, wid); if (Math.max(...G.pts) >= G.lim && !DEV.semFim) fimJogo();
}
// Pontos de nascimento: longe do inimigo, sem linha de visão, perto de aliados.
const SP = []; for (const s of [-1, 1]) for (const [x, z] of [[36, -17], [36, -11], [37, -4], [37, 5], [35.5, 13], [36, 20], [27, -21], [28, 13.6], [33.8, 17]]) SP.push([s * x, z]); SP.push([0, 24.4], [-11, -24.8], [11, -24.8], [-17, 24.4], [17, 24.4]);
function spawnAt(a, first) {
  let b = null, bs = -1e9; const en = enemies(a.team), al = A.filter(q => q.team === a.team && q.alive && q !== a);
  for (const [x, z] of SP) { if (first && (Math.sign(x) !== (a.team ? 1 : -1) || Math.abs(x) < 33)) continue; const n = NAV[nearNode(V3(x, 0, z))], p = V3(n.x, n.y, n.z), e = p.clone().setY(p.y + 1.5); let s = rnd(5); for (const q of en) { const d = q.pos.distanceTo(p); s += Math.min(d, 34) * .5 - (d < 13 ? 60 : 0); if (d < 48 && clear(e, q.eye())) s -= 30; } for (const q of al) { const d = q.pos.distanceTo(p); if (d < 1.4) s -= 200; else if (d < 14) s += 3; } if (G.lastSp && G.lastSp[a.team] === x + z) s -= 4; if (s > bs) { bs = s; b = p; } }
  (G.lastSp || (G.lastSp = [0, 0]))[a.team] = b.x + b.z; a.pos.copy(b); a.vel.set(0, 0, 0); a.yaw = Math.atan2(b.x, b.z * .4); a.pitch = 0; a.max = a.cls.v === 'colete' ? 125 : 100; a.hp = a.max; a.alive = true; a.cr = false; a.h = 1.75; a.prot = G.t + 1.2; a.by.clear(); a.tHurt = -9; a.rl = 0; a.fogo = null;
}

/* ═════════ Inteligência dos autômatos ═════════ */
function novoBot(nome, team) { const b = new Actor(nome, team); b.cls = pick(CLS_PADRAO); b.wid = b.cls.p; b.man = new Man(b); A.push(b); return b; }
function nasceBot(b, first) { b.cls = {...pick(CLS_PADRAO)}; if (b.cls.p === 'agulha' && Math.random() < .5) b.cls = {...CLS_PADRAO[0]}; if (VARIA[b.cls.p] && Math.random() < .48) b.cls.p = VARIA[b.cls.p]; b.wid = b.cls.p; spawnAt(b, first); Object.assign(b, {path: null, pi: 0, tgt: null, vis: false, tOn: 0, tS: rnd(.2), mag: W[b.wid].pente, cd: 0, burst: 0, pause: 0, ex: 0, ey: 0, tErr: 0, str: 1, tStr: 0, last: null, tLast: -99, alert: -9, stuck: 0, lp: b.pos.clone(), wait: 0, tG: rnd(6, 16), sprint: false}); b.man.dress(); }
const aimP = (t, o) => t.chest(o);
// Vapor tapa a linha de visão dos autômatos: serve de cortina.
function nevoa(a, b) { for (const n of G.nuvem) { if (n.fogo) continue; const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1, t = clamp(((n.p.x - a.x) * dx + (n.p.z - a.z) * dz) / l, 0, 1); if (Math.hypot(a.x + dx * t - n.p.x, a.z + dz * t - n.p.z) < n.r * .72 && Math.abs(a.y + (b.y - a.y) * t - n.p.y - .9) < 2) return true; } return false; }
function sense(b) {
  const e = b.eye(); let best = null, bs = 1e9; const f = dirOf(b.yaw, 0);
  for (const t of A) { if (!t.alive || t.team === b.team || t.isP && (DEV.fantasma || DEV.cam !== 'jogador')) continue; const d = t.pos.distanceTo(b.pos); if (d > (t.cls.v === 'fuligem' && !t.mechOn ? 32 : 58)) continue; const c = t.chest(), dx = (c.x - e.x) / d, dz = (c.z - e.z) / d; if (dx * f.x + dz * f.z < (d < 5 || b.alert > G.t - 1.5 || t === b.tgt ? -.6 : .28)) continue; const s = d * (t === b.tgt ? .65 : 1); if (s < bs && (clear(e, c) || clear(e, t.eye())) && !nevoa(e, c, b.team)) { best = t; bs = s; } }
  if (!best) for (const t of G.ent) if (t.alive && t.hitT && t.team !== b.team && t.pos.distanceTo(b.pos) < 45 && (b.id % 2 || !t.zep) && clear(e, t.chest())) { best = t; break; }
  if (best !== b.tgt) { b.tOn = 0; b.tgt = best; } b.vis = !!best; if (best) { b.last = best.pos.clone(); b.tLast = G.t; }
  else if (G.uav[b.team] > G.t && Math.random() < .3) { const q = pick(enemies(b.team)); if (q && q.cls.v !== 'fuligem' && q.pos.distanceTo(b.pos) < 24 && b.wait <= 0 && (!b.path || Math.random() < .15)) goTo(b, q.pos); }
}
function goTo(b, p) {
  let k = findPath(nearNode(b.pos), nearNode(p)); if (!k) { // em cima da plataforma ou de um vagão, sem caminho: desce pelo ponto livre mais próximo
    let n = null, bd = 1e9; for (const i of OKN) { const q = NAV[i], d = Math.hypot(q.x - b.pos.x, q.z - b.pos.z) + Math.max(0, q.y - b.pos.y) * 9; if (d > .5 && d < bd) { bd = d; n = q; } } k = n && [n, n]; }
  b.path = k; b.pi = 1; return !!k;
}
function novaMeta(b) { const en = enemies(b.team); if (b.last && G.t - b.tLast < 7 && Math.random() < .75) return goTo(b, b.last); if (en.length && Math.random() < .62) { const q = pick(en), n = NAV[pick(OKN)]; let best = n, bd = 1e9; for (let i = 0; i < 9; i++) { const m = NAV[pick(OKN)], d = Math.hypot(m.x - q.pos.x, m.z - q.pos.z); if (d < bd) { bd = d; best = m; } } return goTo(b, best); } let n = NAV[pick(OKN)]; for (let i = 0; i < 5 && Math.abs(n.x) > 26; i++) n = NAV[pick(OKN)]; goTo(b, n); }
function follow(b, out) { const p = b.path; if (!p || b.pi >= p.length) { b.path = null; return false; } for (let k = Math.min(p.length - 1, b.pi + 5); k > b.pi; k--) if (walkLine(b.pos, p[k])) { b.pi = k; break; } const n = p[b.pi], dx = n.x - b.pos.x, dz = n.z - b.pos.z, d = Math.hypot(dx, dz); if (d < .45) { b.pi++; if (b.pi >= p.length) { b.path = null; return false; } } out.set(dx / (d || 1), 0, dz / (d || 1)); return true; }
const _d = V3(), _mz = V3();
function stepBot(b, dt) {
  if (DEV.fora) return; if (DEV.bots === 'parados' && b.alive) { b.vel.x = b.vel.z = 0; b.cr = b.sprint = b.vis = false; b.rl = 0; moveBody(b, dt); return b.man.step(dt); }
  if (!b.alive) { if (b.man) b.man.step(dt); b.tResp -= dt; if (b.tResp <= 0 && G.estado === 'jogo') nasceBot(b); return; }
  const D = b.team === P.team ? ALI[G.dif] : DIF[G.dif], w = W[b.wid]; b.tS -= dt; if (b.tS <= 0) { b.tS = rnd(.09, .17); sense(b); } b.cd -= dt; b.pause -= dt; b.tG -= dt; if (G.t - b.tHurt > 5 && b.hp < b.max) b.hp = Math.min(b.max, b.hp + 25 * dt);
  if (b.rl > 0) { b.rl += dt / (w.um ? 2.6 : w.rec * 1.15); if (b.rl >= 1) { b.rl = 0; b.mag = w.pente; } } else if (b.mag <= 0 || (!b.vis && b.mag < w.pente * .4 && G.t - b.tLast > 2)) b.rl = .001;
  let mv = _d.set(0, 0, 0), sp = 0, yw = b.yaw, pw = 0; const T = b.tgt; b.cr = false; b.sprint = false;
  if (T && b.vis && T.alive) {
    b.tOn += dt; const e = b.eye(), c = aimP(T, V3()), ds = c.distanceTo(e); if (ds < 24 && b.id % 3 === 0 && T.eye) c.y += .3; b.tErr -= dt; if (b.tErr <= 0) { b.tErr = rnd(.18, .4); const tv = T.vel ? Math.hypot(T.vel.x, T.vel.z) : 0, k = D.er * (1 + tv * .1) * (.5 + 1.1 * Math.exp(-b.tOn * .9)); b.ex = rnd(-k, k); b.ey = rnd(-k, k) * .6; }
    const dx = c.x - e.x, dy = c.y - e.y, dz = c.z - e.z; yw = Math.atan2(-dx, -dz) + b.ex; pw = Math.atan2(dy, Math.hypot(dx, dz)) + b.ey;
    const er = Math.abs(wrapA(yw - b.yaw)) + Math.abs(pw - b.pitch), ok = b.tOn > D.re && er < .09 + .5 / ds && ds < w.alc[1] * 1.7;
    if (ok && b.rl <= 0 && b.cd <= 0 && b.pause <= 0 && b.mag > 0 && DEV.bots !== 'mansos') { b.cd = 60 / w.rpm * (w.auto ? 1 : 1.5); b.mag--; if (b.burst <= 0) b.burst = w.auto ? rnd(3, 8) | 0 : 1; if (--b.burst <= 0) b.pause = rnd(.6, 1.6) * D.bu * (w.auto ? 1 : .7); const mz = b.man.muzzle(_mz).clone(), hip = b.wid === 'gatling' ? .03 : b.wid === 'lewis' ? .022 : .014; if (w.manivela) for (let i = 0; i < 6; i++) snd('dente', mz, .7, .36 + i * .11); for (let i = 0; i < (w.bagos || 1); i++) { const s = w.bagos ? .05 : hip, d = dirOf(b.yaw + rnd(-s, s), b.pitch + rnd(-s, s)); shoot(b, b.wid, e, d, mz); } b.man.rec = 1; PA.emit(mz.x, mz.y, mz.z, 0, 0, 0, .06, .5, .7, w.cor || 0xffb050, 3); if (Math.random() < .4) PN.emit(mz.x, mz.y, mz.z, rnd(-.3, .3), .6, rnd(-.3, .3), .7, .1, .6, 0xddd5c8, .3, -.3, 1); snd(w.som, mz, .75); if (mz.distanceTo(camera.position) < 16) flash(mz, 7, w.cor || 0xffb35c); if (w.auto && Math.random() < .5) debris('shell', b.eye().addScaledVector(dirOf(b.yaw, 0), .3), V3(Math.cos(b.yaw) * 2, 2, -Math.sin(b.yaw) * 2), .011, 2.5); }
    b.tStr -= dt; if (b.tStr <= 0) { b.tStr = rnd(.5, 1.4); b.str = Math.random() < .22 ? 0 : -b.str || 1; b.crq = Math.random() < (['agulha', 'gatling', 'lewis', 'alavanca', 'magneto'].includes(b.wid) ? .55 : .2); } const sx = Math.cos(b.yaw), sz = -Math.sin(b.yaw), near = b.wid === 'bacamarte' || b.wid === 'bomba' ? 5 : b.wid === 'smg' || b.wid === 'vespa' ? 9 : 0;
    if (near && ds > near && !T.zep) { if (!b.path || b.pi >= b.path.length) goTo(b, T.pos); if (follow(b, mv)) sp = 4.6; mv.x += sx * b.str * .5; mv.z += sz * b.str * .5; } else { const q = {x: b.pos.x + sx * b.str * .9, y: b.pos.y, z: b.pos.z + sz * b.str * .9}; if (b.str && walkLine(b.pos, q)) { mv.set(sx * b.str, 0, sz * b.str); sp = 2.9; } else b.str = -b.str; b.cr = b.crq && b.ground; if (b.cr) sp *= .5; }
    if (b.hp < 38 && b.tG < 9 && !b.fug) { b.fug = G.t; let bn = null; for (let i = 0; i < 12; i++) { const n = NAV[pick(OKN)], dd = Math.hypot(n.x - b.pos.x, n.z - b.pos.z); if (dd > 2 && dd < 12 && !clear(V3(n.x, n.y + 1.4, n.z), T.eye ? T.eye() : T.pos)) { bn = n; break; } } if (bn) goTo(b, bn); } if (b.fug && G.t - b.fug < 2.4 && follow(b, mv)) { sp = 5; b.cr = false; } else if (b.fug && G.t - b.fug > 6) b.fug = 0;
  } else {
    if (b.fug && G.t - b.fug > 6) b.fug = 0; b.wait -= dt;
    if (b.last && G.t - b.tLast < 2.2 && b.tG <= 0 && DEV.bots !== 'mansos' && Math.random() < .5) { const ds = b.last.distanceTo(b.pos); if (ds > 8 && ds < 26) { b.tG = rnd(14, 26); lancaBot(b, b.last); } else b.tG = 2; }
    if (!b.path && b.wait <= 0) { if (Math.random() < .3 && G.t - b.tLast > 3) b.wait = rnd(.6, 2.2); else novaMeta(b); }
    if (b.wait <= 0 && follow(b, mv)) { const hot = b.last && G.t - b.tLast < 4; b.sprint = !hot && b.path && b.path.length - b.pi > 5 && b.rl <= 0; sp = b.sprint ? 6 : 4.3; yw = Math.atan2(-mv.x, -mv.z); if (hot || b.alert > G.t - 1.2) yw = Math.atan2(b.pos.x - b.last.x, b.pos.z - b.last.z); } else { b.lk = (b.lk || 0) + dt; yw = b.yaw + Math.sin(b.lk * 1.3 + b.id) * .03; if (b.last && G.t - b.tLast < 5) yw = Math.atan2(b.pos.x - b.last.x, b.pos.z - b.last.z); }
  }
  const dy = wrapA(yw - b.yaw), mt = D.tu * dt; b.yaw += clamp(dy * Math.min(1, dt * 14), -mt, mt); b.pitch = clamp(damp(b.pitch, pw, 11, dt), -1.2, 1.2);
  for (const q of A) if (q !== b && q.alive && Math.abs(q.pos.y - b.pos.y) < 1) { const dx = b.pos.x - q.pos.x, dz = b.pos.z - q.pos.z, d = dx * dx + dz * dz; if (d < .8 && d > 1e-6) { mv.x += dx / d * .5; mv.z += dz / d * .5; if (!sp) sp = 1.5; } }
  sp *= w.vel * (b.cls.v === 'botas' ? 1.09 : 1); const l = Math.hypot(mv.x, mv.z) || 1; b.vel.x = damp(b.vel.x, mv.x / l * sp, 10, dt); b.vel.z = damp(b.vel.z, mv.z / l * sp, 10, dt); moveBody(b, dt);
  b.stuck += dt; if (b.stuck > .9) { b.stuck = 0; if (sp > 2 && b.path && b.lp.distanceTo(b.pos) < .35) { if (b.ground) b.vel.y = 6.4; b.path = null; } b.lp.copy(b.pos); } b.stp = (b.stp || 0) + Math.hypot(b.vel.x, b.vel.z) * dt; if (b.stp > 2.1 && b.ground) { b.stp = 0; if (b.pos.distanceTo(camera.position) < 22 && b.team !== P.team) snd(passo(b.on.mat), b.pos, b.sprint ? .8 : .4); } b.man.step(dt);
}
