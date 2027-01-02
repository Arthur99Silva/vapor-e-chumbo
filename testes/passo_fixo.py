# A partida anda igual em qualquer tela: 60 passos por segundo de relógio, movimento liso entre eles e mira sem atraso.
# Roda o laço de verdade com quadros de tamanho escolhido, de 20 a 240 por segundo. O desenho é trocado por uma anotação.
from base import *

TROCA = {
    'laco.js': [('    desenha();\n', '    window.anota ? window.anota() : desenha();\n')],
    'regras/automatos.ts': [('b.vel.x = b.vel.z = 0;', 'b.vel.x = window.empurra || 0; b.vel.z = 0;')],
}
PREPARA = """()=>{ window.requestAnimationFrame=()=>0; D.opt.q='0'; D.qualidade(); D.opt.ass='0'; let relogio=performance.now()+1e6;
 // dá n quadros do laço de verdade e devolve o que cada um desenharia
 window.quadros=(fps,n,treme=0)=>{const L=[]; window.anota=()=>{const c=D.camera,o={x:c.position.x,ry:c.rotation.y}; if(window.boneco){boneco.updateWorldMatrix(true,false);o.b=boneco.matrixWorld.elements[12]} L.push(o)};
  for(let i=0;i<n;i++){relogio+=1000/fps*(1+treme*Math.sin(i*2.3)); D.quadro(relogio)} window.anota=null; return L};
 // começo de uma pista livre, sem ninguém
 window.comeco=()=>{window.boneco=null; window.empurra=0; D.comeca(99); D.DEV.bots='fora'; D.DEV.ajustaBots(); D.P.cls.v='colete'; const {NAV,OKN,walkLine}=D;
  for(const i of OKN)for(const j of OKN){const a=NAV[i],b=NAV[j]; if(!a.y&&!b.y&&a.z===b.z&&b.x-a.x>28&&walkLine(a,b)){D.P.pos.set(a.x,0,a.z);D.P.yaw=-Math.PI/2;D.P.pitch=0;return}}};
 // quanto o pior quadro foge do que deveria andar; quadro mais comprido anda mais
 window.ritmo=(X,fps,treme=0)=>{const d=X.slice(1).map((x,i)=>x-X[i]), m=d.reduce((a,b)=>a+b,0)/d.length; return {vel:m*fps, pior:Math.max(...d.map((x,i)=>Math.abs(x-m*(1+treme*Math.sin((i+1)*2.3)))/m))}} }"""
LISO = """([fps,treme])=>{ comeco(); D.keys.KeyW=1; quadros(fps,fps*1.5|0); const t0=D.G.t, L=quadros(fps,fps*2,treme); D.keys.KeyW=0;
 return {passos:Math.round((D.G.t-t0)*60), ...ritmo(L.map(q=>q.x),fps,treme)} }"""
MIRA = """fps=>{ comeco(); quadros(fps,fps); const q=[]; for(let k=0;k<12;k++){const a=quadros(fps,1)[0].ry; D.mouse.dx=40; q.push(Math.abs(quadros(fps,1)[0].ry-a)); quadros(fps,3)} return [Math.min(...q),Math.max(...q)] }"""
MESMA = """fps=>{ comeco(); D.DEV.bots='normal'; D.DEV.ajustaBots(); D.comeca(77); while(Math.round(D.G.t*60)<1300)quadros(fps,1);
 while(Math.round(D.G.t*60)<1320)D.simula(); return JSON.stringify(D.A.map(a=>[a.nome,a.pos.toArray(),a.hp,a.k,a.d])) }"""
BONECO = """fps=>{ comeco(); const P=D.P; D.DEV.bots='parados'; D.DEV.ajustaBots(); for(const a of D.A)if(!a.isP&&a.team===0)a.pos.z=-20; const b=D.A.find(a=>a.team===1); b.pos.set(P.pos.x+3,0,P.pos.z); boneco=b.man.root;
 quadros(fps,fps>>1); const p=quadros(fps,fps>>1).map(q=>q.b); empurra=6; quadros(fps,fps>>2); const r=ritmo(quadros(fps,fps*1.5|0).map(q=>q.b),fps); empurra=0;
 return {...r, parado:Math.max(...p)-Math.min(...p), sobra:Math.abs(boneco.matrix.elements[12]-boneco.position.x)} }"""


async def main():
    make('', TROCA)
    async with async_playwright() as pw:
        b, p = await page(pw, 640, 360)
        await p.evaluate(PREPARA)
        for fps, treme in [(20, 0), (30, 0), (50, 0), (60, 0), (60, 0.2), (75, 0), (144, 0), (144, 0.3), (240, 0)]:
            r = await p.evaluate(LISO, [fps, treme])
            print(
                f'{fps} quadros/s{f", irregulares em {treme:.0%}" if treme else ""}: {r["passos"]} passos em 2 s, {r["vel"]:.2f} m/s, pior quadro fora do ritmo em {r["pior"]:.1%}'
            )
            if abs(r['passos'] - 120) > 2 or r['pior'] > 0.08:
                erro('FALHA', f'{fps} quadros/s: {r}')
        for fps in (30, 60, 144):
            r = await p.evaluate(MIRA, fps)
            print(f'{fps} quadros/s: o mouse gira a câmera já no mesmo quadro, {r[0]:.3f} a {r[1]:.3f} rad')
            if r[0] < 0.9 * r[1] or r[0] < 0.03:
                erro('FALHA', f'mira atrasada a {fps} quadros/s: {r}')
        r = [await p.evaluate(MESMA, fps) for fps in (30, 60, 144)]
        print('mesma partida a 30, 60 e 144 quadros/s:', 'sim' if len(set(r)) == 1 else 'NÃO')
        if len(set(r)) > 1:
            erro('FALHA', '\n'.join(r))
        for fps in (60, 144):
            r = await p.evaluate(BONECO, fps)
            print(f'{fps} quadros/s, boneco a {r["vel"]:.1f} m/s: pior quadro fora do ritmo em {r["pior"]:.1%}')
            if r['parado'] > 0.001 or r['pior'] > 0.1 or r['sobra'] > 1e-9:
                erro('FALHA', f'boneco: {r}')
        await b.close()


asyncio.run(main())
