"""Tira do jogo a geometria, as cores e as lâmpadas de um mapa, para o traçador. Usado por calcula.py."""

import json
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(AQUI) + '/testes')
import base  # noqa: E402

TROCA = """async id=>{window.requestAnimationFrame=f=>setTimeout(()=>{if(f!==D.quadro)f()});await D.trocaMapa(id)}"""
JS = """async()=>{const T=[],C=D.cenario;D.scene.updateMatrixWorld(true);const V=D.V3,v=V();
 const media=(m)=>{const c=m.map&&m.map.image;if(!c)return [m.color.r,m.color.g,m.color.b];const q=document.createElement('canvas');q.width=q.height=32;const g=q.getContext('2d');g.drawImage(c,0,0,32,32);const d=g.getImageData(0,0,32,32).data;let r=[0,0,0];for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++){const s=d[i+k]/255;r[k]+=s<=.04045?s/12.92:((s+.055)/1.055)**2.4}return r.map(x=>x/1024)};
 let n=0;const add=(g,mat,M,cor,emi)=>{const p=g.attributes.position,c=g.attributes.color,mr=g.attributes.mr,ix=g.index;const N=ix?ix.count:p.count,pos=new Float32Array(N*3),col=new Float32Array(N/3*4);for(let i=0;i<N;i++){const k=ix?ix.getX(i):i;v.fromBufferAttribute(p,k).applyMatrix4(M);pos.set([v.x,v.y,v.z],i*3);if(i%3===0){const o=i/3*4;if(c){const met=mr?mr.getX(k):0;const f=met>.6?.55:.85;col.set([c.getX(k)*f*cor[0],c.getY(k)*f*cor[1],c.getZ(k)*f*cor[2],mr&&mr.getZ(k)>0?mr.getZ(k):0],o)}else col.set([cor[0]*.82,cor[1]*.82,cor[2]*.82,emi||0],o)}}T.push([pos,col]);n+=N/3};
 // o que gira ou anda está dentro de um grupo: não faz sombra na luz parada
 for(const m of C.children){if(!m.isMesh||!m.visible||m.userData.semLuz)continue;const mt=m.material,g=m.geometry;if(mt.isShaderMaterial||mt.isMeshBasicMaterial||mt.transparent||!g.attributes.normal)continue;
  if(m.isInstancedMesh){for(let i=0;i<m.count;i++){const M=m.matrix.clone();m.getMatrixAt(i,M);if(Math.abs(M.elements[0])+Math.abs(M.elements[1])+Math.abs(M.elements[2])<1e-6)continue;let c=[1,1,1];if(m.instanceColor)c=[0,1,2].map(k=>m.instanceColor.array[i*3+k]);add(g,mt,M,c)}continue}
  const wb=m.userData.wb;add(g,mt,m.matrixWorld,g.attributes.color?[1,1,1]:media(mt),wb==='fac1'||wb==='fac2'?-1:0)}
 const pos=new Float32Array(n*9),col=new Float32Array(n*4);let a=0,b=0;for(const [p,c] of T){pos.set(p,a);col.set(c,b);a+=p.length;b+=c.length}
 await fetch('/dump/pos',{method:'POST',body:pos});await fetch('/dump/col',{method:'POST',body:col});
 return {n,lmr:D.LMR,luzes:D.LUZES,lmH:D.lmH,h:D.assinatura(),sun:D.SUN.toArray(),HX:D.HX,HZ:D.HZ}}"""


async def abre(pw):
    """O jogo aberto, parado no menu."""
    base.make()
    return await base.page(pw, 320, 200)


async def assinaturas(p):
    """De cada mapa, a assinatura da geometria. Passa por todos: o último fica montado."""
    r = {}
    for mapa in await p.evaluate('Object.keys(D.MAPAS)'):
        await p.evaluate(TROCA, mapa)
        r[mapa] = await p.evaluate('D.assinatura()')
    return r


async def exporta(p, mapa, pasta):
    """Grava pos.bin, col.bin e cena.txt do mapa na pasta. Devolve a altura do atlas, a assinatura e o tamanho."""
    os.makedirs(pasta, exist_ok=True)
    await p.evaluate(TROCA, mapa)

    async def dump(r):
        with open(f'{pasta}/{r.request.url.split("/")[-1]}.bin', 'wb') as f:
            f.write(r.request.post_data_buffer)
        await r.fulfill(body='ok')

    await p.route('**/dump/*', dump)
    R = await p.evaluate(JS)
    await p.unroute('**/dump/*')
    print(
        f'{mapa}: {R["n"]} triângulos, {len(R["lmr"])} faces, atlas de {R["lmH"]}, {len(R["luzes"])} lâmpadas',
        flush=True,
    )
    with open(pasta + '/cena.txt', 'w') as f:
        f.write(f'{len(R["lmr"])} {R["lmH"]} {len(R["luzes"])} {R["HX"]} {R["HZ"]}\n')
        for L in ([R['sun']], R['lmr'], R['luzes']):
            f.writelines(' '.join(map(str, r)) + '\n' for r in L)
    with open(pasta + '/cena.json', 'w') as f:
        json.dump({k: R[k] for k in ('lmH', 'h', 'HX', 'HZ')}, f)
