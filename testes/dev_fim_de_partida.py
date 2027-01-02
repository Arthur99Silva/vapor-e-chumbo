from base import *

EST = "()=>({e:D.G.estado,ab:D.DEV.aberto,cam:D.DEV.cam,lock:!!document.pointerLockElement,ts:D.DEV.ts,bots:D.DEV.bots,im:D.DEV.imortal,dev:D.G.dev,L:D.DEV.L.length,fora:D.DEV.fora,vivos:D.A.filter(a=>a.alive).length,pos:D.P&&D.P.pos.toArray().map(x=>+x.toFixed(1)),yaw:D.P&&+D.P.yaw.toFixed(2),cp:D.DEV.cp.toArray().map(x=>+x.toFixed(1)),xp:D.opt.xp,hud:getComputedStyle(document.getElementById('hud')).visibility,dv:!document.getElementById('dev').hidden,ms:D.mouse.l+''+D.mouse.r})"


async def main():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 900, 420)
        await p.evaluate("()=>{D.opt.q='0';D.qualidade()}")

        async def e(n, ms=700):
            await p.wait_for_timeout(ms)
            print(n, json.dumps(await p.evaluate(EST)))

        async def c(s):
            await p.evaluate("s=>document.querySelector(s).click()", s)

        await p.click('#jogar')
        await e('partida', 1500)
        await p.keyboard.press('F2')
        await c('[data-b=partida]')
        await c('[data-a=vence]')
        await p.evaluate('()=>{D.G.tf=.04}')
        await e('vence', 3000)
        print(await p.evaluate("document.getElementById('fi-s').textContent"))
        await p.keyboard.press('F2')
        await e('F2 no fim', 900)
        await p.evaluate("()=>{D.DEV.fecha()}")
        await p.wait_for_timeout(1500)
        await p.keyboard.press('KeyP')
        await e('pausa')
        await p.click('#b-devp')
        await e('menu dev da pausa')
        await c('#dv-x')
        await p.wait_for_timeout(1500)
        await p.keyboard.press('KeyP')
        await p.click('#b-sair')
        await e('sair')
        await p.click('#jogar')
        await e('normal de novo', 1200)
        await b.close()


asyncio.run(main())
