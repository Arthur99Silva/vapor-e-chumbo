# tiras de animação dos soldados: cada linha é uma cena, cada coluna um instante
#   python3 animacoes.py            todas as cenas, em saida/anim_*.png
#   python3 animacoes.py mortes     só um grupo
#   python3 animacoes.py mede       deslize do pé no apoio, com o soldado andando de verdade pelo mapa
from base import *
from PIL import Image, ImageDraw

PREP = """()=>{window.requestAnimationFrame=()=>0; D.comeca(); D.G.estado='jogo'; document.getElementById('hud').style.visibility='hidden'; D.vm.root.traverse(o=>o.layers.disableAll()); const C=D.camera;
 window.poe=o=>{const b=D.A[o.t?8:2]; for(const a of D.A)if(!a.isP){a.pos.set(36,0,22);a.alive=true;if(a!==b){a.man.reset();a.man.step(.01)}} const q=window.q={o,b,t:0,x:o.x??24.4,z:o.z??-19.2}; b.alive=true;b.cls={...b.cls,hat:o.h||'pith'};b.wid=o.w||'rifle';b.pos.set(q.x,o.y||0,q.z);b.vel.set(0,0,0);b.yaw=o.yaw??1.57;b.pitch=0;b.rl=b.man.arr=0;b.cr=!!o.cr;b.sprint=!!o.sp;b.vis=!!o.vis;b.ground=true;b.hp=100;b.tHurt=-9;b.man.dress();b.man.esteira=o.solto?null:b.vel;b.man.t0=(o.t0||0)-D.G.t; return 1};
 window.anda=n=>{const {o,b}=q,dt=1/60; for(let i=0;i<n;i++){q.t+=dt; const t=q.t; if(o.ev)(new Function('b','t','q','D',o.ev))(b,t,q,D); const c=Math.cos(b.yaw),s=Math.sin(b.yaw),f=q.f??o.v??0,r=q.r??o.r??0; q.vf=(q.vf||0)+(f-(q.vf||0))*(1-Math.exp(-10*dt)); q.vr=(q.vr||0)+(r-(q.vr||0))*(1-Math.exp(-10*dt)); if(b.alive)b.vel.set(-s*q.vf+c*q.vr,b.vel.y,-c*q.vf-s*q.vr); if(o.solto&&b.alive){b.pos.x+=b.vel.x*dt;b.pos.z+=b.vel.z*dt} b.man.step(dt); D.ambiente(dt,D.G.t); D.stepFx(dt); D.G.t+=dt; if(window.cada)cada()} return 1};
 window.ve=o=>{const b=q.b,k=b.man.root.position,a=(o.cam??1.57),r=o.d||3.5,h=o.ch??1.25; C.position.set(k.x+Math.sin(a)*r,b.pos.y+h,k.z+Math.cos(a)*r); C.lookAt(k.x+(o.ax||0),b.pos.y+(o.ay??.9),k.z+(o.az||0)); C.fov=o.fov||40; C.updateProjectionMatrix(); if(b.man.tag)b.man.tag.visible=false; D.desenha(); return 1}}"""
S = 3.14
Y = 1.57


def cena(nome, q=8, p=6, ant=0, **k):
    return dict(nome=nome, q=q, p=p, ant=ant, **k)


# câmera: lado = vê o perfil direito do soldado; fr = de frente
LADO = dict(yaw=Y, cam=0.0)
FR = dict(yaw=Y, cam=-Y + 0.5)
QT = dict(yaw=Y, cam=-0.75)
G = {
    'parado': [
        cena('parado', p=66, **QT),
        cena('mirando sobe e desce', p=12, vis=1, ev='b.pitch=Math.sin(t*3)*.6', **LADO),
        cena('agachado', p=10, ant=30, cr=1, vis=1, h='welder', t=1, **QT),
        cena('girar parado', p=8, ev='b.yaw=1.57+Math.min(1,t/1.2)*2.6', yaw=Y, cam=0.0, vis=1),
    ],
    'andar': [
        cena('andar', p=5, ant=40, v=1.9, **LADO),
        cena('andar, frente', p=5, ant=40, v=1.9, **FR),
        cena('correr', p=3, ant=40, v=4.3, h='aviator', t=1, w='smg', **LADO),
        cena('correr, frente', p=3, ant=40, v=4.3, h='aviator', t=1, w='smg', **FR),
        cena('disparada', p=3, ant=50, v=6, sp=1, h='bowler', t=1, **LADO),
        cena('disparada, frente', p=3, ant=50, v=6, sp=1, h='bowler', t=1, **FR),
    ],
    'lados': [
        cena('direita', p=3, ant=40, r=2.9, vis=1, **FR),
        cena('esquerda e volta', p=7, ant=30, r=2.9, vis=1, ev='q.r=t>.9?2.9:-2.9', **FR),
        cena('de costas', p=4, ant=40, v=-2.9, vis=1, **LADO),
        cena('diagonal', p=3, ant=40, v=3, r=3, vis=1, **FR),
        cena('agachado andando', p=6, ant=40, v=1.45, cr=1, vis=1, h='welder', **LADO),
        cena('curva na disparada', p=6, ant=50, v=6, sp=1, ev='if(t>.9)b.yaw+=.045', yaw=Y, cam=-Y),
    ],
    'acoes': [
        cena(
            'recarga do fuzil',
            q=10,
            p=12,
            w='rifle',
            ev='b.rl=Math.min(.999,t/2.05+.001)',
            yaw=Y,
            cam=-Y - 0.5,
            d=2.6,
            ay=1.15,
        ),
        cena(
            'recarga lewis',
            q=10,
            p=12,
            w='lewis',
            h='bowler',
            ev='b.rl=Math.min(.999,t/2.05+.001)',
            yaw=Y,
            cam=-Y - 0.5,
            d=2.6,
            ay=1.15,
        ),
        cena(
            'recarga da escopeta',
            q=10,
            p=12,
            w='bomba',
            h='welder',
            t=1,
            ev='b.rl=Math.min(.999,t/2.05+.001)',
            yaw=Y,
            cam=-Y - 0.5,
            d=2.6,
            ay=1.15,
        ),
        cena(
            'recarga do bacamarte',
            q=10,
            p=12,
            w='bacamarte',
            h='top',
            t=1,
            ev='b.rl=Math.min(.999,t/2.05+.001)',
            yaw=Y,
            cam=-Y - 0.5,
            d=2.6,
            ay=1.15,
        ),
        cena('arremesso', q=10, p=4, ev='if(!q.k){q.k=1;b.man.arr=.0001}', **QT),
        cena(
            'tiro e golpe',
            q=10,
            p=3,
            vis=1,
            ev="if(t>.1&&!q.k){q.k=1;b.man.rec=1} if(t>.28&&!q.j){q.j=1;b.man.flinch({x:-1,y:0,z:.4},1.2)}",
            ant=3,
            **LADO,
        ),
        cena(
            'pulo',
            q=10,
            p=5,
            ev='const y=5.6*t-7.5*t*t;b.ground=t>.746;b.pos.y=b.ground?0:y;b.vel.y=b.ground?0:5.6-15*t;if(b.ground&&!q.k){q.k=1;b.land=5.6}else b.land=0',
            v=3,
            **LADO,
        ),
    ],
    'perto': [
        cena(
            'recarga do fuzil',
            q=6,
            p=20,
            ant=14,
            w='rifle',
            ev='b.rl=Math.min(.999,t/2.05+.001)',
            yaw=Y,
            cam=-Y - 0.5,
            d=1.9,
            ay=1.2,
        ),
        cena(
            'recarga do bacamarte',
            q=6,
            p=20,
            ant=14,
            w='bacamarte',
            h='top',
            t=1,
            ev='b.rl=Math.min(.999,t/2.05+.001)',
            yaw=Y,
            cam=-Y - 0.5,
            d=1.9,
            ay=1.2,
        ),
        cena(
            'recarga da escopeta',
            q=6,
            p=7,
            ant=8,
            w='bomba',
            h='aviator',
            t=1,
            ev='b.rl=Math.min(.999,t/2.05+.001)',
            yaw=Y,
            cam=-Y - 0.5,
            d=1.9,
            ay=1.2,
        ),
        cena(
            'recarga da lewis',
            q=6,
            p=20,
            ant=14,
            w='lewis',
            h='galva',
            t=0,
            ev='b.rl=Math.min(.999,t/2.05+.001)',
            yaw=Y,
            cam=-Y - 0.5,
            d=1.9,
            ay=1.2,
        ),
    ],
    'mortes': [
        cena('de costas', q=10, p=9, mata='morre_tras', d=4.6, ay=0.6, ch=1.5, ax=0.6, **LADO),
        cena('de frente', q=10, p=9, mata='morre_frente', d=4.6, ay=0.6, ch=1.5, ax=-0.6, h='aviator', t=1, **LADO),
        cena('tomba à esquerda', q=10, p=9, mata='morre_esq', d=4.4, ay=0.6, ch=1.5, h='welder', yaw=Y, cam=-Y),
        cena('tomba à direita', q=10, p=9, mata='morre_dir', d=4.4, ay=0.6, ch=1.5, h='top', t=1, yaw=Y, cam=-Y),
        cena('joelhos', q=10, p=12, mata='morre_joelhos', d=4.4, ay=0.6, ch=1.5, ax=0.3, h='bowler', t=1, **LADO),
        cena('explosão', q=10, p=8, mata='morre_voo', d=5.6, ay=0.7, ch=1.6, ax=0, h='galva', big=1, **LADO),
        cena(
            'abatido correndo',
            q=10,
            p=9,
            ant=50,
            v=6,
            sp=1,
            mata='',
            d=4.6,
            ay=0.6,
            ch=1.5,
            ax=-0.6,
            dx=1,
            dz=0.1,
            **LADO,
        ),
    ],
}
MATA = """o=>{const b=q.b,y=b.yaw,c=Math.cos(y),s=Math.sin(y),K={morre_tras:[0,1],morre_frente:[0,-1],morre_esq:[-1,0],morre_dir:[1,0],morre_joelhos:[0,1],morre_voo:[0,1]}[o.mata]; b.alive=false; D.DEV.queda=o.mata||null; const d=K?D.V3(K[0]*c+K[1]*s,0,-K[0]*s+K[1]*c):D.V3(o.dx,0,o.dz); b.man.esteira=null; b.man.die(d,!!o.big); D.DEV.queda=null; return b.man.cai.k}"""
MEDE = """o=>{ // anda no mapa de verdade; anota a ponta do pé enquanto ela apoia
 const R=[[],[]]; poe({...o,solto:1}); const b=q.b,L=[null,null]; anda(o.aq||70); window.cada=()=>{const {c}=b.man; for(let i=0;i<2;i++){const B=D.V3(0,-.066,-.135).applyQuaternion(c.D[13+i]).add(c.P[13+i]),y=b.yaw,w=[b.pos.x+B.x*Math.cos(y)+B.z*Math.sin(y),b.pos.z-B.x*Math.sin(y)+B.z*Math.cos(y)],a=b.man.pes[i].on&&!b.man.pes[i].s; if(a&&L[i])R[i].push(Math.hypot(w[0]-L[i][0],w[1]-L[i][1])*60*100,B.y*100); L[i]=a?w:null}}; anda(o.n||150); window.cada=null; const v=[...R[0],...R[1]],d=v.filter((_,i)=>i%2===0),h=v.filter((_,i)=>i%2); d.sort((a,b)=>a-b); return [d.reduce((a,b)=>a+b,0)/d.length,d[d.length*.95|0],Math.min(...h),Math.max(...h),d.length]}"""


async def main(quais, wh=(300, 340)):
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, *wh)
        await p.evaluate(PREP)
        if 'mede' in quais:
            for n, o in {
                'andar': dict(v=1.9),
                'correr': dict(v=4.3),
                'disparada': dict(v=6, sp=1),
                'lado': dict(r=2.9, vis=1),
                'costas': dict(v=-2.9, vis=1),
                'diagonal': dict(v=3, r=3, vis=1),
                'agachado': dict(v=1.45, cr=1),
                'curva': dict(v=6, sp=1, ev='b.yaw+=.03'),
                'vaivém': dict(vis=1, ev='q.r=Math.sin(t*4)>0?2.9:-2.9'),
            }.items():
                m = await p.evaluate(MEDE, dict(n=150, **o))
                print(
                    f'{n:10s} deslize médio {m[0]:5.1f} cm/s, 95%: {m[1]:5.1f} cm/s, ponta do pé entre {m[2]:.1f} e {m[3]:.1f} cm do chão ({m[4]} amostras)'
                )
        for g in quais or G:
            if g not in G:
                continue
            C = G[g]
            cols = max(c['q'] for c in C)
            im = Image.new('RGB', (wh[0] * cols, wh[1] * len(C)))
            dr = ImageDraw.Draw(im)
            for j, o in enumerate(C):
                await p.evaluate('poe', o)
                await p.evaluate('anda', o['ant'] or 1)
                if 'mata' in o:
                    print(o['nome'], await p.evaluate(MATA, o))
                for i in range(o['q']):
                    await p.evaluate('ve', o)
                    await p.screenshot(path='tmp.png')
                    im.paste(Image.open('tmp.png').convert('RGB'), (i * wh[0], j * wh[1]))
                    await p.evaluate('anda', o['p'])
                dr.text((8, j * wh[1] + 6), o['nome'], fill=(255, 220, 150))
            im.save(f'anim_{g}.png')
            print(f'anim_{g}.png')
        await b.close()


if __name__ == '__main__':
    asyncio.run(main(sys.argv[1:]))
