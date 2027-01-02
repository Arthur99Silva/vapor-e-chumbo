// Menu dev: clima, visões de depuração, colisão, rotas e medidor.
import * as THREE from 'three';
import {$} from '../nucleo/dom.js';
import {TAU} from '../nucleo/util.ts';
import {A, G} from '../regras/estado.ts';
import {COL} from '../regras/colisao.ts';
import {NAV, OKN} from '../regras/navegacao.ts';
import {luzU} from '../render/luz-dados.js';
import {arteU} from '../render/arte.js';
import {ligaLuz, ligaUni} from '../render/estilo.js';
import {forcaBrasa, hemi, renderer, scene, sky, sun, vmScene} from '../render/cena.js';
import {CLIMA} from '../render/climas.js';
import {ligaClima} from '../render/clima.js';
import {luzAr} from '../render/luz.js';
import {q} from '../render/qualidade.js';
import {DEV} from './estado.js';
import {mil} from './dados.js';

/** Outro mapa: as linhas de colisão e de rota são as dele. */
DEV.trocouMapa = () => {
  for (const k of ['cxG', 'rtG', 'rtL'])
    if (DEV[k]) {
      scene.remove(DEV[k]);
      DEV[k].geometry.dispose();
      DEV[k] = null;
    }
  DEV.linhas();
  DEV.poeVisao('normal'); // a visão de depuração guarda os objetos que escondeu
  DEV.imagem();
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
    forcaBrasa(DEV.luz ? CLIMA.mol : CLIMA.mol * 1.9);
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
