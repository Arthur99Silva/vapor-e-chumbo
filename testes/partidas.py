# Partidas completas aceleradas entre autômatos, com o jogador pilotado por um roteiro. Falha se der erro, se a partida não acabar ou se alguém sair do mapa.
#   python3 partidas.py            quatro partidas            python3 partidas.py 1      uma só
from base import *
import time

SIM = """(o)=>{ // joga partidas aceleradas; o jogador é pilotado por um roteiro simples
 const out=[]; D.G.estado='menu';
 for(const dif of o.difs){ D.opt.dif=dif; D.opt.lim=50; D.comeca(); D.G.estado='jogo'; let n=0,t0=performance.now(),mx=0,fell=0,stuck={},errs=[];
  while(D.G.estado==='jogo'&&n<60*660){ n++; const P=D.P;
   if(o.play){ if(P.alive){ let b=null,bd=1e9; for(const a of D.A) if(a.team&&a.alive){const d=a.pos.distanceTo(P.pos); if(d<bd){bd=d;b=a}} if(b){ const e=P.eye(),c=b.chest(); const dy=Math.atan2(-(c.x-e.x),-(c.z-e.z)); P.yaw=dy+Math.sin(n*.05)*.03; P.pitch=Math.atan2(c.y-e.y,Math.hypot(c.x-e.x,c.z-e.z)); D.mouse.l=n%20<14?1:0; D.keys.KeyW=bd>12?1:0; D.keys.KeyD=n%200<100?1:0; D.keys.KeyA=n%200>=100?1:0; if(n%400===0)D.keys._g=1; if(n%90==0) D.keys._j=1; if(n%60===0)for(let i=0;i<3;i++)if((P.pr[Object.keys(P.pr)[0]]||0)>=0)D.usaSerie(i); if(D.hud.mp&&n%7===0){D.hud.clicaMapa()} } } else D.keys.Space=1; }
   const t=performance.now(); try{D.simula(1/60);D.stepFx(1/60);D.hud.step(1/60)}catch(e){errs.push(e.stack.slice(0,600));break}
   mx=Math.max(mx,performance.now()-t); for(const a of D.A)if(a.alive&&(isNaN(a.pos.x)||a.pos.y<-.1||a.pos.y>5))fell++;
  }
  out.push({dif,seg:(n/60)|0,ms:((performance.now()-t0)/n).toFixed(2),mx:mx.toFixed(1),pts:[...D.G.pts],est:D.G.estado,fell,errs,t:D.A.map(a=>a.nome+(a.team?'(F)':'(L)')+' '+a.k+'/'+a.d+'/'+a.as+' '+a.wid)}); D.G.estado='menu'; }
 return out }"""


async def main():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 640, 360)
        await p.evaluate(
            "D.classes.forEach(c=>{c.p='magneto';c.m='prisma'}); window.KW={}; {const f=D.hud.feed.bind(D.hud); D.hud.feed=(s,v,w,h)=>{const k=(s?s.isP?'eu:':'bot:':'')+w; KW[k]=(KW[k]||0)+1; return f(s,v,w,h)}} D.q.n=0; window.requestAnimationFrame=()=>0"
        )
        L = [1] if '1' in sys.argv else [0, 1, 2, 1]
        for dif in L:
            (r,) = await p.evaluate(SIM, {'play': 1, 'difs': [dif]})
            print(json.dumps(r, ensure_ascii=False, indent=0))
            if r['errs'] or r['est'] == 'jogo' or r['fell']:
                erro(
                    'FALHA',
                    f"dificuldade {dif}: {r['errs'] or ('a partida não acabou' if r['est'] == 'jogo' else str(r['fell']) + ' vezes alguém fora do mapa')}",
                )
        print('POR ARMA', await p.evaluate('JSON.stringify(KW)'))
        await b.close()


asyncio.run(main())
