# Traz uma arma de base externa (.glb, .gltf ou .blend) para o padrão do Vaporized. Uma receita em Python diz o que é o quê; veja receitas/exemplo.py.
#   python importa.py receitas/exemplo.py           lê a base, confere o contrato, escreve out/base_<id>.pkl e, ao lado da receita, a ficha <id>.ts
#   python importa.py receitas/exemplo.py foto      e fotografa o resultado em a_<id>.png
#   python importa.py lista base.glb                mostra os objetos e materiais da base, com medidas, para escrever a receita
# O que acontece: escala, orientação e origem vão para o padrão do jogo; os materiais da base são jogados fora e trocados pela paleta; as sub-malhas que se movem
# vão cada uma para o seu pivô; e componentes da biblioteca (pecas.py) entram por cima. Daí em diante vale o caminho de qualquer arma: ficha em src/armas/fichas/, grava.py, armas.py, empacota.py.
import sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from usinagem import *
import pivos, pecas, pickle, runpy
from fnmatch import fnmatch
from mathutils import Matrix

FICHA = dict(
    body='corpo',
    iron='mira',
    mag='pente',
    bala='bala',
    bolt='ferrolho',
    spin='roda',
    cano='canos',
    culatra='culatra',
    cao='cao',
    gat='gatilho',
)  # malha -> nome na ficha
LEVE = 4000  # triângulos no corpo acima dos quais vale usar reduz


def abre(arq):
    """{(objeto, material): (vértices, faces)} em coordenadas do mundo, como a base aparece aberta no Blender"""
    limpa()
    M.clear()
    antes = set(bpy.data.objects)
    if arq.lower().endswith('.blend'):
        with bpy.data.libraries.load(arq) as (de, para):
            para.objects = de.objects
        for o in para.objects:
            if o:
                bpy.context.scene.collection.objects.link(o)
    elif arq.lower().endswith(('.glb', '.gltf')):
        bpy.ops.import_scene.gltf(filepath=arq)
    else:
        raise SystemExit('Base precisa ser .glb, .gltf ou .blend: ' + arq)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    R = {}
    for o in [o for o in bpy.data.objects if o not in antes]:
        if o.type != 'MESH':
            continue
        e = o.evaluated_get(dg)
        m = e.to_mesh()
        W = np.array(o.matrix_world)
        v = np.array([q.co for q in m.vertices]) @ W[:3, :3].T + W[:3, 3]
        vira = np.linalg.det(W[:3, :3]) < 0
        for q in m.polygons:
            s = m.materials[q.material_index] if q.material_index < len(m.materials) else None
            R.setdefault((o.name, s.name if s else ''), [v, []])[1].append(
                tuple(q.vertices)[::-1] if vira else tuple(q.vertices)
            )
    limpa()
    M.clear()
    if not R:
        raise SystemExit('Nenhuma malha em ' + arq)
    return {k: so_usados(*x) for k, x in R.items()}


def so_usados(v, f):
    u = sorted({i for t in f for i in t})
    n = {a: i for i, a in enumerate(u)}
    v = np.asarray(v)[u]
    k, inv = np.unique(np.round(v, 6), axis=0, return_inverse=True)
    inv = inv.ravel()
    g = [tuple(dict.fromkeys(int(inv[n[i]]) for i in t)) for t in f]
    return k, [t for t in g if len(t) > 2]  # .glb repete vértice em cada quina: solda de volta


ROTA = {'+x': V(1, 0, 0), '-x': V(-1, 0, 0), '+y': V(0, 1, 0), '-y': V(0, -1, 0), '+z': V(0, 0, 1), '-z': V(0, 0, -1)}


def encaixa(B, r):
    """matriz da base para o jogo: cano para −z, topo para +y, comprimento em metros, punho na origem. Devolve (B transformada, acha)"""
    f, c = ROTA[r['frente']], ROTA[r['cima']]
    assert abs(f @ c) < 1e-9, 'frente e cima precisam ser eixos diferentes'
    R = np.stack([np.cross(f, c), c, -f])  # direita, topo, trás
    G = {k: (v @ R.T, f_) for k, (v, f_) in B.items() if not any(fnmatch(k[0], x) for x in r.get('descarta', []))}
    z = np.concatenate([v[:, 2] for v, _ in G.values()])
    e = r['comprimento'] / (z.max() - z.min())
    G = {k: (v * e, f_) for k, (v, f_) in G.items()}

    def acha(p, o=np.zeros(3)):
        """ponto da receita em coordenadas da arma: [x, y, z] direto, ou ('Objeto', (a, b, c)) = fração da caixa dele, de esquerda a direita, de baixo para cima e da boca para a coronha; um quarto valor soma um desvio"""
        if not isinstance(p[0], str):
            return np.array(p, float)
        v = [v for (n, _), (v, _f) in G.items() if fnmatch(n, p[0])]
        assert v, f'a base não tem objeto {p[0]}'
        v = np.concatenate(v)
        a, b = v.min(0), v.max(0)
        return a + (b - a) * np.array(p[1], float) + (np.array(p[2], float) if len(p) > 2 else 0) - o

    o = acha(r['punho'])
    return {k: (v - o, f_) for k, (v, f_) in G.items()}, lambda p: acha(p, o)


def paleta(r, obj, mat):
    for k, s in r['materiais'].items():
        a, _, b = k.partition('/')
        if fnmatch(obj, a) and (not b or fnmatch(mat, b)):
            return s
    raise SystemExit(
        f"Receita sem material para {obj}/{mat or '(sem material)'}: acrescente em materiais, ou '*' para o resto"
    )


def importa(arq):
    r = runpy.run_path(arq)['RECEITA']
    id = r['id']
    B, acha = encaixa(abre(os.path.join(os.path.dirname(os.path.abspath(arq)), r['base'])), r)
    for (o, m), (v, _) in B.items():
        print(
            f'  {o:20s} x {v[:, 0].min():+.3f} {v[:, 0].max():+.3f}   y {v[:, 1].min():+.3f} {v[:, 1].max():+.3f}   z {v[:, 2].min():+.3f} {v[:, 2].max():+.3f}'
        )  # caixas já em coordenadas da arma, para acertar os enxertos
    # pivôs: cada ponto pode vir em números ou medido na própria base
    piv = {
        k: {**({'em': acha(v)} if isinstance(v, (list, tuple)) else {**v, 'em': acha(v.get('em', [0, 0, 0]))})}
        for k, v in {'root': [0, 0, 0], 'hand_R': [0, -0.043, 0.0205], **r['pivos']}.items()
    }
    for v in piv.values():
        if 'pega' in v:
            v['pega'] = acha(v['pega']) - v['em']  # a pega é medida a partir do próprio pivô
    for v in piv.values():
        for a, x in v.items():
            if isinstance(x, (np.ndarray, list, tuple)):
                v[a] = [round(float(t), 5) + 0.0 for t in x]
    ruim = pivos.confere(piv)
    dono = {n: k for k, L in r.get('pecas', {}).items() for n in L}
    for k in r.get('pecas', {}):
        if k not in pivos.PECAS:
            ruim.append(f'{k} não é malha do jogo (use {", ".join(pivos.PECAS)})')
        elif pivos.PECAS[k] not in piv:
            ruim.append(f'{k} precisa do pivô {pivos.PECAS[k]}')
    for n in dono:
        if not any(fnmatch(o, n) for o, _ in B):
            ruim.append(f'a base não tem objeto {n}')
    if ruim:
        raise SystemExit('Contrato não cumprido:\n  ' + '\n  '.join(ruim))
    graos, alias = pecas.grava(r.get('enxertos', {}) or {'body': []}, r.get('acabamento', 'aco'), r.get('gravura', 0))
    d = dict(p={k: x for k, x in graos.items() if x}, piv=piv, nome=r.get('gravado'), base=1)
    P = {}
    leve = {}
    for (o, m), (v, f) in B.items():
        k = next((k for n, k in dono.items() if fnmatch(o, n)), 'body')
        s = paleta(r, o, m)
        v = v - pivos.em(d, pivos.PECAS[k])
        q = r.get('quina', 0.0012)
        p = P.setdefault(k, Peca(k))
        if r.get('reduz', 1) < 1:
            v, f = avalia(v, f, ('DECIMATE', dict(ratio=r['reduz'])))
        alta = (
            avalia(
                v,
                f,
                ('NORMAIS', 0),
                ('DECIMATE', dict(decimate_type='DISSOLVE', angle_limit=0.02)),
                ('BEVEL', dict(width=q, segments=3, limit_method='ANGLE', angle_limit=0.5)),
            )
            if q
            else (v, f)
        )
        p.malha(alta, (v, f), mt(alias.get(s, s)))
        leve.setdefault(k, []).append((v, f, s))
    pickle.dump({k: (p.H, p.L) for k, p in P.items()}, open(OUT + f'base_{id}.pkl', 'wb'))
    n = sum(len(t) - 2 for L in leve.values() for _, f, _ in L for t in f)
    log(id, 'malhas:', {k: sum(len(t) - 2 for _, f, _ in L for t in f) for k, L in leve.items()})
    if n > LEVE:
        log(f'aviso: {n} triângulos na base; com reduz={LEVE / n:.2f} ela fica no orçamento das outras armas')
    escreve(arq, r, d, leve)
    return id, d


def carrega(id):
    """malhas detalhadas da base, por peça, para armas.py juntar com os enxertos da ficha"""
    R = {}
    for k, (H, L) in pickle.load(open(OUT + f'base_{id}.pkl', 'rb')).items():
        p = R[k] = Peca(k)
        p.H, p.L = list(H), list(L)
    return R


def js(x):
    if isinstance(x, dict):
        return '{' + ', '.join(f'{k}: {js(v)}' for k, v in x.items()) + '}'
    if isinstance(x, (list, tuple)):
        return '[' + ', '.join(map(js, x)) + ']'
    if isinstance(x, str):
        return "'" + x.replace("'", "\\'") + "'"
    if isinstance(x, bool) or x is None:
        return {True: 'true', False: 'false', None: 'null'}[x]
    s = f'{x:.5f}'.rstrip('0').rstrip('.') if isinstance(x, float) else str(x)
    return '0' if s in ('-0', '') else s.replace('0.', '.', 1) if s.startswith(('0.', '-0.')) else s


def escreve(arq, r, d, leve):
    """a ficha pronta para revisar: pivôs, o que a receita trouxe em ficha, a malha leve da base e os enxertos"""
    id = r['id']
    E = r.get('enxertos', {}) or {}
    L = []
    for k in sorted({*leve, *E}, key=list(FICHA).index):
        n = FICHA[k]
        c = []
        for v, f, s in leve.get(k, []):
            w, g = avalia(v, f, ('DECIMATE', dict(ratio=min(1, 500 / max(1, sum(len(t) - 2 for t in f))))))
            t = [i for q in g for j in range(1, len(q) - 1) for i in (q[0], q[j], q[j + 1])]
            c.append(f".malha({js([round(float(x), 4) for x in w.ravel()])}, {js([int(i) for i in t])}, {js(s)})")
        c += ['.' + x[0] + '(' + ', '.join(js(a) for a in x[1:]) + ')' for x in E.get(k, [])]
        L.append(f'    {n}' + '\n      '.join(c) + ';')
    campos = {
        'acabamento': r.get('acabamento', 'aco'),
        'gravura': r.get('gravura', 0),
        'gravado': r.get('gravado'),
        **r.get('ficha', {}),
    }
    piv = {k: (v['em'] if set(v) == {'em'} else v) for k, v in d['piv'].items() if k != 'root'}
    s = (
        f"// Gerada por blender/importa.py a partir de {os.path.basename(arq)}. Revise, copie para src/armas/fichas/{id}.ts e siga \"Arma nova\" no README.\nimport {{ficha}} from '../ficha.ts';\n\nficha({js(id)}, {{\n  base: 1,\n  pivos: {{\n"
        + ',\n'.join(f'    {k}: {js(v)}' for k, v in piv.items())
        + '\n  },\n'
        + ''.join(f'  {k}: {js(v)},\n' for k, v in campos.items() if v)
        + f"  forma({{{', '.join(FICHA[k] for k in sorted({*leve, *E}, key=list(FICHA).index))}}}) {{\n"
        + '\n'.join(L)
        + '\n  }\n});\n'
    )
    a = os.path.join(os.path.dirname(os.path.abspath(arq)), f'{id}.ts')
    open(a, 'w').write(s)
    log('ficha em', os.path.relpath(a))


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'lista':
        for (o, m), (v, f) in abre(a[1]).items():
            print(
                f"{o:24s} {m or '(sem material)':20s} {sum(len(t) - 2 for t in f):6d} triângulos  de {np.round(v.min(0), 3)} a {np.round(v.max(0), 3)}"
            )
    else:
        from armas import monta as monta_arma, fotografa, nova, guarda

        id, d = importa(a[0])
        print('contrato cumprido:', ', '.join(d['piv']))
        guarda(id, d)
        if 'foto' in a:
            nova()
            L = Peca()
            [L.junta(p, T4(pivos.onde(d, k))) for k, p in monta_arma(id, d).items()]
            log(id, 'detalhe e jogo, em triângulos:', L.conta())
            fotografa(L, f'a_{id}.png')
