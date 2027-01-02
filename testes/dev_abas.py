from base import *
from PIL import Image


async def main():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 1280, 720)
        L = []
        await p.evaluate(
            "()=>{window.requestAnimationFrame=()=>0;window.__n=performance.now()+1000;window.roda=(n,cap=2)=>{const V=D.DEV;for(let i=0;i<n;i++){V.antes(1/60);const s=1/60*V.ts;if(s>0){D.simula(s);D.stepFx(s);D.ambiente(s,D.G.t)}else V.poe();D.hud.step(1/60)}for(let i=0;i<cap;i++){window.__n+=400;D.quadro(window.__n)}}}"
        )

        async def c(sel):
            await p.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('sem '+s);e.click()}", sel)

        async def f(n, k=20):
            await p.evaluate("k=>roda(k)", k)
            await p.wait_for_timeout(60)
            await p.screenshot(path=f's_{n}.png')
            L.append(n)

        async def esp(i):
            await p.evaluate("async i=>{const o=D.MODELO[i];if(o&&o.p)await o.p}", i)

        await c('#tab-dev')
        await p.wait_for_timeout(200)
        await p.screenshot(path='s_d0.png')
        L.append('d0')
        await c('#b-dev')
        await esp('rifle')
        await esp('miras')
        await f('d1', 60)
        await c('[data-w=magneto]')
        await esp('magneto')
        await f('d2', 60)
        await c('[data-t=noAr]')
        await f('d3')
        await c('[data-b=soldados]')
        await f('d4', 30)
        await c('[data-v=welder]')
        await f('d5', 50)
        await c('[data-b=series]')
        await c('[data-k=coruja][data-q="0"]')
        await c('[data-k=zepelim][data-q="1"]')
        await f('d6', 300)
        await c('[data-b=partida]')
        await c('[data-a=traz]')
        await f('d7', 40)
        await c('[data-b=cenario]')
        await c('[data-t=caixas]')
        await c('[data-t=rotas]')
        await f('d8', 30)
        await c('[data-t=caixas]')
        await c('[data-t=rotas]')
        await c('[data-b=imagem]')
        await c('[data-v=argila]')
        await f('d9')
        await c('[data-v=relevo]')
        await f('da')
        await c('[data-v=normal]')
        await c('[data-s=ts][data-v="0"]')
        await f('db')
        W = Image.new('RGB', (1920, 2160))
        for i, n in enumerate(L):
            W.paste(
                Image.open(f's_{n}.png').convert('RGB').resize((640, 360) if 0 else (960, 540), Image.LANCZOS),
                ((i % 2) * 960, (i // 2) * 540),
            ) if i < 8 else None
        W.save('d_a.png')
        W = Image.new('RGB', (1920, 1080))
        for i, n in enumerate(L[8:]):
            W.paste(
                Image.open(f's_{n}.png').convert('RGB').resize((960, 540), Image.LANCZOS),
                ((i % 2) * 960, (i // 2) * 540),
            )
        W.save('d_b.png')
        print(L)
        await b.close()


asyncio.run(main())
