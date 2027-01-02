# Malhas dos soldados -> PNG sem perda (bytes em planos com diferenças); texturas -> webp.
import numpy as np, pickle, json, sys, os
from PIL import Image
from ossos import refina

AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'
RAIZ = os.path.dirname(AQUI[:-1]) + '/'
O = AQUI + 'out/'
G = RAIZ + 'jogo/'


def solda(d, pel=False):
    q = lambda a, s: np.round(np.asarray(a) * s).astype(np.int64)
    v = q(d['v'], 16000)
    n = np.clip(q(d['n'], 127), -127, 127)
    u = np.stack([np.clip(q(d['u'][:, 0], 65535), 0, 65535), np.clip(q(1 - d['u'][:, 1], 65535), 0, 65535)], 1)
    w = d['w']
    ix = np.argsort(-w, 1)[:, :4]
    ww = np.take_along_axis(w, ix, 1)
    ww = ww / ww.sum(1, keepdims=True)
    wb = np.round(ww * 255).astype(int)
    wb[:, 0] += 255 - wb.sum(1)
    ix = np.where(wb > 0, ix, 0)
    M = np.concatenate([v, n, u, ix, wb], 1)
    U, inv = np.unique(M, axis=0, return_inverse=True)
    inv = inv.ravel()
    # ordem de primeira aparição, boa para cache e compressão
    f = np.full(len(U), -1)
    o = []
    for i in inv:
        if f[i] < 0:
            f[i] = len(o)
            o.append(i)
    return U[o], f[inv]


def fluxo():
    H = {}
    B = []
    p = 0

    def bota(a):
        nonlocal p
        b = a.tobytes()
        B.append(b)
        p += len(b)

    for k, arq in enumerate(('soldados.pkl', 'soldados_longe.pkl')):
        R = pickle.load(open(O + arq, 'rb'))
        for nm, d in R.items():
            U, I = solda({**d, 'w': refina(nm, np.asarray(d['v']), np.asarray(d['w']))})
            assert len(U) < 65536
            H[nm if k == 0 else nm] = [p, len(U), len(I)]

            def dif16(c, t):
                a = c.astype(np.int64)
                x = np.diff(a, prepend=0) & 0xFFFF
                bota((x & 255).astype(np.uint8))
                bota((x >> 8).astype(np.uint8))

            for c in range(3):
                dif16(U[:, c], 0)
            for c in range(3, 6):
                bota((np.diff(U[:, c], prepend=0) & 255).astype(np.uint8))
            for c in (6, 7):
                dif16(U[:, c], 0)
            for c in range(8, 16):
                bota(U[:, c].astype(np.uint8))
            dif16(I, 0)
    b = b''.join(B)
    return H, b


def png(b, arq):
    W = 1536
    n = len(b) + 4
    h = -(-n // (W * 3))
    a = np.zeros(W * 3 * h, np.uint8)
    a[:4] = np.frombuffer(np.uint32(len(b)).tobytes(), np.uint8)
    a[4:n] = np.frombuffer(b, np.uint8)
    Image.fromarray(a.reshape(h, W, 3)).save(arq, optimize=True)
    print(arq, len(b) // 1024, '->', os.path.getsize(arq) // 1024, 'KB')


def conserta(nome, ruim, n, *T):
    # onde o raio acertou o avesso, copia o vizinho bom da mesma ilha (até 60 px); ilhas quase todas ruins ficam como estão
    from PIL import ImageDraw
    from scipy import ndimage as nd

    h, w = ruim.shape
    im = Image.new('L', (w, h))
    dr = ImageDraw.Draw(im)
    for d in pickle.load(open(O + nome + '.pkl', 'rb')).values():
        for t in np.asarray(d['u']).reshape(-1, 3, 2) * [w, h]:
            dr.polygon([(a, h - b) for a, b in t], fill=255, outline=255)
    c = np.array(im) > 0
    lab, k = nd.label(c)
    tot = np.bincount(lab.ravel(), minlength=k + 1)
    rr = nd.binary_dilation(ruim, iterations=2) & c
    mau = np.bincount(lab[rr], minlength=k + 1)
    alvo = rr & (mau[lab] < 0.45 * tot[lab])
    bom = c & ~rr
    dist, (iy, ix) = nd.distance_transform_edt(~bom, return_indices=True)
    alvo &= (dist < 60) & (lab[iy, ix] == lab)
    y, x = np.nonzero(alvo)
    sy, sx = iy[y, x], ix[y, x]
    print(nome, 'conserta', len(y), 'de', int(c.sum()))
    for a in T:
        a[y, x] = a[sy, sx]


def beiradas(nome, *T):
    # o vão entre as ilhas repete a borda da mais próxima, para a textura reduzida de longe não puxar preto nem a cor do vizinho
    from PIL import ImageDraw
    from scipy import ndimage as nd

    h, w = T[0].shape[:2]
    im = Image.new('L', (w, h))
    dr = ImageDraw.Draw(im)
    for d in pickle.load(open(O + nome + '.pkl', 'rb')).values():
        for t in np.asarray(d['u']).reshape(-1, 3, 2) * [w, h]:
            dr.polygon([(a, h - b) for a, b in t], fill=255, outline=255)
    m = np.array(im) > 0
    iy, ix = nd.distance_transform_edt(~m, return_distances=False, return_indices=True)
    y, x = np.nonzero(~m)
    for a in T:
        a[y, x] = a[iy[y, x], ix[y, x]]


def texturas(nome, px):
    L = lambda n: np.load(O + f'{nome}_{n}.npy').astype(np.float32)
    s = lambda a: np.where(a < 0.0031308, a * 12.92, 1.055 * np.clip(a, 1e-9, None) ** (1 / 2.4) - 0.055)
    u8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8)
    cor = L('cor')
    n = L('normal')
    orm = L('orm')
    m = L('masc')
    ao = L('ao')[..., 0]
    h, w = cor.shape[:2]
    ruim = (n[..., 2] < 0.56) | (np.abs(n - 0.5).sum(-1) < 0.02)
    n[ruim] = (0.5, 0.5, 1)
    conserta(nome, ruim, n, cor, orm, m, ao)
    beiradas(nome, n, cor, orm, m, ao)
    # tira o ruído da oclusão respeitando as bordas das ilhas
    val = cor.sum(-1) > 0
    k = np.array([1, 2, 1]) / 4.0
    for st in (1, 2):
        for ax in (0, 1):
            num = ao * 2
            den = np.full_like(ao, 2)
            for sg in (-st, st):
                q = np.roll(ao, sg, ax)
                vv = np.roll(val, sg, ax) & (np.abs(q - ao) < 0.35)
                num += q * vv
                den += vv
            ao = num / den
    q = lambda im, t: im.resize(t, Image.LANCZOS) if im.size != t else im
    sv = lambda im, f, qq: (
        im.save(G + f, quality=qq, method=6) if qq else im.save(G + f, lossless=True, method=6),
        print(f, im.size, os.path.getsize(G + f) // 1024, 'KB'),
    )
    return cor, n, orm, m, ao, s, u8, q, sv


def maos():
    R = pickle.load(open(O + 'maos.pkl', 'rb'))
    H = {}
    B = []
    p = 0
    for nm, d in R.items():
        q = lambda a, s: np.round(np.asarray(a) * s).astype(np.int64)
        L = [
            q(d['v'], 32000),
            np.clip(q(d['n'], 127), -127, 127),
            np.stack([np.clip(q(d['u'][:, 0], 65535), 0, 65535), np.clip(q(1 - d['u'][:, 1], 65535), 0, 65535)], 1),
        ]
        for va, na in d['formas']:
            L += [q(va, 32000), np.clip(q(na, 127), -127, 127)]
        M = np.concatenate(L, 1)
        U, inv = np.unique(M, axis=0, return_inverse=True)
        inv = inv.ravel()
        f = np.full(len(U), -1)
        o = []
        for i in inv:
            if f[i] < 0:
                f[i] = len(o)
                o.append(i)
        U = U[o]
        I = f[inv]
        H[nm] = [p, len(U), len(I), len(d['formas'])]

        def bota(a):
            nonlocal p
            B.append(a.tobytes())
            p += a.nbytes

        def d16(c):
            x = np.diff(c, prepend=0) & 0xFFFF
            bota((x & 255).astype(np.uint8))
            bota((x >> 8).astype(np.uint8))

        for c in range(U.shape[1]):
            if c in (3, 4, 5) or c >= 8 and (c - 8) % 6 > 2:
                bota((np.diff(U[:, c], prepend=0) & 255).astype(np.uint8))
            else:
                d16(U[:, c])
        d16(I)
    png(b''.join(B), G + 'maos.png')
    pj = RAIZ + 'src/48-soldados.js'
    s = open(pj).read()
    i = s.index('const MAO_H =')
    j = s.index('\n', i)
    open(pj, 'w').write(s[:i] + 'const MAO_H = ' + json.dumps(H, separators=(', ', ': ')) + ';' + s[j:])
    cor, n, orm, m, ao, s, u8, q, sv = texturas('maos', None)
    h, w = cor.shape[:2]
    cor = (
        cor
        * (1 - m[..., 2:3] * np.array([0.1, 0.22, 0.28], np.float32))
        * (1 - 0.52 * (1 - orm[..., 2:3]) * (1 - m[..., :1]))
    )
    sv(Image.fromarray(u8(s(cor))), 'maos-cor.webp', 90)
    sv(Image.fromarray(u8(np.concatenate([n[..., 0], 1 - n[..., 1]], 0))).convert('RGB'), 'maos-rel.webp', 90)
    orm[..., 0] = ao
    sv(Image.fromarray(u8(orm)), 'maos-orm.webp', 86)
    sv(q(Image.fromarray(u8(m)), (w // 4, h // 4)), 'maos-masc.webp', None)


def anima():
    # clipes: uma linha por quadro, 94 canais (17 quatérnios locais, quadril, tornozelos, apoio, arma, mão esquerda), inteiros de 16 bits com diferença entre quadros
    R = pickle.load(open(O + 'animacoes.pkl', 'rb'))
    H = {}
    B = []
    p = 0
    e = np.full(94, 16000.0)
    e[:68] = 32000
    e[82:86] = 32000
    for nm, d in R.items():
        a = d['a']
        M = np.round(a * e).astype(np.int64)
        assert abs(M).max() < 32767, nm
        H[nm] = [
            p,
            len(M),
            d['laco'],
            round(float(d['v']), 3),
            round(float(d['L']), 3),
            round(float(d['pouso']), 3),
            round(float(d['dur']), 3),
        ]
        x = np.diff(M, axis=0, prepend=0).T.ravel() & 0xFFFF
        for b in (x & 255, x >> 8):
            B.append(b.astype(np.uint8).tobytes())
            p += len(B[-1])
    png(b''.join(B), G + 'animacoes.png')
    pj = RAIZ + 'src/48-soldados.js'
    s = open(pj).read()
    i = s.index('const ANIMA_H =')
    j = s.index('\n', i)
    open(pj, 'w').write(s[:i] + 'const ANIMA_H = ' + json.dumps(H, separators=(', ', ': ')) + ';' + s[j:])


def arma(id, qual=1):
    R = pickle.load(open(O + f'arma_{id}.pkl', 'rb'))
    H = {}
    B = []
    p = 0
    for nm, d in R.items():
        q = lambda a, s: np.round(np.asarray(a) * s).astype(np.int64)
        M = np.concatenate(
            [
                q(d['v'], 30000),
                np.clip(q(d['n'], 127), -127, 127),
                np.stack([np.clip(q(d['u'][:, 0], 65535), 0, 65535), np.clip(q(1 - d['u'][:, 1], 65535), 0, 65535)], 1),
            ],
            1,
        )
        assert abs(M[:, :3]).max() < 32767
        U, inv = np.unique(M, axis=0, return_inverse=True)
        inv = inv.ravel()
        f = np.full(len(U), -1)
        o = []
        for i in inv:
            if f[i] < 0:
                f[i] = len(o)
                o.append(i)
        U = U[o]
        I = f[inv]
        assert len(U) < 65536
        H[nm] = [p, len(U), len(I)]

        def bota(a):
            nonlocal p
            B.append(a.tobytes())
            p += a.nbytes

        def d16(c):
            x = np.diff(c, prepend=0) & 0xFFFF
            bota((x & 255).astype(np.uint8))
            bota((x >> 8).astype(np.uint8))

        for c in range(8):
            if c in (3, 4, 5):
                bota((np.diff(U[:, c], prepend=0) & 255).astype(np.uint8))
            else:
                d16(U[:, c])
        d16(I)
    png(b''.join(B), G + f'arma-{id}.png')
    pj = O + 'armas_h.json'
    T = json.load(open(pj)) if os.path.exists(pj) else {}
    T[id] = H
    json.dump(T, open(pj, 'w'))
    pj = RAIZ + 'src/48-soldados.js'
    s = open(pj).read()
    i = s.index('const ARMA_H =')
    j = s.index('\n', i)
    open(pj, 'w').write(s[:i] + 'const ARMA_H = ' + json.dumps(T, separators=(', ', ': ')) + ';' + s[j:])
    L = lambda n: np.load(O + f'arma_{id}_{n}.npy').astype(np.float32)
    np.save(O + f'arma_{id}_masc.npy', np.zeros_like(L('orm')).astype(np.float16))
    br = L('orm')[..., 0].copy()
    cor, n, orm, m, ao, s, u8, q, sv = texturas('arma_' + id, None)
    h, w = cor.shape[:2]
    cor = cor * (1 - 0.28 * (1 - orm[..., 2:3]) * (1 - np.clip(br * 3, 0, 1)[..., None]))
    sv(Image.fromarray(u8(s(cor))), f'arma-{id}-cor.webp', 88)
    sv(Image.fromarray(u8(np.concatenate([n[..., 0], 1 - n[..., 1]], 0))).convert('RGB'), f'arma-{id}-rel.webp', 86)
    orm[..., 0] = ao
    sv(Image.fromarray(u8(orm)), f'arma-{id}-orm.webp', 84)
    m = np.zeros_like(orm)
    m[..., 1] = brasa(id, br, cor)
    sv(q(Image.fromarray(u8(m)), (w // 4, h // 4)), f'arma-{id}-masc.webp', None)


ARMAS = json.load(open(AQUI + 'armas.json'))['arma'] if os.path.exists(AQUI + 'armas.json') else {}


def brasa(
    id, br, cor
):  # força do brilho azul por arma (brilho, na ficha): o tubo da Arc Carbine acende a um terço, sem apagar os pontos da mira
    k = ARMAS.get(id, {}).get('brilho')
    return np.where(cor[..., 2] > cor[..., 0] * 1.6, br * k, br) if k else br


ORD = open(RAIZ + 'src/48-soldados.js').read().split("ord: '")[1].split("'")[0].split()
NG = int(np.ceil(len(ORD) ** 0.5))  # ordem e lado da grade do atlas


def armas3p():
    # atlas único das armas na mão dos soldados: NG x NG células de 512 px
    from scipy import ndimage as nd
    from PIL import ImageDraw

    C = 512
    A = {k: np.zeros((C * NG, C * NG, 3), np.float32) for k in ('cor', 'n', 'orm', 'm')}
    for i, id in enumerate(ORD):
        L = lambda n: np.load(O + f'arma_{id}_{n}.npy').astype(np.float32)
        br = L('orm')[..., 0].copy()
        cor, n, orm, m, ao, s, u8, q, sv = texturas('arma_' + id, None)
        cor = cor * (1 - 0.28 * (1 - orm[..., 2:3]) * (1 - np.clip(br * 3, 0, 1)[..., None]))
        orm[..., 0] = ao
        m = np.zeros_like(orm)
        m[..., 1] = brasa(id, br, cor)
        h, w = ao.shape
        im = Image.new('L', (w, h))
        dr = ImageDraw.Draw(im)
        for d in pickle.load(open(O + f'arma_{id}.pkl', 'rb')).values():
            for t in np.asarray(d['u']).reshape(-1, 3, 2) * [w, h]:
                dr.polygon([(a, h - b) for a, b in t], fill=255, outline=255)
        iy, ix = nd.distance_transform_edt(np.array(im) == 0, return_distances=False, return_indices=True)
        f = w // C
        y, x = (i // NG) * C, (i % NG) * C
        for k, a in dict(cor=cor, n=n, orm=orm, m=m).items():
            a = a[iy, ix] if k != 'm' else a
            A[k][y : y + C, x : x + C] = a.reshape(C, f, C, f, 3).mean((1, 3))
    n = A['n']
    sv(Image.fromarray(u8(s(A['cor']))), 'armas-cor.webp', 88)
    sv(Image.fromarray(u8(np.concatenate([n[..., 0], 1 - n[..., 1]], 0))).convert('RGB'), 'armas-rel.webp', 86)
    sv(Image.fromarray(u8(A['orm'])), 'armas-orm.webp', 85)
    sv(q(Image.fromarray(u8(A['m'])), (C * NG // 2, C * NG // 2)), 'armas-masc.webp', None)


def junta(quais):
    # troca no atlas só os módulos assados à parte (assa.py so=...)
    from PIL import ImageDraw
    from scipy import ndimage as nd

    R = pickle.load(open(O + 'soldados.pkl', 'rb'))
    w, h = 4096, 2048

    def masc(L):
        im = Image.new('L', (w, h))
        dr = ImageDraw.Draw(im)
        for n in L:
            for t in np.asarray(R[n]['u']).reshape(-1, 3, 2) * [w, h]:
                dr.polygon([(a, h - b) for a, b in t], fill=255, outline=255)
        return np.array(im) > 0

    sim = masc(quais)
    nao = masc([n for n in R if n not in quais])
    m = nd.binary_dilation(sim, iterations=5) & ~nao
    for k in ('cor', 'orm', 'masc', 'normal', 'ao'):
        a = np.load(O + f'soldados_{k}.npy')
        b = np.load(O + f'parte_{k}.npy')
        a[m] = b[m]
        a[:, w // 2 :] = (
            b[:, w // 2 :] if all(n in quais for n in R if n.startswith(('cab', 'kit'))) else a[:, w // 2 :]
        )
        np.save(O + f'soldados_{k}.npy', a)
    print('junta', quais, int(m.sum()), 'pontos')


if __name__ == '__main__':
    qual = sys.argv[1] if len(sys.argv) > 1 else 'tudo'
    if qual == 'maos':
        maos()
        sys.exit()
    if qual == 'anima':
        anima()
        sys.exit()
    if qual == 'junta':
        junta(sys.argv[2:])
        sys.exit()
    if qual == 'armas3p':
        armas3p()
        sys.exit()
    if qual == 'arma':
        [arma(i) for i in sys.argv[2:]]
        sys.exit()
    if qual != 'tex':
        H, b = fluxo()
        png(b, G + 'soldados.png')
        J = json.load(open(O + 'juntas.json'))
        open(O + 'cab.json', 'w').write(json.dumps(H, separators=(',', ':')))
        p = RAIZ + 'src/48-soldados.js'
        s = open(p).read()
        i = s.index('const SOLD_H =')
        j = s.index('\n', i)
        s = (
            s[:i]
            + 'const SOLD_H = '
            + json.dumps(H, separators=(', ', ': '))
            + ', JUN = '
            + json.dumps(J, separators=(', ', ': '))
            + ';'
            + s[j:]
        )
        open(p, 'w').write(s)
    if qual != 'malha':
        cor, n, orm, m, ao, s, u8, q, sv = texturas('soldados', (4096, 2048, 'soldado'))
        W, H = 4096, 2048
        cor = (
            cor
            * (1 - m[..., 2:3] * np.array([0.2, 0.26, 0.3], np.float32))
            * (1 - 0.24 * (1 - orm[..., 2:3]) * (1 - m[..., :1]))
        )
        sv(q(Image.fromarray(u8(s(cor))), (W, H)), 'soldado-cor.webp', 86)
        g = np.concatenate([n[..., 0], 1 - n[..., 1]], 0)
        sv(q(Image.fromarray(u8(g)), (W, H * 2)).convert('L').convert('RGB'), 'soldado-rel.webp', 84)
        orm[..., 0] = ao
        sv(q(Image.fromarray(u8(orm)), (W, H)), 'soldado-orm.webp', 82)
        sv(Image.fromarray(u8(m)).resize((W // 2, H // 2), Image.BOX), 'soldado-masc.webp', None)
