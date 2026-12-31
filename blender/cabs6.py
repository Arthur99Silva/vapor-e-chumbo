from cab import *
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
def polar(p,R,Y,mat,n=((72,20),(20,5)),e=.004,borda=0,mb=None,c=(0,0,0),**k):
    """superfície fechada em volta de y: R(a,v) raio, Y(a,v) altura; a=0 é a frente"""
    def S(u,v): a=TAU*u; r=R(a,v); r=(r,r) if np.isscalar(r) else r; return (c[0]-r[0]*sin(a),c[1]+Y(a,v),c[2]-r[1]*cos(a))
    p.casca(S,mat,e=e,n=n,fecha_u=True); 
    if borda: p.tubo([S(i/36,1) for i in range(36)],borda,mb or mat,n=(2,1),seg=(10,4),fechado=True)
    return S
def faixa(p,S,v0,v1,mat,of=.003,n=((72,4),(20,1))):
    def F(u,t): q=np.array(S(u,v0+(v1-v0)*t)); c=np.array(S(u,.5)); d=norm(q*V(1,0,1)-V(0,0,S(0,.5)[2]*.5+S(.5,.5)[2]*.5)); return tuple(q+d*of)
    p.casca(F,mat,e=.003,n=n,fecha_u=True)
def meia(h,sx,x0=.004,cima=.055,baixo=-.05):
    """região: metade do rosto, com borda sinuosa"""
    o=h.oE if sx<0 else h.oD
    def phi(q):
        t=q[1]-o[1]; b=x0+.010*sin(t*38+.6)+.012*ss(.01,.05,t)+.016*ss(-.012,-.05,t); return min(q[0]*sx-b,cima-t,t-baixo,(.045-(q[2]-o[2]))*1.0)
    return phi
def fuzileiro(p):
    h=Cab(musculo=.7,peso=.55,velho=.12,raca=dict(caucasian=.75,african=.25),det={'head/head-square':.5,'chin/chin-width-incr':.45,'nose/nose-hump-incr':.5,'nose/nose-scale-vert-incr':.3,'cheek/l-cheek-bones-incr':.4,'cheek/r-cheek-bones-incr':.4}); h.M['barba']=.75; h.M['sujo']=.22
    h.rosto(p,'pele4'); h.olhos(p,'iris_c',(-1,)); h.sobr(p,'cab_preto',(-1,),1.15)
    phi=meia(h,1,.006,.062,-.046); chapa(p,h.v,h.f,phi,.0032,.004,'latao',.0019,'latao_v',.012); h.lente(p,1,r=.0215); orelha_mec(h,p,1)
    # placa menor sobre a maçã do rosto e tubo da óptica até a orelha
    a=h.oD+V(.018,.012,-.008); p.tubo([a+V(0,.004,0),a+V(.022,.014,.012),h.orD+V(-.002,.036,-.012),h.orD+V(.002,.018,.004)],.0036,'cobre')
    h.cabelo(p,'cab_preto',lambda q:q[1]<h.oE[1]+.035 and q[1]>h.orE[1]-.03 and q[2]>h.orE[2]-.006 and q[0]<.02,150,.03,.0055,.0024,lambda q:V(0,-1,.5),.0025,2,260); h.bigode(p,'cab_preto',.03,1.0,.12,180,.5)
    # capacete de cortiça
    c=h.cen+V(0,.012,.004); inc=.07; y0=.018
    R=lambda a,v:((.104+.004*cos(2*a))*cos(v*0) if False else 1)
    dome=lambda a,v:(lambda t:((.100*sin(t)**.86+.002,(.121+.004*cos(a))*sin(t)**.86+.002)))(.02+v*(pi/2-.02)); Yd=lambda a,v:y0+.104*cos((.02+v*(pi/2-.02)))**.92-.018*cos(a)*0
    p.push(c+V(0,.012,.006),rx(.09)); S=polar(p,dome,Yd,'cortica',((84,30),(22,7)),.005)
    aba=lambda a,v:(.101+.045*v+.004*cos(2*a)*v,.122+(.052+.02*(cos(a)>0)*cos(a)+.014*(cos(a)<0)*-cos(a))*v); Ya=lambda a,v:y0+.004-(.030*v**1.4+.012*v*cos(a)**2)
    polar(p,aba,Ya,'cortica',((84,14),(22,3)),.005,.0028,'couro'); faixa(p,S,.80,1.0,'time',.0035); faixa(p,S,.79,.815,'couro',.005)
    o=p.soh; p.soh=True
    for i in range(6): a=TAU*(i+.5)/6; p.tubo([np.array(S((i+.5)/6,v))*1.0+norm(np.array(S((i+.5)/6,v))-V(0,y0,0))*.0006 for v in np.linspace(.08,.78,8)],.0016,'couro_c',seg=(8,4))
    p.soh=o; p.rev([(0,.014),(.006,.012),(.011,.006),(.013,.0),(.013,-.006),(0,-.006)],'latao',(0,y0+.104,0),seg=(40,10))
    q=np.array(S(0,.72)); p.push(q+V(0,-.006,-.004),rx(.12)); p.rev([(0,.003),(.014,.003),(.016,.0055),(.019,.0045),(.019,-.004),(0,-.004)],'latao',ax='-z',seg=(48,14)); p.eng(.0125,9,.003,'ouro',(0,0,-.0045),furo=.35); p.pop()
    P=[(-.098,.012,-.01),(-.088,-.05,-.03),(-.055,-.115,-.062),(0,-.137,-.075),(.055,-.115,-.062),(.088,-.05,-.03),(.098,.012,-.01)]; p.fita(P,[norm(V(x,y*.3-.02,z)) for x,y,z in P],.012,.0028,'couro_e',n=(5,2)); p.pop(); return h
def batedora(p):
    h=Cab(sexo=0,musculo=.55,peso=.42,velho=.05,raca=dict(african=.65,caucasian=.35),det={'head/head-oval':.4,'mouth/mouth-lowerlip-volume-incr':.3,'cheek/l-cheek-bones-incr':.5,'cheek/r-cheek-bones-incr':.5}); h.M['sujo']=.16
    h.rosto(p,'pele1'); h.olhos(p,'iris_v'); h.sobr(p,'cab_preto',(-1,1),.8); o_=h.boca
    # mandíbula e bochecha esquerda de latão
    phi=lambda q:min((-q[0]-(-.012+.03*ss(-.01,.03,q[1]-o_[1])+.005*sin(q[1]*60))),(h.oE[1]-.017-q[1]),q[1]-(h.queixo[1]-.022),h.orE[2]+.022-q[2]) if not (abs(q[0])<.031 and abs(q[1]-o_[1])<.0125 and q[2]<o_[2]+.02) else -1
    chapa(p,h.v,h.f,phi,.0026,.0035,'latao',.0016,'latao_v',.011,.0015); orelha_mec(h,p,-1,.9)
    for i in range(3): y=o_[1]-.012-i*.0095; q,n=h.S.raio((-.046+.002*i,y,-.6),(0,0,1)); p.tubo([q+n*.0065+V(.012,.002,0),q+n*.0075,q+n*.0065+V(-.014,.003,.006)],.0022,'cobre')
    # touca de couro que segue o crânio
    c=h.cen; vv,ff=subdiv(h.v,h.f,0)
    linha=lambda q:h.oE[1]+.046-.02*ss(.03,.07,abs(q[0]))-1.0*0
    phi=lambda q:max(min(q[1]-(h.oE[1]+.044-.07*ss(.045,.066,abs(q[0]))),1),min(q[2]-(h.orE[2]-.030),q[1]-(h.queixo[1]-.006+.5*max(0,-(q[2]-h.orE[2]-.02)))))
    S=chapa(p,h.v,h.f,phi,.0075,.004,'couro',.0026,'couro_e',0,liso=14,lo=900)
    for x in(-.03,0,.03): 
        L=[S.raio((x+.0,c[1]+.5*cos(a),c[2]-.5*sin(a)),(0,-cos(a),sin(a))) for a in np.linspace(1.05,-1.35,11)]; L=[l for l in L if l[0] is not None]; p.fita([q for q,n in L],[n for q,n in L],.007,.0016,'couro_e',n=(5,1))
    for sx in(-1,1): q=(h.orE if sx<0 else h.orD)+V(sx*.004,.004,0); p.push(q); X='x' if sx>0 else '-x'; p.rev([(0,.0135),(.012,.0135),(.016,.0115),(.024,.0095),(.029,.004),(.029,-.012),(0,-.012)],'couro_e',ax=X,seg=(56,14)); p.rev([(0,.017),(.0085,.0165),(.0125,.013),(0,.012)],'latao',ax=X,seg=(40,12)); p.pop()
    q,n=S.raio((0,h.oE[1]+.052,-.6),(0,0,1)); oculos(h,p,q[1]+.008,q[2]-.004,.34,'latao','vidro',.0245)
    P,Q=S.volta((0,h.oE[1]+.063,c[2]),(0,1,.25),.45,TAU-.45,N=26,of=.002,R=.25); p.fita(P,Q,.017,.003,'couro_e',n=(3,1))
    # cachecol
    N1=j('neck01'); sr=np.random.default_rng(4)
    for k,(y,r,t,g) in enumerate(((1.478,.072,.021,0),(1.503,.066,.019,1.7),(1.462,.082,.017,3.4))):
        p.tubo([(r*1.05*cos(a),y+.007*sin(a*2+g)+.006*sin(a),-.022+r*sin(a)*1.02) for a in np.linspace(0,TAU,15)[:-1]],lambda u,t=t,g=g:t*(1+.13*sin(u*38+g)+.08*sin(u*71)),'time',n=(5,2),seg=(24,8),fechado=True)
    return h
def caldeireiro(p):
    h=Cab(musculo=.85,peso=.85,velho=.2,raca=dict(asian=.55,caucasian=.45),det={'head/head-round':.6,'head/head-fat-incr':.35,'nose/nose-scale-horiz-incr':.5,'neck/neck-scale-horiz-incr':.6}); h.M['barba']=.35; h.M['sujo']=.6
    h.rosto(p,'pele0'); h.olhos(p,'iris_c',(1,)); h.sobr(p,'cab_preto',(1,),1.3); h.lente(p,-1,'gun',.0235,z=.013)
    # respirador
    c=h.boca; phi=lambda q:min(.040-abs(q[0])*(1+.0),(h.nariz[1]+.004-14*q[0]**2*1.4)-q[1],q[1]-(h.queixo[1]+.002),h.boca[2]+.045-q[2]); S=chapa(p,h.v,h.f,phi,.011,.005,'gun',.0026,'latao',.0125,.0018,'latao',liso=16)
    q,n=S.raio((0,c[1]-.004,-.6),(0,0,1)); p.push(q,rx(.1)); p.rev([(0,.012),(.012,.012),(.0135,.0165),(.0185,.0165),(.0205,.0125),(.0205,-.006),(0,-.006)],'latao',ax='-z',seg=(56,16)); 
    o=p.soh; p.soh=True
    for i in range(-2,3): p.caixa(.0018,.021-abs(i)*.003,.004,'gun',(i*.0046,0,-.0135),b=.0006)
    p.soh=o; p.pop()
    for sx in(-1,1):
        q,n=S.raio((sx*.033,c[1]-.012,-.6),(0,0,1)); d=norm(V(sx*.75,-.25,-.55)); R=de_para(V(0,1,0),d); p.push(q-d*.002,R); p.rev([(0,-.004),(.0165,-.004),(.0165,.004),(.0195,.006),(.0195,.026),(.0165,.029),(.0,.029)],'cobre',seg=(48,14)); p.rev([(.0193,.0085),(.0208,.0095),(.0208,.0125),(.0193,.0135)],'latao',seg=(48,14)); 
        o=p.soh; p.soh=True; [p.cil(.0016,.002,'fuligem',(.009*cos(a),.0292,.009*sin(a)),seg=(8,4),b=0) for a in np.linspace(0,TAU,9)[:-1]]; p.cil(.002,.002,'fuligem',(0,.0292,0),seg=(8,4),b=0); p.soh=o; p.pop()
        P=[S.perto(V(sx*.042,c[1]+.006,c[2]+.03))[0]+V(sx*.003,0,0),(h.orE if sx<0 else h.orD)+V(sx*-.008,-.022,.004),V(sx*.062,h.orE[1]-.012,h.orE[2]+.045),V(sx*.03,h.orE[1]-.01,h.cen[2]+.105)]; p.fita(P,[V(sx,0,-.3),V(sx,0,0),V(sx,0,.6),V(sx*.4,0,1)],.014,.003,'couro_e',n=(6,2))
    # calota de ferro rebitada e viseira de solda levantada
    phi=lambda q:min(q[1]-(h.oE[1]+.047-.012*ss(0,.1,q[2]-h.cen[2]+.03)+.0*q[0]),1); S=chapa(p,h.v,h.f,phi,.0095,.004,'ferro',.0036,'latao',.021,.0032,'latao',liso=22,lo=500,rec_reb=.011)
    for sx in(-1,1): q,n=S.raio((sx*.5,h.oE[1]+.066,h.cen[2]-.012),(-sx,0,0)); p.push(q+n*.003); X='x' if sx>0 else '-x'; p.rev([(0,.013),(.008,.013),(.0095,.010),(.0165,.008),(.0165,-.004),(0,-.004)],'latao',ax=X,seg=(44,12)); p.pop(); hx=q
    yv=h.oE[1]+.066; zv=h.cen[2]-.012; p.push((0,yv+.004,zv+.004),rx(.52)); 
    S2=lambda u,v:((.0965-.004*v)*sin(-1.36+2.72*u),.088-.135*v,-(.112-.004*v+.0*u)*cos(-1.36+2.72*u)); p.casca(S2,'ferro',e=.005,n=((56,36),(12,4)),borda=.0032,mb='latao'); 
    p.push((0,.03,-.1125)); p.placa([(-.05,-.02),(.05,-.02),(.05,.02),(-.05,.02)],.012,'latao',b=.002,cantos=.006); p.caixa(.084,.026,.004,'brilho',(0,0,-.0055),b=.001); [p.caixa(.004,.03,.005,'gun',(x,0,-.0065),b=.001) for x in(-.028,0,.028)]; [p.paraf((x,y,-.006),(0,0,-1),.0026) for x in(-.0455,.0455) for y in(-.0155,.0155)]; p.pop()
    for i in range(9): q=np.array(S2(.06+i*.11,.9)); p.rebite(q,norm(q*V(1,0,1)),.003,'latao')
    p.pop(); return h
def relojoeiro(p):
    h=Cab(musculo=.45,peso=.35,velho=.85,raca=dict(caucasian=1),det={'head/head-rectangular':.5,'nose/nose-hump-incr':.7,'nose/nose-scale-depth-incr':.4,'chin/chin-prominent-incr':.3}); h.M['sujo']=.08
    h.rosto(p,'pele2'); h.olhos(p,'iris_a',(-1,)); h.sobr(p,'cab_gris',(-1,),1.5); h.bigode(p,'cab_gris',.040,1.25,.75,260,.28)
    cr=lambda q:q[1]<h.oE[1]+.05 and q[1]>h.orE[1]-.028 and q[2]>h.orE[2]-.012 and q[0]<.045; h.cabelo(p,'cab_gris',cr,260,.045,.006,.0034,lambda q:V(-.5 if q[0]<0 else .4,-1,.9),.005,2,420,.25)
    h.cabelo(p,'cab_gris',lambda q:q[0]<-.045 and h.queixo[1]+.012<q[1]<h.orE[1]+.012 and h.orE[2]-.032<q[2]<h.orE[2]+.002,90,.032,.005,.0032,lambda q:V(-.6,-1,-.5),.0055,8,170)
    # meio rosto de relógio: moldura aberta com engrenagens à vista
    ph=meia(h,1,.008,.058,-.062); o1=h.oD; S0=Sup((h.v,h.f)); cg,_=h.S.raio((o1[0]+.012,o1[1]-.040,-.6),(0,0,1)); 
    phi=lambda q:min(ph(q),max((q[0]-cg[0])**2/.0185**2+(q[1]-cg[1])**2/.0205**2-1,-1)*.012); chapa(p,h.v,h.f,phi,.0036,.0045,'latao',.0018,'ouro',.0115,.0016,'gun'); h.lente(p,1,'ouro',.0205); 
    q,n=h.S.raio((cg[0],cg[1],-.6),(0,0,1)); p.push(q+n*.0012,de_para(V(0,0,1),n)); p.rev([(0,0),(.022,0)],'fuligem',ax='z',seg=(30,10),b=0); p.eng(.0125,14,.0028,'ouro',(-.004,.004,.0022),furo=.3,raios=0); p.eng(.0085,10,.0026,'aco',(.0088,-.0075,.0032),furo=.3); p.eng(.007,9,.0026,'cobre',(-.006,-.0125,.0034),furo=.3); [p.rebite((x,y,.0045),(0,0,1),.0022,'ouro') for x,y in((-.004,.004),(.0088,-.0075),(-.006,-.0125))]; p.pop(); orelha_mec(h,p,1,1,'ouro')
    # cartola
    c=h.cen+V(0,.036,.006); p.push(c,rx(-.07)@rz(.05)); Rb=lambda a,v:((.0885+.0035*(1-v)**2*3+.006*v**2*1.4),(.103+.0035*(1-v)**2*3+.006*v**2*1.4)); S=polar(p,lambda a,v:tuple(x*(1-.0*v) for x in Rb(a,1-v)),lambda a,v:.158*(1-v),'feltro',((84,26),(20,6)),.004)
    p.rev([(0,.1585),(.080,.1585),(.0925,.1555),(.0925,.152)],'feltro',seg=(84,20),sz=1.155,b=.002); 
    aba=lambda a,v:(.090+.050*v-.012*v*v,.104+.052*v); Ya=lambda a,v:.002+(.026*sin(a)**2-.013*cos(a)**2)*v**1.7; polar(p,aba,Ya,'feltro',((84,16),(22,4)),.0042,.0026,'time')
    faixa(p,S,.70,.985,'time',.0022); q=np.array(S(.055,.62)); 
    p.push(q+V(0,.004,-.006),ry(-.33)); p.eng(.030,16,.005,'latao',furo=.4,raios=5); p.eng(.0155,10,.005,'cobre',(.036,.018,-.0),raios=0,furo=.35); p.sext((0,0,-.004),(0,0,-1),.0048); p.sext((.036,.018,-.003),(0,0,-1),.0036); p.pop()
    P=[S(u,.8) for u in np.linspace(-.17,-.33,5)]; 
    for sx in(0,): p.push(np.array(S(.90,.80))+V(-.0,0,-.010),ry(.62)); oculo=p; r=.022; [ (p.push((x,0,0)),p.rev([(r*.62,0),(r*.62,.010),(r*.8,.0125),(r,.010),(r,-.008),(r*.7,-.01)],'latao',ax='-z',seg=(52,14)),p.rev([(0,.0085),(r*.63,.0065)],'vidro',ax='-z',seg=(36,10),b=0),p.pop()) for x in(-.0235,.0235)]; p.pop()
    p.pop(); return h
def artilheiro(p):
    h=Cab(musculo=.95,peso=.72,velho=.18,raca=dict(caucasian=1),det={'head/head-square':.7,'chin/chin-width-incr':.7,'nose/nose-volume-incr':.6,'neck/neck-scale-horiz-incr':.8,'forehead/forehead-nubian-incr':.3}); h.M['sujo']=.25; h.M['barba']=.3
    h.rosto(p,'pele5'); h.olhos(p,'iris_a'); h.sobr(p,'cab_ruivo',(-1,1),1.45); h.bigode(p,'cab_ruivo',.056,1.6,.95,320,.42)
    cr=lambda q:q[1]<h.oE[1]+.045 and q[1]>h.orE[1]-.03 and q[2]>h.orE[2]-.012; h.cabelo(p,'cab_ruivo',cr,200,.028,.0055,.0026,lambda q:V(0,-1,.5),.0028,2,320)
    h.cabelo(p,'cab_ruivo',lambda q:abs(q[0])>.048 and h.queixo[1]+.02<q[1]<h.orE[1]+.015 and h.orE[2]-.045<q[2]<h.orE[2]+.0,170,.036,.0058,.004,lambda q:V(np.sign(q[0])*.5,-1,-.8),.007,8,300)
    # mandíbula de ferro com dentes de grade
    c=h.boca; phi=lambda q:min(c[1]-.0075-.35*max(0,abs(q[0])-.03)+.75*max(0,abs(q[0])-.045)-q[1],q[1]-(h.queixo[1]-.03),h.orE[2]-.006-q[2]); S=chapa(p,h.v,h.f,phi,.0055,.005,'gun',.0026,'latao',.013,.0024,'latao',liso=8)
    q,n=S.raio((0,h.queixo[1]+.004,-.6),(0,0,1)); p.push(q-n*.001,de_para(V(0,0,-1),n)); p.placa([(-.02,-.011),(.02,-.011),(.024,.009),(-.024,.009)],.006,'latao',b=.0015,cantos=.004); [p.caixa(.0034,.0125,.0035,'fuligem',(i*.0066,-.001,-.0022),b=.001) for i in range(-2,3)]; p.pop()
    for sx in(-1,1): q=(h.orE if sx<0 else h.orD)+V(-sx*.012,-.014,-.006); p.push(q); X='x' if sx>0 else '-x'; p.rev([(0,.012),(.009,.012),(.0115,.009),(.0185,.0065),(.0185,-.006),(0,-.006)],'latao',ax=X,seg=(48,14)); p.sext((sx*.012,0,0),(sx,0,0),.0065); p.pop()
    # chapéu-coco blindado
    c=h.cen+V(0,.036,.004); p.push(c,rx(-.04)); do=lambda a,v:(lambda t:(.0925*sin(t)**.72,.108*sin(t)**.72))(.03+v*(pi/2-.03)); Yd=lambda a,v:.094*cos(.03+v*(pi/2-.03))**.8; S=polar(p,do,Yd,'feltro',((84,30),(22,7)),.004)
    aba=lambda a,v:(.092+.040*v-.012*v*v,.108+.042*v-.006*v*v); Ya=lambda a,v:.001+(.024*sin(a)**2+.004*cos(a)**2)*v**1.8; polar(p,aba,Ya,'feltro',((84,16),(22,4)),.0042,.003,'couro'); faixa(p,S,.80,.99,'time',.002)
    p.casca(lambda u,v:tuple(np.array(S(0 if v<=.5 else .5,abs(1-2*v)*.78))*V(1,1,1)+V((u-.5)*.034,.0036*cos(0),0)+V(0,0,-.0036 if v<.3 else .0036 if v>.7 else 0)),'ferro',e=.003,n=((8,50),(2,10)),borda=.0018,mb='latao')
    for i in range(9): 
        for sx in(-1,1): v=.04+i*.115; q=np.array(S(0 if v<=.5 else .5,abs(1-2*v)*.78)); n=norm(q*V(1,1,1)-V(0,.01,0)); p.rebite(q+n*.0042+V(sx*.0125,0,0),n,.0025,'latao')
    q=np.array(S(0,.9)); p.push(q+V(0,.004,-.004),rx(.05)); p.rev([(0,.004),(.0125,.004),(.0145,.0062),(.0175,.0045),(.0175,-.003),(0,-.003)],'latao',ax='-z',seg=(48,14)); p.pop(); p.pop(); return h
def galvanista(p):
    h=Cab(sexo=0,musculo=.4,peso=.4,velho=.62,raca=dict(asian=.35,caucasian=.65),det={'cheek/l-cheek-bones-incr':.6,'cheek/r-cheek-bones-incr':.6,'chin/chin-triangle':.4}); h.M['sujo']=.1
    h.rosto(p,'pele2'); h.sobr(p,'cab_gris',(-1,1),1.0)
    phi=lambda q:min(.0245-abs(q[1]-h.oE[1]-.001)-.006*ss(.0,.012,.012-abs(q[0]))*(q[1]<h.oE[1]),h.orE[2]+.004-q[2]); chapa(p,h.v,h.f,phi,.0036,.004,'cobre',.0018,'latao',.0125,.0016,'aco',liso=6); h.lente(p,-1,'latao',.0215,z=.014); h.lente(p,1,'latao',.0215,z=.014)
    # cabeleira branca arrepiada dos lados
    cr=lambda q:q[1]<h.oE[1]+.052 and q[1]>h.orE[1]-.045 and q[2]>h.orE[2]-.014; h.cabelo(p,'cab_gris',cr,330,.085,.0065,.0036,lambda q:V(q[0]*13,-.35+.5*sin(q[2]*90),1.1),.011,2,900,.5)
    # cúpula de cobre com bobina
    phi=lambda q:q[1]-(h.oE[1]+.043-.008*ss(0,.1,q[2]-h.cen[2]+.03)); S=chapa(p,h.v,h.f,phi,.0085,.004,'cobre',.0036,'latao',.019,.0028,'latao',liso=22,rec_reb=.0105)
    t=V(0,h.topo+.008,h.cen[2]+.004); p.push(t); p.rev([(.034,-.006),(.034,.002),(.028,.008),(.02,.010),(.02,.018),(.0165,.022),(.0,.022)],'latao',seg=(56,16)); p.rev([(.013,.02),(.0155,.024),(.0115,.031),(.0155,.038),(.0115,.045),(.0155,.052),(.011,.060),(0,.060)],'esmalte',seg=(48,12)); p.mola((0,.022,0),(0,.058,0),.0195,.0022,6,'cobre'); p.esf(.0165,'brilho',(0,.074,0),seg=(32,10)); 
    for i in range(3): a=TAU*i/3+.5; p.tubo([(.0165*cos(a),.056,.0165*sin(a)),(.021*cos(a),.07,.021*sin(a)),(.014*cos(a),.089,.014*sin(a))],.0016,'latao',seg=(8,4))
    p.pop()
    for sx in(-1,1):
        q=(h.orE if sx<0 else h.orD)+V(-sx*.01,.030,.004); d=norm(V(sx,.55,0)); R=de_para(V(0,1,0),d); p.push(q,R); p.rev([(0,-.01),(.0165,-.01),(.0165,.004),(.0125,.007),(.0105,.012),(.0135,.0165),(.0095,.022),(.0125,.027),(.0085,.033),(0,.033)],'esmalte',seg=(44,12)); p.rev([(.0163,-.004),(.019,-.003),(.019,.003),(.0163,.004)],'latao',seg=(44,12)); p.esf(.0085,'latao',(0,.038,0),seg=(24,8)); p.pop(); e=q+d*.038; p.tubo([e,e+V(sx*.012,.035,0),V(sx*.045,h.topo+.034,h.cen[2]),V(sx*.018,h.topo+.024,h.cen[2]+.004)],.0026,'borracha',seg=(12,5))
    P=[(h.orE+V(.01,.004,.006)),V(-.062,h.orE[1]+.012,h.orE[2]+.05),V(0,h.orE[1]+.016,h.cen[2]+.115),V(.062,h.orE[1]+.012,h.orE[2]+.05),(h.orD+V(-.01,.004,.006))]; return h
SEIS=dict(pith=fuzileiro,aviator=batedora,welder=caldeireiro,top=relojoeiro,bowler=artilheiro,galva=galvanista)
if __name__=='__main__':
    import sys,time; qs=sys.argv[1:] or list(SEIS)
    for n in qs:
        t=time.time(); limpa(); M.clear(); m_saidas.clear(); p=Peca(n); h=SEIS[n](p); print(n,p.conta(),flush=True); para_blender(p.H,'h',marcos=h.M); luzes(.55)
        for l in list(bpy.data.objects):
            if l.type=='LIGHT': d=V(*l.location)-V(0,1.1,0); l.location=V(0,1.62,0)+d*.42; olha(l,l.location,(0,1.62,0)); l.data.energy*=.2; l.data.size*=.5
        foto(f'c_{n}.png',(-.42,1.68,-.95),(0,1.64,-.02),w=560,h=680,lente=88,spp=40); print(round(time.time()-t,1),flush=True)
