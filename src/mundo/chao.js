// Poças, folhas e manchas no chão.
import * as THREE from 'three';
import {clamp, PI, TAU} from '../nucleo/util.ts';
import {semeia, sr} from '../nucleo/sorteio.js';
import {HX, HZ} from '../regras/medidas.ts';
import {COL} from '../regras/colisao.ts';
import {MAPA, PLANTA} from '../regras/mapa.ts';
import {blot, cv} from '../render/textura.js';
import {ligaLuz} from '../render/estilo.js';
import {cenario} from '../render/cena.js';

let mat = null;

const material = () => {
  const m = new THREE.MeshStandardMaterial({
    roughness: 0.95,
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: false,
  });
  m.onBeforeCompile = s => ligaLuz(s, 2);
  return m;
};

/** Camada única sobre o piso: poças, óleo, sujeira no pé das coisas e as manchas do mapa (brita dos trilhos, fuligem). */
export function groundLayer() {
  const K = 24,
    w = HX * 2 * K,
    h = HZ * 2 * K,
    a = cv(w, h),
    r = cv(w, h),
    pisos = jeito => PLANTA.filter(p => p.tipo === 'piso' && p.jeito === jeito),
    {n: nPocas, x: px, z: pz} = MAPA.pocas;
  r.fillStyle = '#fff';
  r.fillRect(0, 0, w, h);
  const T = (x, z) => [(x + HX) * K, (z + HZ) * K],
    area = p => a.fillRect(...T(p.x0, p.z0), (p.x1 - p.x0) * K, (p.z1 - p.z0) * K);
  semeia(88);
  a.filter = 'blur(10px)';
  a.fillStyle = 'rgba(24,24,25,.85)';
  pisos('brita').forEach(area);
  a.fillStyle = 'rgba(18,18,19,.8)';
  pisos('fuligem').forEach(area);
  a.filter = 'none';
  for (const p of pisos('brita'))
    for (let i = 0; i < 3600 * ((p.x1 - p.x0) / 80) * ((p.z1 - p.z0) / 3.8); i++) {
      const [x, y] = T(sr(p.x0, p.x1), sr(p.z0 - 0.2, p.z1 + 0.2)),
        v = sr(50, 120) | 0;
      a.fillStyle = `rgba(${(v * 0.8) | 0},${(v * 0.8) | 0},${(v * 0.8) | 0},.8)`;
      a.fillRect(x, y, sr(2, 5), sr(2, 5));
    }
  blot(a, w, 60, ['#0b0b0c', '#23201c'], 20, 90, '66');
  for (let i = 0; i < nPocas; i++) {
    const [x, y] = T(sr(...px), sr(...pz));
    a.save();
    r.save();
    for (const c of [a, r]) {
      c.filter = 'blur(3px)';
      c.beginPath();
    }
    const R = sr(12, 46),
      off = sr(9);
    for (let k = 0; k <= 26; k++) {
      const t = (k / 26) * TAU,
        q = R * (0.74 + 0.26 * Math.sin(t * 3 + off) * Math.cos(t * 2 + off * 2));
      for (const c of [a, r]) c.lineTo(x + Math.cos(t) * q * 1.5, y + Math.sin(t) * q);
    }
    a.fillStyle = 'rgba(17,18,19,.7)';
    a.fill();
    r.fillStyle = '#0a0a0a';
    r.fill();
    a.restore();
    r.restore();
  }
  a.filter = 'blur(9px)';
  for (const c of COL) {
    if (c.y0 > 0.3 || c.ns || c.y1 > 25) continue;
    const k = clamp(c.y1 * 0.3, 0.15, 0.4); // sujeira acumulada no pé das coisas; a sombra vem da luz calculada
    a.fillStyle = `rgba(6,4,3,${k})`;
    const e = 7,
      [x, y] = T(c.x0, c.z0);
    if (c.k === 'c') {
      a.beginPath();
      a.arc(...T(c.x, c.z), c.r * K + e, 0, TAU);
      a.fill();
    } else a.fillRect(x - e, y - e, (c.x1 - c.x0) * K + e * 2, (c.z1 - c.z0) * K + e * 2);
  }
  a.fillStyle = 'rgba(6,4,3,.8)';
  a.fillRect(0, 0, w, 12);
  a.fillRect(0, h - 12, w, 12);
  a.fillRect(0, 0, 12, h);
  a.fillRect(w - 12, 0, 12, h);
  a.filter = 'none';
  const map = new THREE.CanvasTexture(a.c),
    rm = new THREE.CanvasTexture(r.c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  mat ||= material();
  for (const t of [mat.map, mat.roughnessMap]) t?.dispose();
  mat.map = map;
  mat.roughnessMap = rm;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(HX * 2, HZ * 2), mat);
  m.userData.semLuz = 1;
  m.rotation.x = -PI / 2;
  m.position.y = 0.012;
  m.receiveShadow = true;
  m.renderOrder = 1;
  cenario.add(m);
}
