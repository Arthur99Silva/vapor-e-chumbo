from cenas import *

G = [
    'rifle',
    'pregos',
    'smg',
    'vespa',
    'bacamarte',
    'bomba',
    'agulha',
    'alavanca',
    'gatling',
    'lewis',
    'arco',
    'magneto',
]
asyncio.run(
    shots(
        [('g%d' % i, dict(at=[-24, 0, 14.8], look=[-1.62, 0.02], n=30, wid=w)) for i, w in enumerate(G)], w=900, h=506
    )
)
from PIL import Image

im = Image.new('RGB', (1800, 1350))
for i in range(12):
    im.paste(
        Image.open(f's_g{i}.png').convert('RGB').crop((330, 160, 900, 506)).resize((600, 364)).crop((0, 27, 600, 364)),
        ((i % 3) * 600, (i // 3) * 337),
    )
im.save('g.png')
