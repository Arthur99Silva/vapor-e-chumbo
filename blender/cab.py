# Cabeças: rosto humano de verdade com implantes, cabelo em mechas esculpidas e o chapéu de cada classe.
from corpo import *


def recorta(v, f, phi):
    """mantém phi>0, cortando as faces na linha phi=0; devolve malha e as bordas novas em ordem"""
    d = np.array([phi(p) for p in v])
    V2 = []
    mp = {}
    F = []
    cut = []

    def ad(k, p):
        if k not in mp:
            mp[k] = len(V2)
            V2.append(p)
        return mp[k]

    for q in f:
        o = []
        c = []
        for i in range(len(q)):
            a, b = q[i], q[(i + 1) % len(q)]
            if d[a] > 0:
                o.append(ad(a, v[a]))
            if (d[a] > 0) != (d[b] > 0):
                t = d[a] / (d[a] - d[b])
                k = ad((min(a, b), max(a, b)), v[a] + (v[b] - v[a]) * t)
                o.append(k)
                c.append(k)
        if 2 < len(o) < 5:
            F.append(tuple(o))
        elif len(o) > 4:
            F += [(o[0], o[i], o[i + 1]) for i in range(1, len(o) - 1)]
        if len(c) == 2:
            cut.append(c)
    return np.array(V2), F


def bordas(f):
    E = {}
    for q in f:
        for i in range(len(q)):
            E[(q[i], q[(i + 1) % len(q)])] = 1
    nx = {a: b for a, b in E if (b, a) not in E}
    L = []
    while nx:
        a = next(iter(nx))
        l = [a]
        while a in nx:
            a = nx.pop(a)
            l.append(a)
        L.append(l)
    return L


def reamostra(P, passo, fechado):
    P = np.asarray(P)
    if fechado:
        P = np.concatenate([P, P[:1]])
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    n = max(4, int(L[-1] / passo))
    t = np.linspace(0, L[-1], n + (0 if fechado else 1), endpoint=not fechado)
    return np.stack([np.interp(t, L, P[:, k]) for k in range(3)], 1), L[-1]


def chapa(
    p,
    v,
    f,
    phi,
    of=0.003,
    esp=0.003,
    mat='latao',
    friso=0.0018,
    mf='latao_v',
    reb=0.012,
    rr=0.0017,
    mr='aco',
    liso=2,
    sdiv=1,
    lo=500,
    rec_reb=0.0055,
):
    """placa que veste a anatomia: copia a pele onde phi>0, afasta, alisa e acaba com friso e rebites"""
    a, b = subdiv(v, f, sdiv) if sdiv else (v, f)
    a = a + normais(a, b) * of
    a = alisa(a, b, liso, 0.5)
    c, g = recorta(a, b, phi)
    n = normais(c, g)
    B = bordas(g)
    m = bpy.data.meshes.new('t')
    m.from_pydata(c.tolist(), [], g)
    m.update()
    o = bpy.data.objects.new('t', m)
    bpy.context.scene.collection.objects.link(o)
    k = o.modifiers.new('d', 'DECIMATE')
    T = sum(len(q) - 2 for q in g)
    k.ratio = min(1, lo / T)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    lv = np.array([x.co for x in e.vertices])
    lf = [tuple(q.vertices) for q in e.polygons]
    bpy.data.objects.remove(o)
    o2 = len(c)
    F = list(g) + [tuple(i + o2 for i in q[::-1]) for q in g]
    for l in B:
        for x, y in zip(l, l[1:]):
            F.append((y, x, x + o2, y + o2))
    p.malha((np.concatenate([c, c - n * esp]), F), (lv, lf), mat)
    S = Sup((c, g))
    for l in B:
        fe = l[0] == l[-1]
        P, L = reamostra(c[l[:-1] if fe else l], 0.005, fe)
        if L < 0.03:
            continue
        for _ in range(2):
            P = (
                (np.roll(P, 1, 0) + 2 * P + np.roll(P, -1, 0)) / 4
                if fe
                else np.concatenate([P[:1], (P[:-2] + 2 * P[1:-1] + P[2:]) / 4, P[-1:]])
            )
        if friso:
            p.tubo(P[::2] if len(P) > 16 else P, friso, mf, n=(3, 1), seg=(10, 4), fechado=fe)
        if reb:
            Q, _ = reamostra(P, reb, fe)
            cen = c.mean(0)
            for i, q in enumerate(Q):
                t = norm(Q[(i + 1) % len(Q)] - Q[i - 1])
                w, nn = S.perto(q)
                d = norm(np.cross(nn, t))
                for sg in (1, -1):
                    r = q + d * sg * rec_reb
                    if phi(r - nn * of) > 0:
                        w, nn = S.perto(r)
                        p.rebite(w, nn, rr, mr)
                        break
    return S


def mecha(P, Nn, w, e, mat, out, n=7, torc=0):
    """mecha de cabelo: tira afilada com seção ovalada"""
    C = curva(P, 4)
    K = len(C)
    tg = norm(np.gradient(C, axis=0))
    Q = np.array(
        [np.interp(np.linspace(0, 1, K), np.linspace(0, 1, len(Nn)), np.asarray(Nn)[:, k]) for k in range(3)]
    ).T
    Q = norm(Q - tg * (Q * tg).sum(1, keepdims=True))
    B = np.cross(tg, Q)
    v = []
    for i in range(K):
        t = i / (K - 1)
        s = min(1, (t + 0.12) * 3) * (1 - t**2.2) ** 0.75 + 0.03
        for j in range(n):
            a = TAU * j / n
            v.append(C[i] + B[i] * cos(a) * w * s + Q[i] * sin(a) * e * s)
    out.append((np.array(v), [f[::-1] for f in grade(K, n, cv=True)]))


def junta_v(L):
    V_ = []
    F_ = []
    o = 0
    for v, f in L:
        V_.append(v)
        F_ += [tuple(i + o for i in q) for q in f]
        o += len(v)
    return np.concatenate(V_), F_


def funde(v, f, voxel, tris, infl=0, alis=3):
    m = bpy.data.meshes.new('t')
    m.from_pydata(v.tolist(), [], f)
    o = bpy.data.objects.new('t', m)
    bpy.context.scene.collection.objects.link(o)
    r = o.modifiers.new('r', 'REMESH')
    r.mode = 'VOXEL'
    r.voxel_size = voxel
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    a = np.array([x.co for x in e.vertices])
    g = [tuple(q.vertices) for q in e.polygons]
    bpy.data.objects.remove(o)
    a = alisa(a, g, alis, 0.5)
    a = a + normais(a, g) * infl
    m = bpy.data.meshes.new('t')
    m.from_pydata(a.tolist(), [], g)
    o = bpy.data.objects.new('t', m)
    bpy.context.scene.collection.objects.link(o)
    k = o.modifiers.new('d', 'DECIMATE')
    k.ratio = min(1, tris / (2 * len(g)))
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    lv = np.array([x.co for x in e.vertices])
    lf = [tuple(q.vertices) for q in e.polygons]
    bpy.data.objects.remove(o)
    return lv, lf


def pelos(p, L, mat, tris, voxel=0.0028, infl=0.0004):
    if not L:
        return
    v, f = junta_v(L)
    p.malha((v, f), funde(v, f, voxel, tris, infl), mat)


class Cab:
    def __init__(s, **k):
        v, J_ = humano(escala=0.975, **k)
        d = j('head') - J_[cabeca('head')]
        v = v + d
        s.J = {a: b + d for a, b in J_.items()}
        G = base()[4]
        F = [
            q
            for q in faces_de('body')
            if v[list(q)][:, 1].mean() > j('neck01')[1] - 0.03
            and abs(v[list(q)][:, 0].mean()) < 0.13
            and not any(
                W0[list(q)][:, i].mean() > 0.3 for i, b in enumerate(nomes) if b.startswith(('upperarm', 'shoulder'))
            )
        ]
        s.v, s.f, s.ix = sub(v, F)
        y_ = np.clip((1.528 - s.v[:, 1]) / 0.05, 0, 1)
        k_ = y_ * y_ * (3 - 2 * y_) * np.clip((s.v[:, 2] + 0.125) / 0.035, 0, 1) * 0.15
        s.v[:, 0] *= 1 - k_
        s.v[:, 2] = -0.035 + (s.v[:, 2] + 0.035) * (1 - k_)
        s.S = Sup((s.v, s.f))
        s.all = v
        ol = lambda l: v[np.unique(np.concatenate([np.array(q) for q in faces_de(f'helper-{l}-eye')]))]
        s.oE, s.oD = ol('l').mean(0), ol('r').mean(0)
        s.rO = float(np.linalg.norm(ol('l') - s.oE, axis=1).mean())
        h = s.v[(np.abs(s.v[:, 0]) < 0.012) & (s.v[:, 1] > s.oE[1] - 0.06) & (s.v[:, 1] < s.oE[1])]
        s.nariz = h[h[:, 2].argmin()]
        b = s.J['oris05____head'], s.J['oris01____head']
        s.boca = np.array([0, (b[0][1] + b[1][1]) / 2, min(b[0][2], b[1][2])])
        q, n = s.S.raio((0, s.boca[1], -0.6), (0, 0, 1))
        s.boca = q
        c = s.v[(np.abs(s.v[:, 0]) < 0.01) & (s.v[:, 1] < s.boca[1] - 0.02) & (s.v[:, 1] > s.boca[1] - 0.075)]
        s.queixo = c[c[:, 2].argmin()]
        e = s.v[(s.v[:, 1] > s.nariz[1] - 0.03) & (s.v[:, 1] < s.oE[1] + 0.03)]
        s.orE = e[e[:, 0].argmin()]
        s.orD = e[e[:, 0].argmax()]
        s.topo = s.v[:, 1].max()
        s.cen = np.array(
            [0, s.oE[1] + 0.03, (s.v[s.v[:, 1] > s.oE[1]][:, 2].min() + s.v[s.v[:, 1] > s.oE[1]][:, 2].max()) / 2]
        )
        s.M = dict(
            nariz=s.nariz,
            boca=s.boca,
            queixo=s.queixo,
            orE=s.orE,
            orD=s.orD,
            bocE=s.oE + V(-0.012, -0.036, 0.0),
            bocD=s.oD + V(0.012, -0.036, 0.0),
        )
        for n in ('nariz', 'boca', 'queixo', 'orE', 'orD', 'oE', 'oD', 'cen', 'topo'):
            pass

    def rosto(s, p, mat, tris=3500, sd=2, fora=None):
        """pele: mais malha nos olhos, nariz, boca e orelhas; o que fica debaixo do casaco e do chapéu sai"""
        esc = lambda c: c[1] < 1.448 or c[1] < 1.50 and abs(c[0]) > 0.071 or c[1] < 1.47 and c[2] < -0.10
        F = [q for q in s.f if not esc(s.v[list(q)].mean(0)) and not (fora and fora(s.v[list(q)].mean(0)))]
        v, f, _ = sub(s.v, F)
        hi = subdiv(v, f, sd)
        m = bpy.data.meshes.new('t')
        m.from_pydata(v.tolist(), [], f)
        o = bpy.data.objects.new('t', m)
        bpy.context.scene.collection.objects.link(o)
        im = np.zeros(len(v))
        for c, r, k in (
            (s.oE, (0.021, 0.0135, 0.03), 1),
            (s.oD, (0.021, 0.0135, 0.03), 1),
            (s.nariz, (0.02, 0.022, 0.03), 0.75),
            (s.boca, (0.03, 0.013, 0.03), 0.7),
            (s.orE + V(0.004, 0, -0.002), (0.016, 0.036, 0.024), 0.45),
            (s.orD + V(-0.004, 0, -0.002), (0.016, 0.036, 0.024), 0.45),
            (s.queixo, (0.03, 0.02, 0.03), 0.3),
        ):
            d = (v - c) / np.array(r)
            im = np.maximum(im, k * np.exp(-(d**2).sum(1) * 0.7))
        im = np.maximum(im, 0.25 * np.clip((1.545 - v[:, 1]) / 0.02, 0, 1))
        g = o.vertex_groups.new(name='g')
        for w in np.unique(np.round(im, 1)):
            g.add([int(i) for i in np.where(np.round(im, 1) == w)[0]], float(1 - w), 'REPLACE')
        k = o.modifiers.new('d', 'DECIMATE')
        k.ratio = tris / (2 * len(f))
        k.vertex_group = 'g'
        k.vertex_group_factor = 2.5
        e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        lv = np.array([x.co for x in e.vertices])
        lf = [tuple(q.vertices) for q in e.polygons]
        bpy.data.objects.remove(o)
        for i, x in enumerate(lv):  # a redução pode jogar a borda para fora do crânio, e aí a pele fura o chapéu
            q, n = s.S.perto(x)
            lv[i] = q if np.linalg.norm(x - q) > 0.0009 else x
        p.malha(hi, (lv, lf), mat)

    def olhos(s, p, iris='iris_c', lados=(-1, 1), olha=(0, -0.10)):
        """globo só na frente, íris em anéis com raios e brilho, linha dos cílios"""
        for sx in lados:
            c = s.oE if sx < 0 else s.oD
            r = s.rO * 0.985
            p.push(c, ry(sx * 0.035 + olha[0]) @ rx(olha[1]))
            p.rev([(r * sin(a), r * cos(a)) for a in np.linspace(0, 1.45, 9)], 'olho', ax='-z', seg=(40, 16), b=0)
            o = p.soh
            p.soh = True
            p.grp = 'olho'
            for a0, a1, m, rr in (
                (0, 0.165, 'pupila', 1.012),
                (0.165, 0.215, iris + '_e', 1.0105),
                (0.215, 0.345, iris, 1.009),
                (0.345, 0.40, iris + '_e', 1.0075),
                (0.40, 0.425, 'pupila', 1.0055),
            ):
                p.rev(
                    [(r * rr * sin(a), r * rr * cos(a)) for a in np.linspace(a0, a1, 4)], m, ax='-z', seg=(36, 10), b=0
                )
            for i in range(26):
                a = TAU * i / 26
                u = V(cos(a), sin(a), 0)
                q = lambda t: u * (r * 1.0125 * sin(t)) + V(0, 0, -r * 1.0125 * cos(t))
                p.haste(q(0.18), q(0.30 + 0.03 * (i % 3)), 0.00028, iris + '_c', seg=(5, 4), bv=0)
            p.pop()
            p.push(c)
            q = norm(V(-0.27, 0.27, -0.92))
            p.push(q * (r * 1.02), de_para(V(0, 1, 0), q))
            p.rev([(0, 0.0002), (0.0011, 0.0001), (0.0011, -0.0003)], 'brilho_o', seg=(12, 8), b=0)
            p.pop()
            p.pop()
            # cílios e risco escuro da pálpebra
            l = 'l' if sx < 0 else 'r'
            p.grp = 'pele'
            for k, rr in ((2, 0.00075), (1, 0.0004)):
                F = faces_de(f'helper-{l}-eyelashes-{k}')
                ix = np.unique(np.concatenate([np.array(q) for q in F]))
                v = s.all[ix]
                d = np.linalg.norm(v - c, axis=1) / s.rO
                w = v[(d > 1.0) & (d < 1.13)]
                w = w[np.argsort(w[:, 0])]
                B = np.linspace(w[:, 0].min(), w[:, 0].max(), 8)
                P = [
                    w[(w[:, 0] >= a - 1e-5) & (w[:, 0] <= b + 1e-5)].mean(0)
                    for a, b in zip(B, B[1:])
                    if ((w[:, 0] >= a - 1e-5) & (w[:, 0] <= b + 1e-5)).any()
                ]
                P = np.array(P)
                if len(P) > 3:
                    P = P + norm(P - c) * 0.0006
                    p.tubo(P, rr, 'cilio', n=(4, 1), seg=(8, 4))
            p.grp = None
            p.soh = o

    def curva_sobr(s, sx, n=24):
        """linha da sobrancelha sobre o osso da testa"""
        c = s.oE if sx < 0 else s.oD
        P = []
        N_ = []
        for t in np.linspace(0, 1, n):
            x = c[0] + sx * (-0.0165 + 0.0425 * t)
            y = c[1] + 0.0168 + 0.0062 * sin(pi * min(1, t * 0.86) ** 1.25) - 0.0035 * t**3
            q, nn = s.S.raio((x, y, -0.6), (0, 0, 1))
            if q is not None:
                P.append(q)
                N_.append(nn)
        return np.array(P), np.array(N_)

    def sobr(s, p, mat, lados=(-1, 1), k=1):
        """fios finos, só na versão detalhada: ficam pintados e com relevo na pele"""
        rg = np.random.default_rng(3)
        o = p.soh
        p.soh = True
        p.grp = 'pele'
        s.M.setdefault('sob', [])
        for sx in lados:
            P, N_ = s.curva_sobr(sx)
            s.M['sob'].append((P, 0.0030 * k**0.5))
            L = {'': [], '+': [], '-': []}
            m = len(P)
            for i in range(int(180 * k)):
                t = rg.random() ** 0.92
                j_ = min(m - 2, int(t * (m - 1)))
                q = P[j_] + (P[j_ + 1] - P[j_]) * (t * (m - 1) - j_)
                nn = N_[j_]
                tg = norm(P[j_ + 1] - P[j_])
                up = np.cross(nn, tg)
                up = up * np.sign(up[1])
                lar = 0.0036 * k**0.5 * (1 - 0.72 * t**1.6) * (0.55 + 0.45 * min(1, t * 7))
                h = rg.uniform(-1, 1)
                q = q + up * lar * h
                q, nn = s.S.perto(q)
                d = norm(tg * (0.55 + 1.3 * t) + up * (0.95 - 1.15 * t - 0.35 * h) + rg.normal(0, 0.10, 3))
                l = 0.0085 * rg.uniform(0.7, 1.2) * (1 - 0.35 * t)
                d = norm(d - nn * (d @ nn))
                z = 0.0005 + 0.0007 * rg.random()
                mecha(
                    [q - nn * 0.0003, q + d * l * 0.5 + nn * z * 1.5, s.S.perto(q + d * l)[0] + nn * z * 0.6],
                    [nn] * 3,
                    0.00062 * k**0.4,
                    0.0005,
                    mat,
                    L[['', '', '+', '-'][i % 4]],
                    5,
                )
            for a, b in L.items():
                p.malha(junta_v(b), None, mat + a)
        p.grp = None
        p.soh = o

    def bigode(s, p, mat, comp=0.045, vol=1, curva_=0.6, tris=0, cai=0.35):
        """bigode de guidão maciço: volume liso no jogo, vincos largos no detalhe"""
        y0 = s.nariz[1] + (s.boca[1] - s.nariz[1]) * 0.60
        for sx in (-1, 1):
            C = []
            Q = []
            U = np.linspace(0, 1, 17)
            last = None
            for u in U:
                x = sx * (-0.0014 + comp * (u if curva_ < 0.5 else u - 0.13 * u**3))
                y = (
                    y0
                    - comp * cai * 0.42 * sin(pi * min(1, u * 1.12))
                    + comp * curva_ * 0.62 * max(0, u - 0.42) ** 1.6 * 2.2
                )
                q, n = s.S.raio((x, min(y, y0 + 0.004), -0.6), (0, 0, 1))
                if q is None or n @ V(0, 0, -1) < 0.25:
                    n = last[1]
                    q = last[0] + V(sx * comp / 16, 0, comp / 16 * 0.75)
                last = (q, n)
                q = V(x, y, q[2])
                C.append(q + n * (0.0024 * vol + 0.0045 * max(0, u - 0.45) * vol))
                Q.append(norm(n * V(1, 0.25, 1)))
            C = np.array(C)
            Q = np.array(Q)
            for _ in range(2):
                C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
                Q[1:-1] = norm(Q[:-2] + 2 * Q[1:-1] + Q[2:])
            R_ = lambda u: (
                0.0062 * vol * (0.60 + 0.46 * sin(pi * min(1, u * 1.25 + 0.10))) * max(0.0, 1 - u**2.6) ** 0.62 + 0.0003
            )

            def quadro(u):
                t = u * 16
                i = min(15, int(t))
                f = t - i
                c = C[i] * (1 - f) + C[i + 1] * f
                q = norm(Q[i] * (1 - f) + Q[i + 1] * f)
                tg = norm(C[min(16, i + 1)] - C[max(0, i - 1)]) if f < 0.5 else norm(C[min(16, i + 2)] - C[i])
                q = norm(q - tg * (q @ tg))
                return c, q, np.cross(tg, q)

            def pt(u, a, k=1):
                c, q, b = quadro(u)
                r = R_(u) * k * (1 + 0.05 - 0.17 * (0.5 + 0.5 * cos(a * 6 + u * 5.5)) ** 2.5 * min(1, u * 6))
                return c + b * cos(a) * r + q * sin(a) * r * 0.74

            def fn(hi):
                nu, nv = (56, 48) if hi else (10, 8)
                v = [pt(i / nu, TAU * j / nv, 1 if hi else 1.03) for i in range(nu + 1) for j in range(nv)]
                F = grade(nu + 1, nv, cv=True)
                F = F if sx > 0 else F
                return polo(np.array(v), F + [tuple(range(nv))[::-1], tuple(nu * nv + j for j in range(nv))])

            p.par(fn, mat)

    def orelha(s, sx, q, fy=0.035, fz=0.022):
        """>0 fora da orelha"""
        o = s.orE if sx < 0 else s.orD
        if q[0] * sx < 0.045:
            return 1
        dy = q[1] - o[1] - 0.004
        dz = q[2] - (o[2] - 0.012) - 0.25 * dy
        return math.sqrt((dy / fy) ** 2 + (dz / fz) ** 2) - 1

    def cabeleira(
        s,
        p,
        mat,
        phi,
        esp=0.006,
        dire=lambda q: V(0, -1, 0.25),
        comp=0.03,
        fios=900,
        tris=420,
        w=0.0011,
        borda=0.016,
        ralo=0,
        lum=0,
        seed=2,
        alis=5,
    ):
        """cabelo penteado: casca que nasce rente à pele e engrossa; os fios só existem no detalhe e invadem a pele na borda"""
        a, b = subdiv(s.v, s.f, 1)
        n = normais(a, b)
        ph = np.array([phi(q) for q in a])
        k = np.clip(ph / borda, 0, 1)
        k = k * k * (3 - 2 * k)
        lm = (
            1
            + lum
            * np.sin(a[:, 0] * 150 + a[:, 1] * 60)
            * np.sin(a[:, 1] * 120 + a[:, 2] * 70)
            * np.sin(a[:, 2] * 130 + 1)
            if lum
            else 1
        )
        base_ = alisa(a, b, alis, 0.5)
        a2 = a + (base_ - a) * k[:, None] + n * ((esp * k * lm) - 0.0014 * (1 - np.clip(ph / 0.006, 0, 1)))[:, None]
        F = [q for q in b if ph[list(q)].max() > -0.004]
        a3, f3, ix = sub(a2, F)
        fi = lambda q: 0
        ph3 = ph[ix]
        d = {tuple(np.round(x, 7)): v for x, v in zip(a3, ph3)}
        c, g = recorta(a3, f3, lambda q: d[tuple(np.round(q, 7))] + 0.0025)
        if len(g) < 8:
            return
        m = bpy.data.meshes.new('t')
        m.from_pydata(c.tolist(), [], g)
        o = bpy.data.objects.new('t', m)
        bpy.context.scene.collection.objects.link(o)
        km = o.modifiers.new('d', 'DECIMATE')
        km.ratio = min(1, tris / sum(len(q) - 2 for q in g))
        e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        lv = np.array([x.co for x in e.vertices])
        lf = [tuple(q.vertices) for q in e.polygons]
        bpy.data.objects.remove(o)
        p.malha((c, g), (lv, lf), mat + '-')
        if not fios:
            return Sup((a2, b))
        rg = np.random.default_rng(seed)
        H = Sup((a2, b))
        C = a[np.array([q if len(q) == 4 else (*q, q[2]) for q in b])].mean(1)
        pc = np.array([phi(q) for q in C])
        ok = np.where(pc > -0.003)[0]
        L = {'': [], '+': [], '-': []}
        for i in range(fios):
            q = C[rg.choice(ok)] + rg.normal(0, 0.0012, 3)
            q, nn = H.perto(q)
            l = (comp(q) if callable(comp) else comp) * rg.uniform(0.7, 1.2)
            jt = rg.normal(0, 0.13, 3)
            P = [q - nn * 0.0012]
            N_ = [nn]
            z = rg.uniform(0.0002, 0.0016) * (esp / 0.006) ** 0.5
            for t in range(1, 6):
                d_ = norm(np.asarray(dire(q)) + jt)
                d_ = norm(d_ - nn * (d_ @ nn))
                q = q + d_ * l / 5
                x, nn = H.perto(q)
                q = x
                P.append(x + nn * z * (1 if t < 5 else 0.3))
                N_.append(nn)
            mecha(P, N_, w * rg.uniform(0.6, 1.2), 0.0006, mat, L[['', '+', '-', '', '-'][i % 5]], 5)
        o = p.soh
        p.soh = True
        p.grp = ('pelo', 'pele')
        for x, y in L.items():
            p.malha(junta_v(y), None, mat + x)
        p.grp = None
        p.soh = o
        return H

    def barba(s, p, mat, crit, n=200, comp=0.03, tris=420, w=0.0042):
        pass

    def lente(s, p, sx, mat='latao', r=0.0225, extra=1, z=0.012):
        """óptica no lugar do olho"""
        c = (s.oE if sx < 0 else s.oD) + V(0, 0.001, -s.rO * 0.35)
        p.push(c, rx(0) @ ry(-sx * 0.10))
        p.rev(
            [
                (0, -0.004),
                (0, z + 0.001),
                (r * 0.5, z + 0.001),
                (r * 0.66, z + 0.0005),
                (r * 0.66, z + 0.006),
                (r * 0.78, z + 0.0085),
                (r * 0.9, z + 0.006),
                (r * 0.9, z - 0.002),
                (r * 1.05, z - 0.004),
                (r * 1.05, z - 0.010),
                (r * 1.25, z - 0.013),
                (r * 1.25, -0.004),
            ],
            mat,
            ax='-z',
            seg=(64, 18),
        )
        p.rev([(0, z + 0.0064), (r * 0.36, z + 0.0058), (r * 0.68, z + 0.0036)], 'brilho', ax='-z', seg=(40, 18), b=0)
        p.rev(
            [(r * 0.905, z - 0.0005), (r * 0.97, z - 0.0005), (r * 0.97, z + 0.0025), (r * 0.905, z + 0.0025)],
            'aco',
            ax='-z',
            seg=(64, 16),
        )
        o = p.soh
        p.soh = True
        for i in range(24):
            a = TAU * i / 24
            p.caixa(
                0.0008,
                0.0014,
                0.003,
                'fuligem',
                (r * 0.97 * cos(a), r * 0.97 * sin(a), -z - 0.001),
                rz(a - pi / 2),
                b=0.0002,
            )
        for i in range(6):
            a = TAU * (i + 0.5) / 6
            p.paraf((r * 1.15 * cos(a), r * 1.15 * sin(a), -(z - 0.0115)), (0, 0, -1), 0.0019, g=i)
        p.soh = o
        p.pop()
        return c


def aperta(S, c, n, w=0.012, of=0.0022, ref=(0, 0, -1), R=0.35, N=140, passo=0.012):
    """correia esticada: envoltória convexa do contorno, então nunca atravessa a cabeça. Devolve pontos, normais e ângulos do laço"""
    n = norm(V(*n))
    c = np.asarray(c, float)
    u = norm(np.asarray(ref, float) - n * np.dot(ref, n))
    t = np.cross(n, u)
    P = []
    for i in range(N):
        a = TAU * i / N
        d = u * cos(a) + t * sin(a)
        r = 0
        for h in (-w / 2, 0, w / 2):
            p, _ = S.raio(c + n * h + d * R, -d)
            if p is not None:
                r = max(r, (p - c - n * h) @ d)
        if r > 0:
            P.append((r * cos(a), r * sin(a)))
    P = sorted(set((round(x, 6), round(y, 6)) for x, y in P))
    cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    H = []
    for L in (P, P[::-1]):
        k = []
        for q in L:
            while len(k) > 1 and cr(k[-2], k[-1], q) <= 0:
                k.pop()
            k.append(q)
        H += k[:-1]
    H = np.array(H)
    D, _ = reamostra(np.c_[H, np.zeros(len(H))], passo, True)
    D = D[:, :2]
    for _ in range(2):
        D = (np.roll(D, 1, 0) + 2 * D + np.roll(D, -1, 0)) / 4 + 0
    tg = norm(np.roll(D, -1, 0) - np.roll(D, 1, 0))
    nr = np.stack([tg[:, 1], -tg[:, 0]], 1)
    D = D + nr * (of + 0.0006)
    ang = np.arctan2(D[:, 1], D[:, 0]) % TAU
    o = np.argsort(ang)
    D, nr, ang = D[o], nr[o], ang[o]
    return c + D[:, :1] * u + D[:, 1:] * t, nr[:, :1] * u + nr[:, 1:] * t, ang


def cinta(p, S, c, n, a0, a1, w, e, mat, of=0.0022, ref=(0, 0, -1), passo=0.012, **k):
    """trecho do laço esticado entre os ângulos a0 e a1 (0 = ref)"""
    P, Q, A = aperta(S, c, n, w, of, ref, passo=passo)
    i = np.where((A >= a0) & (A <= a1))[0] if a0 < a1 else np.r_[np.where(A >= a0)[0], np.where(A <= a1)[0]]
    p.fita(P[i], Q[i], w, e, mat, n=(3, 1), **k)
    return P[i], Q[i]


def orelha_mec(s, p, sx, k=1, mat='latao'):
    q = s.orE if sx < 0 else s.orD
    q = q + V(-sx * 0.012, 0.004, 0.0)
    p.push(q)
    X = 'x' if sx > 0 else '-x'
    p.rev(
        [
            (0, 0.018),
            (0.012, 0.018),
            (0.0145, 0.0145),
            (0.0145, 0.011),
            (0.0225, 0.0095),
            (0.0255, 0.006),
            (0.0255, -0.012),
            (0, -0.012),
        ],
        mat,
        ax=X,
        seg=(56, 16),
    )
    p.eng(0.0195 * k, 12, 0.005, 'cobre', (sx * 0.0125, 0, 0), 'x', furo=0.4)
    p.sext((sx * 0.018, 0, 0), (sx, 0, 0), 0.0062)
    p.pop()
    return q


def oculos(s, p, y, z, ang=0, mat='latao', lente='vidro', r=0.024, tira='couro_e', S=None):
    """óculos de proteção na testa ou no chapéu"""
    for sx in (-1, 1):
        p.push((sx * 0.033, y, z), ry(-sx * 0.16) @ rx(ang))
        p.rev(
            [
                (r * 0.62, 0.0),
                (r * 0.62, 0.012),
                (r * 0.8, 0.0145),
                (r, 0.012),
                (r, 0.004),
                (r * 1.1, 0.0),
                (r * 1.1, -0.012),
                (r * 0.9, -0.016),
            ],
            mat,
            ax='-z',
            seg=(56, 16),
        )
        p.rev([(0, 0.0095), (r * 0.63, 0.0075)], lente, ax='-z', seg=(40, 12), b=0)
        p.pop()
        for i in range(8):
            pass
    p.haste((-0.012, y, z - 0.004), (0.012, y, z - 0.004), 0.0035, mat, seg=(16, 6))
