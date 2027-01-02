# Equipamento de cada classe, preso ao tronco.
from corpo import *


def cartucheira(p, S, c, n, of=0.012, N=40, passo=0.0165, a0=0, a1=TAU):
    p.grp = 'cartucho'
    P, Q = S.volta(c, n, a0, a1, N=N, of=of)
    fe = abs(a1 - a0 - TAU) < 1e-6
    p.fita(P, Q, 0.036, 0.004, 'couro_e', n=(3, 1), fechada=fe)
    fr = P[:, 2] < 0.09
    p.sol = True
    (
        p.fita(
            P[fr] if not fe else np.roll(P, -int(np.argmax(P[:, 2])), 0),
            Q[fr] if not fe else np.roll(Q, -int(np.argmax(P[:, 2])), 0),
            0.05,
            0.017,
            'ouro',
            n=(1, 1),
        )
    )
    p.sol = False
    o9 = p.soh
    p.soh = True
    C = np.concatenate([P, P[:1]]) if fe else P
    Qc = np.concatenate([Q, Q[:1]]) if fe else Q
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    m = int(L[-1] / passo)
    for i in range(m):
        t = (i + 0.5) / m * L[-1]
        q = np.array([np.interp(t, L, C[:, k]) for k in range(3)])
        qn = norm(np.array([np.interp(t, L, Qc[:, k]) for k in range(3)]))
        tg = norm(
            np.array(
                [
                    np.interp(min(t + 0.004, L[-1]), L, C[:, k]) - np.interp(max(t - 0.004, 0), L, C[:, k])
                    for k in range(3)
                ]
            )
        )
        b = np.cross(tg, qn)
        if q[2] > 0.08:
            continue
        p.push(q + qn * 0.0095, np.stack([tg, b, np.cross(tg, b)], 1))
        p.rev(
            [
                (0, -0.026),
                (0.0062, -0.026),
                (0.0062, -0.0245),
                (0.0053, -0.0235),
                (0.0056, 0.011),
                (0.0042, 0.0155),
                (0.0042, 0.0165),
                (0.0036, 0.022),
                (0.0015, 0.0275),
                (0, 0.028),
            ],
            'ouro',
            seg=(20, 6),
            b=0.0004,
        )
        p.cil(0.0066, 0.011, 'couro', (0, -0.003, 0), seg=(20, 6), b=0.001)
        p.pop()
    p.soh = o9
    p.grp = None


def k_pith(p):
    T = tronco()
    p.osso = 1
    cartucheira(p, T.S, (0, 1.2, 0), (-0.6, 0.62, -0.02), of=0.013)
    p.rev(
        [
            (0, -0.17),
            (0.03, -0.17),
            (0.052, -0.16),
            (0.056, -0.15),
            (0.056, 0.15),
            (0.052, 0.16),
            (0.03, 0.17),
            (0, 0.17),
        ],
        'la',
        (0, 1.405, 0.215),
        ax='x',
        seg=(48, 14),
        b=0.008,
    )
    o = p.soh
    p.soh = True
    p.tubo(
        [
            ((0.17 + 0.0004 * i), 1.405 + 0.007 * sqrt_(i) * cos(i * 0.5), 0.215 + 0.007 * sqrt_(i) * sin(i * 0.5))
            for i in range(2, 46)
        ],
        0.0022,
        'couro_e',
        seg=(8, 4),
    )
    p.soh = o
    for s in (-1, 1):
        p.rev(
            [(0.054, -0.009), (0.0605, -0.007), (0.0605, 0.007), (0.054, 0.009)],
            'couro',
            (s * 0.095, 1.405, 0.215),
            ax='x',
            seg=(48, 14),
        )
        fivela(p, V(s * 0.095, 1.43, 0.271), V(0, 0.4, 1), V(0, 1, -0.4), 0.019)


def sqrt_(x):
    return math.sqrt(x)


def k_aviator(p):
    T = tronco()
    p.osso = 1
    S = T.S
    # colete de couro acolchoado por cima do casaco e bicos de jato
    phi = lambda q: min(1.395 - q[1] - 0.9 * max(0, 0.075 - abs(q[0])), q[1] - 1.03, 0.165 - abs(q[0]) + 0.0 * q[1])
    from cab import chapa

    chapa(
        p, D['casaco']['v'], D['casaco']['f'], phi, 0.009, 0.006, 'couro', 0.0042, 'couro_c', 0, sdiv=0, liso=6, lo=620
    )
    for y in (1.32, 1.25, 1.18, 1.11):
        for sx in (-1, 1):
            q, n = S.raio((sx * 0.028, y, -0.5), (0, 0, 1))
        a, na = S.raio((-0.035, y, -0.5), (0, 0, 1))
        b, nb = S.raio((0.035, y, -0.5), (0, 0, 1))
        c, nc = S.raio((0, y, -0.5), (0, 0, 1))
        p.fita([a + na * 0.0155, c + nc * 0.0165, b + nb * 0.0155], [na, nc, nb], 0.014, 0.003, 'couro_e', n=(5, 2))
        fivela(p, c + nc * 0.0205, nc, V(1, 0, 0), 0.013)
    for s in (-1, 1):
        p.push((s * 0.058, 1.045, 0.222), rx(0.22))
        p.rev(
            [
                (0.02, 0.03),
                (0.032, 0.02),
                (0.03, 0.0),
                (0.026, -0.012),
                (0.03, -0.035),
                (0.041, -0.07),
                (0.0425, -0.075),
                (0.038, -0.074),
                (0.027, -0.036),
                (0.02, -0.012),
            ],
            'gun',
            seg=(52, 14),
        )
        p.rev([(0, -0.03), (0.025, -0.034)], 'brilho', seg=(30, 10), b=0)
        p.rev(
            [(0.0305, -0.006), (0.034, -0.004), (0.034, 0.004), (0.0305, 0.006)], 'latao', (0, 0.008, 0), seg=(52, 14)
        )
        p.pop()


def k_welder(p):
    T = tronco()
    p.osso = 1
    SA = T.SA
    S = T.S
    # avental de raspa de couro
    ys = np.linspace(1.36, 0.70, 9)

    def av(hi):
        nu = 26 if hi else 6
        yy = np.linspace(1.36, 0.70, 40) if hi else ys
        v = []
        for y in yy:
            w = (0.088 + 0.05 * min(1, max(0, (1.36 - y) / 0.16))) if y > 1.0 else 0.15
            z0 = None
            for i in range(nu + 1):
                x = (i / nu * 2 - 1) * w
                q, n = SA.raio((x, max(y, 0.99), -0.6), (0, 0, 1))
                z = (
                    q[2]
                    - 0.011
                    - (0.02 * (1 - (x / 0.2) ** 2)) * (1 if y < 1.0 else 0.0)
                    - 0.05 * max(0, 0.99 - y)
                    - (0.0035 * sin(x * 60 + y * 11) * min(1, max(0, 1.0 - y) * 4) if hi else 0)
                )
                v.append((x, y, z))
        a = np.array(v)
        F = [f for f in grade(len(yy), nu + 1)]
        b = a + V(0, 0, 0.005)
        o = len(a)
        B = bordas_(F)
        return np.concatenate([a, b]), F + [tuple(i + o for i in f[::-1]) for f in F] + [
            (y, x, x + o, y + o) for x, y in B
        ]

    p.par(av, 'couro_c')
    for s in (-1, 1):
        q, n = S.raio((s * 0.08, 1.35, -0.5), (0, 0, 1))
        a, na = S.perto(V(s * 0.095, 1.43, -0.05))
        b, nb = S.perto(V(s * 0.09, 1.42, 0.05))
        c, nc = S.perto(V(s * 0.08, 1.33, 0.11))
        p.fita(
            [q + n * 0.014, a + na * 0.012, b + nb * 0.012, c + nc * 0.012],
            [n, na, nb, nc],
            0.022,
            0.0035,
            'couro',
            n=(6, 2),
        )
        fivela(p, q + n * 0.02, n, V(0, 1, 0), 0.017)
    P, Q = SA.volta((0, 1.06, -0.01), (0, 1, 0), N=40, of=0.022)
    p.fita(P, Q, 0.026, 0.004, 'couro_e', n=(3, 1), fechada=True)
    # ombreira de ferro pesada do lado humano (esquerdo) e chave inglesa no bolso
    p.push(j('upperarm01.L') + V(-0.005, 0.022, 0.0), rz(0.25) @ np.diag([-1.0, 1, 1]))
    p.casca(
        lambda u, v: (
            0.012 + 0.112 * sin(0.1 + 1.25 * v) * cos(-1.75 + 3.5 * u),
            0.086 * cos(0.1 + 1.25 * v),
            0.118 * sin(0.1 + 1.25 * v) * sin(-1.75 + 3.5 * u),
        ),
        'ferro',
        e=0.006,
        n=((56, 26), (12, 4)),
        borda=0.0045,
        mb='latao',
    )
    for i in range(9):
        u = 0.05 + i * 0.1125
        q = V(
            0.012 + 0.112 * sin(1.18) * cos(-1.75 + 3.5 * u),
            0.086 * cos(1.18),
            0.118 * sin(1.18) * sin(-1.75 + 3.5 * u),
        )
        p.rebite(q, norm(q), 0.0044, 'latao')
    p.pop()
    q, n = S.raio((0.055, 1.17, -0.6), (0, 0, 1))
    q = q + n * 0.018
    p.push(q)
    p.caixa(0.09, 0.085, 0.014, 'couro', (0, 0, 0), b=0.005, lo=1)
    p.caixa(0.013, 0.16, 0.007, 'aco', (-0.022, 0.035, -0.004), rz(0.12), b=0.0018, lo=1)
    p.placa(
        [
            (-0.018, 0),
            (-0.008, 0.034),
            (-0.002, 0.018),
            (0.006, 0.018),
            (0.012, 0.034),
            (0.02, 0.004),
            (0.008, -0.012),
            (-0.008, -0.012),
        ],
        0.008,
        'aco',
        (-0.032, 0.122, -0.004),
        b=0.0014,
    )
    p.cil(0.009, 0.13, 'madeira', (0.02, 0.03, -0.004), seg=(24, 8), b=0.003)
    p.rev([(0, 0.01), (0.013, 0.01), (0.0135, -0.012), (0.0, -0.012)], 'latao', (0.02, 0.1, -0.004), seg=(24, 8))
    p.pop()


def bordas_(f):
    E = {}
    for q in f:
        for i in range(len(q)):
            E[(q[i], q[(i + 1) % len(q)])] = 1
    return [(a, b) for a, b in E if (b, a) not in E]


def k_top(p):
    T = tronco()
    p.osso = 1
    SA = T.SA

    # capa curta com pregas e forro, presa por corrente
    def cp(hi):
        nu = 110 if hi else 26
        yy = np.linspace(0, 1, 34) if hi else np.linspace(0, 1, 6)
        v = []
        for t in yy:
            for i in range(nu + 1):
                a = -2.35 + 4.7 * i / nu
                y = 1.462 - 0.40 * t - 0.02 * cos(a) * t
                R = 0.082 + 0.165 * ss_(0, 0.33, t) ** 0.8 + 0.075 * t
                pr = (0.010 * sin(a * 13) + 0.004 * sin(a * 29 + 1)) * ss_(0.2, 1, t)
                r = R + pr
                b = max(0, cos(a))
                v.append((r * 1.12 * sin(a), y, (0.0 + r * (0.86 - 0.16 * b) * cos(a)) + 0.012 * b))
        F = [f[::-1] for f in grade(len(yy), nu + 1)]
        a_ = np.array(v)
        n = normais(a_, F)
        if n[len(n) // 2] @ V(0, 0, 1) < 0:
            F = [f[::-1] for f in F]
            n = -n
        b_ = a_ - n * 0.005
        o = len(a_)
        return np.concatenate([a_, b_]), F + [tuple(i + o for i in f[::-1]) for f in F] + [
            (y, x, x + o, y + o) for x, y in bordas_(F)
        ]

    p.par(cp, 'feltro')
    # relógio grande nas costas
    p.push((0, 1.24, 0.225), rx(-0.16))
    p.rev(
        [(0, 0.0), (0.075, 0.0), (0.077, 0.006), (0.086, 0.0095), (0.094, 0.006), (0.094, -0.03), (0, -0.03)],
        'ouro',
        ax='z',
        seg=(72, 20),
    )
    p.rev([(0, 0.0012), (0.0748, 0.0012)], 'esmalte', ax='z', seg=(64, 18), b=0)
    o = p.soh
    p.soh = True
    for i in range(12):
        a = TAU * i / 12
        p.caixa(
            0.0036 if i % 3 else 0.0058,
            0.013 if i % 3 else 0.018,
            0.0016,
            'tinta',
            (0.062 * sin(a), 0.062 * cos(a), 0.0022),
            rz(-a),
            b=0.0004,
        )
    p.soh = o
    p.caixa(0.0055, 0.046, 0.002, 'tinta', (0.0125, 0.014, 0.0045), rz(-0.73), b=0.0006)
    p.caixa(0.0045, 0.06, 0.002, 'tinta', (-0.022, 0.013, 0.006), rz(1.05), b=0.0006)
    p.eng(0.024, 14, 0.004, 'latao', (0, -0.03, 0.0035), furo=0.4, raios=5)
    p.sext((0, 0, 0.006), (0, 0, 1), 0.005, 'ouro')
    p.pop()
    p.cil(0.03, 0.07, 'latao_v', (0, 1.235, 0.18), 'z', seg=(32, 10))
    # corrente do relógio de bolso
    q, n = T.S.raio((0.05, 1.11, -0.6), (0, 0, 1))
    r, m = T.S.raio((-0.03, 1.13, -0.6), (0, 0, 1))
    C = curva([q + n * 0.012, (q + r) / 2 + V(0, -0.03, -0.016), r + m * 0.012], 16)
    o = p.soh
    p.soh = True
    for i in range(0, len(C) - 1, 1):
        d = C[i + 1] - C[i]
        p.push((C[i] + C[i + 1]) / 2, de_para(V(0, 1, 0), d) @ ry(i * pi / 2))
        p.tubo(
            [(-0.0018, -0.0028, 0), (0.0018, -0.0028, 0), (0.0018, 0.0028, 0), (-0.0018, 0.0028, 0)],
            0.0007,
            'ouro',
            n=(3, 1),
            seg=(8, 4),
            fechado=True,
        )
        p.pop()
    p.soh = o
    p.tubo(C[::8], 0.0022, 'ouro', n=(2, 1), seg=(6, 3)) if False else None
    p.push(r + m * 0.010 + V(-0.01, -0.012, 0), de_para(V(0, 1, 0), m))
    p.rev([(0, 0.004), (0.017, 0.004), (0.0195, 0.0015), (0.0195, -0.004), (0, -0.004)], 'ouro', seg=(40, 12))
    p.pop()


def ss_(a, b, x):
    t = min(1, max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def k_bowler(p):
    T = tronco()
    p.osso = 1
    from cab import chapa

    # peitoral de ferro sobre o casaco, cinta de munição dupla
    S0 = T.S
    c = V(-0.088, 1.285)
    phi = lambda q: min(
        1.40 - q[1] - 0.7 * max(0, 0.06 - abs(q[0])),
        q[1] - 1.055 - 0.3 * abs(q[0]),
        0.152 - abs(q[0]),
        -(q[2] + 0.03),
        (math.hypot(q[0] - c[0], q[1] - c[1]) - 0.060),
    )
    chapa(
        p,
        D['casaco']['v'],
        D['casaco']['f'],
        phi,
        0.012,
        0.006,
        'gun',
        0.004,
        'latao',
        0.024,
        0.0036,
        'latao',
        sdiv=0,
        liso=22,
        lo=620,
        rec_reb=0.012,
    )
    cartucheira(
        p,
        Sup((D['casaco']['v'] + normais(D['casaco']['v'], D['casaco']['f']) * 0.014, D['casaco']['f'])),
        (0, 1.19, 0),
        (0.62, 0.62, -0.05),
        of=0.012,
    )
    # tambor de munição nas costas com cinta alimentadora
    p.push((0, 1.03, 0.235))
    p.rev(
        [(0, -0.07), (0.055, -0.07), (0.062, -0.064), (0.062, 0.064), (0.055, 0.07), (0, 0.07)],
        'gun',
        ax='x',
        seg=(56, 16),
    )
    [
        p.rev(
            [(0.0615, -0.006), (0.0665, -0.005), (0.0665, 0.005), (0.0615, 0.006)],
            'latao',
            (x, 0, 0),
            ax='x',
            seg=(56, 16),
        )
        for x in (-0.04, 0, 0.04)
    ]
    [p.eng(0.034, 12, 0.006, 'latao', (s * 0.072, 0, 0), 'x', furo=0.35, raios=5) for s in (-1, 1)]
    p.pop()


def k_galva(p):
    T = tronco()
    p.osso = 1
    S, SA = T.S, T.SA
    from cab import chapa

    # avental de borracha e fiação de cobre
    phi = lambda q: min(
        1.37 - q[1] - 0.5 * max(0, 0.05 - abs(q[0])),
        q[1] - 1.03,
        0.135 - abs(q[0]),
        -(q[2] + 0.02),
        (math.hypot(q[0] + 0.088, q[1] - 1.285) - 0.062),
    )
    chapa(
        p,
        D['casaco']['v'],
        D['casaco']['f'],
        phi,
        0.007,
        0.005,
        'borracha',
        0.0036,
        'cobre',
        0.0,
        sdiv=0,
        liso=8,
        lo=520,
    )
    q, n = S.raio((0.055, 1.2, -0.6), (0, 0, 1))
    p.push(q + n * 0.014, de_para(V(0, 0, 1), n))
    p.placa([(-0.036, -0.05), (0.036, -0.05), (0.036, 0.05), (-0.036, 0.05)], 0.012, 'madeira', b=0.002, cantos=0.004)
    for y in (-0.03, 0, 0.03):
        p.rev(
            [(0, 0.011), (0.007, 0.011), (0.0085, 0.008), (0.0085, 0), (0, 0)],
            'esmalte',
            (-0.018, y, 0.006),
            ax='z',
            seg=(28, 9),
        )
        p.rev(
            [(0, 0.011), (0.007, 0.011), (0.0085, 0.008), (0.0085, 0), (0, 0)],
            'esmalte',
            (0.018, y, 0.006),
            ax='z',
            seg=(28, 9),
        )
        p.haste((-0.018, y, 0.0165), (0.018, y + (0.0 if y else 0.012), 0.0165), 0.0022, 'cobre', seg=(12, 5))
    p.pop()
    p.tubo(
        [q + n * 0.02 + V(-0.018, 0.03, 0), S.perto(V(0.02, 1.3, -0.16))[0] + V(0, 0, -0.02), V(-0.045, 1.31, -0.175)],
        0.0045,
        'cobre',
    )
    p.tubo(
        [
            q + n * 0.02 + V(0.018, 0.03, 0),
            S.perto(V(0.11, 1.32, -0.13))[0] + V(0.008, 0.004, -0.014),
            S.perto(V(0.12, 1.41, -0.03))[0] + V(0.004, 0.012, 0),
            S.perto(V(0.1, 1.4, 0.07))[0] + V(0, 0.012, 0.012),
            V(0.085, 1.36, 0.17),
        ],
        0.0055,
        'borracha',
    )
    # bobinas nas costas
    for s in (-1, 1):
        p.push((s * 0.075, 1.38, 0.225), rz(-s * 0.10) @ rx(0.05))
        p.rev(
            [(0, -0.02), (0.03, -0.02), (0.032, -0.014), (0.032, 0.0), (0.022, 0.004), (0.0, 0.004)],
            'latao',
            seg=(52, 14),
        )
        p.rev([(0.016, 0), (0.017, 0.17), (0.0, 0.17)], 'esmalte', seg=(36, 10))
        p.mola((0, 0.012, 0), (0, 0.160, 0), 0.0225, 0.0032, 13, 'cobre')
        p.rev(
            [(0, 0.17), (0.026, 0.17), (0.03, 0.175), (0.026, 0.182), (0.012, 0.186), (0, 0.186)], 'latao', seg=(52, 14)
        )
        p.esf(0.026, 'brilho', (0, 0.208, 0), seg=(36, 11))
        p.pop()


EQ = dict(pith=k_pith, aviator=k_aviator, welder=k_welder, top=k_top, bowler=k_bowler, galva=k_galva)
if __name__ == '__main__':
    import sys, time
    from cabs6 import SEIS

    CL = dict(
        pith=('HM', 'HM'),
        aviator=('HH', 'MM'),
        welder=('MH', 'HH'),
        top=('HM', 'MH'),
        bowler=('MM', 'HH'),
        galva=('MH', 'HH'),
    )
    for n in sys.argv[1:] or list(EQ):
        t = time.time()
        limpa()
        M.clear()
        m_saidas.clear()
        L = Peca()
        [L.junta(f()) for f in ((tronco, calca) if n == 'top' else (tronco, caldeira, calca))]
        e = Peca()
        EQ[n](e)
        L.junta(e)
        c = Peca()
        c.osso = 2
        h = SEIS[n](c)
        L.junta(c)
        bh = Peca()
        bracoH(bh)
        bh.junta(monta_mao())
        bm = monta_mec_braco()
        lh = Peca()
        bota(lh)
        joelheira(lh)
        lm = monta_perna_mec()
        br, pe = CL[n]
        L.junta({'H': bh, 'M': bm}[br[0]])
        L.junta(espelha({'H': bh, 'M': bm}[br[1]]))
        L.junta({'H': lh, 'M': lm}[pe[0]])
        L.junta(espelha({'H': lh, 'M': lm}[pe[1]]))
        print(n, 'equip', e.conta(), 'total', L.conta(), flush=True)
        para_blender(L.H, 'h', marcos=h.M)
        luzes(0.8)
        foto(f'e_{n}.png', (-1.0, 1.35, -2.9), (0, 0.93, 0), w=560, h=1000, lente=56, spp=24)
        foto(f'f_{n}.png', (1.4, 1.5, 2.4), (0, 0.95, 0), w=560, h=1000, lente=54, spp=16)
        print(round(time.time() - t, 1), flush=True)
