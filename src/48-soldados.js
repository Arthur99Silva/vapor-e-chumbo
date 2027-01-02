/* ═════════ Soldados ciborgues ═════════
   Modelados no Blender (corpo humano de base CC0 do MakeHuman) e guardados em arquivos ao lado da página:
   soldados.png (malhas, em bytes) e soldado-cor/rel/orm/masc.webp (texturas assadas). Cada classe combina peças humanas e mecânicas. */
const SOLD_H = {
    tronco: [0, 7306, 22338],
    caldeira: [198102, 2255, 5694],
    calca: [256845, 648, 2100],
    bracoH: [274653, 1580, 4488],
    maoH: [316809, 1755, 3891],
    bracoM: [361446, 7917, 16788],
    bota: [561279, 2561, 5988],
    pernaM: [627036, 5450, 13188],
    cab_pith: [767862, 9166, 28326],
    cab_aviator: [1017000, 9730, 29685],
    cab_welder: [1280700, 8619, 26067],
    cab_top: [1513833, 10196, 29682],
    cab_bowler: [1787313, 9769, 29688],
    cab_galva: [2051838, 9254, 27885],
    kit_pith: [2301942, 1142, 2916],
    kit_aviator: [2331756, 3421, 9585],
    kit_welder: [2422767, 1905, 5196],
    kit_top: [2473164, 1132, 3189],
    kit_bowler: [2503314, 3517, 9594],
    kit_galva: [2596359, 3008, 8286],
    'tronco~': [2676099, 2510, 5361],
    'caldeira~': [2739531, 733, 1362],
    'calca~': [2757648, 284, 840],
    'bracoH~': [2765292, 650, 1074],
    'maoH~': [2781090, 594, 930],
    'bracoM~': [2795424, 2640, 4026],
    'bota~': [2858916, 958, 1437],
    'pernaM~': [2881908, 1745, 3162],
    'cab_pith~': [2924877, 4314, 10695],
    'cab_aviator~': [3036861, 4549, 11208],
    'cab_welder~': [3154806, 2952, 6252],
    'cab_top~': [3229302, 4964, 11208],
    'cab_bowler~': [3355962, 4622, 11208],
    'cab_galva~': [3475440, 3485, 7491],
    'kit_pith~': [3563607, 400, 696],
    'kit_aviator~': [3573399, 1106, 2298],
    'kit_welder~': [3601221, 691, 1242],
    'kit_top~': [3618216, 357, 765],
    'kit_bowler~': [3627243, 1138, 2301],
    'kit_galva~': [3655743, 1023, 1983],
  },
  JUN = {
    q: [0.10702, 0.92063, 0.00373],
    k: [0.14205, 0.50307, -0.03001],
    oR: [0.19391, 1.37019, -0.02104],
    cR: [0.29819, 1.15667, -0.09055],
    pR: [0.32896, 0.972, -0.26497],
    mR: [
      0.992392, 0.105574, 0.063344, 0.0, -0.026245, 0.684072, -0.728943, 0.0, -0.120289, 0.721734, 0.681638, 0.0,
      0.305494, 0.937341, -0.313107, 1.0,
    ],
    oL: [-0.19391, 1.37019, -0.02104],
    cL: [-0.29819, 1.15667, -0.09055],
    pL: [-0.32896, 0.972, -0.26497],
    mL: [
      0.992392, -0.105574, -0.063344, 0.0, 0.026245, 0.684072, -0.728943, 0.0, 0.120289, 0.721734, 0.681638, 0.0,
      -0.305494, 0.937341, -0.313107, 1.0,
    ],
  };
const ARMA_H = {
  rifle: {
    body: [0, 4965, 14112],
    iron: [92769, 1526, 3570],
    mag: [119747, 768, 2232],
    spin: [134195, 332, 708],
    bolt: [139927, 215, 516],
    gat: [143754, 138, 306],
    bala: [146160, 124, 240],
  },
  magneto: {
    body: [0, 14054, 37368],
    iron: [257438, 1502, 3486],
    mag: [283936, 1598, 3924],
    spin: [312558, 358, 792],
    bolt: [318796, 862, 2136],
    gat: [334274, 138, 306],
  },
  smg: {
    body: [0, 5648, 16746],
    iron: [106916, 1462, 3378],
    mag: [132678, 1010, 2496],
    spin: [150800, 340, 696],
    bolt: [156612, 203, 516],
    gat: [160283, 82, 198],
    bala: [161745, 125, 270],
  },
  bacamarte: {
    body: [0, 3613, 10398],
    iron: [67765, 190, 420],
    mag: [71075, 404, 1032],
    spin: [78391, 344, 744],
    bolt: [84351, 204, 492],
    cano: [87987, 3255, 10716],
    gat: [151734, 82, 198],
  },
  agulha: {
    body: [0, 5564, 15828],
    iron: [103988, 1514, 3534],
    mag: [130738, 168, 432],
    bolt: [133786, 312, 936],
    gat: [139714, 138, 306],
    bala: [142120, 114, 270],
  },
  gatling: {
    body: [0, 4112, 12258],
    iron: [77972, 1244, 2814],
    mag: [99772, 1430, 3516],
    spin: [125394, 802, 2112],
    bolt: [140044, 1251, 3012],
    gat: [162331, 138, 306],
    bala: [164737, 402, 810],
  },
  arco: {
    body: [0, 7174, 19878],
    iron: [133018, 1582, 3738],
    mag: [161060, 744, 1776],
    spin: [174284, 356, 744],
    bolt: [180400, 214, 516],
    gat: [184214, 138, 306],
  },
  revolver: {
    body: [0, 3499, 8502],
    iron: [62491, 108, 180],
    mag: [64255, 826, 2028],
    spin: [79049, 660, 1692],
    bolt: [91013, 138, 300],
    gat: [93407, 82, 198],
    culatra: [94869, 232, 480],
  },
  mola: {
    body: [0, 4712, 11517],
    iron: [84290, 104, 168],
    mag: [85978, 168, 432],
    spin: [89026, 440, 942],
    bolt: [96630, 504, 1236],
    gat: [105654, 82, 198],
    bala: [107116, 121, 270],
  },
  pregos: {
    body: [0, 4249, 12507],
    iron: [80251, 1248, 2814],
    mag: [102103, 4598, 9504],
    spin: [180885, 356, 744],
    bolt: [187001, 328, 888],
    gat: [193041, 138, 306],
    bala: [195447, 450, 864],
  },
  vespa: {
    body: [0, 6465, 19023],
    iron: [122091, 1544, 3630],
    mag: [149423, 524, 1476],
    spin: [159187, 338, 696],
    bolt: [164973, 272, 516],
    gat: [169541, 82, 198],
    bala: [171003, 249, 540],
  },
  bomba: {
    body: [0, 3054, 7878],
    iron: [55458, 1504, 3498],
    mag: [82006, 188, 480],
    spin: [85410, 340, 696],
    bolt: [91222, 657, 2028],
    gat: [103819, 138, 306],
  },
  alavanca: {
    body: [0, 2445, 7524],
    iron: [46833, 1486, 3450],
    mag: [73051, 102, 264],
    spin: [74905, 334, 684],
    bolt: [80615, 599, 1488],
    gat: [91378, 82, 198],
    culatra: [92840, 200, 456],
    cao: [96352, 138, 300],
  },
  lewis: {
    body: [0, 3966, 10710],
    iron: [72978, 1610, 3822],
    mag: [101552, 1056, 2184],
    spin: [119648, 354, 744],
    bolt: [125738, 189, 516],
    gat: [129227, 138, 306],
    bala: [131633, 1928, 3840],
  },
  sinal: {
    body: [0, 1561, 4278],
    iron: [28849, 72, 108],
    mag: [30001, 286, 756],
    bolt: [35231, 138, 300],
    cano: [37625, 991, 3588],
    gat: [57684, 82, 198],
  },
  miras: {
    colimador: [0, 1360, 3282],
    galvanica: [24244, 923, 2154],
    prisma: [40551, 1424, 3774],
    luneta: [66611, 2970, 7962],
  },
};
const ANIMA_H = {
  and_f: [0, 32, 1, 1.9, 1.36, 0.0, 1.067],
  and_t: [6016, 32, 1, 1.7, 1.16, 0.0, 1.067],
  and_d: [12032, 32, 1, 1.7, 1.06, 0.0, 1.067],
  and_e: [18048, 32, 1, 1.7, 1.06, 0.0, 1.067],
  cor_f: [24064, 32, 1, 4.3, 2.78, 0.0, 1.067],
  cor_t: [30080, 32, 1, 3.6, 2.15, 0.0, 1.067],
  cor_d: [36096, 32, 1, 3.2, 1.72, 0.0, 1.067],
  cor_e: [42112, 32, 1, 3.2, 1.72, 0.0, 1.067],
  aga_f: [48128, 32, 1, 1.9, 1.16, 0.0, 1.067],
  aga_t: [54144, 32, 1, 1.5, 0.96, 0.0, 1.067],
  aga_d: [60160, 32, 1, 1.5, 0.92, 0.0, 1.067],
  aga_e: [66176, 32, 1, 1.5, 0.92, 0.0, 1.067],
  disp: [72192, 32, 1, 6.0, 3.72, 0.0, 1.067],
  parado: [78208, 301, 1, 0.0, 0.0, 0.0, 10.033],
  mira: [134796, 120, 1, 0.0, 0.0, 0.0, 4.0],
  agachado: [157356, 100, 1, 0.0, 0.0, 0.0, 3.333],
  ar: [176156, 31, 0, 0.0, 0.0, 0.0, 1.0],
  rec_pente: [181984, 31, 0, 0.0, 0.0, 0.0, 1.0],
  rec_prato: [187812, 31, 0, 0.0, 0.0, 0.0, 1.0],
  rec_cartucho: [193640, 31, 0, 0.0, 0.0, 0.0, 1.0],
  rec_bascula: [199468, 31, 0, 0.0, 0.0, 0.0, 1.0],
  arremesso: [205296, 31, 0, 0.0, 0.0, 0.0, 1.0],
  morre_tras: [211124, 58, 0, 0.0, 0.0, 0.93, 1.9],
  morre_frente: [222028, 58, 0, 0.0, 0.0, 0.98, 1.9],
  morre_esq: [232932, 61, 0, 0.0, 0.0, 0.98, 2.0],
  morre_dir: [244400, 61, 0, 0.0, 0.0, 0.98, 2.0],
  morre_joelhos: [255868, 70, 0, 0.0, 0.0, 1.62, 2.3],
  morre_voo: [269028, 52, 0, 0.0, 0.0, 0.78, 1.7],
};
const MAO_H = {
  mD: [0, 4511, 13788, 4],
  mE: [248615, 4945, 14244, 4],
  aD: [519408, 4881, 19200, 0],
  aE: [621261, 6071, 17370, 0],
};
const CICLASSE = {
  // braço direito, braço esquerdo, perna direita, perna esquerda: H humano, M mecânico; tom multiplica a pele dos braços
  pith: {b: 'HM', p: 'HM', tom: [0.94, 0.9, 0.88], k: 1},
  aviator: {b: 'HH', p: 'MM', tom: [0.62, 0.56, 0.5], k: 0.93},
  welder: {b: 'MH', p: 'HH', tom: [0.98, 0.98, 0.98], k: 1.09},
  top: {b: 'HM', p: 'MH', tom: [1.08, 1.12, 1.2], k: 0.97},
  bowler: {b: 'MM', p: 'HH', tom: [1, 1, 1], k: 1.07},
  galva: {b: 'MH', p: 'HH', tom: [1.08, 1.12, 1.2], k: 0.95},
};
const carregaImg = async (f, op = {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}) => {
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
function bytesDaImagem(b) {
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
function leMalha(B, [p, nv, ni]) {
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
const ESP_OSSO = [0, 1, 2, 6, 7, 8, 3, 4, 5, 11, 12, 9, 10, 14, 13, 15, 16]; // o osso do outro lado, para a peça espelhada
function juntaCorpo(L) {
  // [malha, espelhada, tom]
  let nv = 0,
    ni = 0;
  for (const [m] of L) {
    nv += m.nv;
    ni += m.ni;
  }
  const pos = new Float32Array(nv * 3),
    nor = new Int8Array(nv * 4),
    uv = new Uint16Array(nv * 2),
    si = new Uint8Array(nv * 4),
    sw = new Uint8Array(nv * 4),
    tom = new Uint8Array(nv * 4),
    ix = new Uint32Array(ni);
  let o = 0,
    q = 0;
  for (const [m, e, t] of L) {
    const s = e ? -1 : 1;
    for (let i = 0; i < m.nv; i++) {
      const a = o + i;
      pos[a * 3] = (m.P[0][i] / 16000) * s;
      pos[a * 3 + 1] = m.P[1][i] / 16000;
      pos[a * 3 + 2] = m.P[2][i] / 16000;
      nor[a * 4] = m.N[0][i] * s;
      nor[a * 4 + 1] = m.N[1][i];
      nor[a * 4 + 2] = m.N[2][i];
      uv[a * 2] = m.U[0][i];
      uv[a * 2 + 1] = m.U[1][i];
      for (let k = 0; k < 4; k++) {
        const b = m.O[k][i];
        si[a * 4 + k] = e ? ESP_OSSO[b] : b;
        sw[a * 4 + k] = m.W[k][i];
      }
      for (let k = 0; k < 3; k++) tom[a * 4 + k] = t[k] * 200;
    }
    for (let i = 0; i < m.ni; i += 3) {
      ix[q++] = o + m.I[i];
      ix[q++] = o + m.I[i + (e ? 2 : 1)];
      ix[q++] = o + m.I[i + (e ? 1 : 2)];
    }
    o += m.nv;
  }
  const g = new THREE.BufferGeometry(),
    A = (n, a, k, z) => g.setAttribute(n, new THREE.BufferAttribute(a, k, z));
  A('position', pos, 3);
  A('normal', nor, 4, true);
  A('uv', uv, 2, true);
  A('skinIndex', si, 4);
  A('skinWeight', sw, 4, true);
  A('tom', tom, 4, true);
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  g.boundingSphere = new THREE.Sphere(V3(0, 1, 0), 1.35);
  g.boundingBox = new THREE.Box3(V3(-1.2, -0.3, -1.2), V3(1.2, 2.4, 1.2));
  return g;
}
// Junta as imagens em duas texturas RGBA na placa de vídeo: cor + oclusão; relevo (xy) + aspereza + metal.
function compoeTex(im, w, h) {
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
function matAssado(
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
const SOLD = {m: [{}, {}], g: {}, mat: null};
async function carregaSoldados() {
  const [malhas, clipes, ...im] = await Promise.all(
      [
        'soldados.png',
        'animacoes.png',
        'soldado-cor.webp',
        'soldado-rel.webp',
        'soldado-orm.webp',
        'soldado-masc.webp',
      ].map(f => carregaImg(f)),
    ),
    B = bytesDaImagem(malhas);
  leClipes(bytesDaImagem(clipes));
  for (const k in SOLD_H) {
    const n = k.endsWith('~') ? 1 : 0;
    SOLD.m[n][n ? k.slice(0, -1) : k] = leMalha(B, SOLD_H[k]);
  }
  const mt = new THREE.Texture(im[3]);
  mt.flipY = false;
  mt.anisotropy = 4;
  mt.needsUpdate = true;
  const px = Math.min(4096, renderer.capabilities.maxTextureSize) / (opt.q === '0' ? 2 : 1);
  SOLD.tex = compoeTex(im.slice(0, 3), px, px / 2);
  SOLD.masc = mt;
  SOLD.mat = TC.map(c => matAssado(SOLD.tex, mt, {time: c.pano, brilho: c.bri, rim: 0.3}));
}
const corpoGeo = (hat, n) =>
  SOLD.g[hat + n] ||
  (SOLD.g[hat + n] = (() => {
    const c = CICLASSE[hat],
      M = SOLD.m[n],
      B = [1, 1, 1],
      t = c.tom,
      L = [
        [M.tronco, 0, B],
        [M.calca, 0, B],
        [M['cab_' + hat], 0, B],
        [M['kit_' + hat], 0, B],
      ];
    if (hat !== 'top') L.push([M.caldeira, 0, B]);
    for (const e of [0, 1]) {
      if (c.b[e] === 'H') L.push([M.bracoH, e, t], [M.maoH, e, t]);
      else L.push([M.bracoM, e, B]);
      L.push([c.p[e] === 'H' ? M.bota : M.pernaM, e, B]);
    }
    return juntaCorpo(L);
  })());

/* Mãos em primeira pessoa: a direita é de carne, com luva sem dedos; a esquerda é mecânica. Formas misturadas sobre a mão fechada: 0 aberta, 1 indicador fora do gatilho, 2 pinça, 3 concha. */
let matMao = null;
const MAOS = {};
async function carregaMaos() {
  const [ml, ...im] = await Promise.all(
      ['maos.png', 'maos-cor.webp', 'maos-rel.webp', 'maos-orm.webp', 'maos-masc.webp'].map(f => carregaImg(f)),
    ),
    B = bytesDaImagem(ml);
  for (const k in MAO_H) {
    let [p, nv, ni, ab] = MAO_H[k];
    const e = k[1] === 'E',
      sx = e ? -1 : 1,
      d16 = (n, z) => {
        const a = new Int32Array(n);
        let s = 0;
        for (let i = 0; i < n; i++) {
          s = (s + (B[p + i] | (B[p + n + i] << 8))) & 65535;
          a[i] = z && s > 32767 ? s - 65536 : s;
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
      };
    const v3 = (r, f, C, k) => {
        const o = new r(nv * 3);
        for (let i = 0; i < nv; i++) for (let c = 0; c < 3; c++) o[i * 3 + c] = C[c][i] * k * (c ? 1 : sx);
        return new THREE.BufferAttribute(o, 3, f);
      },
      P = [d16(nv, 1), d16(nv, 1), d16(nv, 1)],
      N = [d8(nv), d8(nv), d8(nv)],
      U = [d16(nv), d16(nv)],
      g = new THREE.BufferGeometry(),
      uv = new Uint16Array(nv * 2);
    for (let i = 0; i < nv; i++) {
      uv[i * 2] = U[0][i];
      uv[i * 2 + 1] = U[1][i];
    }
    g.setAttribute('position', v3(Float32Array, false, P, 1 / 32000));
    g.setAttribute('normal', v3(Float32Array, false, N, 1 / 127));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    g.morphAttributes.position = [];
    g.morphAttributes.normal = [];
    for (let f = 0; f < ab; f++) {
      const Q = [d16(nv, 1), d16(nv, 1), d16(nv, 1)],
        M = [d8(nv), d8(nv), d8(nv)];
      g.morphAttributes.position.push(v3(Float32Array, false, Q, 1 / 32000));
      g.morphAttributes.normal.push(v3(Float32Array, false, M, 1 / 127));
    }
    if (!ab) g.morphAttributes = {};
    const I = d16(ni),
      ix = new Uint16Array(ni);
    for (let i = 0; i < ni; i += 3) {
      ix[i] = I[i];
      ix[i + 1] = I[i + (e ? 2 : 1)];
      ix[i + 2] = I[i + (e ? 1 : 2)];
    }
    g.setIndex(new THREE.BufferAttribute(ix, 1));
    g.computeBoundingSphere();
    MAOS[k] = g;
  }
  const t = new THREE.Texture(im[3]);
  t.flipY = false;
  t.needsUpdate = true;
  const w = im[0].width,
    h = im[0].height;
  matMao = matAssado(compoeTex(im.slice(0, 3), w, h), t, {time: TC[0].pano, brilho: TC[0].bri, luz: 0, tom: 0});
}

/* Armas remodeladas: cada uma tem malha e texturas próprias, baixadas quando a arma entra em uso. Até chegarem, vale o modelo simples. */
const MODELO = {};
let usoArma = 0;
function leArma(B, H) {
  const g = {};
  for (const k in H) {
    let [p, nv, ni] = H[k];
    const d16 = (n, z) => {
        const a = new Int32Array(n);
        let s = 0;
        for (let i = 0; i < n; i++) {
          s = (s + (B[p + i] | (B[p + n + i] << 8))) & 65535;
          a[i] = z && s > 32767 ? s - 65536 : s;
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
      P = [d16(nv, 1), d16(nv, 1), d16(nv, 1)],
      N = [d8(nv), d8(nv), d8(nv)],
      U = [d16(nv), d16(nv)],
      I = d16(ni),
      pos = new Float32Array(nv * 3),
      nor = new Int8Array(nv * 4),
      uv = new Uint16Array(nv * 2);
    for (let i = 0; i < nv; i++) {
      for (let c = 0; c < 3; c++) {
        pos[i * 3 + c] = P[c][i] / 30000;
        nor[i * 4 + c] = N[c][i];
      }
      uv[i * 2] = U[0][i];
      uv[i * 2 + 1] = U[1][i];
    }
    const q = (g[k] = new THREE.BufferGeometry());
    q.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    q.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
    q.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    q.setIndex(new THREE.BufferAttribute(Uint16Array.from(I), 1));
    q.computeBoundingSphere();
  }
  return g;
}
function modeloArma(id) {
  if (!ARMA_H[id]) return null;
  const o = MODELO[id] || (MODELO[id] = {t: 0});
  o.t = ++usoArma;
  if (o.p || o.mat) return o.p;
  return (o.p = (async () => {
    const [ml, ...im] = await Promise.all(
      ['', '-cor', '-rel', '-orm', '-masc'].map((x, i) => carregaImg(`arma-${id}${x}.${i ? 'webp' : 'png'}`)),
    );
    o.g = leArma(bytesDaImagem(ml), ARMA_H[id]);
    const m = new THREE.Texture(im[3]);
    m.flipY = false;
    m.needsUpdate = true;
    const k = opt.q === '0' ? 2 : 1,
      w = im[0].width / k,
      h = im[0].height / k;
    o.tex = compoeTex(im.slice(0, 3), w, h);
    o.masc = m;
    o.mat = matAssado(o.tex, m, {luz: 0, tom: 0, propria: 1, forca: 4});
    for (const q in vm.views) vesteArma(vm.views[q]);
    const L = Object.keys(MODELO)
      .filter(q => MODELO[q].mat && q !== 'miras' && q !== id)
      .sort((a, b) => MODELO[a].t - MODELO[b].t);
    while (L.length > 3) {
      const q = L.shift(),
        x = MODELO[q];
      if ((vm.cur && vm.cur.id === q) || (P && P.arm && P.arm.some(a => a.id === q))) continue;
      delete MODELO[q];
      for (const v in vm.views) if (vm.views[v].id === q) vesteArma(vm.views[v]);
      for (const t of x.tex) t.alvo.dispose();
      x.masc.dispose();
      x.mat.dispose();
      for (const k in x.g) x.g[k].dispose();
    }
  })().catch(e => {
    console.warn('Modelo da arma não carregou', id, e);
    o.p = Promise.resolve();
  }));
}
// Troca as malhas da vista pelas remodeladas, ou volta às simples.
function vesteArma(v) {
  if (!v.partes) return;
  const vr = DEV.modelos !== 'antigos',
    A = vr && MODELO[v.id],
    O = vr && MODELO.miras;
  for (const k in v.partes) {
    const m = v.partes[k],
      s =
        k === 'mira'
          ? O && O.mat && O.g[v.mira]
            ? [O.g[v.mira], O.mat]
            : null
          : A && A.mat && A.g[k]
            ? [A.g[k], A.mat]
            : null;
    if (!m.simples) m.simples = [m.geometry, m.material];
    [m.geometry, m.material] = s || m.simples;
  }
}
/* Armas na mão dos soldados: as mesmas malhas, montadas em repouso, com um atlas só: células de 512 px na ordem abaixo, numa grade quadrada que cresce com a lista. empacota.py lê a ordem daqui. */
const TP = {
  g: {},
  mat: null,
  ord: 'rifle smg bacamarte agulha gatling arco magneto pregos vespa bomba alavanca lewis revolver mola sinal miras'.split(
    ' ',
  ),
};
async function carregaArmas3p() {
  try {
    const [tx, ml] = await Promise.all([
      Promise.all(['cor', 'rel', 'orm', 'masc'].map(x => carregaImg(`armas-${x}.webp`))),
      Promise.all(TP.ord.map(id => carregaImg(`arma-${id}.png`))),
    ]);
    TP.ord.forEach((id, i) => {
      TP.g[id] = leArma(bytesDaImagem(ml[i]), ARMA_H[id]);
    });
    const m = new THREE.Texture(tx[3]);
    m.flipY = false;
    m.needsUpdate = true;
    const px = opt.q === '0' ? 1024 : 2048;
    TP.mat = matAssado(compoeTex(tx.slice(0, 3), px, px), m, {tom: 0, propria: 1, forca: 3, rim: 0.3});
  } catch (e) {
    console.warn('Armas dos soldados não carregaram', e);
  }
}
function arma3p(id, parte) {
  // parte: nada = inteira, 'sem' = sem o pente, 'pente' = só ele (durante a recarga). As três dividem os mesmos dados: o pente fica no fim do índice.
  if (parte) {
    const t = armaPerto(id),
      q = new THREE.BufferGeometry();
    for (const k in t.attributes) q.setAttribute(k, t.attributes[k]);
    q.setIndex(t.index);
    q.boundingSphere = t.boundingSphere;
    if (parte === 'sem') q.setDrawRange(0, t.corpo);
    else q.setDrawRange(t.corpo, t.index.count - t.corpo);
    return q;
  }
  const V = ARSENAL[id].pivos,
    mi = miraDe(id),
    G = TP.g[id],
    L = [];
  for (const n in PECAS) {
    const [g, k] = PECAS[n];
    if (G[g] && !['mira', 'pente', 'bala'].includes(n)) L.push([G[g], V[k].em, id]);
  }
  L.push(mi === 'ferro' ? [G.iron, [0, 0, 0], id] : [TP.g.miras[mi], V.rail.em, 'miras']);
  if (G.mag) L.push([G.mag, [0, 0, 0], id]);
  const Q = L.filter(q => q[0]),
    nv = Q.reduce((s, q) => s + q[0].attributes.position.count, 0),
    ni = Q.reduce((s, q) => s + q[0].index.count, 0),
    pos = new Float32Array(nv * 3),
    nor = new Int8Array(nv * 4),
    uv = new Uint16Array(nv * 2),
    ix = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
  let v = 0,
    k = 0;
  for (const [g, o, cel] of Q) {
    const p = g.attributes.position.array,
      u = g.attributes.uv.array,
      I = g.index.array,
      n = p.length / 3,
      N = Math.ceil(Math.sqrt(TP.ord.length)),
      c = TP.ord.indexOf(cel),
      cx = Math.round(((c % N) * 65536) / N),
      cy = Math.round((((c / N) | 0) * 65536) / N);
    nor.set(g.attributes.normal.array, v * 4);
    for (let i = 0; i < n; i++) {
      for (let e = 0; e < 3; e++) pos[(v + i) * 3 + e] = p[i * 3 + e] + o[e];
      uv[(v + i) * 2] = cx + ((u[i * 2] / N) | 0);
      uv[(v + i) * 2 + 1] = cy + ((u[i * 2 + 1] / N) | 0);
    }
    for (let i = 0; i < I.length; i++) ix[k + i] = I[i] + v;
    v += n;
    k += I.length;
  }
  const q = new THREE.BufferGeometry();
  q.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  q.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  q.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
  q.setIndex(new THREE.BufferAttribute(ix, 1));
  q.computeBoundingSphere();
  q.corpo = ni - (G.mag ? G.mag.index.count : 0);
  if (V.mag.avulso) q.setDrawRange(0, q.corpo);
  return q; // cartucho avulso só aparece na mão
}
