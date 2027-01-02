// Carga do que vem assado do Blender: malhas empacotadas em imagem e texturas.
import * as THREE from 'three';
import {contorno, estilo, ligaLuz} from './estilo.js';
import {linCol} from './pintor.js';
import {renderer} from './cena.js';

export const carregaImg = async (f, op = {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}) => {
  for (let i = 0; ; i++)
    try {
      const r = await fetch(f);
      if (!r.ok) throw new Error(f + ' ' + r.status);
      return await createImageBitmap(await r.blob(), op);
    } catch (e) {
      if (i > 1) {
        const m = new Image();
        m.src = f;
        await m.decode();
        return createImageBitmap(m, op);
      }
      await new Promise(r => setTimeout(r, 400));
    }
};

export function bytesDaImagem(b) {
  const c = document.createElement('canvas');
  c.width = b.width;
  c.height = b.height;
  const g = c.getContext('2d', {willReadFrequently: true});
  g.drawImage(b, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data,
    o = new Uint8Array(b.width * b.height * 3);
  for (let i = 0, j = 0; i < d.length; i += 4) {
    o[j++] = d[i];
    o[j++] = d[i + 1];
    o[j++] = d[i + 2];
  }
  return o.subarray(4, 4 + new DataView(o.buffer).getUint32(0, true));
}

// Desfaz os planos com diferenças gravados pelo empacotador.
export function leMalha(B, [p, nv, ni]) {
  const d16 = (n, sinal) => {
      const a = new Int32Array(n);
      let s = 0;
      for (let i = 0; i < n; i++) {
        s = (s + (B[p + i] | (B[p + n + i] << 8))) & 65535;
        a[i] = sinal && s > 32767 ? s - 65536 : s;
      }
      p += n * 2;
      return a;
    },
    d8 = n => {
      const a = new Int8Array(n);
      let s = 0;
      for (let i = 0; i < n; i++) {
        s = (s + B[p + i]) & 255;
        a[i] = s;
      }
      p += n;
      return a;
    },
    u8 = n => {
      const a = B.subarray(p, p + n);
      p += n;
      return a;
    };
  const P = [d16(nv, 1), d16(nv, 1), d16(nv, 1)],
    N = [d8(nv), d8(nv), d8(nv)],
    U = [d16(nv), d16(nv)],
    O = [u8(nv), u8(nv), u8(nv), u8(nv)],
    W = [u8(nv), u8(nv), u8(nv), u8(nv)];
  return {nv, ni, P, N, U, O, W, I: d16(ni)};
}

// Junta as imagens em duas texturas RGBA na placa de vídeo: cor + oclusão; relevo (xy) + aspereza + metal.
export function compoeTex(im, w, h) {
  const T = b => {
      const t = new THREE.Texture(b);
      t.flipY = false;
      t.generateMipmaps = false;
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      return t;
    },
    src = {a: T(im[0]), b: T(im[1]), c: T(im[2])},
    cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    out = [];
  for (const f of [
    'vec4(texture2D(a,u).rgb,texture2D(c,u).r)',
    'vec4(texture2D(b,vec2(u.x,u.y*.5)).r,texture2D(b,vec2(u.x,u.y*.5+.5)).r,texture2D(c,u).gb)',
  ]) {
    const rt = new THREE.WebGLRenderTarget(w, h, {
        depthBuffer: false,
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
        magFilter: THREE.LinearFilter,
        anisotropy: 6,
      }),
      m = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({
          uniforms: {a: {value: src.a}, b: {value: src.b}, c: {value: src.c}},
          vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader: `varying vec2 u;uniform sampler2D a,b,c;void main(){gl_FragColor=${f};}`,
          depthTest: false,
          depthWrite: false,
          blending: THREE.NoBlending,
          toneMapped: false,
        }),
      ),
      s = new THREE.Scene();
    m.frustumCulled = false;
    s.add(m);
    renderer.setRenderTarget(rt);
    renderer.render(s, cam);
    renderer.setRenderTarget(null);
    m.material.dispose();
    m.geometry.dispose();
    rt.texture.alvo = rt;
    out.push(rt.texture);
  }
  for (const k in src) src[k].dispose();
  for (const b of im) b.close && b.close();
  return out;
}

// Material com as texturas assadas. time: cor do tecido; brilho: olhos, visores e fornalha.
export function matAssado(
  [ta, tn],
  masc,
  {time = 0xffffff, brilho = 0xffffff, rim = 0, luz = 1, tom = 1, forca = 3.2, propria = 0},
) {
  const m = new THREE.MeshStandardMaterial({map: ta, normalMap: tn}),
    U = {
      mascara: {value: masc},
      corTime: {value: linCol(time).clone()},
      corBri: {value: linCol(brilho).clone().multiplyScalar(forca)},
    };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    if (tom)
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 tom;varying vec3 vTom;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTom=tom.rgb*1.275;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nuniform sampler2D mascara;uniform vec3 corTime,corBri;${tom ? 'varying vec3 vTom;' : ''}`,
      )
      .replace(
        '#include <map_fragment>',
        `vec4 tA=texture2D(map,vMapUv),tN=texture2D(normalMap,vMapUv);vec3 ms=texture2D(mascara,vMapUv).rgb;float oc0=tA.a;diffuseColor.rgb*=pow(tA.rgb,vec3(2.2))*mix(vec3(1.),corTime,ms.r)${tom ? '*mix(vec3(1.),vTom,ms.b)' : ''};
        gPele=ms.b;{float lA=dot(diffuseColor.rgb,vec3(.3,.5,.2));vec3 cA=mix(vec3(lA),diffuseColor.rgb,1.+.22*tN.w+.12*(1.-tN.w)*(1.-gPele));diffuseColor.rgb=mix(diffuseColor.rgb,max(cA,vec3(0.))*mix(mix(1.07,mix(.84,.96,smoothstep(.06,.34,lA)),gPele),1.16,tN.w)+vec3(.012,.011,.013)*(1.-tN.w)*(1.-gPele),aOn);}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        'float roughnessFactor=clamp(tN.z,.08,1.);{float rF=mix(roughnessFactor,max(roughnessFactor,mix(.8,.93,max(ms.r,gPele*.4))),smoothstep(.2,.4,roughnessFactor)),rM=clamp(roughnessFactor*.72,.15,.5);roughnessFactor=mix(roughnessFactor,mix(rF,rM,tN.w),aOn);}',
      )
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=tN.w;')
      .replace(
        '#include <normal_fragment_maps>',
        'vec3 mN;mN.xy=(tN.xy*2.-1.)*normalScale*mix(1.,mix(.62,.9,tN.w)-.1*ms.b,aOn);mN.z=sqrt(max(.12,1.-dot(mN.xy,mN.xy)));normal=normalize(tbn*mN);',
      )
      .replace(
        '#include <emissivemap_fragment>',
        `totalEmissiveRadiance+=corBri*smoothstep(.12,.7,ms.g)*${propria ? 'pow(tA.rgb,vec3(2.2))' : '(.55+.45*tA.g)'}*(1.+.25*aOn+.55*sOn);` +
          (luz
            ? ''
            : 'if(calor.w>0.){float cK=calor.w*smoothstep(.13,.0,distance(-vViewPosition,calor.xyz))*tN.w*aOn;diffuseColor.rgb*=1.-.75*cK;totalEmissiveRadiance+=vec3(.95,.085,.006)*cK;}') +
          (rim || !luz
            ? contorno(
                'vNormal',
                `aOn*(.35+.65*oc0)*${rim ? '(.62+.9*smoothstep(4.,24.,length(vViewPosition)))*(1.+1.1*sOn)' : '.3'}*mix(1.,.55,tN.w)`,
                'mix(vec3(1.),corTime*3.2+.1,ms.r)',
              )
            : '') +
          (rim
            ? `float lg=smoothstep(4.,24.,length(vViewPosition)),rf=pow(1.-clamp(dot(normalize(vNormal)*faceDirection,normalize(vViewPosition)),0.,1.),mix(3.2,1.7,lg))*(.35+.65*oc0);totalEmissiveRadiance+=(vec3(.36,.4,.44)*(1.-.75*aOn)+diffuseColor.rgb*1.6)*rf*${rim.toFixed(2)}*(.85+lg*2.1)+diffuseColor.rgb*lg*.35${propria ? '' : '+corTime*ms.r*lg*.8*(1.+.5*sOn)'};totalEmissiveRadiance+=sOn*aOn*(.4+.6*oc0)*(diffuseColor.rgb*.10+${propria ? 'vec3(0.)' : 'corTime*ms.r*.16'});` // na penumbra o pano do time nunca some
            : ''),
      )
      .replace(
        '#include <aomap_fragment>',
        'float aoI=mix(1.,oc0,.85);reflectedLight.indirectDiffuse*=mix(vec3(aoI),pow(vec3(aoI),vec3(.72,1.05,1.12))*vec3(1.09,.97,.92),gPele*aOn);{float eA=mix(mix(.45,1.55,tN.w),1.25,(1.-tN.w)*(1.-smoothstep(.12,.3,tN.z)));reflectedLight.directSpecular*=mix(1.,eA,aOn);reflectedLight.indirectSpecular*=mix(1.,mix(eA,1.,.35),aOn);}reflectedLight.indirectSpecular*=clamp(aoI*1.15,0.,1.);reflectedLight.directDiffuse*=mix(1.,oc0,.35);',
      );
    estilo(s);
    if (luz) ligaLuz(s, 0);
  };
  m.customProgramCacheKey = () => 'assado' + rim + luz + tom + propria;
  m.U = U;
  return m;
}
