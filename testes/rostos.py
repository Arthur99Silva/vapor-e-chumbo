# Rostos de perto, no jogo: cada classe de frente, de lado e de costas. Uso: python3 rostos.py [saida.png] [classes...]
from base import *
from PIL import Image
import sys, inspect

SET = """(o)=>{const b=D.A[o.t?8:2]; for(const a of D.A)if(!a.isP){a.pos.set(36,0,22);a.man.step(.01)} b.alive=true;b.cls={...b.cls,hat:o.h};b.wid='rifle';b.pos.set(-31,0,4.8);b.man.dress();b.vel.set(0,0,0);b.yaw=1.5708;b.man.zera();b.rl=0;b.cr=false;b.sprint=false;b.ground=true;b.hp=100;
 for(let i=0;i<20;i++){b.pos.set(-31,0,4.8);b.yaw=1.5708;b.man.step(1/60);D.ambiente(1/60,D.G.t);D.G.t+=1/60;} if(b.man.tag)b.man.tag.visible=false; const y=o.y||1.56,r=o.r||.92; D.camera.position.set(-31-Math.cos(o.a)*r,y+(o.dy??.03),4.8+Math.sin(o.a)*r); D.camera.lookAt(-31,y,4.8);D.camera.fov=o.f||36;D.camera.updateProjectionMatrix(); D.desenha(); return b.man.pele.geometry.index.count/3}"""


async def main(out, H, A, wh=(460, 520)):
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, *wh)
        await p.evaluate(
            "()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'; document.getElementById('hud').style.visibility='hidden'; D.vm.root.traverse(o=>o.layers.disableAll())}"
        )
        im = Image.new('RGB', (wh[0] * len(A), wh[1] * len(H)))
        for i, h in enumerate(H):
            for k, a in enumerate(A):
                await p.evaluate(SET, dict(h=h, t=i % 2, a=a))
                await p.screenshot(path='tmp.png')
                im.paste(Image.open('tmp.png').convert('RGB'), (k * wh[0], i * wh[1]))
        im.save(out)
        await b.close()


if __name__ == '__main__':
    a = sys.argv[1:]
    out = a[0] if a and a[0].endswith('.png') else 'rostos.png'
    H = [x for x in a if not x.endswith('.png')] or ['pith', 'aviator', 'welder', 'top', 'bowler', 'galva']
    asyncio.run(main(out, H, [-0.35, 0.75, 1.75, 3.14]))
