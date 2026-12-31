/* ═════════ Luz pré-calculada ═════════
   Um traçador de raios (fora do jogo) calcula a luz do céu, o sol rebatido e cada lâmpada, e grava em três imagens ao lado da página:
   luz-chao.webp e luz-paredes.webp  irradiância em cada ponto do piso e dos blocos (com sombra de contato e luz rebatida);
   luz-ar.png                        grade de sondas no ar (harmônicos esféricos de ordem 1), para adereços, soldados e a arma na mão.
   O sol direto continua dinâmico. Mudou a geometria do mapa ou uma lâmpada? A luz precisa ser calculada de novo (LUZ_H deixa de bater). */
const LUZES = [], luz = (x, y, z, I, c = 0xffc27c) => LUZES.push([x, y, z, I, ...new THREE.Color(c).toArray()]);
const LMR = [], LM_W = 1024, GRADE = {o: [-39.75, .2, -25.75], p: [.5, .55, .5], n: [160, 12, 104]}, E_MAX = 14, CHAO_K = 12;
const LUZ_H = 1609922909; // assinatura da geometria usada no cálculo
let lmH = 4, luzAr = null; const luzU = {luzOn: {value: 0}, luzA: {value: null}, luzB: {value: null}, luzC: {value: null}, luzD: {value: null}, luzP: {value: null}, luzG: {value: null}};
// Cada face visível de cada bloco ganha um retângulo próprio no mapa das paredes.
function empacota() {
  const F = [], a = V3(), b = V3(), c = V3(), n = V3(); for (const k in WB) if (Array.isArray(WB[k])) for (const g of WB[k]) {
    const p = g.attributes.position, uv = new Float32Array(48); g.setAttribute('lm', new THREE.BufferAttribute(uv, 2)); for (let f = 0; f < 6; f++) {
      a.fromBufferAttribute(p, f * 4 + 2); b.fromBufferAttribute(p, f * 4 + 3).sub(a); c.fromBufferAttribute(p, f * 4).sub(a); n.fromBufferAttribute(g.attributes.normal, f * 4); const x = a.x + (b.x + c.x) / 2, y = a.y + (b.y + c.y) / 2, z = a.z + (b.z + c.z) / 2, w = b.length(), h = c.length();
      const fora = Math.abs(x) > HX + .4 || Math.abs(z) > HZ + .4 || y > 9; if (n.y < -.5 && y < .05 || n.x * x > 0 && Math.abs(x) > HX - .1 || n.z * z > 0 && Math.abs(z) > HZ - .1 || y > 40 || Math.min(w, h) < .02) { for (let i = 0; i < 4; i++) uv.set([1.5 / LM_W, -1], (f * 4 + i) * 2); continue; }
      const d = fora || w > 30 && h > 6 ? 2.6 : Math.min(w, h) < .5 ? 5 : 8; F.push({uv, f, w: clamp(Math.ceil(w * d), 2, 620), h: clamp(Math.ceil(h * d), 2, 620), a: a.toArray(), b: b.toArray(), c: c.toArray(), n: n.toArray(), i: F.length}); }
  }
  F.sort((p, q) => q.h - p.h || q.w - p.w || p.i - q.i); let X = 4, Y = 0, L = 4; // canto 4 × 4: valor médio para faces que ninguém vê
  for (const r of F) { const w = r.w + 2, h = r.h + 2; if (X + w > LM_W) { Y += L; X = 0; L = 0; } L = Math.max(L, h); r.x = X + 1; r.y = Y + 1; X += w; } lmH = Math.ceil((Y + L) / 4) * 4;
  for (const r of F) { const u0 = (r.x + .5) / LM_W, u1 = (r.x + r.w - .5) / LM_W, v0 = (r.y + .5) / lmH, v1 = (r.y + r.h - .5) / lmH; r.uv.set([u0, v1, u1, v1, u0, v0, u1, v0], r.f * 8); LMR.push([r.x, r.y, r.w, r.h, ...r.a, ...r.b, ...r.c, ...r.n]); }
  for (const k in WB) if (Array.isArray(WB[k])) for (const g of WB[k]) { const u = g.attributes.lm.array; for (let i = 1; i < 48; i += 2) if (u[i] < 0) u[i] = 1.5 / lmH; }
}
const assinatura = () => { let h = LMR.length; for (const r of LMR) for (let i = 4; i < 13; i++) h = (h * 31 + Math.round(r[i] * 50)) | 0; return h; };
async function carregaLuz() {
  if (assinatura() !== LUZ_H) { console.warn('Luz pré-calculada não corresponde ao mapa; usando luz simples', assinatura()); return; }
  try {
    const op = {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}, img = async f => { try { const r = await fetch(f); if (!r.ok) throw new Error(f + ' ' + r.status); return await createImageBitmap(await r.blob(), op); } catch (e) { const i = new Image(); i.src = f; await i.decode(); return createImageBitmap(i, op); } }, [ch, pa, ar] = await Promise.all(['luz-chao.webp', 'luz-paredes.webp', 'luz-ar.png'].map(img));
    const T = b => { const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; luzU.luzG.value = T(ch); luzU.luzP.value = T(pa);
    const [nx, ny, nz] = GRADE.n, c = document.createElement('canvas'); c.width = ar.width; c.height = ar.height; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(ar, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; luzAr = [];
    for (let k = 0; k < 4; k++) { const o = new Uint8Array(nx * ny * nz * 4); for (let j = 0; j < ny; j++) for (let z = 0; z < nz; z++) { const s = ((k * nz * (ny / 4) + (j >> 2) * nz + z) * c.width + (j & 3) * nx) * 4; o.set(d.subarray(s, s + nx * 4), (z * ny + j) * nx * 4); } const t = new THREE.Data3DTexture(o, nx, ny, nz); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; luzAr.push(o); luzU['luz' + 'ABCD'[k]].value = t; }
    luzU.luzOn.value = 1; hemi.intensity = 0; molL.intensity = 24; // o metal derretido mantém uma parte viva, para o brilho nos metais
  } catch (e) { console.warn('Sem luz pré-calculada', e); }
}
const vec = v => `vec3(${v.map(x => x.toFixed(5)).join(',')})`;
// modo 0: só a grade do ar; 1: bloco com mapa próprio; 2: piso
function ligaLuz(s, modo) {
  Object.assign(s.uniforms, luzU); if (modo === 1) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 lm;varying vec2 vLm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLm=lm;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float luzOn;uniform sampler3D luzA,luzB,luzC,luzD;uniform sampler2D luzP,luzG;${modo === 1 ? 'varying vec2 vLm;' : ''}`)
    .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      if(luzOn>.5){vec3 wp=cameraPosition+vFogDir,wn=inverseTransformDirection(normal,viewMatrix),wg=inverseTransformDirection(nonPerturbedNormal,viewMatrix),wr=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
        vec3 q=((wp+wg*.3-${vec(GRADE.o)})/${vec(GRADE.p)}+.5)/${vec(GRADE.n)};vec3 e0=texture(luzA,q).rgb;e0*=e0*${E_MAX.toFixed(1)};vec3 ex=texture(luzB,q).rgb*4.-2.,ey=texture(luzC,q).rgb*4.-2.,ez=texture(luzD,q).rgb*4.-2.;
        vec3 En=e0*max(vec3(.06),1.+ex*wn.x+ey*wn.y+ez*wn.z);
        ${modo ? `vec3 Eg=e0*max(vec3(.06),1.+ex*wg.x+ey*wg.y+ez*wg.z),Em=texture2D(${modo === 1 ? 'luzP,vLm' : `luzG,(wp.xz+vec2(${HX}.,${HZ}.))/vec2(${HX * 2}.,${HZ * 2}.)`}).rgb;Em*=Em*${E_MAX.toFixed(1)};En=Em*clamp(En/max(Eg,vec3(.001)),.45,1.7);` : ''}
        irradiance=vec3(0.);iblIrradiance=En;vec3 Er=e0*max(vec3(.06),1.+ex*wr.x+ey*wr.y+ez*wr.z);float oc=dot(Er,vec3(.3,.5,.2));radiance=radiance*mix(vec3(oc),Er,.45)/(oc+.0001)*clamp(.3*oc+.4*sqrt(oc),.06,1.12)*(1.-.25*material.roughness)+Er*(.03+.16*material.roughness);${modo ? 'float om=dot(Em,vec3(.3,.5,.2))/max(dot(Eg,vec3(.3,.5,.2)),.001);radiance*=clamp(om,.15,1.);' : ''}}`);
}
// Mesma leitura na CPU, para a arma na mão.
function leLuz(p, out) {
  if (!luzAr) return null; const [nx, ny, nz] = GRADE.n, f = [0, 1, 2].map(i => clamp((p.getComponent(i) - GRADE.o[i]) / GRADE.p[i], 0, GRADE.n[i] - 1.001)), i0 = f.map(Math.floor), t = f.map((v, i) => v - i0[i]); out.fill(0);
  for (let c = 0; c < 8; c++) { const x = c & 1, y = c >> 1 & 1, z = c >> 2, w = (x ? t[0] : 1 - t[0]) * (y ? t[1] : 1 - t[1]) * (z ? t[2] : 1 - t[2]), i = (((i0[2] + z) * ny + i0[1] + y) * nx + i0[0] + x) * 4; for (let k = 0; k < 3; k++) { const e = (luzAr[0][i + k] / 255) ** 2 * E_MAX; out[k] += e * w; for (let j = 0; j < 3; j++) out[3 + j * 3 + k] += (luzAr[1 + j][i + k] / 255 * 4 - 2) * e * w; } }
  return out;
}
