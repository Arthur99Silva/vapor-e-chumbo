# folha das seis classes no jogo, de perto, com a cor dos times
from base import *
from PIL import Image
import sys

SET = """(o)=>{const P=D.P,b=D.A[o.t?8:2]; for(const a of D.A)if(!a.isP){a.pos.set(36,0,22);a.man.step(.01)} b.alive=true;b.cls={...b.cls,hat:o.h};b.wid=o.w;D.camera.position.set(-33.6,1.35,4.8);b.pos.set(-31,0,4.8);b.man.dress();b.vel.set(0,0,0);b.yaw=o.yaw;b.man.zera();b.rl=0;b.cr=!!o.cr;b.sprint=false;b.ground=true;b.hp=100;
 for(let i=0;i<20;i++){b.pos.set(-31,0,4.8);b.man.step(1/60);D.ambiente(1/60,D.G.t);D.G.t+=1/60;} if(b.man.tag)b.man.tag.visible=false; D.camera.lookAt(-31,.98,4.8);D.camera.fov=o.f||46;D.camera.updateProjectionMatrix(); D.desenha(); return b.man.pele.geometry.index.count/3}"""


async def main(C, out, cols=3, wh=(640, 900)):
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, *wh)
        await p.evaluate(
            "()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'; document.getElementById('hud').style.visibility='hidden'; D.vm.root.traverse(o=>o.layers.disableAll())}"
        )
        n = len(C)
        im = Image.new('RGB', (wh[0] * cols, wh[1] * -(-n // cols)))
        for i, o in enumerate(C):
            print(o['h'], await p.evaluate(SET, o))
            await p.screenshot(path='tmp.png')
            im.paste(Image.open('tmp.png').convert('RGB'), ((i % cols) * wh[0], (i // cols) * wh[1]))
        im.save(out)
        await b.close()


if __name__ == '__main__':
    H = ['pith', 'aviator', 'welder', 'top', 'bowler', 'galva']
    W = ['rifle', 'smg', 'bacamarte', 'agulha', 'gatling', 'arco']
    asyncio.run(
        main(
            [
                dict(t=i % 2, h=h, w=w, yaw=1.5708 + (0.55 if i % 3 != 1 else -0.5))
                for i, (h, w) in enumerate(zip(H, W))
            ],
            'sol.png',
        )
    )
