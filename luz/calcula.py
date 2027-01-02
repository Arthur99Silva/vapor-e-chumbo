"""Recalcula a luz dos mapas: tira a geometria do jogo, traça os raios e grava as imagens em publico/.

    npm run luz                      só os mapas em que uma parede ou lâmpada mudou
    npm run luz -- campo-de-tiro     esse, mesmo que nada tenha mudado
    npm run luz -- --confere         não calcula; falha se algum mapa está com a luz velha
    npm run luz -- --raios 3         três vezes mais raios por ponto: menos grão, três vezes mais tempo

Precisa de g++ e do Chrome. Um mapa leva alguns minutos.
"""

import argparse
import asyncio
import os
import subprocess
import sys

from playwright.async_api import async_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import empacota  # noqa: E402
import exporta  # noqa: E402


def tracador():
    """Compila o traçador se o código dele mudou."""
    fonte, prog = AQUI + '/luz.cpp', AQUI + '/luz'
    if not os.path.exists(prog) or os.path.getmtime(prog) < os.path.getmtime(fonte):
        # sem -ffast-math: em alguns processadores ele gera valores inválidos
        subprocess.run(['g++', '-O3', '-march=native', '-pthread', fonte, '-o', prog], check=True)
    return prog


async def main(a):
    async with async_playwright() as pw:
        b, p = await exporta.abre(pw)
        mapas = await p.evaluate('Object.keys(D.MAPAS)')
        if errados := [m for m in a.mapas if m not in mapas]:
            sys.exit(f'não há mapa {errados[0]}. Há: {", ".join(mapas)}')
        if a.confere or not a.mapas:
            gravadas = empacota.dados.le('luz')
            velhos = [m for m, h in (await exporta.assinaturas(p)).items() if gravadas.get(m) != h]
            print('luz em dia' if not velhos else 'luz velha: ' + ', '.join(velhos), flush=True)
            if a.confere:
                return len(velhos) > 0
            a.mapas = velhos
        for m in a.mapas:
            await exporta.exporta(p, m, f'{AQUI}/saida/{m}')
        await b.close()
    for m in a.mapas:
        subprocess.run([tracador(), str(a.raios)], cwd=f'{AQUI}/saida/{m}', check=True)
        empacota.empacota(m, f'{AQUI}/saida/{m}')


if __name__ == '__main__':
    q = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    q.add_argument('mapas', nargs='*')
    q.add_argument('--raios', type=float, default=1)
    q.add_argument('--confere', action='store_true')
    sys.exit(asyncio.run(main(q.parse_args())))
