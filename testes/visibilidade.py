from cenas import *
from PIL import Image

PRE = """()=>{const L=%s;const al=D.A.filter(a=>a.team);D.A.forEach(a=>{if(!a.isP){a.tS=1e9;a.prot=1e9;a.path=null;a.wait=1e9;a.pos.set(a.team?39:-39,0,-25)}});L.forEach(([x,y,z,yaw],i)=>{const b=al[i];b.alive=true;b.man.reset();b.pos.set(x,y,z);b.yaw=yaw;b.vel.set(0,0,0);b.tgt=null;b.vis=false})}"""


def cena(at, look, L, **k):
    return dict(at=at, look=look, n=12, wid='rifle', mira='colimador', pre=PRE % L, **k)


C = [
    cena([-24, 0, 14.8], [-1.62, 0], [[-17, 0, 15.5, 1.6], [-6, 0, 14, 1.6], [6, 0, 15.5, 1.6], [24, 0, 14.5, 1.6]]),
    cena([-14, 0, -14], [-1.45, 0], [[-6, 0, -14.2, 1.6], [4, 0, -13.6, 1.6], [12, 0, -14.6, 1.6]]),
    cena([21.2, 0, 4.6], [-0.2, 0], [[22.4, 0, -1, 3], [26.4, 0, -3.2, 2.6]]),
    cena([12.6, 3.22, -3], [1.2, -0.12], [[-4, 0, -9, -1], [3, 0, -8, -1], [-14, 0, -4, -1], [-12.8, 3.22, 2, -1]]),
]


async def main():
    global SHOT
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 1280, 720)
        await p.evaluate("()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'}")
        im = Image.new('RGB', (1920, 1080))
        for i, o in enumerate(C):
            await p.evaluate(SET, o)
            await p.wait_for_timeout(120)
            await p.screenshot(path='tmp.png')
            im.paste(Image.open('tmp.png').convert('RGB').resize((960, 540)), ((i % 2) * 960, (i // 2) * 540))
        im.save('e.png')
        print(
            await p.evaluate(
                "()=>{D.hud.medalha('head','Na mosca');return document.getElementById('medalha').innerHTML.length}"
            )
        )
        await b.close()


asyncio.run(main())
