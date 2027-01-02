// Materiais: o pintado (armas, bonecos e adereços) e o texturizado do cenário.
import * as THREE from 'three';
import {HASH} from './ruido.js';
import {estilo, ligaLuz} from './estilo.js';

// Material "pintado": cor, metal, rugosidade e brilho por vértice; um só material cobre armas, bonecos e adereços.
// O quarto valor de STY, quando negativo, escolhe a superfície: -1 madeira, -2 tecido, -3 couro. Metal é detectado pelo segundo.
// O shader acrescenta veio, trama, grão, arranhões e quinas gastas, com relevo de verdade (perturba a normal).
function paintMaterial(o) {
  const {esc: E, pat = 0.5, rim = 0, quina = [120, 420], fino = 1, cova = 1, luz = 1} = o,
    m = new THREE.MeshStandardMaterial({vertexColors: true, metalness: 1, roughness: 1});
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 mr;varying vec3 vMR;varying vec3 vOP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMR=mr;vOP=position;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vMR;varying vec3 vOP;${HASH}
      vec3 relevo(vec3 p,vec3 n,float h,float fd){vec3 sx=dFdx(p),sy=dFdy(p),a=cross(sy,n),b=cross(n,sx);float d=dot(sx,a)*fd;return normalize(abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b));}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 q=vOP*${E.toFixed(1)};float wn=vn(q)*.6+vn(q*3.1)*.4,sup=floor(.5-min(vMR.z,0.)),alt=0.,rgx=0.,px=length(fwidth(vOP));diffuseColor.rgb*=mix(mix(.74,.88,aOn),mix(1.14,1.1,aOn),wn);bool met=vMR.x>.6;float aS=1.-.65*aOn;
        float perto=1.-smoothstep(${(0.0009 * fino).toFixed(5)},${(0.0042 * fino).toFixed(5)},px);
        vec3 nq=normalize(vNormal);float cu=length(fwidth(nq))/max(px,1e-6),qn=smoothstep(${quina[0].toFixed(1)},${quina[1].toFixed(1)},cu)*smoothstep(.25,.6,wn+.12);
        if(met){if(vColor.r>vColor.b*1.7)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.1,.08),smoothstep(.62,.8,vn(q*.8+7.))*${pat.toFixed(2)}*(1.-qn)*aS);
          float ris=vn(vOP*vec3(1500.,90.,420.)/${fino.toFixed(1)}),fos=smoothstep(.72,.86,vn(vOP*${(cova < 0.4 ? 210 : 640).toFixed(1)}/${fino.toFixed(1)}+3.));fos*=${cova.toFixed(2)}*aS;diffuseColor.rgb*=1.-fos*.3*perto;{float lA=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(diffuseColor.rgb,max(mix(vec3(lA),diffuseColor.rgb,1.2),vec3(0.))*1.1,aOn);}alt=(ris*.00005-fos*.00022)*perto*${fino.toFixed(1)};rgx=(ris-.5)*.16*perto+fos*.2*perto;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(1.35+.3*aOn)+.09,qn*(.75+.2*aOn));rgx-=qn*.12+.05*aOn;}
        else if(sup==1.){float w=vn(vOP*vec3(60.,60.,7.)/${fino.toFixed(1)}),r=sin((vOP.y*210./${fino.toFixed(1)}+vOP.x*120./${fino.toFixed(1)}+w*9.))*.5+.5,f=vn(vOP*vec3(1100.,1100.,46.)/${fino.toFixed(1)});diffuseColor.rgb*=mix(mix(.58,.8,aOn),mix(1.26,1.14,aOn),r*.55+f*.45);alt=(f*.00018+r*.00012)*perto*${fino.toFixed(1)};rgx=(f-.5)*.2;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+.02,qn*.4);}
        else if(sup==2.){float k=${(620 / fino).toFixed(1)};float t=sin((vOP.x+vOP.z)*k+sin(vOP.y*k*.5)*1.2)*sin(vOP.y*k),dob=vn(vOP*vec3(26.,9.,26.)/${fino.toFixed(1)});diffuseColor.rgb*=mix(1.,.95+t*.05,perto)*mix(.8,1.12,dob);alt=(t*.00006*perto+dob*.0055)*${fino.toFixed(1)};}
        else if(sup==3.){float g=vn(vOP*760./${fino.toFixed(1)}),c=abs(vn(vOP*vec3(95.,60.,95.)/${fino.toFixed(1)})-.5)*2.;diffuseColor.rgb*=mix(1.,.82+g*.3,perto)*mix(.72,1.1,smoothstep(0.,.35,c));alt=(g*.0002*perto+smoothstep(0.,.3,c)*.0011)*${fino.toFixed(1)};rgx=(g-.5)*.18*perto;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+.03,qn*.5);}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        'float roughnessFactor=clamp(vMR.y+(wn-.5)*.28*(1.-.5*aOn)+rgx+(met||vMR.y<.2?0.:.14*aOn),.05,1.);',
      )
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMR.x;')
      .replace(
        '#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\nif(alt!=0.)normal=relevo(-vViewPosition,normal,alt,faceDirection);',
      )
      .replace(
        '#include <emissivemap_fragment>',
        'totalEmissiveRadiance+=vColor.rgb*max(vMR.z,0.);' +
          (rim
            ? `float rf=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);float lg=smoothstep(7.,30.,length(vViewPosition));totalEmissiveRadiance+=(vec3(.34,.38,.42)+vColor.rgb*1.6)*rf*${rim.toFixed(2)}*(1.+lg*1.1)+vColor.rgb*lg*.16;`
            : ''),
      );
  };
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    if (rim || !luz) estilo(s);
    if (luz) ligaLuz(s, 0);
  };
  m.customProgramCacheKey = () => 'paint' + JSON.stringify(o);
  return m;
}

export const matProp = paintMaterial({esc: 1.6, quina: [16, 60], fino: 9, cova: 0.25}),
  matGun = paintMaterial({esc: 70, pat: 0.1, cova: 0.18, luz: 0}),
  matMan = paintMaterial({esc: 16, pat: 0.3, rim: 0.36, quina: [55, 190], fino: 2.6, cova: 0.5});

/* Micro-acabamento por superfície, todo no shader e desligável (dOn). molha vai de 0 a 1: alisa o relevo, baixa a rugosidade e recebe o reflexo das lâmpadas em ligaLuz.
   Tijolo: grão de pincel, umidade que sobe do chão com borda irregular, limo e salitre. Ferro: ferrugem nas manchas, escorrida para baixo. Calçamento: poças rasas e pedra úmida. */
const MICRO = [
  '',
  `{float pg=vn(vWP*vec3(13.,34.,13.))*.6+vn(vWP*vec3(41.,70.,41.)+9.)*.4,sb=vWP.y-.12-gm*1.15;float um=(1.-smoothstep(0.,.75,sb))*dOn,bd=exp(-pow((sb-.62)/.13,2.))*dOn;
    diffuseColor.rgb*=1.+(pg-.5)*.30*dOn;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.58,.50),um*.85);diffuseColor.rgb+=vec3(.030,.032,.028)*bd*smoothstep(.4,.75,pg);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.036,.018),um*smoothstep(.56,.78,pg*.5+gm*.5)*.55);molha=um*.42*smoothstep(.35,.65,pg);}`,
  `{float r1=vn(vWP*vec3(2.3,2.9,2.3)+3.),r2=vn(vWP*vec3(11.,2.2,11.)),fr=smoothstep(.56,.80,r1*.62+r2*.42+(1.-smoothstep(0.,1.,vWP.y))*.10)*dOn,gr=vn(vWP*58.);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.085,.036,.016),vec3(.155,.074,.032),gr),fr*.68);diffuseColor.rgb*=1.+(gr-.5)*.16*dOn;ferr=fr;}`,
  `{float p1=vn(vec3(vWP.xz*.42,1.7))*.62+vn(vec3(vWP.xz*1.35,5.1))*.38,pz=smoothstep(.575,.665,p1+.05*gm)*dOn,jt=dot(texture2D(map,vMapUv,.6).rgb,vec3(.33));
    float ud=dOn*mix(.22,.5,smoothstep(.30,.58,p1));molha=max(pz*.97,ud*.55*(1.-smoothstep(.06,.02,jt)));diffuseColor.rgb*=1.-.34*ud-.38*pz;diffuseColor.rgb*=1.+(vn(vWP*vec3(23.,1.,23.))-.5)*.18*dOn;}`,
];

const MICRO_R = [
  '',
  'roughnessFactor=mix(roughnessFactor,.34,molha);',
  'roughnessFactor=mix(roughnessFactor,.9,ferr);',
  'roughnessFactor=mix(roughnessFactor,mix(.30,.07,smoothstep(.55,.95,molha)),smoothstep(.02,.5,molha));',
];

// Paredes e chão: escurece perto do solo, como fuligem acumulada.
export function worldMat(t, {noGrime, luz = 1, ...o} = {}) {
  const tipo = t.tipo || 0; // 1 tijolo, 2 chapa de ferro, 3 calçamento
  const m = new THREE.MeshStandardMaterial({map: t.map, normalMap: t.normalMap, roughness: 0.85, metalness: 0, ...o});
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;float ferr=0.;' + HASH)
      .replace(
        '#include <map_fragment>',
        '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,diffuse*mix(texture2D(map,vMapUv,.9).rgb,texture2D(map,vMapUv,5.).rgb,.56),.88*aOn);',
      )
      .replace(
        '#include <normal_fragment_maps>',
        THREE.ShaderChunk.normal_fragment_maps.replace(
          'mapN.xy *= normalScale;',
          'mapN.xy *= normalScale * (1. - .45 * aOn) * (1. - .92 * molha);',
        ),
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat gm=vn(vWP*.35)*.6+vn(vWP*1.3)*.4;diffuseColor.rgb*=mix(mix(.7,.86,aOn),mix(1.2,1.16,aOn),gm);{float lA=dot(diffuseColor.rgb,vec3(.3,.5,.2));vec3 cA=max(mix(vec3(lA),diffuseColor.rgb,1.28),vec3(0.))*1.12*mix(vec3(.93,.98,1.1),vec3(1.08,.99,.9),vn(vWP*.21+4.));diffuseColor.rgb=mix(diffuseColor.rgb,cA,aOn);}' +
          (noGrime
            ? ''
            : 'diffuseColor.rgb*=mix(mix(.4,.58,aOn),1.,smoothstep(-.1,1.7,vWP.y+gm*.9));diffuseColor.rgb*=mix(1.,mix(.62,.84,aOn),smoothstep(.5,.85,vn(vec3(vWP.x*1.9,vWP.y*.16,vWP.z*1.9))));') +
          MICRO[tipo],
      )
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;${MICRO_R[tipo]}`)
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(vec3(1.),mix(vec3(1.38,1.12,.74),vec3(1.5,.92,.40),sOn),aOn);',
      ); // janelas mais âmbar; no clima sombrio, óleo sujo
  };
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    ligaLuz(s, luz);
  };
  m.customProgramCacheKey = () => 'world' + (noGrime ? 1 : 0) + luz + '|' + tipo;
  return m;
}
