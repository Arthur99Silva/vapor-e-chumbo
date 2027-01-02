import asyncio, sys, os, re, json
from playwright.async_api import async_playwright

L = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(L)
os.chdir(L)
os.makedirs('saida', exist_ok=True)
os.chdir('saida')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')


def make():
    V = os.environ.get('VELHO')
    h = open(V if V else RAIZ + '/jogo/index.html').read()
    dbg = "\nwindow.D={THREE,tracado,get vmHemi(){return vmHemi},get vmSun(){return vmSun},get vmLado(){return vmLado},get AC(){return AC},get master(){return master},get voices(){return voices},get lacos(){return lacos},get giroL(){return giroL},get ambB(){return ambB},ecoS,SONS,BUF,SFX,LACOS,somCarga,carregaSons,initAudio,snd,ouvido,climaSom,DEV,vePedacos,CL,QUEDAS,ray,moveBody,MODELO,modeloArma,Painter,Forja,montaGun,OPTICA,PECAS,PIVOS,PIVOS_EXTRA,faltaPivo,ARSENAL,ACABAMENTO,ficha,CAMADAS,RECARGA,optica,grenadeGeo,GRAN,comAlias,AL_MIRA,getAl:()=>ALIAS,getEn:()=>ENFEITE,getMo:()=>MOSTRADOR,STY,SOLD,corpoGeo,Man,CLS_PADRAO,sombraPes,finalP:()=>finalP,LMR,LUZES,assinatura,GRADE,E_MAX,CHAO_K,luzU,leLuz,WB,SUN,hemi,get lmH(){return lmH},VALV,abreValvula,PRIM,SEC,acende,fogoChao,ENG,pedacos,MIRA,MIRAS_DE,luzS,vmCam,mirP,recarrega,G,shoot,get wrG(){return wrG},get arrG(){return arrG},lunCam,POOL,MIRAS_DE,A,get P(){return P},opt,classes,W,simula,stepFx,ambiente,desenha,hud,camera,renderer,scene,vm,NAV,OKN,COL,Sentinela,Zepelim,Coruja,barragem,badalada,entrarColosso,comeca,encerra,hurt,kill,explode,lanca,view,CARGA0,CARGA1,mouse,keys,usaSerie,V3,nasceP,get q(){return q},get composer(){return composer},quadro,findPath,nearNode,vmScene,qualidade,menuUI,trocar,ICO};\n"
    if V:
        dbg = re.sub(r'(?<=[{,])(DEV|MODELO|modeloArma|SOLD|corpoGeo),', '', dbg)
    if 'const ARSENAL' not in h:
        dbg = dbg.replace(
            'Forja,montaGun,OPTICA,PECAS,PIVOS,PIVOS_EXTRA,faltaPivo,ARSENAL,ACABAMENTO,ficha,CAMADAS,RECARGA,',
            'montaGun,OPTICA,PECAS,GUN,',
        )  # versões de antes das fichas de arma
    if 'const QUEDAS' not in h:
        dbg = dbg.replace('CL,QUEDAS,', '')
    if 'tracado' not in h:
        dbg = dbg.replace('THREE,tracado,', 'THREE,').replace('get vmLado(){return vmLado},', '')
    if 'const SONS' not in h:
        dbg = re.sub(r'get AC.*?climaSom,', '', dbg)  # versões de antes dos arquivos de som
    i = h.rindex('</script>')
    h = h[:i] + dbg + h[i:]
    open(L + '/saida/test.html', 'w').write(h)


FONT = (
    "@font-face{font-family:'League Gothic';src:url(http://f.local/league-gothic/files/league-gothic-latin-400-normal.woff2)}"
    + "".join(
        "@font-face{font-family:'Libre Franklin';font-weight:%d;src:url(http://f.local/libre-franklin/files/libre-franklin-latin-%d-normal.woff2)}"
        % (w, w)
        for w in (500, 600, 700)
    )
)


async def route(r):
    u = r.request.url
    if 'jsdelivr' in u:
        p = L + '/node_modules/three/' + u.split('three@0.170.0/')[1]
        return await r.fulfill(path=p, content_type='text/javascript', headers={'access-control-allow-origin': '*'})
    if 'fonts.googleapis' in u:
        return await r.fulfill(body=FONT, content_type='text/css')
    if 'f.local' in u:
        return await r.fulfill(
            path=L + '/node_modules/@fontsource/' + u.split('f.local/')[1], headers={'access-control-allow-origin': '*'}
        )
    if '/sons/' in u:
        p = RAIZ + '/jogo/sons/' + u.split('/')[-1]
        return await (r.fulfill(path=p, content_type='audio/ogg') if os.path.exists(p) else r.fulfill(status=404))
    if u.startswith('http://g.local/') and u.rsplit('.', 1)[-1] in ('png', 'webp'):
        p = RAIZ + '/jogo/' + u.split('/')[-1]
        return await (
            r.fulfill(path=p) if os.path.exists(p) else r.fulfill(status=404)
        )  # arma nova ainda sem assar: o jogo usa a malha simples
    if u.startswith('http://g.local'):
        return await r.fulfill(path=L + '/saida/test.html', content_type='text/html')
    await r.abort()


async def page(pw, w=1280, h=720, **k):
    b = await pw.chromium.launch(
        executable_path=CHROME,
        args=[
            '--use-gl=angle',
            '--use-angle=swiftshader',
            '--enable-unsafe-swiftshader',
            '--ignore-gpu-blocklist',
            '--no-sandbox',
        ],
    )
    c = await b.new_context(viewport={'width': w, 'height': h}, **k)
    p = await c.new_page()
    p.on('console', lambda m: print('C', m.type, m.text[:500]) if m.type in ('error', 'warning') else None)
    p.on('pageerror', lambda e: print('ERR', str(e)[:900]))
    await p.route('**/*', route)
    await p.goto('http://g.local/')
    await p.wait_for_function(
        "!document.getElementById('jogar').disabled||/não/.test(document.getElementById('jogar').textContent)",
        timeout=180000,
    )
    return b, p
