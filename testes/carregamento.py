# carrega sem fetch (só <img>) e confere que a luz entra; depois joga uma partida curta de verdade
from base import *


async def main():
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
        for bloq in (True, False):
            c = await b.new_context(viewport={'width': 960, 'height': 540})
            p = await c.new_page()
            p.on('pageerror', lambda e: print('ERR', str(e)[:500]))
            p.on(
                'console',
                lambda m: (
                    print('C', m.text[:300]) if m.type in ('error', 'warning') and 'GL Driver' not in m.text else None
                ),
            )
            if bloq:
                await p.add_init_script("window.fetch=()=>Promise.reject(new Error('sem fetch'))")
            await p.route('**/*', route)
            await p.goto('http://g.local/')
            await p.wait_for_function("!document.getElementById('jogar').disabled", timeout=180000)
            print('sem fetch' if bloq else 'normal', 'luz ligada:', await p.evaluate("D.luzU.luzOn.value"))
            if not bloq:
                await p.click('#jogar')
                await p.wait_for_timeout(9000)
                print(await p.evaluate("[D.G.estado,D.G.t.toFixed(1),D.A.length]"))
                await p.screenshot(path='s_fim.png')
            await c.close()
        await b.close()


asyncio.run(main())
