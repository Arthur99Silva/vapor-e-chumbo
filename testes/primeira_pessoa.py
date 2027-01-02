from cenas import *
from PIL import Image

OFF = "()=>{for(const a of D.A)if(!a.isP){a.tS=1e9;a.wait=1e9;a.path=null;a.pos.set(38,0,24)}}"


async def folha(C, out, cols=2, wh=(1280, 720), esc=1):
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, *wh)
        await p.evaluate(
            "()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'; document.getElementById('hud').style.visibility='hidden'}"
        )
        w, h = int(wh[0] * esc), int(wh[1] * esc)
        im = Image.new('RGB', (w * cols, h * -(-len(C) // cols)))
        for i, o in enumerate(C):
            o = {**dict(at=[-24, 0, 14.8], look=[-1.62, 0.02], n=20, pre=OFF), **o}
            await p.evaluate("()=>{D.P.rl=0;D.P.rf=0}")
            await p.evaluate(SET, o)
            await p.evaluate(
                "async(o)=>{const w=async i=>{D.modeloArma(i);const m=D.MODELO[i];if(m&&m.p)await m.p};await w(o.wid);await w('miras');if(o.rl){D.P.rl=0;D.P.arm[0].mag=o.vazio?0:3;D.recarrega();for(let i=0;i<o.rl;i++){D.P.pos.set(...o.at);D.simula(1/60);D.stepFx(1/60);D.ambiente(1/60,D.G.t)}}D.desenha()}",
                o,
            )
            await p.screenshot(path='tmp.png')
            q = Image.open('tmp.png').convert('RGB')
            im.paste(q.resize((w, h), Image.LANCZOS) if esc != 1 else q, ((i % cols) * w, (i // cols) * h))
            print(o['wid'], flush=True)
        im.save(out)
        await b.close()


if __name__ == '__main__':
    ids = sys.argv[1:] or ['rifle', 'magneto']
    C = []
    for i in ids:
        C += [dict(wid=i), dict(wid=i, ads=1, n=40), dict(wid=i, rl=45), dict(wid=i, rl=80, vazio=1)]
    asyncio.run(folha(C, 'fp.png', 2, esc=0.75))
