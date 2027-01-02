# Lê e grava as tabelas de src/dados/*.json, que o jogo importa e os scripts de blender/, luz/ e sons/ escrevem.
# Uma entrada por linha e listas inteiras na mesma linha, para o diff mostrar só o que mudou.
import json
import os

PASTA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'dados')


def _inteiros(v):
    # 1.0 vira 1, como o JavaScript escreve
    if isinstance(v, list):
        return [_inteiros(x) for x in v]
    return int(v) if isinstance(v, float) and v.is_integer() else v


def _texto(v, recuo=''):
    if isinstance(v, dict) and v:
        dentro = recuo + '  '
        linhas = [f'{dentro}{json.dumps(k, ensure_ascii=False)}: {_texto(x, dentro)}' for k, x in v.items()]
        return '{\n' + ',\n'.join(linhas) + '\n' + recuo + '}'
    return json.dumps(_inteiros(v), ensure_ascii=False)


def le(nome):
    with open(os.path.join(PASTA, nome + '.json'), encoding='utf-8') as f:
        return json.load(f)


def grava(nome, dados):
    with open(os.path.join(PASTA, nome + '.json'), 'w', encoding='utf-8') as f:
        f.write(_texto(dados) + '\n')


def troca(nome, **campos):
    """Troca só os campos passados e mantém o resto da tabela."""
    dados = le(nome)
    dados.update(campos)
    grava(nome, dados)
