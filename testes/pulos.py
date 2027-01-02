# pés e chão: mede quanto a sola entra no piso em pulos de verdade (com a física do jogo), parado, correndo, caindo de um caixote e em várias taxas de quadros.
#   python3 pulos.py          tabela        python3 pulos.py ve    tabela + tira de imagens em saida/pulos.png
from animacoes import *

MEDE = """o=>{ const {b}=(poe({...o,solto:0,x:o.x,z:o.z}),q), dt=1/o.fps, S=b.man.pele, v=D.V3(); D.DEV.lod=0; b.man.n=-1; b.man.nivel(); let pior=0, quando=0, fim=0, t=0, voou=0; b.man.esteira=null; b.pos.y=1.6-D.ray(b.pos.x,1.6,b.pos.z,0,-1,0,9); if(o.alto)b.pos.y=o.alto;
 const g=()=>S.geometry, pe=()=>{ const G=g(),I=G.attributes.skinIndex,W=G.attributes.skinWeight,p=G.attributes.position; let m=9; S.updateMatrixWorld(true); S.skeleton.bones.forEach(x=>x.updateWorldMatrix(true,false)); S.skeleton.update(); for(let i=0;i<p.count;i+=3){ const a=I.getX(i); if(a!==13&&a!==14||W.getX(i)<.5)continue; S.getVertexPosition(i,v); v.applyMatrix4(S.matrixWorld); if(v.y-b.pos.y>.35)continue; const d=D.ray(v.x,v.y+.6,v.z,0,-1,0,3); if(d<.13)continue; m=Math.min(m,d-.6);} return m};
 const passo=()=>{ const c=Math.cos(b.yaw),s=Math.sin(b.yaw); b.vel.x=-s*(o.v||0); b.vel.z=-c*(o.v||0); D.moveBody(b,dt); b.man.step(dt); D.G.t+=dt; t+=dt; };
 if(!o.alto)for(let i=0;i<(o.ant||.6)*o.fps;i++)passo(); const L=[]; if(!o.alto||o.pula){b.vel.y=o.vy||7;b.ground=false}
 for(let i=0;i<1.9*o.fps;i++){ if(o.cada&&i%o.cada===0&&i)0; passo(); if(!b.ground)voou=1; const m=pe(); L.push(+(m*100).toFixed(1)); if(m<pior){pior=m;quando=t} } fim=L.slice(-Math.floor(o.fps*.3)).reduce((a,x)=>a+x,0)/Math.floor(o.fps*.3); return [pior*100,quando-(o.ant||.6),fim,voou,L]}"""
CASOS = [
    ('parado, 60 quadros/s', dict(fps=60)),
    ('parado, 30', dict(fps=30)),
    ('parado, 20', dict(fps=20)),
    ('botas de mola, 60', dict(fps=60, vy=8.2)),
    ('correndo, 60', dict(fps=60, v=4.3)),
    ('disparada, 30', dict(fps=30, v=6, sp=1)),
    ('mirando, 60', dict(fps=60, vis=1)),
    ('pulinho (bot preso), 60', dict(fps=60, vy=6.4)),
    ('queda de 1,2 m, 60', dict(fps=60, alto=1.2)),
    ('queda de 3 m, 30', dict(fps=30, alto=3.0)),
    ('agachado, 60', dict(fps=60, cr=1, vis=1)),
]


async def go():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 300, 340)
        await p.evaluate(PREP)
        ruim = 0
        for n, o in CASOS:
            r = await p.evaluate(MEDE, o)
            ruim = max(ruim, -r[0])
            print(
                f'{n:26s} sola no pior instante {r[0]:6.1f} cm (em {r[1]:.2f} s), depois de pousar {r[2]:5.1f} cm{"" if r[3] else "  (não saiu do chão)"}'
            )
        if 've' in sys.argv:
            im = Image.new('RGB', (300 * 12, 340 * 2))
            o = dict(vis=0, v=0, ev="if(!q.k){q.k=1;b.vel.y=7;b.ground=false} D.moveBody(b,1/60)", yaw=Y, cam=-0.75)
            for j, c in enumerate((-0.75, 0.0)):
                o['cam'] = c
                await p.evaluate('poe', o)
                for i in range(12):
                    await p.evaluate('ve', o)
                    await p.screenshot(path='tmp.png')
                    im.paste(Image.open('tmp.png').convert('RGB'), (i * 300, j * 340))
                    await p.evaluate('anda', 4 if i < 10 else 12)
            im.save('pulos.png')
            print('pulos.png')
        await b.close()
        return ruim


if __name__ == '__main__':
    r = asyncio.run(go())
    print('maior afundamento: %.1f cm' % r)
