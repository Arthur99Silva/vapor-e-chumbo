# Corpo humano a partir da malha base do MakeHuman (dados CC0), já no espaço do jogo: y para cima, frente em -z, metros.
import numpy as np, json, os, functools

# pasta makehuman/data do repositório oficial (veja o README)
D = os.environ.get('MAKEHUMAN') or os.path.dirname(os.path.abspath(__file__)) + '/makehuman/data/'


@functools.lru_cache(None)
def base():
    v = []
    vt = []
    F = []
    FT = []
    G = []
    g = None
    for l in open(D + '3dobjs/base.obj'):
        if l.startswith('v '):
            v.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '):
            vt.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '):
            g = l[2:].strip()
        elif l.startswith('f '):
            q = [p.split('/') for p in l.split()[1:]]
            F.append([int(p[0]) - 1 for p in q])
            FT.append([int(p[1]) - 1 for p in q])
            G.append(g)
    return np.array(v), np.array(vt), F, FT, np.array(G)


@functools.lru_cache(None)
def alvo(p):
    ix = []
    d = []
    for l in open(D + 'targets/' + p + '.target'):
        if l[0] in '#\n':
            continue
        a = l.split()
        ix.append(int(a[0]))
        d.append([float(x) for x in a[1:4]])
    return np.array(ix, int), np.array(d).reshape(-1, 3)


RIG = json.load(open(D + 'rigs/default.mhskel'))
PES = json.load(open(D + 'rigs/default_weights.mhw'))['weights']


def humano(sexo=1, velho=0, musculo=0.6, peso=0.5, raca=dict(caucasian=1), altura=0, ideal=0.4, det={}, escala=None):
    """sexo 1 homem; musculo/peso 0..1 (0.5 médio); altura -1..1; det: {alvo: força}"""
    v = base()[0].copy()

    def ap(p, k):
        if k <= 1e-4:
            return
        i, d = alvo(p)
        v[i] += d * k

    tri = lambda x: [('min', max(0, 1 - 2 * x)), ('average', 1 - abs(2 * x - 1)), ('max', max(0, 2 * x - 1))]
    for sx, ks in (('male', sexo), ('female', 1 - sexo)):
        for id_, ki in (('young', 1 - velho), ('old', velho)):
            k = ks * ki
            if k <= 0:
                continue
            for r, kr in raca.items():
                ap(f'macrodetails/{r}-{sx}-{id_}', k * kr)
            for m, km in tri(musculo):
                for w, kw in tri(peso):
                    q = k * km * kw
                    ap(f'macrodetails/universal-{sx}-{id_}-{m}muscle-{w}weight', q)
                    if q > 0:
                        if altura:
                            ap(
                                f"macrodetails/height/{sx}-{id_}-{m}muscle-{w}weight-{'max' if altura > 0 else 'min'}height",
                                q * abs(altura),
                            )
                        if ideal:
                            ap(f'macrodetails/proportions/{sx}-{id_}-{m}muscle-{w}weight-idealproportions', q * ideal)
    for p, k in det.items():
        ap(p, k)
    J = {n: v[ix].mean(0) for n, ix in RIG['joints'].items()}
    c = lambda a: np.stack([-a[..., 0], a[..., 1], -a[..., 2]], -1) * 0.1
    v = c(v)
    J = {n: c(p) for n, p in J.items()}
    chao = min(v[base_verts()][:, 1])
    v[:, 1] -= chao
    for n in J:
        J[n] = J[n] - np.array([0, chao, 0])
    if escala:
        v *= escala
        J = {n: p * escala for n, p in J.items()}
    return v, J


@functools.lru_cache(None)
def base_verts():
    _, _, F, _, G = base()
    return np.unique(np.concatenate([F[i] for i in np.where(G == 'body')[0]]))


def cabeca(b):
    return b + '____head'


def cauda(b):
    return b + '____tail'


def rot(ax, a):
    ax = np.asarray(ax, float)
    ax = ax / np.linalg.norm(ax)
    K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K


def entre(a, b):
    a = a / np.linalg.norm(a)
    b = b / np.linalg.norm(b)
    c = np.cross(a, b)
    s = np.linalg.norm(c)
    return np.eye(3) if s < 1e-8 else rot(c / s, np.arctan2(s, a @ b))


FILHOS = {}
for b, d in RIG['bones'].items():
    FILHOS.setdefault(d['parent'], []).append(b)


@functools.lru_cache(None)
def pesos_np():
    nomes = list(RIG['bones'])
    W = np.zeros((19158, len(nomes)), np.float32)
    for b, l in PES.items():
        if b in nomes:
            a = np.array(l)
            W[a[:, 0].astype(int), nomes.index(b)] = a[:, 1]
    s = W.sum(1, keepdims=True)
    W = np.where(s > 0, W / np.maximum(s, 1e-9), 0)
    W[(s[:, 0] == 0), nomes.index('root')] = 1
    return nomes, W


def posa(v, J, R):
    """R: {osso: matriz 3x3 global aplicada em torno da cabeça do osso, somada à dos pais}. Devolve vértices e juntas."""
    nomes, W = pesos_np()
    M = {}

    def anda(b, Rp, tp):
        h = J[cabeca(b)]
        A = Rp
        t = tp
        if b in R:
            A = Rp @ R[b]
            t = tp + Rp @ h - A @ h
        M[b] = (A, t)
        for f in FILHOS.get(b, []):
            anda(f, A, t)

    for r in FILHOS[None]:
        anda(r, np.eye(3), np.zeros(3))
    o = np.zeros_like(v)
    for i, b in enumerate(nomes):
        w = W[:, i]
        k = np.where(w > 0)[0]
        if len(k):
            A, t = M[b]
            o[k] += w[k, None] * (v[k] @ A.T + t)
    J2 = dict(J)
    for b in nomes:
        A, t = M[b]
        J2[cabeca(b)] = A @ J[cabeca(b)] + t
        J2[cauda(b)] = A @ J[cauda(b)] + t
    return o, J2
