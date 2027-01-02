# Faz a base de exemplo: uma carabina de blocos, de propósito fora do padrão do jogo (cano para +x, unidades grandes, materiais coloridos quaisquer), como vem um pacote low-poly.
#   python faz_base.py        escreve exemplo.glb e exemplo.blend nesta pasta
import bpy, os
from math import pi

AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'
bpy.ops.wm.read_factory_settings(use_empty=True)
MT = {}


def mat(n, c):
    m = MT[n] = bpy.data.materials.new(n)
    m.diffuse_color = (*c, 1)
    return m


mat('Dark', (0.1, 0.1, 0.4))
mat('Wood', (0.9, 0.2, 0.9))
mat('Accent', (0, 1, 0))


def poe(nome, m):
    o = bpy.context.object
    o.name = nome
    o.data.materials.append(MT[m])
    return o


def bloco(nome, m, c, t, ry=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=(0, ry, 0))
    bpy.context.object.scale = t
    return poe(nome, m)


def tubo(nome, m, c, r, l, n=12, eixo='x'):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=n, radius=r, depth=l, location=c, rotation=(0, pi / 2, 0) if eixo == 'x' else (pi / 2, 0, 0)
    )
    return poe(nome, m)


bloco('Receiver', 'Dark', (0, 0, 1.2), (3.2, 0.5, 0.8))
tubo('Barrel', 'Dark', (4.3, 0, 1.35), 0.16, 5.6)
bloco('Handguard', 'Wood', (3, 0, 1.15), (2.6, 0.52, 0.56))
bloco('Stock', 'Wood', (-2.9, 0, 0.95), (2.9, 0.42, 0.85), 0.12)
bloco('Grip', 'Wood', (-1.05, 0, 0.25), (0.5, 0.4, 1.3), 0.28)
bloco('Magazine', 'Accent', (0.75, 0, 0.1), (0.62, 0.34, 1.7), -0.1)
tubo('Bolt', 'Accent', (0.2, -0.42, 1.35), 0.11, 0.5, 10, 'y')
bloco('Trigger', 'Accent', (-0.45, 0, 0.62), (0.1, 0.12, 0.36))
bloco('Scope_Toy', 'Accent', (0, 0, 2.1), (1, 0.3, 0.4))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.wm.save_as_mainfile(filepath=AQUI + 'exemplo.blend', compress=True)
bpy.ops.export_scene.gltf(filepath=AQUI + 'exemplo.glb')
