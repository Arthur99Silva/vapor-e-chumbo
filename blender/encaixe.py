# Procura peças soltas: monta cada arma com o modelo do jogo (sem assar), junta tudo o que se toca e mostra o que ficou fora do corpo.
#   python encaixe.py            todas          python encaixe.py rifle mola      só estas
from armas import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree

FOLGA = 0.0009  # metros: abaixo disto a fresta não se vê


def ilhas(v, f):
    k = np.unique(np.round(v, 5), axis=0, return_inverse=True)[1].ravel()
    pai = list(range(k.max() + 1))

    def r(a):
        while pai[a] != a:
            pai[a] = pai[pai[a]]
            a = pai[a]
        return a

    for t in f:
        a = r(k[t[0]])
        for q in t[1:]:
            pai[r(k[q])] = a
    G = {}
    [G.setdefault(r(k[t[0]]), []).append(t) for t in f]
    return list(G.values())


def confere(id, mostra=1):
    nova()
    d = G['arma'][id]
    I = []
    for k, p in monta(id).items():
        if not p.L or k == 'bala' or k == 'mag' and d['piv']['mag'].get('avulso'):
            continue  # cartucho avulso não fica na arma
        o = pivos.onde(d, k)
        for v, f, m, l, b in p.L:
            v = np.asarray(v) + o
            for g in ilhas(v, f):
                u = sorted({i for t in g for i in t})
                n = {a: i for i, a in enumerate(u)}
                w = v[u]
                h = [tuple(n[i] for i in t) for t in g]
                I.append((k, m, w, BVHTree.FromPolygons([tuple(x) for x in w], h, epsilon=FOLGA), w.min(0), w.max(0)))
    N = len(I)
    pai = list(range(N))

    def r(a):
        while pai[a] != a:
            pai[a] = pai[pai[a]]
            a = pai[a]
        return a

    def toca(a, b):
        A, B = I[a], I[b]
        if (A[4] - FOLGA > B[5]).any() or (B[4] - FOLGA > A[5]).any():
            return False
        if A[3].overlap(B[3]):
            return True
        for P, Q in ((A, B), (B, A)):
            c = (P[2] > Q[4] - FOLGA).all(1) & (P[2] < Q[5] + FOLGA).all(1)
            for x in P[2][c][:400]:
                q = Q[3].find_nearest(Vector(x), FOLGA)
                if q[0] is not None:
                    return True
            x = Vector(P[2].mean(0))
            h = 0
            o = x.copy()  # uma dentro da outra
            for _ in range(40):
                t = Q[3].ray_cast(o, Vector((0.0123, 1, 0.0077)).normalized())
                if t[0] is None:
                    break
                h += 1
                o = t[0] + Vector((0.0123, 1, 0.0077)).normalized() * 1e-5
            if h % 2:
                return True
        return False

    for a in range(N):
        for b in range(a + 1, N):
            if r(a) != r(b) and toca(a, b):
                pai[r(a)] = r(b)
    G_ = {}
    [G_.setdefault(r(i), []).append(i) for i in range(N)]
    V_ = max(G_.values(), key=lambda L: sum(np.prod(I[i][5] - I[i][4] + 0.001) for i in L))
    S = [L for L in G_.values() if L is not V_]
    print(f'{id:10s} {N:3d} peças, soltas: {sum(map(len, S))}')
    for L in S:
        for i in L[:6]:
            k, m, w, _, a, b = I[i]
            print(
                f'      {k:8s} {m:12.12s} centro ({(a[0] + b[0]) / 2:.3f} {(a[1] + b[1]) / 2:.3f} {(a[2] + b[2]) / 2:.3f}) tamanho ({b[0] - a[0]:.3f} {b[1] - a[1]:.3f} {b[2] - a[2]:.3f})'
            )
    return sum(map(len, S))


if __name__ == '__main__':
    t = sum(confere(i) for i in (sys.argv[1:] or ARMAS))
    print('total de peças soltas:', t)
    sys.exit(1 if t else 0)
