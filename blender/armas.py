# Refaz as armas no Blender a partir do que grava.py anotou das fichas do jogo (src/armas/fichas/): mesmas medidas e encaixes, peças usinadas de verdade.
#   python armas.py todas | rifle smg ...   assa em 2048 (out/arma_<id>*)        python armas.py miras       as miras acopláveis
#   python armas.py teste rifle             512 px, rápido                        python armas.py ver rifle   foto montada, sem assar
#   python armas.py blend rifle             out/arma_rifle.blend e .glb com a malha do jogo nos pivôs pivot_*, para abrir e conferir
from usinagem import *
import pivos

G = json.load(open(AQUI + 'armas.json'))
ARMAS = [i for i, d in G['arma'].items() if not d.get('maquina')]


def nova():
    limpa()
    M.clear()
    m_saidas.clear()
    kit.KL = 1.0


def monta(id, d=None):
    """{malha: Peca} de uma arma, cada peça com a origem no próprio pivô. Arma de malha importada já vem com a base pronta em out/base_<id>.pkl"""
    d = d or G['arma'][id]
    base = {}
    o = {}
    if d.get('base'):
        import importa

        base = importa.carrega(id)
    for k in sorted({*d['p'], *base}, key=lambda k: list(pivos.PECAS).index(k)):
        p = Peca(k)
        recs = d['p'].get(k, [])
        if k in base:
            p.junta(base[k])
        faz(p, recs)
        if k == 'body' and d.get('nome'):
            placa_nome(p, recs, d['nome'])
        o[k] = p
    return o


def lo3(nome, p):
    V_ = []
    F_ = []
    SL = []
    o = 0
    for v, f, m, l, b in p.L:
        V_.append(v)
        F_ += [tuple(i + o for i in q) for q in f]
        SL += [acertar(v, f, m)] * len(f)
        o += len(v)
    me = bpy.data.meshes.new(nome)
    me.from_pydata(np.concatenate(V_).tolist(), [], F_)
    ob = bpy.data.objects.new('lo_' + nome, me)
    bpy.context.scene.collection.objects.link(ob)
    acerta_ob(ob, SL)
    me = ob.data
    me.validate()
    t = ob.modifiers.new('t', 'TRIANGULATE')
    dg = bpy.context.evaluated_depsgraph_get()
    n = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.clear()
    ob.data = n
    suaviza(ob, 0.62)
    return ob


def assa_arma(id, partes, px, spp, so_malha=False):
    LO = {k: lo3(k, p) for k, p in partes.items() if p.L}
    log(id, {k: (p.conta()) for k, p in partes.items()}, 'jogo', sum(len(o.data.polygons) for o in LO.values()))
    uv(list(LO.values()), {k: 1 for k in LO}, None, 0.0018)
    R = {}
    for k, o in LO.items():
        me = o.data
        v0 = np.zeros(len(me.vertices) * 3)
        me.vertices.foreach_get('co', v0)
        lv = np.zeros(len(me.loops), int)
        me.loops.foreach_get('vertex_index', lv)
        u = np.zeros(len(me.loops) * 2)
        me.uv_layers.active.data.foreach_get('uv', u)
        R[k] = dict(v=v0.reshape(-1, 3)[lv], n=np.array([x.vector for x in me.corner_normals]), u=u.reshape(-1, 2))
    import pickle

    pickle.dump(R, open(OUT + f'arma_{id}.pkl', 'wb'))
    HI = []
    for i, k in enumerate(LO):
        h = para_blender(partes[k].H, 'hi_' + k)
        h.location = (i * 2, 0, 3)
        LO[k].location = (i * 2, 0, 3)
        HI.append(h)
    bake(HI, list(LO.values()), 'arma_' + id, px, px, ('cor', 'orm', 'normal', 'ao'), spp, 0.0032, 0.009, 0.05)
    log('pronta', id)


def inteira(id):
    """a arma montada numa peça só, em repouso"""
    L = Peca()
    d = G['arma'][id]
    [L.junta(p, T4(pivos.onde(d, k))) for k, p in monta(id).items()]
    return L


def fotografa(L, arq):
    para_blender(L.H, 'h')
    luzes(0.35)
    for l in list(bpy.data.objects):
        if l.type == 'LIGHT':
            q = V(*l.location) - V(0, 1.1, 0)
            l.location = V(0, 0, -0.2) + q * 0.3
            olha(l, l.location, (0, 0, -0.2))
            l.data.energy *= 0.12
            l.data.size *= 0.4
    foto(arq, (-0.85, 0.3, 0.42), (0, 0.0, -0.16), w=1100, h=620, lente=62, spp=40)


def hierarquia(id, d=None):
    """malha do jogo pendurada nos Empties pivot_*; devolve os nós"""
    d = d or G['arma'][id]
    N = pivos.nos(d)
    for k, p in monta(id, d).items():
        if p.L:
            o = para_blender(p.L, k)
            o.parent = N[pivos.PECAS[k]]
    return N


def guarda(id, d=None):
    nova()
    hierarquia(id, d)
    bpy.ops.wm.save_as_mainfile(filepath=OUT + f'arma_{id}.blend')
    bpy.ops.export_scene.gltf(filepath=OUT + f'arma_{id}.glb', export_yup=False, export_materials='PLACEHOLDER')
    log('guardada', id)


if __name__ == '__main__':
    a = sys.argv[1:]
    f = a.pop(0) if a and a[0] in ('ver', 'blend', 'teste') else ''
    ids = ARMAS if a == ['todas'] else a
    if f == 'ver':
        for id in ids:
            nova()
            L = inteira(id)
            log(id, L.conta())
            fotografa(L, f'a_{id}.png')
            log('foto', id)
    elif f == 'blend':
        [guarda(id) for id in ids]
    else:
        px, spp = (
            (512, dict(cor=1, orm=1, masc=1, normal=2, ao=4)) if f else (2048, dict(cor=2, orm=2, normal=3, ao=10))
        )
        for id in ids:
            nova()
            assa_arma(
                id, {k: faz(Peca(k), d['p']) for k, d in G['mira'].items()} if id == 'miras' else monta(id), px, spp
            )
