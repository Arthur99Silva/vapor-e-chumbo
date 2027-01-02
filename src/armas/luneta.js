// Luneta com imagem própria dentro da lente.
import * as THREE from 'three';
import {PI, V3} from '../nucleo/util.ts';
import {MIRA} from '../regras/armas.ts';
import {P} from '../regras/estado.ts';
import {camera, renderer, scene, vmCam} from '../render/cena.js';
import {optica} from './miras.js';
import {corRet, FIM, mats, retTx} from './reticulas.js';
import {glowPts} from '../mundo/halos.js';
import {PA, PN} from '../efeitos/particulas.js';

// Lente com ampliação: mostra a cena vista pela câmera da luneta, com sombra de pupila quando o olho sai do eixo.
export const luzS = {tela: {value: null}, on: {value: 0}, olho: {value: V3(0, 0, 0.08)}};

export function lenteMat(m) {
  return (
    mats[m] ||
    (mats[m] = new THREE.ShaderMaterial({
      uniforms: {t: {value: retTx(m)}, cor: corRet, r: {value: optica(m).r}, er: {value: MIRA[m].er}, ...luzS},
      vertexShader:
        'varying vec2 q;uniform float r;void main(){q=position.xy/r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 q;uniform sampler2D t,tela;uniform vec3 cor,olho;uniform float on,er;void main(){float l=length(q);vec2 c=-olho.xy*20.;float dz=abs(olho.z-er);float ab=1.02-dz*2.6;float pu=smoothstep(ab,ab-.13,length(q-c));
      vec2 b=q*(1.+.05*l*l);vec2 u=b*.5+.5;float k=.006*l*l;vec3 p=vec3(texture2D(tela,u+b*k).r,texture2D(tela,u).g,texture2D(tela,u-b*k).b);p=p*vec3(.98,1.02,.97)*1.12;
      vec4 g=texture2D(t,q*.5*.985+.5);p*=1.-g.r*.96;p+=cor*(g.g*2.4+textureLod(t,q*.4925+.5,4.).g*.3);p*=pu*mix(1.,.62,smoothstep(.72,1.,l));
      vec3 e=mix(vec3(.018,.022,.026),vec3(.11,.13,.15),smoothstep(.3,-.9,q.y+q.x*.5))+vec3(.5,.54,.58)*smoothstep(.1,0.,abs(length(q-vec2(-.3,.35))-.62))*.12;p=mix(e,p,on)+vec3(.35,.5,.48)*smoothstep(.12,0.,abs(length(q-vec2(-.18,.2))-.78))*.035*on;gl_FragColor=vec4(p,1.);${FIM}`,
    }))
  );
}

const lunCam = new THREE.PerspectiveCamera(10, 1, 0.25, 420);
let lunRT = null;

export function lunetaAlvo(n) {
  const s = [420, 720, 1024][n],
    a = [0, 2, 4][n];
  if (lunRT && lunRT.width === s && lunRT.samples === a) return;
  if (lunRT) lunRT.dispose();
  lunRT = new THREE.WebGLRenderTarget(s, s, {type: THREE.HalfFloatType, samples: a});
  luzS.tela.value = lunRT.texture;
}

export function renderLuneta(v) {
  const F = Math.tan((camera.fov * PI) / 360),
    cob = v.raio / v.er / Math.tan((vmCam.fov * PI) / 360);
  lunCam.fov = (Math.atan((cob * F) / (P ? P.amp : 4)) * 360) / PI;
  lunCam.position.copy(camera.position);
  lunCam.quaternion.copy(camera.quaternion);
  lunCam.updateProjectionMatrix();
  const k = lunRT.height / 2 / Math.tan((lunCam.fov * PI) / 360),
    dn = scene.fog.density,
    ac = renderer.autoClear;
  PA.m.uniforms.k.value = PN.m.uniforms.k.value = glowPts.material.uniforms.s.value = k;
  scene.fog.density = dn * 0.55;
  renderer.autoClear = true;
  renderer.setRenderTarget(lunRT);
  renderer.render(scene, lunCam);
  renderer.setRenderTarget(null);
  renderer.autoClear = ac;
  scene.fog.density = dn;
}
