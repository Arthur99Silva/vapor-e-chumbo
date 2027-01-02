# perfil das armas, sem mãos e sem cenário: esquerda, direita, de trás e da mira de ferro
#   python3 perfis.py                todas          python3 perfis.py rifle sinal     só estas
from base import *
from PIL import Image, ImageDraw
import recargas as R

V = {'esq': (1.5708, 0, 0), 'dir': (-1.5708, 0, 0), 'tras': (0.42, 0.62, 0), 'frente': (0.3, -2.45, 0)}
JS = """async([w,q,mi])=>{await arma({w,m:'x'}); if(!D.SEC.includes(w)){D.P.cls.m=mi||'ferro'; D.view(w,D.P.cls.m); passo(4)} const c=D.vm.cur,r=D.vm.root; D.scene.visible=false; D.vmFundo=1; window.comMaos=window.comMaos||0; for(const k of ['md','me','ad','ae'])c[k].visible=!!window.comMaos; r.position.set(0,0,0); r.rotation.set(0,0,0); r.scale.setScalar(1); r.updateMatrixWorld(true); const P=D.V3().constructor,a=new P(1e9,1e9,1e9),b=new P(-1e9,-1e9,-1e9),t=new P(); r.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry.attributes.position)return; for(let p=o;p;p=p.parent)if(!p.visible)return; const g=o.geometry; if(o.material&&o.material.transparent||[c.md,c.me,c.ad,c.ae].includes(o))return; g.computeBoundingBox(); const B=g.boundingBox; if(Math.abs(B.max.z-B.min.z)>1.6)return; for(let i=0;i<8;i++){t.set(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z).applyMatrix4(o.matrixWorld);a.min(t);b.max(t)}}); window.cx=[a.clone().add(b).multiplyScalar(.5).toArray(),b.clone().sub(a).toArray()]; return window.cx}"""
POSA = """([ry,rx,rz,asp])=>{const r=D.vm.root,[c,s]=window.cx,L=Math.max(s[2],s[1]*asp*1.05),f=D.vmCam.fov*Math.PI/360,d=(Math.abs(Math.sin(ry))>.9?L:L*.82)/2/Math.tan(f)/asp*1.06+.05; r.rotation.set(rx,ry,rz,'XYZ'); const o=D.V3(...c).applyEuler(r.rotation); r.position.set(-o.x,-o.y,-d-o.z); r.updateMatrixWorld(true); D.desenha()}"""


async def main(ids, wh=(760, 400), out='perfis.png', mi=None, vistas=('esq', 'tras'), velho=0, maos=0, perto=0):
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, *wh)
        await p.evaluate(R.PREP)
        await p.evaluate('([v,m])=>{if(v)D.DEV.modelos="antigos"; window.comMaos=m}', [velho, maos])
        im = Image.new('RGB', (wh[0] * len(vistas), wh[1] * len(ids)))
        dr = ImageDraw.Draw(im)
        await p.evaluate(JS, ['bomba', 0, mi])
        await p.evaluate('passo', 60)
        for j, i in enumerate(ids):
            await p.evaluate(JS, [i, 0, mi])
            if maos:
                await p.evaluate(R.CLARO)
            if perto:
                await p.evaluate(
                    '([a,b])=>{window.cx=[a,b]}',
                    [
                        [0, -0.04, -0.02 + (0 if i in ('revolver', 'mola', 'sinal') else -0.06)],
                        [0.1, 0.2, 0.36 if i in ('revolver', 'mola', 'sinal') else 0.52],
                    ],
                )
            for k, n in enumerate(vistas):
                await p.evaluate(POSA, [*V[n], wh[0] / wh[1]])
                await p.screenshot(path='tmp.png')
                im.paste(Image.open('tmp.png').convert('RGB'), (k * wh[0], j * wh[1]))
            dr.text((8, j * wh[1] + 6), i, fill=(255, 220, 150))
        im.save(out)
        print(out)
        await b.close()


if __name__ == '__main__':
    T = [
        'rifle',
        'smg',
        'bacamarte',
        'agulha',
        'gatling',
        'arco',
        'revolver',
        'mola',
        'magneto',
        'pregos',
        'vespa',
        'bomba',
        'alavanca',
        'lewis',
        'sinal',
    ]
    asyncio.run(main(sys.argv[1:] or T))
