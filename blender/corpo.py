# Soldado comum: casaco, correias, calça, botas, braço e perna humanos, membros mecânicos, caldeira das costas.
from pano import *
import pickle, mec
from mathutils.bvhtree import BVHTree

D = pickle.load(open(AQUI + 'roupa.pkl', 'rb'))
HV, J = D['v'], D['J']
nomes, W0 = pesos_np()
j = lambda b: J[cabeca(b)]


def bordas_c(f):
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
        L.append(l[:-1] if l[0] == l[-1] else l)
    return L


def reamostra_(P, passo):
    P = np.concatenate([P, P[:1]])
    for _ in range(2):
        P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    n = int(L[-1] / passo)
    t = np.linspace(0, L[-1], n, endpoint=False)
    return np.stack([np.interp(t, L, P[:, k]) for k in range(3)], 1)


class Sup:
    """superfície para prender correias e placas"""

    def __init__(s, *vf):
        V_ = []
        F_ = []
        o = 0
        for v, f in vf:
            V_.append(v)
            F_ += [tuple(i + o for i in q) for q in f]
            o += len(v)
        s.v = np.concatenate(V_)
        s.f = F_
        s.t = BVHTree.FromPolygons(s.v.tolist(), F_)

    def perto(s, p):
        q, n, i, d = s.t.find_nearest(Vector(p))
        return np.array(q), np.array(n)

    def raio(s, o, d):
        q, n, i, k = s.t.ray_cast(Vector(o), Vector(d))
        return (None, None) if q is None else (np.array(q), np.array(n) if np.dot(n, d) < 0 else -np.array(n))

    def volta(s, c, n, a0=0, a1=TAU, N=40, of=0.002, ref=(0, 0, -1), R=0.6, liso=3):
        """contorno externo no plano (c,n): raios de fora para dentro"""
        n = norm(n)
        u = norm(np.asarray(ref, float) - n * np.dot(ref, n))
        w = np.cross(n, u)
        P = []
        Q = []
        full = abs(a1 - a0 - TAU) < 1e-6
        for i in range(N + (0 if full else 1)):
            a = a0 + (a1 - a0) * i / N
            d = u * cos(a) + w * sin(a)
            p, m = s.raio(np.asarray(c) + d * R, -d)
            if p is None:
                continue
            P.append(p + d * of)
            Q.append(d * 0.7 + m * 0.3)
        P = np.array(P)
        Q = norm(np.array(Q))
        for _ in range(liso):
            if full:
                P = np.maximum(0, 1) * (np.roll(P, 1, 0) + 2 * P + np.roll(P, -1, 0)) / 4
                Q = norm(np.roll(Q, 1, 0) + 2 * Q + np.roll(Q, -1, 0))
            else:
                P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
                Q[1:-1] = norm(Q[:-2] + 2 * Q[1:-1] + Q[2:])
        return P, Q


def rec(d, crit=None, lo=1):
    """recorte de uma roupa: detalhada = malha simulada; do jogo = vértices originais (lo=0) ou uma subdivisão (1)"""
    v, f, n0, f0 = d['v'], d['f'], d['n0'], d['f0']
    nf = len(f) // len(f0)
    ok = [crit is None or crit(v[list(q)].mean(0)) for q in f0]
    H = [f[i * nf + k] for i in range(len(f0)) if ok[i] for k in range(nf)]
    L = [q for i, q in enumerate(f0) if ok[i]]
    vh, fh, _ = sub(v, H)
    vl, fl, _ = sub(v[:n0], L)
    return (vh, fh), (vl, fl)


def grossa(p, hl, mat, e=0.003):
    """tecido com espessura na borda"""
    (vh, fh), (vl, fl) = hl
    for A, v, f in ((p.H, vh, fh), (p.L, vl, fl)):
        n = normais(v, f)
        E = {}
        for q in f:
            for i in range(len(q)):
                a, b = q[i], q[(i + 1) % len(q)]
                E[(a, b)] = 1
        bd = [(a, b) for a, b in E if (b, a) not in E]
        o = len(v)
        vv = np.concatenate([v, v - n * e])
        F = list(f) + [(b, a, a + o, b + o) for a, b in bd]
        if A is p.H:
            F += [tuple(i + o for i in q[::-1]) for q in f]
        A.append((vv, F, mat, True, p.osso))


def bolsa(p, sup, o, d, w, h, e, mat='couro', up=(0, 1, 0)):
    q, n = sup.raio(o, d)
    n = norm(n * V(1, 0.2, 1))
    u = norm(V(*up) - n * np.dot(up, n))
    R = np.stack([np.cross(u, n), u, n], 1)
    p.push(q + n * (e * 0.42), R)
    p.caixa(w, h, e, mat, (0, -h * 0.06, 0), b=0.006, lo=1, taper=(0.94, 0.9))
    p.caixa(
        w * 1.05, h * 0.5, e * 1.12, 'couro_e' if mat == 'couro' else 'couro', (0, h * 0.24, e * 0.02), b=0.006, lo=1
    )
    o = p.soh
    p.soh = True
    p.caixa(w * 0.18, h * 0.34, 0.004, mat, (0, 0.0, e * 0.58), b=0.001)
    p.caixa(w * 0.26, h * 0.13, 0.004, 'latao', (0, -h * 0.05, e * 0.6), b=0.001)
    p.rebite((0, -h * 0.05, e * 0.62), (0, 0, 1), 0.0025, 'ouro')
    for sx in (-1, 1):
        for k in range(7):
            p.caixa(
                0.0012, 0.005, 0.0012, 'linha', (sx * w * 0.47, h * 0.44 - k * 0.0085 * h / 0.08, e * 0.575), b=0.0003
            )
    p.soh = o
    p.pop()


def fivela(p, q, n, t, w, mat='latao'):
    """fivela retangular sobre a correia: n normal, t direção da correia"""
    n = norm(n)
    t = norm(t - n * (t @ n))
    R = np.stack([np.cross(t, n), t, n], 1)
    p.push(q, R)
    a = w * 0.72
    b = w * 0.52
    p.tubo([(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0)], 0.0023, mat, n=(4, 1), seg=(10, 4), fechado=True)
    p.haste((0, -b, 0.001), (0, b, 0.0025), 0.0014, mat, seg=(8, 4))
    p.pop()


def tronco():
    p = Peca('tronco')
    p.osso = 1
    cs, ab = D['casaco'], D['abas']
    S = Sup((cs['v'], cs['f']))
    SA = Sup((cs['v'], cs['f']), (ab['v'], ab['f']))
    p.S = S
    p.SA = SA
    grossa(p, rec(ab), 'time')
    arm = [i for i, b in enumerate(nomes) if b.startswith(('upperarm', 'lowerarm'))]
    pf = [
        q
        for q in faces_de('body')
        if abs(HV[list(q)][:, 0].mean()) > 0.10
        and 1.16 < HV[list(q)][:, 1].mean() < 1.40
        and 0.02 < W0[list(q)][:, arm].sum(1).mean() < 0.5
    ]
    pv, pq, _ = sub(HV, pf)
    p.malha(subdiv(pv, pq, 1), (pv, pq), 'linho')
    # pala costurada que fecha o decote até o pescoço e colarinho em pé, dobrado e aberto na frente
    SC = Sup((D['camisa']['v'], D['camisa']['f']))
    US = [
        Sup((D['camisa']['v'], D['camisa']['f'])),
        Sup((cs['v'], cs['f'])),
        Sup(
            (
                HV,
                [
                    q
                    for q in faces_de('body')
                    if 1.30 < HV[list(q)][:, 1].mean() < 1.52 and abs(HV[list(q)][:, 0].mean()) < 0.2
                ],
            )
        ),
    ]
    U = US[0]

    def fora_(x, m, it=3):
        for _ in range(it):
            for u_ in US:
                w, n = u_.perto(x)
                h_ = (x - w) @ n
                if h_ < m and abs(h_) < 0.05:
                    x = x + n * (m - h_)
        return x

    PF, QF = SC.volta((0, 1.474, -0.02), (0, 1, -0.16), N=36, of=0.011, R=0.13)
    PF = PF + V(0, -0.010, 0)
    bd = max(bordas_c(cs['f']), key=lambda l: cs['v'][l][:, 1].mean())
    D0 = cs['v'][bd]
    ang = np.arctan2(D0[:, 0], -(D0[:, 2] + 0.02))
    o_ = np.argsort(ang)
    ax_ = np.r_[ang[o_] - TAU, ang[o_], ang[o_] + TAU]
    D3 = np.concatenate([D0[o_]] * 3)
    K = (0, 0.12, 0.36, 0.62, 0.86, 1)
    AN = []
    for q in PF:
        a_ = math.atan2(q[0], -(q[2] + 0.02))
        e = np.array([np.interp(a_, ax_, D3[:, k]) for k in range(3)])
        f = norm(
            V(e[0] - q[0], 0, e[2] - q[2]) if math.hypot(e[0] - q[0], e[2] - q[2]) > 0.012 else V(q[0], 0, q[2] + 0.02)
        )
        w, n = S.perto(e + f * 0.020 + V(0, -0.012, 0))
        fim = w + n * 0.0085
        L = []
        for t in K:
            x = q + (fim - q) * t
            L.append(fora_(x, 0.0085) if 0 < t < 1 else x)
        L.append(fim - n * 0.012)
        AN.append(L)
    AN = np.array(AN)
    for _ in range(4):
        AN[:, 1:-1] = (np.roll(AN, 1, 0) + 2 * AN + np.roll(AN, -1, 0))[:, 1:-1] / 4
    for i_ in range(len(AN)):
        for k_ in range(1, 6):
            AN[i_, k_] = fora_(AN[i_, k_], 0.0085, 2)
        AN[i_, 6] = AN[i_, 5] - US[1].perto(AN[i_, 5])[1] * 0.012

    # casaco e camisa só até onde aparecem: nada escondido por baixo da pala para furar o pano
    def raio_(A_, al=False):
        g = np.arctan2(A_[:, 0], -(A_[:, 2] + 0.02))
        o = np.argsort(g)
        X = np.r_[g[o] - TAU, g[o], g[o] + TAU]
        Y = np.tile(A_[o][:, 1] if al else np.hypot(A_[o][:, 0], A_[o][:, 2] + 0.02), 3)
        return lambda q: np.interp(math.atan2(q[0], -(q[2] + 0.02)), X, Y)

    rf, rp, yf = raio_(AN[:, 5]), raio_(PF), raio_(AN[:, 5], True)
    rq = lambda q: math.hypot(q[0], q[2] + 0.02)
    grossa(p, rec(cs, lambda q: q[1] < yf(q) + 0.006 or rq(q) > rf(q) - 0.016), 'time')
    grossa(
        p,
        rec(
            D['camisa'], lambda q: q[1] > 1.385 and abs(q[0]) < 0.12 and rq(q) < rp(q) + 0.034 and q[1] > yf(q) + 0.012
        ),
        'linho',
    )
    # vivo na cava das mangas
    for l in bordas_c(cs['f']):
        q = cs['v'][l]
        if abs(q[:, 0].mean()) > 0.18:
            c_ = q.mean(0)
            a_ = reamostra_(q, 0.022)
            p.tubo(a_, 0.0034, 'time', n=(3, 1), seg=(12, 6), fechado=True)

    def pala(h):
        A = AN
        if h:
            A = np.array([curva(A[:, k], 4, True) for k in range(A.shape[1])]).transpose(1, 0, 2)
        v = A.reshape(-1, 3)
        f = grade(len(A), A.shape[1], cu=True)
        n = normais(v, f)
        f = f if n[:: A.shape[1]].mean(0)[1] > 0 or n.mean(0)[1] > 0 else [t[::-1] for t in f]
        return v, f

    p.par(pala, 'time')
    P, Q = SC.volta((0, 1.474, -0.02), (0, 1, -0.16), 0.30, TAU - 0.30, N=24, of=0.0095, R=0.13)
    P = P + V(0, -0.012, 0)
    N_ = len(P)

    def gola(h):
        prof = (
            [
                (0, 0),
                (0.001, 0.020),
                (0.0045, 0.038),
                (0.0085, 0.0445),
                (0.0135, 0.0445),
                (0.0175, 0.039),
                (0.0225, 0.022),
                (0.030, 0.004),
                (0.0285, 0.002),
                (0.022, 0.015),
                (0.014, 0.032),
            ]
            if h
            else [(0, 0), (0.0035, 0.037), (0.011, 0.0455), (0.019, 0.036), (0.030, 0.004), (0.021, 0.012)]
        )
        v = []
        for i in range(N_):
            c = norm(V(P[i][0], 0, P[i][2] + 0.012))
            b = min(i, N_ - 1 - i)
            k = 1 - 0.10 * max(0, 1 - b / 2.5)
            ab = 1 + 0.22 * max(0, 1 - b / 3)
            t = norm(P[min(N_ - 1, i + 1)] - P[max(0, i - 1)]) * (1 if i < N_ / 2 else -1)
            for j_, (a, q) in enumerate(prof):
                r_ = a / 0.030
                v.append(
                    P[i]
                    + c * (a * (1 + 0.12 * sin(i * 0.9) * r_))
                    + V(0, (q if q > 0.03 else 0.03 - (0.03 - q) * ab) * k if a > 0.012 else q * k, 0)
                    - t * (0.012 * r_**2 * max(0, 1 - b / 2))
                )
        m = len(prof)
        return v, grade(N_, m, cv=True) + [tuple(range(m))[::-1], tuple((N_ - 1) * m + q for q in range(m))]

    p.grp = 'gola'
    p.par(gola, 'time')
    p.grp = None
    ys = np.linspace(1.395, 1.0, 12)

    def linha(x, of):
        L = [S.raio((x + k, y, -0.5), (0, 0, 1)) for y, k in zip(ys, np.linspace(0.02 if x > 0 else 0, 0, 12))]
        return [q + n * of for q, n in L], [n for q, n in L]

    L, Nn = linha(0.052, 0.003)
    p.fita(L, Nn, 0.016, 0.0035, 'time', n=(5, 1), costura=True)
    for x in (-0.03, 0.036):
        L, Nn = linha(x, 0.004)
        for i in range(1, 11, 2):
            p.push(L[i], de_para(V(0, 1, 0), Nn[i]))
            p.rev([(0, 0.0048), (0.0062, 0.004), (0.0092, 0.002), (0.0092, -0.003)], 'ouro', seg=(20, 7), b=0.0006)
            p.pop()
    # cinto largo com placa-relógio, correias cruzadas e tirantes
    P, Q = SA.volta((0, 1.0, -0.01), (0, 1, 0), N=44, of=0.004)
    p.fita(P, Q, 0.052, 0.0055, 'couro', n=(3, 1), fechada=True)
    q, n = SA.raio((0, 1.0, -0.5), (0, 0, 1))
    p.push(q + n * 0.013, de_para(V(0, 0, 1), n))
    p.rev(
        [
            (0, 0.002),
            (0.026, 0.002),
            (0.0285, 0.0055),
            (0.0345, 0.0055),
            (0.0365, 0.002),
            (0.0365, -0.006),
            (0, -0.006),
        ],
        'latao',
        ax='z',
        seg=(56, 18),
    )
    p.eng(0.0235, 12, 0.004, 'ouro', (0, 0, 0.0045), furo=0.4)
    p.sext((0, 0, 0.006), (0, 0, 1), 0.006)
    p.fila(1, (0.031, 0, 0.005), (0.031, 0, 0.005), (0, 0, 1), 0.002)
    p.pop()
    P, Q = S.volta((0, 1.19, 0), (0.62, 0.62, -0.05), N=44, of=0.007)
    p.fita(P, Q, 0.034, 0.0042, 'couro', n=(3, 1), fechada=True)
    k = int(np.argmin(np.linalg.norm(P - V(-0.03, 1.2, -0.16), axis=1)))
    fivela(p, P[k] + Q[k] * 0.007, Q[k], np.roll(P, -1, 0)[k] - P[k], 0.028)
    bolsa(p, SA, (0.13, 0.975, -0.5), (-0.1, 0, 1), 0.07, 0.09, 0.04)
    bolsa(p, SA, (-0.135, 0.975, -0.5), (0.12, 0, 1), 0.07, 0.09, 0.04)
    bolsa(p, SA, (0.5, 0.965, 0.02), (-1, 0, 0), 0.075, 0.1, 0.045, 'couro_e')
    # coldre
    q, n = SA.raio((-0.5, 0.93, -0.03), (1, 0, 0))
    p.push(q + n * 0.022, ry(-pi / 2) @ rz(0.1))
    p.caixa(0.055, 0.17, 0.034, 'couro_e', (0, -0.03, 0), b=0.01, lo=1, taper=(1.25, 1))
    p.caixa(0.026, 0.075, 0.026, 'aco', (-0.006, 0.085, 0), rz(0.35), b=0.006, lo=1)
    p.caixa(0.03, 0.06, 0.03, 'couro', (-0.012, 0.105, 0), rz(0.35), b=0.008)
    p.pop()
    # forja no peito: visor com brilho, aro parafusado e tubos
    q, n = S.raio((-0.088, 1.285, -0.5), (0, 0, 1))
    n = norm(n * V(1, 0.4, 1))
    p.push(q + n * 0.002, de_para(V(0, 1, 0), n))
    p.rev(
        [
            (0, -0.012),
            (0.0, 0.004),
            (0.0325, 0.004),
            (0.0325, 0.0085),
            (0.036, 0.0125),
            (0.043, 0.0125),
            (0.0465, 0.009),
            (0.0465, 0.004),
            (0.055, 0.0025),
            (0.057, -0.001),
            (0.055, -0.012),
        ],
        'latao',
        seg=(64, 20),
    )
    p.rev([(0, 0.0095), (0.018, 0.0085), (0.0322, 0.0055)], 'brilho', seg=(40, 14), b=0)
    for i in range(8):
        a = TAU * i / 8
        p.sext((0.0505 * cos(a), 0.003, 0.0505 * sin(a)), (0, 1, 0), 0.0036)
    for i in range(-1, 2):
        p.haste((-0.032, 0.0095, i * 0.013), (0.032, 0.0095, i * 0.013), 0.0019, 'gun', seg=(10, 4))
    p.haste((0, 0.0098, -0.032), (0, 0.0098, 0.032), 0.0019, 'gun', seg=(10, 4))
    p.pop()
    a = q + n * 0.01
    e = j('upperarm01.L') * V(1, 1, 1)
    T = [a + V(-0.045, 0.02, 0)]
    T += [
        S.perto(V(-0.145, 1.335, -0.14))[0] + V(-0.002, 0.008, -0.014),
        S.perto(V(-0.158, 1.375, -0.10))[0] + V(-0.004, 0.012, -0.014),
    ]
    w, n = S.perto(V(-0.150, 1.418, -0.045))
    T += [w + n * 0.013, w - n * 0.006]
    p.tubo(T, 0.0075, 'cobre')
    p.push(w, de_para(V(0, 1, 0), n))
    p.rev(
        [(0.007, 0.006), (0.0105, 0.006), (0.0125, 0.004), (0.0165, 0.003), (0.0165, -0.003), (0.007, -0.003)],
        'latao',
        seg=(32, 12),
    )
    p.pop()
    T = [
        a + V(0.012, 0.05, 0.0),
        S.perto(V(-0.06, 1.375, -0.12))[0] + V(0, 0.012, -0.012),
        S.perto(V(-0.088, 1.43, -0.05))[0] + V(0, 0.012, -0.01),
        S.perto(V(-0.09, 1.42, 0.06))[0] + V(0, 0.015, 0.012),
        V(-0.075, 1.36, 0.15),
    ]
    p.tubo(T, 0.0085, 'borracha')
    return p


def caldeira():
    """mochila: duas garrafas de pressão, painel e chaminés"""
    p = Peca('caldeira')
    p.osso = 1
    p.push((0, 1.2, 0.155), rx(-0.06))
    p.caixa(0.21, 0.31, 0.045, 'couro', (0, -0.0, -0.01), b=0.012, lo=1)
    p.placa(
        [
            (-0.085, -0.14),
            (0.085, -0.14),
            (0.1, -0.12),
            (0.1, 0.11),
            (0.07, 0.15),
            (-0.07, 0.15),
            (-0.1, 0.11),
            (-0.1, -0.12),
        ],
        0.012,
        'gun',
        (0, 0, 0.018),
        b=0.002,
    )
    for s in (-1, 1):
        p.push((s * 0.058, 0, 0.066))
        p.rev(
            [
                (0, -0.15),
                (0.012, -0.15),
                (0.03, -0.143),
                (0.046, -0.128),
                (0.05, -0.112),
                (0.05, 0.112),
                (0.046, 0.128),
                (0.03, 0.143),
                (0.014, 0.148),
                (0.014, 0.158),
                (0, 0.158),
            ],
            'cobre',
            seg=(56, 16),
            b=0.004,
        )
        for y in (-0.085, 0.0, 0.085):
            p.rev(
                [(0.0495, -0.007), (0.0535, -0.006), (0.0535, 0.006), (0.0495, 0.007)], 'latao', (0, y, 0), seg=(56, 16)
            )
            p.sext((0, y, 0.0555), (0, 0, 1), 0.0042)
        for y in (-0.06, 0.055):
            for i in range(14):
                a = TAU * i / 14
                p.rebite((0.05 * cos(a), y, 0.05 * sin(a)), (cos(a), 0, sin(a)), 0.0022, 'aco')
        p.rev(
            [(0.007, 0), (0.0125, 0), (0.0125, 0.014), (0.0165, 0.016), (0.0165, 0.022), (0.009, 0.03), (0.0, 0.03)],
            'latao',
            (0, 0.155, 0),
            seg=(32, 10),
        )
        p.pop()
        p.rev(
            [(0.018, 0), (0.0205, 0.0), (0.0205, 0.07), (0.026, 0.085), (0.028, 0.098), (0.024, 0.1), (0.018, 0.085)],
            'gun',
            (s * 0.088, 0.135, 0.028),
            seg=(40, 12),
        )
        p.rev(
            [(0.0207, -0.004), (0.0235, -0.003), (0.0235, 0.003), (0.0207, 0.004)],
            'latao',
            (s * 0.088, 0.17, 0.028),
            seg=(40, 12),
        )
    p.push((0, 0.02, 0.108))
    p.rev(
        [(0, 0.0), (0.0265, 0.0), (0.0275, 0.003), (0.0325, 0.003), (0.034, 0), (0.034, -0.03), (0, -0.03)],
        'latao',
        ax='z',
        seg=(56, 16),
    )
    p.rev([(0, 0.0012), (0.0264, 0.0008)], 'esmalte', ax='z', seg=(48, 16), b=0)
    o = p.soh
    p.soh = True
    for i in range(11):
        a = -2.3 + i * 0.46
        p.caixa(0.0014, 0.0055, 0.001, 'tinta', (0.0215 * sin(a), 0.0215 * cos(a), 0.0018), rz(-a), b=0.0002)
    p.caixa(0.0018, 0.024, 0.0012, 'vermelho', (0.005, 0.006, 0.0026), rz(-0.7), b=0.0002)
    p.soh = o
    p.pop()
    p.tubo([(-0.02, -0.06, 0.1), (-0.0, -0.085, 0.118), (0.02, -0.06, 0.1)], 0.0065, 'latao')
    p.push((0, -0.045, 0.115))
    p.eng(0.021, 8, 0.006, 'vermelho', furo=0.55, dente=0.1)
    p.caixa(0.034, 0.004, 0.004, 'vermelho', b=0.001)
    p.caixa(0.004, 0.034, 0.004, 'vermelho', b=0.001)
    p.sext((0, 0, 0.004), (0, 0, 1), 0.005, 'latao')
    p.haste((0, 0, -0.03), (0, 0, 0), 0.0045, 'latao')
    p.pop()
    p.tubo([(-0.058, 0.17, 0.066), (-0.03, 0.2, 0.08), (0.03, 0.2, 0.08), (0.058, 0.17, 0.066)], 0.0075, 'cobre')
    p.tubo(
        [(0.058, -0.148, 0.066), (0.05, -0.175, 0.05), (-0.02, -0.17, 0.045), (-0.058, -0.15, 0.066)], 0.0065, 'cobre'
    )
    p.pop()
    return p


def calca():
    p = Peca('calca')
    p.osso = 0
    grossa(p, rec(D['calca'], lambda c: c[1] > 0.60), 'calca')
    return p


def bota(p):
    """perna direita humana: barra da calça para dentro da bota de cano alto"""
    p.osso = 10
    d = D['calca']
    grossa(p, rec(d, lambda c: c[0] > 0 and 0.425 < c[1] <= 0.60), 'calca')
    kn, an = j('lowerleg01.R'), j('foot.R')
    per = lambda q: (
        sum(
            W0[list(q)][:, i].mean()
            for i, b in enumerate(nomes)
            if b.endswith('.R') and b.startswith(('lowerleg', 'foot', 'toe'))
        )
        > 0.5
    )
    v, f, _ = sub(HV, [q for q in faces_de('body') if per(q) and HV[list(q)][:, 1].mean() < 0.445])
    n = normais(v, f)
    y = v[:, 1]
    e = np.interp(y, [0, 0.05, 0.1, 0.25, 0.42], [0.006, 0.008, 0.011, 0.013, 0.027])
    v = v + n * e[:, None]
    v[:, 1] = np.maximum(v[:, 1], 0.018)
    m = bpy.data.meshes.new('b')
    m.from_pydata(v.tolist(), [], [tuple(q) for q in f])
    o = bpy.data.objects.new('b', m)
    bpy.context.scene.collection.objects.link(o)
    s_ = o.modifiers.new('s', 'SOLIDIFY')
    s_.thickness = 0.012
    s_.offset = -1
    r = o.modifiers.new('r', 'REMESH')
    r.mode = 'VOXEL'
    r.voxel_size = 0.0052
    g = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    rv = np.array([x.co for x in g.vertices])
    rf = [tuple(q.vertices) for q in g.polygons]
    bpy.data.objects.remove(o)
    rv = alisa(rv, rf, 26, 0.55)
    rv = rv + normais(rv, rf) * 0.003
    y = rv[:, 1]
    am = np.exp(-(((y - 0.125) / 0.045) ** 2)) + 0.45 * np.exp(-(((y - 0.30) / 0.05) ** 2))
    w = (
        np.sin(y * 330 + 7 * np.sin(rv[:, 0] * 26 + 1) + 5 * np.sin(rv[:, 2] * 21) + 2 * np.sin(rv[:, 0] * 70)) * 0.5
        + 0.5
    )
    rv = rv + normais(rv, rf) * (am * (w**2) * 0.0055)[:, None]
    bz = np.clip((-0.13 - rv[:, 2]) / 0.1, 0, 1)
    rv[:, 1] += bz**2 * 0.008
    bh = (rv, rf)
    S = Sup(bh)
    m = bpy.data.meshes.new('b')
    m.from_pydata(rv.tolist(), [], rf)
    o = bpy.data.objects.new('b', m)
    bpy.context.scene.collection.objects.link(o)
    k = o.modifiers.new('d', 'DECIMATE')
    k.ratio = 700 / (2 * len(rf))
    g = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    lv = np.array([x.co for x in g.vertices])
    lf = [tuple(q.vertices) for q in g.polygons]
    bpy.data.objects.remove(o)
    p.malha(bh, (lv, lf), 'couro_e')
    pts = rv[rv[:, 1] < 0.045][:, [0, 2]]
    c = pts.mean(0)
    q = pts - c
    an_ = np.arctan2(q[:, 1], q[:, 0])
    rr = np.linalg.norm(q, axis=1)
    H = []
    for i in range(44):
        a = -pi + TAU * i / 44
        w = np.abs((an_ - a + pi) % TAU - pi) < 0.12
        H.append(c + V(cos(a), sin(a)) * rr[w].max() if w.any() else c)
    H = np.array(H)
    for _ in range(2):
        H = (np.roll(H, 1, 0) + 2 * H + np.roll(H, -1, 0)) / 4
    H = c + (H - c) * 1.03
    P2 = [(x, -z) for x, z in H]
    p.push((0, 0.012, 0), rx(-pi / 2))
    p.placa(P2, 0.016, 'borracha', b=0.003)
    p.placa(P2, 0.006, 'couro', (0, 0, 0.010), b=0.002)
    p.pop()
    hz = c[1] + 0.035
    cal = [q for q in P2 if -q[1] > hz]
    if len(cal) > 3:
        xs = [q[0] for q in cal]
        p.caixa(
            max(xs) - min(xs),
            0.022,
            0.075,
            'borracha',
            ((max(xs) + min(xs)) / 2, 0.004, max(-q[1] for q in cal) - 0.036),
            b=0.004,
        )
    for q in H:
        p.rebite(V(q[0], 0.0215, q[1]), (0, 1, 0), 0.0016, 'linha')
    for y_ in (0.16, 0.245, 0.34):
        P, Q = S.volta(
            (an[0] + (kn[0] - an[0]) * (y_ - 0.07) / 0.43, y_, -0.012),
            (0, 1, 0.1 if y_ < 0.2 else 0),
            N=22,
            of=0.001,
            R=0.2,
            ref=(1, 0, 0),
        )
        p.fita(P, Q, 0.021, 0.0034, 'couro', n=(3, 1), fechada=True)
        k = 1
        fivela(p, P[k] + Q[k] * 0.006, Q[k], P[k + 1] - P[k], 0.019)
    P, Q = S.volta((kn[0] - 0.003, 0.425, -0.02), (0, 1, 0.04), N=28, of=0.0, R=0.2)
    p.fita(P, Q, 0.02, 0.004, 'couro', n=(3, 1), fechada=True, costura=False)
    t = rv[:, 2] < rv[:, 2].min() + 0.062
    F = [q for q in rf if t[list(q)].all() and rv[list(q)][:, 1].mean() > 0.028]
    if F:
        a, b_, _ = sub(rv, F)
        a = a + normais(a, b_) * 0.0022
        o2 = p.soh
        p.soh = True
        p.malha((a, b_), None, 'latao')
        p.soh = o2


def joelheira(p):
    p.osso = 9
    S = Sup((D['calca']['v'], D['calca']['f']))
    q, n = S.raio((j('lowerleg01.R')[0] + 0.004, 0.545, -0.5), (0, 0, 1))
    for y in (0.575, 0.52):
        P, Q = S.volta((j('lowerleg01.R')[0] - 0.004, y, -0.02), (0, 1, 0), N=24, of=0.002, R=0.115)
        p.fita(P, Q, 0.017, 0.003, 'couro_e', n=(3, 1), fechada=True)
    p.push(q + n * 0.004, ry(0.05))
    p.casca(
        lambda u, v: (
            (u - 0.5) * 0.105 * (1 - 0.25 * abs(v - 0.5) * 2),
            (0.5 - v) * 0.125,
            -0.034 * (1 - ((u - 0.5) * 2) ** 2 * 0.8) * (1 - ((v - 0.5) * 2) ** 2 * 0.45) + 0.012,
        ),
        'latao',
        e=0.004,
        n=((30, 30), (6, 5)),
        borda=0.0028,
        mb='latao_v',
    )
    [p.rebite((sx * 0.038, sy * 0.044, -0.0045), (sx * 0.5, 0, -1), 0.0032, 'aco') for sx in (-1, 1) for sy in (-1, 1)]
    p.pop()


def manga(p):
    """manga direita da camisa, arregaçada"""
    p.osso = 3
    d = D['camisa']
    sh, el = j('upperarm01.R'), j('lowerarm01.R')
    dd = el - sh
    k = lambda q: (q - sh) @ dd / (dd @ dd)
    arm = [i for i, b in enumerate(nomes) if b.startswith(('upperarm', 'lowerarm')) and b.endswith('.R')]
    wv = W0[d['ix']][:, arm].sum(1)
    f0 = d['f0']
    ok = {id(q) for q in f0 if wv[list(q)].mean() > 0.42}
    ci = {tuple(np.round(d['v'][list(q)].mean(0), 6)): id(q) in ok for q in f0}
    hl = rec(d, lambda q: ci[tuple(np.round(q, 6))])
    hl = [
        (
            (lambda n: v - n * (0.006 * np.clip((0.36 - (v - sh) @ dd / (dd @ dd)) / 0.16, 0, 1))[:, None])(
                normais(v, f)
            ),
            f,
        )
        for v, f in hl
    ]
    grossa(p, hl, 'linho')
    u = norm(dd)
    M = Sup(*[hl[0]])
    for i, (t, r, h) in enumerate(((0.80, 0.0, 0.03), (0.885, 0.004, 0.032))):
        P, Q = M.volta(sh + dd * min(t, 0.8), u, N=24, of=0.004 + r, R=0.16)
        P = P + dd * (t - min(t, 0.8))

        def anel(hi, P=P, Q=Q, h=h):
            pr = (
                [(-0.002, -h / 2), (0.006, -h / 2 + 0.003), (0.0085, 0), (0.006, h / 2 - 0.003), (-0.002, h / 2)]
                if hi
                else [(-0.002, -h / 2), (0.0075, -h / 2 + 0.004), (0.0075, h / 2 - 0.004), (-0.002, h / 2)]
            )
            v = []
            for q, n in zip(P, Q):
                for a, b in pr:
                    v.append(q + n * a + u * b)
            return v, grade(len(P), len(pr), cu=True)

        p.par(anel, 'linho')


def carne(p, crit, sd, mat, osso, rubor=None):
    """pedaço de pele do corpo humano"""
    F = [q for q in faces_de('body') if crit(HV[list(q)].mean(0), q)]
    v, f, ix = sub(HV, F)
    hi = subdiv(v, f, sd)
    p.osso = osso
    p.malha(hi, (v, f), mat)


def bracoH(p, mat='pele0'):
    """braço direito humano: manga, antebraço nu, braçadeira de couro (a mão entra à parte)"""
    manga(p)
    nm = lambda q, *b: sum(W0[list(q)][:, nomes.index(x)].mean() for x in b)
    s0, e0 = j('upperarm01.R'), j('lowerarm01.R')
    carne(
        p,
        lambda c, q: (
            c[0] > 0
            and nm(q, 'upperarm02.R', 'lowerarm01.R', 'lowerarm02.R') > 0.35
            and (c - s0) @ (e0 - s0) > 0.56 * ((e0 - s0) @ (e0 - s0))
        ),
        2,
        mat,
        4,
    )
    el, wr = j('lowerarm01.R'), j('wrist.R')
    d = wr - el
    u = norm(d)
    bv, bf_, _ = sub(HV, [q for q in faces_de('body') if HV[list(q)].mean(0)[0] > 0.17])
    A = Sup((bv, bf_))
    p.osso = 4
    L = [A.volta(el + d * t, u, N=20, of=0.003, R=0.12, ref=(1, 0, 0)) for t in np.linspace(0.42, 0.97, 7)]

    def br(h):
        k = [0, 1, 2, 3, 4, 5, 6] if h else [0, 3, 6]
        v = []
        for i in k:
            v += list(L[i][0] + L[i][1] * (0.004 if 0 < i < 6 else 0.002))
        n = len(L[0][0])
        f = grade(len(k), n, cv=True)
        vi = []
        return v, f

    p.par(br, 'couro_e')
    for i in (1, 3, 5):
        P, Q = L[i]
        p.fita(P + Q * 0.004, Q, 0.014, 0.0028, 'couro', n=(3, 1), fechada=True)
        fivela(p, P[2] + Q[2] * 0.008, Q[2], P[3] - P[2], 0.013)
    p.placa_br = (L, el, d)


def parte(A, t):
    """fração t de uma rotação"""
    if t >= 1:
        return A
    if t <= 0:
        return np.eye(3)
    from mathutils import Matrix

    e, a = Matrix(A.tolist()).to_quaternion().to_axis_angle()
    return np.array(Matrix.Rotation(a * t, 3, e))


def maoH(p, mat='pele0', f=1):
    """mão direita humana no referencial do punho, com luva sem dedos. f: 1 fechada, 0 aberta, ou um valor por dedo {1: polegar ... 5: mínimo}"""
    fd_ = f if isinstance(f, dict) else dict.fromkeys(range(1, 6), f)
    v0, J0 = humano(musculo=0.78, peso=0.5, escala=0.975)
    w0 = J0[cabeca('wrist.R')]
    F = lambda i, k: J0[cabeca(f'finger{i}-{k}.R')]
    # base anatômica: dedos, dorso
    fd = norm(F(3, 1) - w0)
    lat = norm(F(2, 1) - F(5, 1))
    dor = norm(np.cross(fd, lat))
    A = np.stack([np.cross(lat, fd) * 1, lat, -fd], 1)
    A[:, 0] = norm(np.cross(A[:, 1], A[:, 2]))
    A[:, 1] = np.cross(A[:, 2], A[:, 0])
    G = A.T  # leva dedos para -z, indicador para +y, dorso para +x
    R = {}
    cur = {
        i: tuple(x + (y - x) * fd_[i] for x, y in L)
        for i, L in {
            2: ((0.12, 0.95), (0.18, 1.45), (0.1, 0.85)),
            3: ((0.08, 0.95), (0.18, 1.5), (0.1, 0.9)),
            4: ((0.1, 0.98), (0.2, 1.5), (0.1, 0.9)),
            5: ((0.16, 1.0), (0.22, 1.45), (0.12, 0.85)),
        }.items()
    }
    ey = G.T @ V(0, 1, 0)
    for i in (2, 3, 4, 5):
        for k in (1, 2, 3):
            R[f'finger{i}-{k}.R'] = rot(ey, cur[i][k - 1])
    J_ = lambda k: J0[cabeca(k)] if k != 'fim' else J0[cauda('finger1-3.R')]
    Rp = np.eye(3)
    for b_, c_, al in (
        ('finger1-1.R', 'finger1-2.R', (-0.50, 0.42, -0.62)),
        ('finger1-2.R', 'finger1-3.R', (-0.86, 0.02, -0.50)),
        ('finger1-3.R', 'fim', (-0.42, -0.14, -0.90)),
    ):
        d0 = norm(J_(c_) - J_(b_))
        A_ = entre(d0, G.T @ norm(V(*al)))
        A_ = parte(A_, fd_[1])
        R[b_] = Rp.T @ A_
        Rp = A_
    v, J2 = posa(v0, J0, R)
    nm = lambda q: sum(
        W0[list(q)][:, i].mean()
        for i, b in enumerate(nomes)
        if b.endswith('.R') and b.startswith(('wrist', 'finger', 'metacarpal'))
    )
    FA = [q for q in faces_de('body') if nm(q) > 0.45]
    vv, ff, ix = sub(v, FA)
    X = (vv - w0) @ G.T
    pu = V(0.03, -0.012, 0.055)
    X = X + pu
    # aproxima o punho do eixo do cabo
    hi = subdiv(X, ff, 2)
    p.malha(hi, (X, ff), mat)
    # luva: cópia inflada sem as pontas dos dedos
    pal = lambda q: (
        not any(W0[list(q)][:, nomes.index(f'finger{i}-{k}.R')].mean() > 0.4 for i in (2, 3, 4, 5) for k in (2, 3))
        and W0[list(q)][:, nomes.index('finger1-3.R')].mean() < 0.4
        and W0[list(q)][:, nomes.index('finger1-2.R')].mean() < 0.75
    )
    g, gf, _ = sub(v, [q for q in FA if pal(q)])
    g = (g - w0) @ G.T + pu
    gh = subdiv(g, gf, 2)
    gh = (gh[0] + normais(*gh) * 0.0022, gh[1])
    gl = (g + normais(g, gf) * 0.0024, gf)
    p.malha(gh, gl, 'couro')
    p.J2 = {k: (q - w0) @ G.T + pu for k, q in J2.items() if 'finger' in k or 'wrist' in k}
    S = Sup(gh)
    P, Q = S.volta(pu + V(0, 0, -0.004), (0, 0, 1), N=18, of=0.001, R=0.09, ref=(1, 0, 0))
    p.fita(P, Q, 0.02, 0.003, 'couro_e', n=(3, 1), fechada=True)
    q, n = S.raio((0.2, 0.004, 0.012), (-1, 0, 0))
    if q is not None:
        p.push(q, de_para(V(0, 0, 1), n))
        p.placa(
            [(-0.016, -0.02), (0.016, -0.02), (0.018, 0.012), (0, 0.022), (-0.018, 0.012)],
            0.003,
            'latao',
            b=0.0008,
            cantos=0.004,
        )
        [p.rebite((x, y, 0.0015), (0, 0, 1), 0.0018, 'aco') for x, y in ((-0.011, -0.014), (0.011, -0.014), (0, 0.014))]
        p.pop()


def bind(osso):
    """referencial de repouso de cada osso rígido: origem na junta, -y ao longo do membro, -z para a frente"""

    def F(a, b, frente=(0, 0, -1)):
        y = norm(a - b)
        z = -norm(V(*frente) - y * (V(*frente) @ y))
        return T4(a, np.stack([np.cross(y, z), y, z], 1))

    s = {3: 'R', 4: 'R', 5: 'R', 6: 'L', 7: 'L', 8: 'L', 9: 'R', 10: 'R', 11: 'L', 12: 'L'}.get(osso)
    if osso in (3, 6):
        return F(j('upperarm01.' + s), j('lowerarm01.' + s))
    if osso in (4, 7):
        return F(j('lowerarm01.' + s), j('wrist.' + s), (0, 1, -0.6))
    if osso in (5, 8):
        w, e = j('wrist.' + s), j('lowerarm01.' + s)
        z = norm(e - w)
        y = norm(V(0, 0.6, -1) - z * (V(0, 0.6, -1) @ z))
        R = np.stack([np.cross(y, z), y, z], 1)
        sx = 1 if s == 'R' else -1
        return T4(w - R @ V(sx * 0.03, -0.012, 0.055), R)
    if osso in (9, 11):
        return F(j('upperleg01.' + s), j('lowerleg01.' + s))
    if osso in (10, 12):
        return T4(j('lowerleg01.' + s))
    return np.eye(4)


ESP = np.diag([-1.0, 1, 1, 1])


def espelha(q, mapa={3: 6, 4: 7, 5: 8, 9: 11, 10: 12}):
    """espelha as peças já posicionadas"""
    r = Peca(q.nome + '_e')
    for A, B in ((r.H, q.H), (r.L, q.L)):
        for v, f, m, l, b in B:
            A.append((v * V(-1, 1, 1), [tuple(x[::-1]) for x in f], m, l, mapa.get(b, b)))
    return r


def monta_mec_braco():
    """braço mecânico direito já na pose de repouso"""
    q = Peca('bracoM')
    for osso, fs in ((3, (mec.braco_sup, mec.ombreira)), (4, (mec.cotovelo, mec.antebraco)), (5, (mec.mao_mec,))):
        a = Peca()
        [f(a) for f in fs]
        q.junta(a, bind(osso), osso)
    return q


def monta_perna_mec():
    q = Peca('pernaM')
    q.osso = 9
    grossa(q, rec(D['calca'], lambda c: c[0] > 0 and 0.515 < c[1] <= 0.60), 'calca')
    a = Peca()
    mec.soquete(a)
    q.junta(a, bind(9), 9)
    a = Peca()
    mec.canela(a)
    q.junta(a, bind(10), 10)
    return q


def monta_mao(mat='pele0'):
    q = Peca('maoH')
    a = Peca()
    maoH(a, mat)
    q.junta(a, bind(5), 5)
    return q


if __name__ == '__main__':
    limpa()
    L = Peca()
    for f in (tronco, caldeira, calca):
        L.junta(f())
    b = Peca()
    bracoH(b)
    L.junta(b)
    L.junta(monta_mao())
    b = Peca()
    bota(b)
    joelheira(b)
    print('bota', b.conta())
    L.junta(b)
    L.junta(espelha(monta_mec_braco()))
    q = monta_perna_mec()
    print('perna', q.conta())
    L.junta(espelha(q))
    print(L.conta())
    ho = para_blender(L.H, 'h')
    luzes(0.8)
    foto('r1.png', (-0.75, 1.2, -2.6), (0, 0.8, 0), w=800, h=1100, lente=58, spp=32)
    foto('r2.png', (0.35, 0.6, -1.5), (0, 0.33, -0.05), w=800, h=1100, lente=62, spp=40)
