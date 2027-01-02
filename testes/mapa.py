# O mapa que os testes de regras usam (testes/regras/mapa.json) é o do jogo? Falha se as colisões, os barris ou as válvulas mudaram.
#   python3 mapa.py            confere            python3 mapa.py grava      escreve o novo, depois de mexer no cenário
from base import *

ARQUIVO = L + '/regras/mapa.json'
LE = """()=>{const {COL,barrels,VALV}=D; return {
 col:COL.map(({off,...c})=>c),
 barris:barrels.map(b=>[b.x,b.y,b.z,COL.indexOf(b.c)]),
 valvulas:VALV.map(({t,pr,...v})=>v)}}"""


async def main():
    make()
    async with async_playwright() as pw:
        b, p = await page(pw, 640, 360)
        novo = await p.evaluate(LE)
        await b.close()
    if 'grava' in sys.argv:
        linhas = lambda k: f'"{k}": [\n' + ',\n'.join(json.dumps(x, separators=(',', ':')) for x in novo[k]) + '\n]'
        with open(ARQUIVO, 'w', encoding='utf-8') as f:
            f.write('{' + ',\n'.join(linhas(k) for k in novo) + '}\n')
        return print('gravado:', {k: len(v) for k, v in novo.items()})
    with open(ARQUIVO, encoding='utf-8') as f:
        velho = json.load(f)
    for k in novo:
        n = sum(a != b for a, b in zip(novo[k], velho[k])) + abs(len(novo[k]) - len(velho[k]))
        print(f'{k}: {len(novo[k])}, {n} diferentes')
        if n:
            erro('FALHA', f'{k} mudou: rode python3 testes/mapa.py grava')


asyncio.run(main())
