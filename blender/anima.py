"""Clipes de animação dos soldados.

    python anima.py             refaz todos, confere o contato com o chão, grava out/animacoes.pkl e out/anima.blend
    python anima.py folha cor_f morre_tras   também desenha os quadros em boneco de palitos (out/folha.png)
    python3 empacota.py anima && sh ../build.sh

Os alvos (quadril, pés, mãos, tronco, olhar, arma) são tabelas de quadros-chave; quem interpola é a curva do Blender (bezier automática), e pernas
e braços saem por cinemática inversa, com a mesma conta que o jogo usa. A marcha é gerada: o apoio do pé anda para trás na velocidade exata do corpo,
rola do calcanhar à ponta, e o quadril, o tronco e a cabeça respondem à passada. Eixos do jogo: y para cima, -z para a frente, +x à direita.
Ângulos em graus, na ordem giro (y), inclinação (x), tombo (z): x positivo olha para cima, y positivo vira à esquerda, z positivo tomba à esquerda."""

import bpy, os, sys, pickle
from math import *
import numpy as np
from ossos import *

AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = AQUI + 'out/'
FPS = 30
V = lambda *a: np.array(a, float)
I3 = np.eye(3)


# ── contas ──
def un(v):
    return v / (np.linalg.norm(v) + 1e-12)


def E(x=0, y=0, z=0):
    x, y, z = radians(x), radians(y), radians(z)
    a, b, c, d, e, f = cos(x), sin(x), cos(y), sin(y), cos(z), sin(z)
    return (
        V((c, 0, d), (0, 1, 0), (-d, 0, c)) @ V((1, 0, 0), (0, a, -b), (0, b, a)) @ V((e, -f, 0), (f, e, 0), (0, 0, 1))
    )


def quat(M):
    t = np.trace(M)
    if t > 0:
        s = sqrt(t + 1) * 2
        q = V((M[2, 1] - M[1, 2]) / s, (M[0, 2] - M[2, 0]) / s, (M[1, 0] - M[0, 1]) / s, s / 4)
    else:
        i = int(np.argmax(np.diag(M)))
        j, k = (i + 1) % 3, (i + 2) % 3
        s = sqrt(1 + M[i, i] - M[j, j] - M[k, k]) * 2
        q = np.zeros(4)
        q[i] = s / 4
        q[j] = (M[j, i] + M[i, j]) / s
        q[k] = (M[k, i] + M[i, k]) / s
        q[3] = (M[k, j] - M[j, k]) / s
    return un(q)


def parte(M, t):
    """fração t de uma rotação"""
    q = quat(M)
    q = q if q[3] >= 0 else -q
    a = acos(min(1, q[3]))
    s = sin(a)
    if s < 1e-6:
        return I3
    return gira(q[:3] / s, 2 * a * t)


def gira(e, a):
    e = un(e)
    K = V((0, -e[2], e[1]), (e[2], 0, -e[0]), (-e[1], e[0], 0))
    return I3 + sin(a) * K + (1 - cos(a)) * K @ K


def rumo(R):
    return atan2(-R[2, 0], R[0, 0])  # giro em torno da vertical, mesmo com o pé inclinado


def base(y, n):
    Y = un(y)
    X = un(n - Y * (Y @ n))
    return np.stack([X, Y, np.cross(X, Y)], 1)


LADO = {'coxaR': (9, 10, 13), 'coxaL': (11, 12, 14), 'bracoR': (3, 4, 5), 'bracoL': (6, 7, 8)}


def membro(k, S, W, polo):
    """resolve dois segmentos de S até W dobrando para o lado do polo; devolve as rotações dos dois ossos e o quanto esticou"""
    a, b, c = LADO[k]
    r1, r2 = REP[b] - REP[a], REP[c] - REP[b]
    l1, l2 = np.linalg.norm(r1), np.linalg.norm(r2)
    dr = un(r1 + r2)
    pr = un(r1 - dr * (r1 @ dr)) if not k.startswith('coxa') else V(0, 0, -1.0)
    nr = np.cross(dr, pr)
    d = W - S
    r = np.linalg.norm(d)
    est = r / (l1 + l2)
    r = min(r, (l1 + l2) * 0.9985)
    d = un(d)
    p = un(polo - d * (polo @ d))
    x = (l1**2 - l2**2 + r * r) / (2 * r)
    M = S + d * x + p * sqrt(max(0, l1**2 - x * x))
    W = S + d * r
    n = np.cross(d, p)
    return base(M - S, n) @ base(r1, nr).T, base(W - M, n) @ base(r2, nr).T, est, M, W


class Pose:
    """Monta um quadro a partir dos alvos. Guarda rotações locais (relativas ao pai), quadril, tornozelos, apoio, arma e mão esquerda."""

    def __init__(s):
        s.q = [I3] * 17
        s.pel = V(0, 0, 0)
        s.pe = [REP[13], REP[14]]
        s.ap = [0, 0]
        s.arma = (V(0, 0, 0), I3)
        s.mE = np.zeros(8)
        s.est = 0

    def mundo(s):
        D = [None] * 17
        P = [None] * 17
        for b in (0, 15, 1, 16, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 11, 12, 14):
            p = PAI[b]
            if p < 0:
                D[b] = s.q[b]
                P[b] = REP[b] + s.pel
            else:
                D[b] = D[p] @ s.q[b]
                P[b] = P[p] + D[p] @ (REP[b] - REP[p])
        return D, P

    def tronco(s, pel, rq, rl, rp, olhar=None, rn=I3, rc=I3):
        s.pel = pel
        s.q[0], s.q[15], s.q[1] = rq, rl, rp
        if olhar is None:
            s.q[16], s.q[2] = rn, rc
        else:
            T = (rq @ rl @ rp).T @ olhar
            s.q[16] = parte(T, 0.45)
            s.q[2] = s.q[16].T @ T
        return s

    def pernas(s, W, R, joelho=(8, 8)):
        D, P = s.mundo()
        for i, (k, c, f) in enumerate((('coxaR', 9, 13), ('coxaL', 11, 14))):
            polo = (
                V(*joelho[i])
                if np.ndim(joelho[i])
                else E(0, degrees(rumo(R[i])) * 0.5 - (1 if i == 0 else -1) * joelho[i]) @ V(0, 0, -1)
            )
            A, B, e, M, w = membro(k, P[c], W[i], polo)
            s.q[c] = D[0].T @ A
            s.q[c + 1] = A.T @ B
            s.q[f] = B.T @ R[i]
            s.est = max(s.est, e)
            s.pe[i] = w
        return s

    def bracos(s, H, polo, maos=None):
        """mãos por alvo no espaço da raiz; a mão acompanha o antebraço, com a flexão pedida"""
        D, P = s.mundo()
        for i, k in enumerate(('bracoR', 'bracoL')):
            a, b, c = LADO[k]
            A, B, e, M, w = membro(k, P[a], H[i], polo[i])
            s.q[a] = D[1].T @ A
            s.q[b] = A.T @ B
            s.q[c] = maos[i] if maos else I3
        return s


# ── curvas do Blender ──
def curva(act, nome, K):
    """K: [(segundo, (valores))]. Uma F-Curve por valor, alças automáticas que não passam do ponto."""
    cb = act.layers[0].strips[0].channelbag(act.slots[0], ensure=True)
    fc = []
    for i in range(len(K[0][1])):
        f = cb.fcurves.new(f'["{nome}"]', index=i)
        f.keyframe_points.add(len(K))
        for p, (t, v) in zip(f.keyframe_points, K):
            p.co = (t * FPS, v[i])
            p.interpolation = 'BEZIER'
            p.handle_left_type = p.handle_right_type = 'AUTO_CLAMPED'
        f.update()
        fc.append(f)
    return lambda t: np.array([f.evaluate(t * FPS) for f in fc])


def acao(nome):
    a = bpy.data.actions.new('alvos_' + nome)
    a.slots.new('OBJECT', nome)
    a.layers.new('alvos').strips.new(type='KEYFRAME')
    a.use_fake_user = True
    return a


CLIPES = {}


def clipe(nome, n, fn, laco=False, **meta):
    L = [fn(i / FPS if not laco else i / n) for i in range(n if laco else n + 1)]
    CLIPES[nome] = dict(L=L, laco=laco, n=len(L), **meta)
    return L


def quadros(nome, dur, canais, monta, **meta):
    a = acao(nome)
    C = {k: curva(a, k, K) for k, K in canais.items()}
    return clipe(nome, int(round(dur * FPS)), lambda t: monta({k: c(t) for k, c in C.items()}, t), **meta)


def periodica(K):
    """curva suave que fecha em laço, pelos pontos (fase, valor)"""
    K = sorted((p % 1, v) for p, v in K)
    a = acao('ciclo')
    f = curva(a, 'c', [(p + j, (v,)) for j in (-1, 0, 1) for p, v in K])
    return lambda p: float(f(p % 1)[0])


# ── apoio do pé ──
CHAO_BOLA = 0.007


def tornozelo(bola, R, alt=0):
    """tornozelo para o pé encostar no chão: gira no calcanhar se a ponta está levantada, na bola do pé se o calcanhar subiu"""
    inc = -R[1, 2]  # > 0: ponta para cima
    if inc >= 0:
        F = gira(V(0, 1, 0), rumo(R))
        c = bola + F @ (CALCANHAR - BOLA)
        return c - R @ CALCANHAR + V(0, alt, 0)
    return bola - R @ BOLA + V(0, alt, 0)


# ═════════ Locomoção ═════════
GIRO = -20  # o tronco fica de lado para a arma: ombro esquerdo à frente


def marcha(
    nome,
    v,
    L,
    beta,
    ang,
    larg,
    H,
    pit,
    baixa,
    osc,
    sway,
    yq,
    zq,
    inc,
    arma=(1, 1),
    aberto=8,
    N=32,
    corre=True,
    tx=0.0,
    cz=0.0,
    quad=0.0,
    sai=0.7,
    chega=0.9,
):
    """v: velocidade de projeto (m/s); L: passada inteira, dois passos (m); beta: fração no chão; ang: direção em graus (0 frente, 90 direita)."""
    a = radians(ang)
    d = V(sin(a), 0, -cos(a))
    fr = cos(a)
    la = sin(a)
    A = beta * L
    P = periodica(pit)
    c0 = -0.06 * A if corre else 0

    def fn(ph):
        W = []
        Rs = []
        ap = []
        for i in (0, 1):
            sg = 1 if i == 0 else -1
            p = (ph + 0.5 * i) % 1
            u = (p - beta) / (1 - beta)
            if p < beta:
                s = A * (0.5 - p / beta) + c0
                alt = 0
            else:
                m = -L * (1 - beta)
                h = u * u * (3 - 2 * u)
                s = -A / 2 + A * h + m * sai * (u**3 - 2 * u * u + u) + m * chega * (u**3 - u * u) + c0
                alt = H * max(0, sin(pi * u**0.72)) ** 0.85
            x = sg * larg
            cruza = -la * s * sg * 0.5 - 0.5 * abs(la) * (0.5 - 0.5 * tanh((sg * la * s + larg) * 9)) * 0
            b = V(x, CHAO_BOLA, 0) + d * s + V(0, 0, (-0.055 if i else 0.055) * abs(la)) + BOLA * V(1, 0, 1) * 0.0
            b = b + V(0, 0, REP[13][2] + BOLA[2] + cz)
            R = E(P(p), -sg * aberto, 0)
            W.append(tornozelo(b, R, alt))
            Rs.append(R)
            ap.append(1.0 if p < beta - 0.03 or p > 0.985 else 0.0)
        w = 2 * pi * ph
        md = pi * beta
        y = -osc * cos(2 * w - (2 * md if corre else 0.75))
        Y = yq * cos(w) * (fr if abs(fr) > 0.3 else 0.3)
        Z = zq * cos(w - md)
        pel = V(sway * cos(w - md), -baixa + y, 0) + d * tx
        rq = E(quad - inc * 0.25 * fr + 1.5 * cos(2 * w - 2 * md), Y, Z - inc * 0.2 * la)
        rl = E(-inc * 0.35 * fr, -Y * 0.75, -Z * 0.7 - inc * 0.3 * la)
        rp = E(-inc * 0.4 * fr - 1.2 * cos(2 * w - 2 * md - 0.6), GIRO - Y * 0.95, -Z * 0.5 - inc * 0.3 * la)
        q = (
            Pose()
            .tronco(pel, rq, rl, rp, E(-inc * 0.12 * fr + 0.8 * cos(2 * w - 2 * md - 1.1), 0, -Z * 0.1))
            .pernas(W, Rs)
        )
        q.ap = ap
        k, j = arma
        q.arma = (
            V(0.006 * k * cos(w - md - 0.5), -0.45 * y * j, 0.007 * k * cos(2 * w - 1)),
            E(1.5 * k * cos(2 * w - 2 * md - 1.0), 1.9 * k * cos(w - 0.5), 2.2 * k * cos(w - md - 0.4)),
        )
        return q

    return clipe(nome, N, fn, laco=True, v=v, passada=L)


PA = [
    (0, 17),
    (0.07, 2),
    (0.13, 0),
    (0.36, 0),
    (0.5, -20),
    (0.61, -50),
    (0.70, -54),
    (0.82, -12),
    (0.93, 15),
]  # caminhada: calcanhar, planta, ponta
PC = [
    (0, 6),
    (0.04, 0),
    (0.14, 0),
    (0.22, -26),
    (0.3, -56),
    (0.44, -80),
    (0.62, -52),
    (0.80, -10),
    (0.93, 8),
]  # corrida
PT = [
    (0, -22),
    (0.1, -4),
    (0.2, 0),
    (0.42, 0),
    (0.56, 6),
    (0.66, 10),
    (0.8, -8),
    (0.92, -24),
]  # de costas: chega pela ponta
PL = [(0, -4), (0.08, 0), (0.34, 0), (0.5, -18), (0.62, -30), (0.78, -16), (0.92, -6)]  # de lado
marcha('and_f', 1.9, 1.36, 0.58, 0, 0.085, 0.045, PA, 0.060, 0.016, 0.020, 5, 3.2, 5, corre=False)
marcha('and_t', 1.7, 1.16, 0.60, 180, 0.095, 0.05, PT, 0.065, 0.014, 0.020, 3.5, 3, 3, corre=False)
marcha('and_d', 1.7, 1.06, 0.56, 90, 0.13, 0.065, PL, 0.075, 0.014, 0.016, 2, 3, 3, corre=False)
marcha('and_e', 1.7, 1.06, 0.56, -90, 0.13, 0.065, PL, 0.075, 0.014, 0.016, 2, 3, 3, corre=False)
marcha('cor_f', 4.3, 2.78, 0.295, 0, 0.062, 0.10, PC, 0.100, 0.030, 0.018, 8, 4.5, 14, arma=(1.9, 1.2), aberto=5)
marcha('cor_t', 3.6, 2.15, 0.35, 180, 0.08, 0.09, PT, 0.125, 0.022, 0.018, 5, 4, 5, arma=(1.6, 1.1), aberto=8)
marcha('cor_d', 3.2, 1.72, 0.42, 90, 0.12, 0.10, PL, 0.11, 0.024, 0.014, 3, 4, 8, arma=(1.6, 1.1), aberto=6)
marcha('cor_e', 3.2, 1.72, 0.42, -90, 0.12, 0.10, PL, 0.11, 0.024, 0.014, 3, 4, 8, arma=(1.6, 1.1), aberto=6)
marcha(
    'aga_f',
    1.9,
    1.16,
    0.60,
    0,
    0.11,
    0.05,
    PA,
    0.285,
    0.012,
    0.022,
    6,
    3,
    17,
    arma=(0.8, 1),
    aberto=14,
    corre=False,
    quad=-4,
)
marcha(
    'aga_t',
    1.5,
    0.96,
    0.60,
    180,
    0.12,
    0.05,
    PT,
    0.285,
    0.012,
    0.022,
    4,
    3,
    13,
    arma=(0.8, 1),
    aberto=14,
    corre=False,
    quad=-4,
)
marcha(
    'aga_d',
    1.5,
    0.92,
    0.56,
    90,
    0.15,
    0.05,
    PL,
    0.29,
    0.012,
    0.018,
    2,
    3,
    13,
    arma=(0.8, 1),
    aberto=12,
    corre=False,
    quad=-4,
)
marcha(
    'aga_e',
    1.5,
    0.92,
    0.56,
    -90,
    0.15,
    0.05,
    PL,
    0.29,
    0.012,
    0.018,
    2,
    3,
    13,
    arma=(0.8, 1),
    aberto=12,
    corre=False,
    quad=-4,
)


def disparada():
    """corrida inclinada: a arma atravessada no peito balança com os ombros"""
    marcha(
        'disp',
        6.0,
        3.72,
        0.232,
        0,
        0.045,
        0.15,
        [(0, 2), (0.03, 0), (0.11, 0), (0.17, -28), (0.235, -62), (0.38, -98), (0.56, -74), (0.77, -14), (0.92, 6)],
        0.115,
        0.036,
        0.014,
        11,
        5,
        23,
        arma=(1, 0.6),
        aberto=3,
        quad=-3,
        chega=0.78,
    )
    for i, q in enumerate(CLIPES['disp']['L']):
        w = 2 * pi * i / 32
        q.arma = (
            V(0.045 + 0.030 * sin(w - 0.2), -0.075 + 0.014 * cos(2 * w - 0.6), 0.075 + 0.012 * cos(2 * w)),
            E(-22 + 3 * cos(2 * w - 1), 40 + 8 * sin(w - 0.25), 10 + 7 * sin(w - 0.1)),
        )


disparada()


# ═════════ Parado ═════════
BASE = [V(0.145, 0, 0.13), V(-0.125, 0, -0.15)]
GP = [E(0, -34), E(0, 9)]  # base de tiro: pé esquerdo à frente


def plantado(pos, R, pit=(0, 0), alt=(0, 0)):
    return [
        tornozelo(V(p[0], CHAO_BOLA, p[2]) + gira(V(0, 1, 0), rumo(r)) @ (BOLA * V(1, 0, 1)), r @ E(pit[i]), alt[i])
        for i, (p, r) in enumerate(zip(pos, R))
    ], [r @ E(pit[i]) for i, r in enumerate(R)]


def parado(c, t):
    r = sin(2 * pi * t / 3.34)
    r2 = sin(2 * pi * t / 3.34 - 0.7)
    W, R = plantado(BASE, GP)
    p = c['pel']
    q = (
        Pose()
        .tronco(
            V(p[0], -0.042 + p[1] + 0.0025 * r, p[2]),
            E(c['rq'][0], c['rq'][1], -p[0] * 110),
            E(-1.5 - 0.4 * r, 2, p[0] * 70),
            E(-2.5 + 1.1 * r, GIRO + c['peito'][1] * 0.25, p[0] * 50),
            E(c['olho'][0] + 0.5 * r2, c['olho'][1], c['olho'][2]),
        )
        .pernas(W, R, (22, 10))
    )
    q.ap = [1, 1]
    q.arma = (V(0, 0.0035 * r2, 0) + c['arma'][:3] * 0.001, E(*(c['arma'][3:] + V(0.5 * r2, 0.25 * r, 0))))
    return q


quadros(
    'parado',
    10.02,
    dict(
        pel=[
            (0, (0.012, 0, 0)),
            (1.9, (0.014, 0, 0.004)),
            (3.1, (-0.016, -0.006, 0)),
            (5.6, (-0.018, -0.004, -0.004)),
            (6.9, (0.010, -0.002, 0.003)),
            (8.4, (0.016, 0, 0)),
            (10.02, (0.012, 0, 0)),
        ],
        rq=[(0, (0, 0)), (3.1, (0, 3)), (5.6, (0, 3)), (7, (0, -1)), (10.02, (0, 0))],
        peito=[
            (0, (0, 0)),
            (2.2, (0, 4)),
            (3.3, (0, 30)),
            (4.8, (0, 26)),
            (5.6, (0, -24)),
            (7.2, (0, -22)),
            (8.4, (0, 0)),
            (10.02, (0, 0)),
        ],
        # o olhar chega primeiro e o tronco vem atrás: varre a esquerda, para, varre a direita, confere a arma
        olho=[
            (0, (-2, 0, 0)),
            (1.7, (-2, 3, 0)),
            (2.25, (1, 34, 2)),
            (2.9, (1, 38, 2)),
            (3.3, (-1, 30, 1)),
            (4.3, (0, 33, 2)),
            (4.95, (-3, -20, -1)),
            (5.5, (1, -42, -2)),
            (6.6, (1, -38, -2)),
            (7.4, (-4, -6, 0)),
            (7.9, (-22, 6, 3)),
            (8.7, (-21, 4, 3)),
            (9.3, (-2, 0, 0)),
            (10.02, (-2, 0, 0)),
        ],
        arma=[
            (0, (0, 0, 0, 0, 0, 0)),
            (2.5, (-4, 2, 0, 1, 4, 1)),
            (4.2, (-4, 2, 0, 1, 5, 1)),
            (5.7, (6, 0, 2, 0, -5, -2)),
            (7.1, (4, 0, 2, 0, -4, -2)),
            (7.9, (-2, 12, 14, 6, 3, 12)),
            (8.7, (-2, 11, 14, 6, 3, 11)),
            (9.5, (0, 0, 0, 0, 0, 0)),
            (10.02, (0, 0, 0, 0, 0, 0)),
        ],
    ),
    parado,
    laco_t=True,
)


def mirando(ph):
    r = sin(2 * pi * ph)
    s = sin(4 * pi * ph + 1)
    W, R = plantado(BASE, GP)
    q = (
        Pose()
        .tronco(
            V(0.006 * s, -0.068 + 0.002 * r, -0.022),
            E(-2, 1, 0),
            E(-4, 1, 0),
            E(-5 + 0.7 * r, GIRO - 2, 0),
            E(-1.5, -2, -5),
        )
        .pernas(W, R, (22, 10))
    )
    q.ap = [1, 1]
    q.arma = (V(0, 0.0015 * s, 0), E(0.25 * r, 0.2 * s, 0))
    return q


clipe('mira', 120, mirando, laco=True)


def agachado(ph):
    """joelho direito perto do chão, esquerdo à frente, tronco por cima do pé da frente"""
    r = sin(2 * pi * ph)
    W, R = plantado([V(0.135, 0, 0.30), V(-0.125, 0, -0.27)], [E(0, -14), E(0, 7)], (-52, 0))
    q = (
        Pose()
        .tronco(
            V(0.004 * r, -0.405 + 0.002 * r, 0.01), E(-6, 2, 0), E(-7, 1, 0), E(-8 + 0.9 * r, GIRO - 2, 0), E(-1, 0, -3)
        )
        .pernas(W, R, (20, 6))
    )
    q.ap = [1, 1]
    q.arma = (V(0, 0.002 * r, 0), E(0.3 * r, 0, 0))
    return q


clipe('agachado', 100, agachado, laco=True)


def no_ar(c, t):
    R = [E(*c['rR']), E(*c['rL'])]
    q = (
        Pose()
        .tronco(c['pel'], E(*c['q']), E(*c['l']), E(*(c['p'] + V(0, GIRO, 0))), E(*c['olho']))
        .pernas([c['R'], c['L']], R)
    )
    q.arma = (c['arma'][:3], E(*c['arma'][3:]))
    return q


# 0: saindo do chão; .5: no alto, pernas recolhidas; 1: descendo, pés procurando o chão
quadros(
    'ar',
    1.0,
    dict(
        pel=[(0, (0, 0.02, 0)), (0.5, (0, -0.03, 0)), (1, (0, -0.015, 0.02))],
        q=[(0, (-4, 0, 0)), (0.5, (4, 0, 0)), (1, (2, 0, 0))],
        l=[(0, (-3, 0, 0)), (0.5, (-9, 0, 0)), (1, (-5, 0, 0))],
        p=[(0, (-2, 0, 0)), (0.5, (-8, 0, 0)), (1, (-6, 0, 0))],
        olho=[(0, (2, 0, 0)), (0.5, (-6, 0, 0)), (1, (-13, 0, 0))],
        R=[(0, (0.11, 0.15, 0.24)), (0.5, (0.12, 0.36, 0.14)), (1, (0.13, 0.13, 0.07))],
        L=[(0, (-0.11, 0.20, -0.14)), (0.5, (-0.12, 0.42, -0.17)), (1, (-0.13, 0.11, -0.13))],
        rR=[(0, (-58, -6, 0)), (0.5, (-34, -8, 0)), (1, (-14, -10, 0))],
        rL=[(0, (-28, 5, 0)), (0.5, (-12, 6, 0)), (1, (-6, 6, 0))],
        arma=[(0, (0, -0.02, 0, -4, 0, 0)), (0.5, (0, 0.03, 0.01, 6, 0, 3)), (1, (0, 0.035, 0, 4, 0, 2))],
    ),
    no_ar,
)


# ═════════ Camada de cima: recargas e arremesso ═════════
# Tronco e cabeça aqui são acréscimos sobre o que as pernas estiverem fazendo. mE: pesos da mão esquerda em [guarda-mão, pente, cinto, ferrolho],
# desvio em metros no espaço da arma e, por último, onde está o pente: 0 na arma, 1 na mão, 2 sumido.
def cima(c, t):
    q = Pose()
    q.q = [I3] * 17
    q.q[15] = E(*(c['tr'] * 0.4))
    q.q[1] = E(*(c['tr'] * 0.6))
    q.q[16] = E(*(c['ca'] * 0.45))
    q.q[2] = E(*(c['ca'] * 0.55))
    q.pe = [REP[13], REP[14]]
    q.arma = (c['arma'][:3], E(*c['arma'][3:]))
    q.mE = np.concatenate([c['mE'] / max(1e-6, c['mE'].sum()), c['des'], np.round(c['pm'])])
    return q


Z3 = (0, 0, 0)
Z6 = (0,) * 6
G_, P_, C_, B_ = (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)


def passo_pm(*k):
    return [x for t, v in k for x in ((t - 0.001, None), (t, v))]


def degraus(K):
    o = [(0, (K[0][1],))]
    for (t, v), a in zip(K[1:], K):
        o += [(t - 0.004, (a[1],)), (t, (v,))]
    return o + [(1.0, (K[-1][1],))] if o[-1][0] < 1 else o


quadros(
    'rec_pente',
    1.0,
    dict(
        arma=[
            (0, Z6),
            (0.06, (0, -0.008, 0.004, -3, 0, 0)),
            (0.15, (-0.02, 0.035, 0.035, 15, 9, 20)),
            (0.235, (-0.02, 0.030, 0.035, 13, 10, 23)),
            (0.27, (-0.02, 0.046, 0.033, 19, 9, 20)),
            (0.42, (-0.022, 0.032, 0.037, 12, 11, 24)),
            (0.60, (-0.022, 0.034, 0.035, 15, 10, 22)),
            (0.655, (-0.02, 0.030, 0.034, 13, 10, 21)),
            (0.685, (-0.02, 0.058, 0.032, 20, 8, 17)),
            (0.75, (-0.005, 0.012, 0.03, 5, -2, -10)),
            (0.81, (-0.005, 0.012, 0.055, 7, -3, -12)),
            (0.845, (0, 0.006, 0.012, 1, -1, -6)),
            (0.93, (0, -0.006, 0.002, -2, 0, 1)),
            (1, Z6),
        ],
        tr=[
            (0, Z3),
            (0.15, (-4, 3, 0)),
            (0.42, (-7, 7, 2)),
            (0.62, (-4, 3, 0)),
            (0.69, (-2, 1, 0)),
            (0.81, (-3, 5, 0)),
            (1, Z3),
        ],
        ca=[
            (0, Z3),
            (0.12, (-16, 10, 4)),
            (0.3, (-20, 14, 5)),
            (0.42, (-26, 22, 6)),
            (0.6, (-18, 10, 4)),
            (0.72, (-9, 4, 2)),
            (0.84, (-5, 2, 0)),
            (0.94, Z3),
            (1, Z3),
        ],
        mE=[
            (0, G_),
            (0.05, G_),
            (0.155, P_),
            (0.27, P_),
            (0.41, C_),
            (0.47, C_),
            (0.615, P_),
            (0.69, P_),
            (0.77, B_),
            (0.83, B_),
            (0.91, G_),
            (1, G_),
        ],
        des=[
            (0, Z3),
            (0.07, (-0.03, -0.03, 0.01)),
            (0.155, Z3),
            (0.22, Z3),
            (0.27, (0, -0.05, 0.01)),
            (0.34, (-0.05, -0.05, 0.05)),
            (0.47, Z3),
            (0.55, (-0.05, -0.07, 0.04)),
            (0.615, (0, -0.05, 0.01)),
            (0.67, Z3),
            (0.72, (-0.03, 0.01, 0.03)),
            (0.77, Z3),
            (0.825, (0, 0, 0.07)),
            (0.86, (-0.03, 0.01, 0.03)),
            (0.91, Z3),
            (1, Z3),
        ],
        pm=degraus([(0, 0), (0.235, 1), (0.43, 2), (0.475, 1), (0.665, 0)]),
    ),
    cima,
)
quadros(
    'rec_prato',
    1.0,
    dict(
        arma=[
            (0, Z6),
            (0.12, (-0.03, -0.05, 0.05, -9, 6, 10)),
            (0.25, (-0.03, -0.045, 0.05, -7, 6, 12)),
            (0.29, (-0.03, -0.06, 0.05, -12, 6, 10)),
            (0.45, (-0.03, -0.05, 0.055, -9, 8, 14)),
            (0.63, (-0.03, -0.045, 0.05, -8, 6, 10)),
            (0.68, (-0.03, -0.075, 0.05, -13, 5, 8)),
            (0.77, (-0.01, -0.01, 0.04, 2, -2, -8)),
            (0.83, (-0.01, -0.01, 0.07, 4, -3, -10)),
            (0.87, (0, 0, 0.015, 0, 0, -4)),
            (1, Z6),
        ],
        tr=[(0, Z3), (0.15, (-6, 4, 0)), (0.44, (-9, 9, 3)), (0.66, (-7, 3, 0)), (0.83, (-3, 5, 0)), (1, Z3)],
        ca=[
            (0, Z3),
            (0.14, (-18, 4, 3)),
            (0.42, (-27, 22, 6)),
            (0.62, (-20, 5, 3)),
            (0.8, (-7, 3, 1)),
            (0.94, Z3),
            (1, Z3),
        ],
        mE=[
            (0, G_),
            (0.05, G_),
            (0.17, P_),
            (0.30, P_),
            (0.44, C_),
            (0.50, C_),
            (0.64, P_),
            (0.71, P_),
            (0.79, B_),
            (0.85, B_),
            (0.93, G_),
            (1, G_),
        ],
        des=[
            (0, Z3),
            (0.09, (-0.05, 0.05, 0.02)),
            (0.17, (0, 0.02, 0)),
            (0.24, (0, 0.01, 0)),
            (0.30, (-0.02, 0.09, 0.02)),
            (0.37, (-0.10, 0.03, 0.06)),
            (0.50, Z3),
            (0.57, (-0.10, 0.05, 0.06)),
            (0.63, (0, 0.09, 0.02)),
            (0.69, (0, 0.01, 0)),
            (0.74, (-0.04, 0.04, 0.03)),
            (0.79, Z3),
            (0.845, (0, 0, 0.07)),
            (0.89, (-0.03, 0.01, 0.03)),
            (0.93, Z3),
            (1, Z3),
        ],
        pm=degraus([(0, 0), (0.26, 1), (0.46, 2), (0.505, 1), (0.68, 0)]),
    ),
    cima,
)


def rec_cartucho():
    """arma deitada no colo, quatro cartuchos do cinto à janela e a ação no fim"""
    A = [(0, Z6), (0.10, (-0.03, 0.02, 0.04, 17, 12, -32))]
    M = [(0, G_), (0.04, G_), (0.12, C_)]
    D = [(0, Z3), (0.12, Z3)]
    C = [(0, Z3), (0.10, (-20, 14, 5))]
    T = [(0, Z3), (0.1, (-6, 6, 2))]
    for i in range(4):
        t = 0.12 + i * 0.17
        A += [
            (t + 0.09, (-0.03, 0.018 + 0.002 * i, 0.04, 16, 12, -33)),
            (t + 0.125, (-0.03, 0.032, 0.037, 19, 11, -30)),
        ]
        M += [(t + 0.015, C_), (t + 0.09, P_), (t + 0.125, P_), (t + 0.165, C_)]
        D += [
            (t + 0.015, Z3),
            (t + 0.05, (-0.05, -0.05, 0.03)),
            (t + 0.09, (0, -0.03, 0.035)),
            (t + 0.125, (0, 0.004, -0.02)),
            (t + 0.145, (-0.02, -0.03, 0.02)),
            (t + 0.165, Z3),
        ]
        C += [(t + 0.03, (-26, 20, 6)), (t + 0.1, (-19, 9, 4))]
    A += [
        (0.86, (-0.01, 0.012, 0.03, 7, 3, -8)),
        (0.90, (0, 0.01, 0.05, 8, 2, -6)),
        (0.94, (0, 0.004, 0.0, -2, 0, 1)),
        (1, Z6),
    ]
    M += [(0.83, G_), (1, G_)]
    D += [(0.83, Z3), (0.865, Z3), (0.90, (0, 0, 0.085)), (0.935, Z3), (1, Z3)]
    C += [(0.86, (-8, 3, 1)), (0.95, Z3), (1, Z3)]
    T += [(0.78, (-7, 6, 2)), (0.92, (-1, 0, 0)), (1, Z3)]
    quadros(
        'rec_cartucho',
        1.0,
        dict(
            arma=A,
            tr=T,
            ca=C,
            mE=M,
            des=D,
            pm=degraus([(0, 2)] + [x for i in range(4) for x in ((0.135 + i * 0.17, 1), (0.245 + i * 0.17, 2))]),
        ),
        cima,
    )


rec_cartucho()
quadros(
    'rec_bascula',
    1.0,
    dict(
        arma=[
            (0, Z6),
            (0.07, (0, -0.006, 0, -3, 0, 0)),
            (0.16, (-0.02, 0.01, 0.0, 17, 14, 16)),
            (0.21, (-0.02, 0.018, 0.0, 22, 14, 17)),
            (0.38, (-0.025, 0.0, 0.01, 13, 17, 22)),
            (0.55, (-0.02, 0.004, 0.0, 16, 14, 18)),
            (0.64, (-0.015, 0.01, 0.01, 13, 9, 10)),
            (0.70, (0, -0.02, 0.02, -9, 0, -3)),
            (0.76, (0, 0.008, 0.01, 3, 0, 1)),
            (0.85, (0, -0.002, 0, -1, 0, 0)),
            (1, Z6),
        ],
        tr=[(0, Z3), (0.16, (-5, 4, 1)), (0.38, (-8, 8, 3)), (0.6, (-5, 3, 0)), (0.70, (2, -2, 0)), (1, Z3)],
        ca=[
            (0, Z3),
            (0.14, (-16, 7, 4)),
            (0.36, (-26, 20, 6)),
            (0.55, (-20, 7, 4)),
            (0.72, (-4, 1, 0)),
            (0.85, Z3),
            (1, Z3),
        ],
        mE=[(0, G_), (0.20, G_), (0.34, C_), (0.41, C_), (0.53, P_), (0.58, P_), (0.665, G_), (1, G_)],
        des=[
            (0, Z3),
            (0.15, (0, -0.05, 0.02)),
            (0.21, (0, -0.07, 0.03)),
            (0.28, (-0.08, -0.06, 0.08)),
            (0.41, Z3),
            (0.48, (-0.03, 0.05, 0.09)),
            (0.545, (0, 0.02, 0.03)),
            (0.58, (-0.02, 0.05, 0.06)),
            (0.63, (0, -0.08, 0.03)),
            (0.70, (0, 0.005, 0)),
            (0.76, Z3),
            (1, Z3),
        ],
        pm=degraus([(0, 2), (0.40, 1), (0.56, 2)]),
    ),
    cima,
)


def arremesso(c, t):
    q = Pose().tronco(
        V(0, 0, 0), I3, E(*(c['tr'] * 0.4)), E(*(c['tr'] * 0.6)), None, E(*(c['ca'] * 0.45)), E(*(c['ca'] * 0.55))
    )
    q.bracos([V(0.2, 1.1, -0.3), c['mao']], [V(0.5, -1, 0.2), c['polo']])
    q.q[3] = q.q[4] = I3
    q.arma = (c['arma'][:3], E(*c['arma'][3:]))
    q.mE = np.array([1 - c['solto'][0], 0, 0, 0, 0, 0, 0, 0])
    return q


quadros(
    'arremesso',
    1.0,
    dict(
        tr=[
            (0, Z3),
            (0.18, (4, 16, 3)),
            (0.38, (9, 30, 8)),
            (0.52, (-4, 2, -2)),
            (0.62, (-15, -24, -7)),
            (0.78, (-9, -14, -3)),
            (1, Z3),
        ],
        ca=[(0, Z3), (0.3, (-2, -20, -5)), (0.5, (2, -4, 0)), (0.64, (6, 14, 4)), (1, Z3)],
        mao=[
            (0, (-0.16, 1.18, -0.42)),
            (0.14, (-0.26, 0.96, -0.16)),
            (0.30, (-0.44, 1.20, 0.22)),
            (0.42, (-0.44, 1.60, 0.24)),
            (0.52, (-0.34, 1.83, -0.06)),
            (0.60, (-0.18, 1.58, -0.46)),
            (0.70, (0.02, 1.10, -0.46)),
            (0.84, (-0.08, 1.06, -0.40)),
            (1, (-0.16, 1.18, -0.42)),
        ],
        polo=[
            (0, (-0.6, -1, 0.2)),
            (0.3, (-1, -0.5, 0.2)),
            (0.45, (-1, -0.1, 0.1)),
            (0.6, (-1, -0.3, 0)),
            (0.8, (-0.7, -1, 0)),
            (1, (-0.6, -1, 0.2)),
        ],
        solto=[(0, (0,)), (0.10, (1,)), (0.86, (1,)), (1, (0,))],
        arma=[
            (0, Z6),
            (0.3, (0.02, -0.05, 0.05, -18, -14, -10)),
            (0.55, (0.03, -0.06, 0.07, -26, -20, -14)),
            (0.8, (0.01, -0.03, 0.03, -12, -8, -6)),
            (1, Z6),
        ],
    ),
    arremesso,
)


# ═════════ Mortes ═════════
# Provas de contato: (osso, ponto no repouso, raio). O quadril sobe o que for preciso para nada atravessar o chão.
PROVA = [
    (0, (0, 0.93, 0.10), 0.035),
    (0, (0.11, 0.92, 0.03), 0.07),
    (0, (-0.11, 0.92, 0.03), 0.07),
    (0, (0, 0.93, -0.07), 0.05),
    (1, (0.09, 1.07, 0.25), 0.035),
    (1, (-0.09, 1.07, 0.25), 0.035),
    (1, (0.08, 1.39, 0.24), 0.04),
    (1, (-0.08, 1.39, 0.24), 0.04),
    (1, (0.1, 1.28, -0.09), 0.08),
    (1, (-0.1, 1.28, -0.09), 0.08),
    (1, (0, 1.12, -0.08), 0.07),
    (1, (0.2, 1.37, -0.02), 0.08),
    (1, (-0.2, 1.37, -0.02), 0.08),
    (2, (0, 1.66, -0.02), 0.12),
    (2, (0, 1.60, -0.10), 0.075),
    (4, tuple(REP[4]), 0.05),
    (7, tuple(REP[7]), 0.05),
    (5, tuple(REP[5]), 0.045),
    (8, tuple(REP[8]), 0.045),
    (10, tuple(REP[10]), 0.065),
    (12, tuple(REP[12]), 0.065),
    (13, tuple(REP[13] + V(0, -0.066, -0.18)), 0.014),
    (14, tuple(REP[14] + V(0, -0.066, -0.18)), 0.014),
    (13, tuple(REP[13] + CALCANHAR), 0.005),
    (14, tuple(REP[14] + CALCANHAR), 0.005),
]


def assenta(L, t0):
    """sobe o corpo onde ele entraria no chão e, no fim, pousa o que sobrou no ar"""
    y = []
    for q in L:
        D, P = q.mundo()
        y.append(min((P[b] + D[b] @ (V(*p) - REP[b]))[1] - r for b, p, r in PROVA))
    y = np.array(y)
    fix = np.maximum(0, -y)
    fim = y[-1]
    k = np.array([sm(t0, t0 + 0.22, i / FPS) for i in range(len(L))])
    fix = np.maximum(fix, 0) * (1 - k) + (-y) * k * (np.array([sm(t0, t0 + 0.22, i / FPS) for i in range(len(L))]) > 0)
    g = np.array([0.06, 0.24, 0.40, 0.24, 0.06])
    f2 = np.convolve(np.pad(fix, 2, 'edge'), g, 'valid')
    fix = np.maximum(f2, np.maximum(0, -y))
    for q, f in zip(L, fix):
        q.pel = q.pel + V(0, f, 0)
    return fix.max()


def morte(c, t):
    R = [E(*c['rR']), E(*c['rL'])]
    q = Pose().tronco(
        c['pel'],
        E(*c['q']),
        E(*c['l']),
        E(*(c['p'] + V(0, GIRO * max(0, 1 - t / 0.5), 0))),
        None,
        E(*(c['ca'] * 0.45)),
        E(*(c['ca'] * 0.55)),
    )
    q.pernas([c['R'], c['L']], R, (c['jR'], c['jL']))
    D, P = q.mundo()
    H = []
    PO = []
    for m, po, o in (('mR', 'eR', 3), ('mL', 'eL', 6)):
        e = c[m][3]
        a = P[1] + D[1] @ (c[m][:3] - REP[1])
        H.append(a * (1 - e) + c[m][:3] * e)
        PO.append(D[1] @ c[po] * (1 - e) + c[po] * e)
    return q.bracos(H, PO, [E(*c['hR']), E(*c['hL'])])


MAO0 = dict(mR=(0.08, 1.20, -0.26, 0), mL=(-0.02, 1.27, -0.50, 0))
JF = (0.25, 0.1, -1)


def mata(nome, dur, pouso, **K):
    """canais que faltam ficam como no instante zero: em pé, com a arma na mão. pouso: segundo em que o corpo bate no chão"""
    D0 = dict(
        pel=(0, -0.05, 0),
        q=Z3,
        l=(-2, 0, 0),
        p=(-3, 0, 0),
        ca=(0, 20, 0),
        R=(0.145, 0.073, 0.115),
        L=(-0.125, 0.073, -0.165),
        rR=(0, -34, 0),
        rL=(0, 9, 0),
        jR=JF,
        jL=(-0.2, 0.1, -1),
        mR=MAO0['mR'],
        mL=MAO0['mL'],
        eR=(0.5, -1, 0.3),
        eL=(-0.5, -1, 0.2),
        hR=(0, 0, 0),
        hL=(0, 0, 0),
    )
    C = {k: [(0, v)] + [x for x in K.get(k, [])] for k, v in D0.items()}
    C = {k: [(t, tuple(v)) for t, v in L] + ([(dur, tuple(L[-1][1]))] if L[-1][0] < dur else []) for k, L in C.items()}
    L = quadros(nome, dur, C, morte, pouso=pouso, morte=True)
    print(nome, 'corrigido', round(assenta(L, pouso), 3), 'm')
    return L


mata(
    'morre_tras',
    1.9,
    0.93,
    pel=[
        (0.07, (0, -0.045, 0.03)),
        (0.20, (0.01, -0.075, 0.11)),
        (0.36, (0.02, -0.12, 0.24)),
        (0.54, (0.01, -0.33, 0.40)),
        (0.74, (0, -0.72, 0.55)),
        (0.88, (0, -0.81, 0.60)),
        (1.05, (0, -0.80, 0.61)),
        (1.3, (0, -0.82, 0.62)),
    ],
    q=[
        (0.07, (3, 0, 0)),
        (0.20, (6, -4, 0)),
        (0.36, (9, -6, 2)),
        (0.54, (22, -6, 3)),
        (0.74, (52, -5, 3)),
        (0.92, (76, -4, 3)),
        (1.06, (74, -4, 2)),
        (1.35, (78, -5, 2)),
    ],
    l=[
        (0.07, (9, 0, 0)),
        (0.22, (3, 0, 0)),
        (0.45, (-4, 0, 0)),
        (0.74, (-12, 0, 0)),
        (0.93, (2, 0, 0)),
        (1.3, (-2, 0, 0)),
    ],
    p=[
        (0.07, (15, 6, 0)),
        (0.20, (5, 8, 2)),
        (0.45, (-6, 6, 3)),
        (0.74, (-16, 4, 2)),
        (0.92, (4, 2, 0)),
        (1.04, (-3, 2, 0)),
        (1.3, (-5, 2, 1)),
    ],
    ca=[
        (0.05, (-20, 20, 0)),
        (0.14, (10, 14, -4)),
        (0.34, (-10, 6, -2)),
        (0.70, (-34, 2, 0)),
        (0.90, (-20, 2, 2)),
        (1.0, (14, 8, 4)),
        (1.12, (2, 14, 6)),
        (1.45, (6, 26, 9)),
    ],
    R=[
        (0.14, (0.15, 0.08, 0.12)),
        (0.24, (0.17, 0.16, 0.30)),
        (0.36, (0.19, 0.073, 0.47)),
        (0.60, (0.19, 0.073, 0.47)),
        (0.84, (0.20, 0.10, 0.24)),
        (1.0, (0.22, 0.15, 0.0)),
        (1.3, (0.22, 0.075, -0.19)),
    ],
    rR=[
        (0.14, (-20, -34, 0)),
        (0.26, (-34, -36, 0)),
        (0.37, (0, -36, 0)),
        (0.60, (8, -36, 0)),
        (0.84, (34, -34, 0)),
        (1.3, (68, -42, 0)),
    ],
    L=[
        (0.34, (-0.125, 0.073, -0.165)),
        (0.52, (-0.13, 0.075, -0.15)),
        (0.72, (-0.15, 0.16, -0.06)),
        (0.92, (-0.18, 0.30, 0.06)),
        (1.12, (-0.20, 0.15, 0.14)),
        (1.38, (-0.21, 0.075, 0.15)),
    ],
    rL=[(0.34, (6, 9, 0)), (0.60, (28, 9, 0)), (0.92, (26, 10, 0)), (1.38, (2, 12, 0))],
    jR=[(0.5, (0.25, 0.2, -1)), (0.9, (0.25, 1, -0.4)), (1.35, (0.7, 1, 0))],
    jL=[(0.5, (-0.15, 0.2, -1)), (0.9, (-0.25, 1, -0.5)), (1.5, (-0.75, 1, -0.3))],
    mR=[
        (0.10, (0.18, 1.22, -0.30, 0)),
        (0.28, (0.46, 1.34, -0.22, 0)),
        (0.50, (0.56, 1.44, -0.12, 0)),
        (0.74, (0.50, 1.62, -0.20, 0)),
        (0.96, (0.60, 1.36, 0.10, 0)),
        (1.25, (0.66, 0.05, 1.18, 1)),
    ],
    eR=[(0.3, (0.3, -1, 0.5)), (0.9, (0.4, -0.6, 0.8)), (1.25, (0.4, -0.1, -1))],
    mL=[
        (0.10, (-0.12, 1.24, -0.44, 0)),
        (0.28, (-0.40, 1.42, -0.34, 0)),
        (0.50, (-0.54, 1.50, -0.18, 0)),
        (0.74, (-0.46, 1.68, -0.24, 0)),
        (0.96, (-0.58, 1.30, 0.12, 0)),
        (1.3, (-0.58, 0.05, 0.84, 1)),
    ],
    eL=[(0.3, (-0.3, -1, 0.5)), (0.9, (-0.4, -0.6, 0.8)), (1.3, (-0.5, -0.1, -1))],
    hR=[(0.3, (24, 0, 0)), (1.2, (-12, 0, 0))],
    hL=[(0.3, (24, 0, 0)), (1.3, (-14, 0, 0))],
)

mata(
    'morre_frente',
    1.9,
    0.98,
    pel=[
        (0.07, (0, -0.045, -0.05)),
        (0.22, (-0.01, -0.07, -0.17)),
        (0.40, (-0.02, -0.15, -0.32)),
        (0.60, (-0.02, -0.40, -0.46)),
        (0.76, (-0.01, -0.53, -0.55)),
        (0.96, (0, -0.80, -0.70)),
        (1.3, (0, -0.84, -0.73)),
    ],
    q=[
        (0.07, (-4, 0, 0)),
        (0.22, (-6, 4, 0)),
        (0.42, (-10, 6, -2)),
        (0.62, (-22, 5, -2)),
        (0.78, (-40, 4, -2)),
        (0.98, (-82, 2, -3)),
        (1.1, (-80, 2, -3)),
        (1.35, (-88, 2, -4)),
    ],
    l=[
        (0.07, (12, 0, 0)),
        (0.24, (2, 0, 0)),
        (0.60, (-8, 0, 0)),
        (0.82, (-10, 0, 0)),
        (0.98, (8, 0, 0)),
        (1.3, (1, 0, 0)),
    ],
    p=[
        (0.07, (18, -4, 0)),
        (0.22, (2, -6, 0)),
        (0.60, (-14, -2, 0)),
        (0.82, (-12, 0, 0)),
        (0.98, (12, 0, 0)),
        (1.1, (2, 0, 0)),
        (1.35, (-1, 0, 0)),
    ],
    ca=[
        (0.05, (24, 20, 0)),
        (0.16, (-14, 12, 2)),
        (0.40, (10, 4, 0)),
        (0.78, (24, -6, 0)),
        (0.96, (26, -20, 0)),
        (1.08, (4, -44, 0)),
        (1.4, (2, -62, -4)),
    ],
    L=[
        (0.10, (-0.125, 0.09, -0.165)),
        (0.22, (-0.13, 0.17, -0.42)),
        (0.34, (-0.14, 0.073, -0.62)),
        (0.60, (-0.14, 0.075, -0.60)),
        (0.80, (-0.15, 0.12, -0.42)),
        (0.98, (-0.16, 0.18, -0.06)),
        (1.3, (-0.15, 0.085, 0.12)),
    ],
    rL=[
        (0.12, (-16, 9, 0)),
        (0.26, (8, 8, 0)),
        (0.36, (0, 8, 0)),
        (0.60, (-14, 8, 0)),
        (0.82, (-58, 8, 0)),
        (1.3, (-82, 24, 0)),
    ],
    R=[
        (0.30, (0.145, 0.075, 0.115)),
        (0.50, (0.15, 0.13, 0.08)),
        (0.70, (0.16, 0.12, 0.02)),
        (0.96, (0.18, 0.24, 0.10)),
        (1.1, (0.19, 0.16, 0.16)),
        (1.35, (0.19, 0.085, 0.10)),
    ],
    rR=[(0.30, (-22, -30, 0)), (0.60, (-46, -20, 0)), (0.96, (-78, -16, 0)), (1.35, (-84, -34, 0))],
    jR=[(0.5, (0.2, -0.1, -1)), (0.95, (0.3, -1, -0.5)), (1.3, (0.7, -1, -0.2))],
    jL=[(0.5, (-0.2, -0.1, -1)), (0.95, (-0.2, -1, -0.5)), (1.3, (-0.35, -1, -0.2))],
    mR=[
        (0.08, (0.26, 1.16, 0.02, 0)),
        (0.24, (0.40, 1.22, 0.06, 0)),
        (0.50, (0.34, 1.30, -0.40, 0)),
        (0.76, (0.30, 1.50, -0.46, 0)),
        (0.94, (0.34, 0.05, -1.22, 1)),
        (1.1, (0.40, 0.05, -1.26, 1)),
        (1.35, (0.46, 0.05, -1.28, 1)),
    ],
    eR=[(0.4, (0.6, -0.8, 0.4)), (0.94, (1, 0.5, 0.2)), (1.35, (1, 0.3, 0.2))],
    mL=[
        (0.08, (-0.24, 1.16, 0.04, 0)),
        (0.24, (-0.42, 1.18, 0.08, 0)),
        (0.50, (-0.34, 1.28, -0.42, 0)),
        (0.76, (-0.26, 1.46, -0.48, 0)),
        (0.96, (-0.30, 0.05, -1.16, 1)),
        (1.35, (-0.32, 0.05, -0.72, 1)),
    ],
    eL=[(0.4, (-0.6, -0.8, 0.4)), (0.96, (-1, 0.5, 0.2)), (1.35, (-1, 0.2, 0.3))],
    hR=[(0.94, (30, 0, 0)), (1.3, (0, 0, 0))],
    hL=[(0.96, (30, 0, 0)), (1.3, (0, 0, 0))],
)

mata(
    'morre_esq',
    2.0,
    0.98,
    pel=[
        (0.07, (-0.04, -0.05, 0)),
        (0.22, (-0.13, -0.09, 0.01)),
        (0.40, (-0.27, -0.17, 0.03)),
        (0.60, (-0.42, -0.42, 0.05)),
        (0.80, (-0.54, -0.72, 0.06)),
        (0.94, (-0.58, -0.79, 0.06)),
        (1.3, (-0.60, -0.81, 0.07)),
    ],
    q=[
        (0.07, (0, 0, 3)),
        (0.22, (-1, 5, 7)),
        (0.42, (-2, 10, 13)),
        (0.62, (-2, 14, 30)),
        (0.82, (0, 16, 58)),
        (1.0, (3, 15, 82)),
        (1.12, (4, 14, 78)),
        (1.45, (9, 12, 84)),
    ],
    l=[
        (0.07, (0, 0, 11)),
        (0.24, (-3, 2, 3)),
        (0.60, (-6, 4, -4)),
        (0.84, (-4, 4, -6)),
        (1.0, (-3, 2, 6)),
        (1.35, (-4, 2, 1)),
    ],
    p=[
        (0.07, (-2, 4, 15)),
        (0.22, (-5, 8, 4)),
        (0.60, (-10, 12, -5)),
        (0.84, (-8, 10, -9)),
        (1.02, (-5, 4, 8)),
        (1.4, (-8, 2, 1)),
    ],
    ca=[
        (0.05, (0, 20, -22)),
        (0.16, (-4, 16, 12)),
        (0.45, (-8, 10, -6)),
        (0.84, (-10, 6, -26)),
        (1.02, (-6, 4, 16)),
        (1.16, (-4, 2, 4)),
        (1.5, (-10, -6, 9)),
    ],
    L=[
        (0.08, (-0.125, 0.10, -0.165)),
        (0.20, (-0.30, 0.15, -0.12)),
        (0.32, (-0.47, 0.073, -0.08)),
        (0.58, (-0.47, 0.073, -0.08)),
        (0.82, (-0.34, 0.07, -0.14)),
        (1.05, (-0.02, 0.07, -0.20)),
        (1.4, (0.04, 0.065, -0.22)),
    ],
    rL=[(0.10, (-12, 9, 0)), (0.32, (0, 20, 0)), (0.58, (-4, 22, 14)), (0.9, (-20, 26, 56)), (1.35, (-28, 20, 82))],
    R=[
        (0.30, (0.145, 0.073, 0.115)),
        (0.50, (0.08, 0.09, 0.12)),
        (0.74, (0.02, 0.24, 0.12)),
        (0.96, (0.10, 0.36, 0.10)),
        (1.2, (0.16, 0.20, 0.06)),
        (1.5, (0.17, 0.16, 0.05)),
    ],
    rR=[(0.30, (-10, -30, 0)), (0.60, (-30, -14, 14)), (0.96, (-34, 0, 50)), (1.5, (-26, 6, 74))],
    jL=[(0.5, (-0.5, 0.1, -1)), (0.95, (-0.2, 0.1, -1)), (1.3, (0.1, 0.1, -1))],
    jR=[(0.5, (0.1, 0.1, -1)), (0.95, (0, 0.2, -1)), (1.4, (0, -0.05, -1))],
    mR=[
        (0.10, (0.26, 1.20, -0.26, 0)),
        (0.28, (0.40, 1.32, -0.20, 0)),
        (0.55, (0.38, 1.36, -0.26, 0)),
        (0.90, (0.18, 1.28, -0.40, 0)),
        (1.15, (-0.02, 1.12, -0.34, 0)),
        (1.5, (-0.06, 1.06, -0.33, 0)),
    ],
    eR=[(0.4, (0.8, -0.8, 0.3)), (1.0, (0.8, -0.6, 0)), (1.4, (0.9, -0.5, -0.2))],
    mL=[
        (0.10, (-0.06, 1.18, -0.44, 0)),
        (0.28, (-0.28, 1.06, -0.38, 0)),
        (0.55, (-0.50, 1.06, -0.26, 0)),
        (0.84, (-1.08, 0.05, -0.20, 1)),
        (1.0, (-1.16, 0.05, -0.30, 1)),
        (1.4, (-1.20, 0.05, -0.36, 1)),
    ],
    eL=[(0.4, (-0.5, -1, 0.3)), (0.84, (-0.2, 0.2, 0.8)), (1.3, (-0.2, 0.1, 0.8))],
    hL=[(0.84, (26, 0, 0)), (1.2, (4, 0, 0))],
)


def espelha(a, b):
    S = np.diag([-1.0, 1, 1])
    TR = {3: 6, 4: 7, 5: 8, 6: 3, 7: 4, 8: 5, 9: 11, 10: 12, 11: 9, 12: 10, 13: 14, 14: 13}
    L = []
    for q in CLIPES[a]['L']:
        n = Pose()
        n.q = [S @ q.q[TR.get(i, i)] @ S for i in range(17)]
        n.pel = S @ q.pel
        n.pe = [S @ q.pe[1], S @ q.pe[0]]
        L.append(n)
    CLIPES[b] = {**CLIPES[a], 'L': L}


espelha('morre_esq', 'morre_dir')

mata(
    'morre_joelhos',
    2.3,
    1.62,
    pel=[
        (0.10, (0, -0.08, 0.03)),
        (0.26, (0, -0.19, 0.04)),
        (0.44, (0, -0.40, 0.05)),
        (0.52, (0, -0.455, 0.05)),
        (0.66, (0, -0.43, 0.05)),
        (0.95, (0.015, -0.44, 0.055)),
        (1.2, (0.03, -0.46, 0.01)),
        (1.42, (0.05, -0.60, -0.16)),
        (1.62, (0.06, -0.80, -0.34)),
        (2.0, (0.06, -0.82, -0.36)),
    ],
    q=[
        (0.10, (-7, 0, 0)),
        (0.44, (-3, 0, 0)),
        (0.55, (-8, 0, 0)),
        (0.95, (-3, 0, -2)),
        (1.2, (-14, 0, -4)),
        (1.42, (-44, 2, -7)),
        (1.62, (-80, 4, -12)),
        (1.74, (-77, 4, -12)),
        (2.0, (-82, 4, -15)),
    ],
    l=[
        (0.10, (-13, 0, 0)),
        (0.30, (-8, 0, 0)),
        (0.50, (-4, 0, 0)),
        (0.62, (-11, 0, 0)),
        (0.95, (-6, 2, -2)),
        (1.3, (-12, 2, -2)),
        (1.60, (4, 0, 0)),
        (1.9, (-1, 0, 0)),
    ],
    p=[
        (0.10, (-17, 4, 0)),
        (0.30, (-10, 2, 0)),
        (0.50, (-5, 0, 0)),
        (0.64, (-16, 0, 0)),
        (0.95, (-8, 2, -3)),
        (1.3, (-18, 4, -4)),
        (1.62, (8, 2, 0)),
        (1.76, (0, 2, 0)),
        (2.0, (-3, 2, 0)),
    ],
    ca=[
        (0.08, (-22, 18, 0)),
        (0.3, (-8, 8, 0)),
        (0.50, (8, 3, 0)),
        (0.62, (-34, 2, 0)),
        (0.95, (-24, 4, 4)),
        (1.25, (-32, 6, 6)),
        (1.58, (18, 20, 4)),
        (1.72, (2, 40, 2)),
        (2.05, (-2, 56, 4)),
    ],
    R=[
        (0.22, (0.145, 0.075, 0.115)),
        (0.38, (0.145, 0.13, 0.30)),
        (0.50, (0.145, 0.10, 0.47)),
        (1.3, (0.145, 0.10, 0.47)),
        (1.62, (0.17, 0.12, 0.42)),
        (2.0, (0.19, 0.09, 0.40)),
    ],
    rR=[(0.2, (-12, -28, 0)), (0.38, (-48, -14, 0)), (0.50, (-64, -8, 0)), (1.3, (-66, -8, 0)), (1.7, (-80, -12, 0))],
    L=[
        (0.16, (-0.125, 0.073, -0.165)),
        (0.34, (-0.13, 0.12, 0.16)),
        (0.50, (-0.135, 0.10, 0.44)),
        (1.3, (-0.135, 0.10, 0.44)),
        (1.62, (-0.14, 0.13, 0.40)),
        (2.0, (-0.15, 0.09, 0.44)),
    ],
    rL=[(0.16, (-16, 8, 0)), (0.34, (-50, 6, 0)), (0.50, (-64, 6, 0)), (1.3, (-66, 6, 0)), (1.7, (-80, 12, 0))],
    jR=[(0.5, (0.25, -0.35, -1)), (1.3, (0.25, -0.35, -1)), (1.62, (0.5, -1, -0.5))],
    jL=[(0.5, (-0.25, -0.35, -1)), (1.3, (-0.25, -0.35, -1)), (1.62, (-0.5, -1, -0.5))],
    mR=[
        (0.12, (0.06, 1.14, -0.24, 0)),
        (0.30, (0.05, 1.16, -0.19, 0)),
        (0.60, (0.08, 1.10, -0.20, 0)),
        (0.95, (0.20, 0.96, -0.18, 0)),
        (1.25, (0.28, 0.94, -0.20, 0)),
        (1.56, (0.40, 0.05, -0.86, 1)),
        (1.9, (0.44, 0.05, -0.90, 1)),
    ],
    eR=[(0.5, (0.9, -0.7, 0.1)), (1.2, (0.7, -1, 0.5)), (1.6, (1, 0.4, 0.2))],
    mL=[
        (0.12, (-0.05, 1.16, -0.28, 0)),
        (0.30, (-0.03, 1.12, -0.19, 0)),
        (0.60, (-0.06, 1.06, -0.20, 0)),
        (0.95, (-0.24, 0.96, -0.14, 0)),
        (1.3, (-0.30, 0.96, -0.08, 0)),
        (1.62, (-0.36, 0.05, -0.34, 1)),
        (2.0, (-0.38, 0.05, -0.16, 1)),
    ],
    eL=[(0.5, (-0.9, -0.7, 0.1)), (1.2, (-0.7, -1, 0.5)), (1.6, (-1, 0.3, 0.2))],
    hR=[(0.3, (-30, 0, 0)), (0.95, (-20, 0, 0)), (1.56, (20, 0, 0)), (1.9, (0, 0, 0))],
    hL=[(0.3, (-30, 0, 0)), (0.95, (-20, 0, 0)), (1.7, (0, 0, 0))],
)

mata(
    'morre_voo',
    1.7,
    0.78,  # arremessado: a raiz voa pela física do jogo, aqui o corpo arqueia, abre e cai de costas
    pel=[
        (0.08, (0, 0.02, 0.02)),
        (0.30, (0, -0.05, 0.06)),
        (0.55, (0, -0.45, 0.12)),
        (0.78, (0, -0.81, 0.16)),
        (1.2, (0, -0.83, 0.16)),
    ],
    q=[
        (0.08, (-16, 0, 0)),
        (0.28, (18, -14, 6)),
        (0.52, (54, -30, 10)),
        (0.78, (82, -42, 4)),
        (0.90, (76, -44, 2)),
        (1.2, (80, -48, 2)),
    ],
    l=[(0.08, (-16, 0, 0)), (0.30, (-8, 0, 4)), (0.78, (4, 0, 0)), (0.92, (-8, 0, 0)), (1.2, (-2, 0, 0))],
    p=[
        (0.08, (-20, 8, 0)),
        (0.30, (-4, 12, 6)),
        (0.55, (-14, 6, 2)),
        (0.80, (8, 0, 0)),
        (0.92, (-8, 0, 0)),
        (1.2, (-4, 0, 0)),
    ],
    ca=[
        (0.08, (-26, 10, 0)),
        (0.24, (20, 4, 6)),
        (0.6, (-28, 0, 0)),
        (0.84, (16, 6, 0)),
        (0.96, (-4, 10, 4)),
        (1.3, (4, 22, 8)),
    ],
    R=[
        (0.12, (0.20, 0.22, -0.16)),
        (0.34, (0.26, 0.46, -0.30)),
        (0.60, (0.28, 0.44, -0.36)),
        (0.84, (0.34, 0.22, -0.46)),
        (1.15, (0.36, 0.08, -0.50)),
    ],
    L=[
        (0.12, (-0.20, 0.30, -0.12)),
        (0.34, (-0.24, 0.58, -0.24)),
        (0.60, (-0.16, 0.56, -0.42)),
        (0.84, (-0.02, 0.34, -0.46)),
        (1.2, (0.02, 0.075, -0.44)),
    ],
    rR=[(0.3, (-30, -20, 0)), (0.8, (44, -60, 0)), (1.2, (66, -70, 0))],
    rL=[(0.3, (-20, 10, 0)), (0.8, (24, -20, 0)), (1.2, (20, -30, 0))],
    jR=[(0.3, (0.3, 0.6, -1)), (0.8, (0.4, 1, -0.3)), (1.2, (0.5, 1, -0.1))],
    jL=[(0.3, (-0.3, 0.6, -1)), (0.8, (-0.3, 1, -0.3)), (1.2, (-0.5, 1, -0.1))],
    mR=[
        (0.10, (0.34, 1.30, -0.34, 0)),
        (0.30, (0.58, 1.56, -0.16, 0)),
        (0.55, (0.56, 1.66, 0.02, 0)),
        (0.80, (0.60, 1.48, 0.10, 0)),
        (1.1, (0.62, 1.36, 0.20, 0)),
    ],
    eR=[(0.3, (0.3, -0.6, 0.8)), (1.1, (0.4, -0.6, -0.6))],
    mL=[
        (0.10, (-0.30, 1.30, -0.40, 0)),
        (0.30, (-0.58, 1.52, -0.22, 0)),
        (0.55, (-0.58, 1.60, 0, 0)),
        (0.80, (-0.60, 1.34, 0.10, 0)),
        (1.1, (-0.60, 1.16, 0.20, 0)),
    ],
    eL=[(0.3, (-0.3, -0.6, 0.8)), (1.1, (-0.4, -0.6, -0.6))],
    hR=[(0.3, (30, 0, 0)), (1, (-14, 0, 0))],
    hL=[(0.3, (30, 0, 0)), (1, (-14, 0, 0))],
)


# ═════════ Conferência, gravação e esqueleto no .blend ═════════
def confere():
    for n, c in CLIPES.items():
        L = c['L']
        e = max(q.est for q in L)
        txt = f'{n:14s} {c["n"]:4d} quadros, perna até {e * 100:5.1f}% do alcance'
        if c.get('v'):  # deslize do apoio, com o corpo andando na velocidade de projeto
            a = {'f': 0, 't': 180, 'd': 90, 'e': -90}.get(n.split('_')[-1], 0) if '_' in n else 0
            d = V(sin(radians(a)), 0, -cos(radians(a)))
            T = c['passada'] / c['v']
            dz = []
            for i in (0, 1):
                B = []
                for k, q in enumerate(L):
                    D, P = q.mundo()
                    B.append(P[13 + i] + D[13 + i] @ BOLA + d * c['passada'] * k / len(L))
                dz += [
                    np.linalg.norm((B[k + 1] - B[k])[[0, 2]]) / (T / len(L))
                    for k in range(len(L) - 1)
                    if L[k].ap[i] and L[k + 1].ap[i]
                ]
            txt += f', deslize do apoio {np.mean(dz) * 100:.1f} cm/s (máx. {np.max(dz) * 100:.1f}), cadência {2 / T:.1f} passos/s'
        print(txt)


def grava():
    R = {}
    for n, c in CLIPES.items():
        A = []
        for q in c['L'][:-1] if c.get('laco_t') else c['L']:
            A.append(
                np.concatenate(
                    [
                        np.concatenate([quat(m) for m in q.q]),
                        q.pel,
                        q.pe[0],
                        q.pe[1],
                        q.ap,
                        q.arma[0],
                        quat(q.arma[1]),
                        q.mE,
                    ]
                )
            )
        A = np.array(A)
        for b in [*range(0, 68, 4), 82]:  # quatérnios no mesmo hemisfério, para o jogo interpolar sem dar a volta
            k = 82 if b == 82 else b
            for i in range(len(A)):
                if (i == 0 and A[i, k + 3] < 0) or (i and A[i, k : k + 4] @ A[i - 1, k : k + 4] < 0):
                    A[i, k : k + 4] *= -1
        R[n] = dict(
            a=A,
            laco=int(c['laco'] or c.get('laco_t', False)),
            v=c.get('v', 0),
            L=c.get('passada', 0),
            pouso=c.get('pouso', 0),
            dur=(len(A) - (0 if c['laco'] or c.get('laco_t') else 1)) / FPS,
        )
    pickle.dump(R, open(OUT + 'animacoes.pkl', 'wb'))
    print('gravado', sum(len(r['a']) for r in R.values()), 'quadros')


def blend():
    """o mesmo esqueleto e os clipes prontos como ações, para abrir e estudar no Blender"""
    from mathutils import Matrix

    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    ar = bpy.data.armatures.new('soldado')
    ob = bpy.data.objects.new('soldado', ar)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode='EDIT')
    fil = {i: [j for j in range(17) if PAI[j] == i] for i in range(17)}
    BL = []
    for i, n in enumerate(NOMES):
        b = ar.edit_bones.new(n)
        b.head = REP[i]
        t = (
            REP[fil[i][0]]
            if fil[i]
            else REP[i]
            + (
                V(0, -0.06, -0.15)
                if n.startswith('pe') and n != 'peito' and n != 'pescoco'
                else V(0, 0.2, 0)
                if n == 'cabeca'
                else V(0, -0.09, -0.06)
            )
        )
        b.tail = t
    for i, n in enumerate(NOMES):
        if PAI[i] >= 0:
            ar.edit_bones[n].parent = ar.edit_bones[NOMES[PAI[i]]]
    bpy.ops.object.mode_set(mode='POSE')
    M0 = [np.array(ar.bones[n].matrix_local.to_3x3()) for n in NOMES]
    ob.animation_data_create()
    for nome, c in CLIPES.items():
        a = bpy.data.actions.new(nome)
        a.use_fake_user = True
        ob.animation_data.action = a
        for k, q in enumerate(c['L']):
            for i, n in enumerate(NOMES):
                p = ob.pose.bones[n]
                p.rotation_mode = 'QUATERNION'
                m = M0[i].T @ q.q[i] @ M0[i]
                z = quat(m)
                p.rotation_quaternion = (z[3], *z[:3])
                p.keyframe_insert('rotation_quaternion', frame=k)
                if i == 0:
                    p.location = M0[0].T @ q.pel
                    p.keyframe_insert('location', frame=k)
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.wm.save_as_mainfile(filepath=OUT + 'anima.blend')


def folha(quais, arq=OUT + 'folha.png', n=9):
    import matplotlib

    matplotlib.use('Agg')
    import matplotlib.pyplot as plt

    fig, ax = plt.subplots(len(quais) * 2, n, figsize=(n * 1.9, len(quais) * 4.1), squeeze=False)
    OS = [
        (0, 15),
        (15, 1),
        (1, 16),
        (16, 2),
        (3, 4),
        (4, 5),
        (6, 7),
        (7, 8),
        (9, 10),
        (10, 13),
        (11, 12),
        (12, 14),
        (1, 3),
        (1, 6),
        (0, 9),
        (0, 11),
    ]
    for r, nome in enumerate(quais):
        L = CLIPES[nome]['L']
        for j in range(n):
            q = L[
                min(
                    len(L) - 1,
                    int(
                        round(
                            j * (len(L) - (0 if CLIPES[nome]['laco'] else 1)) / (n if CLIPES[nome]['laco'] else n - 1)
                        )
                    ),
                )
            ]
            D, P = q.mundo()
            for v, (h, s) in enumerate(((2, 1), (0, 1))):
                a = ax[r * 2 + v][j]
                a.axhline(0, color='#999', lw=0.8)
                for x, y in OS:
                    cor = (
                        '#c0392b'
                        if x in (3, 4, 9, 10) or y in (3, 9)
                        else '#2471a3'
                        if x in (6, 7, 11, 12) or y in (6, 11)
                        else '#222'
                    )
                    a.plot([P[x][h] * s, P[y][h] * s], [P[x][1], P[y][1]], color=cor, lw=2)
                for f in (13, 14):
                    b = P[f] + D[f] @ (BOLA + V(0, 0, -0.05))
                    c = P[f] + D[f] @ CALCANHAR
                    a.plot([c[h], b[h]], [c[1], b[1]], color='#c0392b' if f == 13 else '#2471a3', lw=2.5)
                t = P[2] + D[2] @ V(0, 0.13, 0)
                o = P[2] + D[2] @ V(0, 0.1, -0.13)
                a.plot([P[2][h], t[h]], [P[2][1], t[1]], color='#222', lw=5)
                a.plot([t[h], o[h]], [t[1], o[1]], color='#e67e22', lw=2)
                a.set_xlim(-1.25, 1.25)
                a.set_ylim(-0.15, 1.95)
                a.set_aspect('equal')
                a.axis('off')
                if j == 0:
                    a.set_title(nome + (' lado' if v == 0 else ' frente'), fontsize=9)
    plt.subplots_adjust(0, 0, 1, 0.98, 0.0, 0.05)
    fig.savefig(arq, dpi=62)
    plt.close(fig)


if __name__ == '__main__':
    confere()
    grava()
    if 'folha' in sys.argv:
        folha(sys.argv[sys.argv.index('folha') + 1 :] or list(CLIPES))
    else:
        blend()
