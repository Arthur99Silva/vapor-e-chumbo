// Fotos das armas e dos equipamentos para o menu e o HUD.
import * as THREE from 'three';
import {V3} from '../nucleo/util.ts';
import {miraDe, PRIM, SEC} from '../regras/armas.ts';
import {cv} from '../render/textura.js';
import {Painter} from '../render/pintor.ts';
import {gun, pecas} from '../armas/monta-arma.js';
import {optica} from '../armas/miras.js';
import {grenadeGeo, wrench} from '../armas/granadas.js';
import {IC} from './icones.js';

// Silhuetas usadas no menu e na lista de abates.
export const ICO = {};

export function renderIcons(renderer) {
  const w = 360,
    h = 120,
    rt = new THREE.WebGLRenderTarget(w, h, {samples: 4}),
    sc = new THREE.Scene(),
    cam = new THREE.OrthographicCamera(-0.6, 0.6, 0.2, -0.2, 0.01, 5),
    mt = new THREE.MeshBasicMaterial({color: 0xffffff}),
    buf = new Uint8Array(w * h * 4);
  const shot = (id, geos) => {
    sc.clear();
    const bb = new THREE.Box3();
    for (const [g, p] of geos) {
      const m = new THREE.Mesh(g, mt);
      if (p) m.position.set(...p);
      sc.add(m);
      bb.expandByObject(m, true);
    }
    const c = bb.getCenter(V3()),
      s = bb.getSize(V3()),
      k = Math.max((s.z / 2) * 1.04, (s.y / 2) * 1.04 * 3);
    cam.left = -k;
    cam.right = k;
    cam.top = k / 3;
    cam.bottom = -k / 3;
    cam.position.set(2, c.y, c.z);
    cam.lookAt(0, c.y, c.z);
    cam.updateProjectionMatrix();
    renderer.setRenderTarget(rt);
    renderer.setClearColor(0, 0);
    renderer.clear();
    renderer.render(sc, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
    renderer.setRenderTarget(null);
    const x = cv(w, h),
      im = x.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const a = buf[((h - 1 - j) * w + i) * 4 + 3],
          o = (j * w + i) * 4;
        im.data[o] = 232;
        im.data[o + 1] = 230;
        im.data[o + 2] = 225;
        im.data[o + 3] = a;
      }
    x.putImageData(im, 0, 0);
    let x0 = w,
      x1 = 0;
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++)
        if (im.data[(j * w + i) * 4 + 3] > 40) {
          x0 = Math.min(x0, i);
          x1 = Math.max(x1, i);
        }
    const q = cv(Math.max(8, x1 - x0 + 4), h);
    q.drawImage(x.c, -x0 + 2, 0);
    ICO[id] = q.c.toDataURL();
  };
  for (const id of [...PRIM, ...SEC]) {
    const m = miraDe(id);
    shot(id, pecas(gun(id), m, m === 'ferro' ? null : optica(m).geo));
  }
  const p = new Painter();
  wrench(p);
  shot('chave', [[p.build()]]);
  for (const k of ['frag', 'vapor', 'mina']) shot(k, [[grenadeGeo(k)]]);
  const svg = b =>
    'data:image/svg+xml,' +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="#f6edd8">${b}</svg>`);
  for (const k in IC) ICO[k] = svg(IC[k].replaceAll('var(--f,#14171a)', '#14171a'));
  ICO.valvula = svg(
    '<path d="M20 3a13 13 0 1 0 .1 0zM20 7a9 9 0 1 1-.1 0z" fill-rule="evenodd"/><path d="M18.6 6h2.8v20h-2.8zM10 14.6h20v2.8H10zM17 28h6v9h-6z"/>',
  );
  ICO.barril = svg(
    '<path d="M12 6h16v4h2v20h-2v5H12v-5h-2V10h2z"/><path d="M12 15h16M12 25h16" stroke="#14171a" stroke-width="2"/>',
  );
  rt.dispose();
  mt.dispose();
}
