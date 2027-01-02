// Névoa de altura e sol na névoa, por cima da do three.js. A ordem dos dois blocos importa: o segundo mexe no texto do primeiro.
import * as THREE from 'three';
import {SUN} from '../regras/medidas.ts';
import {ARTE_U, arteU, BRASA, NEBLINA, SEPIA} from './arte.js';

{
  // névoa de altura: soma exata de uma densidade que cai com a altura, entre a câmera e o ponto; mais grossa sobre os trilhos
  const C = THREE.ShaderChunk;
  C.fog_pars_fragment += `\n#ifdef USE_FOG${ARTE_U}#endif\n`;
  C.fog_fragment = C.fog_fragment
    .replace(
      'float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );',
      `float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
    vec3 fogCorA=fogColor;if(aOn>0.){float fk=.5*vFogDir.y,fi=exp(-.5*max(cameraPosition.y,0.))*(abs(fk)>.001?(1.-exp(-fk))/fk:1.)*max(length(vFogDir)-mix(7.,4.,sOn),0.);vec3 fp=cameraPosition+vFogDir;
      float ft=exp(-pow((fp.z-18.5)/3.,2.))*exp(-max(fp.y,0.)*1.3),fo=.82+.18*sin(fp.x*.33+sin(fp.z*.27)*1.7);vec3 fn=vec3(${SEPIA.join(',')});
      if(sOn>0.){ // neblina úmida: anda devagar, junta nos trilhos, nas bordas e nos becos, e pega cor de brasa em volta da fundição
        float fb=smoothstep(27.,39.,abs(fp.x))*.7+smoothstep(20.,26.,abs(fp.z))*.35,fq=sin(fp.x*.19+tt*.11+sin(fp.z*.23-tt*.06)*1.9)*sin(fp.z*.27-tt*.08+sin(fp.x*.13)*1.6);fo=mix(fo,(.86+.42*fq)*(1.+fb),sOn);
        vec2 fz=(fp.xz-vec2(0.,-18.))/vec2(15.,9.);fn=mix(fn,mix(vec3(${NEBLINA.join(',')}),vec3(${BRASA.join(',')}),exp(-dot(fz,fz))*.75),sOn);fogCorA=mix(fogColor,mix(fogColor,vec3(${BRASA.join(',')}),exp(-dot(fz,fz))*.5),sOn);}
      float fh=min(1.-exp(-fi*fogDensity*mix(1.05,2.25,sOn)*fo*(1.+ft*mix(2.2,3.4,sOn))),mix(.34,.55,sOn))*aOn;
      fogCorA=mix(fogCorA,fn,fh/(fh+fogFactor+.0001));fogFactor=1.-(1.-fogFactor)*(1.-fh);}
    #define fogColor fogCorA`,
    )
    .replace(/(gl_FragColor\.rgb = mix\( gl_FragColor\.rgb, fogColor, fogFactor \);)/, '$1\n#undef fogColor');
  for (const k in THREE.ShaderLib) {
    const u = THREE.ShaderLib[k].uniforms;
    if (u && u.fogDensity) Object.assign(u, {aOn: {value: 1}, sOn: {value: 0}, dOn: {value: 1}, tt: arteU.tt});
  } // bandeiras e fumaça usam materiais prontos do three
}

{
  // a névoa espalha a luz do sol: dourada olhando para ele, fria de costas
  const C = THREE.ShaderChunk,
    V = '#ifdef USE_FOG\nvarying vec3 vFogDir;\n#endif\n';
  C.fog_pars_vertex += '\n' + V;
  C.fog_pars_fragment += '\n' + V;
  C.fog_vertex += '\n#ifdef USE_FOG\nvFogDir=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif\n';
  C.fog_fragment = C.fog_fragment.replace(
    'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',
    `float fs=max(dot(normalize(vFogDir),vec3(${SUN.x.toFixed(4)},${SUN.y.toFixed(4)},${SUN.z.toFixed(4)})),0.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(vec3(.84,.96,1.1),vec3(1.75,1.24,.72),smoothstep(-.1,1.,fs)*fs),fogFactor);`,
  );
}
