// Cena, céu, sol e as duas câmeras: a do mundo e a da arma em primeira pessoa.
import * as THREE from 'three';
import {$} from '../nucleo/dom.js';
import {SUN} from '../regras/medidas.ts';
import {HASH} from './ruido.js';
import './nevoa.js';

export const renderer = new THREE.WebGLRenderer({canvas: $('c'), antialias: true, powerPreference: 'high-performance'});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.info.autoReset = false;

export const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(75, 1, 0.05, 420);

scene.fog = new THREE.FogExp2(0x9c9384, 0.0105);
camera.rotation.order = 'YXZ';
camera.layers.enable(1);

export const vmScene = new THREE.Scene(),
  vmCam = new THREE.PerspectiveCamera(52, 1, 0.01, 12);

export const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {sun: {value: SUN}, t: {value: 0}, k: {value: 1}},
  vertexShader:
    'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 d;uniform vec3 sun;uniform float t,k;${HASH}
  float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+1.7;a*=.5;}return s;}
  void main(){vec3 n=normalize(d);float y=max(n.y,0.);float sd=max(dot(n,sun),0.);
   float ls=smoothstep(-.4,1.,dot(normalize(n.xz+1e-4),normalize(sun.xz)));vec3 hz=mix(vec3(.4,.4,.39),vec3(.92,.58,.27),ls),md=mix(vec3(.3,.35,.38),vec3(.52,.46,.36),ls),zn=vec3(.09,.17,.23);
   vec3 c=mix(hz,md,smoothstep(0.,.2,y));c=mix(c,zn,smoothstep(.12,.72,y));
   c+=vec3(1.,.6,.24)*pow(sd,5.)*.5+vec3(1.,.76,.42)*pow(sd,40.)*.8+vec3(1.,.88,.62)*smoothstep(.9978,.9993,sd)*9.*k;
   vec2 q=n.xz/(y+.16);float f=fb(vec3(q*1.25+t*.006,t*.01)),f2=fb(vec3(q*1.25+sun.xz*.22+t*.006,t*.01));float cl=smoothstep(.4,.7,f)*smoothstep(.0,.2,y);
   vec3 cc=mix(vec3(.17,.18,.21),vec3(1.06,.8,.52),clamp((f-f2)*4.4+.36,0.,1.))+vec3(1.,.66,.32)*pow(sd,7.)*.7;c=mix(c,cc,cl*.88);
   if(n.y<0.)c=mix(hz,vec3(.07,.075,.08),smoothstep(0.,-.2,n.y));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`,
});

export const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), skyMat);
sky.frustumCulled = false;
sky.renderOrder = -10;
export const sun = new THREE.DirectionalLight(0xffbe74, 5.2);
sun.position.copy(SUN).multiplyScalar(90);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.05;
Object.assign(sun.shadow.camera, {left: -50, right: 50, top: 38, bottom: -38, near: 20, far: 170});
scene.add(sun, sun.target);
export const hemi = new THREE.HemisphereLight(0xb2c4d0, 0x86735c, 2.25);
scene.add(hemi);
export const flashL = new THREE.PointLight(0xffb35c, 0, 16, 1.8);
scene.add(flashL);

/** Tudo o que é do mapa. Trocar de mapa é esvaziar este grupo. */
export const cenario = new THREE.Group();
scene.add(cenario);

// A luz viva do metal derretido. Fica na cena mesmo apagada: mudar a quantidade de luzes faria todos os materiais compilarem de novo.
const brasaL = new THREE.PointLight(0xff7a2c, 0, 17, 1.7);
let acesa = false;
scene.add(brasaL);
export function acendeBrasa(x, y, z) {
  acesa = true;
  brasaL.position.set(x, y, z);
  brasaL.intensity = 46;
}
export function apagaBrasa() {
  acesa = false;
  brasaL.intensity = 0;
}
/** Muda a força da brasa, se o mapa tem uma. */
export function forcaBrasa(I) {
  if (acesa) brasaL.intensity = I;
}
