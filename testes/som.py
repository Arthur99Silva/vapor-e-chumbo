# Confere os arquivos de jogo/sons: todos referenciados, todos existem, decodificam no navegador, loops sem emenda e reserva quando faltam.
from base import *
import glob


async def main():
    make()
    h = open(RAIZ + '/jogo/index.html').read()
    m = re.search(r'const SONS = (\{.*?\});', h)
    tab = {k: int(n) for k, n in re.findall(r"'?([\w-]+)'?: \[(\d+),", m[1])}
    ref = {f'{k}-{i + 1}.ogg' for k, n in tab.items() for i in range(n)}
    tem = {os.path.basename(f) for f in glob.glob(RAIZ + '/jogo/sons/*.ogg')}
    print('arquivos', len(tem), 'referenciados', len(ref), 'faltando', sorted(ref - tem), 'sobrando', sorted(tem - ref))
    usados = set(re.findall(r"snd\('([\w-]+)'", h)) | set(re.findall(r"som: '(\w+)', \w+:", h))
    print('pedidos pelo jogo sem gravação:', sorted(k for k in usados - {'gravado'} if k not in tab))
    async with async_playwright() as pw:
        for falta in (False, True):
            b = await pw.chromium.launch(
                executable_path=CHROME,
                args=[
                    '--use-gl=angle',
                    '--use-angle=swiftshader',
                    '--enable-unsafe-swiftshader',
                    '--ignore-gpu-blocklist',
                    '--no-sandbox',
                    '--autoplay-policy=no-user-gesture-required',
                ],
            )
            c = await b.new_context(viewport={'width': 640, 'height': 360})
            p = await c.new_page()
            p.on('pageerror', lambda e: print('ERR', str(e)[:500]))
            p.on(
                'console',
                lambda m: (
                    print('C', m.text[:200])
                    if m.type == 'error' and 'sons/' not in m.text and '404' not in m.text
                    else None
                ),
            )
            await p.route('**/*', route)
            if falta:
                await p.route('**/sons/**', lambda r: r.fulfill(status=404))
            await p.goto('http://g.local/')
            await p.wait_for_function("!document.getElementById('jogar').disabled", timeout=180000)
            await p.evaluate("()=>{window.requestAnimationFrame=()=>0}")
            await p.evaluate("()=>D.carregaSons()")
            await p.evaluate("()=>{D.comeca();D.G.estado='jogo'}")
            await p.wait_for_timeout(1500)
            print(
                'sem arquivos' if falta else 'com arquivos',
                await p.evaluate("""()=>{const r={ctx:D.AC.state,taxa:D.AC.sampleRate,prontos:D.somCarga.prontos,total:D.somCarga.total,falhas:D.somCarga.falhas.length,loops:D.lacos.length,ecos:Object.keys(D.ecoS).length};
              const e=[];for(const k of Object.keys(D.SONS).concat(Object.keys(D.SFX)))for(const q of [null,D.V3(3,1,4),D.V3(30,1,20)])try{D.snd(k,q,.5)}catch(x){e.push(k+': '+x.message)} r.erros=e; r.vozes=D.voices; return JSON.stringify(r)}"""),
            )
            if not falta:
                print(
                    'emenda dos loops (salto na volta / salto típico):',
                    await p.evaluate(
                        "()=>Object.keys(D.BUF).filter(k=>k.startsWith('lp-')).map(k=>{const b=D.BUF[k][0],x=b.getChannelData(0),n=x.length;let s=0;for(let i=1;i<20000;i++)s=Math.max(s,Math.abs(x[i]-x[i-1]));return k+' '+b.duration.toFixed(3)+'s '+(Math.abs(x[0]-x[n-1])/s).toFixed(2)}).join(', ')"
                    ),
                )
                await p.wait_for_timeout(7000)
                print('vozes soltas depois de 7 s:', await p.evaluate("D.voices"))
            await b.close()


asyncio.run(main())
