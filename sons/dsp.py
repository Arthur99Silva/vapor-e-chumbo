"""Ferramentas de áudio usadas por gera.py: leitura, filtros, compressão, síntese física e eco. Tudo em mono, 44,1 kHz."""

import math, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve, resample_poly

SR = 44100
rng = np.random.default_rng(1887)
db = lambda g: 10 ** (g / 20)
n_ = lambda s: int(round(s * SR))


def le(arq):
    r = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', arq, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
        capture_output=True,
        check=True,
    )
    x = np.frombuffer(r.stdout, 'f4').astype(float)
    return x / (np.abs(x).max() + 1e-9)


# ── recorte e soma ──
def corta(x, a=0.0, b=None, fi=0.001, fo=0.02):
    y = x[n_(a) : n_(b) if b else None].copy()
    i, o = min(n_(fi), len(y)), min(n_(fo), len(y))
    if i:
        y[:i] *= np.linspace(0, 1, i)
    if o:
        y[-o:] *= np.cos(np.linspace(0, math.pi / 2, o)) ** 2
    return y


def ataque(x, lim=0.12, antes=0.0015):
    """Começa a amostra logo antes do primeiro pico: o som tem de sair junto com o clique."""
    i = np.argmax(np.abs(x) > lim * np.abs(x).max())
    return x[max(0, i - n_(antes)) :]


def tom(x, r):
    """Muda afinação e velocidade juntas; r > 1 fica mais agudo e curto."""
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)


def soma(*cam, dur=None):
    """Camadas: (sinal, início em s, ganho em dB)."""
    n = n_(dur) if dur else max(len(x) + n_(t) for x, t, _ in cam)
    y = np.zeros(n)
    for x, t, g in cam:
        i = n_(t)
        k = min(len(x), n - i)
        if k > 0:
            y[i : i + k] += x[:k] * db(g)
    return y


def norm(x, pico=-1.0):
    return x / (np.abs(x).max() + 1e-9) * db(pico)


def some(x, dur, curva=3.0):
    """Encerra o som em dur segundos, sem corte audível."""
    x = x[: n_(dur)]
    t = np.arange(len(x)) / max(1, n_(dur))
    return x * np.clip(1 - t**curva, 0, 1)


# ── filtros ──
def pa(x, f, o=2):
    return sosfilt(butter(o, f, 'hp', fs=SR, output='sos'), x)


def pb(x, f, o=2):
    return sosfilt(butter(o, f, 'lp', fs=SR, output='sos'), x)


def faixa(x, a, b, o=2):
    return sosfilt(butter(o, [a, b], 'bp', fs=SR, output='sos'), x)


def sino_eq(x, f, g, q=1.0):
    """Filtro paramétrico: realce ou corte de g dB em volta de f."""
    A, w = 10 ** (g / 40), 2 * math.pi * f / SR
    al = math.sin(w) / (2 * q)
    c = -2 * math.cos(w)
    return lfilter([(1 + al * A), c, (1 - al * A)], [(1 + al / A), c, (1 - al / A)], x)


# ── dinâmica ──
def envelope(x, ata=0.0006, sol=0.05):
    a, s = math.exp(-1 / (ata * SR)), math.exp(-1 / (sol * SR))
    e = np.empty(len(x))
    v = 0.0
    for i, k in enumerate(np.abs(x)):
        v = k + (v - k) * (a if k > v else s)
        e[i] = v
    return e


def espreme(x, f=0.45, sol=0.05, teto=20):
    """Compressão para cima: aproxima a cauda do pico, que é o que dá corpo a um tiro gravado a seco."""
    x = x / (np.abs(x).max() + 1e-9)
    e = envelope(x, sol=sol)
    return x * np.minimum((e + 1e-4) ** -f, db(teto))


def satura(x, g=6.0):
    k = db(g)
    return np.tanh(x / (np.abs(x).max() + 1e-9) * k) / math.tanh(k)


# ── síntese física ──
def ruido(s):
    return rng.standard_normal(n_(s))


def grave(f0, f1, dec, dur=None, suja=1.6):
    """Onda de pressão da pólvora: seno que despenca de f0 a f1. A saturação leve a deixa audível em caixa pequena."""
    dur = dur or dec * 6
    t = np.arange(n_(dur)) / SR
    f = f1 + (f0 - f1) * np.exp(-t / (dec * 0.45))
    y = (
        np.sin(2 * math.pi * np.cumsum(f) / SR)
        * np.exp(-t / dec)
        * np.minimum(1, t / 0.0012)
        * np.clip((dur - t) / (0.3 * dur), 0, 1)
    )
    return np.tanh(y * suja) / math.tanh(suja)


def vapor(dur, ata=0.006, dec=None, a=1900, b=11500, gar=(2700, 4900), turb=0.45):
    """Jato de vapor: ruído de banda larga, duas ressonâncias da garganta da válvula e turbulência."""
    x = ruido(dur + 0.05)
    y = faixa(x, a, b) + sum(faixa(x, f * 0.92, f * 1.08) * 0.9 for f in gar)
    w = pb(ruido(dur + 0.05), 70)
    w /= np.abs(w).max() + 1e-9
    y *= 1 + turb * w
    y = y[: n_(dur)]
    t = np.arange(len(y)) / SR
    return norm(y * np.minimum(1, t / ata) * np.exp(-t / (dec or dur / 4)), 0)


SINO = [
    (0.5, 0.55, 1.6),
    (1, 0.9, 1.0),
    (1.19, 0.6, 0.85),
    (1.5, 0.32, 0.6),
    (2, 1.0, 0.7),
    (2.51, 0.34, 0.42),
    (2.66, 0.3, 0.4),
    (3.01, 0.4, 0.34),
    (4.1, 0.26, 0.22),
    (5.43, 0.16, 0.14),
    (6.8, 0.1, 0.09),
]
CHAPA = [
    (1, 1.0, 1.0),
    (1.61, 0.8, 0.8),
    (2.27, 0.7, 0.66),
    (3.36, 0.55, 0.5),
    (4.18, 0.5, 0.4),
    (5.55, 0.36, 0.3),
    (7.1, 0.25, 0.2),
]


def metal(f, dec, dur=None, modos=SINO, bate=0.0011, dureza=1.0):
    """Peça de metal batida: soma de modos inarmônicos, cada um em par levemente desafinado (o batimento do sino de verdade)."""
    dur = dur or dec * 5
    t = np.arange(n_(dur)) / SR
    y = np.zeros(len(t))
    for r, a, d in modos:
        if f * r > 17000:
            continue
        e = np.exp(-t / (dec * d)) * a * (dureza if r > 2 else 1)
        for k in (-1, 1):
            y += (
                0.5
                * e
                * np.sin(2 * math.pi * f * r * (1 + k * bate * rng.uniform(0.6, 1.4)) * t + rng.uniform(0, 6.28))
            )
    y *= np.minimum(1, t / 0.0008) * np.clip((dur - t) / (0.25 * dur), 0, 1)
    return norm(y, 0)


def metais(f, dur, br=1.0, ata=0.05, sol=0.16, vib=0.0035):
    """Naipe de metais: três instrumentos, harmônicos que abrem com a força do sopro."""
    N = n_(dur + sol)
    t = np.arange(N) / SR
    y = np.zeros(N)
    for d in (-0.0024, 0.0003, 0.0027):
        at = ata * rng.uniform(0.8, 1.3)
        e = np.minimum(1, t / at) * (0.82 + 0.18 * np.exp(-t / 0.12)) * np.clip((dur + sol - t) / sol, 0, 1)
        v = (
            1
            + d
            + vib * np.sin(2 * math.pi * 5.3 * t + rng.uniform(0, 6)) * np.clip((t - 0.22) / 0.3, 0, 1)
            - 0.012 * np.exp(-t / 0.025)
        )
        fase = 2 * math.pi * np.cumsum(f * v) / SR
        for k in range(1, min(26, int(9500 / f)) + 1):
            y += e * k**-0.75 * np.exp(-(k - 1) / (0.5 + 7.5 * br * e)) * np.sin(k * fase + rng.uniform(0, 0.5))
    return norm(y, 0)


def timpano(f, dec=0.5):
    t = np.arange(n_(dec * 4)) / SR
    y = sum(
        a * np.exp(-t / (dec * d)) * np.sin(2 * math.pi * f * r * t * (1 + 0.02 * np.exp(-t / 0.03)))
        for r, a, d in ((1, 1, 1), (1.5, 0.6, 0.7), (1.98, 0.4, 0.5), (2.44, 0.25, 0.35))
    )
    return norm((y + pb(ruido(len(y) / SR), 500)[: len(y)] * np.exp(-t / 0.018) * 2.4) * np.clip(4 - t / dec, 0, 1), 0)


def eco(t60, dur, paredes, brilho=3600, atraso=0.008, abre=0.02):
    """Resposta de um lugar: reflexões das paredes e cauda difusa em que o agudo morre antes do grave. Estéreo."""
    N = n_(dur)
    L = 1024
    P = L // 4
    jan = np.hanning(L)
    f = np.fft.rfftfreq(L, 1 / SR)
    D = t60 / (1 + (f / brilho) ** 1.25)
    sai = []
    for lado in (0, 1):
        y = np.zeros(N + L)
        for i in range(0, N, P):
            X = np.fft.rfft(rng.standard_normal(L) * jan)
            y[i : i + L] += np.fft.irfft(X * np.exp(-6.91 * (i / SR) / np.maximum(D, 0.03)), L) * jan
        y = pa(y[:N], 90)
        t = np.arange(N) / SR
        y *= np.clip((t - atraso) / abre, 0, 1)
        y /= np.sqrt((y**2).sum())
        for ms, g, pan in paredes:
            k = np.zeros(900)
            k[0] = 1
            k = pb(k, 1200 + 5200 * math.exp(-ms / 45))
            i = n_(ms / 1000) + (7 if (pan > 0) == (lado == 0) else 0)
            y[i : i + 900] += k[: len(y[i : i + 900])] * g * (1 + (pan if lado else -pan) * 0.7) * 0.5
        sai.append(y)
    s = np.stack(sai, 1)
    s *= np.clip((dur - np.arange(N) / SR) / 0.12, 0, 1)[:, None]
    return s / np.abs(s).max() * 0.9


def ecoa(x, ir, mol=0.3, cauda=None):
    """Assa um pouco de eco dentro do próprio som (só no que toca longe ou é música)."""
    m = ir.mean(1) if ir.ndim > 1 else ir
    w = fftconvolve(x, m / np.sqrt((m**2).sum()))
    y = np.zeros(len(w))
    y[: len(x)] = x * (1 - mol * 0.4)
    y += w * mol
    return y[: n_(cauda)] if cauda else y


def costura(x, dur, xf=0.35):
    """Fecha um trecho em loop: o fim entra por baixo do começo, com a mesma energia."""
    n, k = n_(dur), n_(xf)
    while len(x) < n + k:
        x = np.concatenate(
            [
                x[:-k],
                x[-k:] * np.cos(np.linspace(0, math.pi / 2, k)) + x[:k] * np.sin(np.linspace(0, math.pi / 2, k)),
                x[k:],
            ]
        )
    y = x[:n].copy()
    r = np.linspace(0, math.pi / 2, k)
    y[:k] = x[:k] * np.sin(r) + x[n : n + k] * np.cos(r)
    return y


# ── medida de volume (ponderação K, ITU-R BS.1770) ──
def _k():
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = math.tan(math.pi * f0 / SR)
    Vh = db(G)
    Vb = Vh**0.4996667741545416
    a0 = 1 + K / Q + K * K
    b1 = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]
    a1 = [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    f0, Q = 38.13547087602444, 0.5003270373238773
    K = math.tan(math.pi * f0 / SR)
    d = 1 + K / Q + K * K
    return b1, a1, [1, -2, 1], [1, 2 * (K * K - 1) / d, (1 - K / Q + K * K) / d]


_K = _k()


def volume(x, jan=0.1):
    """Volume percebido: a janela de 100 ms mais alta, em dB."""
    y = np.concatenate([x, np.zeros(n_(jan))])
    y = lfilter(_K[2], _K[3], lfilter(_K[0], _K[1], y)) ** 2
    n = n_(jan)
    c = np.cumsum(np.concatenate([[0], y]))
    return 10 * math.log10(max((c[n:] - c[:-n]).max() / n, 1e-12)) - 0.691
