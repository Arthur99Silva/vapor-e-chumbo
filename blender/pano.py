# Roupas: partem da malha auxiliar justa ao corpo e caem com simulação de tecido.
from cena import *
from humano import *


def sub(verts, faces, mapa=False):
    u = np.unique(np.concatenate([np.asarray(f) for f in faces]))
    m = {a: i for i, a in enumerate(u)}
    return verts[u], [tuple(m[i] for i in f) for f in faces], u


def faces_de(g):
    _, _, F, _, G = base()
    return [F[i] for i in np.where(G == g)[0]]


def subdiv(v, f, n):
    m = bpy.data.meshes.new('t')
    m.from_pydata(v.tolist(), [], f)
    o = bpy.data.objects.new('t', m)
    bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('s', 'SUBSURF')
    s.levels = n
    s.render_levels = n
    s.boundary_smooth = 'PRESERVE_CORNERS'
    dg = bpy.context.evaluated_depsgraph_get()
    e = o.evaluated_get(dg).to_mesh()
    r = np.array([x.co for x in e.vertices]), [tuple(p.vertices) for p in e.polygons]
    bpy.data.objects.remove(o)
    return r


def normais(v, f):
    n = np.zeros_like(v)
    f4 = np.array([q if len(q) == 4 else (*q, q[2]) for q in f])
    a = np.cross(v[f4[:, 2]] - v[f4[:, 0]], v[f4[:, 3]] - v[f4[:, 1]])
    for k in range(4):
        np.add.at(n, f4[:, k], a)
    return norm(n)


def alisa(v, f, it, k=0.5, fixo=None):
    E = np.unique(np.sort(np.array([(q[i], q[(i + 1) % len(q)]) for q in f for i in range(len(q))]), 1), axis=0)
    d = np.zeros(len(v))
    np.add.at(d, E[:, 0], 1)
    np.add.at(d, E[:, 1], 1)
    for _ in range(it):
        s = np.zeros_like(v)
        np.add.at(s, E[:, 0], v[E[:, 1]])
        np.add.at(s, E[:, 1], v[E[:, 0]])
        w = s / np.maximum(d, 1)[:, None]
        o = v + (w - v) * k
        if fixo is not None:
            o[fixo] = v[fixo]
        v = o
    return v


def simula(
    v,
    f,
    pino,
    corpo,
    frames=45,
    sobra=0,
    massa=0.35,
    dobra=8,
    rig=25,
    nome='roupa',
    grav=9.8,
    infl=0,
    dist=0.004,
    auto=False,
):
    """pino: 0..1 por vértice; corpo: (v,f) de colisão; sobra: folga do tecido"""
    s = bpy.context.scene
    s.gravity = (0, -grav, 0)
    s.frame_start = 1
    s.frame_end = frames
    cm = bpy.data.meshes.new('c')
    cm.from_pydata(corpo[0].tolist(), [], corpo[1])
    co = bpy.data.objects.new('c', cm)
    s.collection.objects.link(co)
    k = co.modifiers.new('k', 'COLLISION')
    co.collision.thickness_outer = 0.003
    co.collision.cloth_friction = 12
    m = bpy.data.meshes.new(nome)
    m.from_pydata(v.tolist(), [], f)
    o = bpy.data.objects.new(nome, m)
    s.collection.objects.link(o)
    g = o.vertex_groups.new(name='pino')
    for w in np.unique(np.round(pino, 2)):
        if w > 0:
            g.add([int(i) for i in np.where(np.round(pino, 2) == w)[0]], float(w), 'REPLACE')
    c = o.modifiers.new('c', 'CLOTH')
    q = c.settings
    q.quality = 6
    q.mass = massa
    q.tension_stiffness = rig
    q.compression_stiffness = rig
    q.shear_stiffness = rig * 0.4
    q.bending_stiffness = dobra
    q.tension_damping = 8
    q.compression_damping = 8
    q.shear_damping = 8
    q.bending_damping = 0.8
    q.air_damping = 2
    q.shrink_min = -sobra
    q.vertex_group_mass = 'pino'
    q.pin_stiffness = 1
    if infl:
        q.use_pressure = True
        q.uniform_pressure_force = infl
    cs = c.collision_settings
    cs.use_collision = True
    cs.distance_min = dist
    cs.collision_quality = 3
    cs.use_self_collision = auto
    cs.self_distance_min = 0.004
    for i in range(1, frames + 1):
        s.frame_set(i)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    r = np.array([x.co for x in e.vertices])
    bpy.data.objects.remove(o)
    bpy.data.objects.remove(co)
    s.frame_set(1)
    return r
