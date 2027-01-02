import numpy as np, json, re, os
from PIL import Image

J = json.load(open('cena.json'))
EM = 14.0
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
D = RAIZ + '/jogo/'


def tom(e):  # abre as sombras e segura o claro perto das lâmpadas, sem mudar a cor
    v = 1.62 * np.clip(e, 0, None) ** 0.7
    l = (v * [0.3, 0.5, 0.2]).sum(-1, keepdims=True)
    return v * np.where(l > 3.4, (3.4 + (l - 3.4) * 0.38) / np.maximum(l, 1e-6), 1)


enc = lambda e: np.clip(np.sqrt(tom(e) / EM), 0, 1)


def grava(a, nm, **k):
    r = np.random.default_rng(1).random(a.shape) - 0.5
    Image.fromarray(np.clip(np.round(a * 255 + r * 0.5), 0, 255).astype(np.uint8)).save(D + nm, **k)
    print(nm, a.shape, os.path.getsize(D + nm) // 1024, 'KB')


for n, w, h, s in (('chao', 960, 624, 'luz-chao.webp'), ('paredes', 1024, J['lmH'], 'luz-paredes.webp')):
    a = np.fromfile(n + '.f32', np.float32).reshape(h, w, 3)
    print(n, 'media', a.mean((0, 1)).round(2), 'p99', np.percentile(a, 99).round(2), 'max', a.max().round(2))
    grava(enc(a), s, quality=93, method=6)
NX, NY, NZ = 160, 12, 104
g = np.fromfile('ar.f32', np.float32).reshape(NZ, NY, NX, 4, 3)
out = np.zeros((4 * 3 * NZ, 4 * NX, 3))
for k in range(4):
    v = enc(g[..., 0, :]) if k == 0 else np.clip((g[..., k, :] / np.maximum(g[..., 0, :], 1e-4) + 2) / 4, 0, 1)
    for j in range(NY):
        out[(k * 3 + (j >> 2)) * NZ : (k * 3 + (j >> 2) + 1) * NZ, (j & 3) * NX : ((j & 3) + 1) * NX] = v[:, j]
Image.fromarray(np.round(out * 255).astype(np.uint8)).save(D + 'luz-ar.png', optimize=True)
print('ar', os.path.getsize(D + 'luz-ar.png') // 1024, 'KB')
p = RAIZ + '/src/28-luz.js'
s = open(p).read()
s = re.sub(r'const LUZ_H = -?\d+;', f"const LUZ_H = {J['h']};", s)
open(p, 'w').write(s)
