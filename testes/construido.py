# O resultado do build: abre jogo/ como um servidor comum serviria, começa uma partida com o botão e espera o relógio andar.
#   npm run build && python3 construido.py
from base import *

JOGO = RAIZ + '/jogo'


async def serve(r):
    u = r.request.url.split('?')[0]
    if not u.startswith('http://g.local/pasta/'):
        return await (route(r) if 'fonts.googleapis' in u or '/node_modules/@fontsource/' in u else r.abort())
    f = JOGO + '/' + (u.removeprefix('http://g.local/pasta/') or 'index.html')
    if not os.path.isfile(f):
        erro('FALTA', f)
        return await r.fulfill(status=404)
    await r.fulfill(
        path=f,
        content_type=TIPO.get(os.path.splitext(f)[1]) or mimetypes.guess_type(f)[0] or 'application/octet-stream',
    )


async def main():
    assert os.path.isfile(JOGO + '/index.html'), 'rode npm run build antes'
    async with async_playwright() as pw:
        b = await abre(pw)
        p = await b.new_page(viewport={'width': 640, 'height': 360})
        p.set_default_timeout(LIMITE)
        # qualidade baixa: o que interessa é abrir e andar, não a imagem
        await p.add_init_script("localStorage.setItem('vapor-chumbo','{\"opt\":{\"q\":\"0\"},\"classes\":[]}')")
        ouve(p)
        await p.route('**/*', serve)
        await p.goto('http://g.local/pasta/')  # numa subpasta: os caminhos do build têm de ser relativos
        await p.wait_for_function("!document.getElementById('jogar').disabled")
        await p.click('#jogar')
        await p.wait_for_function("!document.getElementById('hud').hidden")
        # sem placa de vídeo os quadros são lentos e o relógio do jogo anda devagar: espera ele mudar duas vezes
        for _ in range(2):
            antes = await p.inner_text('#tempo')
            await p.wait_for_function("t => document.getElementById('tempo').innerText !== t", arg=antes)
        await p.screenshot(path='construido.png')
        await b.close()
    print('build ok' if not ERROS else 'build com falha')


asyncio.run(main())
