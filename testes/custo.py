# Custo por quadro. Para comparar com outra versão: ANTIGO=/caminho/index.html python3 custo.py
# Mede também a reserva sem os arquivos de luz.
from base import *
import base as T

PF = """()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'; const g=D.renderer.getContext(),px=new Uint8Array(4),o=[]; for(const [x,y,z,yaw] of [[-34,0,5,-1.5],[-9,0,7.5,-.85],[-9.5,0,-9,.35],[20,.94,24,1.3]]){ for(const a of D.A)if(!a.isP)a.tS=1e9; let t=0; for(let i=0;i<5;i++){D.P.prot=1e9;D.P.pos.set(x,y,z);D.P.yaw=yaw;D.P.pitch=.05;D.simula(1/60);D.stepFx(1/60);D.ambiente(1/60,D.G.t);const s=performance.now();D.desenha();g.readPixels(0,0,1,1,6408,5121,px);if(i>1)t+=performance.now()-s} o.push(Math.round(t/3)) } let n=0;D.scene.traverse(m=>{if(m.isMesh&&m.geometry.index)n+=m.geometry.index.count/3*(m.count||1)});return [o,Math.round(n)] }"""


async def um(nome, semluz=False):
    make()
    async with async_playwright() as pw:
        import time

        t = time.time()
        b, p = await page(pw, 960, 540)
        print(
            nome,
            'carga',
            round(time.time() - t, 1),
            await p.evaluate(PF),
            await p.evaluate("[D.scene.environmentIntensity, D.renderer.info.memory.textures]"),
        )
        await p.screenshot(path=f's_{nome}.png')
        await b.close()


async def main():
    await um('nova')
    if os.environ.get('ANTIGO'):
        os.environ['VELHO'] = os.environ['ANTIGO']
        await um('antiga')
        del os.environ['VELHO']
    R = T.route

    async def r2(r):
        if 'luz-' in r.request.url:
            return await r.fulfill(status=404, body='x')
        return await R(r)

    globals()['route'] = r2
    T.route = r2
    await um('semluz')
    T.route = R


asyncio.run(main())
