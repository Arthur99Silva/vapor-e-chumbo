# Materiais procedurais no Blender, com saída de cor, aspereza, metal e máscara (cor do time, brilho) para assar.
import bpy

ESC = 1.0  # armas de perto usam grão mais fino


class N:
    def __init__(s, m):
        s.t = m.node_tree
        s.n = s.t.nodes
        s.l = s.t.links

    def no(s, tp, **k):
        n = s.n.new(tp)
        for a, b in k.items():
            setattr(n, a, b)
        return n

    def liga(s, a, b):
        s.l.new(a, b)

    def val(s, x, sk):
        if hasattr(x, 'is_output'):
            s.liga(x, sk)
        else:
            sk.default_value = x if not isinstance(x, tuple) or len(x) == 4 or sk.type == 'VECTOR' else (*x, 1)

    def mat(s, op, a, b=0, c=0, cl=False):
        n = s.no('ShaderNodeMath', operation=op, use_clamp=cl)
        s.val(a, n.inputs[0])
        s.val(b, n.inputs[1])
        s.val(c, n.inputs[2])
        return n.outputs[0]

    def mix(s, f, a, b, modo='MIX'):
        n = s.no('ShaderNodeMix', data_type='RGBA', blend_type=modo)
        s.val(f, n.inputs[0])
        s.val(a, n.inputs[6])
        s.val(b, n.inputs[7])
        return n.outputs[2]

    def coord(s):
        if not hasattr(s, '_c'):
            s._c = s.no('ShaderNodeTexCoord').outputs['Object']
        return s._c

    def escala(s, x, y, z):
        n = s.no('ShaderNodeMapping')
        s.liga(s.coord(), n.inputs[0])
        n.inputs['Scale'].default_value = (x * ESC, y * ESC, z * ESC)
        return n.outputs[0]

    def ruido(s, e, det=4, ru=0.55, v=None, dist=0):
        n = s.no('ShaderNodeTexNoise')
        s.liga(v or s.coord(), n.inputs['Vector'])
        n.inputs['Scale'].default_value = e * (ESC if v is None else 1)
        n.inputs['Detail'].default_value = det
        n.inputs['Roughness'].default_value = ru
        n.inputs['Distortion'].default_value = dist
        return n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0]

    def voro(s, e, f='F1', v=None):
        n = s.no('ShaderNodeTexVoronoi', feature=f)
        s.liga(v or s.coord(), n.inputs['Vector'])
        n.inputs['Scale'].default_value = e * (ESC if v is None else 1)
        return n.outputs['Distance']

    def faixa(s, x, a, b, c=0, d=1):
        n = s.no('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP')
        s.val(x, n.inputs[0])
        for i, q in enumerate((a, b, c, d)):
            n.inputs[i + 1].default_value = q
        return n.outputs[0]

    def ao(s, d=0.02, am=8):
        n = s.no('ShaderNodeAmbientOcclusion', samples=am)
        n.inputs['Distance'].default_value = d / ESC
        return n.outputs['AO']

    def quina(s, r=0.0016):
        g = s.no('ShaderNodeNewGeometry')
        b = s.no('ShaderNodeBevel', samples=4)
        b.inputs['Radius'].default_value = r / ESC
        d = s.no('ShaderNodeVectorMath', operation='DOT_PRODUCT')
        s.liga(b.outputs[0], d.inputs[0])
        s.liga(g.outputs['Normal'], d.inputs[1])
        return s.faixa(d.outputs['Value'], 0.995, 0.9)

    def bump(s, h, dist=0.001, f=1, ant=None):
        n = s.no('ShaderNodeBump')
        n.inputs['Strength'].default_value = f
        n.inputs['Distance'].default_value = dist / ESC
        s.val(h, n.inputs['Height'])
        if ant:
            s.liga(ant, n.inputs['Normal'])
        return n.outputs[0]


def metal(q, cor, ru, pat=(0.03, 0.025, 0.02), sujo=0.6, patina=None, quina=1.6, risco=1):
    s = q
    g = s.ruido(38, 5, 0.62)
    f = s.ruido(9, 3)
    ao = s.ao(0.014)
    ed = s.mat('MULTIPLY', s.quina(), s.faixa(g, 0.3, 0.55))
    fo = s.mat('MULTIPLY', s.faixa(ao, 0.92, 0.35), s.faixa(g, 0.2, 0.6), cl=True)
    fo = s.mat('MULTIPLY', fo, sujo)
    c = s.mix(s.faixa(f, 0.3, 0.7), tuple(x * 0.8 for x in cor), tuple(min(1, x * 1.1) for x in cor))
    if patina:
        c = s.mix(s.mat('MULTIPLY', s.faixa(s.ruido(16, 6, 0.65), 0.52, 0.68), patina[1]), c, patina[0])
    c = s.mix(fo, c, pat)
    c = s.mix(s.mat('MULTIPLY', ed, 0.8), c, tuple(min(1, x * quina + 0.02) for x in cor))
    ri = s.ruido(1, 3, 0.6, s.escala(420, 34, 420))
    r = s.mat('ADD', ru, s.mat('MULTIPLY', s.mat('SUBTRACT', g, 0.5), 0.34))
    r = s.mat('ADD', r, s.mat('MULTIPLY', fo, 0.35))
    r = s.mat('SUBTRACT', r, s.mat('MULTIPLY', ed, 0.12), cl=True)
    m = s.mat('SUBTRACT', 1, s.mat('MULTIPLY', fo, 0.75))
    n = s.bump(s.mat('ADD', s.mat('MULTIPLY', ri, 0.5 * risco), s.mat('MULTIPLY', s.ruido(300, 2), 0.5)), 0.00025, 0.55)
    return c, r, m, n, (0, 0, 0)


def couro(q, cor, ru=0.62, claro=2.1):
    s = q
    g = s.ruido(24, 5, 0.6)
    v = s.voro(420)
    v2 = s.ruido(60, 6, 0.7, dist=0.6)
    ao = s.ao(0.018)
    ed = s.mat('MULTIPLY', s.quina(0.003), s.faixa(g, 0.35, 0.6))
    c = s.mix(s.faixa(g, 0.3, 0.7), tuple(x * 0.62 for x in cor), tuple(x * 1.25 for x in cor))
    c = s.mix(s.faixa(v2, 0.5, 0.72, 0, 0.5), c, tuple(x * 0.45 for x in cor))
    c = s.mix(s.faixa(ao, 0.9, 0.3, 0, 0.75), c, tuple(x * 0.25 for x in cor))
    c = s.mix(s.mat('MULTIPLY', ed, 0.7), c, tuple(min(1, x * claro + 0.03) for x in cor))
    r = s.mat('ADD', ru, s.mat('MULTIPLY', s.mat('SUBTRACT', g, 0.5), 0.4), cl=True)
    n = s.bump(s.mat('ADD', s.mat('MULTIPLY', v, 0.6), s.faixa(v2, 0.4, 0.6)), 0.0006, 0.7)
    return c, r, 0, n, (0, 0, 0)


def pano(q, cor, time=0, trama=560, ru=0.92, desb=0.5):
    s = q
    g = s.ruido(14, 6, 0.65)
    fi = s.ruido(260, 3)
    ao = s.ao(0.03)
    w = s.no('ShaderNodeTexWave', wave_type='BANDS', bands_direction='DIAGONAL')
    s.liga(s.coord(), w.inputs[0])
    w.inputs['Scale'].default_value = trama * 0.32
    w.inputs['Distortion'].default_value = 1.2
    w.inputs['Detail'].default_value = 1
    ed = s.quina(0.004)
    c = s.mix(s.faixa(g, 0.3, 0.72), tuple(x * 0.7 for x in cor), tuple(x * 1.22 for x in cor))
    c = s.mix(s.mat('MULTIPLY', fi, 0.35), c, tuple(x * 0.6 for x in cor))
    c = s.mix(s.faixa(ao, 0.92, 0.3, 0, 0.7), c, tuple(x * 0.3 for x in cor))
    c = s.mix(s.mat('MULTIPLY', ed, desb * 0.6), c, tuple(min(1, x * 1.6 + 0.03) for x in cor))
    n = s.bump(
        s.mat(
            'ADD',
            s.mat('MULTIPLY', w.outputs['Fac'] if 'Fac' in w.outputs else w.outputs[1], 0.10),
            s.mat('MULTIPLY', fi, 0.9),
        ),
        0.0007,
        0.6,
    )
    return c, ru, 0, n, (time, 0, 0)


def liso(q, cor, ru, me=0, brilho=0, time=0):
    s = q
    g = s.ruido(30, 4)
    return (
        s.mix(s.faixa(g, 0.3, 0.7), tuple(x * 0.88 for x in cor), cor),
        s.mat('ADD', ru, s.mat('MULTIPLY', s.mat('SUBTRACT', g, 0.5), 0.2)),
        me,
        None,
        (time, brilho, 0),
    )


def pele(q, cor):
    """cor da pele com vermelhidão, poros, sardas e sujeira. Atributo 'pele' (r: rubor, g: barba, b: sujeira)"""
    s = q
    a = s.no('ShaderNodeAttribute', attribute_name='pele')
    sp = s.no('ShaderNodeSeparateColor')
    s.liga(a.outputs['Color'], sp.inputs[0])
    R, G, B = sp.outputs[0], sp.outputs[1], sp.outputs[2]
    g = s.ruido(28, 6, 0.62)
    f = s.ruido(170, 4, 0.6)
    ao = s.ao(0.012, 12)
    c = s.mix(s.faixa(g, 0.3, 0.7), tuple(x * 0.86 for x in cor), tuple(min(1, x * 1.1) for x in cor))
    c = s.mix(s.mat('MULTIPLY', R, 0.6), c, (cor[0] * 1.02, cor[1] * 0.56, cor[2] * 0.52))
    c = s.mix(s.mat('MULTIPLY', s.faixa(f, 0.6, 0.74), 0.28), c, (cor[0] * 0.62, cor[1] * 0.42, cor[2] * 0.34))
    c = s.mix(
        s.mat('MULTIPLY', G, s.faixa(s.ruido(1300, 2), 0.38, 0.62, 0.25, 1)),
        c,
        (cor[0] * 0.26, cor[1] * 0.22, cor[2] * 0.22),
    )
    c = s.mix(s.faixa(ao, 0.88, 0.3, 0, 0.6), c, (cor[0] * 0.5, cor[1] * 0.28, cor[2] * 0.22))
    c = s.mix(
        s.mat('MULTIPLY', s.faixa(s.ruido(20, 7, 0.7), 0.44, 0.66), s.mat('ADD', 0.12, s.mat('MULTIPLY', B, 0.75))),
        c,
        (0.035, 0.026, 0.02),
    )
    r = s.mat('ADD', 0.46, s.mat('MULTIPLY', g, 0.2))
    po = s.voro(1500)
    ru = s.ruido(90, 5, 0.7, dist=0.8)
    n = s.bump(s.mat('ADD', s.mat('MULTIPLY', po, 0.35), s.mat('MULTIPLY', ru, 0.8)), 0.00055, 0.55)
    return c, r, 0, n, (0, 0, 1)


def olho_(q):
    """branco do olho, mais escuro e rosado perto da pálpebra"""
    s = q
    a = s.ao(0.007, 16)
    g = s.ruido(140, 4, 0.7, dist=1.5)
    c = s.mix(s.faixa(a, 0.35, 0.95), (0.27, 0.13, 0.095), (0.70, 0.655, 0.60))
    return s.mix(s.mat('MULTIPLY', s.faixa(g, 0.58, 0.7), 0.3), c, (0.45, 0.12, 0.08)), 0.1, 0, None, (0, 0, 0)


def cabelo(q, cor):
    """bloco fosco: manchas largas de tom, vão entre as mechas mais escuro e frio, quina um pouco mais clara. Sem fios"""
    s = q
    g = s.ruido(24, 3, 0.5)
    c = s.mix(s.faixa(g, 0.3, 0.7), tuple(x * 0.84 for x in cor), tuple(min(1, x * 1.16) for x in cor))
    c = s.mix(s.faixa(s.ao(0.010), 0.92, 0.35, 0, 0.62), c, (cor[0] * 0.36, cor[1] * 0.38, cor[2] * 0.46))
    c = s.mix(s.mat('MULTIPLY', s.quina(0.0022), 0.38), c, tuple(min(1, x * 1.5 + 0.015) for x in cor))
    return c, 0.93, 0, None, (0, 0, 0)


def madeira(q, cor, ru=0.42):
    s = q
    f = s.ruido(1, 5, 0.6, s.escala(130, 9, 130), 1.2)
    g = s.ruido(16, 4)
    an = s.ruido(1, 2, 0.5, s.escala(34, 3.4, 34), 2.2)
    c = s.mix(s.faixa(an, 0.35, 0.65), tuple(x * 0.5 for x in cor), tuple(x * 1.35 for x in cor))
    c = s.mix(s.faixa(f, 0.45, 0.7, 0, 0.7), c, tuple(x * 0.3 for x in cor))
    c = s.mix(s.faixa(s.ao(0.015), 0.9, 0.3, 0, 0.8), c, tuple(x * 0.15 for x in cor))
    c = s.mix(s.mat('MULTIPLY', s.quina(0.002), 0.6), c, tuple(min(1, x * 1.9 + 0.03) for x in cor))
    n = s.bump(f, 0.0007, 0.6)
    return c, s.mat('ADD', ru, s.mat('MULTIPLY', s.mat('SUBTRACT', g, 0.5), 0.3)), 0, n, (0, 0, 0)


P = dict(
    latao=lambda q: metal(q, (0.62, 0.36, 0.10), 0.3, patina=((0.11, 0.105, 0.06), 0.55)),
    ouro=lambda q: metal(q, (0.8, 0.5, 0.15), 0.22, sujo=0.45),
    latao_v=lambda q: metal(q, (0.34, 0.2, 0.065), 0.42, sujo=0.85, patina=((0.06, 0.075, 0.05), 0.8)),
    cobre=lambda q: metal(q, (0.55, 0.2, 0.085), 0.3, patina=((0.07, 0.12, 0.09), 0.5)),
    aco=lambda q: metal(q, (0.42, 0.41, 0.39), 0.3, pat=(0.05, 0.032, 0.02)),
    gun=lambda q: metal(q, (0.085, 0.088, 0.095), 0.36, quina=3.2),
    ferro=lambda q: metal(q, (0.12, 0.115, 0.11), 0.5, pat=(0.06, 0.028, 0.012), sujo=0.9, quina=2.6),
    couro=lambda q: couro(q, (0.17, 0.075, 0.03)),
    couro_e=lambda q: couro(q, (0.05, 0.028, 0.018), 0.55),
    couro_v=lambda q: couro(q, (0.135, 0.030, 0.022), 0.5, 1.9),
    bronze=lambda q: metal(q, (0.125, 0.074, 0.040), 0.38, quina=3.4, sujo=0.7, patina=((0.05, 0.045, 0.032), 0.5)),
    couro_c=lambda q: couro(q, (0.3, 0.17, 0.085), 0.7, 1.5),
    time=lambda q: pano(q, (0.62, 0.62, 0.62), 1),
    pano=lambda q: pano(q, (0.42, 0.36, 0.27)),
    linho=lambda q: pano(q, (0.31, 0.265, 0.195), trama=800),
    calca=lambda q: pano(q, (0.105, 0.09, 0.075)),
    feltro=lambda q: pano(q, (0.028, 0.026, 0.026), trama=1200, ru=0.86),
    cortica=lambda q: pano(q, (0.40, 0.34, 0.23), trama=700),
    la=lambda q: pano(q, (0.36, 0.3, 0.2), trama=200),
    madeira=lambda q: madeira(q, (0.13, 0.052, 0.021)),
    borracha=lambda q: liso(q, (0.022, 0.021, 0.02), 0.72),
    fuligem=lambda q: liso(q, (0.012, 0.011, 0.01), 0.9),
    linha=lambda q: liso(q, (0.38, 0.29, 0.17), 0.8),
    esmalte=lambda q: liso(q, (0.72, 0.68, 0.56), 0.28),
    tinta=lambda q: liso(q, (0.02, 0.018, 0.016), 0.5),
    vermelho=lambda q: liso(q, (0.42, 0.03, 0.02), 0.4),
    brilho=lambda q: liso(q, (0.8, 0.8, 0.8), 0.2, 0, 1),
    fogo=lambda q: liso(q, (0.8, 0.8, 0.8), 0.2, 0, 0.5),
    vidro=lambda q: liso(q, (0.05, 0.07, 0.07), 0.06),
    olho=olho_,
    dente=lambda q: liso(q, (0.5, 0.42, 0.3), 0.35),
)
for i, c in enumerate(
    [
        (0.62, 0.36, 0.25),
        (0.38, 0.2, 0.12),
        (0.70, 0.46, 0.35),
        (0.16, 0.075, 0.042),
        (0.55, 0.33, 0.21),
        (0.66, 0.42, 0.31),
    ]
):
    P[f'pele{i}'] = (lambda c: lambda q: pele(q, c))(c)
for n, c in dict(
    cab_preto=(0.036, 0.027, 0.024),
    cab_cast=(0.085, 0.042, 0.020),
    cab_ruivo=(0.27, 0.085, 0.026),
    cab_gris=(0.245, 0.238, 0.232),
    cab_loiro=(0.3, 0.19, 0.085),
).items():
    for s_, k in (('', 1), ('+', 1.24), ('-', 0.76)):
        P[n + s_] = (lambda c: lambda q: cabelo(q, c))(tuple(min(0.8, x * k) for x in c))
for n, c in dict(iris_c=(0.13, 0.062, 0.022), iris_a=(0.085, 0.155, 0.22), iris_v=(0.085, 0.10, 0.045)).items():
    for s_, k in (('', 1), ('_c', 1.55), ('_e', 0.42)):
        P[n + s_] = (lambda c: lambda q: liso(q, c, 0.1))(tuple(min(0.8, x * k) for x in c))
P.update(
    pupila=lambda q: liso(q, (0.006, 0.005, 0.005), 0.06),
    cilio=lambda q: liso(q, (0.022, 0.013, 0.010), 0.6),
    brilho_o=lambda q: liso(q, (0.85, 0.85, 0.85), 0.05),
    couro_t=lambda q: couro(q, (0.085, 0.036, 0.017), 0.55, 1.9),
)


def quadric(q, cor):
    s = q
    c, r, m, n, k = madeira(q, cor)
    w = []
    for d in ((1, 1, 0), (1, -1, 0)):
        v = s.no('ShaderNodeVectorMath', operation='DOT_PRODUCT')
        s.liga(s.coord(), v.inputs[0])
        v.inputs[1].default_value = (0, d[0] * 0.7071, d[1] * 0.7071)
        w.append(s.mat('ABSOLUTE', s.mat('SINE', s.mat('MULTIPLY', v.outputs['Value'], 1500))))
    h = s.mat('MINIMUM', w[0], w[1])
    c = s.mix(s.faixa(h, 0.05, 0.5, 0.75, 0), c, tuple(x * 0.18 for x in cor))
    return c, s.mat('ADD', r, 0.08, cl=True), 0, s.bump(h, 0.0014, 0.9), k


def pintado(q, cor, ru=0.45, metalico=0):
    s = q
    c, r, m, n, k = metal(q, (0.3, 0.29, 0.27), 0.42, quina=1.5)
    g = s.ruido(26, 6, 0.7)
    ed = s.quina(0.0026)
    lasca = s.mat('MULTIPLY', ed, s.faixa(g, 0.38, 0.56), cl=True)
    lasca = s.mat('MAXIMUM', lasca, s.faixa(s.ruido(34, 7, 0.75), 0.72, 0.76))
    t = s.mix(s.faixa(s.ruido(9, 4), 0.3, 0.7), tuple(x * 0.8 for x in cor), tuple(x * 1.15 for x in cor))
    t = s.mix(s.faixa(s.ao(0.016), 0.9, 0.3, 0, 0.7), t, tuple(x * 0.25 for x in cor))
    return (
        s.mix(lasca, t, c),
        s.mix(lasca, (ru,) * 3, r) if False else s.mat('ADD', ru, s.mat('MULTIPLY', s.mat('SUBTRACT', g, 0.5), 0.3)),
        s.mat('MULTIPLY', lasca, 0.9),
        s.bump(s.mat('SUBTRACT', 1, lasca), 0.0004, 0.7),
        k,
    )


def luzc(q, cor):
    return cor, 0.35, 0, None, (0, 1, 0)


P.update(
    azulado=lambda q: metal(q, (0.066, 0.071, 0.082), 0.3, quina=4.4, pat=(0.05, 0.032, 0.018)),
    chumbo=lambda q: metal(q, (0.05, 0.05, 0.052), 0.42, quina=4),
    madeira_c=lambda q: madeira(q, (0.2, 0.1, 0.045)),
    madeira_e=lambda q: madeira(q, (0.05, 0.023, 0.012)),
    madeira_q=lambda q: quadric(q, (0.11, 0.045, 0.019)),
    oliva=lambda q: pintado(q, (0.085, 0.12, 0.055)),
    verde=lambda q: pintado(q, (0.03, 0.075, 0.055)),
    carmim=lambda q: pintado(q, (0.34, 0.022, 0.014)),
)
M = {}


def material(nome):
    if nome in M and M[nome].name in bpy.data.materials:
        return M[nome]
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    q = N(m)
    q.n.clear()
    c, r, me, n, mk = luzc(q, tuple(float(x) for x in nome[4:].split(','))) if nome.startswith('luz:') else P[nome](q)
    out = q.no('ShaderNodeOutputMaterial')
    b = q.no('ShaderNodeBsdfPrincipled')
    q.val(c, b.inputs['Base Color'])
    q.val(r, b.inputs['Roughness'])
    q.val(me, b.inputs['Metallic'])
    if n:
        q.liga(n, b.inputs['Normal'])
    if mk[1]:
        b.inputs['Emission Color'].default_value = (1, 0.5, 0.15, 1)
        b.inputs['Emission Strength'].default_value = 4 * mk[1]
    if nome.startswith('pele'):
        b.inputs['Subsurface Weight'].default_value = 0.12
        b.inputs['Subsurface Radius'].default_value = (0.012, 0.004, 0.002)
    q.liga(b.outputs[0], out.inputs[0])
    em = q.no('ShaderNodeEmission')
    cb = q.no('ShaderNodeCombineColor')
    q.val(float(mk[1]), cb.inputs[0])
    q.val(r, cb.inputs[1])
    q.val(me, cb.inputs[2])
    m['_'] = 1
    M[nome] = m
    m_saidas[nome] = (b, em, out, c, cb, mk, q)
    return m


m_saidas = {}


def passo(p):
    for nome, (b, em, out, c, cb, mk, q) in m_saidas.items():
        if p in ('normal', 'ver', 'ao'):
            q.liga(b.outputs[0], out.inputs[0])
            continue
        for l in list(em.inputs[0].links):
            q.t.links.remove(l)
        if p == 'cor':
            q.val(c, em.inputs[0])
        elif p == 'orm':
            q.liga(cb.outputs[0], em.inputs[0])
        elif p == 'masc':
            em.inputs[0].default_value = (*mk, 1)
        q.liga(em.outputs[0], out.inputs[0])
