# Assa os modelos detalhados nas malhas do jogo e exporta: soldados (atlas 4096x2048) e mãos em primeira pessoa (2048).
import kit
from cabs6 import *
import equip, json, time, sys, struct
from mathutils.kdtree import KDTree

T0 = time.time()
OUT = AQUI + 'out/'
import os

os.makedirs(OUT, exist_ok=True)


def log(*a):
    print(round(time.time() - T0), *a, flush=True)


# ossos do MakeHuman -> ossos do jogo
GB = np.zeros((len(nomes), 13))
for i, b in enumerate(nomes):
    L_ = 6 if b.endswith('.L') else 3
    P_ = 11 if b.endswith('.L') else 9
    if b in ('root', 'spine05') or b.startswith('pelvis'):
        GB[i, 0] = 1
    elif b == 'spine04':
        GB[i, 0] = 0.4
        GB[i, 1] = 0.6
    elif b.startswith('upperleg'):
        GB[i, P_] = 1
    elif b.startswith(('lowerleg', 'foot', 'toe')):
        GB[i, P_ + 1] = 1
    elif b.startswith('upperarm'):
        GB[i, L_] = 1
    elif b.startswith('lowerarm'):
        GB[i, L_ + 1] = 1
    elif b.startswith(('wrist', 'finger', 'metacarpal')):
        GB[i, L_ + 2] = 1
    elif b == 'neck01':
        GB[i, 1] = 0.8
        GB[i, 2] = 0.2
    elif b == 'neck02':
        GB[i, 1] = 0.4
        GB[i, 2] = 0.6
    elif b.startswith(('spine', 'clavicle', 'shoulder', 'breast')):
        GB[i, 1] = 1
    else:
        GB[i, 2] = 1
WJ = W0 @ GB
bvx = np.unique(np.concatenate([np.array(q) for g in ('body', 'helper-tights') for q in faces_de(g)]))
kd = KDTree(len(bvx))
[kd.insert(HV[a], i) for i, a in enumerate(bvx)]
kd.balance()


def auto(v, permit=None, k=14, s=0.03):
    W = np.zeros((len(v), 13))
    for i, p in enumerate(v):
        for q, ix, d in kd.find_n(p, k):
            W[i] += WJ[bvx[ix]] * math.exp(-((d / s) ** 2)) + 1e-9 * WJ[bvx[ix]]
    if permit is not None:
        m = np.zeros(13)
        m[list(permit)] = 1
        W = W * m
        W[W.sum(1) < 1e-12, permit[0]] = 1
    return W / W.sum(1, keepdims=True)


def pesos(mod, mat, osso, v, nf):
    if mod.startswith('cab') and mat.startswith(
        'pele'
    ):  # do queixo para cima a pele acompanha a cabeça por inteiro, junto com as placas
        W = auto(v, (1, 2))
        y0 = 1.482 + 0.055 * np.clip((v[:, 2] + 0.10) / 0.08, 0, 1)
        t = np.clip((v[:, 1] - y0 + 0.032) / 0.032, 0, 1)
        t = t * t * (3 - 2 * t)
        W[:, 2] = np.maximum(W[:, 2], t)
        W[:, 1] = 1 - W[:, 2]
        return W
    if mod.startswith('cab'):
        return (
            auto(v, (1, 2))
            if mat.startswith('pele') or mat == 'time' and len(v) > 60 and v[:, 1].mean() < j('head')[1] - 0.03
            else None
        )
    if mod in ('tronco', 'calca') and mat in ('time', 'linho', 'calca') and nf > 60:
        return auto(v, (0, 1, 3, 6, 9, 11), s=0.045)
    if mod == 'bracoH' and mat == 'linho':
        return auto(v, (1, 3))
    if mod == 'bracoH' and mat.startswith('pele'):
        return auto(v, (3, 4))
    if mod in ('bota', 'pernaM') and mat == 'calca':
        return auto(v, (9, 10, 0) if mod == 'bota' else (9, 0), s=0.045)
    if mod == 'kit_welder' and mat == 'couro_c':
        return auto(v, (1, 0, 9, 11), s=0.06)
    return None


def une_lo(nome, p, L, alvo=None):
    """uma malha com ossos por vértice, já reduzida ao orçamento"""
    V_ = []
    F_ = []
    W = []
    o = 0
    for v, f, m, l, b in L:
        w = pesos(nome, m, b, v, len(f))
        if w is None:
            w = np.zeros((len(v), 13))
            w[:, b] = 1
        V_.append(v)
        F_ += [tuple(i + o for i in q) for q in f]
        W.append(w)
        o += len(v)
    v = np.concatenate(V_)
    W = np.concatenate(W)
    me = bpy.data.meshes.new(nome)
    me.from_pydata(v.tolist(), [], F_)
    ob = bpy.data.objects.new('lo_' + nome, me)
    bpy.context.scene.collection.objects.link(ob)
    SL = []
    for q in L:
        SL += [acertar(q[0], q[1], q[2])] * len(q[1])
    sel([ob], ob)
    acerta_ob(ob, SL)
    me.validate()
    gs = [ob.vertex_groups.new(name=str(b)) for b in range(13)]
    for b in range(13):
        for w in np.unique(np.round(W[:, b], 2)):
            if w > 0:
                gs[b].add([int(i) for i in np.where(np.round(W[:, b], 2) == w)[0]], float(w), 'REPLACE')
    T = sum(len(q) - 2 for q in F_)
    t = ob.modifiers.new('t', 'TRIANGULATE')
    if alvo and T > alvo:
        k = ob.modifiers.new('d', 'DECIMATE')
        k.ratio = alvo / T
    n = bpy.data.meshes.new_from_object(
        ob.evaluated_get(bpy.context.evaluated_depsgraph_get()),
        preserve_all_data_layers=True,
        depsgraph=bpy.context.evaluated_depsgraph_get(),
    )
    ob.modifiers.clear()
    ob.data = n
    n.materials.clear()
    return ob


FIXO = ('olho', 'pelo')


def lo_obj(nome, p, alvo, fixo=FIXO):
    """malha do jogo: reduz cada família de material por conta própria e junta tudo, guardando a família de cada face"""
    C = {}
    for i, q in enumerate(p.L):
        C.setdefault(p.gL.get(i) or classe(q[2]), []).append(q)
    T = {c: sum(len(f) - 2 for q in L for f in q[1]) for c, L in C.items()}
    fx = sum(T[c] for c in C if c in fixo)
    r = min(1, max(0.1, (alvo - fx) / max(1, sum(T.values()) - fx)))
    obs = []
    p.cls = sorted(C)
    for c in p.cls:
        o = une_lo(nome, p, C[c], None if c in fixo or r == 1 else T[c] * r)
        a = o.data.attributes.new('cl', 'INT', 'FACE')
        a.data.foreach_set('value', [p.cls.index(c)] * len(o.data.polygons))
        obs.append(o)
    sel(obs, obs[0])
    if len(obs) > 1:
        bpy.ops.object.join()
    o = obs[0]
    o.name = 'lo_' + nome
    log(nome, 'jogo', T, '->', len(o.data.polygons))
    return o


def detalhes(nome, p, marcos=None):
    """malhas detalhadas, uma por família de material"""
    # cada detalhe vai para a família da peça mais próxima
    kd = []
    for c in p.cls:
        q = [x for i, x in enumerate(p.L) if (p.gL.get(i) or classe(x[2])) == c]
        v_ = np.concatenate([x[0] for x in q])
        f_ = []
        o = 0
        for x in q:
            f_ += [tuple(i + o for i in t) for t in x[1]]
            o += len(x[0])
        kd.append(BVHTree.FromPolygons(v_.tolist(), f_))
    bx = lambda v: np.r_[v.min(0), v.max(0)]
    LB = {}
    for i, x in enumerate(p.L):
        LB.setdefault(x[2], []).append((bx(x[0]), p.gL.get(i) or classe(x[2])))
    G = {c: [] for c in p.cls}
    for i, x in enumerate(p.H):
        if i in p.gH:
            for c in p.gH[i] if isinstance(p.gH[i], tuple) else (p.gH[i],):
                if c in G:
                    G[c].append(x)
            continue
        b = bx(x[0])
        t = max(0.004, 0.12 * np.linalg.norm(b[3:] - b[:3]))
        d = [(abs(b - y).max(), c) for y, c in LB.get(x[2], [])]
        if d and min(d)[0] < t:
            G[min(d)[1]].append(x)
            continue
        am = x[0][:: max(1, len(x[0]) // 24)]
        G[p.cls[int(np.argmin([np.mean([k.find_nearest(Vector(q))[3] for q in am]) for k in kd]))]].append(x)
    return {c: para_blender(G[c], f'hi_{nome}_{c}', marcos=marcos) for c in p.cls if G[c]}


def avesso(nome, p, lo, hi, corrige=True):
    """chapas abertas podem sair viradas para dentro: compara cada ilha da malha do jogo com a peça detalhada e vira as erradas"""
    import bmesh

    b = bmesh.new()
    b.from_mesh(lo.data)
    b.faces.ensure_lookup_table()
    cl = b.faces.layers.int['cl']
    T = {}
    ruins = []
    visto = set()
    for c, o in hi.items():
        q = bmesh.new()
        q.from_mesh(o.data)
        T[c] = BVHTree.FromBMesh(q)
        q.free()
    for f0 in b.faces:
        if f0.index in visto:
            continue
        pilha = [f0]
        visto.add(f0.index)
        L = []
        while pilha:
            f = pilha.pop()
            L.append(f)
            for e in f.edges:
                for g in e.link_faces:
                    if g.index not in visto:
                        visto.add(g.index)
                        pilha.append(g)
        t = T.get(p.cls[f0[cl]])
        s_ = 0
        A_ = 0
        if not t:
            continue
        for f in L:
            c = f.calc_center_median()
            a = f.calc_area()
            q = t.find_nearest(c, 0.012)
            A_ += a
            s_ += 0 if not q[0] else a * max(-1, min(1, 2.5 * q[1].dot(f.normal)))
        if len(L) > 24 and A_ > 0 and s_ < -0.3 * A_:
            ruins += L
            log(
                'avesso',
                nome,
                p.cls[f0[cl]],
                len(L),
                'faces',
                [round(x, 3) for x in f0.calc_center_median()],
                round(s_ / A_, 2),
            )
    if corrige and ruins:
        bmesh.ops.reverse_faces(b, faces=ruins)
        b.to_mesh(lo.data)
        lo.data.update()
    b.free()
    return len(ruins)


def separa(nome, p, lo, pos, hi, passo_=2.2):
    """afasta as famílias umas das outras para assar: devolve (detalhadas, oclusoras, malha do jogo separada)"""
    n = len(p.cls)
    me = lo.data.copy()
    cl = np.zeros(len(me.polygons), int)
    me.attributes['cl'].data.foreach_get('value', cl)
    co = np.zeros(len(me.vertices) * 3)
    me.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    vc = np.zeros(len(co), int)
    lv = np.zeros(len(me.loops), int)
    me.loops.foreach_get('vertex_index', lv)
    vc[lv] = np.repeat(cl, 3)
    O = lambda k: np.array(pos) + V(0, 0, k * passo_)
    co = co + np.array([O(k) for k in range(n)])[vc]
    me.vertices.foreach_set('co', co.ravel())
    me.update()
    L = bpy.data.objects.new('sep_' + nome, me)
    bpy.context.scene.collection.objects.link(L)
    H = []
    OC = []
    for k, c in enumerate(p.cls):
        if c not in hi:
            continue
        h = hi[c]
        h.location = O(k)
        H.append(h)
        for m in range(n):
            if m != k:
                q = bpy.data.objects.new('oc', h.data)
                q.location = O(m)
                bpy.context.scene.collection.objects.link(q)
                OC.append(q)
    return H, OC, L


def sel(L, ativo):
    for o in list(bpy.data.objects):
        if o.name in bpy.context.view_layer.objects:
            o.select_set(False)
    for o in L:
        o.select_set(True)
    bpy.context.view_layer.objects.active = ativo


def uv(obs, esc, metade=None, margem=0.0016, cls=None):
    """projeta, iguala a escala por área, aplica peso por módulo e empacota"""
    for o in obs:
        sel([o], o)
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(
            angle_limit=math.radians(70), island_margin=0, area_weight=0, correct_aspect=False, scale_to_bounds=False
        )
        bpy.ops.object.mode_set(mode='OBJECT')
    sel(obs, obs[0])
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in obs:
        l = o.data.uv_layers.active.data
        a = np.zeros(len(l) * 2)
        l.foreach_get('uv', a)
        a = a.reshape(-1, 2) * esc[o.name[3:]]
        if cls and o.name[3:].startswith('cab'):
            f = np.zeros(len(o.data.polygons), int)
            o.data.attributes['cl'].data.foreach_get('value', f)
            e_ = np.array([ESCF.get(c, 1) for c in cls[o.name[3:]].cls])
            a *= np.repeat(e_[f], 3)[:, None]
        l.foreach_set('uv', a.ravel())
    sel(obs, obs[0])
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=margem, shape_method='CONCAVE')
    bpy.ops.object.mode_set(mode='OBJECT')
    t = 0
    for o in obs:
        l = o.data.uv_layers.active.data
        a = np.zeros(len(l) * 2)
        l.foreach_get('uv', a)
        a = a.reshape(-1, 2)
        q = a.reshape(-1, 3, 2)
        e1 = q[:, 1] - q[:, 0]
        e2 = q[:, 2] - q[:, 0]
        t += abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]).sum() / 2
        if metade is not None:
            a[:, 0] = a[:, 0] * 0.5 + metade * 0.5
        l.foreach_set('uv', a.ravel())
    log('ocupação do atlas', round(t, 3))


def bake(hi, lo, nome, w, h, passos, spp, cage=0.007, raio=0.022, dao=0.22):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.use_denoising = False
    s.cycles.max_bounces = 0
    s.cycles.use_adaptive_sampling = False
    s.world = bpy.data.worlds.new('w') if not s.world else s.world
    s.world.light_settings.distance = dao
    im = bpy.data.images.new('alvo', w, h, float_buffer=True)
    im.colorspace_settings.name = 'Non-Color'
    ms = bpy.data.materials.new('alvo')
    ms.use_nodes = True
    n = ms.node_tree.nodes.new('ShaderNodeTexImage')
    n.image = im
    ms.node_tree.nodes.active = n
    for o in lo:
        o.data.materials.clear()
        o.data.materials.append(ms)
    b = s.render.bake
    b.use_selected_to_active = True
    b.cage_extrusion = 0.007
    b.max_ray_distance = 0.022
    b.margin = 2  # o vão entre as ilhas tem 3 pontos: margem maior pinta a borda do vizinho
    b.margin_type = 'EXTEND'
    b.use_clear = False
    for ps in passos:
        passo(ps)
        s.cycles.samples = spp[ps]
        im.pixels.foreach_set(np.zeros(w * h * 4, np.float32) + (0.5 if ps == 'normal' else 0))
        t = time.time()
        tudo = [y for x in hi for y in (x[0] + x[1] if isinstance(x, tuple) else [x])] + lo
        for k, (H, L) in enumerate(zip(hi, lo)):
            H, OC = H if isinstance(H, tuple) else ([H], [])
            vis = set(H + OC + [L])
            for q in tudo:
                q.hide_render = q not in vis
            sel(H + [L], L)
            bpy.ops.object.bake(
                type={'normal': 'NORMAL', 'ao': 'AO'}.get(ps, 'EMIT'),
                use_selected_to_active=True,
                cage_extrusion=cage,
                max_ray_distance=raio,
                margin=2,
                use_clear=False,
            )
        a = np.zeros(w * h * 4, np.float32)
        im.pixels.foreach_get(a)
        np.save(OUT + f'{nome}_{ps}.npy', a.reshape(h, w, 4)[::-1, :, :3].astype(np.float16))
        log('assado', nome, ps, round(time.time() - t), 's')


def exporta(obs, arq, extra=None, far=None):
    """posições, normais, uv, ossos (até 4) por módulo"""
    R = {}
    for o in obs:
        me = o.data
        nm = o.name[3:]
        N = len(me.polygons)
        v = np.zeros(len(me.vertices) * 3)
        me.vertices.foreach_get('co', v)
        v = v.reshape(-1, 3)
        lv = np.zeros(len(me.loops), int)
        me.loops.foreach_get('vertex_index', lv)
        u = np.zeros(len(me.loops) * 2)
        me.uv_layers.active.data.foreach_get('uv', u)
        u = u.reshape(-1, 2)
        cn = np.array([x.vector for x in me.corner_normals])
        W = np.zeros((len(v), 13))
        for i, x in enumerate(me.vertices):
            for g in x.groups:
                W[i, g.group] = g.weight
        R[nm] = dict(v=v[lv], n=cn, u=u, w=W[lv] / np.maximum(W[lv].sum(1, keepdims=True), 1e-6), vi=lv)
    import pickle

    pickle.dump(R, open(OUT + arq, 'wb'))


def suaviza(ob, a=0.7):
    sel([ob], ob)
    bpy.ops.object.shade_smooth_by_angle(angle=a)


ORC = dict(tronco=7600, caldeira=1900, calca=700, bracoH=1500, maoH=1300, bracoM=5600, bota=2000, pernaM=4400)
ESC = dict(tronco=1, caldeira=0.95, calca=0.7, bracoH=1.05, maoH=1.35, bracoM=1.15, bota=0.9, pernaM=1.05)
for n in SEIS:
    ORC['cab_' + n] = 9900
    ESC['cab_' + n] = 1.7
    ORC['kit_' + n] = 3200
    ESC['kit_' + n] = 0.92
ESC['kit_top'] = 0.72
# dentro da cabeça: olhos e pele ganham mais pontos de textura que o chapéu
ESCF = dict(olho=2.6, pele=1.42, pelo=1.15, pano=0.72, metal=0.95, couro=0.9, time=0.85, couro_t=0.8)


def monta_mods(quais=None):
    mods = {}
    marcos = {}

    def mod(n, fn):
        if quais and n not in quais:
            return
        p = Peca(n)
        r = fn(p)
        p = r if isinstance(r, Peca) and r is not p and not p.L else p
        p.nome = n
        mods[n] = p
        log(n, p.conta())
        return p

    mod('tronco', lambda p: tronco())
    mod('caldeira', lambda p: caldeira())
    mod('calca', lambda p: calca())
    mod('bracoH', bracoH)
    mod('maoH', lambda p: monta_mao())
    mod('bracoM', lambda p: monta_mec_braco())
    mod('bota', lambda p: (bota(p), joelheira(p)))
    mod('pernaM', lambda p: monta_perna_mec())
    for n in SEIS:

        def f(p, n=n):
            p.osso = 2
            h = SEIS[n](p)
            marcos['cab_' + n] = h.M

        mod('cab_' + n, f)
    for n in SEIS:
        mod('kit_' + n, equip.EQ[n])
    return mods, marcos


def confere(mods, marcos, LO):
    """cria as malhas detalhadas e vira as chapas do jogo que saíram do avesso"""
    DT = {n: detalhes(n, p, marcos.get(n)) for n, p in mods.items()}
    for n, p in mods.items():
        avesso(n, p, LO[n], DT[n])
    return DT


def pares(mods, LO, DT):
    """arruma as famílias em fila para assar"""
    HI = []
    SE = []
    for i, (n, p) in enumerate(mods.items()):
        h, oc, l = separa(n, p, LO[n], (i * 3.0, 0, 3), DT[n])
        HI.append((h, oc))
        SE.append(l)
    return HI, SE


if __name__ == '__main__':
    limpa()
    M.clear()
    m_saidas.clear()
    kit.KL = 0.72
    teste = 'teste' in sys.argv
    mods, marcos = monta_mods()
    LO = {n: lo_obj(n, p, ORC[n]) for n, p in mods.items()}
    A = [n for n in mods if not n.startswith(('cab', 'kit'))]
    B = [n for n in mods if n not in A]
    for o in LO.values():
        suaviza(o)
    uv([LO[n] for n in A], ESC, 0, cls=mods)
    uv([LO[n] for n in B], ESC, 1, cls=mods)
    DT = confere(mods, marcos, LO)
    exporta(list(LO.values()), 'soldados.pkl')
    # versão de longe
    FA = []
    for n, o in LO.items():
        q = o.copy()
        q.data = o.data.copy()
        q.name = 'lo_' + n + '~'
        bpy.context.scene.collection.objects.link(q)
        k = q.modifiers.new('d', 'DECIMATE')
        k.ratio = 0.24 if n != 'calca' else 0.4
        b_ = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get())
        while True:  # nas cabeças, as fitas do chapéu ficam a 1,5 mm umas das outras e se atravessam quando a malha encolhe demais: afrouxa até caberem
            dg = bpy.context.evaluated_depsgraph_get()
            me = bpy.data.meshes.new_from_object(q.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
            fi = [i for i, c in enumerate(mods[n].cls) if c in ('couro', 'time')]
            cl = np.zeros(len(me.polygons), int)
            me.attributes['cl'].data.foreach_get('value', cl)
            ds = max(
                [b_.find_nearest(me.vertices[i].co)[3] for f in me.polygons if cl[f.index] in fi for i in f.vertices]
                or [0]
            )
            if ds < 0.0016 or k.ratio > 0.36 or not n.startswith('cab'):
                break
            k.ratio *= 1.12
        log('longe', n, round(k.ratio, 2), len(me.polygons), round(ds * 1000, 1), 'mm')
        q.modifiers.clear()
        q.data = me
        suaviza(q, 1.2)
        FA.append(q)
    exporta(FA, 'soldados_longe.pkl')
    log('longe', sum(len(o.data.polygons) for o in FA))
    [bpy.data.objects.remove(o) for o in FA]
    if 'malha' in sys.argv:
        sys.exit()
    # so=cab_top,tronco assa só esses módulos em parte_*.npy (mesmo atlas); depois: python3 empacota.py junta cab_top tronco
    so = [a[3:].split(',') for a in sys.argv if a.startswith('so=')]
    so = so[0] if so else None
    if so:
        [bpy.data.objects.remove(x) for n in mods if n not in so for x in DT[n].values()]
        mods = {n: p for n, p in mods.items() if n in so}
    HI, SE = pares(mods, LO, DT)
    w, h = (2048, 1024) if teste else (4096, 2048)
    bake(
        HI,
        SE,
        'parte' if so else 'soldados',
        w,
        h,
        (
            [a[7:].split(',') for a in sys.argv if a.startswith('passos=')]
            or [['normal', 'ao'] if teste else ['cor', 'orm', 'masc', 'normal', 'ao']]
        )[0],
        dict(
            cor=1 if teste else 3,
            orm=1 if teste else 2,
            masc=1 if teste else 2,
            normal=1 if teste else 4,
            ao=4 if teste else 10,
        ),
    )
    log('fim')
