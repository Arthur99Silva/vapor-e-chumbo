# Gera corpo posado, calça, camisa e casaco simulados; guarda em roupa.pkl
from pano import *
import time, pickle

t0 = time.time()
limpa()
v, J = humano(musculo=0.78, peso=0.56, escala=0.975)
# pose de repouso do jogo: pernas mais retas, braços quase soltos e um pouco à frente
R = {}
for s, l in ((1, 'R'), (-1, 'L')):
    a, b = J[cabeca('upperleg01.' + l)], J[cabeca('lowerleg01.' + l)]
    c = J[cabeca('foot.' + l)]
    Rl = entre(b - a, np.array([s * 0.035, b[1] - a[1], b[2] - a[2]]))
    R['upperleg01.' + l] = Rl
    d = Rl @ (c - b)
    R['lowerleg01.' + l] = Rl.T @ entre(d, np.array([s * 0.012, d[1], d[2]])) @ Rl
    R['foot.' + l] = np.eye(3)
    a, b = J[cabeca('upperarm01.' + l)], J[cabeca('lowerarm01.' + l)]
    u = b - a
    alvo = np.array([s * 0.42, -0.86, -0.28])
    Ra = entre(u, alvo)
    R['upperarm01.' + l] = Ra
    d = Ra @ (J[cabeca('wrist.' + l)] - b)
    R['lowerarm01.' + l] = Ra.T @ entre(d, np.array([s * 0.12, -0.72, -0.68])) @ Ra
v, J = posa(v, J, R)
# pés no chão
bv = base_verts()
dy = v[bv][:, 1].min()
v[:, 1] -= dy
J = {k: p - np.array([0, dy, 0]) for k, p in J.items()}
for b in ('upperleg01.R', 'lowerleg01.R', 'foot.R', 'upperarm01.R', 'lowerarm01.R', 'wrist.R', 'neck01', 'head'):
    print(b, J[cabeca(b)].round(3))
bf = faces_de('body')
cv, cf, _ = sub(v, bf)
cv2 = cv - normais(cv, cf) * 0.002


def cx(p):
    return p.mean(0)


TI = faces_de('helper-tights')
SA = faces_de('helper-skirt')
sh, el = J[cabeca('upperarm01.R')], J[cabeca('lowerarm01.R')]


def kbra(p):
    q = np.array([abs(p[0]), p[1], p[2]])
    d = el - sh
    return (q - sh) @ d / (d @ d)


nomes, W = pesos_np()
gr = {}
for i, b in enumerate(nomes):
    k = (
        'perna'
        if b.startswith(('upperleg', 'lowerleg', 'foot', 'toe'))
        else 'braco'
        if b.startswith(('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'))
        else 'tronco'
    )
    gr.setdefault(k, []).append(i)
WG = {k: W[:, ix].sum(1) for k, ix in gr.items()}


def wq(q, k):
    return WG[k][list(q)].mean()


def lado(p):
    return abs(p[0]) > 0.17 and kbra(p) > 0 or abs(p[0]) > 0.215


out = {'v': v, 'J': J}


def roda(nome, F, pin, fr, sb, db, of, corpo, rg=25, sd=2, it=2):
    a, f, ix = sub(v, F)
    v2, f2 = subdiv(a, f, sd)
    n = normais(v2, f2)
    v2 = v2 + n * of
    w = pin(v2).astype(float)
    r = simula(v2, f2, w, corpo, frames=fr, sobra=sb, dobra=db, rig=rg)
    r = alisa(r, f2, it, 0.5)
    out[nome] = dict(v=r, f=f2, n0=len(a), f0=f, ix=ix)
    print(nome, len(v2), round(time.time() - t0, 1), flush=True)
    return r, f2


cal = [q for q in TI if cx(v[list(q)])[1] < 1.03 and cx(v[list(q)])[1] > 0.10 and wq(q, 'braco') < 0.05]
rc, fc = roda(
    'calca', cal, lambda p: np.where((p[:, 1] > 1.0) | (p[:, 1] < 0.13), 1, 0), 55, 0.12, 1.4, 0.013, (cv2, cf), it=3
)
cam = [q for q in TI if cx(v[list(q)])[1] > 0.98 and (not lado(cx(v[list(q)])) or kbra(cx(v[list(q)])) < 0.93)]
roda(
    'camisa',
    cam,
    lambda p: np.where((p[:, 1] > 1.44) | (p[:, 1] < 1.0) | (np.array([lado(q) and kbra(q) > 0.86 for q in p])), 1, 0),
    45,
    0.11,
    1.0,
    0.009,
    (cv2, cf),
    it=3,
)


# casaco: tronco sem mangas + abas (saia auxiliar aberta na frente)
def ang(p):
    return np.arctan2(p[0], -p[2] - 0.02)


tor = [
    q for q in TI if 0.955 < cx(v[list(q)])[1] < 1.455 and not (lado(cx(v[list(q)])) and kbra(cx(v[list(q)])) > 0.10)
]
CB = (np.concatenate([cv2, rc]), list(cf) + [tuple(i + len(cv2) for i in q) for q in fc])
roda(
    'casaco',
    tor,
    lambda p: np.where((p[:, 1] > 1.40) | (p[:, 1] < 0.985) | (np.array([lado(q) for q in p])), 1, 0),
    45,
    0.055,
    7,
    0.017,
    CB,
    rg=40,
    it=3,
)
sv = v.copy()
si = np.unique(np.concatenate([np.array(q) for q in SA]))
c0 = np.array([0, 0, -0.02])
sv[si] = (sv[si] - c0 * 0) * np.array([1.0, 1, 1.0])
# abertura da frente por colunas inteiras da malha, para a borda descer reta
ed = {}
for i, q in enumerate(SA):
    for k in range(4):
        ed.setdefault(tuple(sorted((q[k], q[(k + 1) % 4]))), []).append(i)
cor = set()
topo = [i for i, q in enumerate(SA) if cx(v[list(q)])[1] > 0.97 and abs(ang(cx(v[list(q)]))) < 0.34]


def desce(i):
    while i is not None and i not in cor:
        cor.add(i)
        q = SA[i]
        E = [tuple(sorted((q[k], q[(k + 1) % 4]))) for k in range(4)]
        b = min(E, key=lambda e: v[list(e)][:, 1].mean())
        nx = [t for t in ed[b] if t != i]
        i = nx[0] if nx else None


for i in topo:
    desce(i)
aba = [q for i, q in enumerate(SA) if cx(v[list(q)])[1] > 0.60 and i not in cor]
v_ = v
v = sv
roda('abas', aba, lambda p: np.where(p[:, 1] > 1.0, 1, 0), 55, 0.05, 6, 0.014, CB, rg=30, it=2)
v = v_
pickle.dump(out, open(AQUI + 'roupa.pkl', 'wb'))
print('fim', time.time() - t0)
