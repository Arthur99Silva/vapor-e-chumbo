# Procura faces de materiais diferentes no mesmo plano (as que piscam ao andar) entre todas as caixas do mapa.
from base import *


def troca(a, b):
    p = L + '/saida/test.html'
    s = open(p).read()
    assert s.count(a) == 1, a
    open(p, 'w').write(s.replace(a, b))


async def main():
    make()
    troca(
        "const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, T = TILE[m];",
        "(window.__B||(window.__B=[])).push(['tb '+m,x0,y0,z0,x1,y1,z1]); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, T = TILE[m];",
    )
    troca(
        "box(w, h, d, s, x, y, z, rx, ry, rz) {",
        "box(w, h, d, s, x, y, z, rx, ry, rz) { if (!rx&&!ry&&!rz&&this.st.length===0&&typeof x==='number') (window.__B||(window.__B=[])).push(['box '+(Array.isArray(s)?s[0].toString(16):s),x-w/2,y-h/2,z-d/2,x+w/2,y+h/2,z+d/2]);",
    )
    async with async_playwright() as pw:
        b, p = await page(pw, 320, 200)
        B = await p.evaluate("window.__B")
        await b.close()
    n = 0
    print(len(B), 'caixas')
    B = [q for q in B if max(abs(q[1]), abs(q[4])) < 49 and max(abs(q[3]), abs(q[6])) < 35]
    for i, a in enumerate(B):
        for c in B[i + 1 :]:
            if a[0] == c[0]:
                continue
            for ax in range(3):
                for lado in (1, 4):
                    if abs(a[lado + ax] - c[lado + ax]) > 0.003:
                        continue
                    o = [k for k in range(3) if k != ax]
                    l = [min(a[4 + k], c[4 + k]) - max(a[1 + k], c[1 + k]) for k in o]
                    if min(l) > 0.03 and l[0] * l[1] > 0.02 and not (ax == 1 and lado == 1 and a[2] < 0.03):
                        n += 1
                        print(
                            'xyz'[ax],
                            'max' if lado == 4 else 'min',
                            a[0],
                            [round(v, 2) for v in a[1:]],
                            c[0],
                            [round(v, 2) for v in c[1:]],
                            'area',
                            round(l[0] * l[1], 2),
                        )
    print(n, 'pares')


asyncio.run(main())
