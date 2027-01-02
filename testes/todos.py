# Os testes que reprovam sozinhos, um por vez. É o que o GitHub roda a cada push.
#   python3 todos.py              todos            python3 todos.py contrato vazados      só alguns
import os
import subprocess
import sys
import time

AQUI = os.path.dirname(os.path.abspath(__file__))
TESTES = {
    'construido': [],  # o build abre e joga
    'contrato': [],  # armas: pivôs, mira alinhada, recarga completa
    'partidas': ['1'],  # uma partida inteira entre autômatos
    'passo_fixo': [],  # mesma partida e movimento liso em qualquer tela
    'mapas': [],  # cada mapa monta inteiro, com a luz em dia; ir e voltar não deixa sobra
    'pausa_e_revanche': [],
    'dev_teclado': [],
    'dev_abas': [],  # cada aba do menu dev, aberta pelo botão do menu
    'encontros': [],  # engrenagem dentro de peça, cano no ar
    'vazados': ['80'],  # superfície vista pelo avesso
}
OUTROS_MAPAS = {'campo-de-tiro': ['encontros', 'vazados']}  # os que olham o cenário rodam também nos outros mapas


def main(quais):
    falhas = []
    fila = [(nome, None) for nome in quais or TESTES]
    fila += [(nome, mapa) for mapa, L in OUTROS_MAPAS.items() for nome in L if not quais or nome in quais]
    for nome, mapa in fila:
        t = time.time()
        rotulo = f'{nome} ({mapa})' if mapa else nome
        print(f'── {rotulo}', flush=True)
        r = subprocess.run(
            [sys.executable, f'{AQUI}/{nome}.py', *TESTES.get(nome, [])],
            env={**os.environ, **({'MAPA': mapa} if mapa else {})},
        )
        print(f'── {rotulo}: {"ok" if not r.returncode else "FALHOU"} em {time.time() - t:.0f} s\n', flush=True)
        if r.returncode:
            falhas.append(rotulo)
    print('tudo passou' if not falhas else 'falharam: ' + ', '.join(falhas))
    return len(falhas) > 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
