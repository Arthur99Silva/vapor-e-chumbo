// Renderização: passes, imagem final, resolução e o desenho do quadro.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {clamp, lerp, PI, suave, V3} from '../nucleo/util.ts';
import {_v1} from '../nucleo/rascunho.ts';
import {G, P} from '../regras/estado.ts';
import {SUN} from '../regras/medidas.ts';
import {opt} from '../regras/escolhas.ts';
import {camera, renderer, scene, sun, vmCam, vmScene} from './cena.js';
import {climaV} from './clima.js';
import {poeQ, q, Q} from './qualidade.js';
import {lunetaAlvo, luzS, renderLuneta} from '../armas/luneta.js';
import {glowPts} from '../mundo/halos.js';
import {PA, PN} from '../efeitos/particulas.js';
import {vm} from '../jogador/vm.js';
import {DEV} from '../dev/estado.js';

let composer, bloomP, finalP;
export let prK = 1;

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

export function qualidade() {
  const n = opt.q === 'auto' ? 2 : +opt.q;
  poeQ({...Q[n]});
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

export function baixaResolucao(d) {
  prK -= d;
  tamanho();
}

// Quadros já desenhados: as sombras e as miudezas não são refeitas em todos.
export const quadros = {n: 0};

export function desenha() {
  const vl = vm.cur,
    lj = P && P.alive && (G.estado === 'jogo' || G.estado === 'acaba' || G.estado === 'pausa'),
    la = lj ? suave(P.ads) : 0;
  if (la > 0.1 && vl.pip) renderLuneta(vl);
  if (!lj) luzS.on.value = 0;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = quadros.n % [3, 2, 1][q.n] === 0 || quadros.n < 4;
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
