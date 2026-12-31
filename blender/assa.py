# Assa os modelos detalhados nas malhas do jogo e exporta: soldados (atlas 4096x2048) e mãos em primeira pessoa (2048).
import kit; from cabs6 import *; import equip, json, time, sys, struct
from mathutils.kdtree import KDTree
T0=time.time(); OUT=AQUI+'out/'; import os; os.makedirs(OUT,exist_ok=True)
def log(*a): print(round(time.time()-T0),*a,flush=True)
# ossos do MakeHuman -> ossos do jogo
GB=np.zeros((len(nomes),13))
for i,b in enumerate(nomes):
    L_=6 if b.endswith('.L') else 3; P_=11 if b.endswith('.L') else 9
    if b in('root','spine05') or b.startswith('pelvis'): GB[i,0]=1
    elif b=='spine04': GB[i,0]=.4;GB[i,1]=.6
    elif b.startswith('upperleg'): GB[i,P_]=1
    elif b.startswith(('lowerleg','foot','toe')): GB[i,P_+1]=1
    elif b.startswith('upperarm'): GB[i,L_]=1
    elif b.startswith('lowerarm'): GB[i,L_+1]=1
    elif b.startswith(('wrist','finger','metacarpal')): GB[i,L_+2]=1
    elif b=='neck01': GB[i,1]=.8;GB[i,2]=.2
    elif b=='neck02': GB[i,1]=.4;GB[i,2]=.6
    elif b.startswith(('spine','clavicle','shoulder','breast')): GB[i,1]=1
    else: GB[i,2]=1
WJ=W0@GB; bvx=np.unique(np.concatenate([np.array(q) for g in('body','helper-tights') for q in faces_de(g)])); kd=KDTree(len(bvx)); [kd.insert(HV[a],i) for i,a in enumerate(bvx)]; kd.balance()
def auto(v,permit=None,k=14,s=.03):
    W=np.zeros((len(v),13))
    for i,p in enumerate(v):
        for q,ix,d in kd.find_n(p,k): W[i]+=WJ[bvx[ix]]*math.exp(-(d/s)**2)+1e-9*WJ[bvx[ix]]
    if permit is not None: m=np.zeros(13); m[list(permit)]=1; W=W*m; W[W.sum(1)<1e-12,permit[0]]=1
    return W/W.sum(1,keepdims=True)
def pesos(mod,mat,osso,v,nf):
    if mod.startswith('cab'): return auto(v,(1,2)) if mat.startswith('pele') or mat=='time' and len(v)>60 and v[:,1].mean()<j('head')[1]-.03 else None
    if mod in('tronco','calca') and mat in('time','linho','calca') and nf>60: return auto(v,(0,1,3,6,9,11),s=.045)
    if mod=='bracoH' and mat=='linho': return auto(v,(1,3))
    if mod=='bracoH' and mat.startswith('pele'): return auto(v,(3,4))
    if mod in('bota','pernaM') and mat=='calca': return auto(v,(9,10,0) if mod=='bota' else (9,0),s=.045)
    if mod=='kit_welder' and mat=='couro_c': return auto(v,(1,0,9,11),s=.06)
    return None
def lo_obj(nome,p,alvo):
    """uma malha por módulo, com ossos por vértice, já reduzida ao orçamento"""
    V_=[];F_=[];W=[];o=0
    for v,f,m,l,b in p.L:
        w=pesos(nome,m,b,v,len(f)); 
        if w is None: w=np.zeros((len(v),13)); w[:,b]=1
        V_.append(v);F_+=[tuple(i+o for i in q) for q in f];W.append(w);o+=len(v)
    v=np.concatenate(V_);W=np.concatenate(W); me=bpy.data.meshes.new(nome); me.from_pydata(v.tolist(),[],F_); ob=bpy.data.objects.new('lo_'+nome,me); bpy.context.scene.collection.objects.link(ob); SL=[]
    for q in p.L: SL+=[acertar(q[0],q[1],q[2])]*len(q[1])
    sel([ob],ob); acerta_ob(ob,SL); me.validate(); gs=[ob.vertex_groups.new(name=str(b)) for b in range(13)]
    for b in range(13):
        for w in np.unique(np.round(W[:,b],2)):
            if w>0: gs[b].add([int(i) for i in np.where(np.round(W[:,b],2)==w)[0]],float(w),'REPLACE')
    T=sum(len(q)-2 for q in F_)
    t=ob.modifiers.new('t','TRIANGULATE')
    if T>alvo: k=ob.modifiers.new('d','DECIMATE'); k.ratio=alvo/T
    n=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()),preserve_all_data_layers=True,depsgraph=bpy.context.evaluated_depsgraph_get()); ob.modifiers.clear(); ob.data=n; n.materials.clear(); log(nome,'jogo',T,'->',len(n.polygons)); return ob
def sel(L,ativo):
    for o in list(bpy.data.objects):
        if o.name in bpy.context.view_layer.objects: o.select_set(False)
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active=ativo
def uv(obs,esc,metade=None,margem=.0016):
    """projeta, iguala a escala por área, aplica peso por módulo e empacota"""
    for o in obs:
        sel([o],o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(70),island_margin=0,area_weight=0,correct_aspect=False,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    sel(obs,obs[0]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    for o in obs:
        l=o.data.uv_layers.active.data; a=np.zeros(len(l)*2); l.foreach_get('uv',a); l.foreach_set('uv',a*esc[o.name[3:]])
    sel(obs,obs[0]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=margem,shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT'); t=0
    for o in obs:
        l=o.data.uv_layers.active.data; a=np.zeros(len(l)*2); l.foreach_get('uv',a); a=a.reshape(-1,2); q=a.reshape(-1,3,2); e1=q[:,1]-q[:,0]; e2=q[:,2]-q[:,0]; t+=abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum()/2
        if metade is not None: a[:,0]=a[:,0]*.5+metade*.5
        l.foreach_set('uv',a.ravel())
    log('ocupação do atlas',round(t,3))
def bake(hi,lo,nome,w,h,passos,spp,cage=.007,raio=.022,dao=.22):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.use_denoising=False; s.cycles.max_bounces=0; s.cycles.use_adaptive_sampling=False; s.world=bpy.data.worlds.new('w') if not s.world else s.world; s.world.light_settings.distance=dao; im=bpy.data.images.new('alvo',w,h,float_buffer=True); im.colorspace_settings.name='Non-Color'
    ms=bpy.data.materials.new('alvo'); ms.use_nodes=True; n=ms.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; ms.node_tree.nodes.active=n
    for o in lo: o.data.materials.clear(); o.data.materials.append(ms)
    b=s.render.bake; b.use_selected_to_active=True; b.cage_extrusion=.007; b.max_ray_distance=.022; b.margin=6; b.margin_type='EXTEND'; b.use_clear=False
    for ps in passos:
        passo(ps); s.cycles.samples=spp[ps]; im.pixels.foreach_set(np.zeros(w*h*4,np.float32)+(.5 if ps=='normal' else 0)); t=time.time()
        for k,(H,L) in enumerate(zip(hi,lo)):
            for q in hi+lo: q.hide_render=q not in(H,L)
            sel([H,L],L); bpy.ops.object.bake(type={'normal':'NORMAL','ao':'AO'}.get(ps,'EMIT'),use_selected_to_active=True,cage_extrusion=cage,max_ray_distance=raio,margin=6,use_clear=False)
        a=np.zeros(w*h*4,np.float32); im.pixels.foreach_get(a); np.save(OUT+f'{nome}_{ps}.npy',a.reshape(h,w,4)[::-1,:,:3].astype(np.float16)); log('assado',nome,ps,round(time.time()-t),'s')
def exporta(obs,arq,extra=None,far=None):
    """posições, normais, uv, ossos (até 4) por módulo"""
    R={}
    for o in obs:
        me=o.data; nm=o.name[3:]; N=len(me.polygons); v=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); lv=np.zeros(len(me.loops),int); me.loops.foreach_get('vertex_index',lv); u=np.zeros(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',u); u=u.reshape(-1,2); cn=np.array([x.vector for x in me.corner_normals]); W=np.zeros((len(v),13))
        for i,x in enumerate(me.vertices):
            for g in x.groups: W[i,g.group]=g.weight
        R[nm]=dict(v=v[lv],n=cn,u=u,w=W[lv]/np.maximum(W[lv].sum(1,keepdims=True),1e-6),vi=lv)
    import pickle; pickle.dump(R,open(OUT+arq,'wb'))
def suaviza(ob,a=.7):
    sel([ob],ob); bpy.ops.object.shade_smooth_by_angle(angle=a)
if __name__=='__main__':
    limpa(); M.clear(); m_saidas.clear(); kit.KL=.72; teste='teste' in sys.argv
    mods={}; marcos={}
    def mod(n,fn):
        p=Peca(n); r=fn(p); mods[n]=p; log(n,p.conta()); return r
    mods['tronco']=tronco(); mods['caldeira']=caldeira(); mods['calca']=calca(); mod('bracoH',bracoH); mods['maoH']=monta_mao(); mods['bracoM']=monta_mec_braco(); mod('bota',lambda p:(bota(p),joelheira(p))); mods['pernaM']=monta_perna_mec()
    for n in SEIS: 
        def f(p,n=n): p.osso=2; h=SEIS[n](p); marcos['cab_'+n]=h.M
        mod('cab_'+n,f)
    for n in SEIS: mod('kit_'+n,equip.EQ[n])
    orc=dict(tronco=5200,caldeira=1900,calca=700,bracoH=1500,maoH=1300,bracoM=5600,bota=2000,pernaM=4400); esc=dict(tronco=1,caldeira=.95,calca=.7,bracoH=1.05,maoH=1.35,bracoM=1.15,bota=.9,pernaM=1.05)
    for n in SEIS: orc['cab_'+n]=5600; esc['cab_'+n]=1.75; orc['kit_'+n]=2600; esc['kit_'+n]=.95
    esc['kit_top']=.72
    LO={n:lo_obj(n,p,orc[n]) for n,p in mods.items()}; A=[n for n in mods if not n.startswith(('cab','kit'))]; B=[n for n in mods if n not in A]
    for o in LO.values(): suaviza(o)
    uv([LO[n] for n in A],esc,0); uv([LO[n] for n in B],esc,1); exporta(list(LO.values()),'soldados.pkl')
    # versão de longe
    FA=[]
    for n,o in LO.items():
        q=o.copy(); q.data=o.data.copy(); q.name='lo_'+n+'~'; bpy.context.scene.collection.objects.link(q); k=q.modifiers.new('d','DECIMATE'); k.ratio=.24 if n!='calca' else .4; dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(q.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); q.modifiers.clear(); q.data=me; suaviza(q,1.2); FA.append(q)
    exporta(FA,'soldados_longe.pkl'); log('longe',sum(len(o.data.polygons) for o in FA)); [bpy.data.objects.remove(o) for o in FA]
    HI=[]
    for i,(n,p) in enumerate(mods.items()):
        h=para_blender(p.H,'hi_'+n,marcos=marcos.get(n)); d=((i%5)*3.0,0,(i//5)*3.0+3); h.location=d; LO[n].location=d; HI.append(h)
    w,h=(2048,1024) if teste else (4096,2048); bake(HI,[LO[n] for n in mods],'soldados',w,h,(['normal','ao'] if teste else ['cor','orm','masc','normal','ao']),dict(cor=1 if teste else 2,orm=1 if teste else 2,masc=1 if teste else 2,normal=1 if teste else 4,ao=4 if teste else 10)); log('fim')
