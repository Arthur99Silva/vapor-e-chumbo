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

        await c('#b-dev')
        await esp('rifle')
        await esp('miras')
        await c('[data-b=soldados]')
        await c('[data-v=sombra]')
        await f('g0', 30)
        await c('[data-v=patio]')
        await c('[data-v=top]')
        await c('[data-v=rosto]')
        await f('g1', 50)
        await c('[data-v=corpo]')
        await c('[data-b=imagem]')
        await c('[data-v=argila]')
        await f('g2', 30)
        await c('[data-b=soldados]')
        await c('[data-v=galva]')
        await c('[data-v=mirar]')
        await f('g3', 60)
        await c('[data-b=armas]')
        await c('[data-w=gatling]')
        await esp('gatling')
        await c('[data-t=noAr]')
        await f('g4', 40)
        await c('[data-b=imagem]')
        await c('[data-v=arame]')
        await f('g5', 10)
        await c('[data-v=normal]')
        await c('[data-t=luz]')
        await c('[data-t=nevoa]')
        await c('[data-t=sombra]')
        await f('g6', 20)
        await c('[data-a=zera]')
        await c('[data-b=cenario]')
        await c('[data-p=relogio]')
        await f('g7', 20)
        await c('[data-a=valvulas]')
        await c('[data-a=estoura]')
        await f('g8', 60)
        W = Image.new('RGB', (1920, 1080))
        for i, n in enumerate(L[:9]):
            W.paste(
                Image.open(f's_{n}.png').convert('RGB').resize((640, 360), Image.LANCZOS),
                ((i % 3) * 640, (i // 3) * 360),
            )
        for i, n in enumerate(L[9:]):
            W.paste(
                Image.open(f's_{n}.png').convert('RGB').resize((640, 360), Image.LANCZOS),
                ((i % 3) * 640, 1080 + (i // 3) * 360),
            )
        W.save('d_c.png')
        await b.close()


asyncio.run(main())
