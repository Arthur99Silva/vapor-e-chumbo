# Contrato de pivôs das armas, o mesmo de src/armas/ficha.js: quais existem, em que pivô cada malha fica e a hierarquia de Empties pivot_* no Blender.
# Uma arma aqui é o que grava.py anota ou o que importa.py monta: {p: {malha: operações}, piv: {pivô: {em: [x, y, z], ...}}}.
import numpy as np

OBRIGA = 'root muzzle iron_sight mag bolt trigger eject hand_R hand_L'.split()
EXTRA = 'coil gauge rail hinge breech hammer'.split()
PECAS = dict(
    body='root',
    iron='root',
    bolt='bolt',
    spin='coil',
    gat='trigger',
    cano='hinge',
    culatra='breech',
    cao='hammer',
    mag='mag',
    bala='mag',
)  # malha -> pivô que a move


def confere(piv):
    """lista o que falta ou está errado; vazia quando o contrato está cumprido"""
    R = [f'{k} falta' for k in OBRIGA if k not in piv] + [
        f'{k} não existe no contrato' for k in piv if k not in OBRIGA + EXTRA
    ]
    for k, v in piv.items():
        e = v.get('em')
        if e is None or len(e) != 3 or not np.isfinite(np.array(e, float)).all():
            R.append(f'{k} sem posição válida')
    if 'mag' in piv and 'pega' not in piv['mag']:
        R.append('mag sem pega (onde a mão o segura)')
    if 'iron_sight' in piv and not piv['iron_sight'].get('recuo'):
        R.append('iron_sight sem recuo (distância do olho)')
    return R


def em(d, pivo):
    return np.array(d['piv'][pivo]['em'], float)


def onde(d, malha):
    return em(d, PECAS[malha])  # origem da malha, em coordenadas da arma


def nos(d, so=None):
    """cria os Empties pivot_* na cena, com a mesma hierarquia do jogo: tudo sob pivot_root; boca e ejeção sob a dobradiça, quando há"""
    import bpy

    N = {}
    for k in d['piv']:
        o = N[k] = bpy.data.objects.new('pivot_' + k, None)
        o.empty_display_type = 'ARROWS'
        o.empty_display_size = 0.02
        bpy.context.scene.collection.objects.link(o)
    for k, o in N.items():
        if k == 'root':
            continue
        pai = 'hinge' if 'hinge' in N and k in ('muzzle', 'eject') else 'root'
        o.parent = N[pai]
        o.location = em(d, k) - em(d, pai)
    return N
