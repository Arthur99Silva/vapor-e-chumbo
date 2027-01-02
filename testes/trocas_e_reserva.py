# troca por todas as armas (descarte), qualidade baixa, menu, e reserva sem os modelos
from cenas import *
import base as T
from PIL import Image


async def trocas():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 960, 540)
        print('menu')
        await p.wait_for_timeout(2500)
        await p.screenshot(path='m0.png')
        await p.evaluate("()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'}")
        for r in range(2):
            for i in 'rifle smg bacamarte agulha gatling arco magneto pregos vespa bomba alavanca lewis revolver mola sinal'.split():
                await p.evaluate("()=>{D.P.rl=0}")
                await p.evaluate(SET, dict(at=[-24, 0, 14.8], look=[-1.62, 0.02], n=4, wid=i))
                await p.evaluate("async i=>{const o=D.MODELO[i];if(o&&o.p)await o.p;D.desenha()}", i)
            print(
                'volta',
                r,
                await p.evaluate(
                    "()=>[Object.keys(D.MODELO).join(),D.renderer.info.memory.textures,D.renderer.info.memory.geometries]"
                ),
            )
        await b.close()


async def baixa():
    make()
    async with async_playwright() as pw:
        b = await pw.chromium.launch(
            executable_path=CHROME,
            args=[
                '--use-gl=angle',
                '--use-angle=swiftshader',
                '--enable-unsafe-swiftshader',
                '--ignore-gpu-blocklist',
                '--no-sandbox',
            ],
        )
        c = await b.new_context(viewport={'width': 960, 'height': 540})
        p = await c.new_page()
        p.on('pageerror', lambda e: print('ERR', str(e)[:600]))
        p.on('console', lambda m: print('C', m.text[:200]) if m.type == 'error' else None)
        await p.route('**/*', T.route)
        await p.goto('http://g.local/')
        await p.wait_for_function("window.D&&!document.getElementById('jogar').disabled", timeout=180000)
        await p.evaluate(
            "()=>{D.opt.q='0';D.qualidade&&D.qualidade();window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'}"
        )
        await p.evaluate(SET, dict(at=[-24, 0, 14.8], look=[-1.62, 0.02], n=10, wid='lewis'))
        await p.wait_for_timeout(4000)
        await p.evaluate("()=>D.desenha()")
        await p.screenshot(path='m1.png')
        await b.close()
        print('baixa ok')


async def sem(pad):
    R = T.route

    async def r2(r):
        if any(x in r.request.url for x in pad):
            return await r.fulfill(status=404, body='x')
        return await R(r)

    globals()['route'] = r2
    T.route = r2
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 960, 540)
        print(
            pad,
            await p.evaluate(
                "[document.getElementById('jogar').textContent,document.getElementById('jogar').disabled]"
            ),
        )
        await p.evaluate("()=>{window.requestAnimationFrame=()=>0; D.comeca&&D.comeca(); D.G.estado='jogo'}")
        await p.evaluate(SET, dict(at=[-24, 0, 14.8], look=[-1.62, 0.02], n=20, wid='rifle'))
        await p.screenshot(path='m2.png')
        await b.close()
    T.route = R
    globals()['route'] = R


async def main():
    await trocas()
    await baixa()
    await sem(['http://g.local/arma-', 'http://g.local/armas-'])  # só os modelos, não os módulos com nome parecido


asyncio.run(main())
