// Troca de clima ao vivo: luz, céu, névoa e reflexo.
import * as THREE from 'three';
import {PI, TAU} from '../nucleo/util.ts';
import {_s, semeia, sr} from '../nucleo/sorteio.js';
import {arteU} from './arte.js';
import {ligaUni} from './estilo.js';
import {hemi, renderer, scene, skyMat, sun, vmScene} from './cena.js';
import {climaE, trocaClima} from './climas.js';
import {glowPts} from '../mundo/halos.js';
import {smokeS} from '../mundo/fumaca.js';
import {vmSun} from '../jogador/vista.js';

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
export function montaReflexos() {
  climaE[0] = scene.environment;
  const _g = _s,
    pm = new THREE.PMREMGenerator(renderer),
    s = new THREE.Scene(),
    m = skyMat.clone();
  m.uniforms.sOn.value = 1;
  m.uniforms.k.value = 0;
  m.toneMapped = false;
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), m));
  semeia(404);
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
  semeia(_g);
}

export let climaV = -1;
let climaR = null;

/** Outro mapa: as lâmpadas, a fumaça e o mostrador do relógio são os dele. */
export function refazClima() {
  const v = climaV;
  climaV = -1;
  climaR = null;
  ligaClima(v);
}

export function ligaClima(v) {
  if (v === climaV || !glowPts) return;
  climaV = v;
  const K = trocaClima(v);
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
