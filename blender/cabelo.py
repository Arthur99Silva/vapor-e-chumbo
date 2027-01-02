# Cabelo estilizado: uma calota lisa rente ao crânio e mechas maciças por cima, sem fios. No jogo vira uma malha só.
from cab import *


def _s(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


def bloco(P, N_, w, e, raiz=0.72, ponta=3.3, crista=0.24, sulco=0.10, k=5, m=18, bojo=0.35, fim=0.60, ini=0):
    """mecha maciça: seção larga e abaulada com uma crista e dois vincos largos; afina até uma ponta cheia. w e e são meias medidas"""
    C = curva(P, k)
    K = len(C)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    T = L / L[-1]
    tg = norm(np.gradient(C, axis=0))
    N_ = np.asarray(N_, float)
    Q = np.array([np.interp(np.linspace(0, 1, K), np.linspace(0, 1, len(N_)), N_[:, c]) for c in range(3)]).T
    Q = norm(Q - tg * (Q * tg).sum(1, keepdims=True))
    B = np.cross(tg, Q)
    v = []
    for i, t in enumerate(T):
        r_ = (
            1 if not ini else 0.18 + 0.82 * (1 - (1 - min(1, t / ini)) ** 2) ** 0.5
        )  # começo arredondado, para o que não nasce debaixo de outra peça
        s = (raiz + (1 - raiz) * _s(t / bojo)) * max(0, 1 - t**ponta) ** fim + 0.05
        se = (0.62 + 0.38 * _s(t / 0.25)) * max(0, 1 - t ** (ponta * 1.15)) ** 0.62 + 0.06
        for j in range(m):
            a = TAU * j / m
            c, d = cos(a), sin(a)
            x = np.sign(c) * abs(c) ** 0.86
            y = np.sign(d) * abs(d) ** 0.9
            if d > 0:
                y = y * (1 + crista * (1 - abs(x)) - sulco * (0.5 + 0.5 * cos(TAU * x * 1.5 + pi)) * (1 - abs(x) ** 4))
            else:
                y *= 0.55
            v.append(C[i] + B[i] * x * w * s * r_ + Q[i] * y * e * se * r_)
    F = grade(K, m, cv=True)
    F = [f[::-1] for f in F] + [tuple(range(m)), tuple((K - 1) * m + j for j in range(m - 1, -1, -1))]
    v = np.array(v)
    return v, orienta(v, F)[0]


class Penteado:
    """junta as mechas de uma cabeça"""

    def __init__(s, h, p, mat):
        s.h = h
        s.p = p
        s.mat = mat
        s.L = []
        s.S = h.S

    def lado(s, sx, y, z):
        q, n = s.S.raio((sx * 0.5, y, z), (-sx, 0, 0))
        return q

    def tras(s, x, y):
        q, n = s.S.raio((x, y, 0.5), (0, 0, -1))
        return q

    def frente(s, x, y):
        q, n = s.S.raio((x, y, -0.6), (0, 0, 1))
        return q

    def mecha(s, P, w, e, alt=(0.0015, 0.0045, 0.002), tom='', livre=0, liso=1, **k):
        """P: pontos guia, puxados para a pele até a fração `livre` a partir da ponta; alt: altura na raiz, no meio e na ponta"""
        C = curva(P, 4)
        n = len(C)
        R = []
        Q = []
        for i, q in enumerate(C):
            t = i / (n - 1)
            x, nn = s.S.perto(q)
            al = np.interp(t, [0, 0.5, 1], alt)
            f = 0 if livre == 0 else _s((t - (1 - livre)) / livre)
            R.append((x + nn * al) * (1 - f) + (np.asarray(q) + nn * al * 0.3) * f)
            Q.append(nn)
        R = np.array(R)
        Q = np.array(Q)
        for _ in range(liso):
            R[1:-1] = (R[:-2] + 2 * R[1:-1] + R[2:]) / 4
            Q[1:-1] = norm(Q[:-2] + 2 * Q[1:-1] + Q[2:])
        for _ in range(3):
            Q[1:-1] = norm(Q[:-2] + 2 * Q[1:-1] + Q[2:])
        s.L.append((*bloco(R[::2] if n > 9 else R, Q[::2] if n > 9 else Q, w, e, **k), tom))
        return R, Q

    def solta(s, P, N_, w, e, tom='', **k):
        s.L.append((*bloco(P, N_, w, e, **k), tom))

    def capa(s, phi, esp=0.006, borda=0.008, tris=420, alis=6):
        s.h.cabeleira(s.p, s.mat, phi, esp, fios=0, borda=borda, tris=tris, alis=alis)

    def fecha(s, tris=900, voxel=0.0026, infl=0.0005, dentro=-0.0016):
        """detalhada: as mechas soltas, cada uma no seu tom; do jogo: tudo fundido, sem o que ficou dentro da pele"""
        for v, f, t in s.L:
            s.p.malha((v, f), None, s.mat + t)
        v, f = funde(*junta_v([(v, f) for v, f, _ in s.L]), voxel, tris, infl, 2)
        G = []
        for q in f:
            c = v[list(q)].mean(0)
            x, nn = s.S.perto(c)
            if (c - x) @ nn > dentro:
                G.append(q)
        v, f, _ = sub(v, G)
        s.p.malha(None, (v, f), s.mat)
        s.L = []
        return v, f


def sobrancelha(h, p, mat, lados=(-1, 1), k=1):
    """sobrancelha em bloco: uma peça só, cheia perto do nariz e fina na têmpora"""
    h.M.setdefault('sob', [])
    for sx in lados:
        P, N_ = h.curva_sobr(sx, 9)
        h.M['sob'].append((h.curva_sobr(sx)[0], 0.0022 * k**0.5))
        P = P + N_ * 0.0007
        a = dict(raiz=0.86, ponta=2.2, crista=0.30, sulco=0.12, bojo=0.25, fim=0.8, ini=0.14)
        p.malha(
            bloco(P, N_, 0.0040 * k**0.5, 0.0034 * k**0.5, k=5, m=16, **a),
            bloco(P[::2], N_[::2], 0.0041 * k**0.5, 0.0035 * k**0.5, k=2, m=7, **a),
            mat,
        )


def _volta(T, a, y):  # ponto do crânio visto de trás: a=0 é a nuca, positivo para a direita
    h = T.h
    q, n = T.S.raio((h.cen[0] + 0.5 * sin(a), y, h.cen[2] + 0.5 * cos(a)), (-sin(a), 0, -cos(a)))
    return q


def nuca(
    T,
    y0,
    y1,
    n=7,
    ab=1.06,
    w=0.0135,
    e=0.0062,
    salto=0,
    livre=0,
    sem=(),
    seed=1,
    cai=0.0,
    tom=('', '-', '', '+'),
    raiz_=0.001,
    **kw,
):
    """fileira de mechas largas que descem atrás e dos lados da orelha; salto: quanto a ponta vira para fora"""
    rg = np.random.default_rng(seed)
    O = sorted(range(n), key=lambda i: i % 2)
    for i in O:
        a = -ab + 2 * ab * i / (n - 1)
        k = 1 - 0.22 * abs(a) / ab
        lg = y1 + rg.uniform(-0.006, 0.006) + cai * abs(a) / ab
        d = V(sin(a), 0, cos(a))
        a2 = a * (1 - 0.10) + rg.uniform(-0.03, 0.03)
        P = [
            _volta(T, a, y0),
            _volta(T, a, y0 * 0.55 + lg * 0.45),
            _volta(T, a2, y0 * 0.2 + lg * 0.8),
            _volta(T, a2, lg),
        ]
        if salto:
            P[2] = P[2] + d * salto * 0.25
            P[3] = P[3] + d * salto + V(0, salto * 0.35, 0)
        T.mecha(P, w * k, e * (1.12 if i % 2 else 1), (raiz_, 0.0035, 0.0015), tom[i % len(tom)], livre=livre, **kw)


def acima(T, sx, w=0.0125, e=0.0062, y=0.054, fora=0, tom='+'):
    """mecha que passa por cima da orelha e vai para trás"""
    h = T.h
    ez, ey = h.orE[2], h.orE[1]
    o = V(sx, 0, 0)
    P = [
        T.lado(sx, h.oE[1] + y, ez - 0.044),
        T.lado(sx, ey + 0.050, ez - 0.020),
        T.lado(sx, ey + 0.042, ez + 0.010),
        T.lado(sx, ey + 0.022, ez + 0.040),
    ]
    if fora:
        P[2] = P[2] + o * fora * 0.4
        P[3] = P[3] + o * fora + V(0, fora * 0.3, fora * 0.3)
    T.mecha(P, w, e, (0.001, 0.004, 0.002), tom, livre=0.5 if fora else 0)


def costeleta(T, sx, topo, base, z, w=0.011, e=0.0056, inc=0.010, tom='', alt=(0.0008, 0.003, 0.001), **k):
    """bloco na frente da orelha: z é relativo à orelha, inc inclina a ponta para a frente"""
    h = T.h
    ez = h.orE[2]
    T.mecha(
        [T.lado(sx, topo * (1 - t) + base * t, ez + z - inc * t * t) for t in (0, 0.35, 0.7, 1)], w, e, alt, tom, **k
    )


# um penteado por classe; todos saem de baixo do chapéu
def cab_fuzileiro(h, p):
    """curto e certinho, franja de lado no lado humano"""
    T = Penteado(h, p, 'cab_preto')
    y = h.oE[1]
    ey = h.orE[1]
    f = T.frente
    ph = lambda q: min(
        y + 0.075 - q[1],
        (q[1] - (ey - 0.016 + 0.30 * max(0, q[2] - h.orE[2] - 0.02))) * 0.55,
        q[2] - (h.orE[2] - 0.030 + 0.12 * _s((ey + 0.03 - q[1]) / 0.04)),
        h.orelha(-1, q) * 0.03,
        h.orelha(1, q, 0.044, 0.034) * 0.03,
    )
    T.capa(ph, 0.0050, 0.006, 340)
    nuca(T, ey + 0.060, ey - 0.022, 7, 1.05, 0.0140, 0.0058)
    for sx in (-1, 1):
        acima(T, sx)
        costeleta(T, sx, y + 0.068, ey - 0.020, -0.047 if sx < 0 else -0.036, 0.0115 if sx < 0 else 0.008, 0.0046)
    T.mecha(
        [f(-0.030, y + 0.078), f(-0.044, y + 0.062), f(-0.056, y + 0.046), f(-0.063, y + 0.026)],
        0.0100,
        0.0060,
        tom='-',
    )
    T.mecha([f(-0.012, y + 0.078), f(-0.024, y + 0.060), f(-0.039, y + 0.046), f(-0.052, y + 0.040)], 0.0110, 0.0068)
    T.mecha(
        [f(0.008, y + 0.078), f(-0.002, y + 0.060), f(-0.014, y + 0.046), f(-0.028, y + 0.039)], 0.0100, 0.0062, tom='+'
    )
    return T.fecha(950)


def cab_batedora(h, p):
    """franja jogada para o lado, mecha no rosto e rabo de cavalo pela abertura da touca"""
    T = Penteado(h, p, 'cab_preto')
    y = h.oE[1]
    ey = h.orE[1]
    f = T.frente
    A = (0.0030, 0.0060, 0.0025)
    T.mecha(
        [f(-0.018, y + 0.058), f(-0.034, y + 0.043), f(-0.048, y + 0.026), f(-0.056, y + 0.002)], 0.0080, 0.0052, A, '-'
    )
    T.mecha([f(-0.020, y + 0.060), f(0.006, y + 0.045), f(0.032, y + 0.034), f(0.053, y + 0.010)], 0.0090, 0.0062, A)
    T.mecha(
        [f(-0.026, y + 0.058), f(-0.014, y + 0.041), f(0.006, y + 0.032), f(0.026, y + 0.030)],
        0.0078,
        0.0062,
        (0.003, 0.007, 0.004),
        '+',
    )
    G = [(0.064, y + 0.018, -0.095), (0.069, y - 0.012, -0.088), (0.064, y - 0.042, -0.094), (0.052, y - 0.062, -0.112)]
    T.mecha(G, 0.0088, 0.0058, (0.001, 0.0045, 0.003))
    b = T.tras(0, ey + 0.020) + V(0, 0, 0.0075)
    z = V(0, 0, 1)
    T.solta(
        [
            b - z * 0.008,
            b + V(0.001, 0.012, 0.020),
            b + V(0.006, 0.002, 0.046),
            b + V(0.005, -0.036, 0.056),
            b + V(-0.004, -0.074, 0.046),
        ],
        [V(0, 1, -0.2), V(0, 1, 0.3), V(0, 0.6, 1), V(0, 0, 1), V(0, -0.2, 1)],
        0.0190,
        0.0135,
        '',
        raiz=0.55,
        ponta=2.6,
    )
    T.solta(
        [
            b - z * 0.006 + V(0.006, 0, 0),
            b + V(0.010, 0.008, 0.018),
            b + V(0.019, -0.004, 0.040),
            b + V(0.020, -0.034, 0.050),
            b + V(0.013, -0.058, 0.050),
        ],
        [V(0.3, 1, -0.2), V(0.5, 1, 0.3), V(0.6, 0.5, 1), V(0.6, 0, 1), V(0.5, -0.2, 1)],
        0.0105,
        0.0085,
        '+',
        raiz=0.55,
    )
    T.solta(
        [
            b - z * 0.006 - V(0.006, 0, 0),
            b + V(-0.010, 0.007, 0.018),
            b + V(-0.016, -0.008, 0.039),
            b + V(-0.017, -0.040, 0.046),
            b + V(-0.016, -0.064, 0.040),
        ],
        [V(-0.3, 1, -0.2), V(-0.5, 1, 0.3), V(-0.6, 0.5, 1), V(-0.6, 0, 1), V(-0.5, -0.2, 1)],
        0.0105,
        0.0085,
        '-',
        raiz=0.55,
    )
    r = T.fecha(1050, infl=0.0004)
    p.push(b + V(0, 0.004, 0.006), rx(pi / 2 - 0.35))
    p.rev([(0.0125, -0.006), (0.0165, -0.0055), (0.0178, 0), (0.0165, 0.0055), (0.0125, 0.006)], 'latao', seg=(36, 14))
    p.pop()
    return r


def cab_caldeireiro(h, p):
    """raspado alto, mechas grossas e espetadas na nuca"""
    T = Penteado(h, p, 'cab_preto')
    y = h.oE[1]
    ey = h.orE[1]
    ph = lambda q: min(
        y + 0.053 - 0.012 * _s((q[2] - h.cen[2] + 0.03) / 0.1) - q[1],
        (q[1] - (ey - 0.014 + 0.25 * max(0, q[2] - h.orE[2] - 0.02))) * 0.55,
        q[2] - (h.orE[2] - 0.036 + 0.12 * _s((ey + 0.03 - q[1]) / 0.04)),
        h.orelha(-1, q) * 0.03,
        h.orelha(1, q) * 0.03,
    )
    T.capa(ph, 0.0050, 0.006, 340)
    nuca(T, ey + 0.045, ey - 0.020, 6, 1.0, 0.0150, 0.0066, 0.006, 0.3, seed=4, raiz_=-0.0022)
    for sx in (-1, 1):
        acima(T, sx, 0.0115, 0.0060, 0.046)
        costeleta(T, sx, y + 0.050, ey - 0.014, -0.050, 0.0135, 0.0054, 0.016)
    return T.fecha(850)


def cab_relojoeiro(h, p):
    """grisalho volumoso, tufos que viram para fora debaixo da aba e suíça larga"""
    T = Penteado(h, p, 'cab_gris')
    y = h.oE[1]
    ey = h.orE[1]
    ph = lambda q: min(
        y + 0.074 - q[1],
        (q[1] - (ey - 0.030 + 0.25 * max(0, q[2] - h.orE[2] - 0.02))) * 0.55,
        q[2] - (h.orE[2] - 0.036 + 0.10 * _s((ey + 0.03 - q[1]) / 0.04)),
        h.orelha(-1, q) * 0.03,
        h.orelha(1, q, 0.044, 0.034) * 0.03,
    )
    T.capa(ph, 0.0085, 0.008, 360)
    nuca(T, ey + 0.074, ey - 0.036, 7, 1.08, 0.0175, 0.0098, 0.026, 0.5, seed=7, ponta=2.3, fim=0.75)
    nuca(
        T, ey + 0.082, ey + 0.004, 6, 0.93, 0.0165, 0.0090, 0.014, 0.4, seed=9, tom=('+', '', '+'), ponta=2.3, fim=0.75
    )
    for sx in (-1, 1):
        acima(T, sx, 0.0165, 0.0100, 0.060, 0.010)
    costeleta(T, -1, y + 0.066, ey - 0.030, -0.045, 0.0130, 0.0088, 0.004, '-')
    costeleta(T, -1, y + 0.060, ey - 0.040, -0.060, 0.0135, 0.0100, 0.018)
    costeleta(T, 1, y + 0.064, ey - 0.028, -0.041, 0.0085, 0.0070, 0)
    return T.fecha(1250)


def cab_artilheiro(h, p):
    """suíças de urso até o queixo de ferro e topete enrolado debaixo da aba"""
    T = Penteado(h, p, 'cab_ruivo')
    y = h.oE[1]
    ey = h.orE[1]
    f = T.frente
    ph = lambda q: min(
        y + 0.074 - q[1],
        (q[1] - (ey - 0.022 + 0.25 * max(0, q[2] - h.orE[2] - 0.02))) * 0.55,
        q[2] - (h.orE[2] - 0.034 + 0.12 * _s((ey + 0.03 - q[1]) / 0.04)),
        h.orelha(-1, q) * 0.03,
        h.orelha(1, q) * 0.03,
    )
    T.capa(ph, 0.0065, 0.007, 360)
    nuca(T, ey + 0.076, ey - 0.028, 7, 1.05, 0.0150, 0.0078, 0.005, 0.25, seed=3)

    def su(q):
        t = (ey + 0.055 - q[1]) / 0.125
        c = h.orE[2] - 0.050 - 0.030 * max(0, t) ** 2
        return (
            min(0.0135 + 0.010 * max(0, t) - abs(q[2] - c), (ey + 0.066 - q[1]), q[1] - (ey - 0.064))
            if abs(q[0]) > 0.040
            else -0.02
        )

    T.capa(su, 0.0070, 0.006, 260)
    for sx in (-1, 1):
        acima(T, sx, 0.0150, 0.0080)
        costeleta(T, sx, y + 0.066, ey - 0.050, -0.043, 0.0135, 0.0088, 0.012, '-')
        costeleta(T, sx, y + 0.056, ey - 0.066, -0.058, 0.0150, 0.0112, 0.026)
        costeleta(T, sx, y - 0.002, ey - 0.064, -0.072, 0.0120, 0.0098, 0.032, '+', raiz=0.4)
        T.mecha(
            [f(sx * 0.032, y + 0.080), f(sx * 0.049, y + 0.066), f(sx * 0.060, y + 0.050), f(sx * 0.067, y + 0.034)],
            0.0125,
            0.0074,
            tom='-',
        )
    T.mecha(
        [f(-0.028, y + 0.080), f(-0.020, y + 0.061), f(-0.004, y + 0.050), f(0.013, y + 0.053)],
        0.0105,
        0.0084,
        (0.002, 0.0075, 0.008),
        '-',
    )
    T.mecha(
        [f(-0.020, y + 0.084), f(-0.006, y + 0.068), f(0.016, y + 0.060), f(0.035, y + 0.066)],
        0.0110,
        0.0092,
        (0.002, 0.009, 0.011),
        '+',
    )
    return T.fecha(1350)


def cab_galvanista(h, p):
    """risca no meio, faixas largas puxadas para trás e coque em espiral"""
    T = Penteado(h, p, 'cab_gris')
    y = h.oE[1]
    ey = h.orE[1]
    f = T.frente
    cq = T.tras(0, ey - 0.004) + V(0, 0, 0.017)
    ph = lambda q: min(
        y + 0.046 - 0.008 * _s((q[2] - h.cen[2] + 0.03) / 0.1) - q[1],
        (q[1] - (ey - 0.040 + 0.15 * max(0, q[2] - h.orE[2] - 0.02))) * 0.55,
        q[2] - (h.orE[2] - 0.030 + 0.12 * _s((ey + 0.03 - q[1]) / 0.04)),
        h.orelha(-1, q) * 0.03,
        h.orelha(1, q) * 0.03,
    )
    T.capa(ph, 0.0045, 0.007, 340)
    for sx in (-1, 1):
        for i, (a, b, z) in enumerate(
            ((0.028, 0.026, -0.016), (0.018, 0.014, 0.020), (-0.006, -0.010, 0.021), (-0.028, -0.028, 0.024))
        ):
            r0 = T.lado(sx, ey + a, h.orE[2] + z)
            m = _volta(T, sx * 0.62, ey + b * 0.72)
            fi = cq + V(sx * 0.018, b * 0.42, -0.010)
            T.mecha(
                [r0, (r0 + m) / 2, m, fi],
                0.0125 if i else 0.0100,
                0.0068 if i else 0.0042,
                (0.001, 0.0045, 0.003) if i else (0.0005, 0.0015, 0.003),
                ('', '+', '-', '')[i],
                ponta=6,
            )
        T.mecha(
            [f(sx * 0.003, y + 0.039), f(sx * 0.024, y + 0.036), f(sx * 0.045, y + 0.033), f(sx * 0.062, y + 0.030)],
            0.0070,
            0.0040,
            (0.0008, 0.0018, 0.001),
            '+' if sx < 0 else '',
            ponta=5,
        )
        ez = h.orE[2]
        T.mecha(
            [
                T.lado(sx, y - 0.022, ez - 0.046),
                T.lado(sx, y - 0.038, ez - 0.048),
                T.lado(sx, y - 0.056, ez - 0.043),
                T.lado(sx, y - 0.074, ez - 0.052) + V(sx * 0.005, 0, 0),
            ],
            0.0092,
            0.0060,
            (-0.0035, 0.0055, 0.005),
            '',
            livre=0.3,
            raiz=0.85,
            ponta=2.4,
            fim=0.75,
        )
    E = V(0.0270, 0.0240, 0.015)
    P = []
    N_ = []
    for t in np.linspace(0, 1, 26):
        th = 1.75 * (1 - t) ** 0.85 + 0.12
        fi = 1.0 + t * TAU * 1.9
        d = V(sin(th) * cos(fi), sin(th) * sin(fi), cos(th))
        P.append(cq + d * E * V(1, 1, 1.15))
        N_.append(norm(d / E + V(0, 0, 20)))
    T.solta(P, N_, 0.0108, 0.0098, '+', raiz=0.8, ponta=7, k=2, crista=0.3)
    T.solta(
        [cq + V(0, 0, -0.012), cq + V(0, 0, -0.002), cq + V(0, 0, 0.006), cq + V(0, 0, 0.0135)],
        [V(0, 1, 0)] * 4,
        0.021,
        0.019,
        '-',
        ponta=4,
    )
    r = T.fecha(1350)
    a, b = cq + V(-0.049, 0.020, 0.010), cq + V(0.049, -0.014, 0.010)
    p.haste(a, b, 0.0017, 'latao', seg=(12, 6))
    p.esf(0.0050, 'ouro', a, seg=(20, 9))
    return r
