# o que se vê mirando com a mira de ferro em cada arma: python3 visada.py [armas] [simples]  -> saida/visada.png
import recargas as R
from base import *
from PIL import Image, ImageDraw

T = [
    'rifle',
    'smg',
    'bacamarte',
    'agulha',
    'gatling',
    'arco',
    'magneto',
    'pregos',
    'vespa',
    'bomba',
    'alavanca',
    'lewis',
    'revolver',
    'mola',
    'sinal',
]


async def main(ids, wh=(640, 420), col=4):
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, *wh)
        await p.evaluate(R.PREP)
        if 'simples' in sys.argv:
            await p.evaluate('()=>{D.DEV.modelos="antigos"}')
        im = Image.new('RGB', (wh[0] * col, wh[1] * -(-len(ids) // col)))
        dr = ImageDraw.Draw(im)
        for i, w in enumerate(ids):
            await p.evaluate(
                "async w=>{await arma({w,m:'x'}); if(!D.SEC.includes(w)){D.P.cls.m='ferro';D.view(w,'ferro')} D.mouse.r=1; passo(60)}",
                w,
            )
            await p.evaluate(R.CLARO.replace('D.scene.visible=false;', 'D.scene.visible=true;'))
            await p.evaluate("()=>D.desenha()")
            await p.screenshot(path='tmp.png')
            im.paste(Image.open('tmp.png').convert('RGB'), (i % col * wh[0], i // col * wh[1]))
            dr.text((i % col * wh[0] + 8, i // col * wh[1] + 6), w, fill=(255, 220, 150))
            await p.evaluate("()=>{D.mouse.r=0}")
        im.save('visada.png')
        print('visada.png')
        await b.close()


if __name__ == '__main__':
    asyncio.run(main([x for x in sys.argv[1:] if x in T] or T))
