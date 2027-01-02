# Procura cascas abertas no cenário: lugares onde o jogador veria o avesso de uma superfície, que não é desenhado, e enxergaria através dela.
#   python3 vazados.py            lista cada peça vazada, a linha em src/ que a desenha e de onde se vê
#   python3 vazados.py 400        quantos pontos do mapa usar (padrão 150)
# Desenha o mapa duas vezes de cada ponto onde dá para andar, uma com a frente e outra com o avesso das superfícies, e acusa os pixels em que o avesso está na frente.
from base import *
import glob

LIM = 60  # pixels de uma só peça, a 256×160, somando todas as vistas: abaixo disso é fresta de quina que ninguém nota
ANOTA = "\n{const a=Painter.prototype.add;window.PECAS_V=[];Painter.prototype.add=function(...q){const e=Error.stackTraceLimit;Error.stackTraceLimit=14;const p=new Error().stack;Error.stackTraceLimit=e;const g=q[0],r=a.apply(this,q);g.computeBoundingBox();PECAS_V.push([g.boundingBox.min.toArray(),g.boundingBox.max.toArray(),[...p.matchAll(/:(\\d+):\\d+\\)?$/gm)].map(m=>+m[1]),g.type,String(q[1])]);return r}}\n"
JS = """async n=>{window.requestAnimationFrame=()=>0;D.comeca();D.G.estado='jogo';D.DEV.bots='fora';D.DEV.ajustaBots();D.simula(1/60);const T=D.THREE,W=256,H=160,alvo=()=>new T.WebGLRenderTarget(W,H,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),rt=[alvo(),alvo()];
 const mat=[T.FrontSide,T.BackSide].map(s=>new T.ShaderMaterial({side:s,vertexShader:`varying vec3 w;void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
 p=instanceMatrix*p;
#endif
 p=modelMatrix*p;w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying vec3 w;void main(){gl_FragColor=vec4(w,1.);}`}));
 const fora=[];D.scene.traverse(o=>{if(!o.visible)return;const m=Array.isArray(o.material)?o.material[0]:o.material;if((o.isMesh||o.isSprite||o.isPoints||o.isLine)&&(!o.isMesh||o.isSkinnedMesh||m.side!==T.FrontSide||m.transparent||m.depthWrite===false))fora.push(o)}); for(const a of D.A)if(a.man&&a.man.g)fora.push(a.man.g); for(const o of fora)o.visible=false;
 const cam=new T.PerspectiveCamera(75,W/H,.05,60),f=new Float32Array(W*H*4),b=new Float32Array(W*H*4),C=new Map(),N=D.NAV.filter(q=>q),e=.02;
 const acha=(x,y,z)=>{let m=null,v=1e9;for(const p of PECAS_V){const[a,c]=p;if(x<a[0]-e||y<a[1]-e||z<a[2]-e||x>c[0]+e||y>c[1]+e||z>c[2]+e)continue;const q=(c[0]-a[0]+e)*(c[1]-a[1]+e)*(c[2]-a[2]+e);if(q<v){v=q;m=p}}return m};
 for(let i=0;i<n;i++){const q=N[Math.floor(i*N.length/n)];for(let j=0;j<6;j++)for(const pi of[-.35,.25,.85]){cam.position.set(q.x+.013,q.y+(j%2?1.62:1.05),q.z+.017);cam.rotation.set(pi,j*Math.PI/3+i*.37,0,'YXZ');cam.updateMatrixWorld();D.renderer.setClearColor(0,0);[f,b].forEach((t,i)=>{D.scene.overrideMaterial=mat[i];D.renderer.setRenderTarget(rt[i]);D.renderer.clear();D.renderer.render(D.scene,cam);D.renderer.readRenderTargetPixels(rt[i],0,0,W,H,t)});const dist=(t,k)=>t[k+3]?Math.hypot(t[k]-cam.position.x,t[k+1]-cam.position.y,t[k+2]-cam.position.z):99;
  let dentro=0;for(let k=0;k<b.length;k+=4){const d=dist(b,k);if(d<.35&&d<dist(f,k))dentro++} if(dentro>W*H*.05)continue; // o ponto caiu dentro de um cano
  for(let k=0;k<b.length;k+=4){const d=dist(b,k);if(d<1.2||d>30||d>dist(f,k)-.02)continue;const x=b[k],y=b[k+1],z=b[k+2];const p=acha(x,y,z)||'?';let o=C.get(p);if(!o)C.set(p,o={n:0,d:99,c:[x,y,z]});o.n++;if(d<o.d){o.d=d;o.v=cam.position.toArray().map(t=>+t.toFixed(2));o.c=[x,y,z].map(t=>+t.toFixed(2))}}}}
 D.scene.overrideMaterial=null;D.renderer.setRenderTarget(null);for(const o of fora)o.visible=true;return [[...C].map(([p,o])=>[p==='?'?null:[p[2],p[3],p[4]],o.n,o.c,o.v]),N.length]}"""


def linhas():  # linha do arquivo montado -> arquivo e linha em src/
    h = open(L + '/saida/test.html').read().split('\n')
    D = {}
    for f in sorted(glob.glob(RAIZ + '/src/*.js')):
        t = open(f).read().rstrip('\n').split('\n')
        i = next(k for k in range(len(h)) if h[k] == t[0] and h[k + 1 : k + 4] == t[1:4])
        for j in range(len(t)):
            D[i + j + 1] = (os.path.basename(f), j + 1)
    return D


async def main(n):
    make()
    f = L + '/saida/test.html'
    h = open(f).read()
    i = h.rindex('\nwindow.D={')
    open(f, 'w').write(h[:i] + ANOTA + h[i:])
    M = linhas()
    async with async_playwright() as pw:
        b, p = await page(pw, 320, 200)
        R, N = await p.evaluate(JS, n)
        await b.close()
    G = {}
    for p, k, c, v in R:
        q = [M[l] for l in (p[0][1:] if p else []) if l in M and M[l][0] != '10-base.js']
        t = (q[0] if q else ('?', 0), p[1].replace('Geometry', '') if p else '?', p[2] if p else '?')
        g = G.setdefault(t, [0, 0, 0, c, v])
        g[0] += k
        g[1] += 1
        if k > g[2]:
            g[2:] = [k, c, v]
    G = [(t, g) for t, g in G.items() if g[2] >= LIM]
    print(f'{n} pontos de {N} · {len(G)} tipos de peça vazada')
    for ((a, l), y, s), g in sorted(G, key=lambda q: -q[1][0]):
        print(f"  {g[0]} px em {g[1]} peça(s) · {a}:{l} {y} '{s}' · em {g[3]} visto de {g[4]}")
    sys.exit(len(G) > 0)


if __name__ == '__main__':
    asyncio.run(main(int(sys.argv[1]) if len(sys.argv) > 1 else 150))
