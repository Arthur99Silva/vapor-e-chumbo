// O que se vê em volta do mapa: canos de fachada, estandartes e os prédios ao longe.
import * as THREE from 'three';
import {lerp, TAU} from '../../nucleo/util.ts';
import {semeia, spick, sr} from '../../nucleo/sorteio.js';
import {ligaLuz} from '../../render/estilo.js';
import {skyMat} from '../../render/cena.js';
import {blot, cv, escorre, toTex} from '../../render/textura.js';
import {chimney, pipe} from '../basicas.js';
import {det, prop} from '../pinceis.js';
import {poeNaCena} from '../pose.js';

/** Cano que sobe e corre na parede, com braçadeiras. Os pontos ficam na parede; ele passa 20 cm à frente. */
export function tuboDeFachada(pontos, nx, nz, r) {
  const fora = ([x, y, z], d) => [x + nx * d, y, z + nz * d];
  pipe(
    pontos.map(p => fora(p, 0.2)),
    r,
  );
  pontos.slice(1).forEach((b, i) => {
    const a = pontos[i],
      n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.7));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n,
        c = [0, 1, 2].map(j => lerp(a[j], b[j], t));
      det.box(nx ? 0.2 : 0.09, 0.09, nz ? 0.2 : 0.09, 'gun', ...fora(c, 0.1));
    }
  });
}

/** Dois canos no rodapé, que entram na parede nas pontas. x, z: o meio deles; s: de que lado começam as abraçadeiras. */
export function canosDeRodape(x, z, nx, nz, comp, s) {
  const eixo = nx ? 'z' : 'x',
    em = (u, d) => (nx ? [x + nx * d, z + s * u] : [x + s * u, z + nz * d]), // u ao longo da parede, d para fora dela
    a = -comp / 2,
    b = comp / 2;
  for (const [y, r, q] of [
    [0.42, 0.1, 'copper'],
    [0.74, 0.07, 'verdi'],
  ]) {
    const P = (u, d) => {
      const [X, Z] = em(u, d);
      return [X, y, Z];
    };
    prop.cyl(r, r, comp, q, ...P(0, 0.22), eixo, 12);
    for (const u of [a, b])
      prop
        .sph(r * 1.02, q, ...P(u, 0.22), 1, 1, 1, 10)
        .limb(P(u, 0.22), P(u, -0.05), r, r, q, 12)
        .cyl(r * 1.6, r * 1.6, 0.04, 'brassD', ...P(u, 0.02), nx ? 'x' : 'z', 12);
    for (let u = a + 1.1; u < b - 0.4; u += 2.1)
      det
        .cyl(r * 1.45, r * 1.45, 0.08, 'brassD', ...P(u, 0.22), eixo, 12)
        .box(nx ? 0.2 : 0.07, 0.16, nx ? 0.07 : 0.2, 'gun', ...P(u + 0.6, 0.1));
  }
}

/* ───── Estandartes ───── */

const PANO = [null, null];

// Tecido do time, que ondula com o vento.
function pano(k) {
  if (PANO[k]) return PANO[k];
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
  return (PANO[k] = m);
}

const FOLHA = new THREE.PlaneGeometry(2.4, 5.2, 8, 24);

export function estandarte(x, y, z, nx, nz, time) {
  const b = new THREE.Mesh(FOLHA, pano(time)),
    e = 0.72,
    ry = Math.atan2(nx, nz);
  b.position.set(x, y, z);
  b.scale.setScalar(e);
  b.rotation.y = ry;
  b.castShadow = b.receiveShadow = true;
  poeNaCena(b);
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

/* ───── Horizonte ───── */

/** Prédios, cúpulas e chaminés ao longe, em roda. vao: [x0, z0, x1, z1] onde não nasce nenhum. */
export function horizonte({semente, vao: [x0, z0, x1, z1] = [0, 0, 0, 0]}) {
  semeia(semente);
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * TAU + sr(-0.05, 0.05),
      d = sr(66, 125),
      X = Math.cos(a) * d * 1.15,
      Z = Math.sin(a) * d,
      w = sr(8, 18),
      h = sr(9, 27);
    if (X > x0 && X < x1 && Z > z0 && Z < z1) continue;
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
}
