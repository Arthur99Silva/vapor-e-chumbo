// Máquinas com movimento: pistões, caçamba e estandartes.
import * as THREE from 'three';
import {damp, PI, TAU} from '../nucleo/util.ts';
import {semeia} from '../nucleo/sorteio.js';
import {addCyl} from '../regras/colisao.ts';
import {blot, cv, escorre, toTex} from '../render/textura.js';
import {ligaLuz} from '../render/estilo.js';
import {Painter} from '../render/pintor.ts';
import {scene, skyMat} from '../render/cena.js';
import {movers} from './pontos.js';
import {prop} from './pecas.js';
import {corrente} from './correntes.js';
import {steam} from '../efeitos/particulas.js';

export function maquinas() {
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
    semeia(60 + k);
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
