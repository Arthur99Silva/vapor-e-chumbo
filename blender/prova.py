# Prova rápida: assa só alguns módulos em baixa resolução e fotografa a malha do jogo com a textura. Uso: prova.py [-s] cab_pith cab_top ...
from assa import *

a = sys.argv[1:]
px = 1024
quais = [x for x in a if not x.startswith('-')]
limpa()
M.clear()
m_saidas.clear()
kit.KL = 0.72
mods, marcos = monta_mods(quais)
LO = {n: lo_obj(n, p, ORC[n]) for n, p in mods.items()}
for n, o in LO.items():
    suaviza(o)
    uv([o], ESC, None, 0.003, cls=mods)
    m1 = {n: mods[n]}
    HI, SE = pares(m1, {n: o}, confere(m1, marcos, {n: o}))
    bake(
        HI, SE, 'prova_' + n, px, px, ('cor', 'orm', 'masc', 'normal', 'ao'), dict(cor=2, orm=1, masc=1, normal=2, ao=6)
    )
    for x in HI[0][0] + HI[0][1] + SE:
        bpy.data.objects.remove(x)
    T = {
        k: np.load(OUT + f'prova_{n}_{k}.npy').astype(np.float32)[::-1] for k in ('cor', 'orm', 'normal', 'ao', 'masc')
    }
    ruim = (T['normal'][..., 2] < 0.56) | (np.abs(T['normal'] - 0.5).sum(-1) < 0.02)
    T['normal'][ruim] = (0.5, 0.5, 1)
    T['cor'] = T['cor'] * (0.35 + 0.65 * T['ao'][..., :1])
    T['cor'][..., :] = np.where(T['masc'][..., :1] > 0.5, T['cor'] * np.array([0.75, 0.1, 0.07]), T['cor'])
    m = bpy.data.materials.new('pv')
    m.use_nodes = True
    t = m.node_tree
    b = t.nodes['Principled BSDF']

    def im(k):
        i = bpy.data.images.new(k, px, px, float_buffer=True)
        i.colorspace_settings.name = 'Non-Color'
        q = np.ones((px, px, 4), np.float32)
        q[..., :3] = T[k]
        i.pixels.foreach_set(q.ravel())
        d = t.nodes.new('ShaderNodeTexImage')
        d.image = i
        return d.outputs[0]

    t.links.new(im('cor'), b.inputs['Base Color'])
    s_ = t.nodes.new('ShaderNodeSeparateColor')
    t.links.new(im('orm'), s_.inputs[0])
    t.links.new(s_.outputs[1], b.inputs['Roughness'])
    t.links.new(s_.outputs[2], b.inputs['Metallic'])
    nm = t.nodes.new('ShaderNodeNormalMap')
    t.links.new(im('normal'), nm.inputs['Color'])
    t.links.new(nm.outputs[0], b.inputs['Normal'])
    o.data.materials.clear()
    o.data.materials.append(m)
    for q in LO.values():
        q.hide_render = q is not o
        q.location = (0, 0, 0)
    for l in [q for q in bpy.data.objects if q.type == 'LIGHT']:
        bpy.data.objects.remove(l)
    luzes(0.55)
    C = np.array([0, 1.62, 0]) if n.startswith('cab') else np.array([0, 1.30, 0])
    r = 1.0 if n.startswith('cab') else 2.0
    for l in [q for q in bpy.data.objects if q.type == 'LIGHT']:
        d = V(*l.location) - V(0, 1.1, 0)
        l.location = C + d * 0.42
        olha(l, l.location, C)
        l.data.energy *= 0.2
        l.data.size *= 0.5
    fs = []
    for i, (x, z, y) in enumerate([(-0.38, -0.93, 0.04), (0.62, -0.80, 0.02), (-1.0, -0.1, 0.02), (0.5, 0.9, 0.1)]):
        f = OUT + f'pv_{n}{i}.png'
        foto(f, tuple(C + V(x, y, z) * r * 1.05), tuple(C + V(0, -0.0, -0.03)), w=430, h=520, lente=78, spp=20)
        fs.append(f)
    if n.startswith('cab'):
        f = OUT + 'pv_x.png'
        foto(f, tuple(C + V(-0.18, 0.01, -1.0)), tuple(C + V(-0.004, -0.03, -0.10)), w=430, h=520, lente=235, spp=24)
        fs.append(f)
    if n == 'tronco':
        f = OUT + 'pv_t.png'
        foto(f, tuple(C + V(-0.5, 0.45, -1.4)), tuple(C + V(0, 0.12, -0.05)), w=430, h=520, lente=120, spp=24)
        fs.append(f)
    import subprocess

    subprocess.run(
        [
            'python3',
            '-c',
            "import sys;from PIL import Image as M;I=[M.open(f).convert('RGB') for f in sys.argv[2:]];J=M.new('RGB',(430*len(I),520));[J.paste(q,(430*i,0)) for i,q in enumerate(I)];J.save(sys.argv[1])",
            OUT + f'pv_{n}.png',
            *fs,
        ]
    )
    log('prova', n)
