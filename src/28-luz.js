/* ═════════ Luz pré-calculada ═════════
   Um traçador de raios (fora do jogo) calcula a luz do céu, o sol rebatido e cada lâmpada, e grava em três imagens ao lado da página:
   luz-chao.webp e luz-paredes.webp  irradiância em cada ponto do piso e dos blocos (com sombra de contato e luz rebatida);
   luz-ar.png                        grade de sondas no ar (harmônicos esféricos de ordem 1), para adereços, soldados e a arma na mão.
   O sol direto continua dinâmico. Mudou a geometria do mapa ou uma lâmpada? A luz precisa ser calculada de novo (LUZ_H deixa de bater). */
const LUZES = [],
  luz = (x, y, z, I, c = 0xffc27c) => LUZES.push([x, y, z, I, ...new THREE.Color(c).toArray()]);
const LMR = [],
  LM_W = 1024,
  GRADE = {o: [-39.75, 0.2, -25.75], p: [0.5, 0.55, 0.5], n: [160, 12, 104]},
  E_MAX = 14,
  CHAO_K = 12;
const LUZ_H = -2013706097; // assinatura da geometria usada no cálculo
let lmH = 4,
  luzAr = null;
const luzU = {
  luzOn: {value: 0},
  luzA: {value: null},
  luzB: {value: null},
  luzC: {value: null},
  luzD: {value: null},
  luzP: {value: null},
  luzG: {value: null},
};
// Cada face visível de cada bloco ganha um retângulo próprio no mapa das paredes.
function empacota() {
  const F = [],
    a = V3(),
    b = V3(),
    c = V3(),
    n = V3();
  for (const k in WB)
    if (Array.isArray(WB[k]))
      for (const g of WB[k]) {
        const p = g.attributes.position,
          uv = new Float32Array(48);
        g.setAttribute('lm', new THREE.BufferAttribute(uv, 2));
        for (let f = 0; f < 6; f++) {
          a.fromBufferAttribute(p, f * 4 + 2);
          b.fromBufferAttribute(p, f * 4 + 3).sub(a);
          c.fromBufferAttribute(p, f * 4).sub(a);
          n.fromBufferAttribute(g.attributes.normal, f * 4);
          const x = a.x + (b.x + c.x) / 2,
            y = a.y + (b.y + c.y) / 2,
            z = a.z + (b.z + c.z) / 2,
            w = b.length(),
            h = c.length();
          const fora = Math.abs(x) > HX + 0.4 || Math.abs(z) > HZ + 0.4 || y > 9;
          if (
            (n.y < -0.5 && y < 0.05) ||
            (n.x * x > 0 && Math.abs(x) > HX - 0.1) ||
            (n.z * z > 0 && Math.abs(z) > HZ - 0.1) ||
            y > 40 ||
            Math.min(w, h) < 0.02
          ) {
            for (let i = 0; i < 4; i++) uv.set([1.5 / LM_W, -1], (f * 4 + i) * 2);
            continue;
          }
          const d = fora || (w > 30 && h > 6) ? 2.6 : Math.min(w, h) < 0.5 ? 5 : 8;
          F.push({
            uv,
            f,
            w: clamp(Math.ceil(w * d), 2, 620),
            h: clamp(Math.ceil(h * d), 2, 620),
            a: a.toArray(),
            b: b.toArray(),
            c: c.toArray(),
            n: n.toArray(),
            i: F.length,
          });
        }
      }
  F.sort((p, q) => q.h - p.h || q.w - p.w || p.i - q.i);
  let X = 4,
    Y = 0,
    L = 4; // canto 4 × 4: valor médio para faces que ninguém vê
  for (const r of F) {
    const w = r.w + 2,
      h = r.h + 2;
    if (X + w > LM_W) {
      Y += L;
      X = 0;
      L = 0;
    }
    L = Math.max(L, h);
    r.x = X + 1;
    r.y = Y + 1;
    X += w;
  }
  lmH = Math.ceil((Y + L) / 4) * 4;
  for (const r of F) {
    const u0 = (r.x + 0.5) / LM_W,
      u1 = (r.x + r.w - 0.5) / LM_W,
      v0 = (r.y + 0.5) / lmH,
      v1 = (r.y + r.h - 0.5) / lmH;
    r.uv.set([u0, v1, u1, v1, u0, v0, u1, v0], r.f * 8);
    LMR.push([r.x, r.y, r.w, r.h, ...r.a, ...r.b, ...r.c, ...r.n]);
  }
  for (const k in WB)
    if (Array.isArray(WB[k]))
      for (const g of WB[k]) {
        const u = g.attributes.lm.array;
        for (let i = 1; i < 48; i += 2) if (u[i] < 0) u[i] = 1.5 / lmH;
      }
}
const assinatura = () => {
  let h = LMR.length;
  for (const r of LMR) for (let i = 4; i < 13; i++) h = (h * 31 + Math.round(r[i] * 50)) | 0;
  return h;
};
async function carregaLuz() {
  if (assinatura() !== LUZ_H) {
    console.warn('Luz pré-calculada não corresponde ao mapa; usando luz simples', assinatura());
    return;
  }
  try {
    const op = {colorSpaceConversion: 'none', premultiplyAlpha: 'none'},
      img = async f => {
        try {
          const r = await fetch(f);
          if (!r.ok) throw new Error(f + ' ' + r.status);
          return await createImageBitmap(await r.blob(), op);
        } catch (e) {
          const i = new Image();
          i.src = f;
          await i.decode();
          return createImageBitmap(i, op);
        }
      },
      [ch, pa, ar] = await Promise.all(['luz-chao.webp', 'luz-paredes.webp', 'luz-ar.png'].map(img));
    const T = b => {
      const t = new THREE.Texture(b);
      t.flipY = false;
      t.generateMipmaps = false;
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      return t;
    };
    luzU.luzG.value = T(ch);
    luzU.luzP.value = T(pa);
    const [nx, ny, nz] = GRADE.n,
      c = document.createElement('canvas');
    c.width = ar.width;
    c.height = ar.height;
    const g = c.getContext('2d', {willReadFrequently: true});
    g.drawImage(ar, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    luzAr = [];
    for (let k = 0; k < 4; k++) {
      const o = new Uint8Array(nx * ny * nz * 4);
      for (let j = 0; j < ny; j++)
        for (let z = 0; z < nz; z++) {
          const s = ((k * nz * (ny / 4) + (j >> 2) * nz + z) * c.width + (j & 3) * nx) * 4;
          o.set(d.subarray(s, s + nx * 4), (z * ny + j) * nx * 4);
        }
      const t = new THREE.Data3DTexture(o, nx, ny, nz);
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.unpackAlignment = 1;
      t.needsUpdate = true;
      luzAr.push(o);
      luzU['luz' + 'ABCD'[k]].value = t;
    }
    luzU.luzOn.value = 1;
    hemi.intensity = 0;
    molL.intensity = CLIMA.mol; // o metal derretido mantém uma parte viva, para o brilho nos metais
  } catch (e) {
    console.warn('Sem luz pré-calculada', e);
  }
}
const vec = v => `vec3(${v.map(x => x.toFixed(5)).join(',')})`;
/* ═════════ Arte estilizada ═════════
   Pintado e de brinquedo, não fotográfico: luz que dobra o corpo, pele que esquenta na passagem para a sombra, contorno quente de um lado e frio do outro,
   sombra azul-ardósia contra luz âmbar. Tudo passa por aOn (0 a 1): em 0 a imagem volta a ser a anterior. F2, aba Imagem, liga e desliga. */
/* Clima sombrio (sOn) e micro-acabamento (dOn) seguem a mesma ideia: 0 devolve a imagem anterior. tt: tempo, para a névoa andar. sOn começa em 0 porque o reflexo do clima claro é fotografado do céu logo na carga; ligaClima sobe depois. */
const arteU = {
  aOn: {value: 1},
  sOn: {value: 0},
  dOn: {value: 1},
  tt: {value: 0},
  calor: {value: new THREE.Vector4(0, 0, 0, 0)},
}; // calor: boca do cano no espaço da câmera e temperatura
const ARTE_U = '\n#ifndef ARTE_U\n#define ARTE_U\nuniform float aOn,sOn,dOn,tt;\n#endif\n';
const ARDOSIA = [0.74, 0.9, 1.4],
  AMBAR = [1.13, 0.99, 0.76],
  SEPIA = [0.43, 0.262, 0.128],
  NEBLINA = [0.098, 0.124, 0.113],
  BRASA = [0.3, 0.115, 0.035]; // tinta da sombra, tinta da luz de lâmpada e cor da névoa baixa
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
// Liga ou desliga uma das três chaves (aOn, sOn, dOn) em todos os materiais, inclusive nos prontos do three.
function ligaUni(k, v) {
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
function estilo(s) {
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
const contorno = (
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
const sombrioJS = E => {
  const b = Math.max(0, (E[0] * CEU[2] - E[2]) / (CEU[2] - LB)),
    a = Math.max(0, E[0] - b),
    k = a * Math.sqrt(Math.min(a * 0.34, 1.4));
  return PETROLEO.map(
    (p, i) => p * k + clamp(E[i] - a * CEU[i], 0, b * [1, 0.72, 0.42][i]) * OLEO[i] * (1 + (0.3 * b) / (1 + b)),
  );
};
// modo 0: só a grade do ar; 1: bloco com mapa próprio; 2: piso
function ligaLuz(s, modo) {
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
// Mesma leitura na CPU, para a arma na mão.
function leLuz(p, out) {
  if (!luzAr) return null;
  const [nx, ny, nz] = GRADE.n,
    f = [0, 1, 2].map(i => clamp((p.getComponent(i) - GRADE.o[i]) / GRADE.p[i], 0, GRADE.n[i] - 1.001)),
    i0 = f.map(Math.floor),
    t = f.map((v, i) => v - i0[i]);
  out.fill(0);
  for (let c = 0; c < 8; c++) {
    const x = c & 1,
      y = (c >> 1) & 1,
      z = c >> 2,
      w = (x ? t[0] : 1 - t[0]) * (y ? t[1] : 1 - t[1]) * (z ? t[2] : 1 - t[2]),
      i = (((i0[2] + z) * ny + i0[1] + y) * nx + i0[0] + x) * 4;
    for (let k = 0; k < 3; k++) {
      const e = (luzAr[0][i + k] / 255) ** 2 * E_MAX;
      out[k] += e * w;
      for (let j = 0; j < 3; j++) out[3 + j * 3 + k] += ((luzAr[1 + j][i + k] / 255) * 4 - 2) * e * w;
    }
  }
  if (arteU.sOn.value && arteU.aOn.value) {
    const n = sombrioJS(out);
    for (let k = 0; k < 3; k++) {
      const f = n[k] / (out[k] + 1e-4);
      for (let j = 0; j < 4; j++) out[j * 3 + k] *= f;
    }
  } // mesmo clima na arma da mão
  return out;
}
