# Refaz as armas no Blender a partir do gabarito gravado do jogo: mesmas medidas e encaixes, peças usinadas de verdade.
import mats; mats.ESC=2.3
from assa import *
G=json.load(open(AQUI+'armas.json')); ST=G['sty']
MAT=dict(brass='latao',brassD='latao_v',latao='latao',ouro='ouro',copper='cobre',cobre='cobre',steel='aco',gun='gun',azul='azulado',iron='ferro',black='chumbo',soot='fuligem',velho='ferro',tubo='gun',wood='madeira',woodL='madeira_c',woodD='madeira_e',leather='couro',leatherD='couro_e',leatherR='couro_v',bronze='bronze',rubber='borracha',enamel='esmalte',red='carmim',oliva='oliva',verdi='verde',loco='verde',linho='linho',vidro='vidro',cal='esmalte')
METAL={'bronze','latao','latao_v','ouro','cobre','aco','gun','azulado','ferro','chumbo'}; MADEIRA={'madeira','madeira_c','madeira_e'}
def lin(h): c=[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
def mt(s):
    if s is None: return 'aco'
    if isinstance(s,list):
        c=lin(int(s[0])); 
        if len(s)>3 and s[3]>0: return 'luz:'+','.join(f'{x:.3f}' for x in c)
        return 'aco' if s[1]>.5 else 'esmalte'
    if s in MAT: return MAT[s]
    return 'luz:'+','.join(f'{x:.3f}' for x in lin(int(ST[s][0])))
def eul(r): r=[x or 0 for x in r]+[0]*3; return ry(r[1])@rx(r[0])@rz(r[2])
def talha(p,w,h,d,mat,t,R,cheio=1):
    """madeira esculpida: seção arredondada, barriga leve e pontas boleadas"""
    D=np.array([w,h,d]); ax=int(np.argmax(D)); o=[i for i in range(3) if i!=ax]; L,a,b=D[ax],D[o[0]]/2,D[o[1]]/2; e=min(a,b)*.55/L
    def fn(hi):
        n=36 if hi else 14; T=np.linspace(0,1,34) if hi else np.array([0,.035,.12,.5,.88,.965,1]); v=[]
        for q in T:
            k=min(q,1-q); s=1 if k>=e else .72+.28*math.sqrt(max(0,1-(1-k/e)**2)); s*=1+.035*sin(pi*q)*cheio
            for i in range(n):
                an=TAU*i/n; c,z=cos(an),sin(an); ex=2/3.6; x=np.zeros(3); x[ax]=(q-.5)*L; x[o[0]]=a*s*math.copysign(abs(c)**ex,c); x[o[1]]=b*s*math.copysign(abs(z)**ex,z); v.append(x)
        F=grade(len(T),n,cv=True)+[tuple(range(n))[::-1],tuple((len(T)-1)*n+i for i in range(n))]; return v,F
    h,l=fn(True),fn(False); Mx=p.M@T4(t,R); g=lambda x:(np.asarray(x[0])@Mx[:3,:3].T+Mx[:3,3],x[1]); WOOD.append((g(h),mat,p.osso))
    if L<.34 and min(a,b)>.009: # painel quadriculado nas laterais
        fino=o[0] if a<b else o[1]
        def qd(hi):
            v=[];n=16;m=40
            for i in range(m+1):
                q=.2+.6*i/m
                for j in range(n+1):
                    u=(j/n*2-1)*.62; x=np.zeros(3); x[ax]=(q-.5)*L; gr=[k for k in o if k!=fino][0]; A=max(a,b); B=min(a,b); x[gr]=u*A; x[fino]=(B*(1+.035*sin(pi*q)))*(1-abs(u)**3.6)**(1/3.6)+.0006; v.append(x)
            F=grade(m+1,n+1); nn=normais(np.array(v),F).sum(0); return v,F if nn[fino]>0 else [f[::-1] for f in F]
        ost=p.soh; p.soh=True; p.par(qd,'madeira_q',t,R); D2=np.eye(3); D2[fino,fino]=-1; p.push(t,R@D2); p.par(qd,'madeira_q'); p.pop(); p.soh=ost
WOOD=[]; FI=0 # FI: a peça foi marcada firme() no jogo
def esculpe(p):
    """funde os blocos de madeira que se tocam em uma peça só, com transições suaves"""
    B=WOOD[:]; WOOD.clear(); gr=[]
    for x in B:
        lo,hi=x[0][0].min(0)-.001,x[0][0].max(0)+.001; j_=[g for g in gr if g[0]==x[1] and any((lo<h).all() and (l<hi).all() for l,h in g[2])]
        n=[x[1],[x],[(lo,hi)]]
        for g in j_: n[1]+=g[1]; n[2]+=g[2]
        gr=[g for g in gr if not any(g is h for h in j_)]
        gr.append(n)
    from cab import junta_v
    for mat,L,_ in gr:
        v,f=junta_v([x[0] for x in L]); me=bpy.data.meshes.new('w'); me.from_pydata(v.tolist(),[],f); ob=bpy.data.objects.new('w',me); bpy.context.scene.collection.objects.link(ob); r=ob.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=.0021; e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); a=np.array([x.co for x in e.vertices]); g=[tuple(q.vertices) for q in e.polygons]; bpy.data.objects.remove(ob); a=alisa(a,g,9 if len(L)>1 else 4,.6)
        me=bpy.data.meshes.new('w'); me.from_pydata(a.tolist(),[],g); ob=bpy.data.objects.new('w',me); bpy.context.scene.collection.objects.link(ob); d=ob.modifiers.new('d','DECIMATE'); d.ratio=min(1,(260+260*len(L))/(2*len(g))); e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); lv=np.array([x.co for x in e.vertices]); lf=[tuple(q.vertices) for q in e.polygons]; bpy.data.objects.remove(ob); st=p.M; p.M=np.eye(4); p.malha((a,g),(lv,lf),mat); p.M=st
def bloco(p,w,h,d,mat,t,R,r=None):
    D=sorted((w,h,d)); 
    if mat in MADEIRA and D[2]>.045 and D[0]>.012: return talha(p,w,h,d,mat,t,R)
    if mat=='madeira_e' and D[2]<.02 and p.nome!='mag' and not FI: return
    o=p.soh; p.soh=o or not FI and (D[2]<.013 or D[1]<.0052 or (D[0]<.003 and D[2]<.05) or mat=='madeira_e' and D[2]<.03); b=min(r or max(.0009,D[0]*.13),D[0]*.42,.006); p.caixa(w,h,d,mat,t,R,b=b,lo=1 if D[0]>.016 else 0)
    if mat in METAL and D[1]>.034 and D[2]>.06 and D[0]>.012 and not p.soh: # tampa aparafusada nas faces grandes
        q=[w,h,d]; ax=int(np.argmin(q)); o2=[i for i in range(3) if i!=ax]; A,B=q[o2[0]],q[o2[1]]; m=.0052; tam=[0,0,0]; tam[ax]=.0016; tam[o2[0]]=A-2*m; tam[o2[1]]=B-2*m; p.soh=True; p.push(t,R)
        for sg in(-1,1):
            c=[0,0,0]; c[ax]=sg*(q[ax]/2+.0001); p.caixa(*tam,mat,c,b=.0007); n=[0,0,0]; n[ax]=sg
            for u in(-1,1):
                for v in(-1,1): s=list(c); s[ax]+=sg*.0008; s[o2[0]]=u*(A/2-m-.0042); s[o2[1]]=v*(B/2-m-.0042); p.paraf(s,n,.0021,'latao' if mat!='latao' else 'aco',g=u+v*2)
        p.pop()
    p.soh=o
SX={'y':'y','z':'z','x':'-x'}
def anel(p,R,r,mat,t,ax,arco):
    Q={'z':np.eye(3),'y':rx(pi/2),'x':ry(pi/2)}[ax or 'z']; 
    if arco is None or arco>TAU-.01:
        def fn(h):
            n=56 if h else nl(10+R*190,8); m=14 if h else 5; v=[((R+r*cos(TAU*j/m))*cos(TAU*i/n),(R+r*cos(TAU*j/m))*sin(TAU*i/n),r*sin(TAU*j/m)) for i in range(n) for j in range(m)]; return v,grade(n,m,cu=True,cv=True)
        p.par(fn,mat,t,Q)
    else: p.push(t,Q); p.tubo([(R*cos(arco*i/8),R*sin(arco*i/8),0) for i in range(9)],r,mat,n=(4,1),seg=(14,5)); p.pop()
def nseg(r): return int(min(28,max(7,8+r*520)))
def afasta(P,m):
    """contorno recuado m para dentro (para sobrechapas)"""
    P=np.array(P); A=np.sum(P[:,0]*np.roll(P[:,1],-1)-np.roll(P[:,0],-1)*P[:,1]); s=1 if A>0 else -1; a=np.roll(P,1,0); b=np.roll(P,-1,0); u=P-a; v=b-P; u/=np.linalg.norm(u,axis=1)[:,None]+1e-12; v/=np.linalg.norm(v,axis=1)[:,None]+1e-12; n1=np.stack([-u[:,1],u[:,0]],1)*s; n2=np.stack([-v[:,1],v[:,0]],1)*s; n=n1+n2; n/=np.linalg.norm(n,axis=1)[:,None]+1e-12; return P+n*m/np.clip((n*n1).sum(1),.45,1)[:,None]
def enxuga(P,t):
    """tira pontos quase alinhados (Douglas-Peucker em contorno fechado)"""
    P=[tuple(x) for x in P]
    def dp(L):
        if len(L)<3: return L
        a,b=np.array(L[0]),np.array(L[-1]); d=b-a; l=np.linalg.norm(d)+1e-12; D=[abs((q[0]-a[0])*d[1]-(q[1]-a[1])*d[0])/l for q in L]; i=int(np.argmax(D)); return dp(L[:i+1])[:-1]+dp(L[i:]) if D[i]>t else [L[0],L[-1]]
    k=int(np.argmax([np.hypot(x-P[0][0],y-P[0][1]) for x,y in P])); return dp(P[:k+1])[:-1]+dp(P[k:]+P[:1])[:-1]
def lamina(P,e,x=0.,r=0.,seg=3):
    """prisma do contorno P (z, y) com espessura e; quinas do perímetro boleadas"""
    n=len(P); v=[(x-e/2,y,z) for z,y in P]+[(x+e/2,y,z) for z,y in P]; A=sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n)); f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    if A<0: f=[t[::-1] for t in f]
    if not r: return np.array(v,float),f
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); ob=bpy.data.objects.new('l',me); bpy.context.scene.collection.objects.link(ob); b=ob.modifiers.new('b','BEVEL'); b.width=r; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.72; b.use_clamp_overlap=False; m=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); a=np.array([q.co for q in m.vertices]); g=[tuple(q.vertices) for q in m.polygons]; bpy.data.objects.remove(ob); return a,g
def perfil(p,P,e,mat,x,r):
    if mat in MADEIRA: v,f=lamina(P,e,x,min(r,e*.44),5); M_=p.M; WOOD.append(((v@M_[:3,:3].T+M_[:3,3],f),mat,p.osso)); return
    L_=enxuga(P,.0005); zs=[a for a,_ in P]; ys=[b for _,b in P]; W_,H_=max(zs)-min(zs),max(ys)-min(ys); o=p.soh; p.soh=o or not FI and (max(W_,H_)<.013 or min(W_,H_)<.0045)
    p.malha(lamina(P,e,x,min(r,e*.3)),lamina(L_,e,x,min(r,e*.3) if r>.0024 else 0,1),mat)
    if mat in METAL and e>.02 and min(W_,H_)>.03 and not p.soh: # sobrechapa rasa com parafusos, acompanhando o contorno
        p.soh=True; Q=enxuga(afasta(P,.0062),.0003)
        if abs(sum(Q[i][0]*Q[(i+1)%len(Q)][1]-Q[(i+1)%len(Q)][0]*Q[i][1] for i in range(len(Q))))>.0012: p.malha(lamina(Q,e+.0017,x,.0006),None,mat)
    p.soh=o
def op(p,q):
    global FI; FI=q.get('f',0); n=q['op']; m=np.array(q['m'],float).reshape(4,4).T if 'm' in q else np.eye(4); st=p.M.copy(); p.M=p.M@m; a=q.get('a',[])+[None]*12; o=p.soh
    try:
        if n in('box','rb'): bloco(p,a[0],a[1],a[2],mt(a[3]),[x or 0 for x in a[4:7]],eul(a[7:10]),a[10] if n=='rb' else None)
        elif n=='perfil': perfil(p,a[0],a[1],mt(a[2]),a[3] or 0,.0016 if a[4] is None else a[4])
        elif n=='zigrina':
            p.soh=True
            for k in(-1,1): p.malha(lamina(a[0],.0011,(a[2] or 0)+k*(a[1]/2-.0001),.0003,1),None,'madeira_q')
        elif n=='cyl':
            r1,r2,h,s,x,y,z,ax,sg,ab=a[:10]; M_=mt(s); r=max(r1,r2); p.soh=o or not FI and (r<.0032 or (h<.004 and r<.008)); sg=sg or 14; sgs=(sg,sg) if sg<8 else (64 if r>.02 else 40,nseg(r)); b=min(.0014,h*.2,r*.2)
            if ab: e=.0014; P_=[(r2-e,-h/2),(r2,-h/2),(r1,h/2),(r1-e,h/2),(r2-e,-h/2)]
            else: P_=[(0,-h/2),(r2,-h/2),(r1,h/2),(0,h/2)]
            p.rev(P_,M_,(x or 0,y or 0,z or 0),SX[ax or 'y'],sgs,b if sg>=8 else 0)
        elif n=='sph': r,s,x,y,z,ex,ey,ez=a[:8]; p.soh=o or not FI and r<.0052; p.esf(r,mt(s),(x,y,z),(ex or 1,ey or 1,ez or 1),seg=(36 if r>.01 else 16,nseg(r)))
        elif n=='dome': r,s,x,y,z,k,RX,RY,RZ=a[:9]; k=1 if k is None else k; p.soh=o or not FI and r<.005; p.rev([(r*cos(u),r*k*sin(u)) for u in np.linspace(0,pi/2,9)][::1]+[],mt(s),(x,y,z),R=eul((RX,RY,RZ)),seg=(48,nseg(r)),b=0)
        elif n=='tor': R,r,s,x,y,z,ax,arco=a[:8]; p.soh=o or not FI and r<.0013 and R<.03; anel(p,R,r,mt(s),(x or 0,y or 0,z or 0),ax,arco)
        elif n=='cap': r,l,s,x,y,z,RX,RY,RZ=a[:9]; c=[(r*sin(u),-l/2-r*cos(u)) for u in np.linspace(0,pi/2,6)]; p.rev(c+[(u,-v) for u,v in c[::-1]],mt(s),(x,y,z),R=eul((RX,RY,RZ)),seg=(32,nseg(r)),b=0)
        elif n=='lathe':
            pts,s,x,y,z,ax,sg,sx,sz=a[:9]; sg=sg or 18; r=max(u for u,_ in pts); p.soh=o or not FI and r<.004; p.rev(pts,mt(s),(x or 0,y or 0,z or 0),ax or 'y',((sg,sg) if sg<8 else (64 if r>.02 else 40,nseg(r))),b=min(.0012,r*.12) if sg>=8 else 0,sx=sx or 1,sz=sz or 1)
        elif n=='tube': pts,r,s=a[:3]; p.soh=o or not FI and r<.0012; p.tubo(pts,r,mt(s),n=(8,2),seg=(18,6 if r>.004 else 5))
        elif n=='gear': r,t,d,s,x,y,z,ax,fu,sp=a[:10]; p.soh=o or not FI and r<.0065; p.eng(r,int(t),d,mt(s),(x or 0,y or 0,z or 0),ax or 'z',furo=fu or .34,raios=int(sp or 0),b=min(.0007,d*.2),lo=r>.02)
        elif n=='limb': A,B,r1,r2,s=a[:5]; p.soh=o or not FI and max(r1,r2)<.0022; p.haste(A,B,r1,mt(s),r2=r2,seg=(28,nseg(max(r1,r2))),bv=min(.0008,r1*.2))
        elif n=='paraf':
            r,x,y,z,ax,s=a[:6]; ax=ax or 'x'; d={'x':V(1,0,0),'y':V(0,1,0),'z':V(0,0,1)}[ax.replace('-','')]*(-1 if ax[0]=='-' else 1); p.paraf((x,y,z),d,r*1.12,mt(s),g=x*300+z*170)
        elif n=='mola': R,r,l,vt,s,x,y,z,ax=a[:9]; d={'x':V(1,0,0),'y':V(0,1,0),'z':V(0,0,1)}[ax or 'z']*l/2; c=V(x,y,z); p.mola(c-d,c+d,R,r,vt,mt(s))
        elif n=='voluta':
            R,r,s,x,y,z,ax,gi,mm=a[:9]; ax=ax or 'x'; gi=gi or 0; mm=1 if mm is None else mm; P_=[]
            for i in range(23): t=i/22; an=gi+mm*t*9.2; q_=R*(1-t*.88); c,e=cos(an)*q_,sin(an)*q_; P_.append((x,y+e,z+c) if ax=='x' else (x+c,y,z+e) if ax=='y' else (x+c,y+e,z))
            p.soh=True; p.tubo(P_,lambda u,r=r:r*(1.15-.6*u),mt(s),n=(5,1),seg=(10,4))
        elif n=='fila': k,A,B,r,s=a[:5]; p.soh=True; [p.esf(r,mt(s),V(*A)+(V(*B)-V(*A))*(i/(k-1) if k>1 else .5),seg=(16,6)) for i in range(int(k))]
        elif n=='dial':
            r,x,y,z,RX,RY=a[:6]; la,es=mt(q['al'][0]),mt(q['al'][1]); p.push((x,y,z),ry(RY or 0)@rx(RX or 0)); p.rev([(0,-r*.3),(r*1.1,-r*.3),(r*1.2,-r*.15),(r*1.2,r*.3),(r*1.1,r*.42),(r*1.0,r*.42),(r*.95,r*.27),(0,r*.27)],la,ax='z',seg=(64,20),b=r*.05); p.rev([(0,r*.29),(r*.96,r*.29)],es,ax='z',seg=(56,20),b=0); p.soh=True
            for i in range(25): an=-2.2+i*4.4/24; g=i%3==0; p.caixa(r*(.05 if g else .025),r*(.2 if g else .1),r*.03,'tinta',(sin(an)*r*.8,cos(an)*r*.8,r*.3),rz(-an),b=r*.004)
            p.pop()
        elif n=='raw':
            v=np.array(q['v'],float).reshape(-1,3); a_=[x or 0 for x in q['a']]+[0]*6; v=v@eul(a_[3:6]).T+V(*a_[:3]); ix=np.array(q['i'] if q['i'] else range(len(v))).reshape(-1,3); u,inv=np.unique(np.round(v,5),axis=0,return_inverse=True); f=[tuple(t) for t in inv.ravel()[ix] if len(set(t))==3]
            me=bpy.data.meshes.new('r'); me.from_pydata(u.tolist(),[],f); ob=bpy.data.objects.new('r',me); bpy.context.scene.collection.objects.link(ob); acerta_ob(ob,[True]*len(f)); d_=ob.modifiers.new('d','DECIMATE'); d_.decimate_type='DISSOLVE'; d_.angle_limit=.03; b_=ob.modifiers.new('b','BEVEL'); b_.width=.0011; b_.segments=3; b_.limit_method='ANGLE'; b_.angle_limit=.6; e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); hv=np.array([x.co for x in e.vertices]); hf=[tuple(t.vertices) for t in e.polygons]; bpy.data.objects.remove(ob); p.malha((hv,hf),(u,f),mt(q['s']))
    finally: p.soh=o; p.M=st
def texto(p,s,h,mat,t,R,e=.0007):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=h; c.extrude=e/2; c.bevel_depth=e*.35; c.align_x='CENTER'; c.align_y='CENTER'; o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o); m=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); v=np.array([x.co for x in m.vertices]); f=[tuple(q.vertices) for q in m.polygons]; bpy.data.objects.remove(o); q=p.soh; p.soh=True; p.push(t,R); p.malha((v,f),None,mat); p.pop(); p.soh=q
NOMES=dict(rifle='MK. IV',smg='HUMMINGBIRD',bacamarte='BOILER & CO.',agulha='NEEDLE',gatling='GATLING 76',arco='ARC CARBINE',revolver='DUCHESS',mola='VAPOR',magneto='MAGNETO',pregos='AUTO NAILER',vespa='WASP',bomba='STOKER',alavanca='SWALLOW',lewis='SKILLET 47',sinal='FLARE')
def placa_nome(p,recs,nome):
    """plaqueta gravada na maior face lateral metálica do corpo"""
    best=None
    for q in recs:
        if q['op'] not in('box','rb') or any(abs(x or 0)>.01 for x in q['a'][7:10]) or mt(q['a'][3]) not in METAL: continue
        w,h,d=q['a'][:3]; M_=np.array(q['m']).reshape(4,4).T
        if abs(M_[:3,:3]-np.eye(3)).max()>.01: continue
        s=min(h*1.8,d)
        if h>.02 and (best is None or s>best[0]): x,y,z=[a or 0 for a in q['a'][4:7]]; best=(s,x-w/2+M_[0,3],y+M_[1,3],z+M_[2,3],h,d)
    if not best: return
    s,x,y,z,h,d=best; H_=min(.013,h*.34); L_=min(d*.62,len(nome)*H_*.62+.012); R=ry(-pi/2); q=p.soh; p.soh=True; p.push((x-.0011,y-h*.02,z+d*.02),R); p.caixa(L_,H_*1.35,.0016,'latao',b=.0006); [p.paraf((sx*(L_/2-.003),0,.0008),(0,0,1),.0013,'aco') for sx in(-1,1)]; p.pop(); p.soh=q; texto(p,nome,H_*.78,'tinta',(x-.0022,y-h*.02,z+d*.02),R)
def monta(id):
    d=G['arma'][id]['p']; o={}
    for k,recs in d.items():
        p=Peca(k)
        WOOD.clear(); [op(p,q) for q in recs]; esculpe(p)
        if k=='body' and id in NOMES: placa_nome(p,recs,NOMES[id])
        o[k]=p
    return o
def lo3(nome,p):
    V_=[];F_=[];SL=[];o=0
    for v,f,m,l,b in p.L: V_.append(v);F_+=[tuple(i+o for i in q) for q in f];SL+=[acertar(v,f,m)]*len(f);o+=len(v)
    me=bpy.data.meshes.new(nome); me.from_pydata(np.concatenate(V_).tolist(),[],F_); ob=bpy.data.objects.new('lo_'+nome,me); bpy.context.scene.collection.objects.link(ob); acerta_ob(ob,SL); me=ob.data; me.validate(); t=ob.modifiers.new('t','TRIANGULATE'); dg=bpy.context.evaluated_depsgraph_get(); n=bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data=n; suaviza(ob,.62); return ob
def assa_arma(id,partes,px,spp,so_malha=False):
    LO={k:lo3(k,p) for k,p in partes.items() if p.L}; log(id,{k:(p.conta()) for k,p in partes.items()},'jogo',sum(len(o.data.polygons) for o in LO.values())); uv(list(LO.values()),{k:1 for k in LO},None,.0018); R={}
    for k,o in LO.items(): me=o.data; v0=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',v0); lv=np.zeros(len(me.loops),int); me.loops.foreach_get('vertex_index',lv); u=np.zeros(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',u); R[k]=dict(v=v0.reshape(-1,3)[lv],n=np.array([x.vector for x in me.corner_normals]),u=u.reshape(-1,2))
    import pickle; pickle.dump(R,open(OUT+f'arma_{id}.pkl','wb')); HI=[]
    for i,k in enumerate(LO): h=para_blender(partes[k].H,'hi_'+k); h.location=(i*2,0,3); LO[k].location=(i*2,0,3); HI.append(h)
    bake(HI,list(LO.values()),'arma_'+id,px,px,('cor','orm','normal','ao'),spp,.0032,.009,.05); log('pronta',id)
ONDE=lambda d,k:d[dict(spin='gp',bolt='bp',cano='H',gat='gt',culatra='fp',cao='hp').get(k,'')] if k in('spin','bolt','cano','gat','culatra','cao') else (0,0,0) # origem de cada peça móvel
def nova(): limpa(); M.clear(); m_saidas.clear(); kit.KL=1.0
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='ver':
        for id in a[1:]:
            nova(); L=Peca(); d=G['arma'][id]
            for k,p in monta(id).items(): T=T4(ONDE(d,k)); L.junta(p,T)
            log(id,L.conta()); para_blender(L.H,'h'); luzes(.35)
            for l in list(bpy.data.objects):
                if l.type=='LIGHT': q=V(*l.location)-V(0,1.1,0); l.location=V(0,0,-.2)+q*.3; olha(l,l.location,(0,0,-.2)); l.data.energy*=.12; l.data.size*=.4
            foto(f'a_{id}.png',(-.85,.3,.42),(0,.0,-.16),w=1100,h=620,lente=62,spp=40); log('foto',id)
    else:
        px=2048; spp=dict(cor=2,orm=2,normal=3,ao=10)
        if 'teste' in a: a.remove('teste'); px=512; spp=dict(cor=1,orm=1,masc=1,normal=2,ao=4)
        for id in (list(G['arma'])[:15] if a==['todas'] else a):
            nova(); 
            if id=='miras': P_={}; [P_.__setitem__(k,Peca(k)) or WOOD.clear() or [op(P_[k],q) for q in d['p']] or esculpe(P_[k]) for k,d in G['mira'].items()]; assa_arma('miras',P_,px,spp)
            else: assa_arma(id,monta(id),px,spp)
