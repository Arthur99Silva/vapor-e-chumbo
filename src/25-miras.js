/* ═════════ Retículas e lentes ═════════
   Cada retícula é um desenho em canvas: canal vermelho = traço gravado (escuro), canal verde = traço iluminado. */
const CORES = {brasa: 0xff4a1e, ciano: 0x58e6ff, verde: 0x7dff6a, ambar: 0xffc04a};
const RET = {},
  retTex = {};
function reticula(m) {
  if (RET[m]) return RET[m];
  const S = m === 'luneta' || m === 'prisma' ? 1024 : 512,
    x = cv(S),
    C = S / 2,
    E = '#f00',
    I = '#0f0',
    ln = (c, w, ...p) => {
      x.strokeStyle = c;
      x.lineWidth = w;
      x.beginPath();
      for (let i = 0; i < p.length; i += 4) {
        x.moveTo(C + p[i], C + p[i + 1]);
        x.lineTo(C + p[i + 2], C + p[i + 3]);
      }
      x.stroke();
    },
    arc = (c, w, r, a, b) => {
      x.strokeStyle = c;
      x.lineWidth = w;
      x.beginPath();
      x.arc(C, C, r, a, b);
      x.stroke();
    },
    dot = (c, X, Y, r) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(C + X, C + Y, r, 0, TAU);
      x.fill();
    },
    num = (t, X, Y, s, c = E, al = 'center') => {
      x.fillStyle = c;
      x.font = `600 ${s}px "Zilla Slab",Georgia,serif`;
      x.textAlign = al;
      x.textBaseline = 'middle';
      x.fillText(t, C + X, C + Y);
    };
  x.fillStyle = '#000';
  x.fillRect(0, 0, S, S);
  x.globalCompositeOperation = 'lighter';
  if (m === 'colimador') {
    dot(I, 0, 0, 7.5);
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.16;
      arc(I, 6, 88, a, a + PI / 2 - 0.32);
      ln(
        I,
        4,
        Math.cos((i * PI) / 2) * 76,
        Math.sin((i * PI) / 2) * 76,
        Math.cos((i * PI) / 2) * 104,
        Math.sin((i * PI) / 2) * 104,
      );
    }
    for (let i = 1; i < 24; i++)
      if (i % 6) {
        const a = (i / 24) * TAU;
        ln(I, 1.6, Math.cos(a) * 94, Math.sin(a) * 94, Math.cos(a) * 99, Math.sin(a) * 99);
      }
    dot(I, 0, 34, 2.6);
    dot(I, 0, 58, 2.2);
  }
  if (m === 'galvanica') {
    x.strokeStyle = I;
    x.lineJoin = 'miter';
    x.lineWidth = 8;
    x.beginPath();
    x.moveTo(C - 26, C + 32);
    x.lineTo(C, C + 3);
    x.lineTo(C + 26, C + 32);
    x.stroke();
    for (const s of [-1, 1]) {
      ln(I, 4.5, s * 52, 0, s * 150, 0);
      for (let i = 0; i < 4; i++) ln(I, 2.4, s * (62 + i * 28), i % 2 ? -7 : -12, s * (62 + i * 28), i % 2 ? 7 : 12);
      arc(I, 5, 132, s > 0 ? -0.62 : PI - 0.62, s > 0 ? -0.2 : PI - 0.2);
      arc(I, 5, 132, s > 0 ? 0.2 : PI + 0.2, s > 0 ? 0.62 : PI + 0.62);
      num(s < 0 ? '5' : '5', s * 118, 26, 17, I);
    }
    ln(I, 3, 0, 52, 0, 128);
    for (let i = 0; i < 3; i++) ln(I, 2.4, -11 + i * 2, 66 + i * 24, 11 - i * 2, 66 + i * 24);
    ln(I, 2.4, 0, -150, 0, -118);
  }
  if (m === 'prisma') {
    x.strokeStyle = I;
    x.lineWidth = 9;
    x.beginPath();
    x.moveTo(C - 38, C + 50);
    x.lineTo(C, C + 3);
    x.lineTo(C + 38, C + 50);
    x.stroke();
    arc(I, 9, 150, PI * 0.8, PI * 2.2);
    arc(E, 2.5, 170, PI * 0.78, PI * 2.22);
    ln(E, 4, 0, 74, 0, 400);
    [
      [112, 58, '2'],
      [172, 46, '4'],
      [230, 36, '6'],
      [286, 28, '8'],
    ].forEach(([y, w, n]) => {
      ln(E, 4, -w, y, w, y);
      num(n, w + 24, y, 30);
    });
    for (const s of [-1, 1]) {
      ln(E, 5, s * 210, 0, s * 440, 0);
      for (let i = 0; i < 6; i++) ln(E, 3, s * (230 + i * 36), i % 2 ? -10 : -20, s * (230 + i * 36), i % 2 ? 10 : 20);
      num('10', s * 266, 42, 26);
      num('20', s * 338, 42, 26);
    }
    ln(E, 5, 0, -210, 0, -440);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU,
        k = i % 5 ? 12 : 24;
      ln(E, i % 5 ? 2 : 4, Math.cos(a) * 470, Math.sin(a) * 470, Math.cos(a) * (470 - k), Math.sin(a) * (470 - k));
    }
    arc(E, 3, 472, 0, TAU);
  }
  if (m === 'luneta') {
    dot(I, 0, 0, 3.6);
    for (let i = 0; i < 4; i++) {
      const c = Math.cos((i * PI) / 2),
        s = Math.sin((i * PI) / 2);
      ln(I, 2.6, c * 12, s * 12, c * 30, s * 30);
      ln(E, 2, c * 30, s * 30, c * 330, s * 330);
      x.fillStyle = E;
      x.beginPath();
      x.moveTo(C + c * 322 - s * 2, C + s * 322 + c * 2);
      x.lineTo(C + c * 350 - s * 8, C + s * 350 + c * 8);
      x.lineTo(C + c * 486 - s * 8, C + s * 486 + c * 8);
      x.lineTo(C + c * 486 + s * 8, C + s * 486 - c * 8);
      x.lineTo(C + c * 350 + s * 8, C + s * 350 - c * 8);
      x.lineTo(C + c * 322 + s * 2, C + s * 322 - c * 2);
      x.fill();
      for (let k = 1; k <= 10; k++) {
        const q = 30 * k,
          w = k % 5 ? (k % 2 ? 6 : 11) : 19;
        ln(E, k % 5 ? 2 : 3, c * q - s * w, s * q + c * w, c * q + s * w, s * q - c * w);
        if (k % 2 === 0) num(String(k), c * q + (s ? 30 : 0), s * q + (c ? 32 : 0), 21);
      }
    }
    // telêmetro: altura de um autômato (1,8 m) sob a linha, por distância
    ln(E, 2, -300, 250, -96, 250);
    x.strokeStyle = E;
    x.lineWidth = 2.4;
    x.beginPath();
    for (let k = 0; k <= 20; k++) {
      const t = k / 20,
        X = C - 300 + t * 204,
        Y = C + 250 - 26 - 96 * Math.pow(t, 1.9);
      k ? x.lineTo(X, Y) : x.moveTo(X, Y);
    }
    x.stroke();
    [
      ['80', 0],
      ['60', 0.3],
      ['40', 0.62],
      ['20', 1],
    ].forEach(([t, k]) => {
      const X = -300 + k * 204;
      ln(E, 2, X, 250, X, 224 - 96 * Math.pow(k, 1.9));
      num(t, X, 268, 19);
    });
    num('metros', -198, 292, 18);
    arc(E, 3, 492, 0, TAU);
    arc(E, 1.6, 446, 0, TAU);
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU,
        k = i % 10 ? (i % 5 ? 8 : 14) : 24;
      ln(E, i % 10 ? 1.6 : 3, Math.cos(a) * 490, Math.sin(a) * 490, Math.cos(a) * (490 - k), Math.sin(a) * (490 - k));
    }
    for (let i = 0; i < 12; i++)
      if (i % 3) {
        const a = (i / 12) * TAU - PI / 2;
        x.save();
        x.translate(C + Math.cos(a) * 430, C + Math.sin(a) * 430);
        x.rotate(a + PI / 2);
        x.fillStyle = E;
        x.font = '600 19px "Zilla Slab",Georgia,serif';
        x.textAlign = 'center';
        x.fillText(String(i * 30), 0, 0);
        x.restore();
      }
    for (const s of [-1, 1]) {
      x.save();
      x.translate(C + s * 250, C - 250);
      for (let i = 0; i < 10; i++) {
        x.rotate(TAU / 10);
        x.fillStyle = E;
        x.fillRect(-3, 20, 6, 8);
      }
      x.strokeStyle = E;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(0, 0, 20, 0, TAU);
      x.moveTo(8, 0);
      x.arc(0, 0, 8, 0, TAU);
      x.stroke();
      x.restore();
    }
  }
  return (RET[m] = x.c);
}
const retTx = m => {
  if (!retTex[m]) {
    const t = (retTex[m] = new THREE.CanvasTexture(reticula(m)));
    t.anisotropy = 8;
  }
  return retTex[m];
};
const corRet = {value: new THREE.Color(CORES.brasa)},
  giroInv = {value: new THREE.Matrix3()},
  tempoL = {value: 0};
const FIM = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
const mats = {};
// Vidro de colimador: a retícula fica no infinito, presa à direção do cano, e não ao vidro. Por isso não há erro de paralaxe.
function vidroMat(m) {
  return (
    mats[m] ||
    (mats[m] = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        t: {value: retTx(m)},
        cor: corRet,
        R: giroInv,
        T: tempoL,
        f: {value: m === 'galvanica' ? 0.14 : 0},
        s: {value: m === 'galvanica' ? V3(0.0265, 0.0215, 1) : V3(0.0215, 0.0215, 0)},
      },
      vertexShader:
        'varying vec3 v;varying vec2 q;uniform vec3 s;void main(){q=position.xy/s.xy;vec4 p=modelViewMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader: `varying vec3 v;varying vec2 q;uniform sampler2D t;uniform vec3 cor,s;uniform mat3 R;uniform float T,f;void main(){vec3 d=R*normalize(v);float m=0.,h=0.;if(d.z<-.2){vec2 a=d.xy/-d.z/.32+.5;if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.){m=texture2D(t,a).g;h=textureLod(t,a,4.5).g;}}
      m*=1.-f*step(.93,fract(sin(floor(T*24.)*12.9898)*43758.5));float e=s.z>.5?max(abs(q.x),abs(q.y)):length(q);float bd=smoothstep(.8,1.,e);float gl=smoothstep(.16,0.,abs(q.x*.8+q.y-.62))*.06+smoothstep(.05,0.,abs(q.x*.8+q.y-.36))*.05;
      vec3 c=cor*(m*5.5+h*.7)+vec3(.6,.68,.72)*gl+vec3(.12,.15,.17)*bd*.5;gl_FragColor=vec4(c,clamp(m+h*.25+.05+gl+bd*.32,0.,1.));${FIM}`,
    }))
  );
}
// Lente com ampliação: mostra a cena vista pela câmera da luneta, com sombra de pupila quando o olho sai do eixo.
const luzS = {tela: {value: null}, on: {value: 0}, olho: {value: V3(0, 0, 0.08)}};
function lenteMat(m) {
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
function lunetaAlvo(n) {
  const s = [420, 720, 1024][n],
    a = [0, 2, 4][n];
  if (lunRT && lunRT.width === s && lunRT.samples === a) return;
  if (lunRT) lunRT.dispose();
  lunRT = new THREE.WebGLRenderTarget(s, s, {type: THREE.HalfFloatType, samples: a});
  luzS.tela.value = lunRT.texture;
}
function renderLuneta(v) {
  const F = Math.tan((camera.fov * PI) / 360),
    cob = v.raio / v.er / Math.tan((vmCam.fov * PI) / 360);
  lunCam.fov = (Math.atan((cob * F) / vm.amp) * 360) / PI;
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
// Miniatura da retícula para o menu.
const retMini = {};
function miniRet(m) {
  const cor = '#' + new THREE.Color(CORES[opt.cor] || CORES.brasa).getHexString(),
    K = m + cor;
  if (retMini[K]) return retMini[K];
  const x = cv(120),
    g = x.createRadialGradient(60, 50, 8, 60, 60, 60);
  g.addColorStop(0, '#a3abae');
  g.addColorStop(1, '#4b5357');
  x.fillStyle = g;
  x.beginPath();
  x.arc(60, 60, 56, 0, TAU);
  x.fill();
  if (m === 'ferro') {
    x.strokeStyle = '#1d1410';
    x.lineWidth = 7;
    x.beginPath();
    x.arc(60, 60, 34, 0, TAU);
    x.stroke();
    x.lineWidth = 3;
    x.beginPath();
    x.arc(60, 60, 17, 0, TAU);
    x.stroke();
    x.fillStyle = '#1d1410';
    x.fillRect(57.5, 60, 5, 34);
    x.fillStyle = cor;
    x.beginPath();
    x.arc(60, 60, 4.5, 0, TAU);
    x.fill();
  } else {
    const S = reticula(m).width,
      pip = MIRA[m].pip,
      w = pip ? S : S * 0.74,
      c = cv(120);
    c.drawImage(reticula(m), (S - w) / 2, (S - w) / 2, w, w, 4, 4, 112, 112);
    const im = c.getImageData(0, 0, 120, 120),
      d = im.data,
      q = new THREE.Color(cor).convertLinearToSRGB(),
      Q = parseInt(cor.slice(1), 16);
    for (let i = 0; i < d.length; i += 4) {
      const e = d[i],
        l = d[i + 1],
        a = Math.max(e, l) * (d[i + 3] / 255);
      d[i] = l > e ? Q >> 16 : 24;
      d[i + 1] = l > e ? (Q >> 8) & 255 : 16;
      d[i + 2] = l > e ? Q & 255 : 12;
      d[i + 3] = Math.min(255, a * 1.5);
    }
    c.putImageData(im, 0, 0);
    x.save();
    x.beginPath();
    x.arc(60, 60, 54, 0, TAU);
    x.clip();
    x.drawImage(c.c, 0, 0);
    x.restore();
  }
  x.strokeStyle = '#14171a';
  x.lineWidth = 6;
  x.beginPath();
  x.arc(60, 60, 56, 0, TAU);
  x.stroke();
  return (retMini[K] = x.c.toDataURL());
}
