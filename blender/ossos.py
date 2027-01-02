"""Esqueleto do jogo: 17 ossos. Juntas de repouso e a passagem dos 13 grupos rígidos do assado para eles.
Os quatro novos são os pés, a lombar e o pescoço: sem eles o pé vira bloco com a canela e a coluna não dobra.
Os pesos não mudam textura nem malha, então não é preciso assar de novo para mexer aqui: basta `python3 empacota.py`."""

import numpy as np

NOMES = [
    'quadril',
    'peito',
    'cabeca',
    'bracoR',
    'anteR',
    'maoR',
    'bracoL',
    'anteL',
    'maoL',
    'coxaR',
    'canelaR',
    'coxaL',
    'canelaL',
    'peR',
    'peL',
    'lombar',
    'pescoco',
]
PAI = [-1, 15, 16, 1, 3, 4, 1, 6, 7, 0, 9, 0, 11, 10, 12, 0, 1]
REP = np.array(
    [
        (0, 0.95, 0),
        (0, 1.17, 0.015),
        (0, 1.535, -0.03),
        (0.19391, 1.37019, -0.02104),
        (0.29819, 1.15667, -0.09055),
        (0.32896, 0.972, -0.26497),
        (-0.19391, 1.37019, -0.02104),
        (-0.29819, 1.15667, -0.09055),
        (-0.32896, 0.972, -0.26497),
        (0.10702, 0.92063, 0.00373),
        (0.14205, 0.50307, -0.03001),
        (-0.10702, 0.92063, 0.00373),
        (-0.14205, 0.50307, -0.03001),
        (0.1541, 0.073, -0.0185),
        (-0.1541, 0.073, -0.0185),
        (0, 1.03, 0.01),
        (0, 1.475, -0.015),
    ]
)
BOLA = np.array([0, -0.066, -0.135])
CALCANHAR = np.array([0, -0.073, 0.055])  # apoio do pé, a partir do tornozelo


def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def pedacos(v):
    """componente ligado de cada canto de triângulo (v: cantos em sequência, três por face)"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components

    _, i = np.unique(np.round(v, 4), axis=0, return_inverse=True)
    i = i.ravel()
    f = i.reshape(-1, 3)
    a = np.concatenate([f[:, 0], f[:, 1]])
    b = np.concatenate([f[:, 1], f[:, 2]])
    return connected_components(coo_matrix((np.ones(len(a)), (a, b)), shape=(i.max() + 1,) * 2), directed=False)[1][i]


def refina(nome, v, w):
    """pesos de 13 para 17 ossos. Peça rígida vai inteira para um osso; pano, couro e pele se dividem com transição suave."""
    nome = nome.rstrip('~')
    W = np.zeros((len(v), 17))
    W[:, :13] = w
    c = pedacos(v)
    n = c.max() + 1
    y = v[:, 1]
    lo = np.full(n, 9.0)
    hi = np.full(n, -9.0)
    np.minimum.at(lo, c, y)
    np.maximum.at(hi, c, y)
    meio = np.bincount(c, y) / np.bincount(c)
    duro = np.ones(n, bool)
    mx = np.bincount(c, w.max(1) < 0.999) > 0
    duro[mx] = False
    dono = np.full(n, -1)
    d = w.argmax(1)
    dono[c] = d
    varios = np.zeros(n, bool)
    np.logical_or.at(varios, c, d != dono[c])
    duro &= ~varios
    # pé
    if nome in ('bota', 'pernaM'):
        k = W[:, 10]
        cano = (hi - lo > 0.2)[c]
        s = np.where(
            duro[c] & ~(cano & (nome == 'bota')),
            (np.where(hi - lo > 0.2, meio < 0.06, meio < 0.112))[c].astype(float),
            1 - sm(0.055, 0.125, y),
        )
        W[:, 13] = k * s
        W[:, 10] = k * (1 - s)
    # lombar e quadril, pela altura
    if nome in ('tronco', 'calca') or nome.startswith('kit_'):
        m = W[:, 0] + W[:, 1]
        a, b = sm(0.95, 1.04, y), sm(1.08, 1.22, y)
        mole = ~duro[c]
        gr = np.arange(n)
        L = np.zeros((n, 3))
        H = np.zeros((n, 3))  # conjuntos de peças rígidas que se encostam andam juntos
        for i in range(3):
            L[:, i] = 9
            H[:, i] = -9
            np.minimum.at(L[:, i], c, v[:, i])
            np.maximum.at(H[:, i], c, v[:, i])
        R = [i for i in range(n) if duro[i] and dono[i] in (0, 1) and hi[i] - lo[i] < 0.3]

        def raiz(i):
            while gr[i] != i:
                gr[i] = gr[gr[i]]
                i = gr[i]
            return i

        for q, i in enumerate(R):
            for j in R[q + 1 :]:
                if (L[i] < H[j] + 0.0015).all() and (L[j] < H[i] + 0.0015).all():
                    gr[raiz(i)] = raiz(j)
        rz = np.array([raiz(i) for i in range(n)])
        gl = np.full(n, 9.0)
        gh = np.full(n, -9.0)
        np.minimum.at(gl, rz, lo)
        np.maximum.at(gh, rz, hi)
        g = (gl + gh) / 2
        alvo = np.where(gh - gl > 0.24, 1, np.where(g < 0.985, 0, np.where(g < 1.12, 15, 1)))
        alvo[[i for i in range(n) if i not in set(R)]] = -1
        q = alvo[rz][c]
        z = np.where(mole, 1 - a, np.where(q < 0, W[:, 0] / np.maximum(m, 1e-9), q == 0))
        lb = np.where(mole, a * (1 - b), np.where(q < 0, 0, q == 15))
        W[:, 0] = m * z
        W[:, 15] = m * lb
        W[:, 1] = m * np.maximum(0, 1 - z - lb)
    # pescoço: fica com a parte que era meio tronco, meio cabeça
    m = W[:, 1] + W[:, 2]
    t = W[:, 2] / np.maximum(m, 1e-9)
    k = (t > 0.001) & (t < 0.999)
    W[k, 16] = (m * (1 - abs(2 * t - 1)))[k]
    W[k, 2] = (m * np.maximum(0, 2 * t - 1))[k]
    W[k, 1] = (m * np.maximum(0, 1 - 2 * t))[k]
    return W / W.sum(1, keepdims=True)
