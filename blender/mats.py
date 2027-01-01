# Materiais procedurais no Blender, com saída de cor, aspereza, metal e máscara (cor do time, brilho) para assar.
import bpy
ESC=1.0  # armas de perto usam grão mais fino
class N:
    def __init__(s,m): s.t=m.node_tree; s.n=s.t.nodes; s.l=s.t.links
    def no(s,tp,**k):
        n=s.n.new(tp)
        for a,b in k.items(): setattr(n,a,b)
        return n
    def liga(s,a,b): s.l.new(a,b)
    def val(s,x,sk):
        if hasattr(x,'is_output'): s.liga(x,sk)
        else: sk.default_value=x if not isinstance(x,tuple) or len(x)==4 or sk.type=='VECTOR' else (*x,1)
    def mat(s,op,a,b=0,c=0,cl=False):
        n=s.no('ShaderNodeMath',operation=op,use_clamp=cl); s.val(a,n.inputs[0]); s.val(b,n.inputs[1]); s.val(c,n.inputs[2]); return n.outputs[0]
    def mix(s,f,a,b,modo='MIX'):
        n=s.no('ShaderNodeMix',data_type='RGBA',blend_type=modo); s.val(f,n.inputs[0]); s.val(a,n.inputs[6]); s.val(b,n.inputs[7]); return n.outputs[2]
    def coord(s): 
        if not hasattr(s,'_c'): s._c=s.no('ShaderNodeTexCoord').outputs['Object']
        return s._c
    def escala(s,x,y,z):
        n=s.no('ShaderNodeMapping'); s.liga(s.coord(),n.inputs[0]); n.inputs['Scale'].default_value=(x*ESC,y*ESC,z*ESC); return n.outputs[0]
    def ruido(s,e,det=4,ru=.55,v=None,dist=0):
        n=s.no('ShaderNodeTexNoise'); s.liga(v or s.coord(),n.inputs['Vector']); n.inputs['Scale'].default_value=e*(ESC if v is None else 1); n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=ru; n.inputs['Distortion'].default_value=dist; return n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0]
    def voro(s,e,f='F1',v=None):
        n=s.no('ShaderNodeTexVoronoi',feature=f); s.liga(v or s.coord(),n.inputs['Vector']); n.inputs['Scale'].default_value=e*(ESC if v is None else 1); return n.outputs['Distance']
    def faixa(s,x,a,b,c=0,d=1):
        n=s.no('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); s.val(x,n.inputs[0]); 
        for i,q in enumerate((a,b,c,d)): n.inputs[i+1].default_value=q
        return n.outputs[0]
    def ao(s,d=.02,am=8):
        n=s.no('ShaderNodeAmbientOcclusion',samples=am); n.inputs['Distance'].default_value=d/ESC; return n.outputs['AO']
    def quina(s,r=.0016):
        g=s.no('ShaderNodeNewGeometry'); b=s.no('ShaderNodeBevel',samples=4); b.inputs['Radius'].default_value=r/ESC; d=s.no('ShaderNodeVectorMath',operation='DOT_PRODUCT'); s.liga(b.outputs[0],d.inputs[0]); s.liga(g.outputs['Normal'],d.inputs[1]); return s.faixa(d.outputs['Value'],.995,.9)
    def bump(s,h,dist=.001,f=1,ant=None):
        n=s.no('ShaderNodeBump'); n.inputs['Strength'].default_value=f; n.inputs['Distance'].default_value=dist/ESC; s.val(h,n.inputs['Height']); 
        if ant: s.liga(ant,n.inputs['Normal'])
        return n.outputs[0]
def metal(q,cor,ru,pat=(.03,.025,.02),sujo=.6,patina=None,quina=1.6,risco=1):
    s=q; g=s.ruido(38,5,.62); f=s.ruido(9,3); ao=s.ao(.014); ed=s.mat('MULTIPLY',s.quina(),s.faixa(g,.3,.55)); fo=s.mat('MULTIPLY',s.faixa(ao,.92,.35),s.faixa(g,.2,.6),cl=True); fo=s.mat('MULTIPLY',fo,sujo)
    c=s.mix(s.faixa(f,.3,.7),tuple(x*.8 for x in cor),tuple(min(1,x*1.1) for x in cor)); 
    if patina: c=s.mix(s.mat('MULTIPLY',s.faixa(s.ruido(16,6,.65),.52,.68),patina[1]),c,patina[0])
    c=s.mix(fo,c,pat); c=s.mix(s.mat('MULTIPLY',ed,.8),c,tuple(min(1,x*quina+.02) for x in cor))
    ri=s.ruido(1,3,.6,s.escala(420,34,420)); r=s.mat('ADD',ru,s.mat('MULTIPLY',s.mat('SUBTRACT',g,.5),.34)); r=s.mat('ADD',r,s.mat('MULTIPLY',fo,.35)); r=s.mat('SUBTRACT',r,s.mat('MULTIPLY',ed,.12),cl=True); m=s.mat('SUBTRACT',1,s.mat('MULTIPLY',fo,.75))
    n=s.bump(s.mat('ADD',s.mat('MULTIPLY',ri,.5*risco),s.mat('MULTIPLY',s.ruido(300,2),.5)),.00025,.55); return c,r,m,n,(0,0,0)
def couro(q,cor,ru=.62,claro=2.1):
    s=q; g=s.ruido(24,5,.6); v=s.voro(420); v2=s.ruido(60,6,.7,dist=.6); ao=s.ao(.018); ed=s.mat('MULTIPLY',s.quina(.003),s.faixa(g,.35,.6)); c=s.mix(s.faixa(g,.3,.7),tuple(x*.62 for x in cor),tuple(x*1.25 for x in cor)); c=s.mix(s.faixa(v2,.5,.72,0,.5),c,tuple(x*.45 for x in cor)); c=s.mix(s.faixa(ao,.9,.3,0,.75),c,tuple(x*.25 for x in cor)); c=s.mix(s.mat('MULTIPLY',ed,.7),c,tuple(min(1,x*claro+.03) for x in cor)); r=s.mat('ADD',ru,s.mat('MULTIPLY',s.mat('SUBTRACT',g,.5),.4),cl=True); n=s.bump(s.mat('ADD',s.mat('MULTIPLY',v,.6),s.faixa(v2,.4,.6)),.0006,.7); return c,r,0,n,(0,0,0)
def pano(q,cor,time=0,trama=560,ru=.92,desb=.5):
    s=q; g=s.ruido(14,6,.65); fi=s.ruido(260,3); ao=s.ao(.03); w=s.no('ShaderNodeTexWave',wave_type='BANDS',bands_direction='DIAGONAL'); s.liga(s.coord(),w.inputs[0]); w.inputs['Scale'].default_value=trama*.32; w.inputs['Distortion'].default_value=1.2; w.inputs['Detail'].default_value=1; ed=s.quina(.004); c=s.mix(s.faixa(g,.3,.72),tuple(x*.7 for x in cor),tuple(x*1.22 for x in cor)); c=s.mix(s.mat('MULTIPLY',fi,.35),c,tuple(x*.6 for x in cor)); c=s.mix(s.faixa(ao,.92,.3,0,.7),c,tuple(x*.3 for x in cor)); c=s.mix(s.mat('MULTIPLY',ed,desb*.6),c,tuple(min(1,x*1.6+.03) for x in cor)); n=s.bump(s.mat('ADD',s.mat('MULTIPLY',w.outputs['Fac'] if 'Fac' in w.outputs else w.outputs[1],.10),s.mat('MULTIPLY',fi,.9)),.0007,.6); return c,ru,0,n,(time,0,0)
def liso(q,cor,ru,me=0,brilho=0,time=0):
    s=q; g=s.ruido(30,4); return s.mix(s.faixa(g,.3,.7),tuple(x*.88 for x in cor),cor),s.mat('ADD',ru,s.mat('MULTIPLY',s.mat('SUBTRACT',g,.5),.2)),me,None,(time,brilho,0)
def pele(q,cor):
    """cor da pele com vermelhidão, poros, sardas e sujeira. Atributo 'pele' (r: rubor, g: barba, b: sujeira)"""
    s=q; a=s.no('ShaderNodeAttribute',attribute_name='pele'); sp=s.no('ShaderNodeSeparateColor'); s.liga(a.outputs['Color'],sp.inputs[0]); R,G,B=sp.outputs[0],sp.outputs[1],sp.outputs[2]; g=s.ruido(28,6,.62); f=s.ruido(170,4,.6); ao=s.ao(.012,12)
    c=s.mix(s.faixa(g,.3,.7),tuple(x*.86 for x in cor),tuple(min(1,x*1.1) for x in cor)); c=s.mix(s.mat('MULTIPLY',R,.6),c,(cor[0]*1.02,cor[1]*.56,cor[2]*.52)); c=s.mix(s.mat('MULTIPLY',s.faixa(f,.6,.74),.28),c,(cor[0]*.62,cor[1]*.42,cor[2]*.34)); c=s.mix(s.mat('MULTIPLY',G,s.faixa(s.ruido(1300,2),.38,.62,.25,1)),c,(cor[0]*.26,cor[1]*.22,cor[2]*.22)); c=s.mix(s.faixa(ao,.88,.3,0,.6),c,(cor[0]*.5,cor[1]*.28,cor[2]*.22)); c=s.mix(s.mat('MULTIPLY',s.faixa(s.ruido(20,7,.7),.44,.66),s.mat('ADD',.12,s.mat('MULTIPLY',B,.75))),c,(.035,.026,.02))
    r=s.mat('ADD',.46,s.mat('MULTIPLY',g,.2)); po=s.voro(1500); ru=s.ruido(90,5,.7,dist=.8); n=s.bump(s.mat('ADD',s.mat('MULTIPLY',po,.35),s.mat('MULTIPLY',ru,.8)),.00055,.55); return c,r,0,n,(0,0,1)
def olho_(q):
    """branco do olho, mais escuro e rosado perto da pálpebra"""
    s=q; a=s.ao(.007,16); g=s.ruido(140,4,.7,dist=1.5); c=s.mix(s.faixa(a,.35,.95),(.27,.13,.095),(.70,.655,.60)); return s.mix(s.mat('MULTIPLY',s.faixa(g,.58,.7),.3),c,(.45,.12,.08)),.1,0,None,(0,0,0)
def cabelo(q,cor):
    """bloco fosco: manchas largas de tom, vão entre as mechas mais escuro e frio, quina um pouco mais clara. Sem fios"""
    s=q; g=s.ruido(24,3,.5); c=s.mix(s.faixa(g,.3,.7),tuple(x*.84 for x in cor),tuple(min(1,x*1.16) for x in cor)); c=s.mix(s.faixa(s.ao(.010),.92,.35,0,.62),c,(cor[0]*.36,cor[1]*.38,cor[2]*.46)); c=s.mix(s.mat('MULTIPLY',s.quina(.0022),.38),c,tuple(min(1,x*1.5+.015) for x in cor)); return c,.93,0,None,(0,0,0)
def madeira(q,cor,ru=.42):
    s=q; f=s.ruido(1,5,.6,s.escala(130,9,130),1.2); g=s.ruido(16,4); an=s.ruido(1,2,.5,s.escala(34,3.4,34),2.2); c=s.mix(s.faixa(an,.35,.65),tuple(x*.5 for x in cor),tuple(x*1.35 for x in cor)); c=s.mix(s.faixa(f,.45,.7,0,.7),c,tuple(x*.3 for x in cor)); c=s.mix(s.faixa(s.ao(.015),.9,.3,0,.8),c,tuple(x*.15 for x in cor)); c=s.mix(s.mat('MULTIPLY',s.quina(.002),.6),c,tuple(min(1,x*1.9+.03) for x in cor)); n=s.bump(f,.0007,.6); return c,s.mat('ADD',ru,s.mat('MULTIPLY',s.mat('SUBTRACT',g,.5),.3)),0,n,(0,0,0)
P=dict(
 latao=lambda q:metal(q,(.62,.36,.10),.3,patina=((.11,.105,.06),.55)), ouro=lambda q:metal(q,(.8,.5,.15),.22,sujo=.45), latao_v=lambda q:metal(q,(.34,.2,.065),.42,sujo=.85,patina=((.06,.075,.05),.8)),
 cobre=lambda q:metal(q,(.55,.2,.085),.3,patina=((.07,.12,.09),.5)), aco=lambda q:metal(q,(.42,.41,.39),.3,pat=(.05,.032,.02)), gun=lambda q:metal(q,(.085,.088,.095),.36,quina=3.2), ferro=lambda q:metal(q,(.12,.115,.11),.5,pat=(.06,.028,.012),sujo=.9,quina=2.6),
 couro=lambda q:couro(q,(.17,.075,.03)), couro_e=lambda q:couro(q,(.05,.028,.018),.55), couro_v=lambda q:couro(q,(.135,.030,.022),.5,1.9), bronze=lambda q:metal(q,(.125,.074,.040),.38,quina=3.4,sujo=.7,patina=((.05,.045,.032),.5)), couro_c=lambda q:couro(q,(.3,.17,.085),.7,1.5),
 time=lambda q:pano(q,(.62,.62,.62),1), pano=lambda q:pano(q,(.42,.36,.27)), linho=lambda q:pano(q,(.31,.265,.195),trama=800), calca=lambda q:pano(q,(.105,.09,.075)), feltro=lambda q:pano(q,(.028,.026,.026),trama=1200,ru=.86), cortica=lambda q:pano(q,(.40,.34,.23),trama=700), la=lambda q:pano(q,(.36,.3,.2),trama=200),
 madeira=lambda q:madeira(q,(.13,.052,.021)), borracha=lambda q:liso(q,(.022,.021,.02),.72), fuligem=lambda q:liso(q,(.012,.011,.01),.9), linha=lambda q:liso(q,(.38,.29,.17),.8), esmalte=lambda q:liso(q,(.72,.68,.56),.28), tinta=lambda q:liso(q,(.02,.018,.016),.5), vermelho=lambda q:liso(q,(.42,.03,.02),.4),
 brilho=lambda q:liso(q,(.8,.8,.8),.2,0,1), fogo=lambda q:liso(q,(.8,.8,.8),.2,0,.5), vidro=lambda q:liso(q,(.05,.07,.07),.06), olho=olho_, dente=lambda q:liso(q,(.5,.42,.3),.35))
for i,c in enumerate([(.62,.36,.25),(.38,.2,.12),(.70,.46,.35),(.16,.075,.042),(.55,.33,.21),(.66,.42,.31)]): P[f'pele{i}']=(lambda c:lambda q:pele(q,c))(c)
for n,c in dict(cab_preto=(.036,.027,.024),cab_cast=(.085,.042,.020),cab_ruivo=(.27,.085,.026),cab_gris=(.245,.238,.232),cab_loiro=(.3,.19,.085)).items():
    for s_,k in(('',1),('+',1.24),('-',.76)): P[n+s_]=(lambda c:lambda q:cabelo(q,c))(tuple(min(.8,x*k) for x in c))
for n,c in dict(iris_c=(.13,.062,.022),iris_a=(.085,.155,.22),iris_v=(.085,.10,.045)).items():
    for s_,k in(('',1),('_c',1.55),('_e',.42)): P[n+s_]=(lambda c:lambda q:liso(q,c,.1))(tuple(min(.8,x*k) for x in c))
P.update(pupila=lambda q:liso(q,(.006,.005,.005),.06),cilio=lambda q:liso(q,(.022,.013,.010),.6),brilho_o=lambda q:liso(q,(.85,.85,.85),.05),couro_t=lambda q:couro(q,(.085,.036,.017),.55,1.9))
def quadric(q,cor):
    s=q; c,r,m,n,k=madeira(q,cor); w=[]
    for d in((1,1,0),(1,-1,0)):
        v=s.no('ShaderNodeVectorMath',operation='DOT_PRODUCT'); s.liga(s.coord(),v.inputs[0]); v.inputs[1].default_value=(0,d[0]*.7071,d[1]*.7071); w.append(s.mat('ABSOLUTE',s.mat('SINE',s.mat('MULTIPLY',v.outputs['Value'],1500))))
    h=s.mat('MINIMUM',w[0],w[1]); c=s.mix(s.faixa(h,.05,.5,.75,0),c,tuple(x*.18 for x in cor)); return c,s.mat('ADD',r,.08,cl=True),0,s.bump(h,.0014,.9),k
def pintado(q,cor,ru=.45,metalico=0):
    s=q; c,r,m,n,k=metal(q,(.3,.29,.27),.42,quina=1.5); g=s.ruido(26,6,.7); ed=s.quina(.0026); lasca=s.mat('MULTIPLY',ed,s.faixa(g,.38,.56),cl=True); lasca=s.mat('MAXIMUM',lasca,s.faixa(s.ruido(34,7,.75),.72,.76)); t=s.mix(s.faixa(s.ruido(9,4),.3,.7),tuple(x*.8 for x in cor),tuple(x*1.15 for x in cor)); t=s.mix(s.faixa(s.ao(.016),.9,.3,0,.7),t,tuple(x*.25 for x in cor)); return s.mix(lasca,t,c),s.mix(lasca,(ru,)*3,r) if False else s.mat('ADD',ru,s.mat('MULTIPLY',s.mat('SUBTRACT',g,.5),.3)),s.mat('MULTIPLY',lasca,.9),s.bump(s.mat('SUBTRACT',1,lasca),.0004,.7),k
def luzc(q,cor): return cor,.35,0,None,(0,1,0)
P.update(azulado=lambda q:metal(q,(.066,.071,.082),.3,quina=4.4,pat=(.05,.032,.018)), chumbo=lambda q:metal(q,(.05,.05,.052),.42,quina=4), madeira_c=lambda q:madeira(q,(.2,.1,.045)), madeira_e=lambda q:madeira(q,(.05,.023,.012)), madeira_q=lambda q:quadric(q,(.11,.045,.019)), oliva=lambda q:pintado(q,(.085,.12,.055)), verde=lambda q:pintado(q,(.03,.075,.055)), carmim=lambda q:pintado(q,(.34,.022,.014)))
M={}
def material(nome):
    if nome in M and M[nome].name in bpy.data.materials: return M[nome]
    m=bpy.data.materials.new(nome); m.use_nodes=True; q=N(m); q.n.clear(); c,r,me,n,mk=(luzc(q,tuple(float(x) for x in nome[4:].split(','))) if nome.startswith('luz:') else P[nome](q)); out=q.no('ShaderNodeOutputMaterial'); b=q.no('ShaderNodeBsdfPrincipled'); q.val(c,b.inputs['Base Color']); q.val(r,b.inputs['Roughness']); q.val(me,b.inputs['Metallic'])
    if n: q.liga(n,b.inputs['Normal'])
    if mk[1]: b.inputs['Emission Color'].default_value=(1,.5,.15,1); b.inputs['Emission Strength'].default_value=4*mk[1]
    if nome.startswith('pele'): b.inputs['Subsurface Weight'].default_value=.12; b.inputs['Subsurface Radius'].default_value=(.012,.004,.002)
    q.liga(b.outputs[0],out.inputs[0]); em=q.no('ShaderNodeEmission'); cb=q.no('ShaderNodeCombineColor'); q.val(float(mk[1]),cb.inputs[0]); q.val(r,cb.inputs[1]); q.val(me,cb.inputs[2])
    m['_']=1; M[nome]=m; m_saidas[nome]=(b,em,out,c,cb,mk,q); return m
m_saidas={}
def passo(p):
    for nome,(b,em,out,c,cb,mk,q) in m_saidas.items():
        if p in('normal','ver','ao'): q.liga(b.outputs[0],out.inputs[0]); continue
        for l in list(em.inputs[0].links): q.t.links.remove(l)
        if p=='cor': q.val(c,em.inputs[0])
        elif p=='orm': q.liga(cb.outputs[0],em.inputs[0])
        elif p=='masc': em.inputs[0].default_value=(*mk,1)
        q.liga(em.outputs[0],out.inputs[0])
