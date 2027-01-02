# Renderização de conferência com Cycles, câmera em y para cima.
import bpy, numpy as np, math
from mathutils import Vector, Matrix


def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def malha(nome, v, f, uv=None, mat=None, liso=True):
    m = bpy.data.meshes.new(nome)
    m.from_pydata([tuple(x) for x in v], [], [tuple(int(i) for i in q) for q in f])
    m.update()
    if uv is not None:
        l = m.uv_layers.new(name='UV')
        l.data.foreach_set('uv', np.asarray(uv, np.float32).ravel())
    if liso:
        m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    o = bpy.data.objects.new(nome, m)
    bpy.context.scene.collection.objects.link(o)
    if mat:
        m.materials.append(mat)
    return o


def olha(c, pos, alvo, up=(0, 1, 0)):
    f = (Vector(alvo) - Vector(pos)).normalized()
    r = f.cross(Vector(up)).normalized()
    u = r.cross(f)
    c.matrix_world = Matrix(
        ((r.x, u.x, -f.x, pos[0]), (r.y, u.y, -f.y, pos[1]), (r.z, u.z, -f.z, pos[2]), (0, 0, 0, 1))
    )


def luzes(k=1):
    s = bpy.context.scene
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    b = w.node_tree.nodes['Background']
    b.inputs[0].default_value = (0.5, 0.55, 0.62, 1)
    b.inputs[1].default_value = 0.7 * k
    for p, e, c, t in (
        ((-2.5, 3.2, -3), 260 * k, (1, 0.82, 0.6), 1.2),
        ((3, 2, -1.5), 90 * k, (0.6, 0.75, 1), 2),
        ((1.5, 3, 3), 200 * k, (1, 0.75, 0.45), 1),
    ):
        l = bpy.data.lights.new('l', 'AREA')
        l.energy = e
        l.color = c
        l.size = t
        o = bpy.data.objects.new('l', l)
        s.collection.objects.link(o)
        olha(o, p, (0, 1.1, 0))


def foto(arq, pos, alvo, w=700, h=900, lente=50, spp=40):
    s = bpy.context.scene
    c = bpy.data.cameras.new('c')
    c.lens = lente
    o = bpy.data.objects.new('c', c)
    s.collection.objects.link(o)
    olha(o, pos, alvo)
    s.camera = o
    s.render.engine = 'CYCLES'
    s.cycles.samples = spp
    s.cycles.use_denoising = True
    s.cycles.device = 'CPU'
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.filepath = arq
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.cycles.max_bounces = 4
    bpy.ops.render.render(write_still=True)
