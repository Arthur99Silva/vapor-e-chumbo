# Oficina: cada peça nasce em duas versões, a detalhada (hi, com chanfros e rebites) e a do jogo (lo). A luz e o relevo da primeira são assados na segunda.
import numpy as np, math
from math import pi, sin, cos

TAU = 2 * pi


def V(*a):
    return np.array(a, float)


def norm(a):
    a = np.asarray(a, float)
    return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)


def T4(t=(0, 0, 0), R=np.eye(3), s=1):
    M = np.eye(4)
    M[:3, :3] = R * s
    M[:3, 3] = t
    return M


def rx(a):
    c, s = cos(a), sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def ry(a):
    c, s = cos(a), sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def rz(a):
    c, s = cos(a), sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def de_para(a, b):
    a = norm(a)
    b = norm(b)
    c = np.cross(a, b)
    s = np.linalg.norm(c)
    d = a @ b
    if s < 1e-9:
        if d > 0:
            return np.eye(3)
        p = norm(np.cross(a, [1, 0, 0] if abs(a[0]) < 0.9 else [0, 1, 0]))
        return 2 * np.outer(p, p) - np.eye(3)
    k = c / s
    K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + s * K + (1 - d) * K @ K


def eixo_R(ax):
    return (
        {'y': np.eye(3), 'z': rx(pi / 2), '-z': rx(-pi / 2), 'x': rz(-pi / 2), '-x': rz(pi / 2), '-y': rx(pi)}[ax]
        if isinstance(ax, str)
        else de_para(V(0, 1, 0), V(*ax))
    )


def arredonda(P, b, n, fechado=False):
    """Arredonda os cantos de uma linha 2D com raio b e n segmentos."""
    P = [np.asarray(p, float) for p in P]
    o = []
    N = len(P)
    for i, p in enumerate(P):
        if not fechado and i in (0, N - 1):
            o.append(p)
            continue
        a, c = P[(i - 1) % N], P[(i + 1) % N]
        u, w = a - p, c - p
        lu, lw = np.linalg.norm(u), np.linalg.norm(w)
        if lu < 1e-9 or lw < 1e-9:
            continue
        u /= lu
        w /= lw
        ang = math.acos(max(-1, min(1, u @ w)))
        if ang > pi - 0.12:
            o.append(p)
            continue
        k = min(b, lu * 0.45, lw * 0.45)
        for j in range(n + 1):
            t = j / n
            o.append((1 - t) ** 2 * (p + u * k) + 2 * t * (1 - t) * p + t * t * (p + w * k))
    return o


def curva(P, n, fechada=False):
    """Catmull-Rom com n amostras por trecho."""
    P = np.asarray(P, float)
    N = len(P)
    o = []
    R = range(N if fechada else N - 1)
    for i in R:
        g = lambda k: P[k % N] if fechada else P[min(max(k, 0), N - 1)]
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for j in range(n):
            t = j / n
            o.append(
                0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3)
            )
    if not fechada:
        o.append(P[-1])
    return np.array(o)


def grade(nu, nv, cu=False, cv=False):
    F = []
    for i in range(nu if cu else nu - 1):
        for j in range(nv if cv else nv - 1):
            a = i * nv + j
            b = i * nv + (j + 1) % nv
            c = ((i + 1) % nu) * nv + (j + 1) % nv
            d = ((i + 1) % nu) * nv + j
            F.append((a, b, c, d))
    return F


KL = 1.0


def classe(m):
    """família do material: cada uma é assada só com os detalhes dela, para a pele não manchar o casaco e vice-versa"""
    if m.startswith('pele'):
        return 'pele'
    if m.startswith('cab_'):
        return 'pelo'
    if m in ('olho', 'time', 'linho', 'couro_t'):
        return m
    if m in ('feltro', 'cortica', 'la', 'calca', 'pano'):
        return 'pano'
    if m.startswith('couro') or m == 'borracha':
        return 'couro'
    return 'luz' if m in ('brilho', 'fogo', 'vidro', 'esmalte') else 'metal'


def nl(n, m=4):
    return max(m, int(round(n * KL)))


def polo(v, F):
    """solda os vértices coincidentes no eixo, para as tampas serem um disco só"""
    v = np.asarray(v, float)
    k = {}
    m = []
    o = []
    for p in v:
        c = (round(p[0], 7), round(p[1], 7), round(p[2], 7))
        if c not in k:
            k[c] = len(o)
            o.append(p)
        m.append(k[c])
    G = []
    for f in F:
        q = []
        for i in f:
            if m[i] not in q:
                q.append(m[i])
        if len(q) > 2:
            G.append(tuple(q))
    return np.array(o), G


def orienta(v, f):
    """peças fechadas: garante faces para fora pelo sinal do volume"""
    T = np.array([(q[0], q[i], q[i + 1]) for q in f for i in range(1, len(q) - 1)])
    vol = np.einsum('ij,ij->i', v[T[:, 0]], np.cross(v[T[:, 1]], v[T[:, 2]])).sum()
    E = np.concatenate([np.array([(q[i], q[(i + 1) % len(q)]) for q in f for i in range(len(q))])])
    n = len(v) + 1
    a = np.sort(E[:, 0] * n + E[:, 1])
    b = np.sort(E[:, 1] * n + E[:, 0])
    fechada = len(a) == len(b) and (a == b).all()
    return ([tuple(q[::-1]) for q in f] if fechada and vol < 0 else f), fechada


def acertar(v, f, m):
    """a parte deve ter as normais recalculadas? (não: roupas, pele e discos planos)"""
    if m.startswith('pele') or m in ('time', 'linho', 'calca') and len(f) > 800 and not fechada_(f):
        return False
    if orienta(v, f)[1]:
        return False  # fechada e coerente: o sinal do volume já resolveu
    e = np.sort(v.max(0) - v.min(0))
    if len(v) < 200 or True:
        c = v - v.mean(0)
        w = np.linalg.svd(c[:: max(1, len(c) // 400)], full_matrices=False)[1]
        if w[2] < 0.12 * w[1] and not fechada_(f):
            return False
    return True


def fechada_(f):
    E = np.sort(np.array([(q[i], q[(i + 1) % len(q)]) for q in f for i in range(len(q))]), 1)
    k = E[:, 0].astype(np.int64) * 10**7 + E[:, 1]
    return bool((np.unique(k, return_counts=True)[1] == 2).all())


class Peca:
    def __init__(s, nome='p'):
        s.nome = nome
        s.H = []
        s.L = []
        s.M = np.eye(4)
        s.st = []
        s.osso = 0
        s.soh = False
        s.sol = False
        s.grp = None
        s.gH = {}
        s.gL = {}

    def push(s, t=(0, 0, 0), R=np.eye(3), k=1):
        s.st.append(s.M.copy())
        s.M = s.M @ T4(t, R, k)
        return s

    def pop(s):
        s.M = s.st.pop()
        return s

    def _ad(s, hi, v, f, mat, liso=True):
        v = np.asarray(v, float)
        v = v @ s.M[:3, :3].T + s.M[:3, 3]
        if np.linalg.det(s.M[:3, :3]) < 0:
            f = [tuple(q[::-1]) for q in f]
        f = orienta(v, f)[0]
        A = s.H if hi else s.L
        A.append((v, f, mat, liso, s.osso))
        if s.grp:
            (s.gH if hi else s.gL)[len(A) - 1] = s.grp

    def par(s, fn, mat, t=(0, 0, 0), R=np.eye(3)):
        """fn(hi) -> (v,f)"""
        s.push(t, R)
        if not s.sol:
            s._ad(True, *fn(True), mat)
        if not s.soh:
            s._ad(False, *fn(False), mat)
        s.pop()
        return s

    # corpo de revolução em torno de y
    def rev(s, P, mat, t=(0, 0, 0), ax='y', seg=(48, 14), b=0.0012, sx=1, sz=1, arco=(0, TAU), R=None):
        def fn(h):
            n = seg[0] if h else (seg[1] if seg[1] < 7 else nl(seg[1], 5))
            Q = arredonda(P, b, 3) if h and b else [V(*p) for p in P]
            full = abs(arco[1] - arco[0] - TAU) < 1e-6
            v = []
            for i in range(n if full else n + 1):
                a = arco[0] + (arco[1] - arco[0]) * i / n
                c, z = cos(a), sin(a)
                for r, y in Q:
                    v.append((r * c * sx, y, r * z * sz))
            F = grade(n if full else n + 1, len(Q), cu=full)
            if P[0][0] < 1e-6 and P[-1][0] > 1e-6 and P[0][1] >= P[-1][1] - 1e-9:
                F = [f[::-1] for f in F]
            return polo(v, F)

        return s.par(fn, mat, t, eixo_R(ax) if R is None else R)

    def cil(s, r, h, mat, t=(0, 0, 0), ax='y', r2=None, seg=(40, 12), b=0.0012, oco=0):
        r2 = r if r2 is None else r2
        P = (
            [(oco, -h / 2), (r, -h / 2), (r2, h / 2), (oco, h / 2)]
            if not oco
            else [(oco, h / 2), (oco, -h / 2), (r, -h / 2), (r2, h / 2), (oco, h / 2)]
        )
        return s.rev(P, mat, t, ax, seg, b)

    def haste(s, a, b, r, mat, r2=None, seg=(24, 8), bv=0.0008):
        a = V(*a)
        b = V(*b)
        d = b - a
        l = np.linalg.norm(d)
        return s.cil(r, l, mat, (a + b) / 2, tuple(d / l), r2, seg, bv)

    def esf(s, r, mat, t=(0, 0, 0), e=(1, 1, 1), seg=(32, 10), R=np.eye(3)):
        def fn(h):
            n = seg[0] if h else nl(seg[1], 6)
            m = max(4, n // 2)
            v = []
            for i in range(n):
                for j in range(m + 1):
                    a = TAU * i / n
                    p = pi * j / m
                    v.append((r * sin(p) * cos(a) * e[0], -r * cos(p) * e[1], r * sin(p) * sin(a) * e[2]))
            return polo(v, grade(n, m + 1, cu=True))

        return s.par(fn, mat, t, R)

    def caixa(s, w, h, d, mat, t=(0, 0, 0), R=np.eye(3), b=0.003, lo=0, taper=(1, 1)):
        """caixa arredondada; lo=1 mantém um chanfro simples na versão do jogo; taper encolhe o topo em x,z"""

        def fn(hi):
            k = min(b, w * 0.45, h * 0.45, d * 0.45)
            n = 3 if hi else (1 if lo else 0)
            if n == 0:
                v = [
                    (sx * w / 2 * (taper[0] if sy > 0 else 1), sy * h / 2, sz * d / 2 * (taper[1] if sy > 0 else 1))
                    for sx in (-1, 1)
                    for sy in (-1, 1)
                    for sz in (-1, 1)
                ]
                return v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
            v = []
            F = []
            N = n + 2  # cubo esférico: cada face vira grade com cantos arredondados
            ang = [None] + [pi / 4 * (2 * i / n - 1) for i in range(n + 1)]
            gr = [-1.0] + [0] * 0
            cs = np.linspace(0, 1, n + 1)

            def faixa(L):
                return [(-L + k) - k * sin(pi / 2 * (1 - c)) * 1.0 for c in cs] + [
                    (L - k) + k * sin(pi / 2 * c) for c in cs
                ]

            # posição pela técnica: ponto interno + k * normal da esfera
            m = 2 * (n + 1)
            W = [w / 2 - k, h / 2 - k, d / 2 - k]

            def nn(i):
                if i <= n:
                    return -1 + i / n if n else 0
                return (i - n - 1) / n if n else 0

            for ax in range(3):
                for sg in (-1, 1):
                    o = len(v)
                    A, B = [(1, 2), (2, 0), (0, 1)][ax]
                    for i in range(m):
                        for j in range(m):
                            q = [0, 0, 0]
                            q[ax] = sg * 1.0
                            q[A] = nn(i)
                            q[B] = nn(j)
                            q = np.tan(np.array(q) * pi / 4)
                            q[ax] = sg
                            q = q / np.linalg.norm(q)
                            c = [0, 0, 0]
                            c[ax] = sg * W[ax]
                            c[A] = (-1 if i <= n else 1) * W[A]
                            c[B] = (-1 if j <= n else 1) * W[B]
                            p = np.array(c) + q * k
                            kt = p[1] / h + 0.5
                            p[0] *= 1 + (taper[0] - 1) * kt
                            p[2] *= 1 + (taper[1] - 1) * kt
                            v.append(p)
                    for f in grade(m, m):
                        f = tuple(o + x for x in f)
                        F.append(f if sg > 0 else f[::-1])
            return polo(v, F)

        return s.par(fn, mat, t, R)

    def placa(s, poly, e, mat, t=(0, 0, 0), R=np.eye(3), b=0.0015, cantos=0, furos=(), rl=None):
        """polígono xy extrudado em z, centrado, com chanfro; cantos>0 arredonda o contorno"""

        def fn(hi):
            P = [V(*p) for p in poly]
            if cantos:
                P = arredonda(P, cantos, 5 if hi else 2, True)
            P = np.array(P)
            ar = sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))
            if ar < 0:
                P = P[::-1]
            N = len(P)
            k = min(b, e * 0.45)
            prev = np.roll(P, 1, 0)
            nx = np.roll(P, -1, 0)
            d1 = norm(P - prev)
            d2 = norm(nx - P)
            n1 = np.stack([d1[:, 1], -d1[:, 0]], 1)
            n2 = np.stack([d2[:, 1], -d2[:, 0]], 1)
            m = norm(n1 + n2)
            m = m / np.maximum((m * n1).sum(1, keepdims=True), 0.35)
            A = [(0, k)] + (
                [(k * (1 - sin(pi / 2 * j / 3)), k * cos(pi / 2 * j / 3)) for j in range(4)][::-1] if False else []
            )
            lv = (
                [
                    (k, -e / 2),
                    (k * 0.3, -e / 2 + k * 0.3),
                    (0, -e / 2 + k),
                    (0, e / 2 - k),
                    (k * 0.3, e / 2 - k * 0.3),
                    (k, e / 2),
                ]
                if hi
                else [(0, -e / 2), (0, e / 2)]
            )
            v = []
            for off, z in lv:
                for i in range(N):
                    q = P[i] - m[i] * off
                    v.append((q[0], q[1], z))
            F = []
            L = len(lv)
            for j in range(L - 1):
                for i in range(N):
                    a = j * N + i
                    c = j * N + (i + 1) % N
                    F.append((a, c, c + N, a + N))
            F.append(tuple(range(N - 1, -1, -1)))
            F.append(tuple((L - 1) * N + i for i in range(N)))
            return v, F

        return s.par(fn, mat, t, R)

    def eng(s, r, n, e, mat, t=(0, 0, 0), ax='z', furo=0.35, raios=0, dente=0.16, b=0.0008, gira=0, lo=True):
        """engrenagem com dentes trapezoidais, aro, cubo e raios"""

        def anel(ro, ri, e, hi):
            if not hi and r < 0.03:
                k = nl(13, 8)
                R = ro * (1 - dente * 0.45)
                return [
                    (rr * cos(TAU * i / k), rr * sin(TAU * i / k), z)
                    for i in range(k)
                    for rr, z in ((ri, -e / 2), (R, -e / 2), (R, e / 2), (ri, e / 2))
                ], grade(k, 4, cu=True, cv=True)
            v = []
            K = 8 if hi else 4
            C = []
            for i in range(n):
                for u, q in ((0, 0), (0.18, 0), (0.34, 1), (0.66, 1), (0.82, 0)) if hi or lo else ((0, 0.5),):
                    C.append((TAU * (i + u) / n + gira, q))
            for a, q in C:
                R = ro * (1 - dente * (1 - q))
                for rr, z in (
                    ((ri, -e / 2), (R - b, -e / 2), (R, -e / 2 + b), (R, e / 2 - b), (R - b, e / 2), (ri, e / 2))
                    if hi
                    else ((ri, -e / 2), (R, -e / 2), (R, e / 2), (ri, e / 2))
                ):
                    v.append((rr * cos(a), rr * sin(a), z))
            m = 6 if hi else 4
            return v, grade(len(C), m, cu=True, cv=True)

        R = (
            {'z': np.eye(3), 'x': ry(pi / 2), 'y': rx(-pi / 2)}[ax]
            if isinstance(ax, str)
            else de_para(V(0, 0, 1), V(*ax))
        )
        s.push(t, R)
        ri = r * (0.66 if raios else furo)
        s.par(lambda h: anel(r, ri, e, h), mat)
        if raios:
            s.cil(r * 0.3, e * 1.5, mat, ax='z', seg=(28, 10), b=b)
            for i in range(raios):
                a = TAU * (i + 0.5) / raios
                s.caixa(
                    r * 0.13, r * 0.52, e * 0.7, mat, (r * 0.44 * cos(a), r * 0.44 * sin(a), 0), rz(a - pi / 2), b=b
                )
        s.pop()
        return s

    def tubo(s, P, r, mat, n=(8, 3), seg=(20, 8), fechado=False, r2=None, tampa=True):
        def fn(hi):
            C = curva(P, n[0] if hi else n[1], fechado)
            N = len(C)
            m = seg[0] if hi else nl(seg[1], 4)
            tg = norm(np.roll(C, -1, 0) - np.roll(C, 1, 0)) if fechado else norm(np.gradient(C, axis=0))
            u = norm(np.cross(tg[0], [0, 1, 0] if abs(tg[0][1]) < 0.9 else [1, 0, 0]))
            v = []
            for i in range(N):
                u = norm(u - tg[i] * (u @ tg[i]))
                w = np.cross(tg[i], u)
                rr = r if r2 is None else r + (r2 - r) * i / (N - 1)
                if callable(r):
                    rr = r(i / (N - 1))
                for j in range(m):
                    a = TAU * j / m
                    v.append(C[i] + (u * cos(a) + w * sin(a)) * rr)
            F = grade(N, m, cu=fechado, cv=True)
            F = [f[::-1] for f in F]
            if not fechado and tampa:
                F.append(tuple(range(m)))
                F.append(tuple((N - 1) * m + j for j in range(m - 1, -1, -1)))
            return v, F

        return s.par(fn, mat)

    def mola(s, a, b, R, r, voltas, mat):
        a = V(*a)
        b = V(*b)
        Q = de_para(V(0, 1, 0), b - a)
        l = np.linalg.norm(b - a)

        def fn(hi):
            if not hi:  # versão do jogo: um cilindro que recebe o relevo da mola
                n = 10
                v = [(R * cos(TAU * i / n), y, R * sin(TAU * i / n)) for i in range(n) for y in (0, l)]
                return v, grade(n, 2, cu=True)
            N = int(voltas * 22)
            C = np.array([(R * cos(TAU * i / 22), l * i / N, R * sin(TAU * i / 22)) for i in range(N + 1)])
            tg = norm(np.gradient(C, axis=0))
            v = []
            for i in range(N + 1):
                u = V(cos(TAU * i / 22), 0, sin(TAU * i / 22))
                w = np.cross(tg[i], u)
                for j in range(8):
                    q = TAU * j / 8
                    v.append(C[i] + (u * cos(q) + w * sin(q)) * r)
            return v, [f[::-1] for f in grade(N + 1, 8, cv=True)]

        return s.par(fn, mat, a, Q)

    def casca(s, S, mat, e=0.004, n=((40, 40), (8, 8)), b=0.0015, fecha_u=False, borda=0, mb=None):
        """chapa curva: S(u,v) -> ponto (externo), u,v em 0..1; espessura para dentro"""

        def fn(hi):
            nu, nv = n[0] if hi else n[1]
            U = np.linspace(0, 1, nu + (0 if fecha_u else 1), endpoint=not fecha_u)
            W = np.linspace(0, 1, nv + 1)
            P = np.array([[S(u, w) for w in W] for u in U], float)
            h = 1e-3
            Nn = np.array(
                [
                    [
                        norm(
                            np.cross(
                                np.subtract(S(min(u + h, 1), w), S(max(u - h, 0), w)),
                                np.subtract(S(u, min(w + h, 1)), S(u, max(w - h, 0))),
                            )
                        )
                        for w in W
                    ]
                    for u in U
                ]
            )
            mu, mv = len(U), len(W)
            v = []
            F = []
            if hi:  # borda arredondada: encolhe levemente e recua
                Q = P.copy()
                ext = P - 0 * Nn
                lay = [(0, ext), (1, P - Nn * e)]
            v = list(P.reshape(-1, 3)) + list((P - Nn * e).reshape(-1, 3))
            o = mu * mv
            F = grade(mu, mv, cu=fecha_u)
            F = F + [tuple(o + i for i in f[::-1]) for f in F]
            bd = lambda L, inv: [
                (L[i], L[i + 1], o + L[i + 1], o + L[i])[:: -1 if inv else 1] for i in range(len(L) - 1)
            ]
            if not fecha_u:
                F += bd([j for j in range(mv)], False)
                F += bd([(mu - 1) * mv + j for j in range(mv)], True)
            I = list(range(mu)) + ([0] if fecha_u else [])
            F += bd([i * mv for i in I], True)
            F += bd([i * mv + mv - 1 for i in I], False)
            return v, F

        s.par(fn, mat)
        if borda:  # friso ao redor da chapa
            K = 26
            L = (
                [S(0, k / K) for k in range(K)]
                + [S(k / K, 1) for k in range(K)]
                + [S(1, 1 - k / K) for k in range(K)]
                + [S(1 - k / K, 0) for k in range(K)]
            )
            s.tubo([L[i] for i in range(0, len(L), 2)], borda, mb or mat, n=(3, 1), seg=(10, 4), fechado=True)
        return s

    def rebite(s, p, n, r, mat='aco'):
        o = s.soh
        s.soh = True
        s.push(p, de_para(V(0, 1, 0), V(*n)))
        s.rev([(0, r * 0.62), (r * 0.55, r * 0.5), (r * 0.92, r * 0.18), (r, 0), (r, -r * 0.2)], mat, seg=(14, 6), b=0)
        s.pop()
        s.soh = o
        return s

    def paraf(s, p, n, r, mat='aco', g=0.4):
        o = s.soh
        s.soh = True
        s.push(p, de_para(V(0, 1, 0), V(*n)) @ ry(g))
        s.rev([(0, r * 0.55), (r * 0.8, r * 0.55), (r, r * 0.3), (r, -r * 0.2)], mat, seg=(20, 6), b=r * 0.12)
        s.caixa(r * 1.5, r * 0.2, r * 0.26, 'fuligem', (0, r * 0.5, 0), b=r * 0.02)
        s.pop()
        s.soh = o
        return s

    def sext(s, p, n, r, mat='aco', lo=False):
        o = s.soh
        s.soh = o or not lo
        s.push(p, de_para(V(0, 1, 0), V(*n)))
        s.rev([(0, r * 0.8), (r * 0.8, r * 0.8), (r, r * 0.62), (r, -r * 0.1)], mat, seg=(6, 6), b=0)
        s.rev([(0, r * 1.0), (r * 0.45, r * 1.0), (r * 0.52, r * 0.8)], mat, seg=(14, 6), b=0)
        s.pop()
        s.soh = o
        return s

    def fila(s, n, a, b, nr, r, mat='aco'):
        a = V(*a)
        b = V(*b)
        for i in range(n):
            s.rebite(a + (b - a) * (i / (n - 1) if n > 1 else 0.5), nr, r, mat)
        return s

    def fita(s, P, N, w, e, mat, n=(6, 2), fechada=False, costura=True):
        """correia: segue os pontos P com normal N(ponto,i)"""

        def cam(m):
            C = curva(P, m, fechada)
            Q = curva(N, m, fechada)
            tg = norm(np.roll(C, -1, 0) - np.roll(C, 1, 0)) if fechada else norm(np.gradient(C, axis=0))
            Q = norm(Q - tg * (Q * tg).sum(1, keepdims=True))
            return C, Q, np.cross(tg, Q)

        def fn(hi):
            C, Q, B = cam(n[0] if hi else n[1])
            k = e * 0.4
            pr = (
                [(-w / 2, 0), (-w / 2, e - k), (-w / 2 + k, e), (w / 2 - k, e), (w / 2, e - k), (w / 2, 0)]
                if hi
                else [(-w / 2, 0), (-w / 2, e), (w / 2, e), (w / 2, 0)]
            )
            v = [c + b * x + q * y for c, q, b in zip(C, Q, B) for x, y in pr]
            F = grade(len(C), len(pr), cu=fechada, cv=True)
            if not fechada:
                F.append(tuple(range(len(pr)))[::-1])
                F.append(tuple((len(C) - 1) * len(pr) + j for j in range(len(pr))))
            return v, [f[::-1] for f in F]

        s.par(fn, mat)
        if costura:
            o = s.soh
            s.soh = True
            C, Q, B = cam(10)
            L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
            m = int(L[-1] / 0.007)
            for sg in (-1, 1):
                for i in range(m):
                    p = [
                        np.array([np.interp((i + q) / m * L[-1], L, X[:, k]) for k in range(3)])
                        for q in (0.15, 0.7)
                        for X in (C,)
                    ]
                    qn = np.array([np.interp((i + 0.4) / m * L[-1], L, Q[:, k]) for k in range(3)])
                    bn = np.array([np.interp((i + 0.4) / m * L[-1], L, B[:, k]) for k in range(3)])
                    of = bn * sg * (w / 2 - 0.0035) + qn * (e + 0.0002)
                    s.haste(p[0] + of, p[1] + of, 0.0007, 'linha', seg=(6, 4), bv=0)
            s.soh = o
        return s

    def malha(s, hi, lo, mat):
        if hi:
            s._ad(True, hi[0], hi[1], mat)
        if lo:
            s._ad(False, lo[0], lo[1], mat)
        return s

    def junta(s, o, M=np.eye(4), osso=None):
        for A, B, ga, gb in ((s.H, o.H, s.gH, o.gH), (s.L, o.L, s.gL, o.gL)):
            for i, (v, f, m, l, b) in enumerate(B):
                if i in gb:
                    ga[len(A)] = gb[i]
                Q = s.M @ M
                w = v @ Q[:3, :3].T + Q[:3, 3]
                A.append(
                    (
                        w,
                        [tuple(q[::-1]) for q in f] if np.linalg.det(Q[:3, :3]) < 0 else f,
                        m,
                        l,
                        b if osso is None else osso,
                    )
                )
        return s

    def conta(s):
        return [sum(len(q) - 2 for p in X for q in p[1]) for X in (s.H, s.L)]
