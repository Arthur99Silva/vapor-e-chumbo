# mortes em pontos sorteados do mapa: quanto do corpo atravessa parede ou chão e quanto fica no ar
from base import *

JS = """n=>{window.requestAnimationFrame=()=>0;D.comeca();D.G.estado='jogo';let s=7;const R=()=>(s=s*16807%2147483647)/2147483647,b=D.A[2],O={},J=[1,2,4,5,7,8,10,12,13,14],tot={parede:0,chao:0,ar:0,n:0,casos:0,max:0}; const ruim=[];
 for(let k=0;k<n;k++){const c=D.NAV[D.OKN[R()*D.OKN.length|0]];b.pos.set(c.x,c.y,c.z);b.vel.set(0,0,0);b.yaw=R()*6.283;b.pitch=0;b.cr=false;b.sprint=false;b.ground=true;b.alive=true;b.rl=0;b.man.dress();for(let i=0;i<8;i++)b.man.step(1/60);const u=R()*6.283,big=R()<.2;b.alive=false;b.man.die(D.V3(Math.sin(u),0,Math.cos(u)),big);for(let i=0;i<170;i++)b.man.step(1/60);
  const r=b.man.root,q=b.man.cai.k;r.updateMatrixWorld(true);O[q]=(O[q]||0)+1;let par=0,min=9,a0=b.man.c.P[0].clone().applyMatrix4(r.matrixWorld);for(const j of J){const p=b.man.c.P[j].clone().applyMatrix4(r.matrixWorld),d=p.clone().sub(a0),l=d.length()||1;d.multiplyScalar(1/l);const t=D.ray(a0.x,a0.y+.12,a0.z,d.x,0,d.z,Math.hypot(p.x-a0.x,p.z-a0.z));if(t<Math.hypot(p.x-a0.x,p.z-a0.z)-.05)par++;const g=p.y+.6-D.ray(p.x,p.y+.6,p.z,0,-1,0,9),h=p.y-g;tot.n++;if(h<-.06)tot.chao++;if(h>.55)tot.ar++}
  tot.parede+=par;if(par>1)tot.casos++}
 return [O,tot]}"""


async def m():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 320, 240)
        O, t = await p.evaluate(JS, int(sys.argv[1]) if len(sys.argv) > 1 else 400)
        print(O)
        print(
            f"juntas atrás de parede {t['parede'] / t['n'] * 100:.1f}%, abaixo do chão {t['chao'] / t['n'] * 100:.1f}%, a mais de 55 cm do chão {t['ar'] / t['n'] * 100:.1f}%; corpos com mais de uma junta na parede: {t['casos']}"
        )
        await b.close()


asyncio.run(m())
