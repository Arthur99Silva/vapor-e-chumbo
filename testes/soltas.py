# procura peças do cenário que não tocam em nada ligado ao chão: python3 soltas.py
# Exporta a geometria do jogo, transforma cada triângulo em cubos de 4 cm e separa os grupos que se tocam. Usa uns 3 GB de memória e 3 minutos.
# Sobram falsos positivos conhecidos: o que fica fora do limite (|x| > 47, |z| > 30, y > 16), pedras enterradas no entulho do túnel e rebites minúsculos.
import subprocess, tempfile
from base import *
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
H=.04; LO=np.array([-60,-4,-45.]); D=np.array([3000,600,2250],np.int64)
def exporta(d):
    s=open(RAIZ+'/luz/exporta.py').read().replace('||!m.visible','').replace('!m.visible||','').replace('OUT=AQUI',f'OUT={d!r}'); f=RAIZ+'/luz/_tudo.py'; open(f,'w').write(s)
    try: subprocess.run([sys.executable,f],check=True,stdout=subprocess.DEVNULL)
    finally: os.remove(f)
    return np.fromfile(d+'pos.bin',np.float32).reshape(-1,3,3)
def cubos(p):
    def vox(q): i=np.clip(np.floor((q-LO)/H).astype(np.int64),0,D-1); return (i[:,0]*D[1]+i[:,1])*D[2]+i[:,2]
    dentro=lambda t,a,b,c:(abs(t[:,:,0].mean(1))<a)&(abs(t[:,:,2].mean(1))<b)&(t[:,:,1].mean(1)<c)
    p=p[dentro(p,47,30,16)&(p[:,:,1].mean(1)>-1)]; L=np.linalg.norm(p[:,[1,2,0]]-p,axis=2).max(1); K=[]
    for lo,hi in((0,.04),(.04,.16),(.16,.64),(.64,2.5),(2.5,10)): K.append((int(np.ceil(hi/(H*.8))),p[(L>=lo)&(L<hi)]))
    t=p[L>=10]
    while len(t): # chão e prédios: divide o lado maior até caber
        l=np.linalg.norm(t[:,[1,2,0]]-t,axis=2); m=l.max(1)>2.5; K.append((int(np.ceil(2.5/(H*.8))),t[~m])); t=t[m]
        if not len(t): break
        k=np.linalg.norm(t[:,[1,2,0]]-t,axis=2).argmax(1); r=np.arange(len(t)); a,b,c=t[r,k],t[r,(k+1)%3],t[r,(k+2)%3]; o=(a+b)/2; t=np.concatenate([np.stack([a,o,c],1),np.stack([o,b,c],1)]); t=t[dentro(t,49,32,17)]
    v=np.zeros(0,np.int64)
    for n,s in K:
        u=np.array([(i/n,j/n) for i in range(n+1) for j in range(n+1-i)],np.float32); B=max(1,int(4e6/len(u))); out=[v]
        for i in range(0,len(s),B): t=s[i:i+B]; out.append(np.unique(vox((t[:,None,0]*(1-u[:,0]-u[:,1])[None,:,None]+t[:,None,1]*u[None,:,0,None]+t[:,None,2]*u[None,:,1,None]).reshape(-1,3))))
        v=np.unique(np.concatenate(out))
    return v
def grupos(V,S=450):
    X=(V//D[2]//D[1]).astype(np.int32); Z=(V%D[2]).astype(np.int32); R=set()
    for x0 in range(300,2700,S-100):
        for z0 in range(350,1900,S-100):
            v=V[(X>=x0)&(X<x0+S)&(Z>=z0)&(Z<z0+S)]; A=[];B=[]
            if not len(v): continue
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    for dz in(-1,0,1):
                        o=(dx*D[1]+dy)*D[2]+dz
                        if o>0: j=np.searchsorted(v,v+o); j[j==len(v)]=0; k=v[j]==v+o; A.append(np.where(k)[0].astype(np.int32)); B.append(j[k].astype(np.int32))
            a=np.concatenate(A); b=np.concatenate(B); n,lab=connected_components(coo_matrix((np.ones(len(a),np.int8),(a,b)),shape=(len(v),)*2),directed=False)
            x,y,z=v//D[2]//D[1],v//D[2]%D[1],v%D[2]; preso=np.zeros(n,bool); preso[lab[(x<=x0+1)|(x>=x0+S-2)|(z<=z0+1)|(z>=z0+S-2)|(y*H+LO[1]<.06)]]=True # beirada do quadro ou chão
            for k in np.where(~preso)[0]: q=lab==k; P=np.stack([x[q],y[q],z[q]],1)*H+LO; R.add((int(q.sum()),*np.round(P.min(0),2),*np.round(P.max(0)+H,2)))
    return sorted(R,reverse=True)
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as d: V=cubos(exporta(d+'/'))
    R=grupos(V); print(len(R),'grupos soltos')
    for c,x0,y0,z0,x1,y1,z1 in R: print(f'{c:7d} cubos  x {x0:.2f}..{x1:.2f}  y {y0:.2f}..{y1:.2f}  z {z0:.2f}..{z1:.2f}')
