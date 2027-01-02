from base import *


async def main():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 900, 560)
        await p.evaluate("D.opt.ser=['coruja','morteiro','zepelim']")
        await p.click('#jogar')
        await p.wait_for_timeout(1500)
        await p.evaluate("()=>{D.P.pr.morteiro=1;D.P.prot=1e9}")
        await p.mouse.move(450, 300)
        await p.keyboard.press('Digit4')
        await p.wait_for_timeout(600)
        q = "(()=>({mp:D.hud.mp&&[+D.hud.mp.x.toFixed(1),+D.hud.mp.z.toFixed(1),D.hud.mp.L.length],yaw:+D.P.yaw.toFixed(2),pr:D.P.pr.morteiro,shells:D.G.shells.length,lock:!!document.pointerLockElement}))()"
        print('aberto', await p.evaluate(q))
        for i in range(8):
            await p.mouse.move(450 + i * 25, 300 - i * 10)
            await p.wait_for_timeout(60)
        await p.wait_for_timeout(500)
        print('movi', await p.evaluate(q))
        await p.screenshot(path='s_mp.png')
        for k in range(3):
            await p.mouse.down()
            await p.wait_for_timeout(100)
            await p.mouse.up()
            await p.wait_for_timeout(300)
            await p.mouse.move(600 - 40 * k, 240 + 30 * k)
            await p.wait_for_timeout(400)
            print('clique', await p.evaluate(q))
        await b.close()


asyncio.run(main())
