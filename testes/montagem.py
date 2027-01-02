# análise de montagem: acha tudo o que está desencostado no cenário, nas máquinas e nas miras
#   BPY=/caminho/do/python-com-bpy python3 montagem.py            BPY é o Python que tem o módulo bpy do Blender (o mesmo de blender/armas.py)
# Anota cada peça na hora em que o jogo a desenha, com a linha do fonte, e mede o contato real entre elas, com tolerância de 1,2 cm. Mostra:
#   1. grupos que não tocam em nada ligado ao chão       2. modelos móveis e máquinas das séries soltos por dentro
#   3. miras que não apoiam na arma                      4. pontas de haste e de cano livres (muitas são de propósito: ferramenta, galho, chaminé)
# Os cartazes de papel aparecem no item 1 de propósito: ficam a 1,2 cm da parede para não piscar.
import sys, os, pickle, subprocess, tempfile
import numpy as np

if sys.argv[1:2] != ['conta']:
    from base import *
PK = sys.argv[2] if sys.argv[1:2] == ['conta'] else os.path.join(tempfile.gettempdir(), 'montagem.pkl')
COLA = """
{const X=Painter.prototype,Z=window.Z={p:[],fim:[],tb:[],np:0};Error.stackTraceLimit=14;
 const pil=()=>new Error().stack.split('\\n').slice(2).map(l=>{const m=l.match(/test\\.html:(\\d+):(\\d+)|(\\d+):(\\d+)\\)?$/);return m?[+(m[1]||m[3]),+(m[2]||m[4])]:null}).filter(x=>x);
 const A=X.add;X.add=function(g,s,...r){const o=A.call(this,g,s,...r);const q=this.g[this.g.length-1];if(this.__w===undefined)this.__w=Z.np++;Z.p.push({g:q,w:this.__w,s:pil()});return o};
 const fins=(P,t,a,b,r0,r1,M)=>{const n=Z.p.length-1,f=v=>V3(...v).applyMatrix4(P.m);a=a.map(f);b=b.map(f);Z.fim.push([n,t,r0,...a[0].toArray(),...a[1].toArray()],[n,t,r1,...b[0].toArray(),...b[1].toArray()])};
 const T=X.tube;X.tube=function(p,r,...k){const o=T.call(this,p,r,...k),n=p.length;fins(this,0,[p[0],p[1]],[p[n-1],p[n-2]],r,r);return o};
 const L=X.limb;X.limb=function(a,b,r1,r2,...k){const o=L.call(this,a,b,r1,r2,...k);fins(this,1,[a,b],[b,a],r1,r2);return o};
 const C=X.cyl;X.cyl=function(r1,r2,h,s,x=0,y=0,z=0,ax='y',...k){const o=C.call(this,r1,r2,h,s,x,y,z,ax,...k);if(h>4*Math.max(r1,r2)){const d=ax==='x'?[h/2,0,0]:ax==='z'?[0,0,h/2]:[0,h/2,0],a=[x-d[0],y-d[1],z-d[2]],b=[x+d[0],y+d[1],z+d[2]];fins(this,2,[a,b],[b,a],r2,r1)}return o};
 const B=X.build;X.build=function(){const g=B.call(this);g.userData.w=this.__w;return g};
 window.__tb=f=>function(m,x0,y0,z0,x1,y1,z1,...k){Z.tb.push([x0,y0,z0,x1,y1,z1,pil()]);return f(m,x0,y0,z0,x1,y1,z1,...k)};}
"""
JS = """async()=>{const S=D.scene;S.updateMatrixWorld(true);const T=[],H=[];const put=(g,M,o)=>{const p=g.attributes.position,x=g.index,n=x?x.count:p.count,a=new Float32Array(n*3),v=D.V3();for(let i=0;i<n;i++){v.fromBufferAttribute(p,x?x.getX(i):i);if(M)v.applyMatrix4(M);a[i*3]=v.x;a[i*3+1]=v.y;a[i*3+2]=v.z}T.push(a);H.push({...o,n:n/3})};
 const E=[];for(const t of [0,1]){const n0=S.children.length;new D.Sentinela(t,D.P,D.V3(200+t*9,0,200),0);new D.Zepelim(t);new D.Coruja(t);for(const o of S.children.slice(n0)){o.traverse(m=>{m.userData.ent=E.length});E.push(1)}} S.updateMatrixWorld(true); for(const k in D.GRAN)D.grenadeGeo(k);
 const OT=[];for(const id of [...D.PRIM,...D.SEC]){const d=D.montaGun(id),ms=D.SEC.includes(id)?['ferro']:D.MIRAS_DE[id];for(const m of ms){if(m==='ferro')continue;const q=D.optica(m);OT.push([id,m,d.piv.rail.em]);put(d.geo.body,null,{t:'corpoArma',w:id,i:m});const M=new (d.geo.body.boundingSphere.center.constructor)();const g=q.geo.clone();g.translate(0,d.piv.rail.em[0],d.piv.rail.em[1]);put(g,null,{t:'mira',w:id,i:m})}}
 const wp=D.prop.__w,wd=D.det.__w; Z.p.forEach((q,i)=>put(q.g,null,{t:'peca',w:q.w===wp?'prop':q.w===wd?'det':q.w,i,s:q.s}));
 const fora=new Set(); for(const a of D.A)a.man&&a.man.root.traverse(o=>fora.add(o)); const resto=[];
 S.traverse(m=>{if(!m.isMesh||fora.has(m))return; const w=m.geometry.userData.w; if(w===wp||w===wd)return; if(w===undefined){const b=(m.geometry.computeBoundingBox(),m.geometry.boundingBox);resto.push([m.type,m.material.type,m.geometry.type,m.geometry.attributes.position.count,m.userData.wb||'',m.count||1,b.min.toArray(),b.max.toArray(),m.position.toArray()]);return}
  if(m.isInstancedMesh){for(let i=0;i<m.count;i++){const M=m.matrix.clone();m.getMatrixAt(i,M);M.premultiply(m.matrixWorld);put(m.geometry,M,{t:'inst',w,i})}}else put(m.geometry,m.matrixWorld,{t:m.userData.ent!==undefined?'ent':'movel',w,i:m.userData.ent})});
 for(const c of D.cartL)H.push({t:'cartaz',c,n:0});
 let n=0;for(const a of T)n+=a.length;const q=new Float32Array(n);let k=0;for(const a of T){q.set(a,k);k+=a.length}for(let i=0;i<q.length;i+=6e7)await fetch('/dump/t'+(i/6e7),{method:'POST',body:q.slice(i,i+6e7)});
 return {H,fim:Z.fim,tb:Z.tb,resto,glows:D.glows,vents:D.vents,luzes:D.LUZES,juntas:D.juntas||[]}}"""


async def coleta():
    make()
    f = L + '/saida/test.html'
    h = open(f).read()
    a = '\nclass Painter {'
    i = h.index(a)
    j = h.index('\n}\n', i) + 3
    h = h[:j] + COLA.strip('\n') + '\n' + h[j:]
    i = h.index('\nfunction crate(')
    h = h[:i] + '\ntb = window.__tb(tb);' + h[i:]
    h = h.replace('window.D={', 'window.D={optica,prop,det,cartL,glows,vents,get juntas(){return juntas},', 1)
    open(f, 'w').write(h)
    # linha do html -> arquivo e linha do fonte
    src = {}
    for n in sorted(os.listdir(RAIZ + '/src')):
        for k, l in enumerate(open(RAIZ + '/src/' + n).read().split('\n')):
            if len(l) > 12:
                src.setdefault(l, (n, k + 1))
    HL = h.split('\n')
    i = HL.index('class Painter {')
    fim = next(k for k in range(i, len(HL)) if HL[k] == '}')
    async with async_playwright() as pw:
        b, p = await page(pw, 320, 200)
        o = {}

        async def dump(r):
            o[r.request.url.split('/t')[-1]] = r.request.post_data_buffer
            await r.fulfill(body='ok')

        await p.route('**/dump/*', dump)
        R = await p.evaluate(JS)
        await b.close()
    T = np.concatenate([np.frombuffer(o[k], np.float32) for k in sorted(o, key=int)]).reshape(-1, 3, 3)
    pickle.dump(dict(T=T, R=R, HL=HL, pt=(i + 1, fim + 1), src=src), open(PK, 'wb'))


def conta():
    import bpy
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    from collections import defaultdict, Counter

    D = pickle.load(open(PK, 'rb'))
    T = D['T'].astype(float)
    R = D['R']
    H = R['H']
    TOL = 0.012

    def onde(s):
        for l, c in s or []:
            if D['pt'][0] <= l <= D['pt'][1] + 45:
                continue
            L = D['HL'][l - 1]
            f = D['src'].get(L, ('?', l))
            return f[0][:14] + ':' + str(f[1]), L[max(0, c - 1) : c + 95]
        return '?', ''

    P = []
    o = 0
    for h in H:
        if h['t'] == 'cartaz':
            continue
        P.append(dict(T=T[o : o + h['n']], t=h['t'], w=h.get('w'), s=h.get('s'), i=h.get('i')))
        o += h['n']
    print('peças', len(P), Counter(p['t'] for p in P))
    MAPA = [k for k, p in enumerate(P) if p['t'] != 'peca' or p['w'] in ('prop', 'det')]
    # blocos do mapa
    for b in R['tb']:
        x0, x1 = sorted((b[0], b[3]))
        y0, y1 = sorted((b[1], b[4]))
        z0, z1 = sorted((b[2], b[5]))
        v = np.array([[x, y, z] for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)])
        q = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        t = np.array([v[list(c)] for a in q for c in ((a[0], a[1], a[2]), (a[0], a[2], a[3]))])
        P.append(dict(T=t, t='bloco', w='tb', s=b[6], i=None))
        MAPA.append(len(P) - 1)
    for h in H:
        if h['t'] != 'cartaz':
            continue
        k, x, y, z, nx, nz, w, hh, rz = h['c']
        e = np.array([nz, 0, -nx]) * w / 2 * 0.9
        u = np.array([0, hh / 2 * 0.9, 0])
        c = np.array([x, y, z])
        v = [c - e - u, c + e - u, c + e + u, c - e + u]
        P.append(dict(T=np.array([[v[0], v[1], v[2]], [v[0], v[2], v[3]]]), t='cartaz', w='cartaz', s=None, i=k))
        MAPA.append(len(P) - 1)
    for p in P:
        p['lo'] = p['T'].min((0, 1))
        p['hi'] = p['T'].max((0, 1))

    def bvh(p):
        if 'b' not in p:
            v = p['T'].reshape(-1, 3)
            u, ix = np.unique(np.round(v, 5), axis=0, return_inverse=True)
            ix = ix.reshape(-1, 3)
            ix = ix[(ix[:, 0] != ix[:, 1]) & (ix[:, 1] != ix[:, 2]) & (ix[:, 0] != ix[:, 2])]
            p['v'] = u
            p['b'] = BVHTree.FromPolygons(u.tolist(), ix.tolist()) if len(ix) else None
        return p['b']

    def dentro(a, b):  # a dentro de b: paridade de um raio
        q = Vector(a['v'][0])
        d = Vector((0.137, 0.811, 0.569)).normalized()
        n = 0
        for _ in range(60):
            h = b['b'].ray_cast(q, d)
            if h[0] is None:
                break
            n += 1
            q = h[0] + d * 1e-4
        return n % 2 == 1

    def toca(a, b, tol=TOL):
        A, B = bvh(a), bvh(b)
        if A is None or B is None:
            return False
        if A.overlap(B):
            return True
        x, y = (a, b) if len(a['v']) <= len(b['v']) else (b, a)
        for m, n in ((x, y), (y, x)):
            v = m['v']
            f = ((v >= n['lo'] - tol) & (v <= n['hi'] + tol)).all(1)
            v = v[f]
            if len(v) > 600:
                v = v[:: len(v) // 600 + 1]
            for q in v:
                if n['b'].find_nearest(Vector(q), tol)[0] is not None:
                    return True
        if (a['lo'] >= b['lo'] - 1e-4).all() and (a['hi'] <= b['hi'] + 1e-4).all() and dentro(a, b):
            return True
        if (b['lo'] >= a['lo'] - 1e-4).all() and (b['hi'] <= a['hi'] + 1e-4).all() and dentro(b, a):
            return True
        return False

    def candidatos(ix, tol):
        "pares com caixas próximas, por grade"
        lo = np.array([P[k]['lo'] for k in ix]) - tol
        hi = np.array([P[k]['hi'] for k in ix]) + tol
        o = np.argsort(lo[:, 0])
        lo, hi = lo[o], hi[o]
        ix = np.array(ix)[o]
        for i in range(len(ix)):
            j = np.searchsorted(lo[:, 0], hi[i, 0])
            m = (lo[i + 1 : j] <= hi[i]).all(1) & (hi[i + 1 : j] >= lo[i]).all(1)
            for k in np.where(m)[0]:
                yield ix[i], ix[i + 1 + k]

    def grupos(ix, tol, ancora=None):
        pai = {k: k for k in ix}

        def r(k):
            while pai[k] != k:
                pai[k] = pai[pai[k]]
                k = pai[k]
            return k

        an = set(ancora or [])
        raiz = None
        for k in an:
            if raiz is None:
                raiz = k
            else:
                pai[r(k)] = r(raiz)
        L = sorted(candidatos(ix, tol), key=lambda q: len(P[q[0]]['T']) * len(P[q[1]]['T']))
        for a, b in L:
            if r(a) != r(b) and toca(P[a], P[b], tol):
                pai[r(a)] = r(b)
        G = defaultdict(list)
        for k in ix:
            G[r(k)].append(k)
        return G, (r(raiz) if raiz is not None else None)

    print('\n== 1. soltos no mapa')
    LIM = lambda p: abs(p['lo'][0] + p['hi'][0]) / 2 < 47 and abs(p['lo'][2] + p['hi'][2]) / 2 < 31 and p['lo'][1] < 24
    ix = [k for k in MAPA if LIM(P[k])]
    an = [
        k
        for k in ix
        if P[k]['lo'][1] <= 0.02 or (P[k]['t'] == 'bloco' and max(abs(P[k]['lo'][0]), abs(P[k]['hi'][0])) > 40.5)
    ]
    print('no mapa', len(ix), 'no chão', len(an))
    G, rz = grupos(ix, TOL, an)
    S = [g for k, g in G.items() if k != rz]
    print('grupos soltos', len(S))

    def fresta(g):
        lo = np.min([P[k]['lo'] for k in g], 0)
        hi = np.max([P[k]['hi'] for k in g], 0)
        gs = set(g)
        best = (9, None, None, None)
        for raio in (0.06, 0.2, 0.6, 1.5):
            viz = [k for k in ix if k not in gs and (P[k]['lo'] <= hi + raio).all() and (P[k]['hi'] >= lo - raio).all()]
            for k in viz:
                B = P[k]
                if bvh(B) is None:
                    continue
                for m in g:
                    A = P[m]
                    if bvh(A) is None or (A['lo'] > B['hi'] + best[0]).any() or (B['lo'] > A['hi'] + best[0]).any():
                        continue
                    for x, y, sg in ((A, B, 1), (B, A, -1)):
                        v = x['v']
                        v = v[((v >= y['lo'] - best[0]) & (v <= y['hi'] + best[0])).all(1)]
                        for q in v[:: max(1, len(v) // 200)]:
                            h = y['b'].find_nearest(Vector(q), best[0])
                            if h[0] is not None and h[3] < best[0]:
                                best = (h[3], k, m, (np.array(h[0]) - q) * sg)
            if best[1] is not None:
                break
        return best

    saida = defaultdict(list)
    for g in S:
        lo = np.min([P[k]['lo'] for k in g], 0)
        hi = np.max([P[k]['hi'] for k in g], 0)
        tx = Counter(
            (onde(P[k]['s']) if P[k]['s'] else (P[k]['t'], str(P[k]['i'] if P[k]['t'] == 'cartaz' else P[k]['w'])))
            for k in g
        )
        saida[tuple(sorted(set(t[0] + ' ' + t[1][:60] for t in tx)))[:3]].append((g, lo, hi, tx.most_common(3)))
    for k, v in sorted(saida.items(), key=lambda q: -max(np.prod(c - b + 0.01) for _, b, c, _ in q[1])):
        v.sort(key=lambda q: -np.prod(q[2] - q[1] + 0.01))
        d = [fresta(x[0]) for x in v[:6]]
        g, lo, hi, tx = v[0]
        f = d[0]
        o = P[f[1]] if f[1] is not None else None
        oo = (onde(o['s']) if o['s'] else (o['t'], str(o['w']))) if o else ('nada', '')
        print(
            f'{len(v)}x {len(g)}pç tam {np.round(hi - lo, 2)} centro {np.round((lo + hi) / 2, 2)} FRESTA {" ".join(f"{x[0] * 100:.1f}" for x in d)} cm vetor {np.round(f[3], 3) if f[3] is not None else ""}\n     É '
            + ' || '.join(t[0][0] + ' ' + t[0][1][:110] for t in tx)
            + f'\n     PERTO DE {oo[0]} {oo[1][:90]}'
        )
    print('\n== 2 e 3. modelos, máquinas, miras, luz e vapor')
    # 1. cada modelo por dentro: todos os pintores que não são o cenário
    Wk = defaultdict(list)
    for k, p in enumerate(P):
        if p['t'] == 'peca' and p['w'] not in ('prop', 'det'):
            Wk[p['w']].append(k)
    n = 0
    for w, ix in sorted(Wk.items()):
        lo = np.min([P[k]['lo'] for k in ix], 0)
        hi = np.max([P[k]['hi'] for k in ix], 0)
        T_ = float(max(hi - lo))
        nome = onde(P[ix[0]]['s'])
        tol = max(0.0009, min(0.012, T_ * 0.004))
        if nome[0].startswith(('18-', '19-', '20-', '21-', '22-')) and T_ < 2 and '60' not in nome[0]:
            tol = 0.0012
        G, _ = grupos(ix, tol)
        n += 1
        if len(G) > 1:
            g = sorted(G.values(), key=len, reverse=True)
            if nome[0].startswith(('18-', '19-', '20-', '21-', '22-')):
                continue  # as armas já têm o encaixe.py
            for x in g[1:]:
                l = np.min([P[k]['lo'] for k in x], 0)
                h = np.max([P[k]['hi'] for k in x], 0)
                o = onde(P[x[0]]['s'])
                print(
                    f'DENTRO pintor {w} ({nome[0]}, {T_:.2f} m, {len(ix)} pç): solto {len(x)} pç tam {np.round(h - l, 3)} em {np.round((l + h) / 2, 3)} | {o[0]} {o[1][:120]}'
                )
    print('modelos conferidos', n)
    # 2. entidades montadas de várias malhas
    E_ = defaultdict(list)
    for k, p in enumerate(P):
        if p['t'] == 'ent':
            E_[p['i']].append(k)
    for e, ix in E_.items():
        G, _ = grupos(ix, 0.012)
        print('entidade', e, len(ix), 'malhas ->', len(G), 'grupo(s)')
        if len(G) > 1:
            for x in sorted(G.values(), key=len)[:-1]:
                print(
                    '   solto',
                    [(np.round(P[k]['lo'], 2).tolist(), np.round(P[k]['hi'], 2).tolist(), P[k]['w']) for k in x],
                )
    # 3. miras em cima das armas
    M = [k for k, p in enumerate(P) if p['t'] == 'mira']
    for k in M:
        a = P[k]
        b = P[k - 1]
        bvh(a)
        bvh(b)
        if a['b'].overlap(b['b']):
            r = 'apoiada'
        else:
            d = min(
                [h[3] for q in a['v'] for h in [b['b'].find_nearest(Vector(q), 0.05)] if h[0] is not None]
                + [
                    h[3]
                    for q in b['v']
                    if (q >= a['lo'] - 0.05).all() and (q <= a['hi'] + 0.05).all()
                    for h in [a['b'].find_nearest(Vector(q), 0.05)]
                    if h[0] is not None
                ]
                + [9]
            )
            r = f'FRESTA {d * 1000:.1f} mm'
        print('mira', a['w'], a['i'], r, 'base y', round(a['lo'][1], 4))
    # 4. luz e vapor sem peça por perto
    ix = [k for k in MAPA]
    LO = np.array([P[k]['lo'] for k in ix])
    HI = np.array([P[k]['hi'] for k in ix])

    def longe(p, r):
        m = (LO <= p + r).all(1) & (HI >= p - r).all(1)
        d = 9
        for k in np.array(ix)[m]:
            b = bvh(P[k])
            h = b.find_nearest(Vector(p), r) if b else (None,)
            if h[0] is not None:
                d = min(d, h[3])
        return d

    for nome, L, r in (
        ('brilho', R['glows'], 0.35),
        ('vapor', R['vents'], 0.5),
        ('junta', R['juntas'], 0.25),
        ('luz', [l if isinstance(l, list) else list(l.values()) for l in R['luzes']], 0.9),
    ):
        for g in L:
            p = np.array(g[:3], float)
            d = longe(p, r)
            if d > r * 0.95:
                print('SEM PEÇA PERTO', nome, np.round(p, 2).tolist(), g[3:5])
    print('\n== 4. pontas livres')
    OFF = next(k for k, p in enumerate(P) if p['t'] == 'peca')
    LIM = lambda p: abs(p['lo'][0] + p['hi'][0]) / 2 < 47 and abs(p['lo'][2] + p['hi'][2]) / 2 < 32 and p['lo'][1] < 24
    ix = [k for k in MAPA if LIM(P[k])]
    LO = np.array([P[k]['lo'] for k in ix])
    HI = np.array([P[k]['hi'] for k in ix])
    ixa = np.array(ix)
    S = set(ix)
    out = defaultdict(list)
    for n, t, r, x, y, z, ax, ay, az in R['fim']:
        n += OFF
        if n not in S:
            continue
        p = np.array([x, y, z])
        a = np.array([ax, ay, az])
        d = p - a
        L_ = np.linalg.norm(d)
        d /= max(L_, 1e-9)
        f = max(0.03, r * 1.2)
        ss = [s for s in (0, 0.02, 0.04, 0.06, 0.09, 0.12, 0.16, 0.2, 0.26) if s <= L_ * 0.45]
        Q = np.array([p - d * s for s in ss])
        m = (LO <= Q.max(0) + f).all(1) & (HI >= Q.min(0) - f).all(1) & (ixa != n)
        best = 9
        for k in ixa[m]:
            b = bvh(P[k])
            if b is None:
                continue
            for q in Q:
                h = b.find_nearest(Vector(q), f)
                if h[0] is not None and h[3] < best:
                    best = h[3]
            if best <= max(0.012, r * 0.5):
                break
        if best > max(0.012, r * 0.5) and p[1] > 0.03 + r:
            out[onde(P[n]['s'])].append((round(r, 3), np.round(p, 2).tolist(), round(best * 100, 1), round(L_, 2)))
    # movéis por dentro
    print('pontas livres', sum(len(v) for v in out.values()), 'em', len(out), 'trechos')
    for k, v in sorted(out.items(), key=lambda q: -max(x[0] for x in q[1])):
        U = {}
        for x in v:
            U.setdefault((x[0], round(abs(x[1][0]), 1), round(x[1][1], 1), round(abs(x[1][2]), 1)), x)
        u = sorted(U.values(), key=lambda q: -q[2])
        print(
            f'{len(v)}x | {k[0]} {k[1][:110]}\n     '
            + '  '.join(f'{x[1]} r{x[0]} {x[2] if x[2] < 900 else ">"}cm' for x in u[:9])
        )


if __name__ == '__main__':
    if sys.argv[1:2] == ['conta']:
        conta()
    else:
        asyncio.run(coleta())
        subprocess.run([os.environ.get('BPY', 'python'), __file__, 'conta', PK], check=True)
        os.remove(PK)
