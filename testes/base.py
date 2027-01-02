"""Abre o jogo no Chrome para os testes, sem servidor e sem internet.

Os arquivos saem direto do disco e o jogo roda dos módulos de src/, um a um, como no `npm run dev`. Por isso um erro
aponta o arquivo e a linha de verdade. O resultado do build tem um teste só dele, construido.py.

    make(antes, troca)    prepara a página
        antes             JavaScript que roda com os módulos já carregados e antes de o mundo ser montado
        troca             {'mundo/basicas.js': [(texto, texto novo), ...]}, para anotar o que um módulo faz por dentro
    page(pw, w, h)        abre e espera o botão de iniciar

Na página, D tem tudo o que os módulos exportam, sempre com o valor do momento: D.P, D.G, D.simula()...
Erro de JavaScript na página faz o teste terminar com falha.

JOGO=/outra/copia python3 custo.py            roda o mesmo teste em outra cópia do repositório, para comparar
MAPA=campo-de-tiro python3 encontros.py       roda o mesmo teste em outro mapa (src/mapas/todos.ts)
"""

import asyncio  # noqa: F401  (os testes usam o que este arquivo importa)
import atexit
import glob
import json  # noqa: F401
import mimetypes
import os
import re  # noqa: F401
import subprocess
import sys

from playwright.async_api import async_playwright  # noqa: F401

L = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.environ.get('JOGO', os.path.dirname(L)))
os.makedirs(L + '/saida', exist_ok=True)
os.chdir(L + '/saida')  # as imagens dos testes ficam aqui
MAPA_DO_TESTE = os.environ.get('MAPA')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
ARGS_CHROME = [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--no-sandbox',
]
TIPO = {
    '.js': 'text/javascript',
    '.ts': 'text/javascript',
    '.json': 'application/json',
    '.css': 'text/css',
    '.html': 'text/html',
}
MAPA = json.dumps(
    {
        'imports': {
            'three': '/node_modules/three/build/three.module.js',
            'three/addons/': '/node_modules/three/examples/jsm/',
        }
    }
)
FONTES = (
    "@font-face{font-family:'League Gothic';src:url(http://g.local/node_modules/@fontsource/league-gothic/files/league-gothic-latin-400-normal.woff2)}"
    + ''.join(
        "@font-face{font-family:'Libre Franklin';font-weight:%d;src:url(http://g.local/node_modules/@fontsource/libre-franklin/files/libre-franklin-latin-%d-normal.woff2)}"
        % (p, p)
        for p in (500, 600, 700)
    )
)
# JavaScript: onde em src/ esta peça foi pedida, ['mundo/pecas/caldeira.js', linha, coluna], pulando o Pintor e os arquivos em pula
ONDE = r"""const onde=(...pula)=>{const n=Error.stackTraceLimit;Error.stackTraceLimit=14;const s=new Error().stack;Error.stackTraceLimit=n;
 return [...s.matchAll(/\/src\/([\w./-]+):(\d+):(\d+)/g)].map(m=>[m[1],+m[2],+m[3]]).find(q=>!['render/pintor.ts',...pula].includes(q[0]))||null};"""
ERROS = []
PAGINA = {'antes': '', 'troca': {}}


def modulos():
    """Os módulos do jogo, com os que inicio.js importa na frente e na mesma ordem, para a carga ser a do jogo."""
    todos = sorted(os.path.relpath(f, RAIZ + '/src') for f in glob.glob(RAIZ + '/src/**/*.[jt]s', recursive=True))
    with open(RAIZ + '/src/inicio.js', encoding='utf-8') as f:
        frente = re.findall(r"^import (?:\{[^}]*\} from )?'\./([^']+)';", f.read(), re.M)
    return frente + [m for m in todos if m not in frente and m != 'inicio.js']


def porta():
    """O módulo de entrada dos testes: junta os módulos em D, roda o gancho e só então liga o jogo."""
    nomes = modulos()
    return '\n'.join(
        [
            "import * as THREE from 'three';",
            *(f"import * as m{i} from '/src/{n}';" for i, n in enumerate(nomes)),
            'const D = (window.D = {THREE});',
            f'for (const m of [{", ".join(f"m{i}" for i in range(len(nomes)))}])',
            '  for (const k of Object.keys(m)) Object.defineProperty(D, k, {get: () => m[k], enumerable: true});',
            '{',
            PAGINA['antes'],
            '}',
            "await import('/src/inicio.js');",
        ]
    )


def pagina():
    with open(RAIZ + '/index.html', encoding='utf-8') as f:
        h = f.read()
    entrada = '<script type="module" src="/src/inicio.js"></script>'
    assert h.count(entrada) == 1
    return h.replace(
        entrada,
        "<script>addEventListener('error',()=>{window.PAROU=document.getElementById('jogar').disabled})</script>"
        f'<script type="importmap">{MAPA}</script><script type="module" src="/porta.js"></script>',
    )


# TypeScript vira JavaScript sem os tipos, com cada linha e coluna no mesmo lugar: o erro continua apontando o código de verdade
TIRA_TIPOS = """import {stripTypeScriptTypes as t} from 'node:module';import {readFileSync, globSync} from 'node:fs';
console.log(JSON.stringify(Object.fromEntries(globSync('src/**/*.ts').map(f => ['/' + f, t(readFileSync(f, 'utf8'))]))));"""
SEM_TIPOS = {}


def javascript(caminho):
    if not SEM_TIPOS:
        r = subprocess.run(
            ['node', '--no-warnings', '--input-type=module', '-e', TIRA_TIPOS], cwd=RAIZ, capture_output=True, text=True
        )
        if r.returncode:
            sys.exit(r.stderr)
        SEM_TIPOS.update(json.loads(r.stdout))
    return SEM_TIPOS[caminho]


def make(antes='', troca=None):
    PAGINA.update(antes=antes, troca=troca or {})


def texto(caminho):
    if caminho.endswith('.ts'):
        s = javascript(caminho)
    else:
        with open(RAIZ + caminho, encoding='utf-8') as f:
            s = f.read()
    for de, para in PAGINA['troca'].get(caminho.removeprefix('/src/'), []):
        assert s.count(de) == 1, f'{caminho}: {s.count(de)} vezes: {de}'
        s = s.replace(de, para)
    return s


async def route(r):
    u = r.request.url.split('?')[0]
    if 'fonts.googleapis.com' in u:
        return await r.fulfill(body=FONTES, content_type='text/css')
    if not u.startswith('http://g.local/'):
        return await r.abort()
    c = u.removeprefix('http://g.local')
    if c == '/':
        return await r.fulfill(body=pagina(), content_type='text/html')
    if c == '/porta.js':
        return await r.fulfill(body=porta(), content_type='text/javascript')
    ext = os.path.splitext(c)[1]
    if c.startswith('/src/'):
        return await r.fulfill(body=texto(c), content_type=TIPO[ext])
    f = RAIZ + c if c.startswith('/node_modules/') else RAIZ + '/publico' + c
    if not os.path.isfile(f):  # arma nova ainda sem assar: o jogo usa a malha simples
        return await r.fulfill(status=404)
    await r.fulfill(path=f, content_type=TIPO.get(ext) or mimetypes.guess_type(f)[0] or 'application/octet-stream')


def erro(tipo, t):
    print(tipo, t[:900])
    ERROS.append(t)


def ouve(p):
    """Mostra o que a página reclama. Exceção e console.error contam como falha; arquivo que falta, não: alguns testes tiram de propósito."""

    def console(m):
        if m.type == 'error' and 'Failed to load resource' not in m.text:
            erro('ERRO', m.text)
        elif m.type in ('error', 'warning'):
            print('C', m.type, m.text[:500])

    p.on('console', console)
    p.on('pageerror', lambda e: erro('ERRO', str(e)))


async def abre(pw, **k):
    return await pw.chromium.launch(executable_path=CHROME, args=ARGS_CHROME + k.pop('args', []), **k)


LIMITE = 240000  # sem placa de vídeo, os primeiros quadros podem levar mais de um minuto numa máquina lenta


async def page(pw, w=1280, h=720, **k):
    b = await abre(pw)
    c = await b.new_context(viewport={'width': w, 'height': h}, **k)
    c.set_default_timeout(LIMITE)
    p = await c.new_page()
    ouve(p)
    await p.route('**/*', route)
    await p.goto('http://g.local/' + (f'#mapa={MAPA_DO_TESTE}' if MAPA_DO_TESTE else ''))
    await p.wait_for_function(
        "window.PAROU||!document.getElementById('jogar').disabled||/não conseguiu/.test(document.getElementById('jogar').textContent)",
    )
    if await p.evaluate('!!window.PAROU'):
        sys.exit('o jogo não carregou')
    return b, p


@atexit.register
def _fim():
    if ERROS:
        print(f'{len(ERROS)} erro(s) na página')
        sys.stdout.flush()
        os._exit(1)
