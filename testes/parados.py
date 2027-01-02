# Autômatos presos: anota onde alguém fica 6 s quase sem sair do lugar durante uma partida acelerada
from base import *

JS = """()=>{D.opt.dif=1;D.opt.lim=500;D.comeca();D.G.estado='jogo';const L=new Map(),R={};let v=0;D.P.pos.set(0,0,25);
 for(let n=0;n<60*300&&D.G.estado==='jogo';n++){D.simula(1/60);if(!D.P.alive)D.keys.Space=1;if(n%360)continue;for(const a of D.A){if(a.isP)continue;const q=L.get(a),k=a.d;if(q&&a.alive&&q.k===k){v++;if(Math.hypot(a.pos.x-q.x,a.pos.z-q.z)<.35){const c=[Math.round(a.pos.x/2)*2,Math.round(a.pos.z/2)*2]+'';R[c]=(R[c]||0)+1;(window.DT=window.DT||[]).push([a.nome,a.pos.x.toFixed(1),a.pos.y.toFixed(1),a.pos.z.toFixed(1),a.tgt?a.tgt.nome:'-',a.path?a.path.length:'-',Object.entries(a).filter(([k,v])=>typeof v==='number'||typeof v==='boolean').map(([k,v])=>k+':'+(+v).toFixed(1)).join(' ')].join(' | '))}}L.set(a,{x:a.pos.x,z:a.pos.z,k:a.alive?k:-1})}}
 return {janelas:v,presos:Object.entries(R).sort((a,b)=>b[1]-a[1]).slice(0,14),t:D.G.t,det:(window.DT||[]).slice(0,8)}}"""


async def main():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 320, 200)
        await p.evaluate("()=>{window.requestAnimationFrame=()=>0}")
        print(await p.evaluate(JS))
        await b.close()


asyncio.run(main())
