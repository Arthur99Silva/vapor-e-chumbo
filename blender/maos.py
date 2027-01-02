# Mãos e antebraços em primeira pessoa: direita de carne com luva e manga, esquerda mecânica.
from assa import *


def ante_h(p):
    """antebraço direito ao longo de +z a partir do punho: pele, braçadeira e manga arregaçada"""
    v0, J0 = humano(musculo=0.8, peso=0.5, escala=0.975)
    w0 = J0[cabeca('wrist.R')]
    e0 = J0[cabeca('lowerarm01.R')]
    z = norm(e0 - w0)
    F = lambda i: J0[cabeca(f'finger{i}-1.R')]
    lat = norm(F(2) - F(5))
    y = norm(lat - z * (lat @ z))
    x = np.cross(y, z)
    R = np.stack([x, y, z], 1)
    nm = lambda q: sum(
        W0[list(q)][:, i].mean()
        for i, b in enumerate(nomes)
        if b.endswith('.R') and b.startswith(('lowerarm', 'upperarm02'))
    )
    f = [q for q in faces_de('body') if nm(q) > 0.4]
    v, f, _ = sub(v0, f)
    v = (v - w0) @ R * V(1.02, 1.02, 1.12)
    p.malha(subdiv(v, f, 2), subdiv(v, f, 1), 'pele4')
    S = Sup((v, f))
    L = [S.volta((0, 0, t), (0, 0, 1), N=28, of=0.003, R=0.12, ref=(1, 0, 0)) for t in np.linspace(0.018, 0.155, 7)]

    def br(h):
        k = [0, 1, 2, 3, 4, 5, 6]
        v = []
        for i in k:
            v += list(L[i][0] + L[i][1] * (0.004 if 0 < i < 6 else 0.0015))
        return v, grade(len(k), len(L[0][0]), cv=True)

    p.par(br, 'couro_e')
    for i in (1, 3, 5):
        P, Q = L[i]
        p.fita(P + Q * 0.004, Q, 0.014, 0.0028, 'couro', n=(4, 2), fechada=True)
        k = 20
        fivela(p, P[k] + Q[k] * 0.0085, Q[k], P[k + 1] - P[k], 0.0135)
    # placa de latão no dorso com parafusos
    q, n = S.raio((0.2, 0.0, 0.088), (-1, 0, 0))
    p.push(q + n * 0.0065, np.stack([np.cross(V(0, 1, 0) - n * n[1], n), norm(V(0, 1, 0) - n * n[1]), n], 1))
    p.placa(
        [
            (-0.045, -0.012),
            (-0.03, -0.02),
            (0.035, -0.02),
            (0.05, -0.01),
            (0.05, 0.01),
            (0.035, 0.02),
            (-0.03, 0.02),
            (-0.045, 0.012),
        ],
        0.004,
        'latao',
        b=0.0012,
        cantos=0.004,
    )
    p.eng(0.012, 11, 0.004, 'cobre', (0.004, 0, 0.0035), furo=0.35)
    p.sext((0.004, 0, 0.005), (0, 0, 1), 0.0042)
    [p.paraf((x, y, 0.002), (0, 0, 1), 0.0024, g=x * 90) for x, y in ((-0.032, 0), (0.034, 0.012), (0.034, -0.012))]
    p.pop()
    # manga de linho arregaçada em dobras
    A = [S.volta((0, 0, t), (0, 0, 1), N=30, of=0.004, R=0.14) for t in (0.205, 0.225, 0.25, 0.275)]

    def manga_(h):
        N = 60 if h else 22
        zs = [
            (0.200, 0.0045),
            (0.197, 0.010),
            (0.204, 0.0145),
            (0.224, 0.0145),
            (0.229, 0.0105),
            (0.226, 0.0085),
            (0.232, 0.0095),
            (0.255, 0.0135),
            (0.262, 0.0165),
            (0.268, 0.0135),
            (0.30, 0.013),
            (0.36, 0.016),
            (0.47, 0.024),
            (0.60, 0.030),
        ]
        v = []
        for z, o in (
            zs
            if not h
            else [
                (
                    np.interp(t, np.arange(len(zs)), [a for a, _ in zs]),
                    np.interp(t, np.arange(len(zs)), [b for _, b in zs]),
                )
                for t in np.linspace(0, len(zs) - 1, 90)
            ]
        ):
            for i in range(N):
                a = TAU * i / N
                P, Q = A[min(3, max(0, int((z - 0.2) / 0.025)))]
                r = np.linalg.norm(P[:, :2] - P[:, :2].mean(0), axis=1).mean()
                c = P[:, :2].mean(0) * (1 - min(1, max(0, (z - 0.27) / 0.2)))
                w = (
                    (
                        0.0022 * sin(a * 5 + z * 90)
                        + 0.0016 * sin(a * 9 - z * 140 + 1)
                        + 0.003 * sin(z * 70 + 2 * sin(a * 2))
                    )
                    * min(1, max(0, (z - 0.235) / 0.05))
                    if h
                    else 0
                )
                v.append((c[0] + (r + o + w) * cos(a), c[1] + (r + o + w) * sin(a), z))
        return v, grade(len(v) // N, N, cv=True)

    p.par(manga_, 'linho')


def ante_m(p):
    """antebraço esquerdo mecânico (construído como direito e espelhado no jogo)"""
    L_ = mec.FA
    p.push((0, 0, L_ + 0.004), rx(pi / 2))
    mec.antebraco(p)
    mec.cotovelo(p)
    p.push((0, 0.0, 0), rx(0.35))
    mec.braco_sup_fp(p) if hasattr(mec, 'braco_sup_fp') else None
    p.pop()
    p.pop()
    p.push((0, 0, L_ + 0.03))
    p.rev(
        [(0.02, 0), (0.05, 0.0), (0.058, 0.02), (0.062, 0.12), (0.07, 0.36), (0.02, 0.36)],
        'time',
        ax='z',
        seg=(60, 22),
        b=0.006,
    )
    p.rev([(0.05, -0.006), (0.0605, -0.004), (0.0605, 0.016), (0.055, 0.018)], 'couro_e', ax='z', seg=(60, 22))
    p.pop()


# Formas que o jogo mistura sobre a mão fechada. Um valor por dedo: 1 fechado, 0 esticado (polegar, indicador, médio, anelar, mínimo).
FORMAS = [
    ('aberta', (0, 0, 0, 0, 0)),
    ('indicador', (1, 0.1, 1, 1, 1)),
    ('pinca', (0.78, 0.6, 0.66, 1, 1.04)),
    ('concha', (0.3, 0.46, 0.5, 0.54, 0.58)),
]
if __name__ == '__main__':
    teste = 'teste' in sys.argv
    limpa()
    M.clear()
    m_saidas.clear()
    kit.KL = 1.7
    mods = {}
    for n, fn in (
        ('mD', lambda p, f=1: maoH(p, 'pele4', f)),
        ('mE', lambda p, f=1: mec.mao_mec(p, f)),
        ('aD', ante_h),
        ('aE', ante_m),
    ):
        p = Peca(n)
        fn(p)
        mods[n] = p
        log(n, p.conta())
    formas = {}
    for n, fn in (('mD', lambda p, f: maoH(p, 'pele4', f)), ('mE', mec.mao_mec)):
        for _, f in FORMAS:
            p = Peca(n)
            fn(p, dict(zip(range(1, 6), f)))
            formas.setdefault(n, []).append(np.concatenate([q[0] for q in p.L]))

    def lo2(nome, p):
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
        t = ob.modifiers.new('t', 'TRIANGULATE')
        dg = bpy.context.evaluated_depsgraph_get()
        n = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
        ob.modifiers.clear()
        ob.data = n
        suaviza(ob)
        return ob

    LO = {n: lo2(n, p) for n, p in mods.items()}
    esc = dict(mD=1.5, mE=1.35, aD=0.9, aE=0.9)
    uv(list(LO.values()), esc, None, 0.0022)
    R = {}
    for n, o in LO.items():

        def dados(v):
            me = o.data
            me.vertices.foreach_set('co', v.ravel())
            me.update()
            lv = np.zeros(len(me.loops), int)
            me.loops.foreach_get('vertex_index', lv)
            u = np.zeros(len(me.loops) * 2)
            me.uv_layers.active.data.foreach_get('uv', u)
            return v[lv], np.array([x.vector for x in me.corner_normals]), u.reshape(-1, 2)

        v0 = np.zeros(len(o.data.vertices) * 3)
        o.data.vertices.foreach_get('co', v0)
        v0 = v0.reshape(-1, 3)
        fs = []
        for a in formas.get(n, []):
            assert a.shape == v0.shape, (a.shape, v0.shape)
            fs.append(dados(a)[:2])
        v, nn, u = dados(v0)
        R[n] = dict(v=v, n=nn, u=u, formas=fs)
        log(n, len(o.data.polygons))
    import pickle

    pickle.dump(R, open(OUT + 'maos.pkl', 'wb'))
    HI = []
    for i, (n, p) in enumerate(mods.items()):
        h = para_blender(p.H, 'hi_' + n)
        h.location = (i * 2, 0, 3)
        LO[n].location = (i * 2, 0, 3)
        HI.append(h)
    w = 512 if teste else 2048
    bake(
        HI,
        list(LO.values()),
        'maos',
        w,
        w,
        ('cor', 'orm', 'masc', 'normal', 'ao'),
        dict(
            cor=1 if teste else 4,
            orm=1 if teste else 3,
            masc=1 if teste else 2,
            normal=1 if teste else 4,
            ao=4 if teste else 16,
        ),
        dao=0.07,
    )
    log('fim')
    if teste:
        passo('ver')
        luzes(0.5)
