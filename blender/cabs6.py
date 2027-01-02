from cabelo import *

ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))


def polar(p, R, Y, mat, n=((72, 20), (20, 5)), e=0.004, borda=0, mb=None, c=(0, 0, 0), **k):
    """superfície fechada em volta de y: R(a,v) raio, Y(a,v) altura; a=0 é a frente"""

    def S(u, v):
        a = TAU * u
        r = R(a, v)
        r = (r, r) if np.isscalar(r) else r
        return (c[0] - r[0] * sin(a), c[1] + Y(a, v), c[2] - r[1] * cos(a))

    p.casca(S, mat, e=e, n=n, fecha_u=True)
    if borda:
        p.tubo([S(i / 36, 1) for i in range(36)], borda, mb or mat, n=(2, 1), seg=(10, 4), fechado=True)
    return S


def faixa(p, S, v0, v1, mat, of=0.003, n=((88, 4), (22, 1))):
    def F(u, t):
        q = np.array(S(u, v0 + (v1 - v0) * t))
        c = np.array(S(u, 0.5))
        d = norm(q * V(1, 0, 1) - V(0, 0, S(0, 0.5)[2] * 0.5 + S(0.5, 0.5)[2] * 0.5))
        return tuple(q + d * of)

    p.casca(F, mat, e=0.003, n=n, fecha_u=True)


def meia(h, sx, x0=0.004, cima=0.055, baixo=-0.05):
    """região: metade do rosto, com borda sinuosa"""
    o = h.oE if sx < 0 else h.oD

    def phi(q):
        t = q[1] - o[1]
        b = x0 + 0.010 * sin(t * 38 + 0.6) + 0.012 * ss(0.01, 0.05, t) + 0.016 * ss(-0.012, -0.05, t)
        return min(q[0] * sx - b, cima - t, t - baixo, (0.045 - (q[2] - o[2])) * 1.0)

    return phi


OLHO = {'expression/units/caucasian/eye-left-opened-up': 0.38, 'expression/units/caucasian/eye-right-opened-up': 0.38}


def fuzileiro(p):
    h = Cab(
        musculo=0.7,
        peso=0.55,
        velho=0.12,
        raca=dict(caucasian=0.75, african=0.25),
        det={
            **OLHO,
            'head/head-square': 0.5,
            'chin/chin-width-incr': 0.45,
            'nose/nose-hump-incr': 0.5,
            'nose/nose-scale-vert-incr': 0.3,
            'cheek/l-cheek-bones-incr': 0.4,
            'cheek/r-cheek-bones-incr': 0.4,
        },
    )
    h.M['barba'] = 0.75
    h.M['sujo'] = 0.22
    h.rosto(p, 'pele4', fora=lambda q: q[1] > h.oE[1] + 0.075)
    h.olhos(p, 'iris_c', (-1,))
    h.M['sobk'] = 0.35
    sobrancelha(h, p, 'cab_preto', (-1,), 1.1)
    phi = meia(h, 1, 0.006, 0.062, -0.046)
    SP = chapa(p, h.v, h.f, phi, 0.0032, 0.004, 'latao', 0.0019, 'latao_v', 0.012)
    h.lente(p, 1, r=0.0215)
    orelha_mec(h, p, 1)
    # placa menor sobre a maçã do rosto e tubo da óptica até a orelha
    a, n = SP.raio((h.oD[0] + 0.020, h.oD[1] + 0.026, -0.6), (0, 0, 1))
    b = h.orD + V(0.008, 0.012, -0.004)
    p.push(a, de_para(V(0, 1, 0), n))
    p.rev([(0, 0.004), (0.0055, 0.004), (0.0068, 0.0024), (0.0068, -0.002), (0, -0.002)], 'latao', seg=(24, 9))
    p.pop()
    p.tubo(
        [
            a + n * 0.001,
            a + n * 0.008,
            a + V(0.020, 0.006, 0.004),
            V(h.orD[0] + 0.004, a[1] + 0.002, h.orE[2] - 0.030),
            b + V(0.002, 0.012, -0.004),
            b,
        ],
        0.0033,
        'cobre',
    )
    CAB = cab_fuzileiro(h, p)
    h.bigode(p, 'cab_preto', 0.034, 1.02, 0.10, 0, 0.42)
    # capacete de cortiça
    c = h.cen + V(0, 0.012, 0.004)
    inc = 0.07
    y0 = 0.018
    R = lambda a, v: (0.104 + 0.004 * cos(2 * a)) * cos(v * 0) if False else 1
    dome = lambda a, v: (
        lambda t: ((0.100 * sin(t) ** 0.86 + 0.002, (0.121 + 0.004 * cos(a)) * sin(t) ** 0.86 + 0.002))
    )(0.02 + v * (pi / 2 - 0.02))
    Yd = lambda a, v: y0 + 0.104 * cos((0.02 + v * (pi / 2 - 0.02))) ** 0.92 - 0.018 * cos(a) * 0
    p.push(c + V(0, 0.012, 0.006), rx(0.09))
    S = polar(p, dome, Yd, 'cortica', ((84, 30), (22, 7)), 0.005)
    aba = lambda a, v: (
        0.101 + 0.045 * v + 0.004 * cos(2 * a) * v,
        0.122 + (0.052 + 0.02 * (cos(a) > 0) * cos(a) + 0.014 * (cos(a) < 0) * -cos(a)) * v,
    )
    Ya = lambda a, v: y0 + 0.004 - (0.030 * v**1.4 + 0.012 * v * cos(a) ** 2)
    polar(p, aba, Ya, 'cortica', ((84, 14), (22, 3)), 0.005, 0.0028, 'couro')
    faixa(p, S, 0.80, 1.0, 'time', 0.0035)
    faixa(p, S, 0.79, 0.815, 'couro', 0.005)
    o = p.soh
    p.soh = True
    for i in range(6):
        a = TAU * (i + 0.5) / 6
        p.tubo(
            [
                np.array(S((i + 0.5) / 6, v)) * 1.0 + norm(np.array(S((i + 0.5) / 6, v)) - V(0, y0, 0)) * 0.0006
                for v in np.linspace(0.08, 0.78, 8)
            ],
            0.0016,
            'couro_c',
            seg=(8, 4),
        )
    p.soh = o
    p.rev(
        [(0, 0.014), (0.006, 0.012), (0.011, 0.006), (0.013, 0.0), (0.013, -0.006), (0, -0.006)],
        'latao',
        (0, y0 + 0.104, 0),
        seg=(40, 10),
    )
    q = np.array(S(0, 0.72))
    p.push(q + V(0, -0.006, -0.004), rx(0.12))
    p.rev(
        [(0, 0.003), (0.014, 0.003), (0.016, 0.0055), (0.019, 0.0045), (0.019, -0.004), (0, -0.004)],
        'latao',
        ax='-z',
        seg=(48, 14),
    )
    p.eng(0.0125, 9, 0.003, 'ouro', (0, 0, -0.0045), furo=0.35)
    p.pop()
    p.pop()
    # jugular: laço esticado pelo rosto, pela placa e por baixo do queixo
    SU = Sup((h.v, h.f), (SP.v, SP.f), CAB)
    q = h.queixo + V(0, -0.012, 0.022)
    t = V(0, h.oE[1] + 0.05, h.orE[2] - 0.026)
    nn = np.cross(V(1, 0, 0), norm(t - q))
    mid = V(0, h.boca[1] + 0.03, 0)
    mid = q + (t - q) * ((mid[1] - q[1]) / (t[1] - q[1]))
    P, Q = (
        cinta(p, SU, mid, nn, -1, TAU + 1, 0.011, 0.0026, 'couro_e', 0.0016, ref=(0, 1, 0), passo=0.011)
        if False
        else cinta(p, SU, mid, nn, 0.52, TAU - 0.52, 0.011, 0.0026, 'couro_e', 0.0016, ref=(0, 1, 0), passo=0.011)
    )
    k = int(np.argmin(abs(P[:, 1] - (h.boca[1] + 0.028)) + (P[:, 0] > 0) * 9))
    fivela(p, P[k] + Q[k] * 0.0042, Q[k], P[k + 1] - P[k], 0.0105)
    return h


def batedora(p):
    h = Cab(
        sexo=0,
        musculo=0.55,
        peso=0.42,
        velho=0.05,
        raca=dict(african=0.65, caucasian=0.35),
        det={
            **{k: 0.12 for k in OLHO},
            'head/head-oval': 0.4,
            'mouth/mouth-lowerlip-volume-incr': 0.3,
            'cheek/l-cheek-bones-incr': 0.5,
            'cheek/r-cheek-bones-incr': 0.5,
        },
    )
    h.M['sujo'] = 0.16
    h.rosto(p, 'pele1', fora=lambda q: q[1] > h.oE[1] + 0.066 or q[2] > h.orE[2] + 0.03 and q[1] > h.queixo[1] + 0.01)
    h.olhos(p, 'iris_v')
    h.M['sobk'] = 0.3
    sobrancelha(h, p, 'cab_preto', (-1, 1), 0.72)
    o_ = h.boca
    # mandíbula e bochecha esquerda de latão
    phi = lambda q: (
        min(
            (-q[0] - (-0.012 + 0.03 * ss(-0.01, 0.03, q[1] - o_[1]) + 0.005 * sin(q[1] * 60))),
            (h.oE[1] - 0.017 - q[1]),
            q[1] - (h.queixo[1] - 0.022),
            h.orE[2] + 0.022 - q[2],
        )
        if not (abs(q[0]) < 0.031 and abs(q[1] - o_[1]) < 0.0125 and q[2] < o_[2] + 0.02)
        else -1
    )
    chapa(p, h.v, h.f, phi, 0.0026, 0.0035, 'latao', 0.0016, 'latao_v', 0.011, 0.0015)
    orelha_mec(h, p, -1, 0.9)
    for i in range(3):
        y = o_[1] - 0.012 - i * 0.0095
        q, n = h.S.raio((-0.046 + 0.002 * i, y, -0.6), (0, 0, 1))
        p.tubo(
            [q + n * 0.0065 + V(0.012, 0.002, 0), q + n * 0.0075, q + n * 0.0065 + V(-0.014, 0.003, 0.006)],
            0.0022,
            'cobre',
        )
    # touca de couro que segue o crânio
    c = h.cen
    vv, ff = subdiv(h.v, h.f, 0)
    linha = lambda q: h.oE[1] + 0.046 - 0.02 * ss(0.03, 0.07, abs(q[0])) - 1.0 * 0
    phi = lambda q: max(
        min(q[1] - (h.oE[1] + 0.044 - 0.07 * ss(0.045, 0.066, abs(q[0]))), 1),
        min(q[2] - (h.orE[2] - 0.030), q[1] - (h.queixo[1] - 0.006 + 0.5 * max(0, -(q[2] - h.orE[2] - 0.02)))),
    )
    S = chapa(p, h.v, h.f, phi, 0.0075, 0.004, 'couro_t', 0.0026, 'couro', 0, liso=14, lo=900)
    for x in (-0.03, 0, 0.03):
        L = [
            S.raio((x + 0.0, c[1] + 0.5 * cos(a), c[2] - 0.5 * sin(a)), (0, -cos(a), sin(a)))
            for a in np.linspace(1.05, -1.35, 11)
        ]
        L = [l for l in L if l[0] is not None]
        p.fita([q for q, n in L], [n for q, n in L], 0.007, 0.0016, 'couro_e', n=(5, 1))
    for sx in (-1, 1):
        q = (h.orE if sx < 0 else h.orD) + V(sx * 0.004, 0.004, 0)
        p.push(q)
        X = 'x' if sx > 0 else '-x'
        p.rev(
            [
                (0, 0.0135),
                (0.012, 0.0135),
                (0.016, 0.0115),
                (0.024, 0.0095),
                (0.029, 0.004),
                (0.029, -0.012),
                (0, -0.012),
            ],
            'couro',
            ax=X,
            seg=(56, 14),
        )
        p.rev([(0, 0.017), (0.0085, 0.0165), (0.0125, 0.013), (0, 0.012)], 'latao', ax=X, seg=(40, 12))
        p.pop()
    q, n = S.raio((0, h.oE[1] + 0.052, -0.6), (0, 0, 1))
    oculos(h, p, q[1] + 0.008, q[2] - 0.004, 0.34, 'latao', 'vidro', 0.0245)
    P, Q = S.volta((0, h.oE[1] + 0.063, c[2]), (0, 1, 0.25), 0.45, TAU - 0.45, N=26, of=0.002, R=0.25)
    p.fita(P, Q, 0.017, 0.003, 'couro_e', n=(3, 1))
    cab_batedora(h, p)
    # cachecol
    N1 = j('neck01')
    sr = np.random.default_rng(4)
    for k, (y, r, t, g) in enumerate(
        ((1.492, 0.057, 0.0165, 0), (1.513, 0.054, 0.0155, 1.7), (1.476, 0.061, 0.015, 3.4))
    ):
        p.tubo(
            [
                (r * 1.05 * cos(a), y + 0.006 * sin(a * 2 + g) + 0.010 * sin(a), -0.040 + r * sin(a) * 1.14)
                for a in np.linspace(0, TAU, 15)[:-1]
            ],
            lambda u, t=t, g=g: t * (1 + 0.13 * sin(u * 38 + g) + 0.08 * sin(u * 71)),
            'time',
            n=(5, 1),
            seg=(24, 14),
            fechado=True,
        )
    return h


def caldeireiro(p):
    h = Cab(
        musculo=0.85,
        peso=0.85,
        velho=0.2,
        raca=dict(asian=0.55, caucasian=0.45),
        det={
            **OLHO,
            'head/head-round': 0.6,
            'head/head-fat-incr': 0.35,
            'nose/nose-scale-horiz-incr': 0.5,
            'neck/neck-scale-horiz-incr': 0.15,
        },
    )
    h.M['barba'] = 0.35
    h.M['sujo'] = 0.6
    h.rosto(p, 'pele0', fora=lambda q: q[1] > h.oE[1] + 0.054)
    h.olhos(p, 'iris_c', (1,))
    h.M['sobk'] = 0.35
    sobrancelha(h, p, 'cab_preto', (1,), 1.35)
    cab_caldeireiro(h, p)
    h.lente(p, -1, 'gun', 0.0235, z=0.013)
    # respirador
    c = h.boca
    phi = lambda q: min(
        0.040 - abs(q[0]) * (1 + 0.0),
        (h.nariz[1] + 0.004 - 14 * q[0] ** 2 * 1.4) - q[1],
        q[1] - (h.queixo[1] + 0.002),
        h.boca[2] + 0.045 - q[2],
    )
    S = chapa(p, h.v, h.f, phi, 0.011, 0.005, 'gun', 0.0026, 'latao', 0.0125, 0.0018, 'latao', liso=16)
    q, n = S.raio((0, c[1] - 0.004, -0.6), (0, 0, 1))
    p.push(q, rx(0.1))
    p.rev(
        [
            (0, 0.012),
            (0.012, 0.012),
            (0.0135, 0.0165),
            (0.0185, 0.0165),
            (0.0205, 0.0125),
            (0.0205, -0.006),
            (0, -0.006),
        ],
        'latao',
        ax='-z',
        seg=(56, 16),
    )
    o = p.soh
    p.soh = True
    for i in range(-2, 3):
        p.caixa(0.0018, 0.021 - abs(i) * 0.003, 0.004, 'gun', (i * 0.0046, 0, -0.0135), b=0.0006)
    p.soh = o
    p.pop()
    for sx in (-1, 1):
        q, n = S.raio((sx * 0.033, c[1] - 0.012, -0.6), (0, 0, 1))
        d = norm(V(sx * 0.75, -0.25, -0.55))
        R = de_para(V(0, 1, 0), d)
        p.push(q - d * 0.002, R)
        p.rev(
            [
                (0, -0.004),
                (0.0165, -0.004),
                (0.0165, 0.004),
                (0.0195, 0.006),
                (0.0195, 0.026),
                (0.0165, 0.029),
                (0.0, 0.029),
            ],
            'cobre',
            seg=(48, 14),
        )
        p.rev([(0.0193, 0.0085), (0.0208, 0.0095), (0.0208, 0.0125), (0.0193, 0.0135)], 'latao', seg=(48, 14))
        o = p.soh
        p.soh = True
        [
            p.cil(0.0016, 0.002, 'fuligem', (0.009 * cos(a), 0.0292, 0.009 * sin(a)), seg=(8, 4), b=0)
            for a in np.linspace(0, TAU, 9)[:-1]
        ]
        p.cil(0.002, 0.002, 'fuligem', (0, 0.0292, 0), seg=(8, 4), b=0)
        p.soh = o
        p.pop()
    # tirante do respirador: um laço só, por baixo das orelhas e pela nuca
    SU = Sup((h.v, h.f))
    a = V(0, c[1] + 0.002, S.raio((0, c[1], -0.6), (0, 0, 1))[0][2])
    b = V(0, h.orE[1] - 0.040, h.cen[2] + 0.08)
    nn = np.cross(V(1, 0, 0), norm(b - a))
    mid = a + (b - a) * 0.55
    P, Q = cinta(p, SU, mid, nn, 0.62, TAU - 0.62, 0.014, 0.0028, 'couro_e', 0.0018, passo=0.012)
    k = int(np.argmin(np.linalg.norm(P - V(-0.055, mid[1], h.orE[2] + 0.035), axis=1)))
    fivela(p, P[k] + Q[k] * 0.0045, Q[k], P[k + 1] - P[k], 0.0135)
    for sx in (-1, 1):
        k = 0 if (P[0][0] * sx > 0) else -1
        q, n = S.perto(P[k])
        p.push(P[k] + Q[k] * 0.002, de_para(V(0, 1, 0), Q[k]))
        p.rev([(0, 0.0055), (0.006, 0.0055), (0.0095, 0.003), (0.0095, -0.003), (0, -0.003)], 'latao', seg=(32, 10))
        p.pop()
    # calota de ferro rebitada e viseira de solda levantada
    phi = lambda q: min(q[1] - (h.oE[1] + 0.047 - 0.012 * ss(0, 0.1, q[2] - h.cen[2] + 0.03) + 0.0 * q[0]), 1)
    S = chapa(
        p,
        h.v,
        h.f,
        phi,
        0.0095,
        0.004,
        'ferro',
        0.0036,
        'latao',
        0.021,
        0.0032,
        'latao',
        liso=22,
        lo=500,
        rec_reb=0.011,
    )
    for sx in (-1, 1):
        q, n = S.raio((sx * 0.5, h.oE[1] + 0.066, h.cen[2] - 0.012), (-sx, 0, 0))
        p.push(q + n * 0.003)
        X = 'x' if sx > 0 else '-x'
        p.rev(
            [(0, 0.013), (0.008, 0.013), (0.0095, 0.010), (0.0165, 0.008), (0.0165, -0.004), (0, -0.004)],
            'latao',
            ax=X,
            seg=(44, 12),
        )
        p.pop()
        hx = q
    yv = h.oE[1] + 0.066
    zv = h.cen[2] - 0.012
    p.push((0, yv + 0.004, zv + 0.004), rx(0.52))
    S2 = lambda u, v: (
        (0.0965 - 0.004 * v) * sin(-1.36 + 2.72 * u),
        0.088 - 0.135 * v,
        -(0.112 - 0.004 * v + 0.0 * u) * cos(-1.36 + 2.72 * u),
    )
    p.casca(S2, 'ferro', e=0.005, n=((56, 36), (12, 4)), borda=0.0032, mb='latao')
    p.push((0, 0.03, -0.1125))
    p.placa([(-0.05, -0.02), (0.05, -0.02), (0.05, 0.02), (-0.05, 0.02)], 0.012, 'latao', b=0.002, cantos=0.006)
    p.caixa(0.084, 0.026, 0.004, 'brilho', (0, 0, -0.0055), b=0.001)
    [p.caixa(0.004, 0.03, 0.005, 'gun', (x, 0, -0.0065), b=0.001) for x in (-0.028, 0, 0.028)]
    [p.paraf((x, y, -0.006), (0, 0, -1), 0.0026) for x in (-0.0455, 0.0455) for y in (-0.0155, 0.0155)]
    p.pop()
    for i in range(9):
        q = np.array(S2(0.06 + i * 0.11, 0.9))
        p.rebite(q, norm(q * V(1, 0, 1)), 0.003, 'latao')
    p.pop()
    return h


def relojoeiro(p):
    h = Cab(
        musculo=0.45,
        peso=0.35,
        velho=0.85,
        raca=dict(caucasian=1),
        det={
            **OLHO,
            'head/head-rectangular': 0.5,
            'nose/nose-hump-incr': 0.7,
            'nose/nose-scale-depth-incr': 0.4,
            'chin/chin-prominent-incr': 0.3,
        },
    )
    h.M['sujo'] = 0.08
    h.rosto(p, 'pele2', fora=lambda q: q[1] > h.oE[1] + 0.072)
    h.olhos(p, 'iris_a', (-1,))
    h.M['sobk'] = 0.2
    sobrancelha(h, p, 'cab_gris', (-1,), 1.55)
    h.bigode(p, 'cab_gris', 0.045, 1.22, 0.80, 0, 0.30)
    cab_relojoeiro(h, p)
    # meio rosto de relógio: moldura aberta com engrenagens à vista
    ph = meia(h, 1, 0.008, 0.058, -0.062)
    o1 = h.oD
    S0 = Sup((h.v, h.f))
    cg, _ = h.S.raio((o1[0] + 0.012, o1[1] - 0.040, -0.6), (0, 0, 1))
    phi = lambda q: min(ph(q), max((q[0] - cg[0]) ** 2 / 0.0185**2 + (q[1] - cg[1]) ** 2 / 0.0205**2 - 1, -1) * 0.012)
    chapa(p, h.v, h.f, phi, 0.0036, 0.0045, 'latao', 0.0018, 'ouro', 0.0115, 0.0016, 'gun')
    h.lente(p, 1, 'ouro', 0.0205)
    q, n = h.S.raio((cg[0], cg[1], -0.6), (0, 0, 1))
    p.push(q + n * 0.0012, de_para(V(0, 0, 1), n))
    p.rev([(0, 0), (0.022, 0)], 'fuligem', ax='z', seg=(30, 10), b=0)
    p.eng(0.0125, 14, 0.0028, 'ouro', (-0.004, 0.004, 0.0022), furo=0.3, raios=0)
    p.eng(0.0085, 10, 0.0026, 'aco', (0.0088, -0.0075, 0.0032), furo=0.3)
    p.eng(0.007, 9, 0.0026, 'cobre', (-0.006, -0.0125, 0.0034), furo=0.3)
    [
        p.rebite((x, y, 0.0045), (0, 0, 1), 0.0022, 'ouro')
        for x, y in ((-0.004, 0.004), (0.0088, -0.0075), (-0.006, -0.0125))
    ]
    p.pop()
    orelha_mec(h, p, 1, 1, 'ouro')
    # cartola
    c = h.cen + V(0, 0.036, 0.006)
    p.push(c, rx(-0.07) @ rz(0.05))
    Rb = lambda a, v: (
        (0.0885 + 0.0035 * (1 - v) ** 2 * 3 + 0.006 * v**2 * 1.4),
        (0.103 + 0.0035 * (1 - v) ** 2 * 3 + 0.006 * v**2 * 1.4),
    )
    S = polar(
        p,
        lambda a, v: tuple(x * (1 - 0.0 * v) for x in Rb(a, 1 - v)),
        lambda a, v: 0.158 * (1 - v),
        'feltro',
        ((84, 26), (20, 6)),
        0.004,
    )
    p.rev([(0, 0.1585), (0.080, 0.1585), (0.0925, 0.1555), (0.0925, 0.152)], 'feltro', seg=(84, 20), sz=1.155, b=0.002)
    aba = lambda a, v: (0.090 + 0.050 * v - 0.012 * v * v, 0.104 + 0.052 * v)
    Ya = lambda a, v: 0.002 + (0.026 * sin(a) ** 2 - 0.013 * cos(a) ** 2) * v**1.7
    polar(p, aba, Ya, 'feltro', ((84, 16), (22, 4)), 0.0042, 0.0026, 'time')
    faixa(p, S, 0.70, 0.985, 'time', 0.0022, ((80, 4), (20, 1)))
    q = np.array(S(0.055, 0.62))
    p.push(q + V(0, 0.004, -0.006), ry(0.33))
    p.eng(0.030, 16, 0.005, 'latao', furo=0.4, raios=5)
    p.eng(0.0155, 10, 0.005, 'cobre', (0.036, 0.018, -0.0), raios=0, furo=0.35)
    p.sext((0, 0, -0.004), (0, 0, -1), 0.0048)
    p.sext((0.036, 0.018, -0.003), (0, 0, -1), 0.0036)
    p.pop()
    faixa(p, S, 0.745, 0.845, 'couro_e', 0.0045, ((80, 4), (20, 1)))
    for sx in (0,):
        p.push(np.array(S(0.915, 0.80)) + norm(V(sin(TAU * 0.085), 0, -cos(TAU * 0.085))) * 0.0125, ry(-TAU * 0.085))
        oculo = p
        r = 0.022
        p.haste((-0.006, 0, -0.002), (0.006, 0, -0.002), 0.003, 'latao', seg=(14, 6))
        [
            (
                p.push((x, 0, abs(x) * 0.10), ry(-x * 5)),
                p.rev(
                    [(r * 0.62, 0), (r * 0.62, 0.010), (r * 0.8, 0.0125), (r, 0.010), (r, -0.008), (r * 0.7, -0.01)],
                    'latao',
                    ax='-z',
                    seg=(52, 14),
                ),
                p.rev([(0, 0.0085), (r * 0.63, 0.0065)], 'vidro', ax='-z', seg=(36, 10), b=0),
                p.pop(),
            )
            for x in (-0.0235, 0.0235)
        ]
        p.pop()
    p.pop()
    return h


def artilheiro(p):
    h = Cab(
        musculo=0.95,
        peso=0.72,
        velho=0.18,
        raca=dict(caucasian=1),
        det={
            **OLHO,
            'head/head-square': 0.7,
            'chin/chin-width-incr': 0.7,
            'nose/nose-volume-incr': 0.6,
            'neck/neck-scale-horiz-incr': 0.3,
            'forehead/forehead-nubian-incr': 0.3,
        },
    )
    h.M['sujo'] = 0.25
    h.M['barba'] = 0.3
    h.rosto(p, 'pele5', fora=lambda q: q[1] > h.oE[1] + 0.070)
    h.olhos(p, 'iris_a')
    h.M['sobk'] = 0.3
    sobrancelha(h, p, 'cab_ruivo', (-1, 1), 1.5)
    h.bigode(p, 'cab_ruivo', 0.052, 1.48, 0.78, 0, 0.40)
    cab_artilheiro(h, p)
    # mandíbula de ferro com dentes de grade
    c = h.boca
    phi = lambda q: min(
        c[1] - 0.0075 - 0.35 * max(0, abs(q[0]) - 0.03) + 0.75 * max(0, abs(q[0]) - 0.045) - q[1],
        q[1] - (h.queixo[1] - 0.03),
        h.orE[2] - 0.006 - q[2],
    )
    S = chapa(p, h.v, h.f, phi, 0.0085, 0.005, 'ferro', 0.0026, 'latao', 0.013, 0.0024, 'latao', liso=8)
    q, n = S.raio((0, h.queixo[1] + 0.004, -0.6), (0, 0, 1))
    p.push(q - n * 0.001, de_para(V(0, 0, -1), n))
    p.placa([(-0.02, -0.011), (0.02, -0.011), (0.024, 0.009), (-0.024, 0.009)], 0.006, 'latao', b=0.0015, cantos=0.004)
    [p.caixa(0.0034, 0.0125, 0.0035, 'fuligem', (i * 0.0066, -0.001, -0.0022), b=0.001) for i in range(-2, 3)]
    p.pop()
    for sx in (-1, 1):
        q = (h.orE if sx < 0 else h.orD) + V(-sx * 0.012, -0.014, -0.006)
        p.push(q)
        X = 'x' if sx > 0 else '-x'
        p.rev(
            [(0, 0.012), (0.009, 0.012), (0.0115, 0.009), (0.0185, 0.0065), (0.0185, -0.006), (0, -0.006)],
            'latao',
            ax=X,
            seg=(48, 14),
        )
        p.sext((sx * 0.012, 0, 0), (sx, 0, 0), 0.0065)
        p.pop()
    # chapéu-coco blindado
    c = h.cen + V(0, 0.036, 0.004)
    p.push(c, rx(-0.04))
    do = lambda a, v: (lambda t: (0.0925 * sin(t) ** 0.72, 0.108 * sin(t) ** 0.72))(0.03 + v * (pi / 2 - 0.03))
    Yd = lambda a, v: 0.094 * cos(0.03 + v * (pi / 2 - 0.03)) ** 0.8
    S = polar(p, do, Yd, 'feltro', ((84, 30), (22, 7)), 0.004)
    aba = lambda a, v: (0.092 + 0.040 * v - 0.012 * v * v, 0.108 + 0.042 * v - 0.006 * v * v)
    Ya = lambda a, v: 0.001 + (0.024 * sin(a) ** 2 + 0.004 * cos(a) ** 2) * v**1.8
    polar(p, aba, Ya, 'feltro', ((84, 16), (22, 4)), 0.0042, 0.003, 'couro')
    faixa(p, S, 0.80, 0.99, 'time', 0.0036)
    p.casca(
        lambda u, v: tuple(
            np.array(S(0 if v <= 0.5 else 0.5, abs(1 - 2 * v) * 0.78)) * V(1, 1, 1)
            + V((u - 0.5) * 0.034, 0.0062, 0)
            + V(0, 0, -0.0058 if v < 0.3 else 0.0058 if v > 0.7 else 0)
        ),
        'ferro',
        e=0.003,
        n=((8, 50), (2, 10)),
        borda=0.0018,
        mb='latao',
    )
    for i in range(9):
        for sx in (-1, 1):
            v = 0.04 + i * 0.115
            q = np.array(S(0 if v <= 0.5 else 0.5, abs(1 - 2 * v) * 0.78))
            n = norm(q * V(1, 1, 1) - V(0, 0.01, 0))
            p.rebite(q + n * 0.0066 + V(sx * 0.0125, 0, 0), n, 0.0025, 'latao')
    q = np.array(S(0, 0.9))
    p.push(q + V(0, 0.004, -0.004), rx(0.05))
    p.rev(
        [(0, 0.004), (0.0125, 0.004), (0.0145, 0.0062), (0.0175, 0.0045), (0.0175, -0.003), (0, -0.003)],
        'latao',
        ax='-z',
        seg=(48, 14),
    )
    p.pop()
    p.pop()
    return h


def galvanista(p):
    h = Cab(
        sexo=0,
        musculo=0.4,
        peso=0.4,
        velho=0.62,
        raca=dict(asian=0.35, caucasian=0.65),
        det={**OLHO, 'cheek/l-cheek-bones-incr': 0.6, 'cheek/r-cheek-bones-incr': 0.6, 'chin/chin-triangle': 0.4},
    )
    h.M['sujo'] = 0.1
    h.rosto(p, 'pele2', fora=lambda q: q[1] > h.oE[1] + 0.050)
    h.M['sobk'] = 0.2
    sobrancelha(h, p, 'cab_gris', (-1, 1), 1.0)
    phi = lambda q: min(
        0.0245 - abs(q[1] - h.oE[1] - 0.001) - 0.006 * ss(0.0, 0.012, 0.012 - abs(q[0])) * (q[1] < h.oE[1]),
        h.orE[2] + 0.004 - q[2],
    )
    chapa(p, h.v, h.f, phi, 0.0036, 0.004, 'cobre', 0.0018, 'latao', 0.0125, 0.0016, 'aco', liso=6)
    h.lente(p, -1, 'latao', 0.0215, z=0.014)
    h.lente(p, 1, 'latao', 0.0215, z=0.014)
    cab_galvanista(h, p)
    # cúpula de cobre com bobina
    phi = lambda q: q[1] - (h.oE[1] + 0.043 - 0.008 * ss(0, 0.1, q[2] - h.cen[2] + 0.03))
    S = chapa(
        p, h.v, h.f, phi, 0.0085, 0.004, 'cobre', 0.0036, 'latao', 0.019, 0.0028, 'latao', liso=22, rec_reb=0.0105
    )
    t = V(0, h.topo + 0.008, h.cen[2] + 0.004)
    p.push(t)
    p.rev(
        [(0.034, -0.006), (0.034, 0.002), (0.028, 0.008), (0.02, 0.010), (0.02, 0.018), (0.0165, 0.022), (0.0, 0.022)],
        'latao',
        seg=(56, 16),
    )
    p.rev(
        [
            (0.013, 0.02),
            (0.0155, 0.024),
            (0.0115, 0.031),
            (0.0155, 0.038),
            (0.0115, 0.045),
            (0.0155, 0.052),
            (0.011, 0.060),
            (0, 0.060),
        ],
        'esmalte',
        seg=(48, 12),
    )
    p.mola((0, 0.022, 0), (0, 0.058, 0), 0.0195, 0.0022, 6, 'cobre')
    p.esf(0.0165, 'brilho', (0, 0.074, 0), seg=(32, 10))
    for i in range(3):
        a = TAU * i / 3 + 0.5
        p.tubo(
            [
                (0.0165 * cos(a), 0.056, 0.0165 * sin(a)),
                (0.021 * cos(a), 0.07, 0.021 * sin(a)),
                (0.014 * cos(a), 0.089, 0.014 * sin(a)),
            ],
            0.0016,
            'latao',
            seg=(8, 4),
        )
    p.pop()
    for sx in (-1, 1):
        q = (h.orE if sx < 0 else h.orD) + V(-sx * 0.01, 0.030, 0.004)
        d = norm(V(sx, 0.55, 0))
        R = de_para(V(0, 1, 0), d)
        p.push(q, R)
        p.rev(
            [
                (0, -0.01),
                (0.0165, -0.01),
                (0.0165, 0.004),
                (0.0125, 0.007),
                (0.0105, 0.012),
                (0.0135, 0.0165),
                (0.0095, 0.022),
                (0.0125, 0.027),
                (0.0085, 0.033),
                (0, 0.033),
            ],
            'esmalte',
            seg=(44, 12),
        )
        p.rev([(0.0163, -0.004), (0.019, -0.003), (0.019, 0.003), (0.0163, 0.004)], 'latao', seg=(44, 12))
        p.esf(0.0085, 'latao', (0, 0.038, 0), seg=(24, 8))
        p.pop()
        e = q + d * 0.038
        p.tubo(
            [
                e,
                e + V(sx * 0.012, 0.035, 0),
                V(sx * 0.045, h.topo + 0.034, h.cen[2]),
                V(sx * 0.018, h.topo + 0.024, h.cen[2] + 0.004),
            ],
            0.0026,
            'borracha',
            seg=(12, 5),
        )
    P = [
        (h.orE + V(0.01, 0.004, 0.006)),
        V(-0.062, h.orE[1] + 0.012, h.orE[2] + 0.05),
        V(0, h.orE[1] + 0.016, h.cen[2] + 0.115),
        V(0.062, h.orE[1] + 0.012, h.orE[2] + 0.05),
        (h.orD + V(-0.01, 0.004, 0.006)),
    ]
    return h


SEIS = dict(pith=fuzileiro, aviator=batedora, welder=caldeireiro, top=relojoeiro, bowler=artilheiro, galva=galvanista)
if __name__ == '__main__':
    import sys, time

    qs = sys.argv[1:] or list(SEIS)
    for n in qs:
        t = time.time()
        limpa()
        M.clear()
        m_saidas.clear()
        p = Peca(n)
        h = SEIS[n](p)
        print(n, p.conta(), flush=True)
        para_blender(p.H, 'h', marcos=h.M)
        luzes(0.55)
        for l in list(bpy.data.objects):
            if l.type == 'LIGHT':
                d = V(*l.location) - V(0, 1.1, 0)
                l.location = V(0, 1.62, 0) + d * 0.42
                olha(l, l.location, (0, 1.62, 0))
                l.data.energy *= 0.2
                l.data.size *= 0.5
        foto(f'c_{n}.png', (-0.42, 1.68, -0.95), (0, 1.64, -0.02), w=560, h=680, lente=88, spp=40)
        print(round(time.time() - t, 1), flush=True)
