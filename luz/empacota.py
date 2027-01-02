"""Transforma o que o traçador gravou nos três arquivos que o jogo lê. Usado por calcula.py."""

import json
import os
import sys

import numpy as np
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ + '/ferramentas')
import dados  # noqa: E402

E_MAX = 14.0  # a mesma de src/render/luz-dados.js
NY = 12


def tom(e):  # abre as sombras e segura o claro perto das lâmpadas, sem mudar a cor
    v = 1.62 * np.clip(e, 0, None) ** 0.7
    claro = (v * [0.3, 0.5, 0.2]).sum(-1, keepdims=True)
    return v * np.where(claro > 3.4, (3.4 + (claro - 3.4) * 0.38) / np.maximum(claro, 1e-6), 1)


def codifica(e):
    return np.clip(np.sqrt(tom(e) / E_MAX), 0, 1)


def empacota(mapa, pasta):
    with open(pasta + '/cena.json') as f:
        J = json.load(f)
    nome = f'{RAIZ}/publico/luz-{mapa}-'
    NX, NZ = J['HX'] * 4, J['HZ'] * 4

    for n, w, h in (('chao', J['HX'] * 24, J['HZ'] * 24), ('paredes', 1024, J['lmH'])):
        a = np.fromfile(f'{pasta}/{n}.f32', np.float32).reshape(h, w, 3)
        grao = np.random.default_rng(1).random(a.shape) - 0.5  # quebra os degraus de cor
        Image.fromarray(np.clip(np.round(codifica(a) * 255 + grao * 0.5), 0, 255).astype(np.uint8)).save(
            f'{nome}{n}.webp', quality=93, method=6
        )

    g = np.fromfile(pasta + '/ar.f32', np.float32).reshape(NZ, NY, NX, 4, 3)
    out = np.zeros((4 * 3 * NZ, 4 * NX, 3))
    for k in range(4):
        v = codifica(g[..., 0, :]) if k == 0 else np.clip((g[..., k, :] / np.maximum(g[..., 0, :], 1e-4) + 2) / 4, 0, 1)
        for j in range(NY):
            y, x = (k * 3 + (j >> 2)) * NZ, (j & 3) * NX
            out[y : y + NZ, x : x + NX] = v[:, j]
    Image.fromarray(np.round(out * 255).astype(np.uint8)).save(nome + 'ar.png', optimize=True)

    dados.troca('luz', **{mapa: J['h']})
    print(
        f'{mapa}: '
        + ', '.join(f'{f} {os.path.getsize(nome + f) // 1024} KB' for f in ('chao.webp', 'paredes.webp', 'ar.png'))
    )
