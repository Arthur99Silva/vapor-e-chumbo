/* ═════════ Clima ═════════
   Dois climas inteiros, trocados ao vivo: o sombrio (crepúsculo de tempestade) e o claro (fim de tarde). Só luz, céu, névoa e reflexo: nada aqui toca em colisão ou visão dos autômatos. */
const CLIMAS = [
  {
    sol: 0xffbe74,
    solI: 5.2,
    nev: 0x9c9384,
    den: 0.0105,
    hemi: [0xb2c4d0, 0x86735c],
    hemiI: 2.25,
    mol: 24,
    fum: 0x3a3d40,
    rel: [1.35, 1.16, 0.84],
    mao: 0xffc27c,
    halo: 1,
    haloC: 1,
  },
  {
    sol: 0xa3ada0,
    solI: 1.15,
    nev: 0x465049,
    den: 0.0128,
    hemi: [0x3a4a4c, 0x241c14],
    hemiI: 1.1,
    mol: 34,
    fum: 0x1b1f20,
    rel: [1.12, 0.78, 0.34],
    mao: 0x35403d,
    halo: 1.55,
    haloC: 1.25,
  },
];
let CLIMA = CLIMAS[1];
const climaE = [null, null];
// Céu de tempestade por cima do céu original: massas de chumbo em duas camadas, faixa doentia no horizonte e um rasgo de luz suja do lado do sol.
skyMat.uniforms.sOn = arteU.sOn;
skyMat.fragmentShader = skyMat.fragmentShader.replace('uniform float t,k;', 'uniform float t,k,sOn;').replace(
  'gl_FragColor=vec4(c,1.);',
  `if(sOn>0.){float g=fb(vec3(q*.62+vec2(t*.011,t*.004),3.+t*.007)),m=clamp(f*.5+g*.72-.12,0.,1.);vec3 b=mix(vec3(.026,.036,.038),vec3(.135,.160,.152),smoothstep(.22,.66,m));
     b*=mix(.72,1.15,smoothstep(.35,.62,f2));b=mix(b,mix(vec3(.105,.125,.114),vec3(.34,.265,.125),ls*ls),exp(-y*6.)*.85);b+=vec3(.42,.27,.10)*pow(sd,9.)*smoothstep(.62,.3,m)*.8;b*=1.-.35*smoothstep(.35,1.,y);
     if(n.y<0.)b=mix(vec3(.05,.06,.057),vec3(.012,.014,.014),smoothstep(0.,-.2,n.y));c=mix(c,b,sOn);}
   gl_FragColor=vec4(c,1.);`,
);
// Reflexo do clima sombrio: o mesmo céu, silhuetas de prédio e algumas janelas e lampiões, para o latão ter o que refletir.
function montaReflexos() {
  climaE[0] = scene.environment;
  const _g = _s,
    pm = new THREE.PMREMGenerator(renderer),
    s = new THREE.Scene(),
    m = skyMat.clone();
  m.uniforms.sOn.value = 1;
  m.uniforms.k.value = 0;
  m.toneMapped = false;
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), m));
  _s = 404;
  const b = new THREE.MeshBasicMaterial({color: 0x060808}),
    j = new THREE.MeshBasicMaterial({color: new THREE.Color(3.6, 1.8, 0.55)}),
    l = new THREE.MeshBasicMaterial({color: new THREE.Color(10.5, 5.4, 1.8)});
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU,
      h = sr(7, 19),
      q = new THREE.Group();
    const c = new THREE.Mesh(new THREE.BoxGeometry(8, h, 5), b);
    q.add(c);
    for (let k = 0; k < 2; k++)
      if (sr() < 0.7) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.3), j);
        w.position.set(sr(-2.6, 2.6), sr(-1, h / 2 - 2), -2.6);
        w.rotation.y = PI;
        q.add(w);
      }
    q.position.set(Math.cos(a) * 27, 1.5, Math.sin(a) * 27);
    q.lookAt(0, 1.5, 0);
    q.rotateY(PI);
    s.add(q);
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.4,
      q = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), l);
    q.position.set(Math.cos(a) * 15, 3.4, Math.sin(a) * 15);
    s.add(q);
  }
  climaE[1] = pm.fromScene(s, 0.018).texture;
  pm.dispose();
  _s = _g;
}
let climaV = -1,
  climaR = null;
function ligaClima(v) {
  if (v === climaV || !glowPts) return;
  climaV = v;
  const K = (CLIMA = CLIMAS[v]);
  if (arteU.sOn.value !== v) ligaUni('sOn', v);
  sun.color.set(K.sol);
  sun.intensity = K.solI;
  scene.fog.color.set(K.nev);
  if (scene.fog.density) scene.fog.density = K.den;
  hemi.color.set(K.hemi[0]);
  hemi.groundColor.set(K.hemi[1]);
  if (vmSun) vmSun.color.set(K.mao);
  if (climaE[1]) scene.environment = vmScene.environment = climaE[v];
  for (const s of smokeS) s.material.color.set(K.fum);
  if (!climaR) {
    climaR = {};
    scene.traverse(o => {
      if (o.isMesh && o.material.isMeshBasicMaterial && o.geometry.type === 'CircleGeometry') climaR.rel = o.material;
    });
    climaR.sz = glowPts.geometry.attributes.sz.array.slice();
    climaR.c = glowPts.geometry.attributes.c.array.slice();
  }
  if (climaR.rel) climaR.rel.color.setRGB(...K.rel);
  const a = glowPts.geometry.attributes;
  for (let i = 0; i < climaR.sz.length; i++) a.sz.array[i] = climaR.sz[i] * (climaR.sz[i] < 6 ? K.halo : 1);
  for (let i = 0; i < climaR.c.length; i++) a.c.array[i] = climaR.c[i] * K.haloC * (v ? [1, 0.86, 0.62][i % 3] : 1);
  a.sz.needsUpdate = a.c.needsUpdate = true;
}

/* ═════════ Renderização ═════════ */
let composer,
  bloomP,
  finalP,
  prK = 1;
const FINAL = {
  uniforms: {
    tDiffuse: {value: null},
    e: {value: 1.6},
    sol: {value: V3()},
    dor: {value: 0},
    t: {value: 0},
    mb: {value: 0},
    som: {value: 0},
    r0: {value: 0.5},
    asp: {value: 1.7},
  },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float e,dor,t,mb,r0,asp,som;uniform vec3 sol;
  vec3 aces(vec3 v){v*=e*.62;return clamp((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0.,1.);}
  void main(){vec2 c=u-.5;float r=dot(c,c);vec3 k;float ca=(.0002+dor*.006)*r*4.;k.r=texture2D(tDiffuse,u+c*ca).r;k.g=texture2D(tDiffuse,u).g;k.b=texture2D(tDiffuse,u-c*ca).b;
   float bq=smoothstep(r0,r0+.75,length(c*vec2(asp,1.))*2.)*mb;if(bq>.02){vec3 s=k;for(int i=1;i<13;i++){float a=float(i)*2.4,q=sqrt(float(i)/12.)*bq*.0105;s+=min(texture2D(tDiffuse,u+vec2(cos(a)/asp,sin(a))*q).rgb,vec3(6.));}k=s/13.;}
   if(sol.z>.01){vec2 d=sol.xy-u;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 s=vec3(0.);for(int i=0;i<20;i++){float f=(float(i)+j)/20.;vec2 v=u+d*f*.85;vec3 a=min(texture2D(tDiffuse,v).rgb,vec3(4.));s+=a*smoothstep(1.,2.4,dot(a,vec3(.3,.5,.2)))*(1.1-f*.6)*step(abs(v.y-.5),.5)*smoothstep(.62,.12,length((v-sol.xy)*vec2(asp,1.)));}k+=s/20.*sol.z*vec3(1.,.74,.42);}
   k=aces(k);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.02-dor*.8);k=mix(k,k*k*(3.-2.*k),.16);k=mix(k,k*vec3(1.05,1.,.9),smoothstep(.25,.9,l));k=mix(k,k*vec3(.94,1.,1.05),1.-smoothstep(0.,.4,l));k*=1.-r*(.42+.34*som);
   if(som>0.){float L=dot(k,vec3(.3,.59,.11));vec3 g=mix(vec3(L),k,.9);g*=mix(vec3(.74,1.01,1.02),vec3(1.10,.98,.82),smoothstep(.06,.5,L));g=mix(g,g*g*(3.-2.*g),.22);k=mix(k,g,som);} // sombras petróleo, altas luzes âmbar
   k=mix(k*12.92,1.055*pow(max(k,vec3(.0031)),vec3(1./2.4))-.055,step(.0031,k));k+=(fract(sin(dot(u*vec2(913.,517.)+t,vec2(12.9898,78.233)))*43758.5453)-.5)*(.014+.01*som);gl_FragColor=vec4(k,1.);}`,
};
const Q = [
  {msaa: 0, bloom: false, sm: 1024, pr: 0.8, n: 0},
  {msaa: 2, bloom: true, sm: 2048, pr: 1, n: 1},
  {msaa: 4, bloom: true, sm: 3072, pr: 1.5, n: 2},
];
function qualidade() {
  const n = opt.q === 'auto' ? 2 : +opt.q;
  q = {...Q[n]};
  prK = 1;
  lunetaAlvo(n);
  if (sun.shadow.mapSize.x !== q.sm) {
    sun.shadow.mapSize.set(q.sm, q.sm);
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
  }
  if (composer) {
    composer.renderTarget1.dispose();
    composer.renderTarget2.dispose();
    composer = null;
  }
  if (q.bloom) {
    composer = new EffectComposer(
      renderer,
      new THREE.WebGLRenderTarget(16, 16, {type: THREE.HalfFloatType, samples: q.msaa}),
    );
    composer.addPass(new RenderPass(scene, camera));
    const r2 = new RenderPass(vmScene, vmCam);
    r2.clear = false;
    r2.clearDepth = true;
    composer.addPass(r2);
    bloomP = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.5, 1.3);
    composer.addPass(bloomP);
    finalP = new ShaderPass(FINAL);
    composer.addPass(finalP);
  }
  tamanho();
}
function tamanho() {
  const w = innerWidth,
    h = innerHeight,
    pr = Math.min(devicePixelRatio || 1, q.pr) * prK;
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h, false);
  if (composer) {
    composer.setPixelRatio(pr);
    composer.setSize(w, h);
  }
  camera.aspect = vmCam.aspect = w / h;
  camera.updateProjectionMatrix();
  vmCam.updateProjectionMatrix();
  vmCam.fov = w / h < 1 ? 70 : 52;
  vmCam.updateProjectionMatrix();
}
addEventListener('resize', () => tamanho());
function desenha() {
  const vl = vm.cur,
    lj = P && P.alive && (G.estado === 'jogo' || G.estado === 'acaba' || G.estado === 'pausa'),
    la = lj ? suave(P.ads) : 0;
  if (la > 0.1 && vl.pip) renderLuneta(vl);
  if (!lj) luzS.on.value = 0;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = nF % [3, 2, 1][q.n] === 0 || nF < 4;
  const k = renderer.domElement.height / 2 / Math.tan((camera.fov * PI) / 360);
  PA.m.uniforms.k.value = PN.m.uniforms.k.value = k;
  glowPts.material.uniforms.s.value = k;
  if (composer) {
    finalP.uniforms.dor.value =
      P && P.alive && G.estado === 'jogo'
        ? clamp((0.5 - P.hp / P.max) * 1.8, 0, 1)
        : G.estado === 'jogo' && P && !P.alive
          ? 0.8
          : 0;
    finalP.uniforms.t.value = G.t % 7;
    finalP.uniforms.mb.value = la * (vl.pip ? 1 : vl.mira === 'ferro' ? 0.3 : 0.45);
    finalP.uniforms.r0.value = vl.pip ? (vl.raio / vl.er / Math.tan((vmCam.fov * PI) / 360)) * 1.08 : 0.42;
    finalP.uniforms.asp.value = camera.aspect;
    {
      const d = camera.getWorldDirection(_v1).dot(SUN),
        v = finalP.uniforms.sol.value.copy(SUN).multiplyScalar(300).add(camera.position).project(camera);
      v.set(
        v.x * 0.5 + 0.5,
        v.y * 0.5 + 0.5,
        clamp((d - 0.25) / 0.5, 0, 1) * lerp(0.36, 0.16, la) * DEV.raios * (climaV ? 0.22 : 1),
      );
      finalP.uniforms.e.value = DEV.expo;
      finalP.uniforms.som.value = climaV > 0 ? 1 : 0;
      bloomP.enabled = !!DEV.brilho;
      bloomP.strength = climaV ? 0.46 : 0.32;
      bloomP.radius = climaV ? 0.66 : 0.5;
      bloomP.threshold = climaV ? 1 : 1.3;
    }
    composer.render();
  } else {
    renderer.autoClear = false;
    renderer.clear();
    renderer.render(scene, camera);
    renderer.clearDepth();
    renderer.render(vmScene, vmCam);
  }
}

/* ═════════ Partida ═════════ */
const NA = ['Ambrose', 'Dorothea', 'Everett', 'Genevieve', 'Balthazar'],
  NB = ['Tar', 'Anvil', 'Rivet', 'Ashes', 'Rust', 'Cinder'];
function comeca() {
  initAudio();
  DEV.limpa();
  for (const a of A)
    if (a.man) {
      a.man.reset();
      scene.remove(a.man.root);
      if (a.man.tag) scene.remove(a.man.tag);
    }
  A.length = 0;
  for (const e of G.ent) scene.remove(e.g);
  for (const g of G.proj) scene.remove(g.m);
  Object.assign(G, {
    t: 0,
    resta: 600,
    pts: [0, 0],
    lim: opt.lim,
    dif: opt.dif,
    uav: [0, 0],
    ent: [],
    proj: [],
    nuvem: [],
    minas: [],
    shells: [],
    sinais: [],
    ts: 1,
    first: false,
    sino: null,
    lastSp: null,
    estado: 'jogo',
    vf: null,
    dev: false,
  });
  if (ondaM) ondaM.visible = false;
  bellMesh.rotation.x = 0;
  resetBarrels();
  for (const v of VALV) {
    v.t = 0;
    v.pr = -99;
  }
  clearInst(POOL.prego.m);
  PA.clear();
  PN.clear();
  clearInst(POOL.dc.m);
  P = new Actor('You', 0, true);
  P.pr = {};
  P.xp = 0;
  A.push(P);
  nasceP(true);
  for (const n of NA) nasceBot(novoBot(n, 0), true);
  for (const n of NB) nasceBot(novoBot(n, 1), true);
  $('menu').hidden = $('fim').hidden = $('pausa').hidden = true;
  $('hud').hidden = false;
  $('feed').innerHTML = $('medalha').innerHTML = $('pts').innerHTML = '';
  vm.root.scale.setScalar(1);
  for (const k in vm.views) maosVis(vm.views[k], true);
  hud.avisa('Team Deathmatch', `Brass Guild versus Soot Order. First to ${G.lim} kills`);
  snd('serie', null, 0.7, 0.1);
  prende();
}
function fimJogo() {
  if (G.estado !== 'jogo') return;
  G.estado = 'acaba';
  G.tf = 2.6;
  G.ts = 0.22;
  hud.mira(false);
}
function encerra() {
  G.estado = 'fim';
  G.ts = 1;
  const [a, b] = G.pts,
    v = a > b,
    e = a === b;
  const bon = v ? 500 : e ? 250 : 150;
  if (!G.dev) {
    opt.xp += P.xp + bon;
    salva();
  }
  $('hud').hidden = $('morto').hidden = $('placar').hidden = true;
  $('hud').hidden = true;
  if (document.pointerLockElement) document.exitPointerLock();
  $('fi-t').textContent = v ? 'Vitória' : e ? 'Empate' : 'Derrota';
  const mv = [...A].sort((x, y) => y.sc - x.sc)[0];
  $('fi-s').textContent =
    `${a} a ${b}. Destaque da partida: ${mv.isP ? 'você' : mv.nome}, com ${mv.k} ${mv.k === 1 ? 'abate' : 'abates'}. ${G.dev ? 'Partida de teste, sem experiência.' : `Você ganhou ${P.xp + bon} pontos de experiência.`}`;
  $('fi-pl').innerHTML = tabela(true);
  $('fim').hidden = false;
  snd(v ? 'vitoria' : 'derrota', null, 0.7);
  $('b-dnv').focus({preventScroll: true});
}
function menu() {
  DEV.zera();
  G.estado = 'menu';
  $('fim').hidden = $('pausa').hidden = $('hud').hidden = $('morto').hidden = true;
  $('hud').hidden = true;
  $('menu').hidden = false;
  vmFlash.visible = wrG.visible = arrG.visible = false;
  hud.tele(false);
  vmL.intensity = 0;
  menuUI();
}
function pausa() {
  if (G.estado !== 'jogo') return;
  hud.mira(false);
  G.estado = 'pausa';
  $('pausa').hidden = false;
  for (const k in keys) keys[k] = 0;
  mouse.l = mouse.r = 0;
}
function volta() {
  if (G.estado !== 'pausa') return;
  G.estado = 'jogo';
  $('pausa').hidden = true;
  prende();
}
// Captura do ponteiro. Se o navegador recusar, a mira segue o mouse solto sobre a página.
let solto = false;
function prende() {
  if (document.pointerLockElement || DEV.aberto) return;
  const c = $('c');
  c.focus({preventScroll: true});
  const t = n => {
    let r;
    const erro = () => {
      if (n) setTimeout(() => G.estado === 'jogo' && t(n - 1), 1400);
      else {
        solto = true;
        hud.nota('Free mouse: hold right click to aim, move to look');
      }
    };
    try {
      r = c.requestPointerLock({unadjustedMovement: false});
    } catch {
      return erro();
    }
    if (r && r.catch)
      r.then(() => {
        solto = false;
      }, erro);
  };
  t(1);
}
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && G.estado === 'jogo' && !solto && !DEV.aberto) {
    if (DEV.cam === 'jogador') pausa();
    else DEV.abre();
  }
});
addEventListener('blur', () => {
  if (!DEV.aberto) pausa();
});
document.addEventListener('mousemove', e => {
  if (DEV.move(e)) return;
  if (G.estado !== 'jogo' || (!document.pointerLockElement && !solto)) return;
  if (Math.abs(e.movementX) > 500 || Math.abs(e.movementY) > 500) return;
  if (hud.mp && !document.pointerLockElement) {
    const r = $('alvos').querySelector('canvas').getBoundingClientRect();
    hud.mp.x = clamp((((e.clientX - r.left) / r.width) * 2 - 1) * HX, -39, 39);
    hud.mp.z = clamp((((e.clientY - r.top) / r.height) * 2 - 1) * HZ, -25, 25);
    return;
  }
  mouse.dx += e.movementX;
  mouse.dy += e.movementY;
});
document.addEventListener('mousedown', e => {
  if (DEV.clique(e)) return;
  if (G.estado !== 'jogo' || e.target.closest('#morto button')) return;
  if (!document.pointerLockElement && !solto) return prende();
  if (hud.mp) {
    if (e.button === 0) hud.clicaMapa();
    else hud.desfaz();
    return;
  }
  if (e.button === 0) mouse.l = 1;
  if (e.button === 2) mouse.r = opt.alt ? 1 - mouse.r : 1;
});
document.addEventListener('mouseup', e => {
  DEV.arr = 0;
  if (e.button === 0) mouse.l = 0;
  if (e.button === 2 && !opt.alt) mouse.r = 0;
});
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener(
  'wheel',
  e => {
    if (DEV.roda(e)) return;
    if (G.estado === 'jogo' && !hud.mp && Math.abs(e.deltaY) > 5) {
      if (P.ads > 0.3 && vm.cur.pip) {
        if (vm.cur.pip.length > 1) {
          const z = e.deltaY < 0 ? 1 : 0;
          if (z !== P.zm) {
            P.zm = z;
            snd('clic', null, 0.5);
          }
        }
      } else if (!(P.sw > 0.2)) trocar(1 - P.cur);
    }
  },
  {passive: true},
);
addEventListener('keydown', e => {
  if (DEV.tecla(e)) return;
  if (G.estado === 'pausa' && e.code === 'Escape') return;
  if (G.estado !== 'jogo') return;
  const c = e.code;
  if (/^(Tab|Space|Arrow|Digit|Key|Enter|Backspace|F1|Quote|Slash)/.test(c) && !e.ctrlKey && !e.metaKey)
    e.preventDefault();
  if (e.repeat) return;
  keys[c] = 1;
  if (hud.mp && (c === 'Space' || c === 'Enter')) return hud.clicaMapa();
  if (hud.mp && c === 'Backspace') return hud.desfaz();
  if (c === 'KeyF') keys._f = 1;
  if (c === 'KeyZ' && vm.cur.pip) {
    P.zm = 1 - P.zm;
    snd('clic', null, 0.5);
  }
  if (c === 'Escape') {
    if (hud.mp) hud.mira(false);
    else pausa();
  }
  if (c === 'KeyP') {
    if (document.pointerLockElement) document.exitPointerLock();
    pausa();
  }
  if (c === 'KeyC') keys._c = 1;
  if (c === 'Space') keys._j = 1;
  if (c === 'KeyR') keys._r = 1;
  if (c === 'KeyV') keys._v = 1;
  if (c === 'KeyG') keys._g = 1;
  if (c === 'KeyM' && master) {
    opt.vol = opt.vol ? 0 : 0.7;
    master.gain.value = opt.vol;
    $('o-vol').value = opt.vol;
  }
  const n = /^(?:Digit|Numpad)([1-6])$/.exec(c);
  if (n) {
    const i = +n[1];
    if (!P.alive) {
      if (classes[i - 1]) {
        opt.cls = i - 1;
        salva();
        hud.cls();
      }
    } else if (hud.mp) {
      if (i > 2) hud.mira(false);
    } else if (i < 3) trocar(i - 1);
    else usaSerie(i - 3);
  }
});
addEventListener('keyup', e => {
  keys[e.code] = DEV.k[e.code] = 0;
});
$('morto').onclick = e => {
  const b = e.target.closest('button');
  if (b) {
    opt.cls = +b.dataset.c;
    salva();
    hud.cls();
  }
};
$('jogar').onclick = $('b-dnv').onclick = () => {
  DEV.zera();
  comeca();
};
$('b-dev').onclick = $('b-devp').onclick = DEV.abre;
$('b-menu').onclick = menu;
$('b-volta').onclick = volta;
$('b-fs').hidden = !document.fullscreenEnabled;
$('b-fs').onclick = () => {
  const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  r &&
    r.catch(() => {
      $('b-fs').hidden = true;
    });
};
$('b-sair').onclick = () => {
  G.estado = 'menu';
  menu();
};

/* ═════════ Laço principal ═════════ */
let ventT = 0,
  relT = 0;
function simula(dt) {
  G.t += dt;
  if (G.estado === 'jogo') {
    G.resta -= dt;
    if (G.resta <= 0) {
      G.resta = 0;
      fimJogo();
    }
  }
  stepPlayer(dt);
  DEV.poe();
  DEV.passo(dt);
  for (const a of A) {
    if (!a.isP) stepBot(a, dt);
    stepFogo(a, dt);
  }
  for (const e of G.ent) if (e.alive) e.step(dt);
  G.ent = G.ent.filter(e => e.alive);
  stepProj(dt);
  stepValvulas(dt);
  stepSino(dt);
}
function ambiente(dt, t) {
  animWorld(dt, t);
  ventT -= dt;
  if (ventT <= 0) {
    ventT = 0.13;
    for (const [x, y, z, s, k] of vents)
      if (Math.random() < 0.55 * k && Math.hypot(x - camera.position.x, z - camera.position.z) < 46)
        PN.emit(
          x + rnd(-0.1, 0.1),
          y,
          z + rnd(-0.1, 0.1),
          rnd(-0.2, 0.4),
          rnd(1.4, 2.8) * k + 0.4,
          rnd(-0.2, 0.2),
          rnd(1.2, 2.4),
          0.2 * s,
          2.2 * s,
          0xeadfce,
          0.34,
          -0.3,
          0.7,
        );
    const c = camera.position;
    for (let i = 0; i < 2; i++)
      PA.emit(
        c.x + rnd(-14, 14),
        rnd(0.4, 7),
        c.z + rnd(-14, 14),
        rnd(0.2, 0.6),
        rnd(-0.05, 0.25),
        rnd(-0.3, 0.3),
        rnd(2, 4),
        0.035,
        0.02,
        climaV ? 0x8a6a42 : 0xffb060,
        climaV ? 0.4 : 0.8,
        0,
        0,
      );
  }
  relT -= dt;
  if (nF % 12 === 0) vePedacos();
  if (relT <= 0) {
    relT = 0.5;
    const m = G.estado === 'menu' ? 4.2 * 60 : 720 - (G.resta / 600) * 60;
    clockHands[1].rotation.z = (-m / 60) * TAU;
    clockHands[0].rotation.z = (-m / 720) * TAU;
  }
}
// Sombra de contato sob os pés de cada soldado (a do sol é projetada; esta existe também dentro dos galpões).
const pes = (() => {
  const c = cv(64),
    g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(0,0,0,.62)');
  g.addColorStop(0.45, 'rgba(0,0,0,.3)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  const m = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1.5, 1.5).rotateX(-PI / 2),
    new THREE.MeshBasicMaterial({
      map: toTex(c.c),
      transparent: true,
      depthWrite: false,
      fog: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    }),
    16,
  );
  m.frustumCulled = false;
  m.count = 0;
  m.userData.semLuz = 1;
  m.renderOrder = 1;
  scene.add(m);
  return m;
})();
function sombraPes() {
  let n = 0;
  for (const a of DEV.L.length ? DEV.L.concat(A) : A)
    if (!a.isP && a.alive && n < 16) {
      const h = ray(a.pos.x, a.pos.y + 0.5, a.pos.z, 0, -1, 0, 3) - 0.5,
        k = clamp(1 - h * 0.8, 0, 1);
      if (k > 0.05) {
        _m4.makeScale(k, 1, k).setPosition(a.pos.x, a.pos.y - h + 0.025, a.pos.z);
        pes.setMatrixAt(n++, _m4);
      }
    }
  pes.count = n;
  pes.instanceMatrix.needsUpdate = true;
}
// Arma suspensa diante da câmera, sem as mãos: vitrine do menu principal e do menu dev.
function armaNoAr(v, ax, ay, zoom) {
  const est = innerWidth <= 820,
    tn = Math.tan((vmCam.fov * PI) / 360),
    z = -1.35,
    X = est ? 0 : 0.42,
    Y = est ? 0.5 : -0.02,
    [L, off] = v.f.vitrine;
  vm.root.visible = true;
  maosVis(v, false);
  vm.root.position.set(X * tn * z * -1 * vmCam.aspect, Y * tn * -z, z);
  vm.root.rotation.set(ax, ay, 0, 'YXZ');
  vm.root.scale.setScalar(L * zoom * (est ? 0.72 : clamp(vmCam.aspect / 1.6, 0.6, 1.15)));
  vm.root.position.add(V3(0, 0, off).multiplyScalar(vm.root.scale.x).applyEuler(vm.root.rotation));
}
let last = 0,
  acc = 0,
  nF = 0,
  lento = 0,
  mt = 0;
function quadro(now) {
  requestAnimationFrame(quadro);
  const raw = clamp((now - last) / 1000 || 0.016, 0.001, 0.25);
  last = now;
  const dt = Math.min(0.05, raw),
    t0 = performance.now();
  if (G.estado === 'jogo' || G.estado === 'acaba') {
    DEV.antes(dt);
    const s = dt * G.ts * DEV.tempo(dt),
      n = Math.ceil(s / 0.026);
    for (let i = 0; i < n; i++) simula(s / n);
    if (!n) DEV.poe();
    if (G.estado === 'acaba' && (G.tf -= dt) <= 0) encerra();
    else hud.step(dt);
    if (n) {
      stepFx(s);
      ambiente(s, G.t);
    }
    sombraPes();
  } else if (G.estado !== 'pausa') {
    // menu: câmera passeia pelo pátio, arma escolhida gira à frente
    mt += dt;
    const a = mt * 0.045 + 0.6;
    pes.count = 0;
    luzMao(dt);
    camera.position.set(Math.cos(a) * 25, 5.4 + Math.sin(mt * 0.1) * 1.2, 2 + Math.sin(a) * 13);
    camera.rotation.set(0, 0, 0);
    camera.lookAt(0, 4.4, -5);
    if (camera.fov !== 58) {
      camera.fov = 58;
      camera.updateProjectionMatrix();
    }
    G.t = mt;
    stepFx(dt);
    ambiente(dt, mt);
    if (G.estado === 'menu') {
      const v = vm.cur;
      repouso(v);
      armaNoAr(v, 0.12, 1.25 + Math.sin(mt * 0.35) * 0.7, 1);
      if (v.piv.coil) v.piv.coil.rotation[v.f.pivos.coil.eixo || 'x'] = mt;
      vmSun.position.set(-2, 3, 3);
      vmSun.intensity = 3.4;
    } else vm.root.visible = false;
  }
  if (opt.q === 'auto' && (G.estado === 'jogo' || G.estado === 'menu') && document.visibilityState === 'visible') {
    acc = lerp(acc || raw, raw, 0.04);
    lento = acc > 0.0235 ? lento + raw : 0;
    if (lento > 2.2) {
      lento = 0;
      acc = 0.016;
      if (prK > 0.72) {
        prK -= 0.16;
        tamanho();
      } else if (q.n > 0) {
        const n = q.n - 1;
        opt.q = String(n);
        qualidade();
        opt.q = 'auto';
      } else if (prK > 0.5) {
        prK -= 0.1;
        tamanho();
      }
    }
  }
  renderer.info.reset();
  if (G.estado !== 'pausa' || nF % 6 === 0) desenha();
  nF++;
  DEV.mede(raw, performance.now() - t0);
}
// Monta modelos e compila shaders antes da partida, para nada engasgar no primeiro tiro.
function aquece() {
  for (const t of [0, 1]) {
    sentGeo(t);
    zepGeo(t);
  }
  for (const h in CICLASSE) for (const n of [0, 1]) corpoGeo(h, n);
  for (const w of PRIM) {
    armaTP(w);
    armaPerto(w);
  }
  for (const k in GRAN) grenadeGeo(k);
  vm.quieto = 1;
  for (const id of PRIM) for (const m of MIRAS_DE[id]) view(id, m);
  for (const id of [...SEC, 'colosso']) view(id);
  vm.quieto = 0;
  menuUI();
  for (const k in vm.views) vm.views[k].r.visible = true;
  const m = malha(armaTP('rifle'), matMan);
  m.frustumCulled = false;
  m.position.set(0, 1, 0);
  m.scale.setScalar(0.001);
  scene.add(m);
  const bs = [0, 1].map(team => {
    const b = new Actor('x', team === 0 ? 1 : 1);
    b.team = team;
    b.cls = CLS_PADRAO[0];
    b.wid = 'rifle';
    b.man = new Man(b);
    b.man.dress();
    b.man.root.position.set(team, 0, 0);
    b.man.pele.frustumCulled = false;
    return b;
  });
  const s = labelSprite('.', '#fff');
  s.scale.set(0.0001, 0.0001, 1);
  scene.add(s);
  wrG.visible = arrG.visible = vmFlash.visible = true;
  vmFlash.scale.setScalar(0.001);
  luzS.on.value = 1;
  desenha();
  vm.amp = 4;
  renderLuneta(vm.views['agulha|luneta']);
  wrG.visible = arrG.visible = vmFlash.visible = false;
  s.visible = false;
  for (const b of bs) {
    scene.remove(b.man.root);
    if (b.man.tag) scene.remove(b.man.tag);
  }
  menuUI();
}
(async () => {
  const b = $('jogar'),
    tick = async k => {
      b.textContent = `Acendendo a caldeira, ${Math.round(k * 100)}%`;
      await new Promise(r => setTimeout(r));
    };
  try {
    await tick(0.05);
    await Promise.race([
      Promise.all(
        ['400 40px "League Gothic"', '600 20px "Libre Franklin"', '700 20px "Libre Franklin"'].map(f =>
          document.fonts.load(f),
        ),
      ),
      new Promise(r => setTimeout(r, 2500)),
    ]).catch(() => {});
    const sol = Promise.all([carregaSoldados(), carregaMaos(), carregaArmas3p()]);
    await buildWorld(tick);
    await sol;
    initFx();
    initView();
    montaReflexos();
    ligaClima(1);
    buildNav();
    buildMapImg();
    await tick(0.95);
    renderIcons(renderer);
    menuUI();
    qualidade();
    await tick(0.98);
    aquece();
    clearTimeout(window.__t);
    b.textContent = 'Iniciar partida';
    b.disabled = false;
    requestAnimationFrame(quadro);
  } catch (e) {
    console.error(e);
    clearTimeout(window.__t);
    b.textContent = 'Este navegador não conseguiu iniciar o WebGL';
  }
})();
