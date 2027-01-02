# Procura cascas abertas no cenário: lugares onde o jogador veria o avesso de uma superfície, que não é desenhado, e enxergaria através dela.
#   python3 vazados.py            lista cada peça vazada, a linha em src/ que a desenha e de onde se vê
#   python3 vazados.py 400        quantos pontos do mapa usar (padrão 150)
# Desenha o mapa duas vezes de cada ponto onde dá para andar, uma com a frente e outra com o avesso das superfícies, e acusa os pixels em que o avesso está na frente.
# A imagem só levanta suspeitas: no contorno de uma peça, um arredondamento do desenho já deixa o avesso aparecer, e isso muda com o processador.
# Cada suspeita é confirmada com raios calculados fora da placa de vídeo, que dão o mesmo resultado em qualquer máquina.
from base import *

LIM = 60  # pixels de uma só peça, a 256×160, somando todas as vistas: abaixo disso é fresta de quina que ninguém nota
ANOTA = (
    ONDE
    + "const a=D.Painter.prototype.add;window.PECAS_V=[];D.Painter.prototype.add=function(...q){const p=onde(),g=q[0],r=a.apply(this,q);g.computeBoundingBox();PECAS_V.push([g.boundingBox.min.toArray(),g.boundingBox.max.toArray(),p,g.type,String(q[1])]);return r}"
)
JS = """async n=>{window.requestAnimationFrame=()=>0;D.comeca();D.G.estado='jogo';D.DEV.bots='fora';D.DEV.ajustaBots();D.simula(1/60);const T=D.THREE,W=256,H=160,alvo=()=>new T.WebGLRenderTarget(W,H,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),rt=[alvo(),alvo()];
 const mat=[T.FrontSide,T.BackSide].map(s=>new T.ShaderMaterial({side:s,vertexShader:`void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
 p=instanceMatrix*p;
#endif
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}`,fragmentShader:`void main(){gl_FragColor=vec4(1./gl_FragCoord.w,0.,0.,1.);}`}));
 const fora=[];D.scene.traverse(o=>{if(!o.visible)return;const m=Array.isArray(o.material)?o.material[0]:o.material;if((o.isMesh||o.isSprite||o.isPoints||o.isLine)&&(!o.isMesh||o.isSkinnedMesh||m.side!==T.FrontSide||m.transparent||m.depthWrite===false))fora.push(o)}); for(const a of D.A)if(a.man&&a.man.g)fora.push(a.man.g); for(const o of fora)o.visible=false;
 const cam=new T.PerspectiveCamera(75,W/H,.05,60),f=new Float32Array(W*H*4),b=new Float32Array(W*H*4),C=new Map(),AM=24,N=D.NAV.filter(q=>q),e=.02,ta=Math.tan(75*Math.PI/360);
 const raio=Array.from({length:W*H},(_,i)=>new T.Vector3(((i%W+.5)/W*2-1)*ta*W/H,(((i/W|0)+.5)/H*2-1)*ta,-1)),longe=raio.map(r=>r.length()),pt=new T.Vector3();let semente=7;
 const acha=(x,y,z)=>{let m=null,v=1e9;for(const p of PECAS_V){const[a,c]=p;if(x<a[0]-e||y<a[1]-e||z<a[2]-e||x>c[0]+e||y>c[1]+e||z>c[2]+e)continue;const q=(c[0]-a[0]+e)*(c[1]-a[1]+e)*(c[2]-a[2]+e);if(q<v){v=q;m=p}}return m};
 for(let i=0;i<n;i++){const q=N[Math.floor(i*N.length/n)];for(let j=0;j<6;j++)for(const pi of[-.35,.25,.85]){cam.position.set(q.x+.013,q.y+(j%2?1.62:1.05),q.z+.017);cam.rotation.set(pi,j*Math.PI/3+i*.37,0,'YXZ');cam.updateMatrixWorld();D.renderer.setClearColor(0,0);[f,b].forEach((t,i)=>{D.scene.overrideMaterial=mat[i];D.renderer.setRenderTarget(rt[i]);D.renderer.clear();D.renderer.render(D.scene,cam);D.renderer.readRenderTargetPixels(rt[i],0,0,W,H,t)});const dist=(t,k)=>t[k+3]?t[k]*longe[k/4]:99;
  let dentro=0;for(let k=0;k<b.length;k+=4){const d=dist(b,k);if(d<.35&&d<dist(f,k))dentro++} if(dentro>W*H*.05)continue; // o ponto caiu dentro de um cano
  for(let k=0;k<b.length;k+=4){const d=dist(b,k);if(d<1.2||d>30||d>dist(f,k)-.02)continue;const [x,y,z]=pt.copy(raio[k/4]).multiplyScalar(b[k]).applyMatrix4(cam.matrixWorld).toArray();const p=acha(x,y,z)||'?';let o=C.get(p);if(!o)C.set(p,o={n:0,d:99,c:[x,y,z],a:[]});o.n++;if(o.a.length<AM)o.a.push([cam.position.toArray(),[x,y,z]]);else{const r=(semente=semente*16807%2147483647)%o.n;if(r<AM)o.a[r]=[cam.position.toArray(),[x,y,z]]}if(d<o.d){o.d=d;o.v=cam.position.toArray().map(t=>+t.toFixed(2));o.c=[x,y,z].map(t=>+t.toFixed(2))}}}}
 D.scene.overrideMaterial=null;D.renderer.setRenderTarget(null);
 // confirmação: o primeiro toque do raio é num avesso, e não há frente colada nele
 const malhas=[],lado=new Map();D.scene.updateMatrixWorld(true);D.scene.traverseVisible(o=>{if(!o.isMesh)return;malhas.push(o);for(const m of [o.material].flat())if(!lado.has(m)){lado.set(m,m.side);m.side=T.DoubleSide}});
 const rc=new T.Raycaster(),de=new T.Vector3(),ate=new T.Vector3(),nm=new T.Vector3(),mi=new T.Matrix4();
 const furo=([a,c])=>{de.fromArray(a);ate.fromArray(c).sub(de).normalize();rc.set(de,ate);rc.far=40;const H=rc.intersectObjects(malhas,false).filter(h=>h.distance>.05).slice(0,12).map(h=>{nm.copy(h.face.normal);if(h.object.isInstancedMesh){h.object.getMatrixAt(h.instanceId,mi);nm.transformDirection(mi)}nm.transformDirection(h.object.matrixWorld);return [h.distance,nm.dot(ate)>0]});return H.length>0&&H[0][1]&&!H.some(([d,avesso])=>!avesso&&d<H[0][0]+.02)};
 const R=[...C].map(([p,o])=>{const s=o.n>=LIM?o.a.filter(furo).length/o.a.length:0;return [p==='?'?null:[p[2],p[3],p[4]],o.n,o.c,o.v,s]});
 for(const [m,s] of lado)m.side=s;for(const o of fora)o.visible=true;return [R,N.length]}"""


async def main(n):
    make(ANOTA)
    async with async_playwright() as pw:
        b, p = await page(pw, 320, 200)
        R, N = await p.evaluate(JS.replace('LIM', str(LIM)), n)
        await b.close()
    G = {}
    suspeitas = sum(k >= LIM for _, k, *_ in R)
    for p, k, c, v, certeza in R:
        if certeza < 0.5:
            continue
        t = (
            tuple(p[0][:2]) if p and p[0] else ('?', 0),
            p[1].replace('Geometry', '') if p else '?',
            p[2] if p else '?',
        )
        g = G.setdefault(t, [0, 0, 0, c, v])
        g[0] += k
        g[1] += 1
        if k > g[2]:
            g[2:] = [k, c, v]
    G = [(t, g) for t, g in G.items() if g[2] >= LIM]
    print(f'{n} pontos de {N} · {suspeitas} suspeitas · {len(G)} tipos de peça vazada')
    for ((a, l), y, s), g in sorted(G, key=lambda q: -q[1][0]):
        print(f"  {g[0]} px em {g[1]} peça(s) · {a}:{l} {y} '{s}' · em {g[3]} visto de {g[4]}")
    sys.exit(len(G) > 0)


if __name__ == '__main__':
    asyncio.run(main(int(sys.argv[1]) if len(sys.argv) > 1 else 150))
