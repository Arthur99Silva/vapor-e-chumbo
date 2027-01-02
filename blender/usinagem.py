# Como cada operação gravada do jogo vira peça usinada: chanfros, tampas aparafusadas, madeira esculpida, gravação. Uma função por operação, na tabela OPS.
# H é a malha detalhada, que só serve para assar o relevo; L é a malha que vai para o jogo.
import mats

mats.ESC = 2.3
from assa import *
import inspect
from cab import junta_v

ST = json.load(open(AQUI + 'armas.json'))['sty']
# ── materiais: nome no jogo (STY) → material do Blender
MAT = dict(
    brass='latao',
    brassD='latao_v',
    latao='latao',
    ouro='ouro',
    copper='cobre',
    cobre='cobre',
    steel='aco',
    gun='gun',
    azul='azulado',
    iron='ferro',
    black='chumbo',
    soot='fuligem',
    velho='ferro',
    tubo='gun',
    wood='madeira',
    woodL='madeira_c',
    woodD='madeira_e',
    leather='couro',
    leatherD='couro_e',
    leatherR='couro_v',
    bronze='bronze',
    rubber='borracha',
    enamel='esmalte',
    red='carmim',
    oliva='oliva',
    verdi='verde',
    loco='verde',
    linho='linho',
    vidro='vidro',
    cal='esmalte',
)
METAL = {'bronze', 'latao', 'latao_v', 'ouro', 'cobre', 'aco', 'gun', 'azulado', 'ferro', 'chumbo'}
MADEIRA = {'madeira', 'madeira_c', 'madeira_e'}


def lin(h):
    c = [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def mt(s):
    if s is None:
        return 'aco'
    if isinstance(s, list):
        c = lin(int(s[0]))
        if len(s) > 3 and s[3] > 0:
            return 'luz:' + ','.join(f'{x:.3f}' for x in c)
        return 'aco' if s[1] > 0.5 else 'esmalte'
    if s in MAT:
        return MAT[s]
    return 'luz:' + ','.join(f'{x:.3f}' for x in lin(int(ST[s][0])))


def eul(r):
    r = [x or 0 for x in r] + [0] * 3
    return ry(r[1]) @ rx(r[0]) @ rz(r[2])


def avalia(v, f, *mods):
    """aplica modificadores do Blender a uma malha solta: avalia(v,f,('BEVEL',dict(width=.001)),...) -> (vértices, faces)"""
    me = bpy.data.meshes.new('m')
    me.from_pydata(np.asarray(v, float).tolist(), [], f)
    ob = bpy.data.objects.new('m', me)
    bpy.context.scene.collection.objects.link(ob)
    for t, k in mods:
        if t == 'NORMAIS':
            acerta_ob(ob, [True] * len(f))
            continue
        m = ob.modifiers.new(t, t)
        [setattr(m, a, x) for a, x in k.items()]
    return colhe(ob)


def colhe(ob):
    """(vértices, faces) do objeto com os modificadores aplicados; o objeto some"""
    m = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    r = np.array([q.co for q in m.vertices]), [tuple(q.vertices) for q in m.polygons]
    bpy.data.objects.remove(ob)
    return r


FI = 0  # a peça foi marcada firme() no jogo


def miuda(p, cond):
    """peça pequena demais para a malha do jogo: fica só no relevo, a menos que esteja marcada firme()"""
    p.soh = p.soh or not FI and bool(cond)


def nseg(r):
    return int(min(28, max(7, 8 + r * 520)))


# ── madeira: blocos que se tocam viram uma peça só
WOOD = []


def talha(p, w, h, d, mat, t, R, cheio=1):
    """madeira esculpida: seção arredondada, barriga leve e pontas boleadas"""
    D = np.array([w, h, d])
    ax = int(np.argmax(D))
    o = [i for i in range(3) if i != ax]
    L, a, b = D[ax], D[o[0]] / 2, D[o[1]] / 2
    e = min(a, b) * 0.55 / L

    def fn(hi):
        n = 36 if hi else 14
        T = np.linspace(0, 1, 34) if hi else np.array([0, 0.035, 0.12, 0.5, 0.88, 0.965, 1])
        v = []
        for q in T:
            k = min(q, 1 - q)
            s = 1 if k >= e else 0.72 + 0.28 * math.sqrt(max(0, 1 - (1 - k / e) ** 2))
            s *= 1 + 0.035 * sin(pi * q) * cheio
            for i in range(n):
                an = TAU * i / n
                c, z = cos(an), sin(an)
                ex = 2 / 3.6
                x = np.zeros(3)
                x[ax] = (q - 0.5) * L
                x[o[0]] = a * s * math.copysign(abs(c) ** ex, c)
                x[o[1]] = b * s * math.copysign(abs(z) ** ex, z)
                v.append(x)
        F = grade(len(T), n, cv=True) + [tuple(range(n))[::-1], tuple((len(T) - 1) * n + i for i in range(n))]
        return v, F

    h, l = fn(True), fn(False)
    Mx = p.M @ T4(t, R)
    g = lambda x: (np.asarray(x[0]) @ Mx[:3, :3].T + Mx[:3, 3], x[1])
    WOOD.append((g(h), mat, p.osso))
    if L < 0.34 and min(a, b) > 0.009:  # painel quadriculado nas laterais
        fino = o[0] if a < b else o[1]

        def qd(hi):
            v = []
            n = 16
            m = 40
            for i in range(m + 1):
                q = 0.2 + 0.6 * i / m
                for j in range(n + 1):
                    u = (j / n * 2 - 1) * 0.62
                    x = np.zeros(3)
                    x[ax] = (q - 0.5) * L
                    gr = [k for k in o if k != fino][0]
                    A = max(a, b)
                    B = min(a, b)
                    x[gr] = u * A
                    x[fino] = (B * (1 + 0.035 * sin(pi * q))) * (1 - abs(u) ** 3.6) ** (1 / 3.6) + 0.0006
                    v.append(x)
            F = grade(m + 1, n + 1)
            nn = normais(np.array(v), F).sum(0)
            return v, F if nn[fino] > 0 else [f[::-1] for f in F]

        ost = p.soh
        p.soh = True
        p.par(qd, 'madeira_q', t, R)
        D2 = np.eye(3)
        D2[fino, fino] = -1
        p.push(t, R @ D2)
        p.par(qd, 'madeira_q')
        p.pop()
        p.soh = ost


def esculpe(p):
    """funde os blocos de madeira que se tocam em uma peça só, com transições suaves"""
    B = WOOD[:]
    WOOD.clear()
    gr = []
    for x in B:
        lo, hi = x[0][0].min(0) - 0.001, x[0][0].max(0) + 0.001
        j_ = [g for g in gr if g[0] == x[1] and any((lo < h).all() and (l < hi).all() for l, h in g[2])]
        n = [x[1], [x], [(lo, hi)]]
        for g in j_:
            n[1] += g[1]
            n[2] += g[2]
        gr = [g for g in gr if not any(g is h for h in j_)]
        gr.append(n)
    for mat, L, _ in gr:
        a, g = avalia(*junta_v([x[0] for x in L]), ('REMESH', dict(mode='VOXEL', voxel_size=0.0021)))
        a = alisa(a, g, 9 if len(L) > 1 else 4, 0.6)
        lo = avalia(a, g, ('DECIMATE', dict(ratio=min(1, (260 + 260 * len(L)) / (2 * len(g))))))
        st = p.M
        p.M = np.eye(4)
        p.malha((a, g), lo, mat)
        p.M = st


# ── formas
def bloco(p, w, h, d, mat, t, R, r=None):
    D = sorted((w, h, d))
    if mat in MADEIRA and D[2] > 0.045 and D[0] > 0.012:
        return talha(p, w, h, d, mat, t, R)
    if mat == 'madeira_e' and D[2] < 0.02 and p.nome != 'mag' and not FI:
        return
    o = p.soh
    miuda(p, D[2] < 0.013 or D[1] < 0.0052 or (D[0] < 0.003 and D[2] < 0.05) or mat == 'madeira_e' and D[2] < 0.03)
    b = min(r or max(0.0009, D[0] * 0.13), D[0] * 0.42, 0.006)
    p.caixa(w, h, d, mat, t, R, b=b, lo=1 if D[0] > 0.016 else 0)
    if (
        mat in METAL and D[1] > 0.034 and D[2] > 0.06 and D[0] > 0.012 and not p.soh
    ):  # tampa aparafusada nas faces grandes
        q = [w, h, d]
        ax = int(np.argmin(q))
        o2 = [i for i in range(3) if i != ax]
        A, B = q[o2[0]], q[o2[1]]
        m = 0.0052
        tam = [0, 0, 0]
        tam[ax] = 0.0016
        tam[o2[0]] = A - 2 * m
        tam[o2[1]] = B - 2 * m
        p.soh = True
        p.push(t, R)
        for sg in (-1, 1):
            c = [0, 0, 0]
            c[ax] = sg * (q[ax] / 2 + 0.0001)
            p.caixa(*tam, mat, c, b=0.0007)
            n = [0, 0, 0]
            n[ax] = sg
            for u in (-1, 1):
                for v in (-1, 1):
                    s = list(c)
                    s[ax] += sg * 0.0008
                    s[o2[0]] = u * (A / 2 - m - 0.0042)
                    s[o2[1]] = v * (B / 2 - m - 0.0042)
                    p.paraf(s, n, 0.0021, 'latao' if mat != 'latao' else 'aco', g=u + v * 2)
        p.pop()
    p.soh = o


def anel(p, R, r, mat, t, ax, arco):
    Q = {'z': np.eye(3), 'y': rx(pi / 2), 'x': ry(pi / 2)}[ax or 'z']
    if arco is None or arco > TAU - 0.01:

        def fn(h):
            n = 56 if h else nl(10 + R * 190, 8)
            m = 14 if h else 5
            v = [
                (
                    (R + r * cos(TAU * j / m)) * cos(TAU * i / n),
                    (R + r * cos(TAU * j / m)) * sin(TAU * i / n),
                    r * sin(TAU * j / m),
                )
                for i in range(n)
                for j in range(m)
            ]
            return v, grade(n, m, cu=True, cv=True)

        p.par(fn, mat, t, Q)
    else:
        p.push(t, Q)
        p.tubo([(R * cos(arco * i / 8), R * sin(arco * i / 8), 0) for i in range(9)], r, mat, n=(4, 1), seg=(14, 5))
        p.pop()


def afasta(P, m):
    """contorno recuado m para dentro (para sobrechapas)"""
    P = np.array(P)
    A = np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1])
    s = 1 if A > 0 else -1
    a = np.roll(P, 1, 0)
    b = np.roll(P, -1, 0)
    u = P - a
    v = b - P
    u /= np.linalg.norm(u, axis=1)[:, None] + 1e-12
    v /= np.linalg.norm(v, axis=1)[:, None] + 1e-12
    n1 = np.stack([-u[:, 1], u[:, 0]], 1) * s
    n2 = np.stack([-v[:, 1], v[:, 0]], 1) * s
    n = n1 + n2
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
    return P + n * m / np.clip((n * n1).sum(1), 0.45, 1)[:, None]


def enxuga(P, t):
    """tira pontos quase alinhados (Douglas-Peucker em contorno fechado)"""
    P = [tuple(x) for x in P]

    def dp(L):
        if len(L) < 3:
            return L
        a, b = np.array(L[0]), np.array(L[-1])
        d = b - a
        l = np.linalg.norm(d) + 1e-12
        D = [abs((q[0] - a[0]) * d[1] - (q[1] - a[1]) * d[0]) / l for q in L]
        i = int(np.argmax(D))
        return dp(L[: i + 1])[:-1] + dp(L[i:]) if D[i] > t else [L[0], L[-1]]

    k = int(np.argmax([np.hypot(x - P[0][0], y - P[0][1]) for x, y in P]))
    return dp(P[: k + 1])[:-1] + dp(P[k:] + P[:1])[:-1]


def lamina(P, e, x=0.0, r=0.0, seg=3):
    """prisma do contorno P (z, y) com espessura e; quinas do perímetro boleadas"""
    n = len(P)
    v = [(x - e / 2, y, z) for z, y in P] + [(x + e / 2, y, z) for z, y in P]
    A = sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n))
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [
        (i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)
    ]
    if A < 0:
        f = [t[::-1] for t in f]
    return (
        avalia(
            v,
            f,
            ('BEVEL', dict(width=r, segments=seg, limit_method='ANGLE', angle_limit=0.72, use_clamp_overlap=False)),
        )
        if r
        else (np.array(v, float), f)
    )


def perfil(p, P, e, mat, x, r):
    if mat in MADEIRA:
        v, f = lamina(P, e, x, min(r, e * 0.44), 5)
        M_ = p.M
        WOOD.append(((v @ M_[:3, :3].T + M_[:3, 3], f), mat, p.osso))
        return
    L_ = enxuga(P, 0.0005)
    zs = [a for a, _ in P]
    ys = [b for _, b in P]
    W_, H_ = max(zs) - min(zs), max(ys) - min(ys)
    o = p.soh
    miuda(p, max(W_, H_) < 0.013 or min(W_, H_) < 0.0045)
    p.malha(lamina(P, e, x, min(r, e * 0.3)), lamina(L_, e, x, min(r, e * 0.3) if r > 0.0024 else 0, 1), mat)
    if (
        mat in METAL and e > 0.02 and min(W_, H_) > 0.03 and not p.soh
    ):  # sobrechapa rasa com parafusos, acompanhando o contorno
        p.soh = True
        Q = enxuga(afasta(P, 0.0062), 0.0003)
        if (
            abs(sum(Q[i][0] * Q[(i + 1) % len(Q)][1] - Q[(i + 1) % len(Q)][0] * Q[i][1] for i in range(len(Q))))
            > 0.0012
        ):
            p.malha(lamina(Q, e + 0.0017, x, 0.0006), None, mat)
    p.soh = o


def texto(p, s, h, mat, t, R, e=0.0007):
    c = bpy.data.curves.new('t', 'FONT')
    c.body = s
    c.size = h
    c.extrude = e / 2
    c.bevel_depth = e * 0.35
    c.align_x = 'CENTER'
    c.align_y = 'CENTER'
    o = bpy.data.objects.new('t', c)
    bpy.context.scene.collection.objects.link(o)
    m = colhe(o)
    q = p.soh
    p.soh = True
    p.push(t, R)
    p.malha(m, None, mat)
    p.pop()
    p.soh = q


def placa_nome(p, recs, nome):
    """plaqueta gravada na maior face lateral metálica do corpo"""
    best = None
    for q in recs:
        if q['op'] not in ('box', 'rb') or any(abs(x or 0) > 0.01 for x in q['a'][7:10]) or mt(q['a'][3]) not in METAL:
            continue
        w, h, d = q['a'][:3]
        M_ = np.array(q['m']).reshape(4, 4).T
        if abs(M_[:3, :3] - np.eye(3)).max() > 0.01:
            continue
        s = min(h * 1.8, d)
        if h > 0.02 and (best is None or s > best[0]):
            x, y, z = [a or 0 for a in q['a'][4:7]]
            best = (s, x - w / 2 + M_[0, 3], y + M_[1, 3], z + M_[2, 3], h, d)
    if not best:
        return
    s, x, y, z, h, d = best
    H_ = min(0.013, h * 0.34)
    L_ = min(d * 0.62, len(nome) * H_ * 0.62 + 0.012)
    R = ry(-pi / 2)
    q = p.soh
    p.soh = True
    p.push((x - 0.0011, y - h * 0.02, z + d * 0.02), R)
    p.caixa(L_, H_ * 1.35, 0.0016, 'latao', b=0.0006)
    [p.paraf((sx * (L_ / 2 - 0.003), 0, 0.0008), (0, 0, 1), 0.0013, 'aco') for sx in (-1, 1)]
    p.pop()
    p.soh = q
    texto(p, nome, H_ * 0.78, 'tinta', (x - 0.0022, y - h * 0.02, z + d * 0.02), R)


# ── operações: os parâmetros são os do Painter, em src/render/pintor.ts; None na gravação vale o padrão daqui
OPS = {}


def usina(f):
    OPS.update(
        {
            n: (f, [p.default for p in list(inspect.signature(f).parameters.values())[2:]])
            for n in f.__name__.strip('_').split('_')
        }
    )
    return f


EIXO = dict(x=V(1, 0, 0), y=V(0, 1, 0), z=V(0, 0, 1))
GIRO = dict(x='-x', y='y', z='z')


@usina
def _box_rb(p, q, w, h, d, s, x=0, y=0, z=0, rx_=0, ry_=0, rz_=0, r=None):
    bloco(p, w, h, d, mt(s), [x, y, z], eul([rx_, ry_, rz_]), r if q['op'] == 'rb' else None)


@usina
def _perfil(p, q, P, e, s, x=0, r=0.0016):
    perfil(p, P, e, mt(s), x, r)


@usina
def _zigrina(p, q, P, e, x=0):
    p.soh = True
    for k in (-1, 1):
        p.malha(lamina(P, 0.0011, x + k * (e / 2 - 0.0001), 0.0003, 1), None, 'madeira_q')


@usina
def _cyl(p, q, r1, r2, h, s, x=0, y=0, z=0, ax='y', sg=14, aberto=0):
    r = max(r1, r2)
    e = 0.0014
    miuda(p, r < 0.0032 or (h < 0.004 and r < 0.008))
    P = (
        [(r2 - e, -h / 2), (r2, -h / 2), (r1, h / 2), (r1 - e, h / 2), (r2 - e, -h / 2)]
        if aberto
        else [(0, -h / 2), (r2, -h / 2), (r1, h / 2), (0, h / 2)]
    )
    p.rev(
        P,
        mt(s),
        (x, y, z),
        GIRO[ax],
        (sg, sg) if sg < 8 else (64 if r > 0.02 else 40, nseg(r)),
        min(0.0014, h * 0.2, r * 0.2) if sg >= 8 else 0,
    )


@usina
def _sph(p, q, r, s, x, y, z, ex=1, ey=1, ez=1, sg=14):
    miuda(p, r < 0.0052)
    p.esf(r, mt(s), (x, y, z), (ex or 1, ey or 1, ez or 1), seg=(36 if r > 0.01 else 16, nseg(r)))


@usina
def _dome(p, q, r, s, x, y, z, k=1, rx_=0, ry_=0, rz_=0):
    miuda(p, r < 0.005)
    p.rev(
        [(r * cos(u), r * k * sin(u)) for u in np.linspace(0, pi / 2, 9)],
        mt(s),
        (x, y, z),
        R=eul((rx_, ry_, rz_)),
        seg=(48, nseg(r)),
        b=0,
    )


@usina
def _tor(p, q, R, r, s, x=0, y=0, z=0, ax='z', arco=None, sg=20):
    miuda(p, r < 0.0013 and R < 0.03)
    anel(p, R, r, mt(s), (x, y, z), ax, arco)


@usina
def _cap(p, q, r, l, s, x, y, z, rx_=0, ry_=0, rz_=0):
    c = [(r * sin(u), -l / 2 - r * cos(u)) for u in np.linspace(0, pi / 2, 6)]
    p.rev(c + [(u, -v) for u, v in c[::-1]], mt(s), (x, y, z), R=eul((rx_, ry_, rz_)), seg=(32, nseg(r)), b=0)


@usina
def _lathe(p, q, P, s, x=0, y=0, z=0, ax='y', sg=18, sx=1, sz=1):
    r = max(u for u, _ in P)
    miuda(p, r < 0.004)
    p.rev(
        P,
        mt(s),
        (x, y, z),
        ax,
        (sg, sg) if sg < 8 else (64 if r > 0.02 else 40, nseg(r)),
        b=min(0.0012, r * 0.12) if sg >= 8 else 0,
        sx=sx,
        sz=sz,
    )


@usina
def _tube(p, q, P, r, s, sg=14, rs=7):
    miuda(p, r < 0.0012)
    p.tubo(P, r, mt(s), n=(8, 2), seg=(18, 6 if r > 0.004 else 5))


@usina
def _gear(p, q, r, t, d, s, x=0, y=0, z=0, ax='z', furo=0.34, raios=0):
    miuda(p, r < 0.0065)
    p.eng(r, int(t), d, mt(s), (x, y, z), ax, furo=furo or 0.34, raios=int(raios), b=min(0.0007, d * 0.2), lo=r > 0.02)


@usina
def _limb(p, q, A, B, r1, r2, s, sg=9):
    miuda(p, max(r1, r2) < 0.0022)
    p.haste(A, B, r1, mt(s), r2=r2, seg=(28, nseg(max(r1, r2))), bv=min(0.0008, r1 * 0.2))


@usina
def _paraf(p, q, r, x, y, z, ax='x', s='steel'):
    p.paraf((x, y, z), EIXO[ax[-1]] * (-1 if ax[0] == '-' else 1), r * 1.12, mt(s), g=x * 300 + z * 170)


@usina
def _mola(p, q, R, r, l, voltas, s, x, y, z, ax='z'):
    d = EIXO[ax] * l / 2
    c = V(x, y, z)
    p.mola(c - d, c + d, R, r, voltas, mt(s))


@usina
def _voluta(p, q, R, r, s, x, y, z, ax='x', gira=0, m=1):
    P = []
    for i in range(23):
        t = i / 22
        an = gira + m * t * 9.2
        q_ = R * (1 - t * 0.88)
        c, e = cos(an) * q_, sin(an) * q_
        P.append((x, y + e, z + c) if ax == 'x' else (x + c, y, z + e) if ax == 'y' else (x + c, y + e, z))
    p.soh = True
    p.tubo(P, lambda u, r=r: r * (1.15 - 0.6 * u), mt(s), n=(5, 1), seg=(10, 4))


@usina
def _fila(p, q, n, A, B, r, s):
    p.soh = True
    [p.esf(r, mt(s), V(*A) + (V(*B) - V(*A)) * (i / (n - 1) if n > 1 else 0.5), seg=(16, 6)) for i in range(int(n))]


@usina
def _dial(p, q, r, x, y, z, rx_=0, ry_=0):
    la, es = mt(q['al'][0]), mt(q['al'][1])
    p.push((x, y, z), ry(ry_) @ rx(rx_))
    p.rev(
        [
            (0, -r * 0.3),
            (r * 1.1, -r * 0.3),
            (r * 1.2, -r * 0.15),
            (r * 1.2, r * 0.3),
            (r * 1.1, r * 0.42),
            (r * 1.0, r * 0.42),
            (r * 0.95, r * 0.27),
            (0, r * 0.27),
        ],
        la,
        ax='z',
        seg=(64, 20),
        b=r * 0.05,
    )
    p.rev([(0, r * 0.29), (r * 0.96, r * 0.29)], es, ax='z', seg=(56, 20), b=0)
    p.soh = True
    for i in range(25):
        an = -2.2 + i * 4.4 / 24
        g = i % 3 == 0
        p.caixa(
            r * (0.05 if g else 0.025),
            r * (0.2 if g else 0.1),
            r * 0.03,
            'tinta',
            (sin(an) * r * 0.8, cos(an) * r * 0.8, r * 0.3),
            rz(-an),
            b=r * 0.004,
        )
    p.pop()


@usina
def _raw(p, q, *_):  # geometria pronta do jogo (extrusões): junta triângulos coplanares e chanfra
    v = np.array(q['v'], float).reshape(-1, 3)
    a = [x or 0 for x in q['a']] + [0] * 6
    v = v @ eul(a[3:6]).T + V(*a[:3])
    ix = np.array(q['i'] if q['i'] else range(len(v))).reshape(-1, 3)
    u, inv = np.unique(np.round(v, 5), axis=0, return_inverse=True)
    f = [tuple(t) for t in inv.ravel()[ix] if len(set(t)) == 3]
    p.malha(
        avalia(
            u,
            f,
            ('NORMAIS', 0),
            ('DECIMATE', dict(decimate_type='DISSOLVE', angle_limit=0.03)),
            ('BEVEL', dict(width=0.0011, segments=3, limit_method='ANGLE', angle_limit=0.6)),
        ),
        (u, f),
        mt(q['s']),
    )


def op(p, q):
    """usina uma operação gravada na peça p; q: op, a (argumentos), m (matriz), f (firme)"""
    global FI
    if q['op'] not in OPS:
        return
    FI = q.get('f', 0)
    st, o = p.M.copy(), p.soh
    p.M = p.M @ np.array(q.get('m', np.eye(4).ravel()), float).reshape(4, 4).T
    f, pad = OPS[q['op']]
    a = q.get('a', []) if q['op'] != 'raw' else []
    try:
        f(
            p,
            q,
            *[
                x if x is not None or i >= len(pad) or pad[i] is inspect.Parameter.empty else pad[i]
                for i, x in enumerate(a)
            ],
        )
    finally:
        p.soh = o
        p.M = st


def faz(p, recs):
    """todas as operações de uma peça, com a madeira esculpida no fim"""
    WOOD.clear()
    [op(p, q) for q in recs]
    esculpe(p)
    return p
