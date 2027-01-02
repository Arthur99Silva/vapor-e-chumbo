#!/usr/bin/env python3
"""Monta todos os .ogg de jogo/sons/ a partir de gravações CC0 e de síntese física, e atualiza a tabela SONS em src/40-efeitos.js.

    python3 sons/gera.py            refaz tudo
    python3 sons/gera.py rifle boom refaz só esses

As fontes (cerca de 300 MB) são baixadas do GitHub em versões fixas para ~/.cache/vaporized-sons; nada precisa ser baixado à mão.
Pede: git, ffmpeg com libvorbis, numpy e scipy. Créditos e licenças em sons/CREDITOS.md.
"""

import os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
import dsp

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
SAI = RAIZ + '/jogo/sons'
CACHE = os.environ.get('SONS_FONTES', os.path.expanduser('~/.cache/vaporized-sons'))
FONTES = {  # repositório: (versão fixa, pastas usadas)
    'armas': ('blkpanfa/sidekick-sounds', 'a3feb1228cb2613effffb58afd052ba2a63cc147', ['gun', 'LICENSE', 'README.md']),
    'cc0': (
        'lavenderdotpet/CC0-Public-Domain-Sounds',
        'f2b6264f9ab89fabc266914c3654685d68c5a39b',
        [
            'kenney_impactsounds',
            'sci-fi-sounds',
            '100-CC0-SFX',
            '100-cc0-sfx-2',
            '100-CC0-wood-metal-SFX',
            '25-CC0-bang-sfx',
            '30-cc0-sfx-loops',
            '75-cc0-breaking-falling-hit-sfx',
            '80-CC0-RPG-SFX',
            'bb - Fans and Drones (Jul 2021)',
            'bb - Smol Mechanisms (May 2021)',
            'bb - Toolbox Rummaging (Sept 2021)',
            'Micro Pack - Organic Wooshes',
        ],
    ),
}


def baixa():
    for k, (repo, ver, pastas) in FONTES.items():
        d = f'{CACHE}/{k}'
        if os.path.exists(f'{d}/.pronto'):
            continue
        print('baixando', repo)
        os.makedirs(d, exist_ok=True)
        g = lambda *a: subprocess.run(
            ['git', '-C', d, *a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        if not os.path.exists(d + '/.git'):
            g('init', '-q')
            g('remote', 'add', 'origin', f'https://github.com/{repo}.git')
        g('fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', ver)
        g('checkout', '-q', ver, '--', *pastas)
        open(f'{d}/.pronto', 'w').write(ver)


_c = {}
ATALHO = {
    'arma': 'armas/gun/',
    'imp': 'cc0/kenney_impactsounds/Audio/',
    'sci': 'cc0/sci-fi-sounds/Audio/',
    'sfx': 'cc0/100-CC0-SFX/',
    'sf2': 'cc0/100-cc0-sfx-2/sfx100v2_',
    'mm': 'cc0/100-CC0-wood-metal-SFX/',
    'bum': 'cc0/25-CC0-bang-sfx/',
    'lup': 'cc0/30-cc0-sfx-loops/',
    'bfh': 'cc0/75-cc0-breaking-falling-hit-sfx/bfh1_',
    'cor': 'cc0/80-CC0-RPG-SFX/',
    'ven': 'cc0/bb - Fans and Drones (Jul 2021)/',
    'mec': 'cc0/bb - Smol Mechanisms (May 2021)/',
    'cx': 'cc0/bb - Toolbox Rummaging (Sept 2021)/',
    'vu': 'cc0/Micro Pack - Organic Wooshes/',
}
EXT = {'arma': '.flac', 'ven': '.wav', 'mec': '.wav', 'cx': '.wav', 'vu': '.wav'}


def f(nome):
    """f('mm:tools_02') lê a gravação; a tabela ATALHO diz de que pacote ela vem."""
    if nome not in _c:
        p, a = nome.split(':')
        _c[nome] = le(f'{CACHE}/{ATALHO[p]}{a}{EXT.get(p, ".ogg")}')
    return _c[nome]


def golpe(nome, dur=0.3, a=0.0, r=1.0, b=None):
    return ataque(some(ataque(corta(tom(f(nome), r), a / r, b / r if b else None, 0.0005, 0.01)), dur), antes=0.001)


# ═════════ Ecos do lugar: o jogo passa tudo por eles, com um convolver só ═════════
PATIO = eco(
    1.25,
    1.7,
    [
        (17, 0.9, -0.5),
        (26, 0.8, 0.6),
        (39, 0.62, -0.8),
        (57, 0.5, 0.7),
        (82, 0.36, -0.3),
        (118, 0.26, 0.5),
        (163, 0.17, -0.6),
    ],
    3300,
)
GALPAO = eco(
    2.0,
    2.3,
    [(9, 0.9, 0.4), (15, 0.85, -0.6), (23, 0.7, 0.7), (34, 0.55, -0.4), (48, 0.42, 0.3), (71, 0.3, -0.5)],
    4600,
    0.004,
    0.012,
)


# ═════════ Tiros ═════════
def polvora(dec, dur):
    """O corpo do estampido: gás em expansão. O agudo morre em centésimos, o médio sustenta, o grave fica por último."""
    y = np.zeros(n_(dur))
    t = np.arange(len(y)) / SR
    for a, b, d, g in ((130, 420, 1.5, 1.0), (420, 1300, 1.0, 1.0), (1300, 3600, 0.6, 0.8), (3600, 9500, 0.3, 0.6)):
        z = faixa(ruido(dur + 0.02), a, b)[: len(y)]
        y += z / z.std() * np.exp(-t / (dec * d)) * g
    return norm(np.tanh(norm(y * np.minimum(1, t / 0.0009), 0) * 2), 0)


def tiro(
    base,
    dur,
    r=1.0,
    corpo=(0.05, -4),
    fundo=-5,
    suja=9,
    sub=(125, 55, 0.045, -8),
    ferro=None,
    puff=None,
    brilho=3.0,
    peso=3.0,
):
    """Estalo da arma real de perto + a mesma arma a meia distância (o ar e as paredes) + gás da pólvora + onda grave + latão + vapor."""
    x = tom(ataque(f('arma:' + base), 0.25)[: n_(dur * r + 0.1)], r)
    x = satura(espreme(pa(x, 48), 0.3, teto=14), suja)
    m = tom(
        ataque(f('arma:' + re.sub(r'near-shot(\d)', lambda k: f'mid-shot{2 - int(k[1]) % 2}', base)), 0.2)[
            : n_(dur * r + 0.1)
        ],
        r,
    )
    m = satura(espreme(pa(m, 90), 0.45), 6)
    cam = [
        (norm(some(x, dur, 0.8), 0), 0, 0),
        (norm(some(m, dur, 0.8), 0), 0.002, fundo),
        (polvora(corpo[0], dur), 0.001, corpo[1]),
        (grave(*sub[:3]), 0.0008, sub[3]),
    ]
    if ferro:
        n, t, g, rr = ferro
        cam.append((norm(golpe(n, 0.16, r=rr), 0), t, g))
    if puff:
        d, t, g = puff
        cam.append((vapor(d, 0.012, d / 3.2), t, g))
    y = norm(soma(*cam, dur=dur), 0)
    y = sino_eq(y, 200, peso, 0.8)
    y = sino_eq(y, 480, -2.5, 1.1)
    y = sino_eq(y, 2900, brilho, 0.7)
    y = sino_eq(y, 8000, brilho * 0.8, 0.7)
    return norm(some(np.tanh(norm(y, 0) * 1.8), dur, 2))


def tiros(bases, **k):
    """Uma variação por gravação; o mecanismo também troca de peça a cada uma."""
    F = k.pop('ferros', None)
    return [lambda b=b, i=i: tiro(b, **{**k, **({'ferro': F[i % len(F)]} if F else {})}) for i, b in enumerate(bases)]


def longe(base, dur, r=1.0, teto=2600, cauda=0.62):
    """A mesma arma do outro lado do pátio: gravação a meia distância, sem agudo e com o eco das fachadas."""
    x = ataque(f('arma:' + base), 0.2)
    x = tom(x[: n_(1.5 * r)], r)
    x = satura(espreme(pa(x, 70), 0.5, teto=24), 5)
    return norm(some(pb(ecoa(some(x, 1.1, 1.3), PATIO, cauda, dur), teto, 1), dur, 2), -1.5)


def descarga(dur, n, a, b, zum):
    """Centelhas: estalos curtos em rajada sobre o zumbido da corrente."""
    N = n_(dur)
    y = np.zeros(N + 4000)
    for t in np.sort(rng.beta(1, 2.4, n)) * dur * 0.8:
        d = rng.uniform(0.004, 0.02)
        e = faixa(ruido(d * 4), rng.uniform(a, a * 2), rng.uniform(b * 0.6, b))
        e *= np.exp(-np.arange(len(e)) / SR / d)
        i = n_(t)
        k = min(len(e), len(y) - i)
        y[i : i + k] += e[:k] / (np.abs(e).max() + 1e-9) * (1 - t / dur) ** 0.8 * rng.uniform(0.5, 1)
    t = np.arange(N) / SR
    z = np.sign(np.sin(2 * math.pi * zum * t)) * 0.5 + np.sin(2 * math.pi * zum * 2.01 * t)
    z = pb(z * (1 + 0.5 * pb(ruido(dur), 60)[:N] * 20), 2600) * np.exp(-t / (dur * 0.3))
    return norm(y[:N] + norm(z, -9), 0)


def raio(b, s):
    x = tiro(b, 0.42, 1.1, sub=(150, 60, 0.04, -9), brilho=4)
    return norm(
        some(
            np.tanh(
                soma(
                    (x, 0, -4),
                    (descarga(0.5, 34, 1500, 11000, 112 + 6 * s), 0, -2),
                    (norm(golpe('bum:fw_02', 0.5, 0.28 + 0.1 * s, 1.15), 0), 0.03, -7),
                    (golpe('cx:SNAP', 0.12, r=0.9 + 0.1 * s), 0, -5),
                    dur=0.62,
                )
                * 1.5
            ),
            0.62,
            1.2,
        )
    )


def gauss(b, s):
    t = np.arange(n_(0.16)) / SR
    ch = np.sin(2 * math.pi * np.cumsum(70 + 3600 * np.exp(-t / 0.016)) / SR) * np.exp(-t / 0.05)
    ch = satura(ch, 8)
    x = tiro(b, 0.9, 0.94, corpo=(0.085, -3), sub=(190, 42, 0.09, -4), brilho=3)
    return norm(
        some(
            np.tanh(
                soma(
                    (x, 0, 0),
                    (ch, 0, -4),
                    (metal(1240 + 30 * s, 0.26, 1.0, CHAPA), 0.004, -11),
                    (metal(611, 0.3, 1.0, CHAPA), 0.004, -14),
                    (descarga(0.55, 16, 2200, 9000, 100), 0.04, -13),
                    (vapor(0.6, 0.03, 0.2), 0.09, -16),
                    dur=1.1,
                )
                * 1.5
            ),
            1.1,
            1.5,
        )
    )


def prego(b, s):
    """Pneumático: pancada seca do pistão, ar que escapa e o prego cantando."""
    x = tiro(b, 0.2, 1.18, corpo=(0.022, -5), fundo=-9, sub=(170, 75, 0.03, -7), brilho=2)
    return norm(
        some(
            np.tanh(
                soma(
                    (x, 0, -1),
                    (golpe('mm:hammer_02', 0.1, r=1.25 + 0.08 * s), 0.003, -6),
                    (norm(ataque(f('sf2:air_03')), 0)[: n_(0.2)], 0.012, -11),
                    (metal(2850 + 170 * s, 0.05, 0.2, CHAPA), 0.006, -13),
                    dur=0.3,
                )
                * 1.5
            ),
            0.3,
            0.8,
        )
    )


def gas(b, s):
    x = tiro(b, 0.24, 1.12, corpo=(0.024, -5), fundo=-8, sub=(180, 80, 0.03, -8), brilho=4)
    return norm(
        some(
            np.tanh(
                soma(
                    (x, 0, 0),
                    (norm(tom(ataque(f('sf2:air_03')), 1.2), 0)[: n_(0.16)], 0.01, -11),
                    (golpe('mec:Spring Loaded Blade 2', 0.08, r=1.2), 0.03, -11),
                    dur=0.3,
                )
                * 1.5
            ),
            0.3,
            0.9,
        )
    )


def foguete(b, s):
    a = norm(faixa(ruido(0.9), 700, 5200), 0)
    t = np.arange(len(a)) / SR
    a *= np.minimum(1, t / 0.03) * np.exp(-t / 0.22)
    return norm(
        some(
            np.tanh(
                soma(
                    (tiro(b, 0.5, 0.86, corpo=(0.06, -4), sub=(140, 52, 0.06, -6)), 0, -1),
                    (norm(ataque(f('bum:fw_01')), 0), 0.004, -4),
                    (a, 0.02, -8),
                    dur=1.1,
                )
                * 1.5
            ),
            1.1,
            1.5,
        )
    )


LATAO = [
    ('mec:Spring Loaded Blade 2', 0.03, -15, 0.95),
    ('mm:hammer_04', 0.034, -16, 1.1),
    ('sfx:switch_02', 0.03, -14, 1.05),
]
PESADO = [('mm:metal_hit_01', 0.03, -15, 0.9), ('mm:hammer_04', 0.032, -14, 0.8), ('bfh:metal_hit_03', 0.03, -15, 0.95)]
R = {  # nome: (variações, volume-alvo em dB quando o jogo pede volume 1)
    'rifle': (
        tiros(
            ['automatic/ak-47-near-shot1', 'automatic/ak-47-near-shot2', 'automatic/ak-47-near-shot4'],
            dur=0.5,
            ferros=LATAO,
            puff=(0.24, 0.03, -17),
        ),
        -15.5,
    ),
    'smg': (
        tiros(
            [
                'automatic/ppsh-near-shot1',
                'automatic/ppsh-near-shot2',
                'automatic/ppsh-near-shot3',
                'automatic/ppsh-near-shot4',
            ],
            dur=0.34,
            r=1.06,
            corpo=(0.028, -6),
            fundo=-7,
            sub=(150, 75, 0.03, -10),
            ferros=LATAO,
            brilho=4,
            peso=2,
        ),
        -18,
    ),
    'vespa': (
        tiros(
            [
                'automatic/carl-gustav-m45-near-shot1',
                'automatic/carl-gustav-m45-near-shot2',
                'automatic/carl-gustav-m45-near-shot3',
            ],
            dur=0.4,
            r=0.96,
            corpo=(0.036, -5),
            fundo=-6,
            sub=(140, 66, 0.036, -9),
            ferros=LATAO,
            puff=(0.18, 0.03, -18),
        ),
        -17.3,
    ),
    'shot': (
        tiros(
            ['shotgun/mossberg-near-shot1', 'shotgun/mossberg-near-shot2', 'shotgun/nova-near-shot1'],
            dur=0.95,
            r=0.88,
            corpo=(0.1, -2),
            fundo=-3,
            suja=11,
            sub=(118, 42, 0.09, -4),
            ferros=PESADO,
            puff=(0.55, 0.05, -15),
            peso=5,
        ),
        -11.3,
    ),
    'bombeio': (
        tiros(
            ['shotgun/model-12-near-shot1', 'shotgun/model-12-near-shot2', 'shotgun/charles-daly-12ga-near-shot1'],
            dur=0.8,
            corpo=(0.08, -2.5),
            fundo=-4,
            suja=10,
            sub=(126, 46, 0.075, -5),
            ferros=PESADO,
            peso=4,
        ),
        -12,
    ),
    'sniper': (
        tiros(
            [
                'rifle/springfield-1917-3006-near-shot1',
                'rifle/springfield-1917-3006-near-shot2',
                'rifle/mosin-nagant-near-shot2',
            ],
            dur=1.1,
            r=0.97,
            corpo=(0.1, -3),
            fundo=-2,
            suja=10,
            sub=(150, 42, 0.09, -6),
            ferros=PESADO,
            puff=(0.7, 0.06, -17),
            brilho=4,
        ),
        -11,
    ),
    'alav': (
        tiros(
            ['rifle/model-1894-near-shot1', 'rifle/model-1894-near-shot2', 'rifle/marlin-336-near-shot1'],
            dur=0.75,
            corpo=(0.07, -3.5),
            fundo=-3.5,
            sub=(138, 50, 0.065, -7),
            ferros=LATAO,
        ),
        -13.5,
    ),
    'gat': (
        tiros(
            ['rifle/arisaka-near-shot1', 'rifle/arisaka-near-shot2', 'rifle/savage-10-300blk-near-shot2'],
            dur=0.42,
            r=0.94,
            corpo=(0.05, -3),
            suja=11,
            sub=(112, 52, 0.046, -6),
            ferros=PESADO,
            puff=(0.2, 0.025, -17),
            peso=5,
        ),
        -15.5,
    ),
    'lewis': (
        tiros(
            ['rifle/sks-near-shot1', 'rifle/sks-near-shot2', 'rifle/sks-near-shot3'],
            dur=0.46,
            r=0.9,
            corpo=(0.052, -3.5),
            suja=10,
            sub=(118, 54, 0.048, -7),
            ferros=PESADO,
            peso=4.5,
        ),
        -15.5,
    ),
    'revolver': (
        tiros(
            [
                'revolver/smith-wesson-642-near-shot1',
                'revolver/smith-wesson-642-near-shot2',
                'pistol/1911-45-near-shot1',
            ],
            dur=0.7,
            r=0.92,
            corpo=(0.065, -3),
            fundo=-4,
            suja=11,
            sub=(150, 52, 0.06, -6),
            ferros=LATAO,
            brilho=4,
        ),
        -13.5,
    ),
    'pistol': (
        [
            lambda b=b, i=i: gas(b, i)
            for i, b in enumerate(
                ['pistol/ruger-mark-iii-near-shot1', 'pistol/ruger-mark-iii-near-shot2', 'pistol/bersa-near-shot2']
            )
        ],
        -18.5,
    ),
    'prego': (
        [
            lambda b=b, i=i: prego(b, i)
            for i, b in enumerate(
                ['pistol/walther-ppq-near-shot1', 'pistol/walther-ppq-near-shot2', 'pistol/walther-ppq-near-shot3']
            )
        ],
        -17.8,
    ),
    'arc': (
        [
            lambda b=b, i=i: raio(b, i)
            for i, b in enumerate(
                [
                    'revolver/ruger-single-six-near-shot1',
                    'revolver/ruger-single-six-near-shot2',
                    'pistol/bersa-near-shot1',
                ]
            )
        ],
        -15.5,
    ),
    'magneto': (
        [lambda b=b, i=i: gauss(b, i) for i, b in enumerate(['rifle/tikka-near-shot1', 'rifle/tikka-near-shot2'])],
        -10.2,
    ),
    'sinal': (
        [
            lambda b=b, i=i: foguete(b, i)
            for i, b in enumerate(['shotgun/charles-daly-12ga-near-shot2', 'shotgun/nova-near-shot2'])
        ],
        -14.5,
    ),
    'longe-leve': (
        [
            lambda b=b: longe(b, 0.9, 1.05, 3000, 0.5)
            for b in ('automatic/ppsh-mid-shot1', 'automatic/carl-gustav-m45-mid-shot2', 'automatic/ppsh-mid-shot3')
        ],
        -29,
    ),
    'longe-fuzil': (
        [
            lambda b=b: longe(b, 1.1, 1, 2600, 0.55)
            for b in ('automatic/ak-47-mid-shot1', 'rifle/ar-15-mid-shot1', 'rifle/sks-mid-shot1')
        ],
        -27.5,
    ),
    'longe-pesado': (
        [
            lambda b=b: longe(b, 1.2, 0.88, 2100, 0.58)
            for b in ('rifle/arisaka-mid-shot1', 'rifle/savage-10-300blk-mid-shot1', 'rifle/arisaka-mid-shot2')
        ],
        -26.5,
    ),
    'longe-precisao': (
        [
            lambda b=b: longe(b, 1.9, 0.95, 2400)
            for b in ('rifle/springfield-1917-3006-mid-shot1', 'rifle/mosin-nagant-mid-shot1')
        ],
        -21.5,
    ),
    'longe-espingarda': (
        [lambda b=b: longe(b, 1.7, 0.86, 1900) for b in ('shotgun/nova-mid-shot1', 'shotgun/mossberg-mid-shot2')],
        -22,
    ),
}


# ═════════ Mecanismo: recarga, ferrolho, gatilho seco ═════════
def junta(*c, dur, sat=1.25):
    return lambda: norm(
        some(
            np.tanh(
                norm(
                    soma(
                        *[(norm(golpe(*a[0]) if isinstance(a[0], tuple) else a[0], 0), a[1], a[2]) for a in c], dur=dur
                    ),
                    0,
                )
                * sat
            ),
            dur,
            4,
        )
    )


R.update(
    {
        # ferrolho: raspa e bate no fim; volta: corre e tranca
        'puxa': (
            [
                junta((('sf2:metal_05', 0.3, 0.03, 1.05), 0, 0), (('mm:hammer_04', 0.12, 0, 1.15), 0.13, -6), dur=0.34),
                junta((('cor:metal_01', 0.32, 0.08, 1.1), 0, 0), (('sfx:switch_02', 0.1, 0, 0.9), 0.125, -5), dur=0.34),
                junta(
                    (('mec:Pipe Wrench 1', 0.3, 0.36, 1), 0, -2), (('mm:metal_hit_05', 0.18, 0, 1), 0.05, -3), dur=0.34
                ),
            ],
            -24,
        ),
        'empurra': (
            [
                junta((('mm:misc_17', 0.24, 0, 1), 0, -2), (('mm:hammer_04', 0.2, 0, 0.88), 0.085, 0), dur=0.32),
                junta(
                    (('sf2:metal_06', 0.16, 0, 0.9), 0, -5),
                    (('mm:metal_hit_01', 0.2, 0, 1.1), 0.075, 0),
                    (('sf2:switch_02', 0.08, 0, 0.8), 0.08, -3),
                    dur=0.32,
                ),
                junta(
                    (('mec:Spring Loaded Blade 3', 0.14, 0, 0.9), 0, -3),
                    (('bfh:metal_hit_06', 0.2, 0, 1.1), 0.07, 0),
                    dur=0.32,
                ),
            ],
            -22.5,
        ),
        'encaixe': (
            [
                junta(
                    (('mm:metal_close_01', 0.32, 0.05, 1.05), 0, 0),
                    (('imp:impactPlate_medium_000', 0.2), 0.004, -5),
                    (vapor(0.22, 0.01, 0.07), 0.07, -17),
                    dur=0.4,
                ),
                junta(
                    (('mm:metal_slam_01', 0.32, 0.03, 1.15), 0, 0),
                    (('sf2:switch_01', 0.08, 0, 0.9), 0.002, -4),
                    (vapor(0.2, 0.01, 0.07), 0.06, -18),
                    dur=0.4,
                ),
                junta(
                    (('mm:metal_hit_01', 0.26, 0, 0.85), 0, 0),
                    (('cor:lock_02', 0.12, 0, 0.9), 0.05, -3),
                    (vapor(0.2, 0.01, 0.07), 0.08, -18),
                    dur=0.4,
                ),
            ],
            -22,
        ),
        'trava': (
            [
                junta(
                    (('sfx:switch_02', 0.16, 0, 1), 0, 0),
                    (('mec:Spring Loaded Blade 2', 0.1, 0, 1), 0.012, -6),
                    dur=0.2,
                ),
                junta((('cor:lock_02', 0.18, 0.04, 1.1), 0, 0), (('sf2:metal_06', 0.1, 0, 1.2), 0.01, -10), dur=0.2),
                junta((('mm:misc_15', 0.18, 0, 1.1), 0, 0), (('sf2:switch_02', 0.08, 0, 1), 0.03, -5), dur=0.2),
            ],
            -26,
        ),
        'solta': (
            [
                junta(
                    (('cor:lock_02', 0.16, 0.04, 0.82), 0, 0),
                    (('imp:impactGeneric_light_000', 0.12), 0.02, -5),
                    dur=0.22,
                ),
                junta((('mm:misc_15', 0.16, 0, 0.85), 0, 0), (('imp:impactTin_medium_001', 0.12), 0.018, -5), dur=0.22),
            ],
            -28,
        ),
        'cartucho': (
            [
                junta(
                    (('sf2:metal_hit_02', 0.12, 0, 0.85), 0, -4),
                    (('sfx:switch_01', 0.14, 0, 0.8), 0.045, 0),
                    (('imp:impactTin_medium_000', 0.1), 0.046, -6),
                    dur=0.22,
                ),
                junta(
                    (('bfh:metal_hit_01', 0.12, 0, 0.8), 0, -4),
                    (('sfx:switch_01', 0.14, 0, 0.9), 0.05, 0),
                    (('imp:impactTin_medium_003', 0.1), 0.05, -6),
                    dur=0.22,
                ),
                junta(
                    (('mec:Spring Loaded Blade 1', 0.1, 0, 0.8), 0, -4),
                    (('sf2:switch_02', 0.14, 0, 0.75), 0.042, 0),
                    dur=0.22,
                ),
            ],
            -26,
        ),
        'ferro': (
            [
                junta(
                    (('bfh:metal_hit_06', 0.24, 0, 1.15), 0, 0), (('mm:metal_hit_05', 0.22, 0, 1.1), 0.05, -5), dur=0.3
                ),
                junta((('mm:metal_hit_04', 0.26, 0, 1), 0, 0), (('mm:hammer_02', 0.16, 0, 1), 0.055, -6), dur=0.3),
            ],
            -25.5,
        ),
        'clic': (
            [
                junta((('sfx:switch_02', 0.08, 0, 1.25), 0, 0), dur=0.09),
                junta((('mec:Spring Loaded Blade 2', 0.08, 0, 1.15), 0, 0), dur=0.09),
            ],
            -30,
        ),
        'dente': (
            [
                junta(
                    (('mec:Ratchet Harsh 1', 0.05, a, 0.95, a + 0.06), 0, 0),
                    (metal(1900 + 90 * i, 0.012, 0.05, CHAPA), 0, -10),
                    dur=0.06,
                )
                for i, a in enumerate((0.468, 0.565, 0.655, 0.735))
            ],
            -32,
        ),
        'capsula': (
            [
                (
                    lambda p=p, s=s: norm(
                        some(
                            soma(
                                *[
                                    (metal(p * rng.uniform(0.97, 1.03), 0.05 * k, 0.25, CHAPA, 0.004), t, g)
                                    for t, g, k in s
                                ],
                                (norm(golpe('bfh:metal_falling_04', 0.3, r=1.1), 0), 0, -9),
                                (norm(golpe('bfh:rock_falling_02', 0.03, r=1.4), 0), 0, -11),
                                dur=0.42,
                            ),
                            0.42,
                            2,
                        )
                    )
                )
                for p, s in (
                    (3350, ((0, 0, 1), (0.088, -7, 0.8), (0.142, -12, 0.6), (0.17, -16, 0.5))),
                    (3820, ((0, 0, 1), (0.07, -6, 0.8), (0.118, -10, 0.6))),
                    (2980, ((0, 0, 1.1), (0.105, -6, 0.8), (0.168, -12, 0.6), (0.2, -17, 0.4))),
                    (3560, ((0, 0, 0.8), (0.055, -4, 0.9), (0.12, -11, 0.6))),
                )
            ],
            -31,
        ),
    }
)


def carga():
    """Bateria engatada: zumbido que sobe, latão e uma nota limpa quando fecha."""
    t = np.arange(n_(0.34)) / SR
    z = np.sin(2 * math.pi * np.cumsum(140 + 560 * (t / 0.34) ** 1.6) / SR)
    z = pb(np.tanh(z * 3) * np.minimum(1, t / 0.05) * np.clip((0.34 - t) / 0.05, 0, 1), 2400)
    return norm(
        some(
            soma(
                (norm(z, 0), 0, -7),
                (norm(golpe('sfx:switch_02', 0.12), 0), 0.29, 0),
                (metal(1174, 0.16, 0.5), 0.3, -7),
                (descarga(0.2, 8, 2500, 9000, 120), 0.28, -13),
                dur=0.75,
            ),
            0.75,
            3,
        )
    )


# ═════════ Passos, corpo e golpes ═════════
def pisada(base, r, grv):
    x = corta(ataque(tom(f(base), r)), fi=0.0005, fo=0.05)
    return norm(sino_eq(pa(np.pad(x, (0, 2000)), 85), 190, grv, 0.8), 0)


def passo(base, dur, *m, r=1.0, grv=3):
    return lambda: norm(
        some(soma((pisada(base, r, grv), 0, 0), *[(norm(golpe(*a), 0), t, g) for a, t, g in m], dur=dur), dur, 3)
    )


R.update(
    {
        'carga': ([carga], -22),
        # bota de couro com ponteira de ferro no paralelepípedo molhado
        'step': (
            [
                passo(
                    f'imp:footstep_concrete_00{i}',
                    0.24,
                    (('imp:impactGeneric_light_00%d' % i, 0.09), 0.002, -9),
                    (('sf2:stones_01', 0.06, 0.02 * i, 1.3), 0.01, -19),
                    (('mec:Click Button 3', 0.03, 0, 0.9), 0.004, -18),
                    r=0.94 + 0.03 * i,
                )
                for i in range(5)
            ],
            -29.5,
        ),
        'stepM': (
            [
                passo(
                    f'imp:impactPlate_light_00{i}',
                    0.34,
                    (('imp:footstep_concrete_00%d' % i, 0.12), 0, -4),
                    (('bfh:metal_hit_04', 0.2, 0, 0.8 + 0.05 * i), 0.002, -11),
                    r=0.9 + 0.03 * i,
                    grv=-3,
                )
                for i in range(5)
            ],
            -29,
        ),
        'stepW': (
            [
                passo(
                    f'imp:footstep_wood_00{i}',
                    0.26,
                    (('imp:impactWood_light_00%d' % i, 0.1, 0, 0.8), 0.001, -4),
                    (('imp:footstep_concrete_00%d' % i, 0.1), 0, -8),
                    r=0.9 + 0.03 * i,
                    grv=0,
                )
                for i in range(5)
            ],
            -29.5,
        ),
        'land': (
            [
                passo(
                    'imp:footstep_concrete_001',
                    0.36,
                    (('imp:impactPunch_medium_001', 0.2, 0, 0.9), 0, -3),
                    (('sf2:stones_01', 0.12, 0, 1), 0.004, -9),
                    (('cor:chain_02', 0.2, 0.04, 1), 0.03, -17),
                    r=0.78,
                ),
                passo(
                    'imp:footstep_concrete_003',
                    0.36,
                    (('imp:impactPunch_medium_003', 0.2, 0, 0.9), 0, -3),
                    (('sf2:stones_03', 0.12, 0, 1), 0.004, -9),
                    (('mm:misc_12', 0.2, 0, 1), 0.03, -17),
                    r=0.78,
                ),
            ],
            -28,
        ),
        'golpe': (
            [
                lambda s=s: norm(some(ataque(pb(f('vu:' + s), 7000), 0.1, 0.02), 0.32, 2))
                for s in ('Swish 2', 'Swish 1', 'Classic Swish 1')
            ],
            -28,
        ),
        'zunido': (
            [
                (
                    lambda v=v, s=s: norm(
                        some(
                            soma(
                                (norm(ataque(tom(f('vu:' + s), 1.5), 0.1, 0.02), 0), 0, -3),
                                (silvo(*v), 0.01, 0),
                                dur=0.3,
                            ),
                            0.3,
                            2,
                        )
                    )
                )
                for v, s in (
                    ((3900, 1500, 0.1), 'Slash'),
                    ((3300, 1250, 0.12), 'Swish 4'),
                    ((4500, 1900, 0.09), 'Slash'),
                    ((2900, 1400, 0.11), 'Swish 5'),
                )
            ],
            -24,
        ),
        'pancada': (
            [
                junta(
                    (('imp:impactPunch_heavy_000', 0.24), 0, 0),
                    (('mm:metal_hit_01', 0.24, 0, 0.8), 0.002, -3),
                    (('imp:impactBell_heavy_004', 0.2), 0, -9),
                    dur=0.34,
                ),
                junta(
                    (('imp:impactPunch_heavy_003', 0.24), 0, 0),
                    (('bfh:metal_hit_03', 0.26, 0, 0.8), 0.002, -3),
                    (('imp:impactBell_heavy_004', 0.2, 0, 1.15), 0, -9),
                    dur=0.34,
                ),
            ],
            -19,
        ),
        'hurt': (
            [
                junta(((a, 0.22), 0, 0), ((b, 0.2, 0, r), 0.003, -7), (vapor(0.18, 0.01, 0.06), 0.03, -20), dur=0.3)
                for a, b, r in (
                    ('imp:impactPunch_medium_000', 'mm:metal_hit_03', 0.9),
                    ('imp:impactPunch_medium_002', 'bfh:metal_hit_05', 0.95),
                    ('imp:impactPunch_medium_004', 'mm:metal_hit_05', 0.8),
                )
            ],
            -21.5,
        ),
        'quica': (
            [
                junta((('mm:metal_hit_04', 0.2, 0, 0.9), 0, 0), (('imp:impactPlate_light_002', 0.16), 0, -4), dur=0.3),
                junta(
                    (('bfh:metal_hit_02', 0.24, 0, 1.3), 0, 0),
                    (('imp:impactMetal_light_000', 0.16, 0, 0.9), 0, -8),
                    dur=0.3,
                ),
                junta((('mm:misc_10', 0.2, 0, 0.85), 0, 0), (('imp:impactPlate_light_004', 0.16), 0, -4), dur=0.3),
            ],
            -27,
        ),
    }
)


def silvo(f0, f1, d):
    """Bala passando perto: o som cai de tom na hora em que ela passa."""
    N = n_(d * 2)
    t = np.arange(N) / SR
    q = 1 / (1 + np.exp((t - d * 0.8) / (d * 0.12)))
    fr = f1 + (f0 - f1) * q
    y = (
        np.sin(2 * math.pi * np.cumsum(fr * (1 + 0.01 * pb(ruido(d * 2), 200)[:N] * 8)) / SR) * 0.35
        + faixa(ruido(d * 2), 1800, 7000)[:N] * 1.3
    )
    return norm(y * np.exp(-(((t - d * 0.8) / (d * 0.42)) ** 2)), 0)


# ═════════ Balas no cenário ═════════
def ricochete(f0, f1, d):
    N = n_(d)
    t = np.arange(N) / SR
    fr = f1 + (f0 - f1) * np.exp(-t / (d * 0.34))
    v = 1 + 0.018 * np.sin(2 * math.pi * 31 * t)
    ph = 2 * math.pi * np.cumsum(fr * v) / SR
    y = (
        (np.sin(ph) + 0.4 * np.sin(2.01 * ph) + 0.18 * np.sin(3.02 * ph))
        * np.minimum(1, t / 0.012)
        * np.exp(-t / (d * 0.3))
        * (1 + 0.5 * np.sin(2 * math.pi * 31 * t))
    )
    return norm(
        some(
            soma(
                (norm(golpe('mm:metal_hit_04', 0.1, r=1.5), 0), 0, -3),
                (norm(y, 0), 0.004, -2),
                (faixa(ruido(0.05), 2500, 9000) * np.exp(-np.arange(n_(0.05)) / SR / 0.008) * 0.3, 0, 0),
                dur=d + 0.05,
            ),
            d + 0.05,
            2,
        )
    )


def bate(*c, dur, tira=0.006, a=1500, b=9000):
    return lambda: norm(
        some(
            np.tanh(
                soma(
                    (norm(faixa(ruido(0.05), a, b) * np.exp(-np.arange(n_(0.05)) / SR / tira), 0), 0, -4),
                    *[(norm(golpe(*x), 0), t, g) for x, t, g in c],
                    dur=dur,
                )
                * 1.5
            ),
            dur,
            3,
        )
    )


R.update(
    {
        'bateM': (
            [
                bate(
                    (('mm:metal_hit_04', 0.24, 0, 1.2), 0, 0),
                    (('imp:impactMetal_light_000', 0.2, 0, 1.2), 0, -7),
                    dur=0.34,
                ),
                bate(
                    (('bfh:metal_hit_05', 0.26, 0, 1.3), 0, 0),
                    (('imp:impactMetal_light_003', 0.3, 0, 1.1), 0, -8),
                    dur=0.34,
                ),
                bate(
                    (('bfh:metal_hit_06', 0.24, 0, 1.35), 0, 0),
                    (('imp:impactPlate_light_001', 0.2, 0, 1.2), 0, -5),
                    dur=0.34,
                ),
                bate(
                    (('mm:metal_hit_05', 0.24, 0, 1.25), 0, 0),
                    (('imp:impactMetal_light_002', 0.2, 0, 1.15), 0, -7),
                    dur=0.34,
                ),
            ],
            -21,
        ),
        'bateP': (
            [
                bate(
                    (('bfh:rock_falling_02', 0.22, 0, 1.15), 0, 0),
                    (('imp:impactMining_001', 0.12, 0, 1.5), 0, -8),
                    (('bfh:rock_falling_05', 0.2, 0, 0.9), 0.03, -12),
                    dur=0.34,
                ),
                bate(
                    (('bfh:rock_breaking_03', 0.28, 0, 1), 0, 0),
                    (('imp:impactMining_003', 0.12, 0, 1.6), 0, -8),
                    dur=0.34,
                ),
                bate(
                    (('bfh:rock_falling_04', 0.26, 0, 0.8), 0, 0),
                    (('imp:impactGeneric_light_002', 0.12, 0, 1.1), 0, -5),
                    dur=0.34,
                ),
                bate((('sf2:stones_02', 0.22, 0, 1), 0, -1), (('imp:impactMining_002', 0.12, 0, 1.5), 0, -7), dur=0.34),
            ],
            -23.5,
        ),
        'bateW': (
            [
                bate(
                    (('imp:impactWood_medium_00%d' % i, 0.2, 0, 1.15), 0, 0),
                    (('bfh:wood_breaking_0%d' % (i + 1), 0.18, 0, 1.2), 0.004, -9),
                    dur=0.3,
                    tira=0.004,
                )
                for i in range(3)
            ],
            -23,
        ),
        'ricochete': (
            [
                lambda v=v: ricochete(*v)
                for v in ((4200, 1500, 0.42), (3100, 1750, 0.5), (5200, 2100, 0.36), (2600, 1150, 0.55))
            ],
            -25,
        ),
    }
)


# ═════════ Explosões, fogo e vapor ═════════
def explosao(a, b, ent, s):
    x = satura(espreme(ataque(f(a)), 0.3), 6)
    y = satura(espreme(ataque(f(b)), 0.3), 6)
    d = [(norm(ataque(tom(f(e), r)), 0), t, g) for e, r, t, g in ent]
    return norm(
        some(
            np.tanh(
                norm(
                    soma(
                        (polvora(0.16, 1.6), 0, 1),
                        (x, 0, 0),
                        (y, 0.004, -1),
                        (grave(110, 30, 0.2, 1.6), 0, -3),
                        (norm(f('sci:lowFrequency_explosion_000')[n_(0.1) :], 0), 0.01, -9),
                        (norm(f('sci:explosionCrunch_002'), 0), 0.01, -9),
                        *d,
                        (vapor(1.5, 0.08, 0.5), 0.12, -17),
                        dur=2.2,
                    ),
                    0,
                )
                * 2.2
            ),
            2.2,
            2,
        )
    )


def explonge(a, r):
    return norm(
        some(
            pb(ecoa(satura(espreme(ataque(tom(f(a), r)), 0.35), 5), PATIO, 0.7, 2.6), 900, 1)
            + np.pad(grave(70, 26, 0.5, 2.6), (0, 0))[: n_(2.6)] * 0.25,
            2.6,
            2,
        )
    )


def abertura():
    """Válvula de alívio: o volante cede, o jato sai com força total e assobia até perder pressão."""
    t = np.arange(n_(2.5)) / SR
    u = t[: n_(1.6)]
    ronco = norm(faixa(ruido(2.5), 300, 1400) * np.exp(-t / 0.7), 0)
    silva = norm(np.sin(2 * math.pi * np.cumsum(1350 + 420 * (1 - np.exp(-u / 0.25))) / SR) * np.exp(-u / 0.5), 0)
    return norm(
        some(
            soma(
                (norm(ataque(f('sf2:air_01'), 0.1), 0), 0, -4),
                (vapor(2.5, 0.02, 0.9), 0, -3),
                (ronco, 0, -6),
                (silva, 0.05, -17),
                (norm(golpe('mm:metal_close_01', 0.3, 0.05, 0.8), 0), 0, -4),
                dur=2.5,
            ),
            2.5,
            2,
        )
    )


def assopro(s, r, dur):
    return lambda: norm(
        some(
            soma(
                (norm(ataque(tom(f(s), r), 0.08), 0), 0, 0),
                (vapor(dur, 0.03, dur / 3, gar=(2300 * r, 3900 * r)), 0, -7),
                dur=dur,
            ),
            dur,
            2,
        )
    )


def fogareu():
    x = norm(espreme(f('cor:spell_fire_03'), 0.25), 0)
    return norm(
        some(
            soma(
                (x, 0, 0),
                (norm(f('cor:spell_fire_06'), 0), 0, -3),
                (norm(faixa(ruido(1.2), 150, 1100) * np.exp(-np.arange(n_(1.2)) / SR / 0.3), 0), 0, -5),
                dur=1.5,
            ),
            1.5,
            2,
        )
    )


def pane(s, mola, t2):
    """Autômato caindo: trambolhão de chapa, mola que escapa, motor morrendo e o último vapor."""
    t = np.arange(n_(0.7)) / SR
    m = pa(
        pb(
            np.tanh(3 * np.sin(2 * math.pi * np.cumsum(38 + 130 * np.exp(-t / 0.22)) / SR))
            * np.exp(-t / 0.2)
            * np.clip((0.7 - t) / 0.3, 0, 1),
            1100,
        ),
        60,
    )
    return norm(
        some(
            np.tanh(
                soma(
                    (norm(ataque(f(s)), 0), 0, 0),
                    (norm(ataque(f(mola)), 0), 0.07, -9),
                    (norm(ataque(f(t2)), 0), 0.28, -5),
                    (norm(m, 0), 0, -10),
                    (vapor(0.8, 0.03, 0.26), 0.05, -8),
                    (norm(golpe('imp:impactPunch_heavy_001', 0.2), 0), 0, -3),
                    dur=1.15,
                )
                * 1.4
            ),
            1.15,
            2,
        )
    )


R.update(
    {
        'boom': (
            [
                lambda: explosao(
                    'bum:cannon_02',
                    'bum:bang_06',
                    [('bfh:metal_falling_01', 1, 0.28, -9), ('bfh:rock_falling_01', 1, 0.5, -14)],
                    0,
                ),
                lambda: explosao(
                    'bum:bang_09',
                    'bum:cannon_01',
                    [('bfh:metal_falling_02', 0.9, 0.34, -10), ('bfh:metal_falling_03', 0.9, 0.85, -15)],
                    1,
                ),
                lambda: explosao(
                    'bum:bang_01',
                    'bum:cannon_02',
                    [('mm:metal_falling_01', 0.8, 0.22, -12), ('bfh:rock_falling_03', 0.9, 0.6, -13)],
                    2,
                ),
            ],
            -5,
        ),
        'longe-boom': ([lambda: explonge('bum:cannon_02', 0.8), lambda: explonge('bum:bang_09', 0.78)], -9.5),
        'chiado': ([assopro('sf2:air_02', 1, 1.15), assopro('sf2:air_02', 0.84, 1.3)], -19),
        'valvula': ([abertura], -9),
        'jato': (
            [
                lambda r=r, d=d: norm(
                    some(
                        soma(
                            (vapor(d, 0.05, d / 2.6, 2600 * r, 12000, (3300 * r, 5600 * r)), 0, 0),
                            (norm(tom(ataque(f('sf2:air_03')), 0.8 * r), 0), 0, -6),
                            dur=d,
                        ),
                        d,
                        2,
                    )
                )
                for r, d in ((1, 0.9), (1.15, 0.7), (0.88, 1.1))
            ],
            -25,
        ),
        'chama': ([fogareu], -17.5),
        'morre': (
            [
                lambda: pane('bfh:metal_falling_02', 'sfx:spring_07', 'mm:metal_hit_03'),
                lambda: pane('bfh:metal_falling_01', 'sfx:spring_06', 'sf2:metal_hit_01'),
                lambda: pane('mm:metal_slam_01', 'mm:metal_spring_02', 'bfh:metal_falling_03'),
            ],
            -15.5,
        ),
    }
)


# ═════════ Interface, séries de abates e música ═════════
def marca(p, g, d, *m):
    return lambda: norm(
        some(
            soma((metal(p, d, None, CHAPA, 0.002), 0, g), *[(norm(golpe(*a), 0), t, k) for a, t, k in m], dur=d * 5),
            d * 5,
            2,
        )
    )


def nota(seq, dur, *m):
    return lambda: norm(
        some(
            ecoa(
                soma(
                    *[(metal(fr, d, d * 4), t, g) for fr, t, d, g in seq],
                    *[(norm(golpe(*a), 0), t, k) for a, t, k in m],
                    dur=dur,
                ),
                GALPAO,
                0.16,
                dur,
            ),
            dur,
            2.5,
        )
    )


def fanfarra(voz, tam, bat, dur, br=1.0):
    c = [(metais(fr, d, br, 0.03 if d < 0.3 else 0.05), t, g) for fr, t, d, g in voz]
    return norm(
        some(
            np.tanh(
                norm(
                    ecoa(
                        soma(
                            *c,
                            *[(timpano(fr, 0.4), t, g + 4) for fr, t, g in tam],
                            *[(metal(fr, d, d * 4), t, g + 4) for fr, t, d, g in bat],
                            dur=dur,
                        ),
                        GALPAO,
                        0.28,
                        dur,
                    ),
                    0,
                )
                * 1.1
            ),
            dur,
            4,
        )
    )


def acorde(raizes, t, d, g):
    return [(fr, t, d, g - 2.5 * i) for i, fr in enumerate(raizes)]


def torre():
    """Sino da torre: grave de 82 Hz, badalo de ferro e o batimento lento dos modos."""
    return norm(
        some(
            ecoa(
                soma(
                    (metal(164, 1.5, 5.2, bate=0.0016), 0, 0),
                    (metal(82, 1.9, 5.2, [(1, 1, 1), (2.02, 0.4, 0.7)], 0.001), 0, -5),
                    (norm(tom(ataque(f('imp:impactBell_heavy_001')), 0.6), 0), 0, -7),
                    (norm(golpe('mm:metal_hit_01', 0.2, r=0.6), 0), 0, -8),
                    dur=5.2,
                ),
                PATIO,
                0.35,
                5.2,
            ),
            5.2,
            1.6,
        )
    )


def apito(dur, r=1.0):
    """Apito a vapor de três canos: o tom escorrega até firmar e o sopro aparece junto com as notas."""
    N = n_(dur)
    t = np.arange(N) / SR
    e = np.minimum(1, t / 0.09) * np.clip((dur - t) / 0.28, 0, 1)
    y = np.zeros(N)
    for fr, g in ((587, 1), (740, 0.85), (880, 0.8)):
        v = (
            (0.93 + 0.07 * (1 - np.exp(-t / 0.06)))
            * (1 - 0.05 * np.clip((t - dur + 0.3) / 0.3, 0, 1))
            * (1 + 0.0025 * np.sin(2 * math.pi * 6.1 * t + fr))
        )
        ph = 2 * math.pi * np.cumsum(fr * r * v) / SR
        y += (
            g
            * (np.sin(ph) + 0.42 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.1 * np.sin(4 * ph) + 0.07 * np.sin(5 * ph))
            + 0.25 * faixa(ruido(dur), fr * r * 0.94, fr * r * 1.06)[:N] * 9 * 0.3
        )
    return norm(y * e + norm(faixa(ruido(dur), 1800, 9000)[:N] * e, -15) * 2, 0)


def queda():
    N = n_(1.1)
    t = np.arange(N) / SR
    fr = 420 + 1350 * (1 - t / 1.1) ** 1.3
    fl = 1 + 0.006 * np.sin(2 * math.pi * 17 * t)
    ph = 2 * math.pi * np.cumsum(fr * fl) / SR
    e = (t / 1.1) ** 0.7 * np.clip((1.1 - t) / 0.03, 0, 1)
    b = ruido(1.1)[:N]
    B = faixa(b, 700, 2600) * 1.2 + faixa(b, 250, 900) * 1.6 * (t / 1.1) ** 2
    return norm((np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph) + B * 0.9) * e)


def corneta():
    c = []
    for i in range(3):
        N = n_(0.24)
        t = np.arange(N) / SR
        ph = 2 * math.pi * np.cumsum(430 + 190 * np.clip(t / 0.16, 0, 1)) / SR
        y = sum(k**-0.55 * np.sin(k * ph) for k in range(1, 16))
        y = sino_eq(pb(np.tanh(y * 1.4), 5200), 1500, 6, 1.2)
        c.append((norm(y * np.minimum(1, t / 0.012) * np.clip((0.24 - t) / 0.04, 0, 1), 0), i * 0.32, -1.5 * (i == 0)))
    return norm(some(ecoa(soma(*c, dur=1.3), PATIO, 0.22, 1.3), 1.3, 4))


def pas(s):
    """Hélice do zepelim: bate a cada 0,11 s. Entra e sai em rampa porque o jogo emenda um pedaço no outro a cada 0,55 s."""
    N = n_(0.88)
    t = np.arange(N) / SR
    am = (0.5 + 0.5 * np.cos(2 * math.pi * t / 0.11)) ** 3
    y = pb(ruido(0.88)[:N], 340) * 5 * am + faixa(ruido(0.88)[:N], 500, 2200) * 0.5 * am**2
    y = (
        norm(y, 0)
        + 0.55 * pb(np.tanh(2.5 * np.sin(2 * math.pi * 52 * t + 2 * np.sin(2 * math.pi * 26 * t))), 420)
        + 0.25 * norm(f('sci:engineCircular_001')[n_(0.3 * s) :][:N], 0)
    )
    return norm(y * np.clip(t / 0.33, 0, 1) ** 0.5 * np.clip((0.88 - t) / 0.33, 0, 1) ** 0.5)


def folego():
    N = n_(0.62)
    t = np.arange(N) / SR
    b = ruido(0.62)[:N]
    k = np.clip(t / 0.62, 0, 1)
    return norm((faixa(b, 500, 1500) * (1 - k) + faixa(b, 1100, 3200) * k * 0.9) * np.sin(math.pi * k**0.8) ** 1.4)


G4, C5, E5, G5, C6 = 392, 523.25, 659.25, 784, 1046.5
R.update(
    {
        'hit': (
            [
                marca(1850, 0, 0.022, (('sfx:switch_02', 0.05, 0, 1.4), 0, -2)),
                marca(1960, 0, 0.022, (('mec:Click Button 3', 0.04, 0, 1), 0, -2)),
            ],
            -25,
        ),
        'head': (
            [
                marca(
                    2480, 0, 0.05, (('mm:metal_hit_04', 0.14, 0, 1.4), 0, -3), (('cor:lock_02', 0.06, 0.04, 1.3), 0, -2)
                ),
                marca(
                    2590, 0, 0.05, (('bfh:metal_hit_06', 0.14, 0, 1.5), 0, -3), (('sfx:switch_02', 0.06, 0, 1.3), 0, -2)
                ),
            ],
            -21,
        ),
        'kill': (
            [
                nota(
                    [(1046.5, 0, 0.2, -4), (1568, 0.075, 0.3, 0)],
                    0.95,
                    (('mm:hammer_04', 0.1, 0, 1.3), 0, -6),
                    (('mec:Ratchet Harsh 1', 0.05, 0.468, 1, 0.53), 0.03, -9),
                )
            ],
            -21,
        ),
        'medalha': (
            [
                nota(
                    [(880, 0, 0.22, -3), (1318.5, 0.085, 0.34, 0), (2637, 0.085, 0.16, -12)],
                    1.1,
                    (('sf2:metal_06', 0.14, 0, 1.3), 0, -9),
                )
            ],
            -25.5,
        ),
        'serie': (
            [
                nota(
                    [(C5, 0, 0.25, -3), (E5, 0.09, 0.25, -2), (G5, 0.18, 0.28, -1), (C6, 0.27, 0.5, 0)],
                    1.7,
                    *[
                        (('mec:Ratchet Harsh 1', 0.05, a, 1, a + 0.06), 0.045 * i, -10)
                        for i, a in enumerate((0.468, 0.565, 0.655, 0.735, 0.468, 0.565))
                    ],
                    (('mm:metal_close_01', 0.2, 0.05, 1.2), 0.27, -10),
                )
            ],
            -22.5,
        ),
        'bip': ([nota([(1244.5, 0, 0.05, 0)], 0.3, (('mec:Click Button 3', 0.03), 0, -3))], -26),
        'inspira': ([folego], -36),
        'alerta': ([corneta], -24.5),
        'apito': ([lambda: norm(some(ecoa(apito(1.15), PATIO, 0.3, 2.1), 2.1, 2))], -20.5),
        'assobio': ([queda], -20.5),
        'helice': ([lambda s=s: pas(s) for s in range(3)], -22),
        'sino': ([torre], -10.5),
        'vitoria': (
            [
                lambda: fanfarra(
                    [
                        *acorde((G4, 329.6, 261.6), 0, 0.15, -3),
                        *acorde((C5, G4, 329.6), 0.17, 0.15, -3),
                        *acorde((E5, C5, G4), 0.34, 0.15, -2),
                        *acorde((G5, E5, C5), 0.51, 0.3, -1),
                        *acorde((E5, C5, G4), 0.85, 0.15, -3),
                        *acorde((G5, E5, C5), 1.02, 0.15, -2),
                        *acorde((C6, G5, E5, C5), 1.19, 1.5, 0),
                        (130.8, 1.19, 1.5, -3),
                        (196, 1.19, 1.5, -5),
                        (130.8, 0.51, 0.3, -5),
                    ],
                    [
                        (65.4, 0, -6),
                        (65.4, 0.51, -5),
                        *[(65.4, 0.98 + 0.035 * i, -14 + i) for i in range(6)],
                        (65.4, 1.19, -1),
                    ],
                    [(C5, 1.19, 1.1, -11), (C6, 1.19, 0.8, -14), (G5, 1.7, 0.8, -16)],
                    4.0,
                )
            ],
            -19,
        ),
        'derrota': (
            [
                lambda: fanfarra(
                    [
                        *acorde((G4, 311.1, 196), 0, 0.3, -2),
                        *acorde((370, 293.7, 185), 0.36, 0.3, -2),
                        *acorde((311.1, 261.6, 155.6), 0.72, 0.3, -1),
                        *acorde((261.6, 196, 155.6, 130.8), 1.08, 1.7, 0),
                        (65.4, 1.08, 1.7, -2),
                    ],
                    [(65.4, 0, -5), (65.4, 0.72, -6), (49, 1.08, -1)],
                    [(261.6, 1.08, 1.4, -10), (130.8, 1.08, 1.6, -8)],
                    4.0,
                    0.62,
                )
            ],
            -19.5,
        ),
    }
)


# ═════════ Cenário: loops e sons ao longe ═════════
def cama():
    """Fundo do pátio: ventilação grave de fábrica, máquinas atrás dos muros e vento úmido."""
    D = 14.0
    a = f('ven:Furnace Fan')[n_(5) : n_(20)]
    b = f('sf2:loop_machine_02')
    v = ruido(D + 1)
    w = pb(ruido(D + 1), 0.35, 1)
    w = (w - w.min()) / (w.max() - w.min())
    return norm(
        soma(
            (costura(norm(a, 0), D, 0.8), 0, 0),
            (costura(norm(pb(b, 900), 0), D, 0.8), 0, -7),
            (costura(norm(pb(f('sf2:loop_construction_site'), 420), 0), D, 0.8), 0, -9),
            (costura(norm(faixa(v, 180, 800) * (0.25 + w), 0), D, 0.9), 0, -10),
            dur=D,
        ),
        -3,
    )


def caldeira():
    """Água fervendo, fogo embaixo e a batida do pistão a cada 1,68 s."""
    D = 6.72
    x = soma(
        (costura(norm(pa(f('lup:water_boiling'), 110), 0), D, 0.4), 0, -5),
        (costura(norm(f('ven:Outdoor AC Unit')[n_(3) : n_(11)], 0), D, 0.5), 0, -13),
        (costura(norm(faixa(ruido(D + 1), 2400, 8000), 0), D, 0.5), 0, -24),
        dur=D,
    )
    for i in range(4):
        for k, g in ((0.02, 0), (0.44, -3)):
            x = soma(
                (x, 0, 0),
                (norm(golpe('imp:impactMining_00%d' % i, 0.22, r=0.8), 0), i * 1.68 + k, g - 3),
                (norm(pb(golpe('mm:metal_slam_01', 0.3, r=0.8), 1400), 0), i * 1.68 + k, g - 7),
                (vapor(0.34, 0.05, 0.1, 900, 6000), i * 1.68 + k + 0.06, g - 11),
                dur=D,
            )
    return norm(x, -2)


def fornalha():
    D = 6.0
    x = soma(
        (costura(norm(espreme(f('cor:spell_fire_03')[n_(0.3) : n_(1.7)], 0.2), 0), D, 0.3), 0, -2),
        (costura(norm(f('sci:thrusterFire_003')[: n_(4.5)], 0), D, 0.6), 0, -5),
        (costura(norm(f('cor:spell_fire_06')[n_(0.05) : n_(0.8)], 0), D, 0.25), 0, -6),
        dur=D,
    )
    for t in np.sort(rng.uniform(0.1, D - 0.15, 26)):
        x = soma(
            (x, 0, 0),
            (
                norm(faixa(ruido(0.03), 1800, 8000) * np.exp(-np.arange(n_(0.03)) / SR / rng.uniform(0.002, 0.006)), 0),
                t,
                rng.uniform(-20, -9),
            ),
            dur=D,
        )
    return norm(x, -2)


def engrenagens():
    D = 4.5
    x = soma(
        (costura(norm(f('lup:machine_08'), 0), D, 0.03), 0, -1),
        (costura(norm(f('lup:rolling'), 0), D, 0.2), 0, -10),
        dur=D,
    )
    for i in range(18):
        x = soma(
            (x, 0, 0),
            (
                norm(
                    golpe(
                        'mec:Ratchet Harsh 1',
                        0.05,
                        (0.468, 0.565, 0.655, 0.735)[i % 4],
                        0.7,
                        (0.52, 0.62, 0.71, 0.79)[i % 4],
                    ),
                    0,
                ),
                i * 0.25,
                -11 - 4 * (i % 2),
            ),
            (norm(golpe('cor:lock_02', 0.08, 0.04, 0.6), 0), i * 0.25, -16),
            dur=D,
        )
    return norm(x, -2)


def bomba():
    D = 3.36
    x = costura(norm(f('lup:pump_01'), 0), D, 0.3) * db(-5)
    for i in range(4):
        x = soma(
            (x, 0, 0),
            (norm(golpe('imp:impactPlate_heavy_00%d' % i, 0.3, r=0.8), 0), i * 0.84 + 0.02, -4),
            (vapor(0.3, 0.06, 0.1, 1200, 6500), i * 0.84 + 0.4, -12),
            (norm(golpe('mm:misc_15', 0.1, r=0.7), 0), i * 0.84 + 0.4, -10),
            dur=D,
        )
    return norm(x, -2)


def grelha():
    D = 4.0
    w = pb(ruido(D + 1), 3, 1)
    w = 0.7 + 0.3 * w / np.abs(w).max()
    y = faixa(ruido(D + 1), 1100, 7000, 1) * w
    return norm(
        soma(
            (costura(norm(y, 0), D, 0.6), 0, 0),
            (costura(norm(f('sf2:air_01')[n_(0.2) : n_(1.1)], 0), D, 0.3), 0, -5),
            dur=D,
        ),
        -2,
    )


def relogio():
    """Escapamento da torre: tique e taque pesados, um por segundo."""
    x = np.zeros(n_(2.0))
    for t, r, g in ((0.01, 0.62, 0), (1.01, 0.54, -1)):
        x = soma(
            (x, 0, 0),
            (
                norm(
                    ecoa(
                        soma(
                            (norm(golpe('cor:lock_02', 0.14, 0.04, r), 0), 0, 0),
                            (norm(golpe('mm:hammer_04', 0.2, r=r), 0), 0.004, -4),
                            dur=0.9,
                        ),
                        PATIO,
                        0.3,
                        0.9,
                    ),
                    0,
                ),
                t,
                g,
            ),
            dur=2.0,
        )
    return norm(x, -2)


def giro():
    D = 1.2
    x = costura(norm(f('sci:engineCircular_003')[n_(0.5) : n_(3)], 0), D, 0.2) * db(-3)
    for i in range(24):
        x = soma(
            (x, 0, 0),
            (
                norm(
                    golpe(
                        'mec:Ratchet Harsh 1',
                        0.04,
                        (0.468, 0.565, 0.655, 0.735)[i % 4],
                        1.1,
                        (0.52, 0.62, 0.71, 0.79)[i % 4],
                    ),
                    0,
                ),
                i * 0.05,
                -8,
            ),
            dur=D,
        )
    return norm(x, -2)


def aolonge(x, dur, teto, mol=0.7):
    return norm(some(pb(ecoa(x, PATIO, mol, dur), teto, 1), dur, 2), -2)


R.update(
    {
        'lp-patio': ([cama], -33),
        'lp-caldeira': ([caldeira], -20),
        'lp-fornalha': ([fornalha], -22),
        'lp-engrenagens': ([engrenagens], -24),
        'lp-bomba': ([bomba], -27.5),
        'lp-grelha': ([grelha], -28),
        'lp-relogio': ([relogio], -26),
        'lp-giro': ([giro], -25),
        'ao-longe-trem': (
            [lambda: aolonge(soma((apito(0.55, 0.62), 0, 0), (apito(1.3, 0.62), 0.75, 0), dur=3.0), 4.2, 1300)],
            -31,
        ),
        'ao-longe-martelo': (
            [
                lambda a=a: aolonge(
                    soma(
                        *[(norm(golpe(a, 0.5, r=0.85), 0), t, g) for t, g in ((0, 0), (0.62, -2), (1.24, -1))], dur=2.2
                    ),
                    3.0,
                    1900,
                )
                for a in ('sfx:metal_05', 'sfx:gong_02')
            ],
            -33,
        ),
        'ao-longe-trovao': (
            [
                lambda: norm(some(pb(ataque(tom(f('sf2:thunder_01'), 0.72), 0.1, 0.1), 700), 5.5, 2), -2),
                lambda: norm(some(pb(ecoa(tom(f('sf2:thunder_01'), 0.6), PATIO, 0.5), 420), 6.5, 2), -2),
            ],
            -28,
        ),
        'eco-patio': ([lambda: PATIO], None),
        'eco-galpao': ([lambda: GALPAO], None),
    }
)


# ═════════ Gravação ═════════
def grava(nome, x, q=4):
    os.makedirs(SAI, exist_ok=True)
    c = x.shape[1] if x.ndim > 1 else 1
    subprocess.run(
        [
            'ffmpeg',
            '-v',
            'error',
            '-y',
            '-f',
            'f32le',
            '-ar',
            str(SR),
            '-ac',
            str(c),
            '-i',
            '-',
            '-map_metadata',
            '-1',
            '-fflags',
            '+bitexact',
            '-flags',
            '+bitexact',
            '-c:a',
            'libvorbis',
            '-q:a',
            str(q),
            f'{SAI}/{nome}.ogg',
        ],
        input=x.astype('<f4').tobytes(),
        check=True,
    )


def main(so):
    baixa()
    tab = {}
    for nome, (vs, alvo) in R.items():
        if so and nome not in so:
            continue
        dsp.rng = globals()['rng'] = np.random.default_rng(abs(hash_(nome)))
        xs = [v() for v in vs]
        for x in xs:
            assert np.isfinite(x).all(), nome
        g = 1.0
        if alvo is not None:  # todas as variações com o mesmo volume; o ganho leva ao volume-alvo
            m = [volume(x) for x in xs]
            b = min(m)
            xs = [x * db(b - k) for x, k in zip(xs, m)]
            g = db(alvo - b)
        tab[nome] = [len(xs), round(g, 3)]
        for i, x in enumerate(xs):
            grava(f'{nome}-{i + 1}', x, 5 if nome.startswith(('lp', 'eco')) is False else 3)
        print(f'{nome:18s} {len(xs)} variações, {len(xs[0]) / SR:.2f} s, ganho {g:.3f}')
    p = RAIZ + '/src/40-efeitos.js'
    s = open(p).read()
    m = re.search(r'(const SONS = )\{(.*?)\};( // gerado por sons/gera\.py)', s, re.S)
    if m:
        v = (
            dict((k, [int(n), float(g)]) for k, n, g in re.findall(r"'?([\w-]+)'?: \[(\d+), ([\d.]+)\]", m.group(2)))
            if so
            else {}
        )
        v.update(tab)
        t = ', '.join(f"{k if k.isidentifier() else repr(k)}: [{n}, {g:g}]" for k, (n, g) in v.items())
        open(p, 'w').write(s[: m.start()] + m.group(1) + '{' + t + '};' + m.group(3) + s[m.end() :])
    if not so:  # nada sobrando na pasta
        ok = {f'{k}-{i + 1}.ogg' for k, (n, _) in tab.items() for i in range(n)}
        for a in set(os.listdir(SAI)) - ok:
            os.remove(f'{SAI}/{a}')
        open(AQUI + '/USADOS.txt', 'w').write(
            '\n'.join(sorted(ATALHO[k.split(':')[0]] + k.split(':')[1] + EXT.get(k.split(':')[0], '.ogg') for k in _c))
            + '\n'
        )


def hash_(s):
    h = 2166136261
    for c in s.encode():
        h = (h ^ c) * 16777619 & 0xFFFFFFFF
    return h


if __name__ == '__main__':
    main(sys.argv[1:])
