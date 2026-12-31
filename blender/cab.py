# Cabeças: rosto humano de verdade com implantes, cabelo em mechas esculpidas e o chapéu de cada classe.
from corpo import *
def recorta(v,f,phi):
    """mantém phi>0, cortando as faces na linha phi=0; devolve malha e as bordas novas em ordem"""
    d=np.array([phi(p) for p in v]); V2=[];mp={};F=[];cut=[]
    def ad(k,p):
        if k not in mp: mp[k]=len(V2); V2.append(p)
        return mp[k]
    for q in f:
        o=[];c=[]
        for i in range(len(q)):
            a,b=q[i],q[(i+1)%len(q)]
            if d[a]>0: o.append(ad(a,v[a]))
            if (d[a]>0)!=(d[b]>0): t=d[a]/(d[a]-d[b]); k=ad((min(a,b),max(a,b)),v[a]+(v[b]-v[a])*t); o.append(k); c.append(k)
        if 2<len(o)<5: F.append(tuple(o))
        elif len(o)>4: F+=[(o[0],o[i],o[i+1]) for i in range(1,len(o)-1)]
        if len(c)==2: cut.append(c)
    return np.array(V2),F
def bordas(f):
    E={}
    for q in f:
        for i in range(len(q)): E[(q[i],q[(i+1)%len(q)])]=1
    nx={a:b for a,b in E if (b,a) not in E}; L=[]
    while nx:
        a=next(iter(nx)); l=[a]
        while a in nx:
            a=nx.pop(a); l.append(a)
        L.append(l)
    return L
def reamostra(P,passo,fechado):
    P=np.asarray(P); 
    if fechado: P=np.concatenate([P,P[:1]])
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=max(4,int(L[-1]/passo)); t=np.linspace(0,L[-1],n+(0 if fechado else 1),endpoint=not fechado); return np.stack([np.interp(t,L,P[:,k]) for k in range(3)],1),L[-1]
def chapa(p,v,f,phi,of=.003,esp=.003,mat='latao',friso=.0018,mf='latao_v',reb=.012,rr=.0017,mr='aco',liso=2,sdiv=1,lo=500,rec_reb=.0055):
    """placa que veste a anatomia: copia a pele onde phi>0, afasta, alisa e acaba com friso e rebites"""
    a,b=subdiv(v,f,sdiv) if sdiv else (v,f); a=a+normais(a,b)*of; a=alisa(a,b,liso,.5); c,g=recorta(a,b,phi); n=normais(c,g); B=bordas(g)
    m=bpy.data.meshes.new('t'); m.from_pydata(c.tolist(),[],g); m.update(); o=bpy.data.objects.new('t',m); bpy.context.scene.collection.objects.link(o); k=o.modifiers.new('d','DECIMATE'); T=sum(len(q)-2 for q in g); k.ratio=min(1,lo/T); e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); lv=np.array([x.co for x in e.vertices]); lf=[tuple(q.vertices) for q in e.polygons]; bpy.data.objects.remove(o)
    o2=len(c); F=list(g)+[tuple(i+o2 for i in q[::-1]) for q in g]
    for l in B:
        for x,y in zip(l,l[1:]): F.append((y,x,x+o2,y+o2))
    p.malha((np.concatenate([c,c-n*esp]),F),(lv,lf),mat); S=Sup((c,g))
    for l in B:
        fe=l[0]==l[-1]; P,L=reamostra(c[l[:-1] if fe else l],.005,fe)
        if L<.03: continue
        for _ in range(2): P=(np.roll(P,1,0)+2*P+np.roll(P,-1,0))/4 if fe else np.concatenate([P[:1],(P[:-2]+2*P[1:-1]+P[2:])/4,P[-1:]])
        if friso: p.tubo(P[::2] if len(P)>16 else P,friso,mf,n=(3,1),seg=(10,4),fechado=fe)
        if reb:
            Q,_=reamostra(P,reb,fe); cen=c.mean(0)
            for i,q in enumerate(Q):
                t=norm(Q[(i+1)%len(Q)]-Q[i-1]); w,nn=S.perto(q); d=norm(np.cross(nn,t)); 
                for sg in(1,-1):
                    r=q+d*sg*rec_reb
                    if phi(r-nn*of)>0: w,nn=S.perto(r); p.rebite(w,nn,rr,mr); break
    return S
def mecha(P,Nn,w,e,mat,out,n=7,torc=0):
    """mecha de cabelo: tira afilada com seção ovalada"""
    C=curva(P,4); K=len(C); tg=norm(np.gradient(C,axis=0)); Q=np.array([np.interp(np.linspace(0,1,K),np.linspace(0,1,len(Nn)),np.asarray(Nn)[:,k]) for k in range(3)]).T; Q=norm(Q-tg*(Q*tg).sum(1,keepdims=True)); B=np.cross(tg,Q); v=[]
    for i in range(K):
        t=i/(K-1); s=min(1,(t+.12)*3)*(1-t**2.2)**.75+.03
        for j in range(n): a=TAU*j/n; v.append(C[i]+B[i]*cos(a)*w*s+Q[i]*sin(a)*e*s)
    out.append((np.array(v),[f[::-1] for f in grade(K,n,cv=True)]))
def junta_v(L):
    V_=[];F_=[];o=0
    for v,f in L: V_.append(v); F_+=[tuple(i+o for i in q) for q in f]; o+=len(v)
    return np.concatenate(V_),F_
def funde(v,f,voxel,tris,infl=0,alis=3):
    m=bpy.data.meshes.new('t'); m.from_pydata(v.tolist(),[],f); o=bpy.data.objects.new('t',m); bpy.context.scene.collection.objects.link(o); r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel; e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); a=np.array([x.co for x in e.vertices]); g=[tuple(q.vertices) for q in e.polygons]; bpy.data.objects.remove(o); a=alisa(a,g,alis,.5); a=a+normais(a,g)*infl
    m=bpy.data.meshes.new('t'); m.from_pydata(a.tolist(),[],g); o=bpy.data.objects.new('t',m); bpy.context.scene.collection.objects.link(o); k=o.modifiers.new('d','DECIMATE'); k.ratio=min(1,tris/(2*len(g))); e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); lv=np.array([x.co for x in e.vertices]); lf=[tuple(q.vertices) for q in e.polygons]; bpy.data.objects.remove(o); return lv,lf
def pelos(p,L,mat,tris,voxel=.0028,infl=.0004):
    if not L: return
    v,f=junta_v(L); p.malha((v,f),funde(v,f,voxel,tris,infl),mat)
class Cab:
    def __init__(s,**k):
        v,J_=humano(escala=.975,**k); d=j('head')-J_[cabeca('head')]; v=v+d; s.J={a:b+d for a,b in J_.items()}; G=base()[4]
        F=[q for q in faces_de('body') if v[list(q)][:,1].mean()>j('neck01')[1]-.03 and abs(v[list(q)][:,0].mean())<.13 and not any(W0[list(q)][:,i].mean()>.3 for i,b in enumerate(nomes) if b.startswith(('upperarm','shoulder')))]
        s.v,s.f,s.ix=sub(v,F); s.S=Sup((s.v,s.f)); s.all=v; ol=lambda l:v[np.unique(np.concatenate([np.array(q) for q in faces_de(f'helper-{l}-eye')]))]
        s.oE,s.oD=ol('l').mean(0),ol('r').mean(0); s.rO=float(np.linalg.norm(ol('l')-s.oE,axis=1).mean()); h=s.v[(np.abs(s.v[:,0])<.012)&(s.v[:,1]>s.oE[1]-.06)&(s.v[:,1]<s.oE[1])]; s.nariz=h[h[:,2].argmin()]; b=s.J['oris05____head'],s.J['oris01____head']; s.boca=np.array([0,(b[0][1]+b[1][1])/2,min(b[0][2],b[1][2])]); q,n=s.S.raio((0,s.boca[1],-.6),(0,0,1)); s.boca=q
        c=s.v[(np.abs(s.v[:,0])<.01)&(s.v[:,1]<s.boca[1]-.02)&(s.v[:,1]>s.boca[1]-.075)]; s.queixo=c[c[:,2].argmin()]; e=s.v[(s.v[:,1]>s.nariz[1]-.03)&(s.v[:,1]<s.oE[1]+.03)]; s.orE=e[e[:,0].argmin()]; s.orD=e[e[:,0].argmax()]; s.topo=s.v[:,1].max(); s.cen=np.array([0,s.oE[1]+.03,(s.v[s.v[:,1]>s.oE[1]][:,2].min()+s.v[s.v[:,1]>s.oE[1]][:,2].max())/2])
        s.M=dict(nariz=s.nariz,boca=s.boca,queixo=s.queixo,orE=s.orE,orD=s.orD,bocE=s.oE+V(-.012,-.036,.0),bocD=s.oD+V(.012,-.036,.0))
        for n in('nariz','boca','queixo','orE','orD','oE','oD','cen','topo'): pass
    def rosto(s,p,mat,tris=2400,sd=2,fora=None):
        F=s.f if fora is None else [q for q in s.f if not fora(s.v[list(q)].mean(0))]; v,f,_=sub(s.v,F); hi=subdiv(v,f,sd); m=bpy.data.meshes.new('t'); m.from_pydata(v.tolist(),[],f); o=bpy.data.objects.new('t',m); bpy.context.scene.collection.objects.link(o); k=o.modifiers.new('d','DECIMATE'); k.ratio=tris/(2*len(f)); e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); lv=np.array([x.co for x in e.vertices]); lf=[tuple(q.vertices) for q in e.polygons]; bpy.data.objects.remove(o); p.malha(hi,(lv,lf),mat)
    def olhos(s,p,iris='iris_c',lados=(-1,1)):
        for sx in lados:
            c=s.oE if sx<0 else s.oD; r=s.rO*.985; p.push(c,ry(sx*.05)); p.esf(r,'olho',seg=(32,8)); 
            o=p.soh; p.soh=True
            for a0,a1,m,rr in((0,.17,'fuligem',1.012),(.17,.40,iris,1.008),(.40,.46,'tinta',1.006)): p.rev([(r*rr*sin(a),r*rr*cos(a)) for a in np.linspace(a0,a1,5)],m,ax='-z',seg=(32,10),b=0)
            p.soh=o; p.pop()
    def sobr(s,p,mat,lados=(-1,1),k=1):
        L=[]; rg=np.random.default_rng(3)
        for sx in lados:
            c=s.oE if sx<0 else s.oD
            for i in range(26):
                t=i/25; x=c[0]+sx*(-.019+.043*t); y=c[1]+.0185+.0065*sin(pi*min(1,t*1.15))-.004*t; q,n=s.S.raio((x,y+rg.normal(0,.0009),-.6),(0,0,1))
                if q is None: continue
                d=V(sx*(.35+.8*t),.75-1.1*t,.1); l=.0105*(1.1-.4*t); mecha([q-n*.0008,q+n*.0016*k+d*l*.5,q+n*.0012*k+d*l],[n,n,n],.0012*k,.0011*k,mat,L,6)
        pelos(p,L,mat,120*len(lados),.0022)
    def cabelo(s,p,mat,crit,n=260,comp=.05,w=.0062,e=.0032,dire=lambda q:V(0,-1,.25),cres=.004,seed=1,tris=700,onda=.0):
        """mechas que nascem no couro cabeludo e escorrem pela cabeça"""
        rg=np.random.default_rng(seed); L=[]; F4=np.array([q if len(q)==4 else (*q,q[2]) for q in s.f]); C=s.v[F4].mean(1); ar=np.linalg.norm(np.cross(s.v[F4[:,2]]-s.v[F4[:,0]],s.v[F4[:,3]]-s.v[F4[:,1]]),axis=1); ok=np.array([crit(c) for c in C]); pr=ar*ok; pr=pr/pr.sum(); ids=rg.choice(len(C),n,p=pr); ids=ids[np.argsort(C[ids][:,1])]
        for i in ids:
            a=rg.random(4); a/=a.sum(); q=(s.v[F4[i]]*a[:,None]).sum(0); _,nn=s.S.perto(q); P=[q-nn*.001];N_=[nn]; l=comp*rg.uniform(.7,1.25) if not callable(comp) else comp(q)*rg.uniform(.75,1.2); m=6; ph=rg.uniform(0,TAU); jt=rg.normal(0,.22,3)
            for t in range(1,m+1):
                d=norm(np.asarray(dire(P[-1]))+jt+onda*V(sin(ph+t*1.9),0,cos(ph+t*1.9))); d=norm(d-nn*(d@nn)*.85); q=P[-1]+d*l/m; w_,n2=s.S.perto(q); h=(q-w_)@n2; alt=cres*min(1,t/2.2); q=w_+n2*max(alt,min(h,alt*2.2)) if h<alt*3 else q; nn=n2; P.append(q); N_.append(nn)
            mecha(P,N_,w*rg.uniform(.7,1.3),e,mat,L,8)
        pelos(p,L,mat,tris)
    def bigode(s,p,mat,comp=.045,vol=1,curva_=.6,tris=220,cai=.35):
        L=[]; rg=np.random.default_rng(5); y0=(s.boca[1]+s.nariz[1])/2-.0035
        for sx in(-1,1):
            for i in range(34):
                t=(i%17)/16; cam=i//17; q,n=s.S.raio((sx*(.0015+.021*t),y0+.004*(cam-.5)-.002*t+rg.normal(0,.0008),-.6),(0,0,1)); 
                if q is None: continue
                l=comp*(1-.25*t)*rg.uniform(.85,1.12); P=[q-n*.001]; 
                for u in(.25,.5,.75,1.0): P.append(q+n*(.0065*vol*sin(pi*min(1,u*.8)))+V(sx*l*u*.92,-l*cai*sin(pi*u*.8)+l*curva_*u**3,.012*u*l/.045+(.004*(1-cam))))
                mecha(P,[n]*5,.0036*vol,.0028*vol,mat,L,8)
        pelos(p,L,mat,tris,.0026)
    def barba(s,p,mat,crit,n=200,comp=.03,tris=420,w=.0042): s.cabelo(p,mat,crit,n,comp,w,.003,lambda q:V(q[0]*2.2,-1,-.35),.0045,9,tris)
    def lente(s,p,sx,mat='latao',r=.0225,extra=1,z=.012):
        """óptica no lugar do olho"""
        c=(s.oE if sx<0 else s.oD)+V(0,.001,-s.rO*.35); p.push(c,rx(0)@ry(-sx*.10)); p.rev([(0,-.004),(0,z+.004),(r*.5,z+.0035),(r*.66,z+.001),(r*.66,z+.006),(r*.78,z+.0085),(r*.9,z+.006),(r*.9,z-.002),(r*1.05,z-.004),(r*1.05,z-.010),(r*1.25,z-.013),(r*1.25,-.004)],mat,ax='-z',seg=(64,18)); p.rev([(0,z+.0056),(r*.36,z+.0048),(r*.65,z+.002)],'brilho',ax='-z',seg=(40,14),b=0); p.rev([(r*.905,z-.0005),(r*.97,z-.0005),(r*.97,z+.0025),(r*.905,z+.0025)],'aco',ax='-z',seg=(64,16)); 
        o=p.soh; p.soh=True
        for i in range(24): a=TAU*i/24; p.caixa(.0008,.0014,.003,'fuligem',(r*.97*cos(a),r*.97*sin(a),-z-.001),rz(a-pi/2),b=.0002)
        for i in range(6): a=TAU*(i+.5)/6; p.paraf((r*1.15*cos(a),r*1.15*sin(a),-(z-.0115)),(0,0,-1),.0019,g=i)
        p.soh=o; p.pop(); return c
def orelha_mec(s,p,sx,k=1,mat='latao'):
    q=s.orE if sx<0 else s.orD; q=q+V(-sx*.012,.004,.0); p.push(q); X='x' if sx>0 else '-x'; p.rev([(0,.018),(.012,.018),(.0145,.0145),(.0145,.011),(.0225,.0095),(.0255,.006),(.0255,-.012),(0,-.012)],mat,ax=X,seg=(56,16)); p.eng(.0195*k,12,.005,'cobre',(sx*.0125,0,0),'x',furo=.4); p.sext((sx*.018,0,0),(sx,0,0),.0062); p.pop(); return q
def oculos(s,p,y,z,ang=0,mat='latao',lente='vidro',r=.024,tira='couro_e',S=None):
    """óculos de proteção na testa ou no chapéu"""
    for sx in(-1,1):
        p.push((sx*.033,y,z),ry(-sx*.16)@rx(ang)); p.rev([(r*.62,.0),(r*.62,.012),(r*.8,.0145),(r,.012),(r,.004),(r*1.1,.0),(r*1.1,-.012),(r*.9,-.016)],mat,ax='-z',seg=(56,16)); p.rev([(0,.0095),(r*.63,.0075)],lente,ax='-z',seg=(40,12),b=0); p.pop()
        for i in range(8): pass
    p.haste((-.012,y,z-.004),(.012,y,z-.004),.0035,mat,seg=(16,6))
