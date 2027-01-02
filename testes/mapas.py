# Os mapas no jogo de verdade: cada um monta sem erro, com tudo o que pede desenhado e a luz em dia, e dá para ir e voltar sem sobrar nada.
#   python3 mapas.py
from base import *

CONTA = """()=>{const M=D.PLANTA,W=Object.values(D.WB).reduce((s,L)=>s+L.length,0),nomes=[...new Set(M.filter(p=>p.tipo==='peca').map(p=>p.nome))];
 const blocos=M.reduce((s,p)=>s+(p.tipo==='bloco'||p.tipo==='caixote'?1:p.tipo==='escada'?p.n:0),0);
 let tri=0;D.cenario.traverse(o=>{const g=o.geometry;if(o.isMesh)tri+=(g.index?g.index.count:g.attributes.position.count)/3*(o.count||1)});
 return {id:D.MAPA.id,blocos,desenhados:W,semDesenho:nomes.filter(n=>!D.DESENHADAS.includes(n)),luz:D.luzU.luzOn.value,
  conta:{col:D.COL.length,tri,luzes:D.LUZES.length,halos:D.glows.length,sopros:D.vents.length+D.juntas.length,giram:D.movers.length+D.spinners.length,objetos:D.cenario.children.length}}}"""
# o que a placa de vídeo guarda, depois de desenhar o mapa de quatro lados
MEMORIA = """()=>{for(let i=0;i<4;i++){D.camera.position.set(0,6,0);D.camera.rotation.set(-.2,i*Math.PI/2,0);D.desenha()}const {geometries:g,textures:t}=D.renderer.info.memory;return [g,t]}"""


async def main():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 480, 270)
        await p.evaluate('()=>{window.requestAnimationFrame=f=>setTimeout(()=>{if(f!==D.quadro)f()})}')
        ids = await p.evaluate('Object.keys(D.MAPAS)')
        with open(RAIZ + '/src/mapas/formato.ts', encoding='utf-8') as f:
            tabela = re.search(r'export interface Pecas \{\n(.*?)\n\}', f.read(), re.S)[1]
        sabe = await p.evaluate('D.DESENHADAS')
        if falta := [n for n in re.findall(r'^  (\w+): ', tabela, re.M) if n not in sabe]:
            erro('FALHA', f'sem desenho em mundo/catalogo.js: {falta}')
        visto = {}
        for volta in range(
            3
        ):  # na primeira, a placa de vídeo ainda recebe o que é comum aos mapas: sobra é o que cresce da segunda para a terceira
            for m in ids:
                await p.evaluate('m=>D.trocaMapa(m)', m)
                r = await p.evaluate(CONTA)
                mem = await p.evaluate(MEMORIA)
                if r['id'] != m:
                    erro('FALHA', f'pediu {m} e veio {r["id"]}')
                if r['blocos'] != r['desenhados']:
                    erro('FALHA', f'{m}: {r["blocos"]} blocos no mapa e {r["desenhados"]} na tela')
                if r['semDesenho']:
                    erro('FALHA', f'{m}: peça sem desenho em mundo/catalogo.js: {r["semDesenho"]}')
                if not r['luz']:
                    erro('FALHA', f'{m}: luz velha ou que não carregou. Rode npm run luz')
                if volta == 1:
                    print(m, r['conta'], 'geometrias e texturas', mem)
                    visto[m] = r['conta'], mem
                elif volta and (r['conta'], mem) != visto[m]:
                    erro('FALHA', f'{m}: na volta ficou diferente: {r["conta"]} {mem}, antes {visto[m]}')

        # pelo menu dev, como o jogador faz
        async def c(s):
            await p.evaluate("s=>{const e=document.querySelector(s);if(!e)throw new Error('sem '+s);e.click()}", s)

        await p.evaluate('m=>D.trocaMapa(m)', ids[0])
        await c('#b-dev')
        await c('[data-b=cenario]')
        await c('[data-m=campo-de-tiro]')
        await p.wait_for_function("D.MAPA.id==='campo-de-tiro'&&D.G.estado==='jogo'")
        await c('[data-s=bots][data-v=parados]')
        n = await p.evaluate("""()=>{for(let i=0;i<60;i++)D.simula();D.DEV.fecha();
          const P=D.P,L=D.A.filter(a=>!a.isP);P.pos.set(-35.6,.02,1);P.vel.set(0,0,0);for(let i=0;i<60;i++)D.simula();
          const q=L.sort((a,b)=>a.pos.x-b.pos.x)[0],e=P.eye(),c=q.chest(),v=q.hp;
          P.yaw=Math.atan2(-(c.x-e.x),-(c.z-e.z));P.pitch=Math.atan2(c.y-e.y,Math.hypot(c.x-e.x,c.z-e.z));D.mouse.l=1;for(let i=0;i<40;i++)D.simula();D.mouse.l=0;
          return {vivos:L.filter(a=>a.alive).length,metros:L.map(a=>Math.round(a.pos.x+34)),antes:v,depois:q.hp,olha:+q.yaw.toFixed(2)}}""")
        print('campo de tiro:', n)
        if n['depois'] >= n['antes'] or len(n['metros']) != 6:
            erro('FALHA', f'soldados nas marcas: {n}')
        await p.evaluate('D.menu()')
        await p.wait_for_function(f"D.MAPA.id==='{ids[0]}'&&document.getElementById('troca').hidden")
        if not await p.evaluate("D.G.estado==='menu'&&!document.getElementById('menu').hidden&&!D.A.length"):
            erro('FALHA', 'voltar ao menu não trouxe o pátio vazio')
        await b.close()
    print('mapas ok' if not ERROS else 'mapas com falha')


asyncio.run(main())
