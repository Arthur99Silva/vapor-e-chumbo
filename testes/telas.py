from cenas import *
from PIL import Image


async def main():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 1280, 720)
        L = []

        async def f(n):
            await p.wait_for_timeout(120)
            await p.screenshot(path=f's_{n}.png')
            L.append(n)

        await p.evaluate("()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'}")
        await p.evaluate(SET, dict(at=[22, 0, 3.5], look=[0.9, 0], n=20, wid='vespa'))
        await f('w0')
        await p.evaluate(SET, dict(at=[-36, 0, 0], look=[-1.57, 0.06], n=20, wid='revolver'))
        await f('w1')
        await p.evaluate(
            """()=>{const A=D.A;A.forEach((a,i)=>{a.k=(i*7)%13;a.d=(i*5)%9;a.as=i%4;a.sc=a.k*100+a.as*25});D.G.pts=[31,27];D.P.streak=4;D.P.pr={coruja:1};for(let i=0;i<3;i++)D.hud.feed(A[i],A[7+i],['magneto','pregos','bomba'][i],i==1);D.hud.medalha('head','Headshot');D.hud.pts(100,'Kill');D.hud.step(1/60);D.hud.step(1/60);D.desenha()}"""
        )
        await f('w2')
        await p.evaluate("()=>{D.keys.Tab=1;D.hud.step(1/60)}")
        await f('w3')
        await p.evaluate(
            "()=>{D.keys.Tab=0;D.hud.step(1/60);D.P.prot=0;D.hurt(D.P,999,D.A[8],'agulha',{});D.simula(1/60);D.hud.step(1/60);D.desenha()}"
        )
        await f('w4')
        await p.evaluate(
            "()=>{document.getElementById('morto').hidden=true;document.getElementById('pausa').hidden=false}"
        )
        await f('w5')
        await p.evaluate("()=>{document.getElementById('pausa').hidden=true;D.encerra()}")
        await f('w6')
        await p.evaluate(
            "()=>{document.getElementById('b-menu').click();document.getElementById('tab-partida').click()}"
        )
        await f('w7')
        im = Image.new('RGB', (1920, 2160))
        for i, n in enumerate(L):
            im.paste(Image.open(f's_{n}.png').convert('RGB').resize((960, 540)), ((i % 2) * 960, (i // 2) * 540))
        im.save('w.png')
        await b.close()


asyncio.run(main())
