/* ═════════ HUD ═════════ */
const txt = (e, v) => {
  if (e._v !== v) {
    e._v = v;
    e.textContent = v;
  }
};
const MED = {
  gear: 'M20 4l3 5 6-2 0 6 6 1-3 6 3 6-6 1 0 6-6-2-3 5-3-5-6 2 0-6-6-1 3-6-3-6 6-1 0-6 6 2z',
  head: 'M20 6c7 0 11 5 11 11 0 5-2 7-3 9v6H12v-6c-1-2-3-4-3-9C9 11 13 6 20 6zM12 18h6v5h-6zM22 18h6v5h-6z',
  multi: 'M8 8l5 5-3 10 6 9-9-6zM20 5l4 6-2 12 3 12-9-9zM31 9l2 6-3 9 4 7-9-6z',
  long: 'M20 4a16 16 0 1 0 .1 0zM20 9a11 11 0 1 1-.1 0zM19 2h2v12h-2zM19 26h2v12h-2zM2 19h12v2H2zM26 19h12v2H26z',
  chave: 'M27 5l-5 6 2 5 5 2 6-5c2 6-3 12-9 10L13 36c-3 3-8-2-5-5l13-13c-2-6 1-12 6-13z',
  fim: 'M6 6l12 9-3 5L5 13zM34 6L22 15l3 5 10-7zM18 22l2 12 2-12z',
  ving: 'M20 34C8 25 5 18 8 12c3-5 9-4 12 1 3-5 9-6 12-1 3 6 0 13-12 22z',
};
let sf = 0;
const alias = {zepW: 'zepelim', sentW: 'sentinela'};
// Retículo de quadril: cada família de arma tem o seu desenho, que a ficha escolhe em reticulo. g: abertura da dispersão em pixels; ln, arc, dot: linhas, arco e ponto.
const RETICULO = {
  quadro({g, ln, dot}) {
    ln(-g - 11, 0, -g, 0, g, 0, g + 11, 0, 0, -g - 11, 0, -g, 0, g, 0, g + 11);
    ln(-g - 11, -3, -g - 11, 3, g + 11, -3, g + 11, 3);
    dot(0.5);
  },
  pregos(R) {
    const {g, ln} = R;
    for (let i = 0; i < 4; i++) {
      const r = (i * PI) / 2,
        x = Math.cos(r),
        y = Math.sin(r);
      ln(x * (g + 12) - y * 4, y * (g + 12) + x * 4, x * (g + 12) + y * 4, y * (g + 12) - x * 4);
    }
    RETICULO.quadro(R);
  },
  cruz({g, ln, arc, dot}) {
    ln(-g - 9, 0, -g, 0, g, 0, g + 9, 0, 0, g, 0, g + 9);
    const e = g * 0.74;
    arc(g + 4, PI * 1.32, PI * 1.68);
    dot(0.5);
  },
  sinal({g, ln, arc, dot}) {
    arc(g + 8, 0, TAU);
    for (let i = 1; i < 4; i++) ln(-6 + i, g + 8 + i * 7, 6 - i, g + 8 + i * 7);
    dot(1.4);
  },
  parenteses({g, ln, arc, dot}) {
    for (const s of [0, PI]) arc(g, s - 0.95, s + 0.95);
    ln(0, -g - 8, 0, -g + 1, 0, g - 1, 0, g + 8);
    dot(1);
  },
  arcos({g, ln, arc, dot}) {
    for (let i = 0; i < 4; i++) arc(g, (i * PI) / 2 + 0.3, ((i + 1) * PI) / 2 - 0.3);
    for (const s of [-1, 1]) ln(s * (g + 3), 0, s * (g + 9), 0, 0, s * (g + 3), 0, s * (g + 9));
    dot(1);
  },
  cantos({g, ln, dot}) {
    const e = g * 0.8;
    for (const x of [-1, 1])
      for (const y of [-1, 1]) ln(x * e, y * e, x * (e - 9), y * e, x * e, y * e, x * e, y * (e - 9));
    dot(1);
  },
  tres({g, ln, arc, dot}) {
    for (let i = 0; i < 3; i++) arc(g + 4, -PI / 2 + (i * TAU) / 3 + 0.35, -PI / 2 + ((i + 1) * TAU) / 3 - 0.35);
    ln(-g + 2, 0, -g - 7, 0, g - 2, 0, g + 7, 0, 0, g - 2, 0, g + 7);
    dot(1);
  },
  canos({g, ln, arc, dot}) {
    for (let i = 0; i < 6; i++) {
      const r = vm.spin * 0.25 * P.giro + (i * PI) / 3;
      arc(g + 5, r + 0.2, r + PI / 3 - 0.2);
    }
    ln(-g + 1, 0, -g - 5, 0, g - 1, 0, g + 5, 0);
    dot(1);
  },
  raio({g, ln, arc, dot}) {
    arc(g + 7, PI * 0.72, PI * 1.28);
    arc(g + 7, -PI * 0.28, PI * 0.28);
    ln(-4, g + 3, 1, g + 7, 1, g + 7, -2, g + 9, -2, g + 9, 4, g + 14);
    dot(1.2);
  },
  polos({g, arc, dot}) {
    for (const s of [-1, 1]) {
      const m = s > 0 ? 0 : PI;
      arc(g + 3, m - 0.62, m + 0.62);
      arc(g + 9, m - 0.34, m + 0.34);
    }
    dot(1.1);
  },
  laterais({g, arc, dot}) {
    arc(g + 3, PI * 0.8, PI * 1.2);
    arc(g + 3, -PI * 0.2, PI * 0.2);
    dot(1.4);
  },
  tracos({g, ln, dot}) {
    ln(-g - 7, 0, -g, 0, g, 0, g + 7, 0);
    dot(1.2);
  },
  maquina({g, ln, arc, dot}) {
    arc(g + 12, 0, TAU);
    for (let i = 0; i < 8; i++) {
      const r = (i * PI) / 4 + vm.spin * 0.12,
        s = Math.sin(r),
        o = Math.cos(r);
      ln(o * (g + 12), s * (g + 12), o * (g + 19), s * (g + 19));
    }
    dot(1.6);
  },
};
const hud = {
  marca(hd, k) {
    const m = $('marca');
    m.classList.toggle('k', !!k);
    this.mk = this.mT = k ? 0.46 : 0.24;
    this.mh = k ? 1.45 : hd ? 1.2 : 1;
  },
  dir(src) {
    if (!src || src === P) return;
    const i = document.createElement('i');
    $('dirs').append(i);
    (this.ds || (this.ds = [])).push({i, p: src.pos.clone(), t: 1.3});
    if (this.ds.length > 5) this.ds.shift().i.remove();
  },
  pts(n, t) {
    this.pl = this.pl || [];
    this.pl.unshift(`+${n} ${t}`);
    this.pl.length = Math.min(3, this.pl.length);
    this.pt = 1.9;
    $('pts').innerHTML = this.pl.map((x, i) => `<div style="opacity:${1 - i * 0.3}">${esc(x)}</div>`).join('');
  },
  nota(t) {
    this.avisa('', t);
  },
  avisa(b, s) {
    const e = $('aviso');
    e.innerHTML = (b ? `<b>${esc(b)}</b>` : '') + `<span>${esc(s || '')}</span>`;
    e.classList.remove('on');
    void e.offsetWidth;
    e.classList.add('on');
    this.av = b ? 3 : 1.6;
  },
  medalha(k, t) {
    const d = document.createElement('div');
    d.innerHTML = `<svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="27.5" fill="#14171a" stroke="#e8e6e1"/><path transform="translate(9 9)" fill="#e8e6e1" fill-rule="evenodd" d="${MED[k]}"/></svg>${esc(t)}`;
    $('medalha').append(d);
    snd('medalha', null, 0.5, 0.1);
    setTimeout(() => d.remove(), 2600);
    while ($('medalha').children.length > 4) $('medalha').firstChild.remove();
  },
  feed(a, v, wid, hd) {
    const d = document.createElement('div'),
      n = x => `<span class="${x.team ? 'ti' : 'ta'}">${esc(x.nome)}</span>`;
    if ((a && a.isP) || v.isP) d.className = 'eu';
    d.innerHTML =
      (a && a !== v ? n(a) : '') +
      `<img alt="${esc((W[wid] || GRAN[wid] || SER[wid] || {nome: 'Kill'}).nome)}" src="${ICO[alias[wid] || wid] || ICO.barril}">` +
      (hd
        ? '<svg width="17" height="17" viewBox="0 0 40 40" fill="#ff5236"><path d="' +
          MED.head +
          '" fill-rule="evenodd"/></svg>'
        : '') +
      n(v);
    $('feed').append(d);
    while ($('feed').children.length > 6) $('feed').firstChild.remove();
    setTimeout(() => {
      d.style.opacity = 0;
      setTimeout(() => d.remove(), 400);
    }, 5500);
  },
  clarao(v) {
    this.cl = v;
  },
  anima(id) {
    const e = $(id);
    e.classList.remove('entra');
    void e.offsetWidth;
    e.classList.add('entra');
  },
  // plaqueta da luneta: ampliação, distância até o ponto visado e fôlego
  tele(on) {
    on = !!on;
    if (this.ln !== on) {
      this.ln = on;
      $('tele').hidden = !on;
    }
    if (!on) return;
    const e = $('tele'),
      [b, t, i] = e.children,
      c = camera.position,
      f = mirP();
    if (--this.tq > 0) return;
    this.tq = 5;
    const w = ray(c.x, c.y, c.z, f.x, f.y, f.z, 150),
      d = rayActors(c, f, w, 0).t;
    txt(b, `${vm.amp.toFixed(vm.amp % 1 > 0.06 && vm.amp % 1 < 0.94 ? 1 : 0)}×`);
    txt(t, `${Math.round(d)} m`);
    i.style.setProperty('--v', P.fol * 100 + '%');
    e.classList.toggle('of', !!P.ofeg);
  },
  tq: 0,
  classe() {
    txt($('v-cls'), P.cls.nome);
    this.stK = '';
  },
  volta(t) {
    txt($('m-vol'), t > 0 ? `Back in ${Math.ceil(t)}` : 'Click or press Space to return');
  },
  morte(src, wid) {
    const w = W[wid] || GRAN[wid] || SER[wid] || {nome: 'Pressure Barrel'};
    txt($('m-por'), src && src !== P ? 'You were dismantled by' : 'You dismantled yourself');
    txt($('m-nome'), src && src !== P ? src.nome : w.nome);
    $('m-arma').src = ICO[alias[wid] || wid] || ICO.barril;
    $('m-arma').alt = w.nome;
    $('pts').innerHTML = $('aviso').innerHTML = $('medalha').innerHTML = '';
    this.pl = [];
    this.cls();
    $('morto').hidden = false;
  },
  cls() {
    $('m-cls').innerHTML = classes
      .map((c, i) => `<button data-c="${i}" aria-pressed="${i === opt.cls}">${i + 1}. ${esc(c.nome)}</button>`)
      .join('');
  },
  // Mapa da barragem: enquanto está aberto, stepPlayer deixa o mouse para cá.
  mira(on) {
    if (on === !!this.mp) return;
    const n = on && enemies(1 - P.team)[0];
    this.mp = on ? {x: 0, z: 0, L: []} : null;
    $('alvos').hidden = !on;
    mouse.dx = mouse.dy = mouse.l = mouse.r = 0;
    if (on) {
      this.legMapa();
      this.mapa(0);
    }
  },
  legMapa() {
    const n = this.mp.L.length;
    txt(
      $('alvos-t'),
      `Move the mouse or use W A S D, then click to mark target ${n + 1} of 3. Right click ${n ? 'undoes' : 'cancels'}`,
    );
  },
  desfaz() {
    const m = this.mp;
    if (m.L.length) {
      m.L.pop();
      snd('clic', null, 0.5);
      this.legMapa();
    } else this.mira(false);
  },
  clicaMapa() {
    const m = this.mp;
    m.L.push(V3(m.x, 0, m.z));
    snd('trava', null, 0.7);
    if (m.L.length < 3) this.legMapa();
    else {
      P.pr.morteiro--;
      barragem(P, m.L);
      this.mira(false);
      P.tr = 1;
    }
  },
  step(dt) {
    const jog = G.estado === 'jogo';
    for (const k of [0, 1]) {
      const e = $('p' + k);
      if (e._v !== undefined && e._v !== G.pts[k] + '' && G.pts[k]) {
        e.classList.remove('pula');
        void e.offsetWidth;
        e.classList.add('pula');
      }
      txt(e, G.pts[k] + '');
    }
    const r = Math.max(0, Math.ceil(G.resta));
    txt($('tempo'), `${(r / 60) | 0}:${String(r % 60).padStart(2, '0')}`);
    const ti = $('topo').querySelectorAll('i');
    ti[0].style.setProperty('--v', (G.pts[0] / G.lim) * 100 + '%');
    ti[1].style.setProperty('--v', (G.pts[1] / G.lim) * 100 + '%');
    const hp = P.mech ? P.mech.hp / 1000 : P.hp / P.max;
    $('vida')
      .querySelector('.tubo i')
      .style.setProperty('--v', hp * 100 + '%');
    $('vida').classList.toggle('mal', hp < 0.35);
    txt($('v-n'), P.mech ? `Colossus ${Math.ceil(P.mech.t)} s` : Math.ceil(P.hp) + '');
    $('dor').style.opacity = P.alive ? clamp((0.62 - P.hp / P.max) * 1.9, 0, 1) : 0.75;
    const a = arma(),
      w = W[a.id];
    if (P.alive || P.mech) {
      txt($('a-n'), P.mech ? '∞' : a.mag + '');
      txt($('a-r'), P.mech ? 'pressure' : a.res + '');
      $('a-b').style.setProperty('--v', (P.mech ? P.mech.t / 40 : a.mag / w.pente) * 100 + '%');
      $('arma').classList.toggle('mal', !P.mech && a.mag <= w.pente * 0.2);
      const k = a.id + P.gr + P.cls.g;
      if (this.armaT !== k) {
        this.armaT = k;
        $('nomearma').innerHTML = esc(w.nome) + (P.mech ? '' : `<span>${P.gr}× ${esc(GRAN[P.cls.g].nome)}</span>`);
      }
    }
    txt(
      $('recarga'),
      !P.alive || P.mech
        ? ''
        : P.rl > 0
          ? 'Reloading'
          : a.mag + a.res === 0
            ? 'Out of ammo'
            : a.mag <= w.pente * 0.2 && a.res > 0
              ? 'R to reload'
              : '',
    );
    $('recarga').classList.toggle('pisca', P.alive && !P.mech && P.rl <= 0 && a.mag <= w.pente * 0.2);
    this.reticulo(dt, w, a);
    this.mk = Math.max(0, (this.mk || 0) - dt);
    {
      const m = $('marca').style,
        u = this.mk / (this.mT || 1);
      m.opacity = clamp(this.mk * 8, 0, 1);
      m.transform = `scale(${((this.mh || 1) * (1 + 0.55 * u ** 3)).toFixed(3)})`;
    }
    if (this.pt > 0 && (this.pt -= dt) <= 0) {
      this.pl = [];
      $('pts').innerHTML = '';
    }
    if (this.av > 0 && (this.av -= dt) <= 0) $('aviso').innerHTML = '';
    this.cl = damp(this.cl || 0, 0, 3, dt);
    $('clarao').style.opacity = this.cl;
    for (const d of this.ds || []) {
      d.t -= dt;
      d.i.style.transform = `rotate(${((P.yaw - Math.atan2(-(d.p.x - P.pos.x), -(d.p.z - P.pos.z))) * 180) / PI}deg)`;
      d.i.style.opacity = clamp(d.t, 0, 1);
      if (d.t <= 0) d.i.remove();
    }
    if (this.ds) this.ds = this.ds.filter(d => d.t > 0);
    if (--sf <= 0) {
      sf = 4;
      this.radar();
      this.alvo();
    }
    this.series();
    if (this.mp) this.mapa(dt);
    $('aviso').style.opacity = 1 - P.ads * 0.75;
    const pl = !!keys.Tab && jog;
    if (pl !== this.pv) {
      this.pv = pl;
      $('placar').hidden = !pl;
      if (pl) $('pl-in').innerHTML = tabela();
    }
  },
  alvo() {
    let t = '';
    if (P.alive) {
      const e = camera.position,
        f = mirP(),
        R = rayActors(e, f, ray(e.x, e.y, e.z, f.x, f.y, f.z, 70), 0);
      if (R.a) t = R.a.nome;
      this.al = !!(R.a || R.e);
    }
    txt($('alvo'), t);
  },
  series() {
    const O = serOrd(),
      k = O.map(s => s + (P.pr[s] || 0)).join() + P.streak + P.cls.v;
    if (k === this.stK) return;
    this.stK = k;
    $('st').innerHTML = O.map((s, i) => {
      const n = custo(s),
        ok = P.pr[s] > 0;
      return `<div class="${ok ? 'ok' : ''}" data-s="${i}"><span class="tx">${ok ? `<span class="k">${i + 3}</span>` : `${Math.min(P.streak, n)}/${n}`}<span class="pips">${Array.from({length: n}, (_, j) => `<i class="${j < P.streak || ok ? 'on' : ''}"></i>`).join('')}</span></span><span class="ic">${icon(s)}</span></div>`;
    }).join('');
  },
  radar() {
    const c = this.rc || (this.rc = $('radar').firstChild.getContext('2d')),
      S = 316,
      K = 5.4,
      m = 14;
    c.save();
    c.fillStyle = '#121517';
    c.fillRect(0, 0, S, S);
    c.translate(S / 2, S / 2);
    c.rotate(P.yaw);
    c.scale(K / m, K / m);
    c.drawImage(mapImg, -(P.pos.x + HX) * m, -(P.pos.z + HZ) * m);
    c.restore();
    const cs = Math.cos(P.yaw),
      sn = Math.sin(P.yaw),
      pt = p => {
        const dx = p.x - P.pos.x,
          dz = p.z - P.pos.z;
        let x = (dx * cs - dz * sn) * K,
          y = (dx * sn + dz * cs) * K;
        const l = Math.hypot(x, y),
          R = S / 2 - 12;
        if (l > R) {
          x *= R / l;
          y *= R / l;
        }
        return [S / 2 + x, S / 2 + y];
      };
    c.strokeStyle = 'rgba(232,230,225,.1)';
    c.lineWidth = 2;
    for (const r of [52, 104]) {
      c.beginPath();
      c.arc(S / 2, S / 2, r, 0, TAU);
      c.stroke();
    }
    const uav = G.uav[0] > G.t;
    if (uav) {
      const a = (G.t * 2.4) % TAU,
        g = c.createConicGradient(a, S / 2, S / 2);
      g.addColorStop(0, 'rgba(232,230,225,0)');
      g.addColorStop(0.86, 'rgba(232,230,225,0)');
      g.addColorStop(1, 'rgba(232,230,225,.34)');
      c.fillStyle = g;
      c.fillRect(0, 0, S, S);
    }
    for (const e of G.ent)
      if (e.alive) {
        const [x, y] = pt(e.pos);
        c.fillStyle = e.team ? '#ff5236' : '#8fdcc8';
        c.fillRect(x - 6, y - 6, 12, 12);
        c.strokeStyle = '#111';
        c.strokeRect(x - 6, y - 6, 12, 12);
      }
    for (const a of A) {
      if (!a.alive || a === P) continue;
      if (a.team) {
        if (!(G.t - a.shown < 1.3) && !(uav && a.cls.v !== 'fuligem')) continue;
      }
      const [x, y] = pt(a.pos);
      c.fillStyle = a.team ? '#ff5236' : '#8fdcc8';
      c.strokeStyle = '#0c0e10';
      c.lineWidth = 2;
      c.beginPath();
      if (a.team) c.arc(x, y, 7.5, 0, TAU);
      else {
        const t = P.yaw - a.yaw;
        c.moveTo(x + Math.sin(t) * 11, y - Math.cos(t) * 11);
        c.lineTo(x + Math.sin(t + 2.4) * 9, y - Math.cos(t + 2.4) * 9);
        c.lineTo(x + Math.sin(t - 2.4) * 9, y - Math.cos(t - 2.4) * 9);
        c.closePath();
      }
      c.fill();
      c.stroke();
    }
    c.fillStyle = '#ffffff';
    c.strokeStyle = '#0c0e10';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(158, 143);
    c.lineTo(169, 170);
    c.lineTo(158, 164);
    c.lineTo(147, 170);
    c.closePath();
    c.stroke();
    c.fill();
  },
  // Retículo de quadril: cada família de arma tem o seu, sempre com a abertura real da dispersão.
  reticulo(dt, w, a) {
    const c = this.xc || (this.xc = $('mira').getContext('2d')),
      mv = Math.hypot(P.vel.x, P.vel.z),
      ab = w.hip * (P.cr ? 0.75 : 1) * (1 + mv * 0.09) * (P.ground ? 1 : 1.6) + P.bl,
      px = clamp(((ab / Math.tan((camera.fov * PI) / 360)) * innerHeight) / 2, 5, 96);
    this.px = damp(this.px || px, px, 22, dt);
    this.ra = damp(this.ra || 0, this.al ? 1 : 0, 16, dt);
    c.setTransform(2, 0, 0, 2, 260, 260);
    c.clearRect(-130, -130, 260, 260);
    const al =
      P.alive && !this.mp
        ? clamp(1 - P.ads * 2, 0, 1) * (P.sprint ? 0.3 : 1) * (P.tro >= 0 || P.gt > 0 || P.mt > 0 ? 0.4 : 1)
        : 0;
    const g = this.px,
      cor = this.al ? '#ff5236' : '#f2f3f3',
      L = [];
    const ln = (...p) => {
        for (let i = 0; i < p.length; i += 4)
          L.push(q => {
            q.moveTo(p[i], p[i + 1]);
            q.lineTo(p[i + 2], p[i + 3]);
          });
      },
      arc = (r, s, e) =>
        L.push(q => {
          q.moveTo(Math.cos(s) * r, Math.sin(s) * r);
          q.arc(0, 0, r, s, e);
        }),
      dot = r =>
        L.push(q => {
          q.moveTo(r, 0);
          q.arc(0, 0, r, 0, TAU);
        });
    let lw = 1.8;
    if (al > 0.01) {
      RETICULO[ARSENAL[a.id].reticulo]({g, ln, arc, dot});
      c.globalAlpha = al;
      c.lineCap = 'butt';
      for (const [st, w2] of [
        ['rgba(10,8,6,.75)', lw + 2.2],
        [cor, lw],
      ]) {
        c.strokeStyle = st;
        c.lineWidth = w2;
        c.beginPath();
        for (const f of L) f(c);
        c.stroke();
      }
      if (this.ra > 0.02) {
        c.globalAlpha = al * this.ra * 0.8;
        c.strokeStyle = '#ff5236';
        c.lineWidth = 1.4;
        const e = g + 20 - this.ra * 4;
        c.beginPath();
        for (let i = 0; i < 4; i++) {
          const r = PI / 4 + (i * PI) / 2;
          c.moveTo(Math.cos(r - 0.12) * e, Math.sin(r - 0.12) * e);
          c.arc(0, 0, e, r - 0.12, r + 0.12);
        }
        c.stroke();
      }
    }
    // anel de progresso da recarga, do giro da Gatling e da manivela do Magneto
    const pg =
      P.rl > 0
        ? w.um
          ? clamp(a.mag / w.pente, 0.02, 1)
          : P.rl
        : w.giro && P.giro > 0.02 && P.giro < 0.98
          ? P.giro
          : w.manivela && a.mag > 0 && a.cg > 0 && a.cg < 1
            ? a.cg
            : 0;
    if (pg && P.alive) {
      c.globalAlpha = 0.9;
      c.lineWidth = 6;
      c.strokeStyle = 'rgba(10,8,6,.55)';
      c.beginPath();
      c.arc(0, 0, 38, 0, TAU);
      c.stroke();
      c.lineWidth = 2.6;
      c.strokeStyle = '#f2f3f3';
      c.beginPath();
      c.arc(0, 0, 38, -PI / 2, -PI / 2 + TAU * pg);
      c.stroke();
    }
    c.globalAlpha = 1;
  },
  mapa(dt) {
    const m = this.mp,
      k = ((HX * 2) / ($('alvos').querySelector('canvas').clientWidth || 900)) * clamp(opt.sens, 0.5, 2) * 1.15,
      kv = 27 * dt;
    m.x = clamp(
      m.x + mouse.dx * k + ((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0)) * kv,
      -39,
      39,
    );
    m.z = clamp(
      m.z + mouse.dy * k + ((keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0)) * kv,
      -25,
      25,
    );
    mouse.dx = mouse.dy = 0;
    const cn = $('alvos').querySelector('canvas'),
      c = cn.getContext('2d'),
      w = cn.width,
      h = cn.height,
      T = (x, z) => [((x + HX) / HX / 2) * w, ((z + HZ) / HZ / 2) * h];
    c.drawImage(mapImg, 0, 0, w, h);
    for (const a of A)
      if (a.alive && (!a.team || a.cls.v !== 'fuligem')) {
        const [x, y] = T(a.pos.x, a.pos.z);
        c.fillStyle = a === P ? '#ffffff' : a.team ? '#ff5236' : '#8fdcc8';
        c.strokeStyle = '#111';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(x, y, 9, 0, TAU);
        c.stroke();
        c.fill();
      }
    const alv = (x, z, s, n) => {
      const [X, Y] = T(x, z),
        R = (7 / HX / 2) * w;
      c.beginPath();
      c.arc(X, Y, R, 0, TAU);
      c.fillStyle = n ? 'rgba(255,90,54,.28)' : 'rgba(255,255,255,.12)';
      c.fill();
      for (const [q, e] of [
        ['rgba(0,0,0,.6)', 7],
        [s, 3.5],
      ]) {
        c.strokeStyle = q;
        c.lineWidth = e;
        c.beginPath();
        if (n) c.arc(X, Y, R, 0, TAU);
        else
          for (let i = 0; i < 4; i++) {
            const a = (i * PI) / 2 + G.t * 0.9;
            c.moveTo(X + Math.cos(a) * R, Y + Math.sin(a) * R);
            c.arc(X, Y, R, a, a + 1.1);
          }
        if (!n) {
          c.moveTo(X - 26, Y);
          c.lineTo(X - 7, Y);
          c.moveTo(X + 7, Y);
          c.lineTo(X + 26, Y);
          c.moveTo(X, Y - 26);
          c.lineTo(X, Y - 7);
          c.moveTo(X, Y + 7);
          c.lineTo(X, Y + 26);
        }
        c.stroke();
      }
      if (n) {
        c.fillStyle = '#fff';
        c.font = '400 52px "League Gothic","Arial Narrow",sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(n, X, Y + 2);
      }
    };
    m.L.forEach((l, i) => alv(l.x, l.z, '#ff5236', String(i + 1)));
    alv(m.x, m.z, '#fff');
  },
};
function tabela(menu) {
  const C = menu ? ['Nome', 'Pontos', 'Abates', 'Mortes', 'Assist.'] : ['Name', 'Score', 'Kills', 'Deaths', 'Assists'];
  return [0, 1]
    .map(
      t =>
        `<div class="eq ${t ? 'ti' : 'ta'}"><span>${t ? 'Soot Order' : 'Brass Guild'}</span><span>${G.pts[t]}</span></div><table><thead><tr>${C.map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>${A.filter(
          a => a.team === t,
        )
          .sort((a, b) => b.sc - a.sc)
          .map(
            a =>
              `<tr class="${a.isP ? 'eu' : ''}"><td>${esc(a.nome)}</td><td>${a.sc}</td><td>${a.k}</td><td>${a.d}</td><td>${a.as}</td></tr>`,
          )
          .join('')}</tbody></table>`,
    )
    .join('');
}

/* ═════════ Menu e opções ═════════ */
const OPT0 = {
  cls: 0,
  ser: ['coruja', 'morteiro', 'zepelim'],
  dif: 1,
  lim: 50,
  sens: 1,
  fov: 78,
  vol: 0.7,
  q: 'auto',
  sensM: 1,
  alt: 0,
  cor: 'brasa',
  ass: '0',
  xp: 0,
};
let opt = {...OPT0},
  classes = CLS_PADRAO.map(c => ({...c})),
  q = {msaa: 4, bloom: true, sm: 2048, pr: 1.5, n: 2};
try {
  const s = JSON.parse(localStorage.getItem('vapor-chumbo') || 'null');
  if (s) {
    opt = {...OPT0, ...s.opt};
    opt.ser = (opt.ser || []).filter(k => SER[k]).slice(0, 3);
    s.classes.forEach((c, i) => {
      if (classes[i] && PRIM.includes(c.p) && SEC.includes(c.s) && GRAN[c.g] && VANT[c.v])
        Object.assign(classes[i], {p: c.p, s: c.s, g: c.g, v: c.v, m: miraDe(c.p, c.m)});
    });
    if (!classes[opt.cls]) opt.cls = 0;
    if (!CORES[opt.cor]) opt.cor = 'brasa';
    if (opt.ass !== '1') opt.ass = '0';
  }
} catch {
  /* sem armazenamento: usa o padrão */
}
const salva = () => {
  try {
    localStorage.setItem('vapor-chumbo', JSON.stringify({opt, classes}));
  } catch {
    /* idem */
  }
};
for (const c of classes) c.m = miraDe(c.p, c.m);
corRet.value.set(CORES[opt.cor]);
const SLOTS = [
  ['p', 'Arma principal', W, PRIM],
  ['m', 'Mira', MIRA, c => MIRAS_DE[c.p]],
  ['s', 'Arma secundária', W, SEC],
  ['g', 'Arremesso', GRAN, Object.keys(GRAN)],
  ['v', 'Vantagem', VANT, Object.keys(VANT)],
];
let verSec = false;
const PAT = [
  'Aprendiz',
  'Foguista',
  'Rebitador',
  'Maquinista',
  'Mestre de caldeira',
  'Engenheiro-chefe',
  'Barão do vapor',
  'Lenda de latão',
];
function menuUI() {
  const c = classes[opt.cls];
  $('lista').innerHTML = classes
    .map((k, i) => `<button data-c="${i}" aria-pressed="${i === opt.cls}">${esc(k.nome)}</button>`)
    .join('');
  $('slots').innerHTML = SLOTS.map(([k, r, T, L]) =>
    k === 'p' || k === 's'
      ? `<h2>${r}</h2><div class="grade">${L.map(i => `<button data-k="${k}" data-i="${i}" aria-pressed="${c[k] === i}"><img src="${ICO[i]}" alt=""><b>${esc(W[i].nome)}</b></button>`).join('')}</div>`
      : `<div class="linha"><button data-k="${k}" data-d="-1" aria-label="${r}: anterior">‹</button><div${k === 'm' ? ' class="mini"' : ''}><div><small>${r}</small><b>${esc(T[c[k]].nome)}</b><span>${esc(T[c[k]].tipo || T[c[k]].d)}</span></div>${k === 'm' ? `<img src="${miniRet(c.m)}" alt="">` : ''}</div><button data-k="${k}" data-d="1" aria-label="${r}: próxima">›</button></div>`,
  ).join('');
  const w = W[verSec ? c.s : c.p];
  $('barras').innerHTML = ['Dano', 'Cadência', 'Alcance', 'Agilidade']
    .map((n, i) => `<span>${n}</span><i style="--v:${w.eq[i]}%"></i>`)
    .join('');
  $('f-nome').textContent = w.nome;
  $('f-tipo').textContent = w.tipo;
  $('series').innerHTML = Object.keys(SER)
    .map(
      k =>
        `<button data-k="${k}" aria-pressed="${opt.ser.includes(k)}">${icon(k)}<span><b>${SER[k].nome}</b>${SER[k].n} abates. ${SER[k].d}</span></button>`,
    )
    .join('');
  const n = Math.floor(Math.sqrt(opt.xp / 400)),
    a = n * n * 400,
    b = (n + 1) ** 2 * 400;
  $('patente').innerHTML =
    `<b>Nível ${n + 1}, ${PAT[Math.min(PAT.length - 1, (n / 3) | 0)]}</b><br>${b - opt.xp} pontos para o próximo nível<i style="--v:${((opt.xp - a) / (b - a)) * 100}%"></i>`;
  view(verSec ? c.s : c.p, verSec ? 'ferro' : c.m);
}
$('lista').onclick = e => {
  const b = e.target.closest('button');
  if (b) {
    opt.cls = +b.dataset.c;
    verSec = false;
    menuUI();
    salva();
  }
};
$('slots').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const c = classes[opt.cls];
  let [k, , , L] = SLOTS.find(s => s[0] === b.dataset.k);
  if (typeof L === 'function') L = L(c);
  if (b.dataset.i) {
    c[k] = b.dataset.i;
    if (k === 'p') c.m = MIRAS_DE[c.p][0];
    verSec = k === 's';
    menuUI();
    salva();
    $('slots').querySelector(`[data-i="${b.dataset.i}"]`).focus({preventScroll: true});
    return;
  }
  c[k] = L[(L.indexOf(c[k]) + +b.dataset.d + L.length) % L.length];
  verSec = false;
  menuUI();
  salva();
  const f = $('slots').querySelector(`[data-k="${k}"][data-d="${b.dataset.d}"]`);
  if (f) f.focus({preventScroll: true});
};
$('series').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.k;
  if (opt.ser.includes(k)) {
    if (opt.ser.length > 1) opt.ser = opt.ser.filter(x => x !== k);
  } else {
    opt.ser.push(k);
    if (opt.ser.length > 3) opt.ser.shift();
  }
  menuUI();
  salva();
};
$('abas').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  for (const t of $('abas').children) {
    const on = t === b;
    t.setAttribute('aria-selected', on);
    $('aba-' + t.dataset.a).hidden = !on;
  }
};
for (const [id, k, f] of [
  ['o-dif', 'dif', Number],
  ['o-lim', 'lim', Number],
  ['o-sens', 'sens', Number],
  ['o-fov', 'fov', Number],
  ['o-sensm', 'sensM', Number],
  ['o-alt', 'alt', Number],
  ['o-cor', 'cor', String],
  ['o-ass', 'ass', String],
  ['o-vol', 'vol', Number],
  ['o-q', 'q', String],
]) {
  $(id).value = opt[k];
  $(id).oninput = () => {
    opt[k] = f($(id).value);
    if (k === 'vol' && master) master.gain.value = opt.vol;
    if (k === 'q') qualidade();
    if (k === 'cor') {
      corRet.value.set(CORES[opt.cor]);
      menuUI();
    }
    salva();
  };
}
