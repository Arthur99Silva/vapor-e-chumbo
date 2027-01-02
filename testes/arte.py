# Arte estilizada desligada e ligada, lado a lado, nos mesmos quadros. Uso: python3 arte.py [cena|rosto] [saida.png]
from rostos import *
import rostos, cenas

CENAS = [
    ('patio', dict(at=[-24, 0, 14.8], look=[-1.62, 0.02], wid='rifle')),
    ('base', dict(at=[-34, 0, 5], look=[-1.5, 0], wid='smg')),
    ('fundicao', dict(at=[-11, 0, -14.5], look=[-1.2, 0.05], wid='mola')),
    ('trilho', dict(at=[34, 0, 18.5], look=[1.57, 0.0], wid='bomba')),
    ('sombra', dict(at=[30, 0, -22], look=[2.2, 0.05], wid='lewis')),
    ('galpao', dict(at=[22, 0, 3.5], look=[0.9, 0], wid='gatling')),
    ('caldeira', dict(at=[-11, 0, 8], look=[-0.6, 0.12], wid='arco')),
    ('alto', dict(at=[13, 3.3, 0], look=[1.45, -0.12], wid='revolver')),
]
DES = "(v)=>{D.DEV.arte=v;D.DEV.imagem();D.desenha()}"


async def main(tipo, out):
    make()
    wh = (960, 540) if tipo == 'cena' else (460, 520)
    async with async_playwright() as pw:
        b, p = await page(pw, *wh)
        await p.evaluate(
            "()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'; document.getElementById('hud').style.visibility='hidden'}"
        )
        I = []
        if tipo == 'cena':
            for n, o in CENAS:
                if len(sys.argv) > 3 and n not in sys.argv[3:]:
                    continue
                await p.evaluate(
                    "async o=>{D.modeloArma(o.wid);const m=D.MODELO[o.wid];if(m&&m.p)await m.p;D.modeloArma('miras');if(D.MODELO.miras.p)await D.MODELO.miras.p}",
                    o,
                )
                await p.evaluate(cenas.SET, {**o, 'n': 200 if n in ('trilho', 'caldeira') else 40})
                L = []
                for v in (0, 1):
                    await p.evaluate(DES, v)
                    await p.screenshot(path='tmp.png')
                    L.append(Image.open('tmp.png').convert('RGB'))
                I.append(L)
        else:
            await p.evaluate("()=>D.vm.root.traverse(o=>o.layers.disableAll())")
            for i, h in enumerate(sys.argv[3:] or ['pith', 'aviator', 'welder', 'top', 'bowler', 'galva']):
                for a in (-0.35, 0.75):
                    await p.evaluate(rostos.SET, dict(h=h, t=i % 2, a=a))
                    L = []
                    for v in (0, 1):
                        await p.evaluate(DES, v)
                        await p.screenshot(path='tmp.png')
                        L.append(Image.open('tmp.png').convert('RGB'))
                    I.append(L)
        c = 1 if tipo == 'cena' else 2
        w, h = wh
        im = Image.new('RGB', (w * 2 * c, h * -(-len(I) // c)))
        for i, L in enumerate(I):
            for v in (0, 1):
                im.paste(L[v], ((i % c * 2 + v) * w, (i // c) * h))
        im.save(out)
        await b.close()


if __name__ == '__main__':
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else 'cena', sys.argv[2] if len(sys.argv) > 2 else 'arte.png'))
