# A biblioteca de componentes das armas (Forja, em src/armas/forja.ts) usada de dentro do Blender: mesmos nomes, mesmos parâmetros, uma fonte só.
#   monta(peca, [('linha', .05), ('aneis', dict(em=[-.2], r=.02, e=.01)), ('manometro', dict(r=.016, em=[0, .1, 0]))], acabamento='latao')
# Cada pedido passa uma vez pelo navegador dos testes, que desenha com a Forja e devolve as operações; a resposta fica guardada em out/.
import os, json, hashlib, shutil, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'


def grava(pecas, acabamento='aco', gravura=0):
    """{malha: [(componente, argumentos...), ...]} -> ({malha: operações}, {nome: material do acabamento})"""
    q = json.dumps(
        dict(pecas={k: [list(c) for c in L] for k, L in pecas.items()}, acabamento=acabamento, gravura=gravura),
        sort_keys=True,
    )
    fonte = ''.join(
        open(AQUI + '../' + a).read()
        for a in ('src/render/paleta.ts', 'src/render/pintor.ts', 'src/armas/forja.ts', 'blender/grava.py')
    )
    b = AQUI + 'out/pecas-' + hashlib.sha1((q + fonte).encode()).hexdigest()[:12]
    os.makedirs(AQUI + 'out', exist_ok=True)
    if not os.path.exists(b + '.json'):
        open(b + '.pedido', 'w').write(q)
        py = os.environ.get('PYTHON_TESTES') or shutil.which('python3')
        r = subprocess.run([py, AQUI + 'grava.py', 'pecas', b + '.pedido', b + '.json'], capture_output=True, text=True)
        os.remove(b + '.pedido')
        if not os.path.exists(b + '.json'):
            raise RuntimeError('A Forja recusou o pedido:\n' + (r.stdout + r.stderr)[-1500:])
    R = json.load(open(b + '.json'))
    return R['pecas'], R['alias']


def monta(peca, componentes, acabamento='aco', gravura=0):
    """usina os componentes direto numa Peca"""
    from usinagem import faz

    return faz(peca, grava({'p': componentes}, acabamento, gravura)[0]['p'])
