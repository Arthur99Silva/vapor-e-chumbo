// Arte estilizada: meia-Lambert, contorno e a separação entre luz do céu e de lâmpada.
import * as THREE from 'three';
import {clamp} from '../nucleo/util.ts';
import {HX, HZ, SUN} from '../regras/medidas.ts';
import {E_MAX, GRADE, luzU, vec} from './luz-dados.js';
import {AMBAR, ARDOSIA, ARTE_U, arteU} from './arte.js';
import {renderer, scene, vmScene} from './cena.js';

// Liga ou desliga uma das três chaves (aOn, sOn, dOn) em todos os materiais, inclusive nos prontos do three.
export function ligaUni(k, v) {
  arteU[k].value = v;
  for (const n in THREE.ShaderLib) {
    const u = THREE.ShaderLib[n].uniforms;
    if (u && u[k]) u[k].value = v;
  }
  for (const c of [scene, vmScene])
    c.traverse(o => {
      for (const m of [].concat(o.material || [])) {
        const u = renderer.properties.get(m).uniforms;
        if (u && u[k]) u[k].value = v;
      }
    });
}

// Nenhuma sombra cai no preto: o fundo da escala é ardósia.
const pisoSombra = s => {
  if (!s.fragmentShader.includes('float alS'))
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      '{float alS=dot(outgoingLight,vec3(.3,.5,.2));outgoingLight+=mix(vec3(.0065,.0085,.0165),vec3(.0016,.0036,.0038),sOn)*aOn*(1.-smoothstep(0.,.07,alS));}\n#include <opaque_fragment>',
    );
};

/* Corpo e arma: meia-Lambert no lugar da difusa comum. gPele marca a pele. O mapa de sombra apagaria as costas do próprio corpo, então a parte que dobra
   lê a sombra adiantada 75 cm na direção do sol: vale a parede entre ele e o soldado, não o soldado. */
export function estilo(s) {
  Object.assign(s.uniforms, arteU);
  let n = 0;
  const tr = (t, a, b) => {
      const r = t.replace(a, b);
      if (r !== t) n++;
      return r;
    },
    C = THREE.ShaderChunk;
  let re = tr(
    C.lights_physical_pars_fragment,
    /float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);\s*vec3 irradiance = dotNL \* directLight\.color;/,
    'float nlA=dot(geometryNormal,directLight.direction),dotNL=saturate(nlA);vec3 irradiance=dotNL*directLight.color;',
  );
  re = tr(
    re,
    'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
    `{float hl=nlA*.5+.5;hl*=hl;vec3 dA=directLight.color*mix(dotNL,hl*.92,aOn)*BRDF_Lambert(material.diffuseColor);
    float fx=(nlA-.04)/.3;dA+=directLight.color*RECIPROCAL_PI*material.diffuseColor*vec3(1.,.4,.27)*exp(-fx*fx)*gPele*aOn*mix(.03,.22,smoothstep(.06,.34,dot(material.diffuseColor,vec3(.3,.5,.2))));reflectedLight.directDiffuse+=dA;}`,
  );
  const sb = tr(
    C.lights_fragment_begin,
    /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap\[ i \],[^;]*?)vDirectionalShadowCoord\[ i \] \) : 1\.0;/,
    (_, g) =>
      `if(directLight.visible&&receiveShadow){float sC=${g}vDirectionalShadowCoord[ i ] );if(aOn>0.){vec4 cA=vDirectionalShadowCoord[ i ];cA.z-=.005*cA.w;float sA=${g}cA );sC=mix(sC,mix(sA,sC,smoothstep(.02,.5,dot(geometryNormal,directLight.direction))),aOn);}directLight.color*=sC;}`,
  );
  if (n < 3) console.warn('Arte: trecho do three não encontrado', n);
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', `#include <common>${ARTE_U}uniform vec4 calor;float gPele=0.;`)
    .replace('#include <lights_physical_pars_fragment>', re)
    .replace('#include <lights_fragment_begin>', sb);
  pisoSombra(s);
}

// Contorno: pow(1 − N·V, 3), âmbar do lado do sol e ardósia do lado da sombra, mais forte no que aponta para o céu. Sobre pano de time, herda a cor do time.
export const contorno = (
  n,
  k,
  cor,
) => `{vec3 nA=normalize(${n})*faceDirection,wA=inverseTransformDirection(nA,viewMatrix);float fA=pow(1.-max(dot(nA,normalize(vViewPosition)),0.),3.)*(.45+.55*smoothstep(-.6,.7,wA.y));
  totalEmissiveRadiance+=mix(mix(vec3(.3,.42,.74),vec3(.30,.50,.52),sOn),mix(vec3(1.25,.8,.4),vec3(.62,.50,.30),sOn),smoothstep(-.15,.75,dot(wA,${vec([SUN.x, SUN.y, SUN.z])})))*${cor}*fA*${k};}`;

/* Clima sombrio sem recalcular nada: a luz assada soma céu (quase cinza) e lâmpada (âmbar forte). Como as duas cores são conhecidas, um sistema de duas equações
   devolve quanto veio de cada uma. O céu cai para petróleo e afunda nos cantos; a lâmpada fica e esquenta. */
const CEU = [1, 0.865, 0.71],
  LB = 0.17,
  PETROLEO = [0.138, 0.212, 0.22],
  OLEO = [1.55, 1.08, 0.62]; // cor do céu na luz assada; quanto a lâmpada tem de azul; tinta do céu e da lâmpada no clima sombrio

const SOMBRIO_GL = `vec3 sombrio(vec3 E){float b=max(0.,(E.r*${CEU[2]}-E.b)/${(CEU[2] - LB).toFixed(3)}),a=max(0.,E.r-b);return vec3(${PETROLEO.join(',')})*a*sqrt(min(a*.34,1.4))+clamp(E-a*vec3(${CEU.map(x => x.toFixed(3)).join(',')}),vec3(0.),b*vec3(1.,.72,.42))*vec3(${OLEO.map(x => x.toFixed(2)).join(',')})*(1.+.3*b/(1.+b));}`;

export const sombrioJS = E => {
  const b = Math.max(0, (E[0] * CEU[2] - E[2]) / (CEU[2] - LB)),
    a = Math.max(0, E[0] - b),
    k = a * Math.sqrt(Math.min(a * 0.34, 1.4));
  return PETROLEO.map(
    (p, i) => p * k + clamp(E[i] - a * CEU[i], 0, b * [1, 0.72, 0.42][i]) * OLEO[i] * (1 + (0.3 * b) / (1 + b)),
  );
};

// modo 0: só a grade do ar; 1: bloco com mapa próprio; 2: piso
export function ligaLuz(s, modo) {
  Object.assign(s.uniforms, luzU, arteU);
  if (modo === 1)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 lm;varying vec2 vLm;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLm=lm;');
  pisoSombra(s);
  s.fragmentShader = s.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>${ARTE_U}uniform float luzOn;uniform sampler3D luzA,luzB,luzC,luzD;uniform sampler2D luzP,luzG;${modo === 1 ? 'varying vec2 vLm;' : ''}${SOMBRIO_GL}float molha=0.;`,
    )
    .replace(
      '#include <lights_fragment_maps>',
      `#include <lights_fragment_maps>
      if(luzOn>.5){vec3 wp=cameraPosition+vFogDir,wn=inverseTransformDirection(normal,viewMatrix),wg=inverseTransformDirection(nonPerturbedNormal,viewMatrix),wr=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
        vec3 q=((wp+wg*.3-${vec(GRADE.o)})/${vec(GRADE.p)}+.5)/${vec(GRADE.n)};vec3 e0=texture(luzA,q).rgb;e0*=e0*${E_MAX.toFixed(1)};vec3 ex=texture(luzB,q).rgb*4.-2.,ey=texture(luzC,q).rgb*4.-2.,ez=texture(luzD,q).rgb*4.-2.;
        vec3 En=e0*max(vec3(.06),1.+ex*wn.x+ey*wn.y+ez*wn.z);
        ${modo ? `vec3 Eg=e0*max(vec3(.06),1.+ex*wg.x+ey*wg.y+ez*wg.z),Em=texture2D(${modo === 1 ? 'luzP,vLm' : `luzG,(wp.xz+vec2(${HX}.,${HZ}.))/vec2(${HX * 2}.,${HZ * 2}.)`}).rgb;Em*=Em*${E_MAX.toFixed(1)};En=Em*clamp(En/max(Eg,vec3(.001)),.45,1.7);` : ''}
        if(aOn>0.){ // remapeia: luz quente de lâmpada e fornalha fica âmbar, o resto esfria; o que é escuro ganha um fundo ardósia
          float aL=dot(En,vec3(.3,.5,.2)),aQ=smoothstep(1.55,3.1,En.r/max(En.b,.03));vec3 aE=En*mix(${vec(ARDOSIA)},${vec(AMBAR)},aQ)+vec3(.055,.08,.165)*(1.-smoothstep(0.,1.1,aL));if(sOn>0.)aE=mix(aE,sombrio(En),sOn);En=mix(En,aE,aOn);}
        irradiance=vec3(0.);iblIrradiance=En;vec3 Er=e0*max(vec3(.06),1.+ex*wr.x+ey*wr.y+ez*wr.z);float sA=sOn*aOn;if(sA>0.)Er=mix(Er,sombrio(Er),sA);float oc=dot(Er,vec3(.3,.5,.2));radiance=radiance*mix(vec3(oc),Er,.45)/(oc+.0001)*mix(clamp(.3*oc+.4*sqrt(oc),.06,1.12),clamp(.5*oc+.8*sqrt(oc),.12,1.35),sA)*(1.-.25*material.roughness)+Er*(.03+.16*material.roughness+sA*(.07+.24*molha));${modo ? 'float om=dot(Em,vec3(.3,.5,.2))/max(dot(Eg,vec3(.3,.5,.2)),.001);radiance*=clamp(om,.15,1.);' : ''}}`,
    );
}
