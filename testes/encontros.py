# duas falhas de montagem que foto não pega: engrenagem que gira por dentro de alguma peça e cano que termina no ar.
#   python3 encontros.py            mapa todo          python3 encontros.py centro     só a Grande Caldeira
# Cada peça do cenário é anotada na hora em que é desenhada; a conta é feita com a geometria de verdade.
from base import *
import numpy as np

COLA = """
{const A=Painter.prototype.add,T=Painter.prototype.tube,M=Painter.prototype.limb,Z=window.Z={p:[],fim:[]};let quem=null;
 const meu=P=>{try{return P===prop?1:P===det?2:0}catch(e){return P.__mapa||0}};
 Painter.prototype.add=function(g,s,...r){const o=A.call(this,g,s,...r),k=meu(this);if(k){const q=this.g[this.g.length-1];Z.p.push(q);q.__n=Z.p.length-1}return o};
 const fins=(P,a,b,r0,r1,t)=>{if(!meu(P))return;const n=Z.p.length-1,f=v=>V3(...v).applyMatrix4(P.m);a=a.map(f);b=b.map(f);Z.fim.push([n,t,r0,...a[0].toArray(),...a[1].toArray()],[n,t,r1,...b[0].toArray(),...b[1].toArray()])};
 Painter.prototype.tube=function(p,r,...k){const o=T.call(this,p,r,...k),n=p.length;fins(this,[p[0],p[1]],[p[n-1],p[n-2]],r,r,0);return o};
 Painter.prototype.limb=function(a,b,r1,r2,...k){const o=M.call(this,a,b,r1,r2,...k);fins(this,[a,b],[b,a],r1,r2,1);return o};}
"""
JS = """async()=>{const S=D.scene;S.updateMatrixWorld(true);const T=[],I=[];const tri=(g,M,id)=>{const p=g.attributes.position,x=g.index,n=x?x.count:p.count,a=new Float32Array(n*3),v=D.V3();for(let i=0;i<n;i++){v.fromBufferAttribute(p,x?x.getX(i):i);if(M)v.applyMatrix4(M);a.set([v.x,v.y,v.z],i*3)}T.push(a);I.push([id,n/3])};
 Z.p.forEach((g,i)=>tri(g,null,i)); let id=100000; const fora=new Set(); for(const a of D.A)a.man&&a.man.root.traverse(o=>fora.add(o)); const gira=new Map();
 S.traverse(m=>{if(!m.isMesh||fora.has(m)||m.isInstancedMesh||m.material.isShaderMaterial||m.material.isMeshBasicMaterial||m.material.transparent)return; if(m.userData.cena)return; gira.set(m,id); tri(m.geometry,m.matrixWorld,id++)});
 const R=[]; for(const t in D.ENG)for(const e of D.ENG[t]){const n=D.V3(0,0,1).applyQuaternion(e.q);R.push([e.p.toArray(),n.toArray(),(e.t/2+.92)*e.m,.97*e.m,-1,`trem ${e.t} dentes`])}
 for(const [m] of D.spinners){const g=m.geometry;g.computeBoundingBox();const b=g.boundingBox,c=D.V3().setFromMatrixPosition(m.matrixWorld),n=D.V3(0,0,1).transformDirection(m.matrixWorld);R.push([c.toArray(),n.toArray(),b.max.x,.0,gira.get(m),'roda solta'])}
 let n=0;for(const a of T)n+=a.length;const q=new Float32Array(n);let k=0;for(const a of T){q.set(a,k);k+=a.length} await fetch('/dump/tri',{method:'POST',body:q}); return {I,fim:Z.fim,R}}"""


async def coleta():
    make()
    f = L + '/saida/test.html'
    h = open(f).read()
    a = '\nclass Painter {'
    i = h.index(a)
    j = h.index('\n}\n', i) + 3
    h = h[:j] + COLA + h[j:]
    h = h.replace('window.D={', 'window.D={spinners,', 1)
    open(f, 'w').write(h)
    async with async_playwright() as pw:
        b, p = await page(pw, 320, 200)
        o = {}

        async def dump(r):
            o['t'] = r.request.post_data_buffer
            await r.fulfill(body='ok')

        await p.route('**/dump/*', dump)
        R = await p.evaluate(JS)
        await b.close()
    return np.frombuffer(o['t'], np.float32).reshape(-1, 3, 3).astype(np.float64), R


def perto(P, T):
    "distância de cada ponto P a cada triângulo T (menor por ponto)"
    a, b, c = T[:, 0], T[:, 1], T[:, 2]
    ab, ac = b - a, c - a
    D = np.full(len(P), 9e9)
    Q = np.zeros((len(P), 3))
    for i, p in enumerate(P):
        ap = p - a
        d1 = (ab * ap).sum(1)
        d2 = (ac * ap).sum(1)
        bp = p - b
        d3 = (ab * bp).sum(1)
        d4 = (ac * bp).sum(1)
        cp = p - c
        d5 = (ab * cp).sum(1)
        d6 = (ac * cp).sum(1)
        vc = d1 * d4 - d3 * d2
        vb = d5 * d2 - d1 * d6
        va = d3 * d6 - d5 * d4
        s = np.maximum(va + vb + vc, 1e-18)
        v = vb / s
        w = vc / s
        q = a + ab * v[:, None] + ac * w[:, None]

        def poe(m, x):
            q[m] = x[m]

        z = lambda x: np.where(abs(x) < 1e-18, 1e-18, x)
        poe((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), b + (c - b) * ((d4 - d3) / z((d4 - d3) + (d5 - d6)))[:, None])
        poe((vb <= 0) & (d2 >= 0) & (d6 <= 0), a + ac * (d2 / z(d2 - d6))[:, None])
        poe((vc <= 0) & (d1 >= 0) & (d3 <= 0), a + ab * (d1 / z(d1 - d3))[:, None])
        poe((d6 >= 0) & (d5 <= d6), c)
        poe((d3 >= 0) & (d4 <= d3), b)
        poe((d1 <= 0) & (d2 <= 0), a)
        e = np.linalg.norm(q - p, axis=1)
        k = e.argmin()
        D[i] = e[k]
    return D


async def main(so):
    T, R = await coleta()
    ids = np.repeat([i for i, n in R['I']], [n for i, n in R['I']])
    lo, hi = T.min(1), T.max(1)
    C = lambda p: not so or (abs(p[0]) < 6.5 and abs(p[2]) < 5.5 and p[1] < 12)
    print('engrenagens', len(R['R']), 'pontas de cano', len(R['fim']), 'triângulos', len(T))
    ruim = 0
    for c, n, r, h, eu, nome in R['R']:
        c, n = np.array(c), np.array(n)
        if not C(c):
            continue
        if h == 0:
            q = T[ids == eu]
            h = abs((q - c) @ n).max() / 1.5  # o cubo é uma vez e meia mais largo que a roda
        m = (lo <= c + r).all(1) & (hi >= c - r).all(1) & (ids != eu)
        t = T[m]
        k = ids[m]
        if not len(t):
            continue
        for _ in range(9):  # triângulo grande: divide o lado maior, só o pedaço perto da roda interessa
            l = np.linalg.norm(t[:, [1, 2, 0]] - t, axis=2)
            x = l.max(1) > 0.8
            if not x.any():
                break
            z = t[x]
            j = l[x].argmax(1)
            e = np.arange(len(z))
            a_, b_, c_ = z[e, j], z[e, (j + 1) % 3], z[e, (j + 2) % 3]
            o = (a_ + b_) / 2
            t = np.concatenate([t[~x], np.stack([a_, o, c_], 1), np.stack([o, b_, c_], 1)])
            k = np.concatenate([k[~x], k[x], k[x]])
            v = (t.min(1) <= c + r).all(1) & (t.max(1) >= c - r).all(1)
            t, k = t[v], k[v]
        g = 16
        u = np.array([(i / g, j / g) for i in range(g + 1) for j in range(g + 1 - i)])
        q = (
            t[:, None, 0] * (1 - u.sum(1))[None, :, None]
            + t[:, None, 1] * u[None, :, 0, None]
            + t[:, None, 2] * u[None, :, 1, None]
        ) - c
        w = q @ n
        rho = np.linalg.norm(q - w[..., None] * n, axis=2)
        d = (abs(w) < h - 0.008) & (rho > r * 0.34) & (rho < r - 0.008)
        x = d.any(1)
        for i in np.unique(k[x]):
            z = (q[(k == i)] + c)[d[k == i]]
            ruim += 1
            print(
                f'ATRAVESSA  {nome}, centro {np.round(c, 2)}, raio {r:.2f}: peça {i}, por {np.round(z.min(0), 2)} a {np.round(z.max(0), 2)}'
            )
    for n, tipo, r, x, y, z, ax, ay, az in R['fim']:
        p = np.array([x, y, z])
        a = np.array([ax, ay, az])
        if r < (0.045 if tipo == 0 else 0.05) or not C(p) or abs(p[0]) > 44 or abs(p[2]) > 26.5:
            continue
        d = p - a
        L_ = np.linalg.norm(d)
        d /= max(L_, 1e-9)
        P = np.array(
            [p - d * min(s, L_ * 0.85) for s in (0, 0.03, 0.06, 0.09, 0.12, 0.16, 0.2, 0.25, 0.3, 0.35, 0.42, 0.5)]
        )
        f = r + 0.04
        m = (lo <= P.max(0) + f).all(1) & (hi >= P.min(0) - f).all(1) & (ids != n)
        e = perto(P, T[m]) if m.any() else np.full(12, 9)
        if e.min() <= max(0.03, r * 0.4):
            continue  # o eixo do cano toca ou atravessa outra peça: está ligado
        if tipo and L_ < r * 1.5 and e.min() < r:
            continue  # flange: disco mais largo que comprido, com o cano passando por dentro
        ruim += 1
        print(
            f'{"NO AR" if e.min() > r + 0.012 else "SÓ ENCOSTA"}  {"tubo" if tipo == 0 else "haste"} de raio {r:.3f} termina em {np.round(p, 2)}; o eixo passa a {e.min() * 100:.0f} cm do mais próximo'
        )
    print(ruim, 'encontros ruins')


if __name__ == '__main__':
    asyncio.run(main('centro' in sys.argv))
