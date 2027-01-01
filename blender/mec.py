# Membros mecânicos. Lado direito (s=1); o esquerdo é o espelho. Eixo do membro em -y, frente em -z, fora em +x.
from kit import *
UA,FA=.248,.256
def braco_sup(p,time='time'):
    p.esf(.05,'aco',(0,0,0)); p.rev([(.036,.026),(.056,.022),(.056,-.004),(.05,-.012),(.036,-.014)],'latao_v',(0,-.034,0),seg=(48,14))
    # estrutura: duas longarinas vazadas
    for z in(-1,1):
        P=[(-.017,.0),(.017,.0),(.013,-.09),(.013,-.17),(.02,-UA+.01),(.012,-UA-.018),(-.012,-UA-.018),(-.02,-UA+.01),(-.013,-.17),(-.013,-.09)]; p.placa(P,.007,'aco',(0,0,z*.0335),b=.0016,cantos=.006)
        for y in(-.075,-.19): p.sext((0,y,z*.037),(0,0,z),.0062,'latao')
    # cilindro de pressão e haste
    p.rev([(0,-.045),(.0225,-.045),(.0225,-.053),(.0275,-.053),(.0275,-.058),(.0245,-.06),(.0245,-.142),(.0275,-.144),(.0275,-.152),(.02,-.152),(.018,-.162),(.0125,-.164),(.0125,-.17),(0,-.17)],'latao',seg=(48,14)); p.cil(.0095,.09,'aco',(0,-.2,0),seg=(24,8))
    for y in(-.075,-.128): p.rev([(.0243,-.004),(.0268,-.004),(.0268,.004),(.0243,.004)],'cobre',(0,y,0),seg=(48,14))
    for i in range(8): a=TAU*i/8; p.sext((.0245*cos(a),-.0525,.0245*sin(a)),(0,1,0),.0026,'aco')
    # tubo de vapor pela frente e manômetro fora
    p.tubo([(.012,-.02,-.05),(.004,-.07,-.049),(-.006,-.12,-.047),(-.004,-.19,-.048),(0,-.235,-.04)],.0062,'cobre'); 
    for y,x in((-.075,.003),(-.165,-.005)): p.rev([(.006,-.005),(.0088,-.005),(.0088,.005),(.006,.005)],'latao',(x,y,-.048),seg=(24,8))
    p.push((.033,-.1,.004),rz(-pi/2)); p.rev([(0,-.008),(.016,-.008),(.0185,-.004),(.0185,.006),(.0165,.008),(.0155,.005),(0,.005)],'latao',seg=(48,14)); p.rev([(0,.0052),(.0154,.0052)],'esmalte',seg=(48,14),b=0)
    o=p.soh; p.soh=True
    for i in range(9): a=-2.2+i*.55; p.caixa(.0008,.0005,.0032,'tinta',(.0125*sin(a),.0056,.0125*cos(a)),ry(a),b=.0001)
    p.caixa(.001,.0006,.011,'vermelho',(.0035,.0062,.0035),ry(.8),b=.0001); p.soh=o; p.pop(); p.haste((.02,-.1,.004),(.028,-.1,.004),.006,'latao')
def ombreira(p,k=1,mat='latao',friso='latao_v'):
    """três lâminas sobrepostas sobre o ombro"""
    for i,(r,y0,a0,a1) in enumerate([(.083,.012,.12,1.02),(.089,-.004,.8,1.32),(.094,-.02,1.1,1.6)]):
        S=(lambda r,y0,a0,a1:lambda u,v:( .006+r*k*sin(a0+(a1-a0)*v)*cos(-1.95+3.9*u)*.92, y0+r*k*.95*cos(a0+(a1-a0)*v)-.004, r*k*1.05*sin(a0+(a1-a0)*v)*sin(-1.95+3.9*u)))(r,y0,a0,a1)
        p.casca(S,mat if i!=1 else 'time',e=.004,n=((56,20),(12,3)),borda=.0032,mb=friso)
        for j in range(9): u=.06+j*.11; q=np.array(S(u,.78)); q2=np.array(S(u,.8)); n=norm(np.cross(np.subtract(S(u+.01,.78),S(u-.01,.78)),np.subtract(S(u,.8),S(u,.76)))); p.rebite(q,n if n@(q-V(0,y0,0))>0 else -n,.0032,'latao' if mat!='latao' else 'ouro')
    p.push((.0,.09*k,0)); p.eng(.026*k,11,.007,'ouro',ax='y',furo=.3); p.sext((0,.003,0),(0,1,0),.007,'aco'); p.pop()
def cotovelo(p):
    p.cil(.031,.05,'gun',ax='x',seg=(48,14),b=.002); p.eng(.043,16,.008,'latao',(.031,0,0),'x',furo=.5,dente=.13); p.eng(.034,13,.008,'cobre',(-.031,0,0),'x',furo=.5,dente=.15); 
    for s in(-1,1): p.rev([(0,.013),(.009,.013),(.0125,.009),(.0125,.004),(.022,.003),(.022,-.004)],'aco',(s*.032,0,0),'x' if s>0 else '-x',seg=(40,12)); p.sext((s*.044,0,0),(s,0,0),.006,'latao',lo=False)
def antebraco(p,time='time'):
    L=FA; R=lambda y:.047+.006*sin(min(1,max(0,y/L))*pi*.9)-.0145*(y/L)
    p.haste((0,-.02,0),(0,-L+.02,0),.013,'aco'); 
    for a in(0,2.1,4.2): p.haste((.02*cos(a),-.03,.02*sin(a)),(.018*cos(a),-L+.03,.018*sin(a)),.0065,'cobre' if a else 'aco',seg=(16,6))
    p.rev([(.012,0),(.036,0),(.04,-.006),(.04,-.018),(.034,-.022),(.012,-.022)],'gun',(0,-.026,0),seg=(48,14))
    # carenagem em duas conchas com fendas de ventilação
    for a0,a1,m in((-2.35,.35,'latao'),(.62,2.5,'latao')):
        def S(u,v,a0=a0,a1=a1): a=a0+(a1-a0)*u; y=.052+(L-.05-.052)*v; r=R(y); return (r*sin(-a),-y,-r*cos(-a))
        p.casca(S,m,e=.0035,n=((60,40),(10,4)),borda=.0024,mb='latao_v')
        for i in range(5):
            for v in(.045,.955): u=.07+i*.215; q=np.array(S(u,v)); p.rebite(q,(q[0],0,q[2]),.0027,'aco')
    for i in range(6): # frestas
        y=.092+i*.0125; r=R(y); a=.9; 
        o=p.soh; p.soh=True; p.push((0,-y,0),ry(a)); p.caixa(.03,.0042,.003,'fuligem',(0,0,-r-.0002),b=.001); p.rev([(r-.001,-.0032),(r+.0022,-.0006),(r-.001,.0006)],'latao',(0,.0042,0),seg=(60,8),b=0,arco=(-pi/2-.33,-pi/2+.33)); p.pop(); p.soh=o
    # placa de identificação
    o=p.soh; p.soh=True; y=.135; p.push((0,-y,0),ry(-1.05)); p.caixa(.03,.017,.002,'ouro',(0,0,-R(y)-.0003),b=.0007); 
    for i in range(3): p.caixa(.02-.004*i,.0012,.0006,'fuligem',(0,.004-.004*i,-R(y)-.0014),b=.0002)
    for sx in(-1,1): p.rebite((sx*.0125,0,-R(y)-.0012),(0,0,-1),.0012)
    p.pop(); p.soh=o
    # pistão inferior e anel do punho
    p.push((0,0,.045),rx(.06)); p.cil(.0125,.1,'latao_v',(0,-.095,0),seg=(28,10)); p.cil(.0062,.09,'aco',(0,-.18,0),seg=(20,8)); 
    for y in(-.05,-.14): p.cil(.0145,.009,'gun',(0,y,0),seg=(28,10))
    p.pop(); p.esf(.0105,'aco',(0,-.04,.045)); p.esf(.009,'aco',(0,-L+.028,.036))
    p.rev([(.026,.02),(.037,.016),(.0395,.01),(.0395,-.006),(.036,-.012),(.028,-.014)],'latao',(0,-L+.034,0),seg=(56,16)); 
    for i in range(10): a=TAU*(i+.5)/10; p.sext((.0392*cos(a),-L+.036,.0392*sin(a)),(cos(a),0,sin(a)),.0034,'aco')
    p.rev([(.02,.014)]+[(.0275 if i%2 else .0235,.012-.0042*i) for i in range(7)]+[(.02,-.016)],'borracha',(0,-L+.008,0),seg=(40,12),b=.0015)
def falange(p,l,r,i=0):
    """segmento de dedo ao longo de -z a partir da junta"""
    p.haste((0,0,-r*.4),(0,0,-l+r*.35),r*.72,'aco',r2=r*.66,seg=(20,7)); p.cil(r*.98,r*1.7,'gun',(0,0,0),'x' if False else 'y',seg=(24,8),b=.0007)
    S=lambda u,v:(r*1.12*cos(-1.35+2.7*u),r*1.12*sin(-1.35+2.7*u)*.95,-(r*.75+(l-r*1.55)*v)); p.casca(S,'latao',e=.0016,n=((24,16),(5,2)),borda=0)
    for v in(.16,.84): p.rebite((r*1.13,0,-(r*.75+(l-r*1.55)*v)),(1,0,0),.0014,'aco')
    p.sext((0,r*.86,0),(0,1,0),r*.5,'latao'); p.sext((0,-r*.86,0),(0,-1,0),r*.5,'latao')
def mao_mec(p,f=1):
    """mão no referencial do punho do jogo: eixo do cabo em y, dedos para -z, dorso em +x. f: 1 fechada, 0 aberta, ou um valor por dedo {1: polegar ... 5: mínimo}"""
    D=f if isinstance(f,dict) else dict.fromkeys(range(1,6),f); L=lambda a,b,d:a+(b-a)*D[d]
    # palma: chassi, dorso em placas, tendões
    p.push((.031,-.002,.018),ry(-.22)); p.caixa(.02,.078,.056,'gun',(-.002,0,0),b=.005,lo=1); p.placa([(-.028,-.036),(.03,-.04),(.034,-.012),(.034,.03),(.012,.042),(-.028,.038)],.005,'latao',(.0112,0,0),ry(pi/2),b=.0014,cantos=.006)
    p.placa([(-.02,-.026),(.016,-.028),(.02,.0),(.016,.024),(-.02,.026)],.004,'time',(.0148,0,-.002),ry(pi/2),b=.0012,cantos=.005); p.eng(.0105,10,.004,'ouro',(.0182,0,-.004),'x',furo=.3); p.sext((.02,0,-.004),(1,0,0),.0042)
    for y in(-.031,.031): 
        for z in(-.02,.022): p.sext((.0135,y,z),(1,0,0),.003)
    p.caixa(.006,.06,.04,'couro_e',(-.0135,0,-.002),b=.002); p.pop()
    for i in range(4):
        k=[1,1.06,1,.82][i]; r=.0098-i*.0004; y=.031-i*.0208; a,b,c=.034*k,.024*k,.019*k
        o=p.soh; p.haste((.0445,y*.8,.038),(.0425,y,-.004),.0018,'aco',seg=(12,5)); p.soh=o; p.esf(.0072,'gun',(.031,y,-.012),seg=(20,8))
        p.push((.031,y,-.012),ry(L(.03,.44,i+2))); falange(p,a,r); p.push((0,0,-a),ry(L(.14,1.42,i+2))); falange(p,b,r*.95); p.push((0,0,-b),ry(L(.12,1.16,i+2))); falange(p,c,r*.9); p.esf(r*.78,'borracha',(-.001,0,-c+r*.5),(1,1,1.1),seg=(20,8)); p.pop(); p.pop(); p.pop()
    p.push((.021,.031,.03),ry(L(.45,1.1,1))@rx(.1)); p.esf(.011,'gun',seg=(20,8)); falange(p,.034,.011); p.push((0,0,-.034),ry(L(-.1,-1.0,1))); falange(p,.027,.0102); p.esf(.0082,'borracha',(0,0,-.023),(1,1,1.1),seg=(20,8)); p.pop(); p.pop()
    # punho
    p.push((.03,-.012,.055),rx(pi/2)); p.rev([(0,.014),(.021,.014),(.0235,.008),(.0235,-.004),(.021,-.01),(0,-.012)],'latao_v',seg=(40,12)); p.pop()

def soquete(p):
    """encaixe de couro e aço onde a coxa termina; o eixo da coxa é -y e o joelho fica em -.42"""
    L=.42; p.rev([(.04,.03),(.066,.028),(.07,.02),(.068,.004),(.062,-.006),(.045,-.008)],'couro_e',(0,-L+.085,.004),seg=(56,16),b=.003,sz=1.06); 
    for y in(.004,): p.rev([(.062,-.006),(.0725,-.005),(.0725,.005),(.062,.006)],'latao',(0,-L+.085+y,.004),seg=(56,16),sz=1.06)
    for s in(-1,1): 
        p.placa([(-.016,.035),(.016,.035),(.02,.0),(.014,-.062),(0,-.074),(-.014,-.062),(-.02,0)],.008,'aco',(s*.06,-L+.05,0),ry(pi/2),b=.0018,cantos=.006); 
        for y in(.015,): p.sext((s*.065,-L+.05+y,0),(s,0,0),.0058,'latao')
    p.cil(.034,.05,'gun',(0,-L+.066,0),seg=(40,12))
def canela(p):
    """perna de pistões: joelho com engrenagens, cilindro, dois amortecedores, chapa frontal e pé articulado. Origem no joelho."""
    AN=-.43
    p.cil(.036,.09,'gun',ax='x',seg=(48,14),b=.002)
    for s in(-1,1): p.eng(.05,18,.009,'latao' if s>0 else 'cobre',(s*.05,0,0),'x',furo=.45,dente=.12); p.rev([(0,.016),(.011,.016),(.015,.011),(.015,.004),(.027,.003),(.027,-.004)],'aco',(s*.052,0,0),'x' if s>0 else '-x',seg=(40,12)); p.sext((s*.067,0,0),(s,0,0),.007,'latao')
    p.push((0,-.03,-.02),rx(.12)); p.casca(lambda u,v:(.052*sin(-1.25+2.5*u)*(1-.1*v),.045-.095*v,-.05*cos(-1.25+2.5*u)*(1-.15*v)-.012*sin(pi*v)),'time',e=.004,n=((36,26),(8,4)),borda=.003,mb='latao'); p.eng(.017,10,.005,'ouro',(0,.0,-.0645),furo=.3); p.sext((0,0,-.066),(0,0,-1),.006); p.pop()
    p.rev([(0,-.04),(.03,-.04),(.034,-.046),(.034,-.062),(.0305,-.066),(.0305,-.2),(.034,-.204),(.034,-.222),(.026,-.226),(.021,-.24),(.0165,-.244),(0,-.244)],'latao',(0,0,.006),seg=(56,16)); p.cil(.0135,.2,'aco',(0,-.32,.006),seg=(32,10))
    for y in(-.1,-.165): p.rev([(.0302,-.005),(.0335,-.005),(.0335,.005),(.0302,.005)],'cobre',(0,y,.006),seg=(56,16))
    for s in(-1,1):
        p.haste((s*.041,-.03,.012),(s*.035,-.2,.022),.0125,'gun',seg=(28,9)); p.haste((s*.035,-.19,.022),(s*.03,AN+.02,.024),.007,'aco',seg=(20,8)); p.mola((s*.0345,-.21,.0225),(s*.031,-.36,.0238),.0125,.0024,9,'cobre'); p.esf(.0115,'aco',(s*.03,AN+.02,.024),seg=(20,8)); 
        for y in(-.05,-.185): p.cil(.0145,.009,'latao',(s*(.041-.006*(-y-.03)/.17),y,.012+.01*(-y-.03)/.17),seg=(28,9))
    # chapa da canela
    S=lambda u,v:(.047*sin(-1.15+2.3*u)*(1-.28*v),-.085-.25*v,-.045*cos(-1.15+2.3*u)*(1-.3*v)-.012)
    p.casca(S,'latao',e=.0045,n=((44,50),(9,5)),borda=.003,mb='latao_v'); 
    for i in range(7):
        for u in(.06,.94): q=np.array(S(u,.05+i*.15)); p.rebite(q,(q[0],0,q[2]),.0032,'aco')
    o=p.soh; p.soh=True
    for i in range(5): y=-.2-i*.014; p.caixa(.03,.005,.004,'fuligem',(0,y,-.0545+.0028*i),b=.0012)
    p.soh=o; p.eng(.02,12,.006,'cobre',(0,-.135,-.0585),furo=.35); p.sext((0,-.135,-.0605),(0,0,-1),.0055)
    p.tubo([(-.03,-.05,.03),(-.02,-.12,.046),(.01,-.2,.046),(.012,-.3,.034),(0,AN+.03,.02)],.007,'cobre')
    # tornozelo e pé
    p.cil(.024,.07,'gun',(0,AN,.006),'x',seg=(40,12),b=.002); [p.eng(.029,12,.007,'latao',(s*.038,AN,.006),'x',furo=.4) for s in(-1,1)]; [p.sext((s*.043,AN,.006),(s,0,0),.007) for s in(-1,1)]
    G=-.503; p.placa([(-.034,-.04),(.034,-.04),(.036,.02),(.03,.075),(-.03,.075),(-.036,.02)],.02,'gun',(0,G+.031,-.005),rx(-pi/2),b=.003,cantos=.01)
    F=lambda u,v:(.04*sin(-1.5+3*u)*(1-.12*v),G+.03+.052*cos(-1.5+3*u)*(1-.62*v),-.03-.11*v)
    p.casca(F,'latao',e=.004,n=((40,36),(9,5)),borda=.0026,mb='latao_v'); 
    for i in range(3): q=np.array(F(.5,.2+.28*i)); p.sext(q,(0,1,-.4),.005)
    for x in(-.026,0,.026): p.push((x,G+.022,-.14),rx(-.12)); p.caixa(.023,.026,.062,'aco',(0,0,-.02),b=.006,lo=1,taper=(.8,.86)); p.cil(.0095,.024,'gun',(0,.004,.012),'x',seg=(24,8)); p.pop()
    p.caixa(.055,.03,.045,'aco',(0,G+.02,.052),b=.006,lo=1); p.caixa(.07,.012,.115,'borracha',(0,G+.0075,-.045),b=.004,lo=1); p.caixa(.058,.012,.05,'borracha',(0,G+.0075,.05),b=.004,lo=1)
