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
    'mapa': [],  # as colisões dos testes de regras são as do jogo
    'pausa_e_revanche': [],
    'dev_teclado': [],
    'dev_abas': [],  # cada aba do menu dev, aberta pelo botão do menu
    'encontros': [],  # engrenagem dentro de peça, cano no ar
    'vazados': ['80'],  # superfície vista pelo avesso
}


def main(quais):
    falhas = []
    for nome in quais or TESTES:
        t = time.time()
        print(f'── {nome}', flush=True)
        r = subprocess.run([sys.executable, f'{AQUI}/{nome}.py', *TESTES.get(nome, [])])
        print(f'── {nome}: {"ok" if not r.returncode else "FALHOU"} em {time.time() - t:.0f} s\n', flush=True)
        if r.returncode:
            falhas.append(nome)
    print('tudo passou' if not falhas else 'falharam: ' + ', '.join(falhas))
    return len(falhas) > 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
