# tiras em primeira pessoa: recarga, saque, inspeção, tiro e passo de cada arma
#   python3 recargas.py rifle rec        recarga com a arma vazia
#   python3 recargas.py rifle rec simples claro   com a geometria do jogo, antes de assar no Blender
#   python3 recargas.py revolver ins     inspeção      (também: saq, tiro, anda, lado, cai)
from base import *
from PIL import Image, ImageDraw

PREP = """()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'; document.getElementById('hud').style.visibility='hidden'; for(const a of D.A)if(!a.isP){a.tS=1e9;a.wait=1e9;a.path=null;a.pos.set(38,0,24)}
 window.passo=n=>{for(let i=0;i<n;i++){D.olha(1);D.simula(1/60);D.stepFx(1/60);D.ambiente(1/60,D.G.t)}return [D.P.rl,D.P.sw,D.P.ins]};
 window.arma=async o=>{const P=D.P,k=D.keys; for(const q in k)k[q]=0; D.mouse.l=D.mouse.r=0; await D.modeloArma(o.w); const m=D.MODELO[o.w]; if(m&&m.p)await m.p; await D.modeloArma('miras'); await D.MODELO.miras.p; const s=D.SEC.includes(o.w)?1:0; P.arm[s]={id:o.w,mag:D.W[o.w].pente,res:D.W[o.w].res,cg:1}; P.cur=s; P.wid=o.w; if(!s){P.cls.p=o.w;P.cls.m=D.MIRAS_DE[o.w][0]} Object.assign(P,{rl:0,rf:0,sw:0,tro:-1,ads:0,cd:0,mt:0,gt:0,yaw:-1.62,pitch:.02}); D.P.ins=0; P.pos.set(-24,0,14.8); P.vel.set(0,0,0); D.view(o.w,P.cls.m); if(s)D.view(o.w,'ferro'); passo(40); P.pos.set(-24,0,14.8);
  if(o.m==='rec'){P.arm[s].mag=0;D.recarrega()} if(o.m==='tat'){P.arm[s].mag=2;D.recarrega()} if(o.m==='ins')D.P.ins=.0001; if(o.m==='saq')P.sw=.42; if(o.m==='tiro')D.mouse.l=1; if(o.m==='mira'){D.mouse.r=1;passo(30);D.mouse.l=1} if(o.m==='anda')k.KeyW=1; if(o.m==='corre'){k.KeyW=1;k.ShiftLeft=1} if(o.m==='lado')k.KeyD=1; if(o.m==='cai'){P.pos.y=1.6;P.ground=false} return 1}}"""
Q = dict(
    rec=(12, 0),
    tat=(10, 0),
    ins=(12, 15.5),
    saq=(9, 3),
    tiro=(12, 2.6),
    mira=(8, 2),
    anda=(8, 5),
    corre=(8, 4),
    lado=(8, 4),
    cai=(10, 4),
)
CLARO = "()=>{D.scene.visible=false; D.vmHemi.color.setRGB(1.5,1.5,1.5); D.vmHemi.groundColor.setRGB(.8,.8,.85); D.vmHemi.intensity=1.25; D.vmSun.color.setRGB(1,.96,.9); D.vmSun.intensity=2.6; D.vmSun.position.set(-2,3.5,2.5); D.vmSun.target.position.set(0,0,-1); D.vmSun.target.updateMatrixWorld()}"  # luz neutra, sem cenário


async def main(ids, modos, wh=(480, 300), out='recargas.png'):
    claro = 'claro' in sys.argv
    corte = None
    if claro:
        wh = (900, 560)
        corte = (210, 90, 870, 560)
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, *wh)
        await p.evaluate(PREP)
        if 'simples' in sys.argv:
            await p.evaluate('()=>{D.DEV.modelos="antigos"}')
        L = [(i, m) for i in ids for m in modos]
        cols = 4 if claro else 6
        cel = (corte[2] - corte[0], corte[3] - corte[1]) if corte else wh
        lin = sum(-(-Q[m][0] // cols) for _, m in L)
        im = Image.new('RGB', (cel[0] * cols, cel[1] * lin))
        dr = ImageDraw.Draw(im)
        y = 0
        for i, m in L:
            await p.evaluate('arma', dict(w=i, m=m))
            n, q = Q[m]
            if not q:
                dur = await p.evaluate("()=>{const P=D.P,w=D.W[P.wid];return w.um?(.34+.52*2+.6)*60:P.rt*60}")
                q = dur / (n - 1)
            ac = 0.0
            for j in range(n):
                if claro:
                    await p.evaluate(CLARO)
                await p.evaluate("()=>D.desenha()")
                await p.screenshot(path='tmp.png')
                q_ = Image.open('tmp.png').convert('RGB')
                q_ = q_.crop(corte) if corte else q_
                im.paste(q_, ((j % cols) * cel[0], (y + j // cols) * cel[1]))
                ac += q
                k = int(ac)
                ac -= k
                await p.evaluate('passo', k)
            dr.text((8, y * cel[1] + 6), f'{i} {m}', fill=(255, 220, 150))
            y += -(-n // cols)
        im.save(out)
        print(out)
        await b.close()


if __name__ == '__main__':
    a = sys.argv[1:]
    modos = [x for x in a if x in Q] or ['rec']
    asyncio.run(main([x for x in a if x not in Q and x not in ('simples', 'claro')] or ['rifle'], modos))
