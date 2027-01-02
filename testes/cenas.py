from base import *
import time

SET = """(o)=>{ const P=D.P; if(o.wid){P.arm[0]={id:o.wid,mag:D.W[o.wid].pente-7>0?D.W[o.wid].pente-7:3,res:90,cg:1};P.cur=0;P.tro=-1;P.sw=0;P.cls.m=o.mira||(D.MIRAS_DE[o.wid]||['ferro'])[0];D.view(o.wid,P.cls.m);P.amp=(D.MIRA[P.cls.m].pip||[1])[o.zm||0];P.zm=o.zm||0;D.hud.armaT=''} P.hp=o.hp||P.max;P.alive=true;P.prot=1e9; if(o.at){P.pos.set(...o.at);P.vel.set(0,0,0)} if(o.look){P.yaw=o.look[0];P.pitch=o.look[1]} D.mouse.r=o.ads?1:0; D.mouse.l=0; for(const k of ['KeyW','ShiftLeft'])D.keys[k]=o.run?1:0;
 if(o.pre)(0,eval)('('+o.pre+')')(); const n=o.n||30; for(let i=0;i<n;i++){ if(o.hold&&o.at){P.pos.set(...o.at);} if(o.look&&!o.free){P.yaw=o.look[0];P.pitch=o.look[1];P.rp=0} if(o.fire&&i>n-9)D.mouse.l=1; D.simula(1/60);D.stepFx(1/60);D.ambiente(1/60,D.G.t);D.hud.step(1/60);} D.vePedacos();D.sombraPes();D.desenha(); }"""


async def shots(L, w=1280, h=720, **k):
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, w, h, **k)
        await p.evaluate("()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'}")
        await p.wait_for_timeout(300)
        for name, o in L:
            t = time.time()
            await p.evaluate(SET, o)
            await p.wait_for_timeout(120)
            await p.screenshot(path=f's_{name}.png')
            print(name, round(time.time() - t, 1), await p.evaluate("D.renderer.info.memory"))
        await b.close()


if __name__ == '__main__':
    asyncio.run(
        shots(
            [
                ('a', dict(at=[-34, 0, 5], look=[-1.5, 0], n=40)),
                ('b', dict(at=[-11, 0, 8], look=[-0.6, 0.12], n=20)),
                ('c', dict(at=[-11, 0, -14.5], look=[-1.2, 0.05], n=20, wid='smg')),
                ('d', dict(at=[-13, 0, 14.5], look=[-1.75, 0.1], n=20, wid='bacamarte', fire=1)),
                ('e', dict(at=[13, 3.3, 0], look=[1.45, -0.12], n=40, ads=1)),
            ]
        )
    )
