/* ═════════ Menu de desenvolvedor ═════════ */
// F2 abre de qualquer tela. Só empurra o estado do jogo: nada daqui é salvo, e a partida deixa de valer experiência.
const DEV0 = {
  imortal: 0,
  fantasma: 0,
  muni: 'normal',
  prontas: 0,
  bots: 'normal',
  semFim: 0,
  ts: 1,
  cam: 'jogador',
  noAr: 0,
  mirando: 0,
  modelos: 'novos',
  som: 'gravado',
  somLonge: 0,
  visao: 'normal',
  arte: 1,
  clima: 'sombrio',
  detalhe: 1,
  luz: 1,
  sombra: 1,
  nevoa: 1,
  brilho: 1,
  raios: 1,
  expo: 1.6,
  medidor: 1,
  semHud: 0,
  semArma: 0,
  caixas: 0,
  rotas: 0,
  quem: 'todos',
  time: 0,
  armaV: 'classe',
  anim: 'parado',
  gira: 0,
  lod: 'auto',
  lugar: 'patio',
  foco: 'corpo',
};
const DEV = {
  ...DEV0,
  aberto: false,
  oculto: false,
  aba: 'armas',
  k: {},
  dx: 0,
  dy: 0,
  arr: 0,
  L: [],
  fora: false,
  cp: V3(),
  cy: 0,
  cpi: 0,
  cv: 1,
  oy: 0,
  op: 0.08,
  od: 6,
  oh: 1,
  dq: 6,
  hq: 1,
  ar: [0.12, 1.25, 1],
  um: 0,
  esc: [],
  md: {t: 1, n: 0, cpu: 0},
};
const LUGARES = {
  patio: {nome: 'Pátio, no sol', p: [-7, 13.2], yaw: PI / 2, dist: 1.05},
  sombra: {nome: 'Base, na sombra', p: [-36.3, 0], yaw: PI, dist: 1.05},
};
const FOCO = {corpo: [0.96, 3.3], rosto: [1.62, 1.05], arma: [1.32, 1.7], pernas: [0.5, 1.9]};
const ANIMS = {
    parado: 'Parado',
    andar: 'Andar',
    correr: 'Correr',
    disparar: 'Disparada',
    lado: 'De lado',
    costado: 'De costas',
    curva: 'Em curva',
    agachar: 'Agachar',
    rastejar: 'Andar agachado',
    pular: 'Pular',
    mirar: 'Mirar',
    atirar: 'Atirar',
    atingido: 'Ser atingido',
    recarregar: 'Recarregar',
    arremessar: 'Arremessar',
    costas: 'Cair de costas',
    frente: 'Cair de frente',
    esquerda: 'Tombar à esquerda',
    direita: 'Tombar à direita',
    joelhos: 'Cair de joelhos',
    explosao: 'Explosão',
  },
  QUEDA = {
    costas: 'morre_tras',
    frente: 'morre_frente',
    esquerda: 'morre_esq',
    direita: 'morre_dir',
    joelhos: 'morre_joelhos',
    explosao: 'morre_voo',
  };
const PONTOS = {
  caldeira: ['Caldeira central', 0, 10.4, 0],
  locomotiva: ['Locomotiva', 1.5, 13.2, PI - 0.35],
  fundicao: ['North Foundry', 0, -13.4, 0],
  passarela: ['Passarela', -13, 0, -PI / 2, 5],
  galpao: ['Pump House', -21.6, 4.2, 0.75],
  relogio: ['Torre do relógio', -9, 15.4, -0.16],
  guilda: ['Base do Brass Guild', -36, 5, -PI / 2 - 0.25],
  fuligem: ['Base do Soot Order', 36, 5, PI / 2 + 0.25],
};
const nTri = g => ((g.index ? g.index.count : g.attributes.position.count) / 3) | 0,
  mil = n => n.toLocaleString('pt-BR');

/* Estado e entrada */
DEV.pronto = () => !$('jogar').disabled;
DEV.protege = () => DEV.imortal || DEV.aberto || DEV.cam !== 'jogador';
DEV.abre = () => {
  if (DEV.aberto || !DEV.pronto() || G.estado === 'acaba') return;
  const E = G.estado,
    novo = E === 'menu' || E === 'fim';
  DEV.aberto = true;
  DEV.oculto = false;
  if (novo) {
    comeca();
    Object.assign(DEV, {imortal: 1, muni: 'reserva', bots: 'mansos', semFim: 1});
    hud.avisa('Sala de testes', 'Os autômatos não atiram e a partida não acaba');
  } else if (E === 'pausa') {
    G.estado = 'jogo';
    $('pausa').hidden = true;
  }
  G.dev = true;
  hud.mira(false);
  if (document.pointerLockElement) document.exitPointerLock();
  DEV.soltaTudo();
  $('dev').hidden = false;
  if (DEV.aba === 'soldados' && DEV.cam === 'jogador') DEV.camera('vitrine');
  DEV.pinta();
  $('dev').querySelector('[aria-selected=true]').focus({preventScroll: true});
};
DEV.fecha = () => {
  if (!DEV.aberto) return;
  DEV.aberto = false;
  $('dev').hidden = true;
  DEV.soltaTudo();
  DEV.mirando = 0;
  DEV.poeNoAr(0);
  if (DEV.cam === 'vitrine') DEV.camera('jogador');
  if (!DEV.ts && DEV.cam === 'jogador') DEV.ts = 1;
  DEV.classes();
  if (G.estado === 'jogo') prende();
};
DEV.soltaTudo = () => {
  for (const k in keys) keys[k] = 0;
  for (const k in DEV.k) DEV.k[k] = 0;
  mouse.l = mouse.r = DEV.arr = DEV.dx = DEV.dy = 0;
};
DEV.limpa = () => {
  DEV.desmonta();
  DEV.cam = 'jogador';
  DEV.fora = false;
  camera.clearViewOffset();
  DEV.classes();
};
DEV.zera = () => {
  Object.assign(DEV, DEV0);
  DEV.aberto = false;
  $('dev').hidden = true;
  DEV.limpa();
  DEV.poeNoAr(0);
  DEV.imagem();
  DEV.veste();
  DEV.linhas();
};
DEV.classes = () => {
  document.body.classList.toggle('semhud', !!(DEV.semHud || DEV.cam !== 'jogador'));
  document.body.classList.toggle('comdev', DEV.aberto && !DEV.oculto);
  $('dev').classList.toggle('oculto', DEV.oculto);
};
DEV.tecla = e => {
  const c = e.code;
  if (c === 'F2' || c === 'Backquote') {
    if (!e.repeat && DEV.pronto()) {
      DEV.aberto ? DEV.fecha() : DEV.abre();
    }
    e.preventDefault();
    return true;
  }
  if (G.estado !== 'jogo' || (!DEV.aberto && DEV.cam === 'jogador')) return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return true;
  if (c === 'Escape') {
    e.preventDefault();
    if (DEV.aberto) DEV.fecha();
    else DEV.abre();
    return true;
  }
  if (
    e.target.closest &&
    e.target.closest('#dev') &&
    (/^(Tab|Space|Enter|Arrow|Home|End|Page)/.test(c) || e.target.tagName === 'SELECT')
  )
    return true;
  if (c === 'KeyH' && DEV.aberto) {
    if (!e.repeat) {
      DEV.oculto = !DEV.oculto;
      DEV.classes();
    }
    return true;
  }
  if (c === 'KeyP') return true;
  if (DEV.cam === 'jogador') return false;
  if (/^(Space|Arrow|Tab)/.test(c)) e.preventDefault();
  DEV.k[c] = 1;
  return true;
};
DEV.move = e => {
  if (G.estado !== 'jogo' || (!DEV.aberto && DEV.cam === 'jogador')) return false;
  if (DEV.aberto && hud.mp) return false;
  if ((!DEV.aberto || DEV.arr) && Math.abs(e.movementX) < 500 && Math.abs(e.movementY) < 500) {
    if (DEV.cam === 'jogador' && !DEV.noAr) {
      mouse.dx -= e.movementX * 1.6;
      mouse.dy -= e.movementY * 1.6;
    } else {
      const g = DEV.arr && DEV.cam === 'livre' ? -1.6 : 1;
      DEV.dx += e.movementX * g;
      DEV.dy += e.movementY * g;
    }
  }
  return true;
};
DEV.clique = e => {
  if (G.estado !== 'jogo') return false;
  if (DEV.aberto) {
    if (e.target.id === 'c') DEV.arr = 1;
    return true;
  }
  if (DEV.cam !== 'jogador') {
    if (!document.pointerLockElement && !solto) prende();
    return true;
  }
  return false;
};
DEV.roda = e => {
  if (G.estado !== 'jogo' || (!DEV.aberto && DEV.cam === 'jogador')) return false;
  if (e.target.closest('#dev')) return true;
  const s = Math.sign(e.deltaY);
  if (DEV.cam === 'vitrine') DEV.dq = clamp(DEV.dq * (1 + s * 0.12), 0.55, 12);
  else if (DEV.cam === 'livre') {
    DEV.cv = clamp(DEV.cv * (1 - s * 0.18), 0.15, 6);
  } else if (DEV.noAr) DEV.ar[2] = clamp(DEV.ar[2] * (1 - s * 0.1), 0.5, 3);
  return true;
};

/* Câmeras: a do jogador, a livre (funciona com o tempo parado) e a da vitrine, que orbita os modelos */
DEV.camera = m => {
  if (m === DEV.cam) return;
  const de = DEV.cam;
  if (de === 'vitrine') {
    DEV.desmonta();
    camera.clearViewOffset();
  }
  if (m !== 'jogador') {
    DEV.poeNoAr(0);
    DEV.mirando = 0;
    mouse.r = mouse.l = 0;
    P.ads = 0;
    hud.mira(false);
    hud.tele(false);
  }
  if (m === 'livre') {
    DEV.cp.copy(camera.position);
    DEV.cy = camera.rotation.y;
    DEV.cpi = camera.rotation.x;
  }
  if (m === 'jogador' && !DEV.ts) DEV.ts = 1;
  DEV.cam = m;
  if (m === 'vitrine') {
    DEV.oy = LUGARES[DEV.lugar].yaw;
    DEV.op = 0.06;
    DEV.monta();
  }
  DEV.ajustaBots();
  DEV.classes();
};
DEV.antes = dt => {
  if (DEV.mirando) mouse.r = 1;
  const k = DEV.k,
    x = DEV.dx,
    y = DEV.dy;
  DEV.dx = DEV.dy = 0;
  if (DEV.cam === 'livre') {
    DEV.cy -= x * 0.0023;
    DEV.cpi = clamp(DEV.cpi - y * 0.0023, -1.55, 1.55);
    const f = dirOf(DEV.cy, DEV.cpi),
      v = 7 * DEV.cv * (k.ShiftLeft || k.ShiftRight ? 3 : 1) * dt,
      a = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0),
      l = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0),
      u = (k.KeyE || k.Space ? 1 : 0) - (k.KeyQ || k.KeyC ? 1 : 0);
    DEV.cp.addScaledVector(f, a * v);
    DEV.cp.x += Math.cos(DEV.cy) * l * v;
    DEV.cp.z -= Math.sin(DEV.cy) * l * v;
    DEV.cp.y = clamp(DEV.cp.y + u * v, 0.15, 60);
  } else if (DEV.cam === 'vitrine') {
    DEV.oy -= x * 0.007;
    DEV.op = clamp(DEV.op + y * 0.005, -0.25, 1.35);
    DEV.od = damp(DEV.od, DEV.dq, 9, dt);
    DEV.oh = damp(DEV.oh, DEV.hq, 9, dt);
  } else if (DEV.noAr) {
    DEV.ar[1] += x * 0.008;
    DEV.ar[0] = clamp(DEV.ar[0] + y * 0.008, -1.3, 1.3);
  }
  if (DEV.rotas) DEV.desenhaRotas();
};
// Roda logo depois do jogador, para o resto do passo (detalhe dos modelos, som, cenário) já usar esta câmera.
DEV.poe = () => {
  if (DEV.cam === 'jogador') {
    if (DEV.noAr && P.alive && !P.mech) armaNoAr(vm.cur, DEV.ar[0], DEV.ar[1], DEV.ar[2]);
    else if (DEV.semArma) vm.root.visible = vmFlash.visible = false;
    return;
  }
  vm.root.visible = vmFlash.visible = wrG.visible = arrG.visible = false;
  vmL.intensity = 0;
  let fv = opt.fov;
  if (DEV.cam === 'livre') {
    camera.position.copy(DEV.cp);
    camera.rotation.set(DEV.cpi, DEV.cy, 0);
  } else {
    const c = DEV.centro,
      d = dirOf(DEV.oy, 0),
      h = Math.cos(DEV.op);
    fv = 40;
    camera.position.set(
      c.x + d.x * h * DEV.od,
      Math.max(c.y + 0.12, c.y + DEV.oh + Math.sin(DEV.op) * DEV.od),
      c.z + d.z * h * DEV.od,
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(c.x, c.y + DEV.oh, c.z);
    const w = innerWidth,
      x = DEV.aberto && !DEV.oculto ? clamp(w * 0.33, 390, 430) / 2 : 0;
    if (
      !camera.view ||
      !camera.view.enabled ||
      camera.view.offsetX !== -x ||
      camera.view.fullWidth !== w ||
      camera.view.fullHeight !== innerHeight
    )
      camera.setViewOffset(w, innerHeight, -x, 0, w, innerHeight);
  }
  if (camera.fov !== fv) {
    camera.fov = fv;
    camera.updateProjectionMatrix();
  }
};
DEV.tempo = dt => {
  if (DEV.um) {
    DEV.um = 0;
    return 1 / 60 / dt;
  }
  return DEV.ts;
};

/* Vitrine dos soldados */
DEV.desmonta = () => {
  for (const a of DEV.L) {
    scene.remove(a.man.root, a.man.gun);
    a.man.pele.skeleton.dispose();
  }
  DEV.L = [];
};
DEV.monta = () => {
  DEV.desmonta();
  const L = CLS_PADRAO.filter(c => DEV.quem === 'todos' || DEV.quem === c.hat),
    g = LUGARES[DEV.lugar],
    [x0, z0] = g.p,
    rx = Math.cos(g.yaw),
    rz = -Math.sin(g.yaw),
    chao = (x, z) => 1.6 - ray(x, 1.6, z, 0, -1, 0, 9);
  DEV.centro = V3(x0, chao(x0, z0), z0);
  DEV.L = L.map((c, i) => {
    const a = new Actor(c.nome, DEV.time),
      o = ((L.length - 1) / 2 - i) * g.dist,
      x = x0 + rx * o,
      z = z0 + rz * o;
    a.id = i * 3;
    a.cls = {...c};
    a.wid = DEV.armaV === 'classe' ? c.p : DEV.armaV;
    a.base = V3(x, chao(x, z), z);
    a.pos.copy(a.base);
    a.yaw = g.yaw;
    a.alive = true;
    a.ta = 0;
    a.man = new Man(a);
    if (a.man.tag) {
      scene.remove(a.man.tag);
      a.man.tag = null;
    }
    a.man.dress();
    return a;
  });
  DEV.enquadra();
};
DEV.enquadra = () => {
  if (DEV.quem === 'todos') {
    DEV.dq = 8.6;
    DEV.hq = 1;
  } else [DEV.hq, DEV.dq] = FOCO[DEV.foco];
  if (DEV.cam !== 'vitrine') {
    DEV.od = DEV.dq;
    DEV.oh = DEV.hq;
  }
};
DEV.anima = (a, dt) => {
  const n = DEV.anim,
    m = a.man,
    q = QUEDA[n],
    f = dirOf(a.yaw, 0);
  a.ta += dt;
  if (DEV.gira && !m.cai) a.yaw += dt * 0.6;
  a.vel.set(0, 0, 0);
  a.pitch = a.land = 0;
  a.sprint = false;
  a.cr = n === 'agachar' || n === 'rastejar';
  a.ground = true;
  a.vis = ['mirar', 'atirar', 'lado', 'costado', 'rastejar', 'atingido'].includes(n);
  a.pos.copy(a.base);
  if (q !== undefined) {
    if (!m.cai) {
      if (a.ta > 0.7) {
        const k = QUEDAS[q],
          c = Math.cos(a.yaw),
          s = Math.sin(a.yaw),
          v = q === 'morre_joelhos' ? -1 : 1;
        DEV.queda = q;
        m.die(V3((k.x * c + k.z * s) * v, 0, (-k.x * s + k.z * c) * v), q === 'morre_voo');
        DEV.queda = null;
      }
    } else if (m.dt > 3.8) {
      a.ta = 0;
      m.dress();
    }
  } else if (m.cai) {
    m.dress();
    a.ta = 0;
  }
  const k = Math.sin(a.ta * 1.6) > 0 ? 1 : -1,
    anda = (v, x = 0) => {
      const c = Math.cos(a.yaw),
        s = Math.sin(a.yaw);
      a.va = a.va || V3();
      a.va.x = damp(a.va.x, x, 10, dt);
      a.va.z = damp(a.va.z, v, 10, dt);
      a.vel.set(a.va.x * c - a.va.z * s, 0, -a.va.x * s - a.va.z * c);
    }; // a esteira: o chão é que passa por baixo
  if (n === 'andar') anda(1.9);
  else if (n === 'correr') anda(4.3);
  else if (n === 'disparar') {
    anda(6);
    a.sprint = true;
  } else if (n === 'curva') {
    anda(6);
    a.sprint = true;
    if (!DEV.gira) a.yaw += dt * Math.sin(a.ta * 0.9) * 2.6;
  } else if (n === 'lado') anda(0, 2.9 * k);
  else if (n === 'costado') anda(-2.9);
  else if (n === 'rastejar') anda(1.5);
  else if (a.va && a.va.length() > 0.05) anda(0);
  m.esteira = a.vel;
  if (n === 'atingido') {
    a.th = (a.th || 0) - dt;
    if (a.th <= 0) {
      a.th = 1.1;
      a.nh = (a.nh || 0) + 1;
      const u = a.yaw + a.nh * 1.6;
      m.flinch(V3(Math.sin(u), 0, Math.cos(u)), 0.9);
    }
  } else if (n === 'mirar') a.pitch = Math.sin(a.ta * 1.1) * 0.6;
  if (n === 'recarregar') {
    const u = (a.ta % 2.9) / 2.2;
    a.rl = u < 1 ? Math.max(0.001, u) : 0;
  } else a.rl = 0;
  if (n === 'arremessar') {
    if (!(a.arr > 0) && a.ta > 1.5) {
      a.arr = 0.001;
      a.ta = 0;
    }
  } else a.arr = 0;
  if (n === 'pular') {
    const u = a.ta % 1.7;
    if (u < 0.9) {
      a.pos.y += 7 * u - 7.78 * u * u;
      a.ground = false;
      a.voou = 1;
    } else if (a.voou) {
      a.voou = 0;
      a.land = 6;
    }
  }
  if (n === 'atirar') {
    const w = W[a.wid];
    a.cd = (a.cd || 0) - dt;
    if (a.cd <= 0) {
      a.cd = Math.max(60 / w.rpm, 0.09);
      m.rec = 1;
      const p = m.muzzle(_mz);
      PA.emit(p.x, p.y, p.z, 0, 0, 0, 0.06, 0.5, 0.7, w.cor || 0xffb050, 3);
      if (DEV.L.length === 1) snd(w.som, p.clone(), 0.4);
    }
  }
  m.step(dt);
};

/* Autômatos */
DEV.ajustaBots = () => {
  const f = DEV.bots === 'fora' || DEV.cam === 'vitrine';
  if (f === DEV.fora) return;
  DEV.fora = f;
  for (const b of A)
    if (!b.isP) {
      if (f) {
        b.alive = false;
        b.man.root.visible = b.man.gun.visible = false;
        if (b.man.tag) b.man.tag.visible = false;
      } else {
        b.man.gun.visible = true;
        nasceBot(b, true);
      }
    }
};
DEV.passo = dt => {
  if (DEV.semFim) G.resta += dt;
  if (!P) return;
  if (P.alive && !P.mech && P.arm) {
    if (DEV.muni !== 'normal') {
      P.gr = 2;
      for (const a of P.arm) {
        a.res = Math.max(a.res, W[a.id].res);
        if (DEV.muni === 'pente' && P.rl <= 0) a.mag = W[a.id].pente;
      }
    }
  }
  if (DEV.prontas) for (const k of opt.ser) P.pr[k] = Math.max(1, P.pr[k] || 0);
  for (const a of DEV.L) DEV.anima(a, dt);
};

/* Armas */
DEV.arma = (id, mira) => {
  if (!P.alive) nasceP();
  if (P.mech) sairColosso();
  DEV.camera('jogador');
  const s = SEC.includes(id) ? 1 : 0;
  if (!s) {
    P.cls.p = id;
    P.cls.m = miraDe(id, mira || P.cls.m);
  }
  P.arm[s] = {id, mag: W[id].pente, res: W[id].res};
  P.cur = s;
  P.wid = id;
  Object.assign(P, {tro: -1, rl: 0, sw: 0.42, giro: 0, zm: 0, mt: 0, gt: 0, ads: 0});
  vm.ins = vm.cic = vm.mn = 0;
  vm.bk = -1;
  verP();
  vm.amp = vm.cur.pip ? vm.cur.pip[0] : 1;
  hud.armaT = '';
  for (const k of [id, 'miras']) {
    const m = MODELO[k];
    if (m && m.p && !m.mat)
      m.p.then(() => {
        if (DEV.aberto && DEV.aba === 'armas') DEV.pinta();
      });
  }
};
DEV.poeNoAr = v => {
  if (DEV.noAr && !v) {
    vm.root.scale.setScalar(1);
    if (vm.cur) maosVis(vm.cur, true);
  }
  DEV.noAr = v;
  DEV.ar = [0.12, 1.25, 1];
};
DEV.veste = () => {
  for (const k in vm.views) vesteArma(vm.views[k]);
  for (const a of A.concat(DEV.L)) if (a.man) a.man.n = -1;
};

/* Imagem */
DEV.imagem = () => {
  if (arteU.aOn.value !== +DEV.arte) ligaUni('aOn', +DEV.arte);
  if (arteU.dOn.value !== +DEV.detalhe) ligaUni('dOn', +DEV.detalhe);
  ligaClima(DEV.arte && DEV.clima === 'sombrio' ? 1 : 0);
  sun.shadow.intensity = DEV.sombra;
  scene.fog.density = DEV.nevoa ? CLIMA.den : 0;
  if (luzAr) {
    luzU.luzOn.value = DEV.luz;
    hemi.intensity = DEV.luz ? 0 : CLIMA.hemiI;
    molL.intensity = DEV.luz ? CLIMA.mol : CLIMA.mol * 1.9;
  }
  if (DEV.vis !== DEV.visao) DEV.poeVisao(DEV.visao);
};
const VISOES = {};
DEV.vis = 'normal';
DEV.poeVisao = v => {
  DEV.vis = v;
  for (const [o, m] of DEV.esc) o.layers.mask = m;
  DEV.esc = [];
  scene.overrideMaterial = vmScene.overrideMaterial = null;
  scene.background = null;
  if (v === 'normal') return;
  const mat = v =>
    VISOES[v] ||
    (VISOES[v] = (() => {
      if (v === 'relevo') return new THREE.MeshNormalMaterial();
      if (v === 'arame') return new THREE.MeshBasicMaterial({color: 0xdba84c, wireframe: true, fog: false});
      const m = new THREE.MeshStandardMaterial({color: 0x8d877c, roughness: 0.82});
      if (v === 'argilaVm') return m;
      m.onBeforeCompile = s => ligaLuz(s, 0);
      m.customProgramCacheKey = () => 'argila';
      return m;
    })());
  scene.background = new THREE.Color(v === 'argila' ? 0x3a4145 : 0x14171a);
  for (const s of [scene, vmScene]) {
    s.traverse(o => {
      if (o === sky || o.isPoints || o.isSprite || (o.material && o.material.transparent)) {
        DEV.esc.push([o, o.layers.mask]);
        o.layers.mask = 0;
      }
    });
    s.overrideMaterial = mat(v === 'argila' && s === vmScene ? 'argilaVm' : v);
  }
};
// Caixas de colisão e rotas dos autômatos, desenhadas por cima do cenário.
DEV.linhas = () => {
  if (DEV.caixas && !DEV.cxG) {
    const v = [],
      l = (a, b) => v.push(...a, ...b);
    for (const c of COL)
      if (c.k === 'b') {
        const X = [c.x0, c.x1],
          Y = [c.y0, c.y1],
          Z = [c.z0, c.z1];
        for (const i of [0, 1])
          for (const j of [0, 1]) {
            l([X[0], Y[i], Z[j]], [X[1], Y[i], Z[j]]);
            l([X[i], Y[0], Z[j]], [X[i], Y[1], Z[j]]);
            l([X[i], Y[j], Z[0]], [X[i], Y[j], Z[1]]);
          }
      } else
        for (let i = 0; i < 12; i++) {
          const p = k => [c.x + Math.cos((k / 12) * TAU) * c.r, c.z + Math.sin((k / 12) * TAU) * c.r],
            [a, b] = p(i),
            [d, e] = p(i + 1);
          for (const y of [c.y0, c.y1]) l([a, y, b], [d, y, e]);
          if (i % 3 === 0) l([a, c.y0, b], [a, c.y1, b]);
        }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    DEV.cxG = new THREE.LineSegments(g, new THREE.LineBasicMaterial({color: 0x8fdcc8, fog: false, toneMapped: false}));
    DEV.cxG.frustumCulled = false;
    scene.add(DEV.cxG);
  }
  if (DEV.rotas && !DEV.rtG) {
    const g = new THREE.BufferGeometry(),
      n = OKN.length,
      p = new Float32Array(n * 3);
    OKN.forEach((k, i) => {
      p[i * 3] = NAV[k].x;
      p[i * 3 + 1] = NAV[k].y + 0.06;
      p[i * 3 + 2] = NAV[k].z;
    });
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const r = new THREE.BufferGeometry();
    r.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6 * 1600), 3).setUsage(35048));
    DEV.rtG = new THREE.Points(g, new THREE.PointsMaterial({color: 0xe8e6e1, size: 0.09, fog: false}));
    DEV.rtL = new THREE.LineSegments(
      r,
      new THREE.LineBasicMaterial({color: 0xffc04a, fog: false, depthTest: false, toneMapped: false}),
    );
    DEV.rtL.frustumCulled = DEV.rtG.frustumCulled = false;
    DEV.rtL.renderOrder = 8;
    scene.add(DEV.rtG, DEV.rtL);
  }
  if (DEV.cxG) DEV.cxG.visible = !!DEV.caixas;
  if (DEV.rtG) DEV.rtG.visible = DEV.rtL.visible = !!DEV.rotas;
};
DEV.desenhaRotas = () => {
  const q = DEV.rtL.geometry.attributes.position,
    a = q.array;
  let n = 0;
  for (const b of A)
    if (!b.isP && b.alive && b.path) {
      let x = b.pos.x,
        y = b.pos.y + 0.15,
        z = b.pos.z;
      for (let i = Math.max(0, b.pi); i < b.path.length && n < 3190; i++) {
        const p = b.path[i];
        a.set([x, y, z, p.x, p.y + 0.15, p.z], n * 3);
        n += 2;
        x = p.x;
        y = p.y + 0.15;
        z = p.z;
      }
    }
  DEV.rtL.geometry.setDrawRange(0, n);
  q.needsUpdate = true;
};
DEV.mede = (raw, cpu) => {
  const m = DEV.md,
    on = G.dev && DEV.medidor && G.estado === 'jogo';
  if (on !== m.on) {
    m.on = on;
    $('devinfo').hidden = !on;
  }
  if (!on) return;
  m.t += raw;
  m.n++;
  m.cpu += cpu;
  if (m.t < 0.5) return;
  const i = renderer.info,
    ms = (m.t / m.n) * 1000;
  $('devinfo').innerHTML =
    `<b>${Math.round(1000 / ms)} fps</b> ${ms.toFixed(1).replace('.', ',')} ms, ${(m.cpu / m.n).toFixed(1).replace('.', ',')} de processador<br>${mil(i.render.calls)} chamadas, ${mil(Math.round(i.render.triangles / 1000))} mil triângulos, ${i.memory.textures} texturas<br>${renderer.domElement.width} × ${renderer.domElement.height}, qualidade ${['baixa', 'média', 'alta'][q.n]}${DEV.aberto ? '' : `<br>${[DEV.cam === 'livre' ? 'Câmera livre: W A S D, Q e E' : '', DEV.ts === 1 ? '' : DEV.ts ? `Tempo ${String(DEV.ts).replace('.', ',')}×` : 'Tempo parado', 'F2 abre o menu dev'].filter(Boolean).join('. ')}`}`;
  m.t = m.n = m.cpu = 0;
};

/* Ações dos botões */
const inimigo = () => A.find(a => a.team === 1 && a.alive) || A.find(a => a.team === 1),
  abate = t => {
    for (const b of A)
      if (!b.isP && b.alive && b.team === t) {
        b.prot = 0;
        b.hp = 0;
        kill(b, t ? P : inimigo(), t ? arma().id : 'rifle', {dir: V3(rnd(-1, 1), 0, rnd(-1, 1)), dist: 0});
      }
  };
const noJogador = () => {
  if (DEV.cam !== 'jogador') DEV.camera('jogador');
  if (!P.alive) nasceP();
};
const ACAO = {
  recarrega() {
    const a = arma();
    P.rl = 0;
    P.sw = 0;
    a.mag = Math.min(a.mag, W[a.id].pente >> 1);
    a.res = Math.max(a.res, W[a.id].pente);
    recarrega();
  },
  vazia() {
    const a = arma();
    P.rl = 0;
    P.sw = 0;
    a.mag = 0;
    a.res = Math.max(a.res, W[a.id].pente);
    recarrega();
  },
  inspeciona() {
    keys._f = 1;
  },
  troca() {
    trocar(1 - P.cur);
  },
  golpe() {
    keys._v = 1;
  },
  arremessa() {
    P.gr = Math.max(1, P.gr);
    keys._g = 1;
  },
  morrer() {
    noJogador();
    P.prot = 0;
    P.hp = 0;
    kill(P, inimigo(), 'rifle', {dir: V3()});
  },
  renascer() {
    DEV.camera('jogador');
    nasceP();
  },
  traz() {
    noJogador();
    if (DEV.bots === 'fora') DEV.bots = 'parados';
    DEV.ajustaBots();
    const b = inimigo();
    if (!b.alive) nasceBot(b);
    const f = dirOf(P.yaw, 0),
      t = Math.min(5, ray(P.pos.x, P.pos.y + 1, P.pos.z, f.x, 0, f.z, 5.6) - 0.6);
    if (t < 1.4) return hud.nota('Sem espaço à frente');
    b.pos.set(P.pos.x + f.x * t, P.pos.y + 0.1, P.pos.z + f.z * t);
    b.vel.set(0, 0, 0);
    b.yaw = P.yaw + PI;
    b.path = null;
    b.prot = 0;
    b.wait = 9;
  },
  matai() {
    abate(1);
  },
  mataa() {
    abate(0);
  },
  renasce() {
    DEV.fora = false;
    for (const b of A) if (!b.isP) nasceBot(b, true);
    DEV.ajustaBots();
  },
  vence() {
    G.pts = [50, 31];
    DEV.fecha();
    fimJogo();
  },
  perde() {
    G.pts = [31, 50];
    DEV.fecha();
    fimJogo();
  },
  valvulas() {
    VALV.forEach((v, i) => {
      v.pr = -99;
      abreValvula(i, P);
    });
  },
  repoe() {
    resetBarrels();
  },
  estoura() {
    barrels.forEach((b, i) => {
      if (b.alive) hitBarrel(i, 99, P);
    });
  },
  quadro() {
    DEV.ts = 0;
    DEV.um = 1;
  },
  zera() {
    const a = DEV.aba;
    Object.assign(DEV, DEV0, {ts: 1, cam: DEV.cam});
    DEV.camera('jogador');
    DEV.poeNoAr(0);
    DEV.imagem();
    DEV.veste();
    DEV.linhas();
    DEV.ajustaBots();
    DEV.aba = a === 'soldados' ? 'armas' : a;
  },
};
// Toca um som avulso, na cabeça do jogador ou a 35 m, para ouvir a versão de longe.
const SONS_DEV = {
  Tiros: () => PRIM.concat(SEC).map(i => [W[i].som, W[i].nome]),
  Mecanismo: () =>
    Object.entries({
      puxa: 'Puxar o ferrolho',
      empurra: 'Fechar o ferrolho',
      encaixe: 'Encaixar o pente',
      cartucho: 'Cartucho',
      solta: 'Soltar o pente',
      trava: 'Trava',
      ferro: 'Ferragem',
      dente: 'Manivela',
      carga: 'Bateria pronta',
      clic: 'Gatilho seco',
      capsula: 'Cápsula no chão',
      'lp-giro': 'Cano giratório',
    }),
  'Balas e corpo': () =>
    Object.entries({
      bateM: 'Bala no metal',
      bateP: 'Bala na pedra',
      bateW: 'Bala na madeira',
      ricochete: 'Ricochete',
      zunido: 'Bala passando',
      hurt: 'Você atingido',
      morre: 'Autômato caindo',
      golpe: 'Golpe no ar',
      pancada: 'Golpe certeiro',
      step: 'Passo na pedra',
      stepM: 'Passo no metal',
      stepW: 'Passo na madeira',
      land: 'Queda',
    }),
  'Explosões e vapor': () =>
    Object.entries({
      boom: 'Explosão',
      chama: 'Fogo',
      valvula: 'Válvula',
      chiado: 'Vapor',
      jato: 'Junta vazando',
      quica: 'Granada quicando',
    }),
  'Interface e séries': () =>
    Object.entries({
      hit: 'Acerto',
      head: 'Acerto na cabeça',
      kill: 'Abate',
      medalha: 'Medalha',
      serie: 'Série pronta',
      alerta: 'Alerta inimigo',
      bip: 'Mina armada',
      apito: 'Apito a vapor',
      assobio: 'Morteiro caindo',
      helice: 'Hélice',
      sino: 'Sino da torre',
      vitoria: 'Vitória',
      derrota: 'Derrota',
    }),
  Cenário: () =>
    Object.entries({
      'lp-caldeira': 'Caldeira',
      'lp-fornalha': 'Fornalha',
      'lp-engrenagens': 'Engrenagens',
      'lp-bomba': 'Bombas',
      'lp-relogio': 'Relógio',
      'lp-grelha': 'Grelha',
      'ao-longe-trem': 'Trem ao longe',
      'ao-longe-martelo': 'Martelo ao longe',
      'ao-longe-trovao': 'Trovão',
    }),
};
DEV.toca = k => {
  initAudio();
  const f = dirOf(DEV.cam === 'livre' ? camera.rotation.y : P.yaw, 0);
  snd(k, DEV.somLonge ? camera.position.clone().addScaledVector(f, 35) : null, 1);
};
DEV.serie = (k, t) => {
  noJogador();
  const d = t ? inimigo() : P;
  if (k === 'colosso') {
    if (!P.mech) {
      DEV.poeNoAr(0);
      entrarColosso();
    }
  } else if (k === 'badalada') {
    if (!G.sino) badalada(d);
  } else if (k === 'coruja') {
    new Coruja(t);
    hud.avisa(t ? 'Enemy owl airborne' : 'Owl airborne', t ? '' : 'Enemies shown on radar');
  } else if (k === 'zepelim') {
    for (const e of G.ent) if (e.zep && e.alive && e.team === t) e.fora();
    new Zepelim(t, d);
    hud.avisa(t ? 'Enemy zeppelin' : 'Zeppelin in position', '');
  } else if (k === 'sentinela') {
    const f = dirOf(P.yaw, 0),
      m = t ? 7 : 2.2,
      l = Math.min(m, ray(P.pos.x, P.pos.y + 0.8, P.pos.z, f.x, 0, f.z, m + 0.4) - 0.4);
    if (l < 0.5) return hud.nota('Sem espaço à frente');
    const x = P.pos.x + f.x * l,
      z = P.pos.z + f.z * l;
    new Sentinela(t, d, V3(x, P.pos.y + 1 - ray(x, P.pos.y + 1, z, 0, -1, 0, 9), z), P.yaw + (t ? PI : 0));
  } else if (k === 'morteiro') {
    if (t) {
      const f = dirOf(P.yaw, 0);
      barragem(
        d,
        [9, 14, 19].map(l => V3(clamp(P.pos.x + f.x * l, -38, 38), 0, clamp(P.pos.z + f.z * l, -24, 24))),
      );
    } else {
      P.pr.morteiro = (P.pr.morteiro || 0) + 1;
      DEV.fecha();
      hud.mira(true);
    }
  }
};
// Valores que pedem mais do que guardar o número.
const APOS = {
  bots: () => DEV.ajustaBots(),
  arte: () => DEV.imagem(),
  clima: () => DEV.imagem(),
  detalhe: () => DEV.imagem(),
  luz: () => DEV.imagem(),
  sombra: () => DEV.imagem(),
  nevoa: () => DEV.imagem(),
  visao: () => DEV.imagem(),
  modelos: () => DEV.veste(),
  caixas: () => DEV.linhas(),
  rotas: () => DEV.linhas(),
  semHud: () => DEV.classes(),
  lod: () => DEV.veste(),
  quem: () => DEV.monta(),
  time: () => DEV.monta(),
  armaV: () => DEV.monta(),
  foco: () => DEV.enquadra(),
  lugar: () => {
    DEV.oy = LUGARES[DEV.lugar].yaw;
    DEV.monta();
  },
  anim: () => {
    for (const a of DEV.L) {
      a.ta = QUEDA[DEV.anim] !== undefined ? 0.3 : 0;
      a.arr = 0;
      if (a.man.cai) a.man.dress();
    }
  },
  ts: () => {
    if (!DEV.ts && DEV.cam === 'jogador') DEV.camera('livre');
  },
  mirando: () => {
    if (!DEV.mirando) mouse.r = 0;
  },
};

/* Painel */
const chave = (k, t) => `<button class="ch" data-t="${k}" aria-pressed="${!!DEV[k]}"><span>${t}</span><i></i></button>`,
  seg = (k, L, v = DEV[k]) =>
    `<div class="sg" role="group">${(Array.isArray(L) ? L : Object.entries(L)).map(([a, t]) => `<button data-s="${k}" data-v="${a}" aria-pressed="${String(v) === a}">${t}</button>`).join('')}</div>`,
  acoes = (L, n = 2) =>
    `<div class="ac" style="--n:${n}">${Object.entries(L)
      .map(([a, t]) => `<button data-a="${a}">${t}</button>`)
      .join('')}</div>`,
  faixa = (k, t, a, b, s) =>
    `<label class="fx"><span>${t}</span><input type="range" data-f="${k}" min="${a}" max="${b}" step="${s}" value="${DEV[k]}"></label>`;
const HM = {H: 'humano', M: 'mecânico'},
  HF = {H: 'humana', M: 'mecânica'};
const ABAS = {
  armas: [
    'Armas',
    () => {
      const a = P.mech ? P.arm[P.cur] : arma(),
        id = a.id,
        w = W[id],
        v = vm.cur,
        pt = v.partes ? Object.values(v.partes).reduce((s, m) => s + nTri(m.geometry), 0) : 0;
      return `<div class="grade">${PRIM.concat(SEC)
        .map(
          i =>
            `<button data-w="${i}" aria-pressed="${i === id}"><img src="${ICO[i]}" alt=""><b>${esc(W[i].nome)}</b></button>`,
        )
        .join('')}</div>
    <p class="nt">Dano ${w.dano[0]}${w.dano[1] !== w.dano[0] ? ` a ${w.dano[1]}` : ''}, ${w.rpm} tiros por minuto, pente de ${w.pente}. Modelo com ${mil(pt)} triângulos.</p>
    ${MIRAS_DE[id].length > 1 ? `<h2>Mira</h2>${seg('mira', Object.fromEntries(MIRAS_DE[id].map(m => [m, {ferro: 'Iron', colimador: 'Reflex', galvanica: 'Galvanic', prisma: 'Prism', luneta: 'Scope'}[m]])), P.cls.m)}` : ''}
    <h2>Animações</h2>${acoes({recarrega: 'Recarregar', vazia: 'Recarregar vazia', inspeciona: 'Inspecionar', troca: 'Trocar de arma', golpe: 'Golpe', arremessa: 'Arremessar'}, 3)}<div class="ac" style="--n:2"><button data-fogo>Atirar (segure)</button><button data-t="mirando" aria-pressed="${!!DEV.mirando}">Mirar</button></div>
    <h2>Arremesso</h2>${seg('gran', {frag: 'Gear', vapor: 'Steam', mina: 'Mine'}, P.cls.g)}
    <h2>Exame</h2>${chave('noAr', 'Arma no ar, sem as mãos')}<p class="nt">Com ela no ar, arraste para girar e use a roda para aproximar.</p>${seg('modelos', {novos: 'Modelos do Blender', antigos: 'Modelos anteriores'})}`;
    },
  ],
  soldados: [
    'Soldados',
    () => {
      if (DEV.cam !== 'vitrine')
        return '<p class="nt">A vitrine mostra os seis soldados lado a lado, longe da partida.</p><div class="ac" style="--n:1"><button data-vit>Abrir a vitrine</button></div>';
      const u = DEV.L.length === 1 && DEV.L[0],
        c = u && CICLASSE[u.cls.hat];
      return `<div class="ac" style="--n:4">${[['todos', 'Todos'], ...CLS_PADRAO.map(x => [x.hat, x.nome])].map(([k, n]) => `<button data-s="quem" data-v="${k}" aria-pressed="${DEV.quem === k}">${n}</button>`).join('')}</div>
    ${seg('time', {0: 'Brass Guild', 1: 'Soot Order'})}<p class="nt">${u ? `Braços: direito ${HM[c.b[0]]}, esquerdo ${HM[c.b[1]]}. Pernas: direita ${HF[c.p[0]]}, esquerda ${HF[c.p[1]]}. ${mil(nTri(corpoGeo(u.cls.hat, DEV.lod === 1 ? 1 : 0)))} triângulos.` : 'Escolha um para ver de perto.'} Arraste para girar, roda para aproximar, H esconde o menu.</p>
    ${u ? `<h2>Enquadrar</h2>${seg('foco', {corpo: 'Corpo', rosto: 'Rosto', arma: 'Arma', pernas: 'Pernas'})}` : ''}
    <h2>Animação</h2><div class="ac" style="--n:3">${Object.entries(ANIMS)
      .map(([k, t]) => `<button data-s="anim" data-v="${k}" aria-pressed="${DEV.anim === k}">${t}</button>`)
      .join('')}</div>${chave('gira', 'Girar sozinho')}
    <h2>Arma</h2><select data-e="armaV"><option value="classe">A da classe</option>${PRIM.map(i => `<option value="${i}"${DEV.armaV === i ? ' selected' : ''}>${esc(W[i].nome)}</option>`).join('')}</select>
    <h2>Lugar</h2>${seg('lugar', Object.fromEntries(Object.entries(LUGARES).map(([k, l]) => [k, l.nome])))}<h2>Nível de detalhe</h2>${seg(
      'lod',
      [
        ['auto', 'Automático'],
        ['0', 'De perto'],
        ['1', 'De longe'],
      ],
    )}`;
    },
  ],
  series: [
    'Séries',
    () =>
      `<p class="nt">Aciona na hora, sem precisar dos abates.</p>${Object.entries(SER)
        .map(
          ([k, s]) =>
            `<div class="sr">${icon(k)}<span><b>${s.nome}</b>${s.n} abates</span><button data-k="${k}" data-q="0">Sua</button>${k === 'colosso' ? '<i></i>' : `<button data-k="${k}" data-q="1">Inimiga</button>`}</div>`,
        )
        .join('')}<h2>Na partida</h2>${chave('prontas', 'Suas três séries sempre prontas')}`,
  ],
  partida: [
    'Partida',
    () => `<h2>Você</h2>${chave('imortal', 'Invencível')}${chave('fantasma', 'Invisível para os inimigos')}<h2>Munição</h2>${seg('muni', {normal: 'Normal', reserva: 'Reserva infinita', pente: 'Sem recarga'})}<h2>Vantagem</h2><div class="ac" style="--n:2">${Object.entries(
      VANT,
    )
      .map(([k, v]) => `<button data-s="vant" data-v="${k}" aria-pressed="${P.cls.v === k}">${v.nome}</button>`)
      .join('')}</div>${acoes({morrer: 'Morrer', renascer: 'Renascer'})}
    <h2>Autômatos</h2>${seg('bots', {normal: 'Normais', mansos: 'Não atiram', parados: 'Parados', fora: 'Ausentes'})}${seg('dif', {0: 'Aprendizes', 1: 'Oficiais', 2: 'Veteranos'}, G.dif)}${acoes({traz: 'Trazer um inimigo', renasce: 'Renascer todos', matai: 'Abater inimigos', mataa: 'Abater aliados'})}
    <h2>Fim de jogo</h2>${chave('semFim', 'Partida sem fim')}${acoes({vence: 'Terminar em vitória', perde: 'Terminar em derrota'})}<p class="nt">Partidas com o menu dev não somam experiência.</p>`,
  ],
  cenario: [
    'Cenário',
    () =>
      `<h2>Ir para</h2><div class="ac" style="--n:2">${Object.entries(PONTOS)
        .map(([k, p]) => `<button data-p="${k}">${p[0]}</button>`)
        .join(
          '',
        )}</div><h2>Acionar</h2>${acoes({valvulas: 'Abrir as válvulas', estoura: 'Explodir os barris', repoe: 'Repor os barris'}, 3)}<h2>Mostrar</h2>${chave('caixas', 'Caixas de colisão')}${chave('rotas', 'Rotas dos autômatos')}`,
  ],
  som: [
    'Som',
    () =>
      `${seg('som', {gravado: 'Gravações', sintese: 'Síntese antiga'})}<p class="nt">${somCarga.prontos} de ${somCarga.total} arquivos carregados${somCarga.falhas.length ? `; ${somCarga.falhas.length} falharam e usam a síntese` : ''}. Clique para ouvir; repita para ouvir as variações.</p>${chave('somLonge', 'Tocar a 35 metros')}${Object.entries(
        SONS_DEV,
      )
        .map(
          ([t, L]) =>
            `<h2>${t}</h2><div class="ac" style="--n:3">${L()
              .map(([k, n]) => `<button data-o="${k}">${n}</button>`)
              .join('')}</div>`,
        )
        .join('')}`,
  ],
  imagem: [
    'Imagem',
    () =>
      `<h2>Visão</h2>${seg('visao', {normal: 'Normal', argila: 'Argila', relevo: 'Relevo', arame: 'Arame'})}<h2>Clima</h2>${seg('clima', {sombrio: 'Sombrio', claro: 'Claro'})}<h2>Efeitos</h2>${chave('arte', 'Arte estilizada')}${chave('detalhe', 'Micro-acabamento')}${chave('luz', 'Luz calculada')}${chave('sombra', 'Sombras do sol')}${chave('nevoa', 'Névoa')}${chave('brilho', 'Brilho das lâmpadas')}${chave('raios', 'Raios de sol')}${faixa('expo', 'Exposição', 0.6, 3, 0.05)}<h2>Qualidade</h2>${seg(
        'qual',
        [
          ['auto', 'Automática'],
          ['0', 'Baixa'],
          ['1', 'Média'],
          ['2', 'Alta'],
        ],
        opt.q,
      )}<h2>Tela</h2>${chave('medidor', 'Medidores')}${chave('semHud', 'Esconder a interface')}${chave('semArma', 'Esconder a arma')}`,
  ],
};
DEV.pinta = () => {
  $('dv-abas').innerHTML = Object.entries(ABAS)
    .map(([k, [n]]) => `<button role="tab" data-b="${k}" aria-selected="${k === DEV.aba}">${n}</button>`)
    .join('');
  const c = $('dv-corpo'),
    y = c.dataset.b === DEV.aba ? c.scrollTop : 0;
  c.dataset.b = DEV.aba;
  c.innerHTML = ABAS[DEV.aba][1]();
  c.scrollTop = y;
  $('dv-pe').innerHTML = `<span>Tempo</span>${seg('ts', [
    ['0', 'Parado'],
    ['0.1', '0,1×'],
    ['0.25', '0,25×'],
    ['1', '1×'],
    ['2', '2×'],
  ])}<button data-a="quadro">+1 quadro</button><span>Câmera</span>${seg('cam', {jogador: 'Jogador', livre: 'Livre'})}<button data-a="zera">Restaurar</button>`;
};
{
  const D = $('dev'),
    acha = b => {
      for (const k of ['b', 't', 's', 'a', 'w', 'k', 'p', 'o'])
        if (b.dataset[k] !== undefined)
          return (
            `[data-${k}="${b.dataset[k]}"]` +
            (b.dataset.v !== undefined ? `[data-v="${b.dataset.v}"]` : '') +
            (b.dataset.q !== undefined ? `[data-q="${b.dataset.q}"]` : '')
          );
      return '[data-vit]';
    };
  D.onclick = e => {
    const b = e.target.closest('button');
    if (!b || G.estado !== 'jogo' || b.dataset.fogo !== undefined) return;
    const d = b.dataset,
      s = acha(b);
    if (d.o) return DEV.toca(d.o);
    if (b.id === 'dv-x') return DEV.fecha();
    if (d.b) {
      const v = DEV.aba;
      DEV.aba = d.b;
      if (d.b === 'soldados') DEV.camera('vitrine');
      else if (v === 'soldados' && DEV.cam === 'vitrine') DEV.camera('jogador');
    } else if (d.vit !== undefined) DEV.camera('vitrine');
    else if (d.t) {
      if (d.t === 'noAr') {
        DEV.camera('jogador');
        DEV.poeNoAr(DEV.noAr ? 0 : 1);
      } else {
        if (d.t === 'mirando') noJogador();
        DEV[d.t] = DEV[d.t] ? 0 : 1;
        if (APOS[d.t]) APOS[d.t]();
      }
    } else if (d.s === 'mira') DEV.arma(P.cls.p, d.v);
    else if (d.s === 'gran') {
      P.cls.g = d.v;
      P.gr = 2;
    } else if (d.s === 'vant') {
      P.cls.v = d.v;
      P.max = d.v === 'colete' ? 125 : 100;
      P.hp = P.max;
    } else if (d.s === 'dif') G.dif = +d.v;
    else if (d.s === 'qual') {
      opt.q = $('o-q').value = d.v;
      qualidade();
      salva();
    } else if (d.s === 'cam') DEV.camera(d.v);
    else if (d.s) {
      DEV[d.s] = isNaN(d.v) ? d.v : +d.v;
      if (APOS[d.s]) APOS[d.s]();
    } else if (d.w) DEV.arma(d.w);
    else if (d.k) DEV.serie(d.k, +d.q);
    else if (d.p) {
      const [, x, z, a, y] = PONTOS[d.p];
      DEV.camera('jogador');
      if (!P.alive) nasceP();
      const h = y || 2;
      P.pos.set(x, h - ray(x, h, z, 0, -1, 0, 20) + 0.02, z);
      P.vel.set(0, 0, 0);
      P.yaw = a;
      P.pitch = d.p === 'relogio' ? 0.24 : d.p === 'caldeira' ? 0.16 : 0;
      P.cr = false;
    } else if (d.a) ACAO[d.a]();
    if (!DEV.aberto) return;
    DEV.pinta();
    const n = D.querySelector(s);
    if (n) n.focus({preventScroll: true});
  };
  D.onpointerdown = e => {
    if (e.target.closest('[data-fogo]')) {
      noJogador();
      mouse.l = 1;
    }
  };
  addEventListener('pointerup', () => {
    if (DEV.aberto) mouse.l = 0;
    DEV.arr = 0;
  });
  D.oninput = e => {
    const t = e.target;
    if (t.dataset.f) DEV[t.dataset.f] = +t.value;
    else if (t.dataset.e) {
      DEV[t.dataset.e] = t.value;
      APOS[t.dataset.e]();
      DEV.pinta();
      D.querySelector(`[data-e="${t.dataset.e}"]`).focus({preventScroll: true});
    }
  };
}
