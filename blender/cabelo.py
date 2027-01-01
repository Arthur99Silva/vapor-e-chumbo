# Cabelo estilizado: uma calota lisa rente ao crânio e mechas maciças por cima, sem fios. No jogo vira uma malha só.
from cab import *
def _s(t): t=min(1,max(0,t)); return t*t*(3-2*t)
def bloco(P,N_,w,e,raiz=.72,ponta=3.3,crista=.24,sulco=.10,k=5,m=18,bojo=.35,fim=.60,ini=0):
    """mecha maciça: seção larga e abaulada com uma crista e dois vincos largos; afina até uma ponta cheia. w e e são meias medidas"""
    C=curva(P,k); K=len(C); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; T=L/L[-1]; tg=norm(np.gradient(C,axis=0)); N_=np.asarray(N_,float); Q=np.array([np.interp(np.linspace(0,1,K),np.linspace(0,1,len(N_)),N_[:,c]) for c in range(3)]).T; Q=norm(Q-tg*(Q*tg).sum(1,keepdims=True)); B=np.cross(tg,Q); v=[]
    for i,t in enumerate(T):
        r_=1 if not ini else .18+.82*(1-(1-min(1,t/ini))**2)**.5 # começo arredondado, para o que não nasce debaixo de outra peça
        s=(raiz+(1-raiz)*_s(t/bojo))*max(0,1-t**ponta)**fim+.05; se=(.62+.38*_s(t/.25))*max(0,1-t**(ponta*1.15))**.62+.06
        for j in range(m):
            a=TAU*j/m; c,d=cos(a),sin(a); x=np.sign(c)*abs(c)**.86; y=np.sign(d)*abs(d)**.9
            if d>0: y=y*(1+crista*(1-abs(x))-sulco*(.5+.5*cos(TAU*x*1.5+pi))*(1-abs(x)**4))
            else: y*=.55
            v.append(C[i]+B[i]*x*w*s*r_+Q[i]*y*e*se*r_)
    F=grade(K,m,cv=True); F=[f[::-1] for f in F]+[tuple(range(m)),tuple((K-1)*m+j for j in range(m-1,-1,-1))]; v=np.array(v); return v,orienta(v,F)[0]
class Penteado:
    """junta as mechas de uma cabeça"""
    def __init__(s,h,p,mat): s.h=h; s.p=p; s.mat=mat; s.L=[]; s.S=h.S
    def lado(s,sx,y,z): q,n=s.S.raio((sx*.5,y,z),(-sx,0,0)); return q
    def tras(s,x,y): q,n=s.S.raio((x,y,.5),(0,0,-1)); return q
    def frente(s,x,y): q,n=s.S.raio((x,y,-.6),(0,0,1)); return q
    def mecha(s,P,w,e,alt=(.0015,.0045,.002),tom='',livre=0,liso=1,**k):
        """P: pontos guia, puxados para a pele até a fração `livre` a partir da ponta; alt: altura na raiz, no meio e na ponta"""
        C=curva(P,4); n=len(C); R=[];Q=[]
        for i,q in enumerate(C):
            t=i/(n-1); x,nn=s.S.perto(q); al=np.interp(t,[0,.5,1],alt); f=0 if livre==0 else _s((t-(1-livre))/livre); R.append((x+nn*al)*(1-f)+(np.asarray(q)+nn*al*.3)*f); Q.append(nn)
        R=np.array(R);Q=np.array(Q)
        for _ in range(liso): R[1:-1]=(R[:-2]+2*R[1:-1]+R[2:])/4; Q[1:-1]=norm(Q[:-2]+2*Q[1:-1]+Q[2:])
        for _ in range(3): Q[1:-1]=norm(Q[:-2]+2*Q[1:-1]+Q[2:])
        s.L.append((*bloco(R[::2] if n>9 else R,Q[::2] if n>9 else Q,w,e,**k),tom)); return R,Q
    def solta(s,P,N_,w,e,tom='',**k): s.L.append((*bloco(P,N_,w,e,**k),tom))
    def capa(s,phi,esp=.006,borda=.008,tris=420,alis=6): s.h.cabeleira(s.p,s.mat,phi,esp,fios=0,borda=borda,tris=tris,alis=alis)
    def fecha(s,tris=900,voxel=.0026,infl=.0005,dentro=-.0016):
        """detalhada: as mechas soltas, cada uma no seu tom; do jogo: tudo fundido, sem o que ficou dentro da pele"""
        for v,f,t in s.L: s.p.malha((v,f),None,s.mat+t)
        v,f=funde(*junta_v([(v,f) for v,f,_ in s.L]),voxel,tris,infl,2); G=[]
        for q in f:
            c=v[list(q)].mean(0); x,nn=s.S.perto(c)
            if (c-x)@nn>dentro: G.append(q)
        v,f,_=sub(v,G); s.p.malha(None,(v,f),s.mat); s.L=[]; return v,f
def sobrancelha(h,p,mat,lados=(-1,1),k=1):
    """sobrancelha em bloco: uma peça só, cheia perto do nariz e fina na têmpora"""
    h.M.setdefault('sob',[])
    for sx in lados:
        P,N_=h.curva_sobr(sx,9); h.M['sob'].append((h.curva_sobr(sx)[0],.0022*k**.5)); P=P+N_*.0007; a=dict(raiz=.86,ponta=2.2,crista=.30,sulco=.12,bojo=.25,fim=.8,ini=.14); p.malha(bloco(P,N_,.0040*k**.5,.0034*k**.5,k=5,m=16,**a),bloco(P[::2],N_[::2],.0041*k**.5,.0035*k**.5,k=2,m=7,**a),mat)
def _volta(T,a,y): # ponto do crânio visto de trás: a=0 é a nuca, positivo para a direita
    h=T.h; q,n=T.S.raio((h.cen[0]+.5*sin(a),y,h.cen[2]+.5*cos(a)),(-sin(a),0,-cos(a))); return q
def nuca(T,y0,y1,n=7,ab=1.06,w=.0135,e=.0062,salto=0,livre=0,sem=(),seed=1,cai=.0,tom=('','-','','+'),raiz_=.001,**kw):
    """fileira de mechas largas que descem atrás e dos lados da orelha; salto: quanto a ponta vira para fora"""
    rg=np.random.default_rng(seed); O=sorted(range(n),key=lambda i:i%2)
    for i in O:
        a=-ab+2*ab*i/(n-1); k=1-.22*abs(a)/ab; lg=y1+rg.uniform(-.006,.006)+cai*abs(a)/ab; d=V(sin(a),0,cos(a)); a2=a*(1-.10)+rg.uniform(-.03,.03); P=[_volta(T,a,y0),_volta(T,a,y0*.55+lg*.45),_volta(T,a2,y0*.2+lg*.8),_volta(T,a2,lg)]
        if salto: P[2]=P[2]+d*salto*.25; P[3]=P[3]+d*salto+V(0,salto*.35,0)
        T.mecha(P,w*k,e*(1.12 if i%2 else 1),(raiz_,.0035,.0015),tom[i%len(tom)],livre=livre,**kw)
def acima(T,sx,w=.0125,e=.0062,y=.054,fora=0,tom='+'):
    """mecha que passa por cima da orelha e vai para trás"""
    h=T.h; ez,ey=h.orE[2],h.orE[1]; o=V(sx,0,0); P=[T.lado(sx,h.oE[1]+y,ez-.044),T.lado(sx,ey+.050,ez-.020),T.lado(sx,ey+.042,ez+.010),T.lado(sx,ey+.022,ez+.040)]
    if fora: P[2]=P[2]+o*fora*.4; P[3]=P[3]+o*fora+V(0,fora*.3,fora*.3)
    T.mecha(P,w,e,(.001,.004,.002),tom,livre=.5 if fora else 0)
def costeleta(T,sx,topo,base,z,w=.011,e=.0056,inc=.010,tom='',alt=(.0008,.003,.001),**k):
    """bloco na frente da orelha: z é relativo à orelha, inc inclina a ponta para a frente"""
    h=T.h; ez=h.orE[2]; T.mecha([T.lado(sx,topo*(1-t)+base*t,ez+z-inc*t*t) for t in(0,.35,.7,1)],w,e,alt,tom,**k)
# um penteado por classe; todos saem de baixo do chapéu
def cab_fuzileiro(h,p):
    """curto e certinho, franja de lado no lado humano"""
    T=Penteado(h,p,'cab_preto'); y=h.oE[1]; ey=h.orE[1]; f=T.frente
    ph=lambda q:min(y+.075-q[1],(q[1]-(ey-.016+.30*max(0,q[2]-h.orE[2]-.02)))*.55,q[2]-(h.orE[2]-.030+.12*_s((ey+.03-q[1])/.04)),h.orelha(-1,q)*.03,h.orelha(1,q,.044,.034)*.03)
    T.capa(ph,.0050,.006,340); nuca(T,ey+.060,ey-.022,7,1.05,.0140,.0058)
    for sx in(-1,1): acima(T,sx); costeleta(T,sx,y+.068,ey-.020,-.047 if sx<0 else -.036,.0115 if sx<0 else .008,.0046)
    T.mecha([f(-.030,y+.078),f(-.044,y+.062),f(-.056,y+.046),f(-.063,y+.026)],.0100,.0060,tom='-'); T.mecha([f(-.012,y+.078),f(-.024,y+.060),f(-.039,y+.046),f(-.052,y+.040)],.0110,.0068); T.mecha([f(.008,y+.078),f(-.002,y+.060),f(-.014,y+.046),f(-.028,y+.039)],.0100,.0062,tom='+')
    return T.fecha(950)
def cab_batedora(h,p):
    """franja jogada para o lado, mecha no rosto e rabo de cavalo pela abertura da touca"""
    T=Penteado(h,p,'cab_preto'); y=h.oE[1]; ey=h.orE[1]; f=T.frente; A=(.0030,.0060,.0025)
    T.mecha([f(-.018,y+.058),f(-.034,y+.043),f(-.048,y+.026),f(-.056,y+.002)],.0080,.0052,A,'-'); T.mecha([f(-.020,y+.060),f(.006,y+.045),f(.032,y+.034),f(.053,y+.010)],.0090,.0062,A); T.mecha([f(-.026,y+.058),f(-.014,y+.041),f(.006,y+.032),f(.026,y+.030)],.0078,.0062,(.003,.007,.004),'+')
    G=[(.064,y+.018,-.095),(.069,y-.012,-.088),(.064,y-.042,-.094),(.052,y-.062,-.112)]; T.mecha(G,.0088,.0058,(.001,.0045,.003))
    b=T.tras(0,ey+.020)+V(0,0,.0075); z=V(0,0,1); T.solta([b-z*.008,b+V(.001,.012,.020),b+V(.006,.002,.046),b+V(.005,-.036,.056),b+V(-.004,-.074,.046)],[V(0,1,-.2),V(0,1,.3),V(0,.6,1),V(0,0,1),V(0,-.2,1)],.0190,.0135,'',raiz=.55,ponta=2.6)
    T.solta([b-z*.006+V(.006,0,0),b+V(.010,.008,.018),b+V(.019,-.004,.040),b+V(.020,-.034,.050),b+V(.013,-.058,.050)],[V(.3,1,-.2),V(.5,1,.3),V(.6,.5,1),V(.6,0,1),V(.5,-.2,1)],.0105,.0085,'+',raiz=.55); T.solta([b-z*.006-V(.006,0,0),b+V(-.010,.007,.018),b+V(-.016,-.008,.039),b+V(-.017,-.040,.046),b+V(-.016,-.064,.040)],[V(-.3,1,-.2),V(-.5,1,.3),V(-.6,.5,1),V(-.6,0,1),V(-.5,-.2,1)],.0105,.0085,'-',raiz=.55)
    r=T.fecha(1050,infl=.0004); p.push(b+V(0,.004,.006),rx(pi/2-.35)); p.rev([(.0125,-.006),(.0165,-.0055),(.0178,0),(.0165,.0055),(.0125,.006)],'latao',seg=(36,14)); p.pop(); return r
def cab_caldeireiro(h,p):
    """raspado alto, mechas grossas e espetadas na nuca"""
    T=Penteado(h,p,'cab_preto'); y=h.oE[1]; ey=h.orE[1]
    ph=lambda q:min(y+.053-.012*_s((q[2]-h.cen[2]+.03)/.1)-q[1],(q[1]-(ey-.014+.25*max(0,q[2]-h.orE[2]-.02)))*.55,q[2]-(h.orE[2]-.036+.12*_s((ey+.03-q[1])/.04)),h.orelha(-1,q)*.03,h.orelha(1,q)*.03)
    T.capa(ph,.0050,.006,340); nuca(T,ey+.045,ey-.020,6,1.0,.0150,.0066,.006,.3,seed=4,raiz_=-.0022)
    for sx in(-1,1): acima(T,sx,.0115,.0060,.046); costeleta(T,sx,y+.050,ey-.014,-.050,.0135,.0054,.016)
    return T.fecha(850)
def cab_relojoeiro(h,p):
    """grisalho volumoso, tufos que viram para fora debaixo da aba e suíça larga"""
    T=Penteado(h,p,'cab_gris'); y=h.oE[1]; ey=h.orE[1]
    ph=lambda q:min(y+.074-q[1],(q[1]-(ey-.030+.25*max(0,q[2]-h.orE[2]-.02)))*.55,q[2]-(h.orE[2]-.036+.10*_s((ey+.03-q[1])/.04)),h.orelha(-1,q)*.03,h.orelha(1,q,.044,.034)*.03)
    T.capa(ph,.0085,.008,360); nuca(T,ey+.074,ey-.036,7,1.08,.0175,.0098,.026,.5,seed=7,ponta=2.3,fim=.75); nuca(T,ey+.082,ey+.004,6,.93,.0165,.0090,.014,.4,seed=9,tom=('+','','+'),ponta=2.3,fim=.75)
    for sx in(-1,1): acima(T,sx,.0165,.0100,.060,.010)
    costeleta(T,-1,y+.066,ey-.030,-.045,.0130,.0088,.004,'-'); costeleta(T,-1,y+.060,ey-.040,-.060,.0135,.0100,.018); costeleta(T,1,y+.064,ey-.028,-.041,.0085,.0070,0)
    return T.fecha(1250)
def cab_artilheiro(h,p):
    """suíças de urso até o queixo de ferro e topete enrolado debaixo da aba"""
    T=Penteado(h,p,'cab_ruivo'); y=h.oE[1]; ey=h.orE[1]; f=T.frente
    ph=lambda q:min(y+.074-q[1],(q[1]-(ey-.022+.25*max(0,q[2]-h.orE[2]-.02)))*.55,q[2]-(h.orE[2]-.034+.12*_s((ey+.03-q[1])/.04)),h.orelha(-1,q)*.03,h.orelha(1,q)*.03)
    T.capa(ph,.0065,.007,360); nuca(T,ey+.076,ey-.028,7,1.05,.0150,.0078,.005,.25,seed=3)
    def su(q): t=(ey+.055-q[1])/.125; c=h.orE[2]-.050-.030*max(0,t)**2; return min(.0135+.010*max(0,t)-abs(q[2]-c),(ey+.066-q[1]),q[1]-(ey-.064)) if abs(q[0])>.040 else -.02
    T.capa(su,.0070,.006,260)
    for sx in(-1,1):
        acima(T,sx,.0150,.0080); costeleta(T,sx,y+.066,ey-.050,-.043,.0135,.0088,.012,'-'); costeleta(T,sx,y+.056,ey-.066,-.058,.0150,.0112,.026); costeleta(T,sx,y-.002,ey-.064,-.072,.0120,.0098,.032,'+',raiz=.4)
        T.mecha([f(sx*.032,y+.080),f(sx*.049,y+.066),f(sx*.060,y+.050),f(sx*.067,y+.034)],.0125,.0074,tom='-')
    T.mecha([f(-.028,y+.080),f(-.020,y+.061),f(-.004,y+.050),f(.013,y+.053)],.0105,.0084,(.002,.0075,.008),'-'); T.mecha([f(-.020,y+.084),f(-.006,y+.068),f(.016,y+.060),f(.035,y+.066)],.0110,.0092,(.002,.009,.011),'+')
    return T.fecha(1350)
def cab_galvanista(h,p):
    """risca no meio, faixas largas puxadas para trás e coque em espiral"""
    T=Penteado(h,p,'cab_gris'); y=h.oE[1]; ey=h.orE[1]; f=T.frente; cq=T.tras(0,ey-.004)+V(0,0,.017)
    ph=lambda q:min(y+.046-.008*_s((q[2]-h.cen[2]+.03)/.1)-q[1],(q[1]-(ey-.040+.15*max(0,q[2]-h.orE[2]-.02)))*.55,q[2]-(h.orE[2]-.030+.12*_s((ey+.03-q[1])/.04)),h.orelha(-1,q)*.03,h.orelha(1,q)*.03)
    T.capa(ph,.0045,.007,340)
    for sx in(-1,1):
        for i,(a,b,z) in enumerate(((.028,.026,-.016),(.018,.014,.020),(-.006,-.010,.021),(-.028,-.028,.024))):
            r0=T.lado(sx,ey+a,h.orE[2]+z); m=_volta(T,sx*.62,ey+b*.72); fi=cq+V(sx*.018,b*.42,-.010); T.mecha([r0,(r0+m)/2,m,fi],.0125 if i else .0100,.0068 if i else .0042,(.001,.0045,.003) if i else (.0005,.0015,.003),('','+','-','')[i],ponta=6)
        T.mecha([f(sx*.003,y+.039),f(sx*.024,y+.036),f(sx*.045,y+.033),f(sx*.062,y+.030)],.0070,.0040,(.0008,.0018,.001),'+' if sx<0 else '',ponta=5)
        ez=h.orE[2]; T.mecha([T.lado(sx,y-.022,ez-.046),T.lado(sx,y-.038,ez-.048),T.lado(sx,y-.056,ez-.043),T.lado(sx,y-.074,ez-.052)+V(sx*.005,0,0)],.0092,.0060,(-.0035,.0055,.005),'',livre=.3,raiz=.85,ponta=2.4,fim=.75)
    E=V(.0270,.0240,.015); P=[];N_=[]
    for t in np.linspace(0,1,26): th=1.75*(1-t)**.85+.12; fi=1.0+t*TAU*1.9; d=V(sin(th)*cos(fi),sin(th)*sin(fi),cos(th)); P.append(cq+d*E*V(1,1,1.15)); N_.append(norm(d/E+V(0,0,20)))
    T.solta(P,N_,.0108,.0098,'+',raiz=.8,ponta=7,k=2,crista=.3); T.solta([cq+V(0,0,-.012),cq+V(0,0,-.002),cq+V(0,0,.006),cq+V(0,0,.0135)],[V(0,1,0)]*4,.021,.019,'-',ponta=4)
    r=T.fecha(1350); a,b=cq+V(-.049,.020,.010),cq+V(.049,-.014,.010); p.haste(a,b,.0017,'latao',seg=(12,6)); p.esf(.0050,'ouro',a,seg=(20,9)); return r
