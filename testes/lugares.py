# fotos de pontos fixos do mapa, sem arma nem HUD: python3 lugares.py [pontos] [saida=nome.png]
from base import *
from PIL import Image

P = {
    'teto1': ((-6, 1.7, -13.6), (2, 5.6, -22)),
    'teto2': ((12.5, 1.7, -20), (0, 5.2, -16)),
    'teto3': ((0, 1.7, -24.9), (4, 5.5, -14)),
    'telhado': ((-20, 13, -6), (0, 4, -19)),
    'escada1': ((10.5, 1.7, -19.6), (14.6, 1.6, -25)),
    'escada2': ((-9, 2.6, -20.4), (-14.5, 1.3, -25.5)),
    'passarela': ((-12.6, 4.9, -24.8), (6, 4.3, -24.8)),
    'placa': ((13.1, 1.6, -21.2), (15.5, 1.35, -23.4)),
    'cald1': ((1.8, 1.9, 8.6), (0, 4.2, 0)),
    'cald2': ((-7.5, 2.4, 6.2), (0, 4.4, 0)),
    'cald3': ((7.8, 1.9, -2.6), (0, 4.0, 0)),
    'cald4': ((-1.5, 2, -8.8), (0, 4.2, 0)),
    'cald5': ((4.6, 8.2, 4.6), (0, 5.2, 0)),
    'cald6': ((6.9, 1.8, 3.0), (1.2, 3.6, 0.6)),
    'fundição': ((-0.5, 1.7, -24.6), (-0.5, 2.6, -12)),
    'janelas': ((0, 1.7, -13.2), (0, 3.3, -26)),
}


async def main(quais, saida='lugares.png', wh=(860, 560), col=2):
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, *wh)
        await p.evaluate(
            "()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'; for(const a of D.A)if(!a.isP){a.pos.set(36,0,22);a.man.root.visible=false} document.querySelectorAll('body>*:not(canvas)').forEach(e=>e.style.visibility='hidden'); D.vm.root.traverse(o=>o.layers.disableAll());}"
        )
        im = Image.new('RGB', (wh[0] * col, wh[1] * ((len(quais) + col - 1) // col)))
        for i, n in enumerate(quais):
            o, a = P[n] if n in P else eval(n)
            await p.evaluate(
                "([o,a,f])=>{const C=D.camera; C.position.set(...o); C.lookAt(...a); C.fov=f; C.updateProjectionMatrix(); D.vePedacos(); for(let i=0;i<3;i++){D.ambiente(1/60,D.G.t);D.G.t+=1/60} D.desenha()}",
                [o, a, 64],
            )
            await p.screenshot(path='tmp.png')
            im.paste(Image.open('tmp.png').convert('RGB'), ((i % col) * wh[0], i // col * wh[1]))
        im.save(saida)
        print(saida)
        await b.close()


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('saida=')]
    s = [x[6:] for x in sys.argv if x.startswith('saida=')]
    asyncio.run(main(a or list(P), *(s[:1])))
