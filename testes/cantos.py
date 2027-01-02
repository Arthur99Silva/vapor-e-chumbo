# Vistas dos pontos do mapa que já deram problema: batentes da fundição, túneis, fachadas, becos, carruagens e engates.
from cenas import *

PONTOS = [
    ('batente', dict(at=[-10.4, 0, -10.2], look=[-0.75, 0.05])),
    ('tunel_o', dict(at=[-31, 0, 17], look=[1.38, 0.1])),
    ('tunel_l', dict(at=[33, 0, 20.5], look=[-1.3, 0.08])),
    ('fachada_no', dict(at=[-30, 0, -16.5], look=[0.12, 0.24])),
    ('fachada_o', dict(at=[-30, 0, -3], look=[1.5, 0.22])),
    ('fachada_so', dict(at=[-34, 0, 16], look=[3.0, 0.22])),
    ('beco_no', dict(at=[-34, 0, -24.6], look=[1.5, 0.05])),
    ('beco_se', dict(at=[35, 0, 24.9], look=[-1.56, 0.05])),
    ('carro_o', dict(at=[-28.6, 0, 14.4], look=[-1.0, -0.04])),
    ('carro_l', dict(at=[28.4, 0, 14.2], look=[0.95, -0.04])),
    ('engate', dict(at=[-3, 0, 14.9], look=[3.0, -0.08])),
    ('engate2', dict(at=[10, 0, 15.6], look=[3.05, 0.0])),
    ('ne', dict(at=[31, 0, -18], look=[-0.8, 0.2])),
    ('se', dict(at=[31, 0, 10], look=[-2.4, 0.2])),
]
if __name__ == '__main__':
    from PIL import Image

    q = sys.argv[1:]
    L = [p for p in PONTOS if not q or p[0] in q]
    asyncio.run(
        shots(
            [
                (
                    n,
                    dict(
                        o,
                        n=14,
                        pre="()=>{D.DEV.semArma=1;D.DEV.bots='fora';D.DEV.ajustaBots();D.DEV.semHud=1;D.DEV.classes()}",
                    ),
                )
                for n, o in L
            ],
            960,
            600,
        )
    )
    n = (len(L) + 1) // 2
    W = Image.new('RGB', (1920, 600 * n))
    for i, (k, _) in enumerate(L):
        W.paste(Image.open(f's_{k}.png').convert('RGB'), ((i % 2) * 960, (i // 2) * 600))
    W.save('cantos.png')
